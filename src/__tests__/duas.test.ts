
import Fuse from 'fuse.js';
import type { Dua } from '@/lib/types';

// Sample data for testing
const mockDuas: Dua[] = [
  {
    id: 'dua-001',
    title: 'Dua for Knowledge',
    arabic: 'رَّبِّ زِدْنِى عِلْمًا',
    transliteration: 'Rabbi zidni ilma',
    translation: 'O my Lord! Increase me in knowledge.',
    source: 'Quran 20:114',
    categories: ['knowledge', 'daily'],
    tags: ['study', 'learning'],
    audioUrl: null,
    license: 'public-domain',
    authenticity: 'sahih',
  },
  {
    id: 'dua-002',
    title: 'Dua for Parents',
    arabic: 'رَّبِّ ٱرْحَمْهُمَا كَمَا رَبَّيَانِى صَغِيرًا',
    transliteration: 'Rabbi irhamhuma kama rabbayani sagheera',
    translation: 'My Lord, have mercy upon them as they brought me up [when I was] small.',
    source: 'Quran 17:24',
    categories: ['family', 'parents'],
    tags: ['mercy'],
    audioUrl: null,
    license: 'public-domain',
    authenticity: 'sahih',
  },
  {
    id: 'dua-003',
    title: 'Dua for Protection',
    arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
    transliteration: 'A\'udhu bikalimatillahi at-tammati min sharri ma khalaq',
    translation: 'I seek refuge in the perfect words of Allah from the evil of that which He has created.',
    source: 'Sahih Muslim',
    categories: ['protection', 'evening'],
    tags: ['evil eye', 'safety'],
    audioUrl: null,
license: 'public-domain',
    authenticity: 'sahih',
  },
];

// Mock Fuse.js setup
const fuse = new Fuse(mockDuas, {
  keys: ['title', 'translation', 'transliteration'],
  includeScore: true,
  threshold: 0.3,
});


describe('Duas Page Logic', () => {

  describe('Search Functionality', () => {
    it('should find duas by title', () => {
      const results = fuse.search('knowledge');
      expect(results.length).toBe(1);
      expect(results[0].item.id).toBe('dua-001');
    });

    it('should find duas by translation content', () => {
      const results = fuse.search('mercy');
      expect(results.length).toBe(1);
      expect(results[0].item.id).toBe('dua-002');
    });

    it('should find duas by transliteration', () => {
        const results = fuse.search('rabbayani');
        expect(results.length).toBe(1);
        expect(results[0].item.id).toBe('dua-002');
    });

    it('should return no results for a query that does not match', () => {
      const results = fuse.search('xyznonexistentquery');
      expect(results.length).toBe(0);
    });

    it('should handle fuzzy search correctly', () => {
        const results = fuse.search('proction'); // Misspelled "protection"
        expect(results.length).toBe(1);
        expect(results[0].item.id).toBe('dua-003');
    });
  });

  describe('Favorites Toggling', () => {
    let favorites: string[] = [];

    const toggleFavorite = (duaId: string) => {
      if (favorites.includes(duaId)) {
        favorites = favorites.filter(id => id !== duaId);
      } else {
        favorites.push(duaId);
      }
    };
    
    beforeEach(() => {
        favorites = []; // Reset favorites before each test
    });

    it('should add a dua to favorites', () => {
      toggleFavorite('dua-001');
      expect(favorites).toContain('dua-001');
      expect(favorites.length).toBe(1);
    });

    it('should remove a dua from favorites', () => {
      // Add it first
      toggleFavorite('dua-001');
      expect(favorites).toContain('dua-001');
      
      // Then remove it
      toggleFavorite('dua-001');
      expect(favorites).not.toContain('dua-001');
      expect(favorites.length).toBe(0);
    });

    it('should handle multiple favorites correctly', () => {
      toggleFavorite('dua-001');
      toggleFavorite('dua-003');
      expect(favorites).toEqual(['dua-001', 'dua-003']);
    });
  });

  describe('Category Filtering', () => {
    it('should filter duas by a single category', () => {
        const activeCategories = ['family'];
        const filtered = mockDuas.filter(dua => 
            activeCategories.every(cat => dua.categories.includes(cat))
        );
        expect(filtered.length).toBe(1);
        expect(filtered[0].id).toBe('dua-002');
    });

    it('should filter duas by multiple categories (AND logic)', () => {
        const activeCategories = ['knowledge', 'daily'];
        const filtered = mockDuas.filter(dua => 
            activeCategories.every(cat => dua.categories.includes(cat))
        );
        expect(filtered.length).toBe(1);
        expect(filtered[0].id).toBe('dua-001');
    });

    it('should return no results if a dua does not match all selected categories', () => {
        const activeCategories = ['family', 'daily'];
        const filtered = mockDuas.filter(dua => 
            activeCategories.every(cat => dua.categories.includes(cat))
        );
        expect(filtered.length).toBe(0);
    });
  });
});
