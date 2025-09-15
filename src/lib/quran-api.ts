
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
        if (!db.objectStoreNames.contains(CACHE_STORE_NAME)) {
            db.createObjectStore(CACHE_STORE_NAME);
        }
      },
    });
  }
  return dbPromise;
}

async function getFromCache<T>(key: string): Promise<ApiResult<T> | null> {
  const db = getDb();
  if (!db) return null;

  try {
    const entry = await (await db).get(CACHE_STORE_NAME, key);
    if (!entry) return null;

    const isStale = Date.now() - entry.timestamp > CACHE_TTL;
    return { ok: true, data: entry.data, isCached: true, isStale, fallbackUsed: false };
  } catch (error) {
    console.error("IDB get error:", error);
    return null;
  }
}

async function setToCache<T>(key: string, data: T): Promise<void> {
  const db = getDb();
  if (!db) return;
  
  try {
    const entry: CacheEntry<T> = { timestamp: Date.now(), data };
    await (await db).put(CACHE_STORE_NAME, entry, key);
  } catch (error) {
    console.error("IDB put error:", error);
  }
}

// --- Core Fetching Logic ---
async function fetchWithRetries(urls: string[]): Promise<ApiResponse<any>> {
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
                if (isFallback) console.log(`Successfully fetched from fallback: ${url}`);
                return { ok: true, data, fallbackUsed: isFallback, isCached: false, isStale: false };
            }

            lastError = {
                ok: false,
                status: response.status,
                type: 'http',
                message: `The server returned a ${response.status} error. Please try again later.`,
                fallbackUsed: isFallback,
            };
            if (isFallback) console.warn(`Fallback API failed: ${url} (Status: ${response.status})`);

        } catch (error: any) {
           let message = "Cannot reach Quran API. Check your internet connection.";
           if (error.name === 'AbortError') {
               message = "The request timed out.";
           } else if (error instanceof TypeError && (error.message.includes('CORS') || error.message.includes('Failed to fetch'))) {
               message = "Network or server policy prevented obtaining chapters. Please try from another network.";
           }
            
           lastError = { ok: false, status: 0, type: 'network', message, fallbackUsed: isFallback };
           if (isFallback) console.error(`Fallback API for "${url}" also failed.`, error);
        }
    }
    return lastError!;
}


async function handleRequest<T>(endpoint: string, onUpdate?: (result: ApiResult<T>) => void): Promise<ApiResult<T>> {
  const cacheKey = endpoint;
  
  const cachedError = errorCache.get(cacheKey);
  if (cachedError && Date.now() - cachedError.timestamp < ERROR_CACHE_TTL) {
    throw new Error(cachedError.error.message);
  }

  const cached = await getFromCache<T>(cacheKey);
  if (cached) {
    onUpdate?.(cached);
    if (!cached.isStale) {
      return cached;
    }
  }

  const urls = [
      `${PRIMARY_API_BASE}/${endpoint}`,
      `${FALLBACK_API_BASE}/v1/surah/${endpoint.replace('.json','')}.json`
  ];

  const networkResult = await fetchWithRetries(urls);

  if (networkResult.ok) {
    await setToCache(cacheKey, networkResult.data);
    const result: ApiResult<T> = { ...networkResult, isCached: false, isStale: false };
    onUpdate?.(result);
    return result;
  } else {
    errorCache.set(cacheKey, { timestamp: Date.now(), error: networkResult });
    if (cached) return cached;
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
  const urls = [`${PRIMARY_API_BASE}/${surahNo}/${ayahNo}.json`, `${FALLBACK_API_BASE}/v1/ayah/${surahNo}:${ayahNo}.json`];
  return fetchWithRetries(urls);
}

/**
 * Fetches Tafsir for a single Ayah.
 * @param surahNo The number of the Surah (1-114).
 * @param ayahNo The number of the Ayah.
 */
export async function getTafsir(surahNo: number, ayahNo: number): Promise<ApiResponse<Tafsir>> {
    const urls = [`${PRIMARY_API_BASE}/tafsir/${surahNo}_${ayahNo}.json`, `${FALLBACK_API_BASE}/v1/tafsir/en-tafisr-ibn-kathir/${surahNo}/${ayahNo}.json`];
    return fetchWithRetries(urls);
}

/**
 * Fetches the list of available reciters.
 */
export async function getReciters(): Promise<ApiResponse<Reciter[]>> {
  return handleRequest<Reciter[]>('reciters.json');
}

/**
 * Helper function to prefetch a Surah and store it in the cache.
 * Does not return the data. Runs in the background.
 * @param surahNo The number of the Surah to prefetch.
 */
export function prefetchSurah(surahNo: number): void {
  if (typeof window === 'undefined') return;

  const cacheKey = `${surahNo}.json`;
  getFromCache(cacheKey).then(cached => {
    if (!cached || cached.isStale) {
      const urls = [`${PRIMARY_API_BASE}/${cacheKey}`, `${FALLBACK_API_BASE}/v1/surah/${surahNo}.json`];
      fetchWithRetries(urls).then(result => {
        if (result.ok) {
          setToCache(cacheKey, result.data);
        }
      });
    }
  });
}
