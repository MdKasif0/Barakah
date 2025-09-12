
"use client";

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { ArrowLeft, Play, Pause, RotateCcw, Settings, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const DURATION_PRESETS = [5, 10, 15];
const MEDITATION_SETTINGS_KEY = 'barakah-meditation-settings';

export default function MeditationPage() {
  const [duration, setDuration] = useState(10 * 60); // Default to 10 minutes in seconds
  const [timeLeft, setTimeLeft] = useState(duration);
  const [isActive, setIsActive] = useState(false);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [customMinutes, setCustomMinutes] = useState('10');
  const [customSeconds, setCustomSeconds] = useState('00');
  const { toast } = useToast();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Load saved duration from local storage
  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem(MEDITATION_SETTINGS_KEY);
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        const savedDuration = parseInt(parsed.duration, 10);
        if (!isNaN(savedDuration)) {
          setDuration(savedDuration);
          setTimeLeft(savedDuration);
          setCustomMinutes(String(Math.floor(savedDuration / 60)));
          setCustomSeconds(String(savedDuration % 60).padStart(2, '0'));
        }
      }
    } catch (error) {
      console.error("Failed to load meditation settings:", error);
    }
  }, []);

  const saveDuration = useCallback((newDuration: number) => {
    try {
      localStorage.setItem(MEDITATION_SETTINGS_KEY, JSON.stringify({ duration: newDuration }));
    } catch (error) {
      console.error("Failed to save meditation settings:", error);
    }
  }, []);

  const handleSetDuration = (minutes: number) => {
    if (isActive) return;
    const newDuration = minutes * 60;
    setDuration(newDuration);
    setTimeLeft(newDuration);
    saveDuration(newDuration);
  };

  const handleCustomDurationSubmit = () => {
    const mins = parseInt(customMinutes, 10);
    const secs = parseInt(customSeconds, 10);

    if (isNaN(mins) || isNaN(secs) || mins < 0 || secs < 0 || secs > 59) {
      toast({
        variant: 'destructive',
        title: 'Invalid Time',
        description: 'Please enter valid minutes and seconds.',
      });
      return;
    }

    const newDuration = mins * 60 + secs;
    if (newDuration === 0) {
      toast({
        variant: 'destructive',
        title: 'Invalid Duration',
        description: 'Duration cannot be zero.',
      });
      return;
    }

    setDuration(newDuration);
    setTimeLeft(newDuration);
    saveDuration(newDuration);
    setIsCustomModalOpen(false);
  };

  const resetTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    setIsActive(false);
    setTimeLeft(duration);
  }, [duration]);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      setIsActive(false);
      toast({
        title: "Meditation Complete",
        description: "You've completed your session. Well done!",
      });
      if ('vibrate' in navigator) {
        navigator.vibrate([200, 100, 200]);
      }
      // Reset for the next session
      setTimeout(() => setTimeLeft(duration), 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, timeLeft, duration, toast]);

  const toggleTimer = () => {
    setIsActive(prev => !prev);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const progress = (timeLeft / duration) * 100;

  return (
    <div className="flex h-screen flex-col bg-background overflow-hidden pb-24">
      <header className="container mx-auto p-4 flex items-center justify-between">
        <Link href="/" passHref>
          <Button variant="ghost" size="icon" aria-label="Go back to Home">
            <ArrowLeft />
          </Button>
        </Link>
        <h1 className="text-xl font-bold text-foreground">Meditation</h1>
        <Button variant="ghost" size="icon" onClick={() => setIsCustomModalOpen(true)} aria-label="Set custom duration">
          <Settings />
        </Button>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center p-4">
        <div className="flex items-center gap-4 mb-12">
            {DURATION_PRESETS.map(preset => (
                <Button 
                    key={preset}
                    variant={duration === preset * 60 && !isActive ? 'default' : 'outline'}
                    onClick={() => handleSetDuration(preset)}
                    disabled={isActive}
                    className="w-20"
                >
                    {preset} min
                </Button>
            ))}
        </div>

        <div className="relative flex items-center justify-center w-72 h-72 md:w-80 md:h-80">
          <svg className="absolute w-full h-full" viewBox="0 0 100 100">
            <circle
              className="text-muted/20"
              stroke="currentColor"
              strokeWidth="4"
              cx="50"
              cy="50"
              r="45"
              fill="transparent"
            />
            <circle
              className="text-primary"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              cx="50"
              cy="50"
              r="45"
              fill="transparent"
              strokeDasharray="282.7"
              strokeDashoffset={282.7 - (progress / 100) * 282.7}
              transform="rotate(-90 50 50)"
              style={{ transition: 'stroke-dashoffset 1s linear' }}
            />
          </svg>
          <div className="z-10 text-center">
            <p className="text-6xl md:text-7xl font-mono font-bold text-primary tabular-nums">
              {formatTime(timeLeft)}
            </p>
             <p className="text-muted-foreground text-sm mt-2">
                Total: {formatTime(duration)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 mt-12">
          <Button
            size="lg"
            onClick={toggleTimer}
            className="w-36"
            aria-label={isActive ? 'Pause timer' : 'Start timer'}
          >
            {isActive ? <Pause className="mr-2 h-5 w-5" /> : <Play className="mr-2 h-5 w-5" />}
            {isActive ? 'Pause' : 'Start'}
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={resetTimer}
            aria-label="Reset timer"
          >
            <RotateCcw className="h-5 w-5" />
          </Button>
        </div>
      </main>

      <Dialog open={isCustomModalOpen} onOpenChange={setIsCustomModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Set Custom Duration</DialogTitle>
            <DialogDescription>
              Choose a custom time for your meditation session.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="minutes-input">Minutes</Label>
                <Input
                id="minutes-input"
                type="number"
                value={customMinutes}
                onChange={(e) => setCustomMinutes(e.target.value)}
                placeholder="10"
                />
            </div>
             <div className="space-y-2">
                <Label htmlFor="seconds-input">Seconds</Label>
                <Input
                id="seconds-input"
                type="number"
                value={customSeconds}
                onChange={(e) => setCustomSeconds(e.target.value.padStart(2, '0'))}
                placeholder="00"
                />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsCustomModalOpen(false)}>Cancel</Button>
            <Button onClick={handleCustomDurationSubmit}>Set Duration</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

    
