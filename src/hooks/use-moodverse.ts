
"use client";

import { useState, useEffect, useCallback } from 'react';
import { getSurah } from '@/lib/quran-loader';

export type Mood =
  | 'sad'
  | 'stress'
  | 'demotivated'
  | 'hopeful'
  | 'grateful'
  | 'courage'
  | 'patience'
  | 'forgiveness'
  | 'calm'
  | 'surprise';

export interface MoodVerse {
  id: string;
  ref: string;
  sura: number;
  ayah: number;
  arabic: string;
  transliteration: string;
  translation: string;
  moods: Mood[];
  verse_of_the_day_date?: string;
}

const MOODVERSE_DATA_PATH = '/data/moodverses/moodverses.json';
const LAST_MOOD_KEY = 'barakah-last-mood';
const FAVORITES_KEY = 'barakah-moodverse-favorites';
const HISTORY_KEY = 'barakah-moodverse-history';
const HISTORY_SIZE = 5; // Remember the last 5 verses per mood to avoid repetition

// Simple seeded random number generator for reproducible results
const seededRandom = (seed: number) => {
    const x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
};

export function useMoodVerse() {
  const [data, setData] = useState<MoodVerse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeMood, setActiveMoodState] = useState<Mood>('hopeful');
  const [currentVerse, setCurrentVerse] = useState<MoodVerse | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [history, setHistory] = useState<Record<string, string[]>>({});
  const [verseSelectionMode, setVerseSelectionMode] = useState<'daily' | 'random'>('daily');

  // Load initial state from localStorage
  useEffect(() => {
    try {
      const savedMood = localStorage.getItem(LAST_MOOD_KEY) as Mood;
      if (savedMood) setActiveMoodState(savedMood);

      const savedFavorites = localStorage.getItem(FAVORITES_KEY);
      if (savedFavorites) setFavorites(JSON.parse(savedFavorites));
      
      const savedHistory = localStorage.getItem(HISTORY_KEY);
      if (savedHistory) setHistory(JSON.parse(savedHistory));

    } catch (e) {
      console.error("Could not access localStorage", e);
    }
  }, []);
  
  // Fetch data
  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch(MOODVERSE_DATA_PATH);
        if (!response.ok) throw new Error('Failed to fetch mood verses data.');
        const jsonData: MoodVerse[] = await response.json();
        setData(jsonData);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  const updateHistory = useCallback((mood: Mood, verseId: string) => {
    setHistory(prev => {
      const newHistory = { ...prev };
      if (!newHistory[mood]) {
          newHistory[mood] = [];
      }
      newHistory[mood] = [verseId, ...newHistory[mood]].slice(0, HISTORY_SIZE);
      try {
          localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
      } catch(e) {
          console.error("Could not access localStorage for history", e);
      }
      return newHistory;
    });
  }, []);
  
  const getFullVerse = useCallback(async (verse: MoodVerse) => {
    if (!verse) return null;
    try {
      const surahData = await getSurah(verse.sura);
      const fullVerseData = surahData?.verses.find(v => v.numberInSurah === verse.ayah);
      if (fullVerseData) {
        return {
          ...verse,
          translation: fullVerseData.englishText,
          arabic: fullVerseData.arabicText,
          transliteration: fullVerseData.transliteration,
        };
      }
    } catch (e) {
      console.error("Failed to fetch full verse", e);
    }
    // Fallback to snippet if full fetch fails
    return verse;
  }, []);


  const getVerse = useCallback(() => {
    if (!data.length || isLoading) return;

    let versePool: MoodVerse[];
    if (activeMood === 'surprise') {
        versePool = data;
    } else {
        versePool = data.filter(v => v.moods.includes(activeMood));
    }

    if (!versePool.length) {
        setCurrentVerse(null);
        return;
    }

    let selectedVerse: MoodVerse | null = null;
    
    if (verseSelectionMode === 'daily' && activeMood !== 'surprise') {
        const today = new Date();
        const dateSeed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
        const moodSeed = activeMood.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        const seed = dateSeed + moodSeed;
        const randomIndex = Math.floor(seededRandom(seed) * versePool.length);
        selectedVerse = versePool[randomIndex];
        selectedVerse.verse_of_the_day_date = today.toISOString().split('T')[0];
    } else {
        // Random selection logic
        const moodHistory = history[activeMood] || [];
        const availableVerses = versePool.filter(v => !moodHistory.includes(v.id));

        if (availableVerses.length > 0) {
            const randomIndex = Math.floor(Math.random() * availableVerses.length);
            selectedVerse = availableVerses[randomIndex];
        } else {
            // If all verses for this mood have been shown recently, just pick any from the pool
            const randomIndex = Math.floor(Math.random() * versePool.length);
            selectedVerse = versePool[randomIndex];
        }
    }

    if (selectedVerse) {
        getFullVerse(selectedVerse).then(fullVerse => {
          if (fullVerse) {
            setCurrentVerse(fullVerse);
            if (activeMood !== 'surprise') {
                updateHistory(activeMood, fullVerse.id);
            }
          }
        });
    } else {
        setCurrentVerse(null);
    }
  }, [data, isLoading, activeMood, verseSelectionMode, getFullVerse, history, updateHistory]);


  // Update verse when dependencies change
  useEffect(() => {
    if (data.length > 0) {
      getVerse();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMood, verseSelectionMode, data.length]);


  const setActiveMood = (mood: Mood) => {
    setActiveMoodState(mood);
    try {
      localStorage.setItem(LAST_MOOD_KEY, mood);
    } catch (e) {
        console.error("Could not access localStorage for mood", e);
    }
  };

  const getAnotherVerse = useCallback(() => {
    getVerse();
  }, [getVerse]);

  const toggleFavorite = useCallback((verseId: string) => {
    setFavorites(prev => {
      const newFavorites = prev.includes(verseId)
        ? prev.filter(id => id !== verseId)
        : [...prev, verseId];
      
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
      } catch (e) {
         console.error("Could not access localStorage for favorites", e);
      }
      return newFavorites;
    });
  }, []);

  const isFavorite = useCallback((verseId: string) => {
    return favorites.includes(verseId);
  }, [favorites]);

  return {
    activeMood,
    setActiveMood,
    currentVerse,
    isLoading: isLoading || (data.length > 0 && !currentVerse),
    error,
    favorites,
    isFavorite,
    toggleFavorite,
    getAnotherVerse,
    verseSelectionMode,
    setVerseSelectionMode
  };
}
