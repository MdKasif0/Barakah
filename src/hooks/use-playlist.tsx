
"use client";

import { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import type { RecitationItem } from '@/lib/types';

interface PlaylistContextType {
  queue: RecitationItem[];
  currentTrack: RecitationItem | null;
  currentTrackIndex: number;
  isPlaying: boolean;
  addToQueue: (item: RecitationItem) => void;
  playTrack: (item: RecitationItem, index?: number) => void;
  togglePlayPause: () => void;
  playNext: () => void;
  playPrev: () => void;
  isInQueue: (itemId: string) => boolean;
}

const PlaylistContext = createContext<PlaylistContextType | undefined>(undefined);

export const PlaylistProvider = ({ children }: { children: ReactNode }) => {
  const [queue, setQueue] = useState<RecitationItem[]>([]);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);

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
            const newQueue = [...prev, item];
            setCurrentTrackIndex(newQueue.length - 1);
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

  return (
    <PlaylistContext.Provider value={{ 
        queue, 
        currentTrack, 
        currentTrackIndex,
        isPlaying, 
        addToQueue, 
        playTrack, 
        togglePlayPause, 
        playNext, 
        playPrev,
        isInQueue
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
