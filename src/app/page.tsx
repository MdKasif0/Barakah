
"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { ArrowRight, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import VideoSplash from '@/components/video-splash';

type Status = 'loading' | 'onboarding' | 'home' | 'transient';

export default function WelcomePage() {
  const router = useRouter();
  const [status, setStatus] = useState<Status>('loading');
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const { toast } = useToast();

  useEffect(() => {
    // This effect runs only on the client.
    try {
      if (sessionStorage.getItem('splashPlayed') === 'true') {
        checkOnboardingStatus();
      } else {
        setStatus('loading'); // Stay in loading to show video
      }
    } catch (e) {
      // If sessionStorage is not available, default to showing the video.
      setStatus('loading');
    }
  }, []);

  const handleVideoEnd = () => {
    try {
      sessionStorage.setItem('splashPlayed', 'true');
    } catch (e) {
      console.warn('sessionStorage is not available. Splash screen may show again.');
    }
    checkOnboardingStatus();
  };

  const checkOnboardingStatus = () => {
    try {
      const onboardingComplete = localStorage.getItem('onboardingComplete');
      if (onboardingComplete === 'true') {
        setStatus('home');
      } else {
        setStatus('onboarding');
      }
    } catch (e) {
      // If localStorage is not available, proceed to show the welcome page.
      setStatus('onboarding');
    }
  };

  useEffect(() => {
    // Handle PWA installation prompt
    const handleInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleInstallPrompt);

    if (status === 'home') {
        router.replace('/home');
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
    };
  }, [status, router]);

  const handleGetStarted = () => {
    router.push('/onboarding/step-1');
  };

  const handleInstallClick = () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    installPrompt.userChoice.then((choiceResult: { outcome: 'accepted' | 'dismissed' }) => {
      if (choiceResult.outcome === 'accepted') {
        console.log('User accepted the install prompt');
        toast({ title: 'Installation successful!' });
      } else {
        console.log('User dismissed the install prompt');
      }
      setInstallPrompt(null);
    });
  };

  // 1. Render splash screen if status is 'loading'
  if (status === 'loading') {
    return <VideoSplash onVideoEnd={handleVideoEnd} />;
  }

  // 2. Render a blank page if the status is transient (e.g., during redirect)
  if (status === 'home' || status === 'transient') {
    return null; // Render nothing for a blank screen
  }

  // 3. Render the welcome/onboarding start page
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
                 {installPrompt && (
                    <Button onClick={handleInstallClick} size="lg" className="mt-8 animate-fade-in-up rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-lg border border-white/20" style={{animationDelay: '0.4s'}}>
                        <Download className="mr-2 h-5 w-5" /> Install App
                    </Button>
                )}
            </div>
            <Button onClick={handleGetStarted} size="lg" className="w-full max-w-md rounded-lg bg-white/10 hover:bg-white/20 backdrop-blur-lg border border-white/20 shadow-lg animate-fade-in-up text-white" style={{animationDelay: '0.5s'}}>
                Get Started <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
        </div>
    </div>
  );
}
