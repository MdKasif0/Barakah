
"use client";

import { useState, useEffect, useCallback } from 'react';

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
  const [allVerses, setAllVerses] = useState<MoodVerse[]>([]);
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
  
  // Fetch all verse data once
  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch(MOODVERSE_DATA_PATH);
        if (!response.ok) throw new Error('Failed to fetch mood verses data.');
        const jsonData: MoodVerse[] = await response.json();
        setAllVerses(jsonData);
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
      const newHistoryForMood = [verseId, ...(prev[mood] || [])].slice(0, HISTORY_SIZE);
      const newHistory = { ...prev, [mood]: newHistoryForMood };
      
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
      } catch (e) {
        console.error("Could not write history to localStorage", e);
      }
      
      return newHistory;
    });
  }, []);

  const getVerse = useCallback(() => {
    if (!allVerses.length) return;

    let versePool: MoodVerse[];
    if (activeMood === 'surprise') {
        versePool = allVerses;
    } else {
        versePool = allVerses.filter(v => v.moods.includes(activeMood));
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
        const moodHistory = history[activeMood] || [];
        const availableVerses = versePool.filter(v => !moodHistory.includes(v.id));

        if (availableVerses.length > 0) {
            const randomIndex = Math.floor(Math.random() * availableVerses.length);
            selectedVerse = availableVerses[randomIndex];
        } else {
            const randomIndex = Math.floor(Math.random() * versePool.length);
            selectedVerse = versePool[randomIndex];
        }
    }

    if (selectedVerse) {
        setCurrentVerse(selectedVerse);
        if (activeMood !== 'surprise') {
            updateHistory(activeMood, selectedVerse.id);
        }
    } else {
        setCurrentVerse(null);
    }
  }, [allVerses, activeMood, verseSelectionMode, history, updateHistory]);

  // Main effect to get a verse when dependencies change
  useEffect(() => {
    if (allVerses.length > 0) {
      getVerse();
    }
  }, [activeMood, verseSelectionMode, allVerses, getVerse]);


  const setActiveMood = (mood: Mood) => {
    setActiveMoodState(mood);
    try {
      localStorage.setItem(LAST_MOOD_KEY, mood);
    } catch (e) {
        console.error("Could not write mood to localStorage", e);
    }
  };

  const getAnotherVerse = () => {
    getVerse();
  };

  const toggleFavorite = (verseId: string) => {
    setFavorites(prev => {
      const newFavorites = prev.includes(verseId)
        ? prev.filter(id => id !== verseId)
        : [...prev, verseId];
      
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
      } catch (e) {
         console.error("Could not write favorites to localStorage", e);
      }
      return newFavorites;
    });
  };

  const isFavorite = (verseId: string) => {
    return favorites.includes(verseId);
  };

  return {
    activeMood,
    setActiveMood,
    currentVerse,
    isLoading: isLoading || (allVerses.length > 0 && !currentVerse),
    error,
    favorites,
    isFavorite,
    toggleFavorite,
    getAnotherVerse,
    verseSelectionMode,
    setVerseSelectionMode
  };
}
