
"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function WelcomePage() {
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const onboardingComplete = localStorage.getItem('onboardingComplete');
    if (onboardingComplete === 'true') {
      router.replace('/home');
    }
  }, [router]);

  if (!isClient) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background p-8">
        <div className="flex flex-col items-center text-center gap-8 w-full max-w-md">
            <Skeleton className="h-48 w-48 rounded-full" />
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-4/5" />
            <Skeleton className="h-12 w-full mt-8" />
        </div>
      </div>
    );
  }

  const handleGetStarted = () => {
    router.push('/onboarding/step-1');
  };

  return (
    <div className="flex h-screen flex-col items-center justify-between bg-background p-8 text-center">
        <div className="flex-grow flex flex-col items-center justify-center">
            <Image
                src="https://picsum.photos/seed/welcome/200/200"
                alt="Barakah App Logo"
                width={200}
                height={200}
                className="mb-8 rounded-full"
                data-ai-hint="islamic geometric pattern"
            />
            <h1 className="text-4xl font-bold text-primary mb-4">Welcome to Barakah</h1>
            <p className="max-w-md text-muted-foreground">
                Your daily companion for prayer, Quran, and spiritual growth. Let's get you set up.
            </p>
        </div>
        <Button onClick={handleGetStarted} size="lg" className="w-full max-w-md">
            Get Started <ArrowRight className="ml-2 h-5 w-5" />
        </Button>
    </div>
  );
}
