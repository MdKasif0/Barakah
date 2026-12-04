
"use client";

import { createContext, useContext, useState, ReactNode, useCallback, useEffect, useRef } from 'react';
import YouTube from 'react-youtube';
import type { YouTubeEvent, YouTubePlayer } from 'react-youtube';
import type { RecitationItem } from '@/lib/types';

const FAVORITES_KEY = 'recitation-favorites';

interface PlaylistContextType {
  queue: RecitationItem[];
  currentTrack: RecitationItem | null;
  currentTrackIndex: number;
  isPlaying: boolean;
  favorites: string[];
  /** Seconds played in the current track. */
  currentTime: number;
  /** Length of the current track in seconds (0 until known). */
  duration: number;
  seekTo: (seconds: number) => void;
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
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // One hidden YouTube player for the whole app. It stays mounted across
  // pages and pause/resume so playback position is never lost.
  const playerRef = useRef<YouTubePlayer | null>(null);
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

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

  const currentTrack = currentTrackIndex >= 0 && currentTrackIndex < queue.length ? queue[currentTrackIndex] : null;
  const currentVideoId = currentTrack?.youtubeId ?? null;

  // Reset the progress display whenever the track changes.
  useEffect(() => {
    setCurrentTime(0);
    setDuration(0);
  }, [currentVideoId]);

  // Keep the player in sync with the play/pause state.
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    try {
      if (isPlaying) player.playVideo();
      else player.pauseVideo();
    } catch (error) {
      console.error("YouTube player control failed:", error);
    }
  }, [isPlaying]);

  // Poll playback position while playing.
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(async () => {
      const player = playerRef.current;
      if (!player) return;
      const [elapsed, total] = await Promise.all([player.getCurrentTime(), player.getDuration()]);
      if (typeof elapsed === 'number') setCurrentTime(elapsed);
      if (typeof total === 'number' && total > 0) setDuration(total);
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const seekTo = useCallback((seconds: number) => {
    playerRef.current?.seekTo(seconds, true);
    setCurrentTime(seconds);
  }, []);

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
        setQueue(prev => [item, ...prev.filter(t => t.id !== item.id)]);
        setCurrentTrackIndex(0);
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
    if (queue.length === 1) {
      // Same video again: the id doesn't change, so restart it explicitly.
      playerRef.current?.seekTo(0, true);
      playerRef.current?.playVideo();
    }
    setCurrentTrackIndex(prev => (prev + 1) % queue.length);
    setIsPlaying(true);
  }, [queue.length]);

  const playPrev = useCallback(() => {
    if (queue.length === 0) return;
    // Like most players: restart the track unless we're near its beginning.
    if (currentTime > 3) {
      seekTo(0);
      return;
    }
    setCurrentTrackIndex(prev => (prev - 1 + queue.length) % queue.length);
    setIsPlaying(true);
  }, [queue.length, currentTime, seekTo]);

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

        return [currentTrack, ...otherTracks];
    });
    setCurrentTrackIndex(0); // Current track is now at the start
  }, [currentTrack]);

  const handleReady = (event: YouTubeEvent) => {
    playerRef.current = event.target;
    if (isPlayingRef.current) event.target.playVideo();
    else event.target.pauseVideo();
  };

  return (
    <PlaylistContext.Provider value={{
        queue,
        currentTrack,
        currentTrackIndex,
        isPlaying,
        favorites,
        currentTime,
        duration,
        seekTo,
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
      {currentVideoId && (
        <div className="fixed -left-[9999px] top-0 h-px w-px overflow-hidden" aria-hidden="true">
          <YouTube
            videoId={currentVideoId}
            opts={{ height: '1', width: '1', playerVars: { autoplay: 1, controls: 0, playsinline: 1 } }}
            onReady={handleReady}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnd={playNext}
            onError={(e: YouTubeEvent<number>) => console.error("YouTube Player Error:", e.data)}
          />
        </div>
      )}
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
