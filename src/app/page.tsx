
"use client";

import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

export default function WelcomePage() {
  const router = useRouter();

  const handleGetStarted = () => {
    router.push('/onboarding/step-1');
  };

  return (
    <div className="relative h-screen w-screen">
        <Image
            src="https://picsum.photos/seed/welcome-bg/1080/1920"
            alt="Welcome background"
            fill
            className="object-cover"
            data-ai-hint="islamic architecture mosque"
        />
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
        <div className="relative z-10 flex h-full flex-col items-center justify-between p-8 text-center text-white">
            <div className="flex-grow flex flex-col items-center justify-center">
                <Image
                    src="/barakah-logo.png"
                    alt="Barakah App Logo"
                    width={150}
                    height={150}
                    className="mb-8 rounded-full border-4 border-white/50"
                />
                <h1 className="text-4xl font-bold text-white mb-4">Welcome to Barakah</h1>
                <p className="max-w-md text-white/80">
                    Your daily companion for prayer, Quran, and spiritual growth. Let's begin your journey.
                </p>
            </div>
            <Button onClick={handleGetStarted} size="lg" className="w-full max-w-md rounded-lg bg-white/20 hover:bg-white/30 backdrop-blur-lg border border-white/30">
                Get Started <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
        </div>
    </div>
  );
}
