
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

const VAPID_PUBLIC_KEY = "BCy8LooZhDh9Hq1moKzeEYWC1M5iPztLyG0CCU0bI63Yv92r5jk9Ad1tTSO9-0IZQ9PX8rtZisk3Mam0JDyQeHU";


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
        setSettings(() => ({ ...defaultSettings, ...parsed, notifications: {...defaultSettings.notifications, ...parsed.notifications}, adhanAudio: {...defaultSettings.adhanAudio, ...parsed.adhanAudio} }));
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

  // Resolves to null when no service worker becomes active (e.g. in `next dev`,
  // where the PWA worker is disabled) instead of hanging forever.
  const getServiceWorkerRegistration = async (timeoutMs = 4000): Promise<ServiceWorkerRegistration | null> => {
    if (!('serviceWorker' in navigator)) return null;
    return Promise.race([
      navigator.serviceWorker.ready,
      new Promise<null>(resolve => setTimeout(() => resolve(null), timeoutMs)),
    ]);
  };

  /**
   * Turns on prayer reminders. Reminders are shown by the app itself, so they
   * only need notification permission; registering a Web Push subscription
   * with the server is attempted as well but is not required.
   */
  const subscribeToPush = async (): Promise<boolean> => {
    if (!('Notification' in window)) {
        return false;
    }

    const permission = Notification.permission === 'default'
      ? await Notification.requestPermission()
      : Notification.permission;
    if (permission !== 'granted') {
        updateSettings({ pushNotificationsEnabled: false });
        return false;
    }

    updateSettings({ pushNotificationsEnabled: true });

    try {
        const registration = await getServiceWorkerRegistration();
        if (!registration || !('PushManager' in window)) return true;

        let subscription = await registration.pushManager.getSubscription();
        if (!subscription) {
             subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
            });
        }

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
            console.warn('Server did not save the push subscription; on-device reminders still work.');
        }
    } catch (error) {
        console.warn('Push subscription unavailable; on-device reminders still work.', error);
    }
    return true;
  };

  const unsubscribeFromPush = async () => {
    try {
      const registration = await getServiceWorkerRegistration();
      const subscription = registration ? await registration.pushManager.getSubscription() : null;
      if (subscription) {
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
