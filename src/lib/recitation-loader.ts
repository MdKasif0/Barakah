
import type { RecitationData, RecitationItem } from './types';

/**
 * Extracts the YouTube video ID from a URL.
 * Supports various YouTube URL formats.
 * @param url - The YouTube URL.
 * @returns The video ID or null if not found.
 */
function extractYouTubeId(url: string): string | null {
  if (!url) return null;
  let videoId: string | null = null;
  
  try {
    const urlObject = new URL(url);
    // Standard watch URL
    const urlParams = new URLSearchParams(urlObject.search);
    videoId = urlParams.get('v');
    if (videoId) return videoId;
  } catch (e) {
    // Invalid URL, proceed to regex matching
  }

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
 * Fetches all JSON files from the public recitation data directory,
 * normalizes the data, and caches it.
 * This function is designed to run on the client-side.
 * @returns A promise that resolves to the structured recitation data.
 */
export async function loadRecitationData(): Promise<RecitationData> {
  if (cachedData) {
    return cachedData;
  }

  const allData: RecitationData = {};

  try {
    // 1. Fetch the index file to discover categories
    const indexResponse = await fetch('/data/recitation/index.json');
    if (!indexResponse.ok) {
        throw new Error('Failed to fetch recitation index');
    }
    const { categories } = await indexResponse.json();

    // 2. Fetch the JSON file for each category
    const categoryPromises = categories.map(async (categoryFile: string) => {
        const response = await fetch(`/data/recitation/${categoryFile}`);
        if (!response.ok) {
            console.warn(`Failed to fetch data for category: ${categoryFile}`);
            return [categoryFile, []]; // Return empty array for this category
        }
        const items: RecitationItem[] = await response.json();
        
        // Normalize each item
        const normalizedItems = items.map(item => ({
            ...item,
            youtubeId: extractYouTubeId(item.youtubeUrl)
        }));

        return [categoryFile, normalizedItems];
    });

    const results = await Promise.all(categoryPromises);
    
    for (const [categoryFile, items] of results) {
        if (categoryFile) {
            // Correctly derive the category name (e.g., "quran-audio.json" -> "quran")
            const categoryName = (categoryFile as string).replace('.json', '').replace('-audio', '');
            allData[categoryName] = items as RecitationItem[];
        }
    }

  } catch (error) {
    console.error('Failed to load recitation data:', error);
    // Return empty object on error to prevent app crash
    return {};
  }
  
  cachedData = allData;
  return cachedData;
}
