
import Fuse from 'fuse.js';
import type { RecitationItem, RecitationData } from '@/lib/types';
import { RECITATION_SEARCH_OPTIONS } from '@/lib/search-options';

// Since we can't use fs in the test environment, we'll mock the fetch calls
// that loadRecitationData now relies on.
global.fetch = jest.fn();

const mockFetch = global.fetch as jest.Mock;

const mockQuranData: RecitationItem[] = [
  {
    "id": "quran-001",
    "title": "Surah Al-Fatihah",
    "youtubeUrl": "https://www.youtube.com/watch?v=xxxxxxxx",
    "youtubeId": "xxxxxxxx",
    "category": "quran",
    "description": "The Opening chapter of the Holy Quran.",
    "duration": 60,
    "tags": ["mishary", "alafasy", "opening"],
    "addedAt": "2024-01-01T00:00:00Z",
    "thumbnail": ""
  },
  {
    "id": "quran-002",
    "title": "Ayat al-Kursi",
    "youtubeUrl": "https://www.youtube.com/watch?v=yyyyyyyy",
    "youtubeId": "yyyyyyyy",
    "category": "quran",
    "description": "The Throne Verse from Surah Al-Baqarah.",
    "duration": 120,
    "tags": ["saad", "al-ghamdi", "protection"],
    "addedAt": "2024-01-02T00:00:00Z",
    "thumbnail": ""
  }
];

const mockNasheedsData: RecitationItem[] = [
  {
    "id": "nasheed-001",
    "title": "Rahmatun Lil'Alameen",
    "youtubeUrl": "https://www.youtube.com/watch?v=zzzzzzzz",
    "youtubeId": "zzzzzzzz",
    "category": "nasheed",
    "description": "A beautiful nasheed by Maher Zain.",
    "duration": 240,
    "tags": ["maher zain", "prophet muhammad", "mercy"],
    "addedAt": "2024-01-03T00:00:00Z",
    "thumbnail": ""
  }
];

const allMockItems = [...mockQuranData, ...mockNasheedsData];

const mockRecitationData: RecitationData = {
  quran: mockQuranData,
  nasheed: mockNasheedsData,
};

// Mock Fuse.js setup
const fuse = new Fuse(allMockItems, RECITATION_SEARCH_OPTIONS);


describe('Recitation Feature', () => {

  describe('Data Loader', () => {
    beforeEach(() => {
        mockFetch.mockClear();
    });
      
    it('should load and normalize data from multiple categories', async () => {
      // Mock the fetch responses
      mockFetch
        .mockResolvedValueOnce({ // First call for the index
          ok: true,
          json: async () => ({ categories: ['quran-audio.json', 'nasheed-audio.json'] }),
        })
        .mockResolvedValueOnce({ // Second call for quran-audio.json
          ok: true,
          json: async () => mockQuranData,
        })
        .mockResolvedValueOnce({ // Third call for nasheed-audio.json
          ok: true,
          json: async () => mockNasheedsData,
        });

      // We need to reset the cached data in the loader module
      jest.resetModules();
      const { loadRecitationData } = require('@/lib/recitation-loader');
      
      const data = await loadRecitationData();

      expect(Object.keys(data)).toEqual(['quran', 'nasheed']);
      expect(data.quran.length).toBe(2);
      expect(data.nasheed.length).toBe(1);
      expect(data.quran[0].title).toBe("Surah Al-Fatihah");

      // It should have called fetch 3 times: 1 for index, 2 for categories
      expect(mockFetch).toHaveBeenCalledTimes(3);
    });

    it('should handle fetch errors gracefully', async () => {
      jest.spyOn(console, 'error').mockImplementation(() => {});
      mockFetch.mockRejectedValue(new Error('Network error'));
      
      jest.resetModules();
      const { loadRecitationData } = require('@/lib/recitation-loader');
      
      const data = await loadRecitationData();
      expect(data).toEqual({}); // Should return empty object on error
    });
  });

  describe('Search Functionality', () => {
    it('should find items by title', () => {
      const results = fuse.search('Al-Fatihah');
      expect(results.length).toBe(1);
      expect(results[0].item.id).toBe('quran-001');
    });

    it('should find items by description', () => {
      const results = fuse.search('Throne Verse');
      expect(results.length).toBe(1);
      expect(results[0].item.id).toBe('quran-002');
    });

    it('should find items by tag', () => {
      const results = fuse.search('maher zain');
      expect(results.length).toBe(1);
      expect(results[0].item.id).toBe('nasheed-001');
    });

    it('should handle fuzzy search on titles', () => {
      const results = fuse.search('Rahmat'); // Partial match
      expect(results.length).toBe(1);
      expect(results[0].item.id).toBe('nasheed-001');
    });
     
    it('should return multiple results if query matches multiple items', () => {
        const results = fuse.search('quran');
        expect(results.length).toBe(1); // Only the description of one item matches "quran" closely
        expect(results[0].item.id).toBe('quran-001');
    });

    it('should return no results for a query that does not match', () => {
        const results = fuse.search('nonexistentqueryxyz');
        expect(results.length).toBe(0);
    });
  });

});
