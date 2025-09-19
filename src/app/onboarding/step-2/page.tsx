
"use client";

import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { LocateFixed } from 'lucide-react';
import { useSettings } from '@/hooks/use-settings';
import { useToast } from '@/hooks/use-toast';
import { getCityName } from '@/lib/prayer-times';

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
      async (position) => {
        const { latitude, longitude } = position.coords;
        const cityName = await getCityName(latitude, longitude);
        const newLocation = { latitude, longitude, city: cityName };
        updateSettings({ location: newLocation });
        toast({
            title: "Location Saved",
            description: `Your location has been set to ${cityName}.`,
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
    localStorage.setItem('onboardingComplete', 'true');
    router.replace('/home');
  }

  const handleSkip = () => {
    completeOnboarding();
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden">
       <Image
            src="/location-onboarding-page-backgroung.png"
            alt="Location background"
            fill
            className="object-cover animate-fade-in"
        />
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in" />
      <div className="relative z-10 flex h-screen flex-col items-center justify-between p-8 text-center text-white">
        <div className="w-full max-w-md flex-grow flex flex-col justify-center items-center">
          <div className="relative w-48 h-48 mb-8 flex items-center justify-center animate-fade-in-up">
              <Image
                  src="/barakah-logo.png"
                  alt="Barakah App Logo"
                  width={150}
                  height={150}
                  className="rounded-full object-cover border-4 border-white/30"
              />
          </div>

          <h1 className="text-3xl font-bold mb-2 animate-fade-in-up" style={{animationDelay: '0.2s'}}>Enable Location</h1>
          <p className="text-white/90 mb-8 animate-fade-in-up" style={{animationDelay: '0.3s'}}>
            To provide accurate prayer times and Qibla direction, we need your location. Your data is safe and will only be used for this purpose.
          </p>
        </div>
         <div className="w-full max-w-md">
            <Button onClick={handleEnableLocation} size="lg" className="w-full mb-4 rounded-lg bg-white/10 hover:bg-white/20 backdrop-blur-lg border border-white/20 shadow-lg animate-fade-in-up text-white" style={{animationDelay: '0.4s'}}>
                <LocateFixed className="mr-2 h-5 w-5" /> Enable Location Services
            </Button>
            <Button onClick={handleSkip} variant="ghost" className="w-full text-white/90 hover:text-white rounded-lg animate-fade-in-up" style={{animationDelay: '0.5s'}}>
                Skip for Now
            </Button>
        </div>
      </div>
    </div>
  );
}
