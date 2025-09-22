
import { suraMetadata } from './quran-metadata';
import type { FullSurah, SurahMetadata, Verse } from './types';

// Caching mechanism to avoid re-fetching and re-parsing files
const fileCache: { [key: string]: string } = {};
const parsedCache: { [key: string]: { [key: string]: string } } = {};

/**
 * Fetches a text file from the public directory.
 * Implements a simple cache to avoid redundant network requests.
 * @param path - The path to the file in the /public directory.
 * @returns The content of the file as a string.
 */
async function fetchFile(path: string): Promise<string> {
  if (fileCache[path]) {
    return fileCache[path];
  }
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Failed to fetch file: ${path}`);
  }
  const text = await response.text();
  fileCache[path] = text;
  return text;
}

/**
 * Parses a Quran text file (e.g., arabic-quran.txt).
 * The format is assumed to be: sura|aya|text
 * @param text - The string content of the file.
 * @returns A dictionary mapping "sura:aya" to the verse text.
 */
function parseQuranText(text: string): { [key: string]: string } {
  const verses: { [key: string]: string } = {};
  const lines = text.split('\n');
  for (const line of lines) {
    if (!line) continue;
    const parts = line.split('|');
    if (parts.length === 3) {
      const [sura, aya, content] = parts;
      verses[`${sura}:${aya}`] = content;
    }
  }
  return verses;
}

/**
 * Fetches and parses a Quran file, using a cache to avoid re-processing.
 * @param filePath - The path to the Quran text file.
 * @returns A promise that resolves to the parsed verse dictionary.
 */
async function getParsedVerses(filePath: string): Promise<{ [key: string]: string }> {
  if (parsedCache[filePath]) {
    return parsedCache[filePath];
  }
  const fileContent = await fetchFile(filePath);
  const parsed = parseQuranText(fileContent);
  parsedCache[filePath] = parsed;
  return parsed;
}

/**
 * Retrieves a complete Surah with its metadata and all its verses
 * in both Arabic and English.
 * @param surahNumber - The number of the surah to retrieve (1-114).
 * @returns A promise that resolves to a FullSurah object, or null if not found.
 */
export async function getSurah(surahNumber: number): Promise<FullSurah | null> {
  if (surahNumber < 1 || surahNumber > 114) {
    return null;
  }

  const metadata: SurahMetadata = suraMetadata[surahNumber];
  if (!metadata) {
    return null;
  }

  try {
    const [arabicVerses, englishVerses, transliterationVerses] = await Promise.all([
      getParsedVerses('/data/quran-data/arabic-quran.txt'),
      getParsedVerses('/data/quran-data/english-quran.txt'),
      getParsedVerses('/data/quran-data/quran-transliteration.txt'),
    ]);

    const verses: Verse[] = [];
    for (let i = 1; i <= metadata.ayas; i++) {
      const key = `${surahNumber}:${i}`;
      verses.push({
        numberInSurah: i,
        arabicText: arabicVerses[key] || '',
        englishText: englishVerses[key] || '',
        transliteration: transliterationVerses[key] || '',
      });
    }

    return {
      ...metadata,
      verses,
    };
  } catch (error) {
    console.error(`Error loading surah ${surahNumber}:`, error);
    throw error; // Re-throw to be handled by the caller
  }
}
