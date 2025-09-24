
"use client";

import { useState, useEffect, useCallback, createContext, useContext, ReactNode } from 'react';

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
  tasbihTheme: 'minimal' | 'wooden' | 'pearl';
  qiblaSound: boolean;
  calendarView: 'gregorian' | 'hijri' | 'dual';
  firstDayOfWeek: 0 | 1; // 0 for Sunday, 1 for Monday
  offlineMode: boolean;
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
  selectedFeatures: ['donate', 'ai', 'tasbih', 'qibla', 'meditation', 'moodverse', 'calendar', 'duas', 'books', 'zakat', 'daily-updates', 'sunnah', 'history', 'haram-things', 'teaching', 'recitation', 'quran'],
  tasbihTheme: 'minimal',
  qiblaSound: true,
  calendarView: 'dual',
  firstDayOfWeek: 1, // Default to Monday
  offlineMode: false,
};


const SETTINGS_KEY = 'barakah-settings';

type SettingsContextType = {
    settings: Settings;
    updateSettings: (newSettings: Partial<Settings>) => void;
    isLoaded: boolean;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);


export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const storedSettings = localStorage.getItem(SETTINGS_KEY);
      if (storedSettings) {
        const parsed = JSON.parse(storedSettings);
        if (parsed.selectedFeatures.includes('sunnat')) {
          parsed.selectedFeatures = parsed.selectedFeatures.map((feature: string) => feature === 'sunnat' ? 'sunnah' : feature);
        }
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

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, isLoaded }}>
      {children}
    </SettingsContext.Provider>
  );
}


export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
