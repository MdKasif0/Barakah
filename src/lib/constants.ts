import type { PrayerName } from './types';

export const PRAYER_NAMES: PrayerName[] = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

// `aladhanId` is the numeric method id the Aladhan timings API expects.
export const CALCULATION_METHODS = [
  { value: 'MWL', label: 'Muslim World League', aladhanId: 3 },
  { value: 'ISNA', label: 'Islamic Society of North America', aladhanId: 2 },
  { value: 'Egypt', label: 'Egyptian General Authority of Survey', aladhanId: 5 },
  { value: 'Makkah', label: 'Umm Al-Qura University, Makkah', aladhanId: 4 },
  { value: 'Karachi', label: 'University of Islamic Sciences, Karachi', aladhanId: 1 },
];

export const DEFAULT_CALCULATION_METHOD_ID = 2; // ISNA

export const QURAN_PROGRESS_KEY = 'quranProgress';
export const TOTAL_QURAN_AYAHS = 6236;
