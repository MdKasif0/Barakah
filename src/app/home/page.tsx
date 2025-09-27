
"use client";

import PrayerDashboard from "@/components/prayer-dashboard";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

export default function HomePage() {
  const { toast } = useToast();

  useEffect(() => {
    // Logic to prompt for PWA installation can be complex.
    // A simple approach is to check if the app is running in standalone mode.
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    let installPromptEvent: any = null;

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      installPromptEvent = e;
      // Show toast only if not already installed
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

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, [toast]);

  return (
    <div className="bg-background animate-fade-in">
      <PrayerDashboard />
    </div>
  );
}
