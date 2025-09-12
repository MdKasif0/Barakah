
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
        description: "Please enter a valid name.",
      });
      return;
    }
    localStorage.setItem('userName', name.trim());
    router.push('/onboarding/step-2');
  };

  return (
    <div className="flex h-screen flex-col items-center justify-between bg-background p-8">
      <div className="w-full max-w-md flex-grow flex flex-col justify-center">
        <Image
            src="https://picsum.photos/seed/avatar/150/150"
            alt="Avatar"
            width={150}
            height={150}
            className="mb-8 rounded-full self-center"
            data-ai-hint="abstract avatar illustration"
        />
        <h1 className="text-3xl font-bold text-center mb-2">What should we call you?</h1>
        <p className="text-muted-foreground text-center mb-8">
          Personalize your experience.
        </p>
        <div className="space-y-2">
          <Label htmlFor="name">Your Name</Label>
          <Input
            id="name"
            placeholder="e.g., Md Kasif"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleNext()}
          />
        </div>
      </div>
      <Button onClick={handleNext} size="lg" className="w-full max-w-md">
        Next <ArrowRight className="ml-2 h-5 w-5" />
      </Button>
    </div>
  );
}
