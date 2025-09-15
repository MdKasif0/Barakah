/**
 * @fileoverview A resilient client for the Fawazahmed0/Quran-API.
 *
 * This client provides functions to fetch data from the Quran API with
 * features like timeouts, retries, CDN fallback, and stale-while-revalidate caching.
 */
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Surah, SurahDetail, Ayah, Tafsir, Reciter } from './types';

// --- Configuration ---
const PRIMARY_API_BASE = process.env.NEXT_PUBLIC_QURAN_API_BASE || 'https://quranapi.pages.dev/api';
const FALLBACK_API_BASE = 'https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1';
const FETCH_TIMEOUT = 10000; // 10 seconds
const CACHE_DB_NAME = 'quran-api-cache';
const CACHE_STORE_NAME = 'quran-data';
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

// --- Types ---
interface CacheEntry<T> {
  timestamp: number;
  data: T;
}

interface QuranDBSchema extends DBSchema {
  [CACHE_STORE_NAME]: {
    key: string;
    value: CacheEntry<any>;
  };
}

export interface ApiResult<T> {
  ok: true;
  data: T;
  isCached?: boolean;
  isStale?: boolean;
  fallbackUsed: boolean;
}

export interface ApiError {
  ok: false;
  status: number;
  message: string;
  fallbackUsed: boolean;
}

type ApiResponse<T> = ApiResult<T> | ApiError;

// --- Database & Caching ---
let dbPromise: Promise<IDBPDatabase<QuranDBSchema>> | null = null;

const getDb = () => {
    // Only initialize DB on the client side
    if (typeof window !== 'undefined' && !dbPromise) {
        dbPromise = openDB<QuranDBSchema>(CACHE_DB_NAME, 1, {
            upgrade(db) {
                db.createObjectStore(CACHE_STORE_NAME);
            },
        });
    }
    return dbPromise;
}


async function getFromCache<T>(key: string): Promise<ApiResult<T> | null> {
  const db = await getDb();
  if (!db) return null; // Not in a browser environment

  const entry = await db.get(CACHE_STORE_NAME, key);
  if (!entry) return null;

  const isStale = Date.now() - entry.timestamp > CACHE_TTL;
  return { ok: true, data: entry.data, isCached: true, isStale, fallbackUsed: false };
}

async function setToCache<T>(key: string, data: T): Promise<void> {
  const db = await getDb();
  if (!db) return; // Not in a browser environment
  
  const entry: CacheEntry<T> = { timestamp: Date.now(), data };
  await db.put(CACHE_STORE_NAME, entry, key);
}

// --- Core Fetching Logic ---
async function fetchWithFallback(endpoint: string, retries = 1): Promise<ApiResponse<any>> {
  let fallbackUsed = false;

  const doFetch = async (url: string): Promise<Response> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT);

    try {
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  };

  const attemptFetch = async (url: string): Promise<Response> => {
    for (let i = 0; i <= retries; i++) {
      try {
        return await doFetch(url);
      } catch (error) {
        if (i === retries) throw error;
        // Wait briefly before retrying
        await new Promise(res => setTimeout(res, 300));
      }
    }
    throw new Error('Fetch attempts failed');
  };

  try {
    // 1. Try Primary API
    const response = await attemptFetch(`${PRIMARY_API_BASE}/${endpoint}`);
    if (!response.ok) throw new Error(`Primary API failed with status ${response.status}`);
    const data = await response.json();
    return { ok: true, data, fallbackUsed: false };
  } catch (primaryError) {
    console.warn(`Primary API fetch for "${endpoint}" failed.`, primaryError);

    try {
      // 2. Try Fallback CDN
      fallbackUsed = true;
      const fallbackUrl = `${FALLBACK_API_BASE}/${endpoint}.json`;
      const fallbackResponse = await attemptFetch(fallbackUrl);
      if (!fallbackResponse.ok) {
        return { ok: false, status: fallbackResponse.status, message: `Fallback API failed: ${fallbackResponse.statusText}`, fallbackUsed };
      }
      const data = await fallbackResponse.json();
      return { ok: true, data, fallbackUsed: true };
    } catch (fallbackError: any) {
      console.error(`Fallback API fetch for "${endpoint}" also failed.`, fallbackError);
      return { ok: false, status: fallbackError.name === 'AbortError' ? 408 : 500, message: fallbackError.message || 'Network error', fallbackUsed };
    }
  }
}

async function handleRequest<T>(endpoint: string, onUpdate?: (result: ApiResult<T>) => void): Promise<ApiResult<T>> {
  const cacheKey = endpoint;
  const cached = await getFromCache<T>(cacheKey);

  if (cached) {
    onUpdate?.(cached); // Immediately return cached data
    if (!cached.isStale) {
      return cached; // Cache is fresh, we're done
    }
  }

  // Fetch new data (or if cache was empty)
  const networkResult = await fetchWithFallback(cacheKey);

  if (networkResult.ok) {
    await setToCache(cacheKey, networkResult.data);
    const result: ApiResult<T> = { ...networkResult, isCached: false, isStale: false };
    onUpdate?.(result); // Update with fresh data
    return result;
  } else {
    // If fetch fails but we had stale cache, return that.
    if (cached) return cached; 
    // Otherwise, propagate the error.
    throw new Error(networkResult.message);
  }
}

// --- Exported API Functions ---

/**
 * Fetches the list of all Surahs (chapters).
 * Implements stale-while-revalidate caching.
 * @param onUpdate Optional callback to receive cached data first, then fresh data.
 */
export async function getSurahList(onUpdate?: (result: ApiResult<Surah[]>) => void): Promise<ApiResult<Surah[]>> {
  return handleRequest<Surah[]>('surah', onUpdate);
}

/**
 * Fetches the details and all verses for a single Surah.
 * Implements stale-while-revalidate caching.
 * @param surahNo The number of the Surah (1-114).
 * @param onUpdate Optional callback to receive cached data first, then fresh data.
 */
export async function getSurah(surahNo: number, onUpdate?: (result: ApiResult<SurahDetail>) => void): Promise<ApiResult<SurahDetail>> {
  return handleRequest<SurahDetail>(`${surahNo}`, onUpdate);
}

/**
 * Fetches a single Ayah (verse).
 * @param surahNo The number of the Surah (1-114).
 * @param ayahNo The number of the Ayah.
 */
export async function getAyah(surahNo: number, ayahNo: number): Promise<ApiResponse<Ayah>> {
  return fetchWithFallback(`${surahNo}/${ayahNo}`);
}

/**
 * Fetches Tafsir for a single Ayah.
 * @param surahNo The number of the Surah (1-114).
 * @param ayahNo The number of the Ayah.
 */
export async function getTafsir(surahNo: number, ayahNo: number): Promise<ApiResponse<Tafsir>> {
  return fetchWithFallback(`tafsir/${surahNo}_${ayahNo}`);
}

/**
 * Fetches the list of available reciters.
 */
export async function getReciters(): Promise<ApiResponse<Reciter[]>> {
  return fetchWithFallback('reciters');
}

/**
 * Helper function to prefetch a Surah and store it in the cache.
 * Does not return the data. Runs in the background.
 * @param surahNo The number of the Surah to prefetch.
 */
export function prefetchSurah(surahNo: number): void {
  const cacheKey = `${surahNo}`;
  // Check cache first to avoid unnecessary fetches
  getFromCache(cacheKey).then(cached => {
    if (!cached || cached.isStale) {
      fetchWithFallback(cacheKey).then(result => {
        if (result.ok) {
          setToCache(cacheKey, result.data);
        }
      });
    }
  });
}
