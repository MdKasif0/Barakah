
export type PrayerName = 'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';

export type PrayerTimes = {
  [key in PrayerName]: string;
};

export interface Ayah {
  number: number;
  numberInSurah: number;
  text: string;
}

export interface Surah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  revelationType: string;
  numberOfAyahs: number;
  ayahs: Ayah[];
}

export interface Dua {
  id: string;
  title: string;
  arabic: string;
  transliteration: string;
  translation: string;
  source: string;
  categories: string[];
  tags: string[];
  audioUrl: string | null;
  license: string;
  authenticity: 'sahih' | 'hasan' | 'daif' | 'various' | 'unknown';
}

export interface Reciter {
    id: number;
    name: string;
    style: string;
    youtubeChannel: string;
    surahVideoIds: {
        [surahNumber: number]: string;
    };
}

export interface AudioTimestamp {
    verse_key: string;
    timestamp_from: number;
    timestamp_to: number;
}


// New type for recitation items
export interface RecitationItem {
  id: string;
  title: string;
  youtubeUrl: string;
  category: string;
  description?: string;
  duration: number | null;
  tags: string[];
  thumbnail?: string;
  addedAt: string;
  // Normalized field
  youtubeId: string | null;
}

// Type for the structured recitation data
export interface RecitationData {
  [category: string]: RecitationItem[];
}


// Quran Metadata Types
export interface SurahMetadata {
  /** The absolute starting verse index of the sura. */
  start: number;
  /** The number of verses in the sura. */
  ayas: number;
  /** The revelation order of the sura. */
  order: number;
  /** The number of rukus in the sura. */
  rukus: number;
  /** The Arabic name of the sura. */
  name: string;
  /** The transliterated name of the sura. */
  tname: string;
  /** The English name of the sura. */
  ename: string;
  /** The type of the sura (Meccan or Medinan). */
  type: 'Meccan' | 'Medinan';
}

export interface JuzMetadata {
  sura: number;
  aya: number;
}

export interface SajdaMetadata {
  sura: number;
  aya: number;
  type: 'recommended' | 'obligatory';
  ayas?: number; // Optional based on original file, correcting for TS
}

export interface Verse {
    numberInSurah: number;
    arabicText: string;
    englishText: string;
    transliteration: string;
}

export interface FullSurah extends SurahMetadata {
    verses: Verse[];
}
