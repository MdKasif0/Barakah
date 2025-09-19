
import { promises as fs } from 'fs';
import path from 'path';
import type { RecitationData, RecitationItem } from './types';

const dataDirectory = path.join(process.cwd(), 'public/data/recitation');

/**
 * Extracts the YouTube video ID from a URL.
 * Supports various YouTube URL formats.
 * @param url - The YouTube URL.
 * @returns The video ID or null if not found.
 */
function extractYouTubeId(url: string): string | null {
  if (!url) return null;
  let videoId: string | null = null;
  // Standard watch URL
  const urlParams = new URLSearchParams(new URL(url).search);
  videoId = urlParams.get('v');
  if (videoId) return videoId;

  // Shortened URL
  const shortUrlMatch = url.match(/youtu\.be\/([^&?#]+)/);
  if (shortUrlMatch) return shortUrlMatch[1];
  
  // Embed URL
  const embedUrlMatch = url.match(/\/embed\/([^&?#]+)/);
  if (embedUrlMatch) return embedUrlMatch[1];

  return null;
}

let cachedData: RecitationData | null = null;

/**
 * Reads all JSON files from the recitation data directory,
 * normalizes the data, and caches it.
 * @returns A promise that resolves to the structured recitation data.
 */
export async function loadRecitationData(): Promise<RecitationData> {
  if (cachedData) {
    return cachedData;
  }

  const allData: RecitationData = {};

  try {
    const filenames = await fs.readdir(dataDirectory);
    const jsonFiles = filenames.filter(fn => fn.endsWith('.json'));

    for (const filename of jsonFiles) {
      const category = path.basename(filename, '.json');
      const filePath = path.join(dataDirectory, filename);
      const fileContents = await fs.readFile(filePath, 'utf8');
      
      const items: RecitationItem[] = JSON.parse(fileContents);
      
      // Normalize each item
      const normalizedItems = items.map(item => ({
        ...item,
        youtubeId: extractYouTubeId(item.youtubeUrl)
      }));

      allData[category] = normalizedItems;
    }
  } catch (error) {
    console.error('Failed to load recitation data:', error);
    // Return empty object on error to prevent app crash
    return {};
  }
  
  cachedData = allData;
  return cachedData;
}
