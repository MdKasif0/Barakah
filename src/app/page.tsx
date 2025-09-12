
"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { ArrowRight, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import VideoSplash from '@/components/video-splash';

export default function WelcomePage() {
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'onboarding' | 'home'>('loading');
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const { toast } = useToast();

  const checkOnboarding = () => {
     try {
        const onboardingComplete = localStorage.getItem('onboardingComplete');
        if (onboardingComplete === 'true') {
            router.replace('/home');
        } else {
            setStatus('onboarding');
        }
    } catch (e) {
        // If localStorage is not available, proceed to show the welcome page.
        setStatus('onboarding');
    }
  }

  useEffect(() => {
    const handleInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleInstallPrompt);
    
    // Check if splash has been played in this session
    try {
        if (sessionStorage.getItem('splashPlayed') === 'true') {
            checkOnboarding();
        } else {
            // Video will play, then `onVideoEnd` will call checkOnboarding
        }
    } catch (e) {
        // If sessionStorage is not available, default to showing video
        setStatus('loading');
    }


    return () => {
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  useEffect(() => {
    if (status === 'onboarding' && installPrompt) {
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
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [installPrompt, status]);


  const handleGetStarted = () => {
    router.push('/onboarding/step-1');
  };

  const handleInstallClick = () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    installPrompt.userChoice.then((choiceResult: { outcome: 'accepted' | 'dismissed' }) => {
      if (choiceResult.outcome === 'accepted') {
        console.log('User accepted the install prompt');
      } else {
        console.log('User dismissed the install prompt');
      }
      setInstallPrompt(null);
    });
  };

  // Render splash screen if we haven't determined status yet
  // or if we've determined that it should play.
  if (status === 'loading') {
    return <VideoSplash onVideoEnd={checkOnboarding} />;
  }
  
  // This is the welcome/onboarding start page that shows after the video
  // or if the video is skipped.
  return (
    <div className="relative h-screen w-screen overflow-hidden">
        <Image
            src="/welcome-page-backgroung.png"
            alt="Welcome background"
            fill
            className="object-cover animate-fade-in"
        />
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in" />
        <div className="relative z-10 flex h-full flex-col items-center justify-between p-8 text-center text-white">
            <div className="flex-grow flex flex-col items-center justify-center">
                <Image
                    src="/barakah-logo.png"
                    alt="Barakah App Logo"
                    width={150}
                    height={150}
                    className="mb-8 rounded-full border-4 border-white/50 animate-fade-in-up"
                />
                <h1 className="text-4xl font-bold text-white mb-4 animate-fade-in-up" style={{animationDelay: '0.2s'}}>Welcome to Barakah</h1>
                <p className="max-w-md text-white/90 animate-fade-in-up" style={{animationDelay: '0.3s'}}>
                    Your daily companion for prayer, Quran, and spiritual growth. Let's begin your journey.
                </p>
            </div>
            <Button onClick={handleGetStarted} size="lg" className="w-full max-w-md rounded-lg bg-white/10 hover:bg-white/20 backdrop-blur-lg border border-white/20 shadow-lg animate-fade-in-up text-white" style={{animationDelay: '0.4s'}}>
                Get Started <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
        </div>
    </div>
  );
}
