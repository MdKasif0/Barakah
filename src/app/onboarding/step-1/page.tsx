
"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function OnboardingStep1() {
  const router = useRouter();
  const [name, setName] = useState('');
  const { toast } = useToast();

  const handleNext = () => {
    if (name.trim().length < 2) {
      toast({
        variant: "destructive",
        title: "Invalid Name",
        description: "Please enter a name with at least two characters.",
      });
      return;
    }
    localStorage.setItem('userName', name.trim());
    router.push('/onboarding/step-2');
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden">
        <Image
            src="https://picsum.photos/seed/onboarding1-bg/1080/1920"
            alt="Onboarding background"
            fill
            className="object-cover animate-fade-in"
            data-ai-hint="serene desert dunes"
        />
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in" />
        <div className="relative z-10 flex h-screen flex-col items-center justify-between p-8">
            <div className="w-full max-w-md flex-grow flex flex-col justify-center text-white">
                <Image
                    src="/barakah-logo.png"
                    alt="Barakah App Logo"
                    width={120}
                    height={120}
                    className="mb-8 rounded-full self-center border-4 border-white/50 animate-fade-in-up"
                />
                <h1 className="text-3xl font-bold text-center mb-2 animate-fade-in-up" style={{animationDelay: '0.2s'}}>What should we call you?</h1>
                <p className="text-white/80 text-center mb-8 animate-fade-in-up" style={{animationDelay: '0.3s'}}>
                To personalize your journey, please tell us your name.
                </p>
                <div className="space-y-2 animate-fade-in-up" style={{animationDelay: '0.4s'}}>
                <Label htmlFor="name" className="text-white/90">Your Name</Label>
                <Input
                    id="name"
                    placeholder="e.g., Md Kasif"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleNext()}
                    className="bg-white/20 border-white/30 text-white placeholder:text-white/60 focus:ring-white"
                />
                </div>
            </div>
            <Button onClick={handleNext} size="lg" className="w-full max-w-md rounded-lg bg-white/20 hover:bg-white/30 backdrop-blur-lg border border-white/30 animate-fade-in-up" style={{animationDelay: '0.5s'}}>
                Next <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
        </div>
    </div>
  );
}
