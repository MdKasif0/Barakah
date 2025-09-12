
"use client";

import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { LocateFixed } from 'lucide-react';
import { useSettings } from '@/hooks/use-settings';
import { useToast } from '@/hooks/use-toast';

export default function OnboardingStep2() {
  const router = useRouter();
  const { updateSettings } = useSettings();
  const { toast } = useToast();

  const handleEnableLocation = () => {
    if (!navigator.geolocation) {
      toast({
        variant: "destructive",
        title: "Geolocation Not Supported",
        description: "Your browser does not support geolocation.",
      });
      completeOnboarding();
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const newLocation = { latitude, longitude, city: "Current Location" };
        updateSettings({ location: newLocation });
        toast({
            title: "Location Saved",
            description: "Your location has been saved successfully.",
        });
        completeOnboarding();
      },
      (error) => {
        toast({
          variant: "destructive",
          title: "Geolocation Error",
          description: "Could not get your location. You can set it manually in settings later.",
        });
        completeOnboarding();
      }
    );
  };
  
  const completeOnboarding = () => {
    router.replace('/home');
  }

  const handleSkip = () => {
    completeOnboarding();
  };

  return (
    <div className="relative h-screen w-screen">
       <Image
            src="https://picsum.photos/seed/onboarding2-bg/1080/1920"
            alt="Location background"
            fill
            className="object-cover"
            data-ai-hint="starry night sky"
        />
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <div className="relative z-10 flex h-screen flex-col items-center justify-between p-8 text-center text-white">
        <div className="w-full max-w-md flex-grow flex flex-col justify-center items-center">
          <div className="relative w-48 h-48 mb-8">
              <Image
                  src="https://picsum.photos/seed/map/300/300"
                  alt="Map"
                  fill
                  className="rounded-full object-cover border-4 border-white/30"
                  data-ai-hint="world map illustration"
              />
              <div className="absolute inset-0 bg-primary/30 rounded-full flex items-center justify-center">
                  <LocateFixed className="h-16 w-16 text-white" />
              </div>
          </div>

          <h1 className="text-3xl font-bold mb-2">Enable Location</h1>
          <p className="text-white/80 mb-8">
            To provide accurate prayer times and Qibla direction, we need your location. Your data is safe and will only be used for this purpose.
          </p>

          <Button onClick={handleEnableLocation} size="lg" className="w-full mb-4 rounded-lg bg-white/20 hover:bg-white/30 backdrop-blur-lg border border-white/30">
            <LocateFixed className="mr-2 h-5 w-5" /> Enable Location Services
          </Button>
          <Button onClick={handleSkip} variant="ghost" className="w-full text-white/80 hover:text-white rounded-lg">
            Skip for Now
          </Button>
        </div>
      </div>
    </div>
  );
}
