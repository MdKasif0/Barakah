
"use client";

import PrayerDashboard from "@/components/prayer-dashboard";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Download, Bell } from "lucide-react";
import { useSettings } from "@/hooks/use-settings";

export default function HomePage() {
  const { toast } = useToast();
  const { subscribeToPush } = useSettings();

  useEffect(() => {
    // --- PWA Installation Prompt ---
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    let installPromptEvent: any = null;

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      installPromptEvent = e;
      if (!isStandalone) {
        toast({
          title: "Install Barakah App",
          description: "Add Barakah to your home screen for a better experience.",
          action: (
            <Button onClick={handleInstallClick}>
              <Download className="mr-2 h-4 w-4" /> Install
            </Button>
          ),
          duration: 15000,
        });
      }
    };
    
    const handleInstallClick = () => {
        if (installPromptEvent) {
            installPromptEvent.prompt();
            installPromptEvent.userChoice.then((choiceResult: { outcome: 'accepted' | 'dismissed' }) => {
                if (choiceResult.outcome === 'accepted') {
                    toast({ title: "Installation successful!"});
                }
                installPromptEvent = null;
            });
        }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    
    // --- Notification Permission Prompt ---
    const showNotificationPrompt = () => {
       if ('Notification' in window && Notification.permission === 'default') {
            toast({
                title: "Enable Prayer Notifications",
                description: "Get timely alerts for daily prayers.",
                action: (
                    <Button onClick={handleAllowNotifications}>
                       <Bell className="mr-2 h-4 w-4" /> Allow
                    </Button>
                ),
                duration: 20000,
            });
        }
    };
    
    // Show prompt after a short delay to not overwhelm the user
    const notificationPromptTimeout = setTimeout(showNotificationPrompt, 5000);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      clearTimeout(notificationPromptTimeout);
    };
  }, [toast]);
  
  const handleAllowNotifications = async () => {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
        await subscribeToPush();
        toast({ title: "Notifications Enabled!", description: "You'll now receive prayer time alerts." });
    } else {
        toast({ variant: 'destructive', title: "Notifications Blocked", description: "You can enable them later in the settings." });
    }
  };

  return (
    <div className="bg-background animate-fade-in">
      <PrayerDashboard />
    </div>
  );
}
