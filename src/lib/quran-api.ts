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
const FETCH_TIMEOUT = 15000; // 15 seconds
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
  type: 'network' | 'http' | 'timeout' | 'cors';
  message: string;
  fallbackUsed: boolean;
}

type ApiResponse<T> = ApiResult<T> | ApiError;

// --- Database & Caching ---
let dbPromise: Promise<IDBPDatabase<QuranDBSchema>> | null = null;

const getDb = () => {
    if (typeof window === 'undefined') return null;
    if (!dbPromise) {
        dbPromise = openDB<QuranDBSchema>(CACHE_DB_NAME, 1, {
            upgrade(db) {
                db.createObjectStore(CACHE_STORE_NAME);
            },
        });
    }
    return dbPromise;
}


async function getFromCache<T>(key: string): Promise<CacheEntry<T> | null> {
  const db = await getDb();
  if (!db) return null;

  return await db.get(CACHE_STORE_NAME, key);
}

async function setToCache<T>(key: string, data: T): Promise<void> {
  const db = await getDb();
  if (!db) return; 
  
  const entry: CacheEntry<T> = { timestamp: Date.now(), data };
  await db.put(CACHE_STORE_NAME, entry, key);
}

// --- Core Fetching Logic ---
async function fetchWithFallback(endpoint: string): Promise<ApiResponse<any>> {
  const errorCacheKey = `error_${endpoint}`;
  const cachedError = await getFromCache<ApiError>(errorCacheKey);
  if (cachedError && (Date.now() - cachedError.timestamp < ERROR_CACHE_TTL)) {
      console.log("Returning cached error to prevent hammering API.");
      return cachedError.data;
  }
  
  const doFetch = async (url: string): Promise<Response> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort('timeout'), FETCH_TIMEOUT);

    try {
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);
      return response;
    } catch (error: any) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
          throw new Error('timeout');
      }
      throw error; // Rethrow network or CORS errors
    }
  };

  const processResponse = (response: Response, isFallback: boolean) => {
    if (!response.ok) {
        return { ok: false, status: response.status, type: 'http' as const, message: `Request failed with status ${response.status}`, fallbackUsed: isFallback };
    }
    return response.json().then(data => ({ ok: true, data, fallbackUsed: isFallback }));
  };

  const handleError = (error: any, isFallbackAttempt: boolean): ApiError => {
    const message = error.message?.toLowerCase() || '';
    if (message.includes('timeout')) {
        return { ok: false, status: 408, type: 'timeout', message: 'The request timed out.', fallbackUsed: isFallbackAttempt };
    }
    if (message.includes('cors')) {
        return { ok: false, status: 500, type: 'cors', message: 'A server policy (CORS) blocked the request.', fallbackUsed: isFallbackAttempt };
    }
    return { ok: false, status: 500, type: 'network', message: 'Cannot reach the server. Please check your internet connection.', fallbackUsed: isFallbackAttempt };
  };

  // 1. Try Primary API
  try {
    const primaryResponse = await doFetch(`${PRIMARY_API_BASE}/${endpoint}`);
    const result = await processResponse(primaryResponse, false);
    if(result.ok) return result;
    // If not ok, fall through to fallback
  } catch (primaryError) {
     console.warn(`Primary API fetch for "${endpoint}" failed.`, primaryError);
  }

  console.log(`Primary API failed. Trying fallback for ${endpoint}...`);

  // 2. Try Fallback CDN
  try {
    const fallbackResponse = await doFetch(`${FALLBACK_API_BASE}/${endpoint}.json`);
    const result = await processResponse(fallbackResponse, true);
    if(result.ok) {
      console.log(`Fallback API for "${endpoint}" succeeded.`);
      return result;
    }
    // If fallback also fails with HTTP error
    await setToCache(errorCacheKey, result);
    return result;
  } catch (fallbackError: any) {
    console.error(`Fallback API fetch for "${endpoint}" also failed.`, fallbackError);
    const finalError = handleError(fallbackError, true);
    await setToCache(errorCacheKey, finalError);
    return finalError;
  }
}

async function handleRequest<T>(endpoint: string, onUpdate?: (result: ApiResult<T> | ApiError) => void): Promise<ApiResult<T>> {
  const cacheKey = endpoint;
  const cached = await getFromCache<T>(cacheKey);

  if (cached) {
    const isStale = Date.now() - cached.timestamp > CACHE_TTL;
    const cachedResult: ApiResult<T> = { ok: true, data: cached.data, isCached: true, isStale, fallbackUsed: false };
    onUpdate?.(cachedResult);
    if (!isStale) {
      return cachedResult;
    }
  }

  const networkResult = await fetchWithFallback(cacheKey);

  if (networkResult.ok) {
    await setToCache(cacheKey, networkResult.data);
    const result: ApiResult<T> = { ...networkResult, isCached: false, isStale: false };
    onUpdate?.(result);
    return result;
  } else {
    onUpdate?.(networkResult); // Propagate the detailed error to the UI
    if (cached) {
        // If fetch fails but we had stale cache, return stale data but don't throw.
        // The UI has already been notified of the error.
        return { ok: true, data: cached.data, isCached: true, isStale: true, fallbackUsed: false };
    }
    // If no cache, we must throw to indicate failure to the top-level caller.
    throw new Error(networkResult.message);
  }
}

// --- Exported API Functions ---

export async function getSurahList(onUpdate?: (result: ApiResult<Surah[]> | ApiError) => void): Promise<ApiResult<Surah[]>> {
  return handleRequest<Surah[]>('surah', onUpdate);
}

export async function getSurah(surahNo: number, onUpdate?: (result: ApiResult<SurahDetail>) => void): Promise<ApiResult<SurahDetail>> {
  return handleRequest<SurahDetail>(`${surahNo}`, onUpdate);
}

export async function getAyah(surahNo: number, ayahNo: number): Promise<ApiResponse<Ayah>> {
  return fetchWithFallback(`${surahNo}/${ayahNo}`);
}

export async function getTafsir(surahNo: number, ayahNo: number): Promise<ApiResponse<Tafsir>> {
  return fetchWithFallback(`tafsir/${surahNo}_${ayahNo}`);
}

export async function getReciters(): Promise<ApiResponse<Reciter[]>> {
  return fetchWithFallback('reciters');
}

export function prefetchSurah(surahNo: number): void {
  const cacheKey = `${surahNo}`;
  getFromCache(cacheKey).then(cached => {
    if (!cached || (Date.now() - cached.timestamp > CACHE_TTL)) {
      fetchWithFallback(cacheKey).then(result => {
        if (result.ok) {
          setToCache(cacheKey, result.data);
        }
      });
    }
  });
}
