import type { IFuseOptions } from 'fuse.js';
import type { Dua, RecitationItem } from './types';

// `ignoreLocation` lets a word match anywhere in long fields such as a dua
// translation or a recitation description; without it Fuse only scores
// matches near the start of the text well.

export const DUA_SEARCH_OPTIONS: IFuseOptions<Dua> = {
  keys: ['title', 'translation', 'transliteration', 'tags'],
  includeScore: true,
  includeMatches: true,
  threshold: 0.3,
  minMatchCharLength: 2,
  ignoreLocation: true,
};

export const RECITATION_SEARCH_OPTIONS: IFuseOptions<RecitationItem> = {
  keys: ['title', 'tags', 'description'],
  includeScore: true,
  threshold: 0.3,
  ignoreLocation: true,
};
