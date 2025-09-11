
"use client";

import { useState, useEffect, useCallback } from 'react';

type PrayerNotificationSettings = {
  fajr: boolean;
  dhuhr: boolean;
  asr: boolean;
  maghrib: boolean;
  isha: boolean;
};

type Settings = {
  calculationMethod: string;
  language: 'en' | 'ar';
  timeFormat: '12h' | '24h';
  location: { latitude: number; longitude: number; city: string } | null;
  notifications: PrayerNotificationSettings;
  adhanAudio: PrayerNotificationSettings;
  selectedFeatures: string[];
};

const defaultSettings: Settings = {
  calculationMethod: 'ISNA',
  language: 'en',
  timeFormat: '12h',
  location: null,
  notifications: {
    fajr: true,
    dhuhr: true,
    asr: true,
    maghrib: true,
    isha: true,
  },
  adhanAudio: {
    fajr: true,
    dhuhr: false,
    asr: false,
    maghrib: true,
    isha: false,
  },
  selectedFeatures: ['donate', 'ai', 'tasbih', 'qibla', 'meditation', 'calendar', 'duas', 'books'],
};


const SETTINGS_KEY = 'barakah-settings';

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const storedSettings = localStorage.getItem(SETTINGS_KEY);
      if (storedSettings) {
        const parsed = JSON.parse(storedSettings);
        // Merge stored settings with defaults to avoid breakages on new settings
        setSettings(prev => ({ ...defaultSettings, ...parsed, notifications: {...defaultSettings.notifications, ...parsed.notifications}, adhanAudio: {...defaultSettings.adhanAudio, ...parsed.adhanAudio} }));
      }
    } catch (error) {
      console.error("Failed to load settings from localStorage", error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const updateSettings = useCallback((newSettings: Partial<Settings>) => {
    setSettings(prevSettings => {
      const updated = { ...prevSettings, ...newSettings };
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
      } catch (error) {
        console.error("Failed to save settings to localStorage", error);
      }
      return updated;
    });
  }, []);

  return { settings, updateSettings, isLoaded };
}
