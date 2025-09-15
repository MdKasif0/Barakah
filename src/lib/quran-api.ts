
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
const ERROR_CACHE_TTL = 60 * 1000; // 1 minute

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
  type: 'network' | 'http' | 'parse';
  message: string;
  fallbackUsed: boolean;
}

type ApiResponse<T> = ApiResult<T> | ApiError;

// --- Database & Caching ---
let dbPromise: Promise<IDBPDatabase<QuranDBSchema>> | null = null;
const errorCache = new Map<string, { timestamp: number; error: ApiError }>();

function getDb() {
  if (typeof window === 'undefined') {
    return null;
  }
  if (!dbPromise) {
    dbPromise = openDB<QuranDBSchema>(CACHE_DB_NAME, 1, {
      upgrade(db) {
        db.createObjectStore(CACHE_STORE_NAME);
      },
    });
  }
  return dbPromise;
}


async function getFromCache<T>(key: string): Promise<ApiResult<T> | null> {
  const db = getDb();
  if (!db) return null;

  const entry = await (await db).get(CACHE_STORE_NAME, key);
  if (!entry) return null;

  const isStale = Date.now() - entry.timestamp > CACHE_TTL;
  return { ok: true, data: entry.data, isCached: true, isStale, fallbackUsed: false };
}

async function setToCache<T>(key: string, data: T): Promise<void> {
  const db = getDb();
  if (!db) return;
  
  const entry: CacheEntry<T> = { timestamp: Date.now(), data };
  await (await db).put(CACHE_STORE_NAME, entry, key);
}

// --- Core Fetching Logic ---
async function fetchWithFallback(endpoint: string): Promise<ApiResponse<any>> {
    
    const urls = [
        `${PRIMARY_API_BASE}/${endpoint}`,
        `${FALLBACK_API_BASE}/${endpoint.replace('.json', '')}.json`
    ];

    let lastError: ApiError | null = null;

    for (const [index, url] of urls.entries()) {
        const isFallback = index > 0;
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT);
            
            const response = await fetch(url, { signal: controller.signal });
            clearTimeout(timeoutId);

            if (response.ok) {
                const data = await response.json();
                return { ok: true, data, fallbackUsed: isFallback, isCached: false, isStale: false };
            }

            lastError = {
                ok: false,
                status: response.status,
                type: 'http',
                message: `Request failed with status ${response.status}`,
                fallbackUsed: isFallback,
            };
            if (isFallback) console.warn(`Fallback API for "${endpoint}" failed with status ${response.status}.`);


        } catch (error: any) {
           let message = "Network request failed. Check your internet connection.";
           if (error.name === 'AbortError') {
               message = "The request timed out.";
           } else if (error instanceof TypeError && (error.message.includes('CORS') || error.message.includes('Failed to fetch'))) {
               message = "Network or server policy prevented obtaining chapters. Please try from another network.";
           }
            
           lastError = { ok: false, status: 0, type: 'network', message, fallbackUsed: isFallback };
           if (isFallback) console.error(`Fallback API for "${endpoint}" also failed.`, error);
        }
    }

    return lastError ?? { ok: false, status: 0, type: 'network', message: 'Unknown fetch error', fallbackUsed: true };
}


async function handleRequest<T>(endpoint: string, onUpdate?: (result: ApiResult<T>) => void): Promise<ApiResult<T>> {
  const cacheKey = endpoint;
  
  // Check error cache
  const cachedError = errorCache.get(cacheKey);
  if (cachedError && Date.now() - cachedError.timestamp < ERROR_CACHE_TTL) {
    throw new Error(cachedError.error.message);
  }

  // Check data cache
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
    // Cache the error
    errorCache.set(cacheKey, { timestamp: Date.now(), error: networkResult });

    // If fetch fails but we had stale cache, return that.
    if (cached) return cached;
    // Otherwise, propagate the error.
    let errorMessage = networkResult.message;
    if (networkResult.type === 'http') {
      errorMessage = `The server returned a ${networkResult.status} error. Please try again later.`;
    }
    throw new Error(errorMessage);
  }
}

// --- Exported API Functions ---

/**
 * Fetches the list of all Surahs (chapters).
 * Implements stale-while-revalidate caching.
 * @param onUpdate Optional callback to receive cached data first, then fresh data.
 */
export async function getSurahList(onUpdate?: (result: ApiResult<Surah[]>) => void): Promise<ApiResult<Surah[]>> {
  return handleRequest<Surah[]>('surah.json', onUpdate);
}

/**
 * Fetches the details and all verses for a single Surah.
 * Implements stale-while-revalidate caching.
 * @param surahNo The number of the Surah (1-114).
 * @param onUpdate Optional callback to receive cached data first, then fresh data.
 */
export async function getSurah(surahNo: number, onUpdate?: (result: ApiResult<SurahDetail>) => void): Promise<ApiResult<SurahDetail>> {
  return handleRequest<SurahDetail>(`${surahNo}.json`, onUpdate);
}

/**
 * Fetches a single Ayah (verse).
 * @param surahNo The number of the Surah (1-114).
 * @param ayahNo The number of the Ayah.
 */
export async function getAyah(surahNo: number, ayahNo: number): Promise<ApiResponse<Ayah>> {
  return fetchWithFallback(`${surahNo}/${ayahNo}.json`);
}

/**
 * Fetches Tafsir for a single Ayah.
 * @param surahNo The number of the Surah (1-114).
 * @param ayahNo The number of the Ayah.
 */
export async function getTafsir(surahNo: number, ayahNo: number): Promise<ApiResponse<Tafsir>> {
  return fetchWithFallback(`tafsir/${surahNo}_${ayahNo}.json`);
}

/**
 * Fetches the list of available reciters.
 */
export async function getReciters(): Promise<ApiResponse<Reciter[]>> {
  return fetchWithFallback('reciters.json');
}

/**
 * Helper function to prefetch a Surah and store it in the cache.
 * Does not return the data. Runs in the background.
 * @param surahNo The number of the Surah to prefetch.
 */
export function prefetchSurah(surahNo: number): void {
  // This should only run on the client
  if (typeof window === 'undefined') return;

  const cacheKey = `${surahNo}.json`;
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
