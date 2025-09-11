"use client";

import { useState, useEffect, useCallback } from 'react';

type Settings = {
  calculationMethod: string;
  adhanAudio: boolean;
  language: string;
  location: { latitude: number; longitude: number; city: string } | null;
};

const defaultSettings: Settings = {
  calculationMethod: 'ISNA',
  adhanAudio: true,
  language: 'en',
  location: null,
};

const SETTINGS_KEY = 'barakah-settings';

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const storedSettings = localStorage.getItem(SETTINGS_KEY);
      if (storedSettings) {
        setSettings(JSON.parse(storedSettings));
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
