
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
  pushNotificationsEnabled: boolean;
  selectedFeatures: string[];
  tasbihTheme: 'minimal' | 'wooden' | 'pearl';
  qiblaSound: boolean;
  calendarView: 'gregorian' | 'hijri' | 'dual';
  firstDayOfWeek: 0 | 1; // 0 for Sunday, 1 for Monday
  offlineMode: boolean;
};

// IMPORTANT: You must generate your own VAPID keys and place the public key here.
// Use a library like `web-push` to generate them.
const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || "BCy8LooZhDh9Hq1moKzeEYWC1M5iPztLyG0CCU0bI63Yv92r5jk9Ad1tTSO9-0IZQ9PX8rtZisk3Mam0JDyQeHU";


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
  pushNotificationsEnabled: false,
  selectedFeatures: ['donate', 'moodverse', 'ai', 'tasbih', 'qibla', 'meditation', 'calendar', 'duas', 'books', 'zakat', 'daily-updates', 'sunnah', 'history', 'haram-things', 'teaching', 'recitation', 'quran'],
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
    subscribeToPush: () => Promise<boolean>;
    unsubscribeFromPush: () => Promise<void>;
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
        if (parsed.selectedFeatures && parsed.selectedFeatures.includes('sunnat')) {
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

   const urlBase64ToUint8Array = (base64String: string) => {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  };

  const subscribeToPush = async (): Promise<boolean> => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        return false;
    }

    if (Notification.permission === 'denied') {
        return false;
    }

    if (VAPID_PUBLIC_KEY === "YOUR_VAPID_PUBLIC_KEY_HERE") {
        console.error("VAPID public key is not set. Cannot subscribe to push notifications.");
        return false;
    }

    try {
        const registration = await navigator.serviceWorker.ready;
        let subscription = await registration.pushManager.getSubscription();

        if (!subscription) {
             subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
            });
        }

        // Send the subscription to the backend
        const response = await fetch('/api/save-subscription', {
            method: 'POST',
            body: JSON.stringify({ 
                subscription, 
                location: settings.location,
                calculationMethod: settings.calculationMethod
            }),
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            console.error('Failed to save subscription to server.');
            await subscription.unsubscribe();
            return false;
        }

        updateSettings({ pushNotificationsEnabled: true });
        return true;
    } catch (error) {
        console.error('Failed to subscribe to push notifications:', error);
        updateSettings({ pushNotificationsEnabled: false });
        return false;
    }
  };

  const unsubscribeFromPush = async () => {
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        // TODO: Also send a request to your backend to remove the subscription.
        await subscription.unsubscribe();
      }
    } catch (error) {
      console.error('Failed to unsubscribe from push notifications:', error);
    } finally {
      updateSettings({ pushNotificationsEnabled: false });
    }
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, isLoaded, subscribeToPush, unsubscribeFromPush }}>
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
