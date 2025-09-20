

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
  duration?: number;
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
