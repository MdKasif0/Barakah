
"use client";

import { useState, useEffect } from "react";
import { useSettings } from "@/hooks/use-settings";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Switch } from "./ui/switch";
import { CALCULATION_METHODS } from "@/lib/constants";
import { Skeleton } from "./ui/skeleton";
import { Separator } from "./ui/separator";
import { BellRing, Volume2, Moon, Sun, Gem, WifiOff, BellDot, TestTube2, Clock, Bot } from "lucide-react";
import type { PrayerName } from "@/lib/types";
import { useTheme } from "next-themes";
import { Button } from "./ui/button";
import { useToast } from "@/hooks/use-toast";
import { USAGE_HISTORY_KEY, type UsageLog } from "@/lib/ai-usage";

const PRAYERS: Exclude<PrayerName, 'Sunrise'>[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

export default function SettingsPanel() {
  const { settings, updateSettings, isLoaded, subscribeToPush, unsubscribeFromPush } = useSettings();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const [usageHistory, setUsageHistory] = useState<UsageLog[]>([]);

  useEffect(() => {
    try {
      const storedUsage = localStorage.getItem(USAGE_HISTORY_KEY);
      if (storedUsage) {
        setUsageHistory(JSON.parse(storedUsage));
      }
    } catch (error) {
      console.error("Failed to load usage history:", error);
    }
  }, []);

  const handleNotificationChange = (prayer: string, checked: boolean) => {
    const prayerKey = prayer.toLowerCase();
    updateSettings({
      notifications: {
        ...settings.notifications,
        [prayerKey]: checked,
      },
    });
  };

  const handleAudioChange = (prayer: string, checked: boolean) => {
    const prayerKey = prayer.toLowerCase();
    updateSettings({
      adhanAudio: {
        ...settings.adhanAudio,
        [prayerKey]: checked,
      },
    });
  };

  const handleOfflineModeChange = async (checked: boolean) => {
    updateSettings({ offlineMode: checked });
    if (checked) {
      toast({
        title: "Enabling Offline Mode",
        description: "Downloading required content for offline access...",
      });
      try {
        await fetch('/data/moodverses/moodverses.json');
        toast({
          title: "Offline Mode Enabled",
          description: "MoodVerse content is now available offline.",
        });
      } catch (error) {
        console.error("Failed to cache offline data:", error);
        toast({
          variant: "destructive",
          title: "Offline Caching Failed",
          description: "Could not download content. Please check your connection and try again.",
        });
        updateSettings({ offlineMode: false });
      }
    } else {
      toast({
        title: "Offline Mode Disabled",
      });
    }
  };

  const handlePushNotificationToggle = async (checked: boolean) => {
    if (checked) {
        if (Notification.permission === 'denied') {
            toast({
                variant: 'destructive',
                title: 'Permission Denied',
                description: 'Please enable notifications in your browser or site settings to receive alerts.',
                duration: 9000,
            });
            // Revert the switch state visually
            updateSettings({ pushNotificationsEnabled: false }); 
            return;
        }

        const success = await subscribeToPush();
        if (success) {
            toast({ title: 'Prayer Notifications Enabled', description: 'You will receive reminders while Barakah is open or running in the background.' });
        } else {
            toast({
                variant: 'destructive',
                title: 'Notifications Not Enabled',
                description: 'Notification permission was not granted or is not supported by this browser.',
            });
        }
    } else {
        await unsubscribeFromPush();
        toast({ title: 'Push Notifications Disabled' });
    }
  };
  
  const sendTestNotification = async () => {
    if (!settings.pushNotificationsEnabled || Notification.permission !== 'granted') {
        toast({
            variant: 'destructive',
            title: 'Enable Notifications First',
            description: 'Please enable push notifications before sending a test.',
        });
        return;
    }
    
    const registration = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : undefined;
    if (registration?.active) {
        registration.active.postMessage({ type: 'test-notification' });
    } else {
        new Notification('Test Notification', { body: 'This is a test notification from Barakah!', icon: '/barakah-logo-192.png' });
    }
    toast({
        title: 'Test Notification Sent',
        description: 'You should receive a notification shortly.',
    });
  };

  const clearUsageHistory = () => {
    localStorage.removeItem(USAGE_HISTORY_KEY);
    setUsageHistory([]);
    toast({ title: 'Usage History Cleared' });
  };

  const totalTokens = usageHistory.reduce((acc, log) => acc + log.promptTokens + log.completionTokens, 0);


  if (!isLoaded) {
    return (
        <div className="max-w-md mx-auto space-y-6">
            <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="h-4 w-48 mt-2" />
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                     <div className="space-y-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="h-4 w-48 mt-2" />
                </CardHeader>
                <CardContent className="space-y-4">
                   {[...Array(5)].map((_, i) => (
                     <div key={i} className="flex items-center justify-between">
                         <Skeleton className="h-5 w-20" />
                         <div className="flex gap-4">
                            <Skeleton className="h-6 w-11 rounded-full" />
                            <Skeleton className="h-6 w-11 rounded-full" />
                         </div>
                    </div>
                   ))}
                </CardContent>
            </Card>
        </div>
    );
  }

  return (
    <div className="max-w-md mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">General</CardTitle>
          <CardDescription>Adjust general application settings.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="language">Language</Label>
             <Select
              value={settings.language}
              onValueChange={(value) => updateSettings({ language: value as 'en' | 'ar' })}
            >
              <SelectTrigger id="language">
                <SelectValue placeholder="Select a language" />
              </SelectTrigger>
              <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="ar" disabled>العربية (Coming Soon)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Theme</Label>
            <div className="flex gap-2">
                <Button variant={theme === 'light' ? 'default' : 'outline'} onClick={() => setTheme('light')} className="w-full" aria-label="Switch to light theme">
                    <Sun className="mr-2 h-4 w-4" /> Light
                </Button>
                <Button variant={theme === 'dark' ? 'default' : 'outline'} onClick={() => setTheme('dark')} className="w-full" aria-label="Switch to dark theme">
                    <Moon className="mr-2 h-4 w-4" /> Dark
                </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Prayer Times
            </CardTitle>
          <CardDescription>Adjust how prayer times are calculated and displayed.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="calc-method">Calculation Method</Label>
            <Select
              value={settings.calculationMethod}
              onValueChange={(value) => updateSettings({ calculationMethod: value })}
            >
              <SelectTrigger id="calc-method">
                <SelectValue placeholder="Select a method" />
              </SelectTrigger>
              <SelectContent>
                {CALCULATION_METHODS.map(method => (
                  <SelectItem key={method.value} value={method.value}>
                    {method.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
           <div className="space-y-2">
            <Label htmlFor="time-format">Time Format</Label>
            <Select
              value={settings.timeFormat}
              onValueChange={(value) => updateSettings({ timeFormat: value as '12h' | '24h' })}
            >
              <SelectTrigger id="time-format">
                <SelectValue placeholder="Select a format" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="12h">12-hour</SelectItem>
                <SelectItem value="24h">24-hour</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle className="font-headline">Notifications</CardTitle>
            <CardDescription>Manage alerts and adhan audio for each prayer.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
                <div className="flex items-center space-x-3">
                    <BellDot className="h-5 w-5 text-primary" />
                    <Label htmlFor="push-notifications" className="font-semibold">
                        Enable Push Notifications
                    </Label>
                </div>
                <Switch
                    id="push-notifications"
                    checked={settings.pushNotificationsEnabled}
                    onCheckedChange={handlePushNotificationToggle}
                    aria-label="Enable Push Notifications"
                />
            </div>
            <p className="text-xs text-muted-foreground px-1">
              Receive prayer time alerts even when the app is closed. You may need to grant permission.
            </p>
            <Separator />
            <div className="flex items-center justify-end gap-6 pr-2">
                <div className="flex flex-col items-center gap-1">
                <BellRing className="w-5 h-5 text-muted-foreground"/>
                <span className="text-xs font-semibold text-muted-foreground">Alert</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                <Volume2 className="w-5 h-5 text-muted-foreground"/>
                <span className="text-xs font-semibold text-muted-foreground">Adhan</span>
                </div>
            </div>
            <Separator />
            {PRAYERS.map(prayer => {
                const prayerKey = prayer.toLowerCase() as keyof typeof settings.notifications;
                return (
                <div key={prayer} className="flex items-center justify-between">
                <Label htmlFor={`notif-${prayer}`} className="font-semibold">
                    {prayer}
                </Label>
                <div className="flex items-center gap-4">
                    <Switch
                    id={`notif-${prayer}`}
                    checked={settings.notifications[prayerKey]}
                    onCheckedChange={(checked) => handleNotificationChange(prayer, checked)}
                    aria-label={`${prayer} notification`}
                    disabled={!settings.pushNotificationsEnabled}
                    />
                    <Switch
                    id={`audio-${prayer}`}
                    checked={settings.adhanAudio[prayerKey]}
                    onCheckedChange={(checked) => handleAudioChange(prayer, checked)}
                    aria-label={`${prayer} adhan audio`}
                    disabled={!settings.pushNotificationsEnabled}
                    />
                </div>
                </div>
            )})}
            <Separator />
            <Button
                variant="outline"
                onClick={sendTestNotification}
                disabled={!settings.pushNotificationsEnabled}
            >
                <TestTube2 className="mr-2 h-4 w-4" />
                Send Test Notification
            </Button>
        </CardContent>
    </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <Bot className="h-5 w-5" />
            AI Usage History
          </CardTitle>
          <CardDescription>Track your token usage for the BarakahAI feature.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {usageHistory.length > 0 ? (
            <>
              <div className="rounded-lg border p-4 space-y-2">
                <div className="text-sm text-muted-foreground">Total Tokens Used: <span className="font-bold text-foreground">{totalTokens.toLocaleString()}</span></div>
                <div className="max-h-48 overflow-y-auto space-y-2 pr-2">
                  {usageHistory.slice().reverse().map(log => (
                    <div key={log.timestamp} className="text-xs flex justify-between items-center bg-secondary/50 p-2 rounded-md">
                      <div>
                        <p className="font-mono">{new Date(log.timestamp).toLocaleString()}</p>
                        <p className="text-muted-foreground">{log.model}</p>
                      </div>
                      <div className="text-right">
                         <p>Prompt: {log.promptTokens}</p>
                         <p>Completion: {log.completionTokens}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={clearUsageHistory}>
                Clear History
              </Button>
            </>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              No AI usage has been recorded yet.
            </p>
          )}
        </CardContent>
      </Card>

       <Card>
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <Gem className="h-5 w-5" />
            Tasbih Appearance
          </CardTitle>
          <CardDescription>Customize the look of your Tasbih beads.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="tasbih-theme">Bead Style</Label>
            <Select
              value={settings.tasbihTheme}
              onValueChange={(value) => updateSettings({ tasbihTheme: value as 'minimal' | 'wooden' | 'pearl' })}
            >
              <SelectTrigger id="tasbih-theme">
                <SelectValue placeholder="Select a style" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="minimal">Minimal Glow</SelectItem>
                <SelectItem value="wooden">Wooden</SelectItem>
                <SelectItem value="pearl">Pearl</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <WifiOff className="h-5 w-5" />
            Offline Access
          </CardTitle>
          <CardDescription>
            Download key content to use the app without an internet connection.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <Label htmlFor="offline-mode-switch" className="font-semibold">
              Enable Offline Mode for MoodVerse
            </Label>
            <Switch
              id="offline-mode-switch"
              checked={settings.offlineMode}
              onCheckedChange={handleOfflineModeChange}
              aria-label="Enable Offline Mode for MoodVerse"
            />
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            This will save MoodVerse data on your device for offline access.
          </p>
        </CardContent>
      </Card>

    </div>
  );
}
