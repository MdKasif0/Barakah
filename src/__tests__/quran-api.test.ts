/**
 * @jest-environment jsdom
 */
import { getSurahList, getSurah, prefetchSurah } from '@/lib/quran-api';
import { openDB } from 'idb';

// Mock the 'idb' library
jest.mock('idb', () => ({
  openDB: jest.fn(),
}));

// --- Mocks Setup ---
const mockDb = {
  get: jest.fn(),
  put: jest.fn(),
};

(openDB as jest.Mock).mockResolvedValue(mockDb);

// Mock fetch
global.fetch = jest.fn();
const mockFetch = global.fetch as jest.Mock;

const MOCK_SURAHS = [{ number: 1, name: "Al-Fatihah" }];
const MOCK_SURAH_DETAIL = { number: 1, verses: [{ number: { inSurah: 1 }, text: { arab: "..." } }] };
const PRIMARY_API = 'https://quranapi.pages.dev/api';
const FALLBACK_API = 'https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1';

describe('Quran API Client', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockDb.get.mockResolvedValue(undefined); // No cache by default
  });

  // --- Success Scenarios ---
  describe('Successful Fetching', () => {
    it('should fetch surah list from primary API successfully', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => MOCK_SURAHS,
      });

      const result = await getSurahList();

      expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining(`${PRIMARY_API}/surah`), expect.any(Object));
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.data).toEqual(MOCK_SURAHS);
        expect(result.fallbackUsed).toBe(false);
      }
      expect(mockDb.put).toHaveBeenCalledWith('quran-data', expect.any(Object), 'surah');
    });

    it('should fetch a single surah detail successfully', async () => {
       mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => MOCK_SURAH_DETAIL,
      });

      const result = await getSurah(1);

      expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining(`${PRIMARY_API}/1`), expect.any(Object));
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.data).toEqual(MOCK_SURAH_DETAIL);
        expect(result.fallbackUsed).toBe(false);
      }
       expect(mockDb.put).toHaveBeenCalledWith('quran-data', expect.any(Object), '1');
    });
  });

  // --- Fallback Scenarios ---
  describe('Fallback Mechanism', () => {
    it('should use fallback API if primary API fails', async () => {
      // Primary fails
      mockFetch.mockRejectedValueOnce(new Error('Network error'));
      // Fallback succeeds
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => MOCK_SURAHS,
      });

      const result = await getSurahList();

      expect(mockFetch).toHaveBeenCalledTimes(2);
      expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining(`${PRIMARY_API}/surah`), expect.any(Object));
      expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining(`${FALLBACK_API}/surah.json`), expect.any(Object));
      
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.data).toEqual(MOCK_SURAHS);
        expect(result.fallbackUsed).toBe(true);
      }
    });

    it('should fail gracefully if both primary and fallback APIs fail', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));
      
      await expect(getSurahList()).rejects.toThrow('Network error');
      expect(mockFetch).toHaveBeenCalledTimes(4); // 1 primary + 1 retry, 1 fallback + 1 retry
    });

    it('should use fallback API if primary API returns non-ok status', async () => {
        mockFetch.mockResolvedValueOnce({ ok: false, status: 500, statusText: 'Server Error' });
        mockFetch.mockResolvedValueOnce({ ok: true, json: async () => MOCK_SURAHS });

        const result = await getSurahList();

        expect(result.ok).toBe(true);
        if (result.ok) {
            expect(result.data).toEqual(MOCK_SURAHS);
            expect(result.fallbackUsed).toBe(true);
        }
    });
  });

  // --- Caching Scenarios ---
  describe('Caching Logic', () => {
    it('should return fresh cached data and not fetch from network', async () => {
        mockDb.get.mockResolvedValueOnce({
            timestamp: Date.now(),
            data: MOCK_SURAHS
        });

        const onUpdate = jest.fn();
        await getSurahList(onUpdate);

        expect(mockDb.get).toHaveBeenCalledWith('quran-data', 'surah');
        expect(onUpdate).toHaveBeenCalledTimes(1);
        expect(onUpdate).toHaveBeenCalledWith(expect.objectContaining({ data: MOCK_SURAHS, isCached: true, isStale: false }));
        expect(mockFetch).not.toHaveBeenCalled();
    });

    it('should return stale cached data, then revalidate and return fresh data', async () => {
        // Stale data in cache
        mockDb.get.mockResolvedValueOnce({
            timestamp: Date.now() - (2 * 24 * 60 * 60 * 1000), // 2 days old
            data: [{ number: 0, name: 'Old Data' }]
        });

        // Fresh data from network
        const freshData = [{ number: 1, name: 'Fresh Data' }];
        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => freshData,
        });

        const onUpdate = jest.fn();
        await getSurahList(onUpdate);

        // Should be called twice: once with stale, once with fresh
        expect(onUpdate).toHaveBeenCalledTimes(2);

        // First call with stale data
        expect(onUpdate).toHaveBeenCalledWith(expect.objectContaining({
            isCached: true,
            isStale: true,
            data: [{ number: 0, name: 'Old Data' }]
        }));

        // Second call with fresh data
        expect(onUpdate).toHaveBeenCalledWith(expect.objectContaining({
            isCached: false,
            isStale: false,
            data: freshData
        }));

        expect(mockFetch).toHaveBeenCalledTimes(1);
        expect(mockDb.put).toHaveBeenCalledWith('quran-data', expect.objectContaining({ data: freshData }), 'surah');
    });
  });

  // --- Prefetching ---
  describe('Prefetching', () => {
    it('should prefetch data and store it in cache', async () => {
        jest.useFakeTimers();

        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => MOCK_SURAH_DETAIL,
        });
        
        prefetchSurah(114);

        // Allow promises to resolve
        await jest.runAllTimersAsync();
        
        expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining(`${PRIMARY_API}/114`), expect.any(Object));
        expect(mockDb.put).toHaveBeenCalledWith('quran-data', expect.any(Object), '114');

        jest.useRealTimers();
    });

     it('should not prefetch if data is already in cache and not stale', async () => {
        jest.useFakeTimers();

        mockDb.get.mockResolvedValueOnce({
            timestamp: Date.now(),
            data: MOCK_SURAH_DETAIL
        });

        prefetchSurah(114);

        await jest.runAllTimersAsync();

        expect(mockDb.get).toHaveBeenCalledWith('quran-data', '114');
        expect(mockFetch).not.toHaveBeenCalled();

        jest.useRealTimers();
    });
  });

});
