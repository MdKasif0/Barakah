
"use client";

import { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import type { RecitationItem } from '@/lib/types';

const FAVORITES_KEY = 'recitation-favorites';

interface PlaylistContextType {
  queue: RecitationItem[];
  currentTrack: RecitationItem | null;
  currentTrackIndex: number;
  isPlaying: boolean;
  favorites: string[];
  addToQueue: (item: RecitationItem) => void;
  playTrack: (item: RecitationItem, index?: number) => void;
  togglePlayPause: () => void;
  playNext: () => void;
  playPrev: () => void;
  isInQueue: (itemId: string) => boolean;
  toggleFavorite: (itemId: string) => void;
  isFavorite: (itemId: string) => boolean;
  clearPlayer: () => void;
  shuffleQueue: () => void;
  setQueue: (items: RecitationItem[]) => void;
}

const PlaylistContext = createContext<PlaylistContextType | undefined>(undefined);

export const PlaylistProvider = ({ children }: { children: ReactNode }) => {
  const [queue, setQueue] = useState<RecitationItem[]>([]);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    try {
      const storedFavorites = localStorage.getItem(FAVORITES_KEY);
      if (storedFavorites) {
        setFavorites(JSON.parse(storedFavorites));
      }
    } catch (error) {
      console.error("Failed to load favorites from localStorage", error);
    }
  }, []);

  const persistFavorites = (ids: string[]) => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
    } catch (error) {
      console.error("Failed to save favorites to localStorage", error);
    }
  };

  const toggleFavorite = useCallback((itemId: string) => {
    setFavorites(prev => {
      const newFavorites = prev.includes(itemId)
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId];
      persistFavorites(newFavorites);
      return newFavorites;
    });
  }, []);

  const isFavorite = useCallback((itemId: string) => {
    return favorites.includes(itemId);
  }, [favorites]);

  const currentTrack = currentTrackIndex !== -1 ? queue[currentTrackIndex] : null;

  const addToQueue = useCallback((item: RecitationItem) => {
    setQueue(prev => {
        if (prev.find(track => track.id === item.id)) return prev;
        return [...prev, item];
    });
  }, []);

  const playTrack = useCallback((item: RecitationItem, index?: number) => {
    let trackIndex = index;
    
    if (trackIndex === undefined) {
        trackIndex = queue.findIndex(track => track.id === item.id);
    }
    
    if (trackIndex === -1) {
        setQueue(prev => {
            const newQueue = [item, ...prev.filter(t => t.id !== item.id)];
            setCurrentTrackIndex(0);
            return newQueue;
        });
    } else {
        setCurrentTrackIndex(trackIndex);
    }
    setIsPlaying(true);
  }, [queue]);

  const togglePlayPause = useCallback(() => {
    if (currentTrack) {
        setIsPlaying(prev => !prev);
    }
  }, [currentTrack]);
  
  const playNext = useCallback(() => {
    if (queue.length === 0) return;
    const nextIndex = (currentTrackIndex + 1) % queue.length;
    setCurrentTrackIndex(nextIndex);
    setIsPlaying(true);
  }, [currentTrackIndex, queue.length]);

  const playPrev = useCallback(() => {
     if (queue.length === 0) return;
    const prevIndex = (currentTrackIndex - 1 + queue.length) % queue.length;
    setCurrentTrackIndex(prevIndex);
    setIsPlaying(true);
  }, [currentTrackIndex, queue.length]);

  const isInQueue = useCallback((itemId: string) => {
    return queue.some(item => item.id === itemId);
  }, [queue]);

  const clearPlayer = useCallback(() => {
    setIsPlaying(false);
    setCurrentTrackIndex(-1);
    setQueue([]);
  }, []);

  const shuffleQueue = useCallback(() => {
    if (!currentTrack) return;
    
    setQueue(prevQueue => {
        const otherTracks = prevQueue.filter(track => track.id !== currentTrack.id);
        
        // Fisher-Yates shuffle algorithm
        for (let i = otherTracks.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [otherTracks[i], otherTracks[j]] = [otherTracks[j], otherTracks[i]];
        }
        
        const newQueue = [currentTrack, ...otherTracks];
        setCurrentTrackIndex(0); // Current track is now at the start
        return newQueue;
    });

  }, [currentTrack]);

  return (
    <PlaylistContext.Provider value={{ 
        queue, 
        currentTrack, 
        currentTrackIndex,
        isPlaying, 
        favorites,
        addToQueue, 
        playTrack, 
        togglePlayPause, 
        playNext, 
        playPrev,
        isInQueue,
        toggleFavorite,
        isFavorite,
        clearPlayer,
        shuffleQueue,
        setQueue,
    }}>
      {children}
    </PlaylistContext.Provider>
  );
};

export const usePlaylist = () => {
  const context = useContext(PlaylistContext);
  if (context === undefined) {
    throw new Error('usePlaylist must be used within a PlaylistProvider');
  }
  return context;
};
