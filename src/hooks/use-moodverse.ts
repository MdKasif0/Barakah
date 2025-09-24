
"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';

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
  arabic: string;
  transliteration: string;
  translation_snippet: string;
}

type MoodVerseData = {
  [key in Mood]?: MoodVerse[];
};

const MOODVERSE_DATA_PATH = '/data/moodverses/moodverses.json';
const LAST_MOOD_KEY = 'barakah-last-mood';
const FAVORITES_KEY = 'barakah-moodverse-favorites';

export function useMoodVerse() {
  const [data, setData] = useState<MoodVerseData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeMood, setActiveMoodState] = useState<Mood>('hopeful');
  const [currentVerse, setCurrentVerse] = useState<MoodVerse | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  
  // Load initial state from localStorage
  useEffect(() => {
    try {
      const savedMood = localStorage.getItem(LAST_MOOD_KEY) as Mood;
      if (savedMood) {
        setActiveMoodState(savedMood);
      }
      const savedFavorites = localStorage.getItem(FAVORITES_KEY);
      if (savedFavorites) {
        setFavorites(JSON.parse(savedFavorites));
      }
    } catch (e) {
      console.error("Could not access localStorage", e);
    }
  }, []);
  
  // Fetch data
  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch(MOODVERSE_DATA_PATH);
        if (!response.ok) {
          throw new Error('Failed to fetch mood verses data.');
        }
        const jsonData: MoodVerseData = await response.json();
        setData(jsonData);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  const getRandomVerse = useCallback(() => {
    if (!data) return null;

    const allVerses: MoodVerse[] = Object.values(data).flat();
    if (allVerses.length === 0) return null;
    
    const randomIndex = Math.floor(Math.random() * allVerses.length);
    const randomVerse = allVerses[randomIndex];
    setCurrentVerse(randomVerse);
    setActiveMoodState('surprise'); // Set mood to surprise when a random verse is picked
  }, [data]);
  
  // Update verse when data or mood changes
  useEffect(() => {
    if (!data || isLoading) return;

    if (activeMood === 'surprise' && !currentVerse) {
      getRandomVerse();
      return;
    }

    const versesForMood = data[activeMood];
    if (versesForMood && versesForMood.length > 0) {
      // For simplicity, pick a random verse from the selected mood category
      const randomIndex = Math.floor(Math.random() * versesForMood.length);
      setCurrentVerse(versesForMood[randomIndex]);
    } else {
      setCurrentVerse(null);
    }
  }, [activeMood, data, isLoading, getRandomVerse, currentVerse]);

  const setActiveMood = (mood: Mood) => {
    setActiveMoodState(mood);
    try {
      localStorage.setItem(LAST_MOOD_KEY, mood);
    } catch (e) {
        console.error("Could not access localStorage", e);
    }
  };

  const toggleFavorite = useCallback((verseId: string) => {
    setFavorites(prev => {
      const newFavorites = prev.includes(verseId)
        ? prev.filter(id => id !== verseId)
        : [...prev, verseId];
      
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
      } catch (e) {
         console.error("Could not access localStorage", e);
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
    isLoading,
    error,
    favorites,
    isFavorite,
    toggleFavorite,
    getRandomVerse,
  };
}
