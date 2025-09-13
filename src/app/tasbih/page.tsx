
"use client";

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { ChevronLeft, RotateCcw, Target, X, Volume2, VolumeX } from 'lucide-react';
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
import { useSettings } from '@/hooks/use-settings';

const Bead = ({ rotation, cycle, theme }: { rotation: number, cycle: number, theme: string }) => {
    const themeClasses = {
        'wooden': 'bg-[#855B32] shadow-inner shadow-black/30',
        'pearl': 'bg-[#F0EAD6] shadow-inner shadow-white/50',
        'minimal': 'bg-primary/30',
    };
    
    const cycleGlowClasses = {
        'wooden': 'bg-[#a37c5a] shadow-lg shadow-[#a37c5a]/50',
        'pearl': 'bg-white shadow-lg shadow-white/50',
        'minimal': 'bg-primary/60 shadow-lg shadow-primary/50',
    };

    return (
        <div
            className="absolute h-full w-full"
            style={{ transform: `rotate(${rotation}deg)` }}
        >
            <div
            className={cn(
                "absolute left-1/2 top-[-4px] h-3 w-3 -translate-x-1/2 rounded-full transition-all duration-300",
                themeClasses[theme as keyof typeof themeClasses] || themeClasses.minimal,
                cycle > 0 && (cycleGlowClasses[theme as keyof typeof cycleGlowClasses] || cycleGlowClasses.minimal)
            )}
            style={{ animationDelay: `${rotation / 10}ms` }}
            />
        </div>
    );
};


export default function TasbihPage() {
  const [count, setCount] = useState(0);
  const [target, setTarget] = useState<number | null>(null);
  const [isTargetModalOpen, setIsTargetModalOpen] = useState(false);
  const [tempTarget, setTempTarget] = useState('');
  const { toast } = useToast();
  const [animate, setAnimate] = useState(false);
  const [beadRotation, setBeadRotation] = useState(0);
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const audioRef = useRef<HTMLAudioElement>(null);
  const { settings } = useSettings();

  useEffect(() => {
    const savedCount = localStorage.getItem('tasbihCount');
    const savedTarget = localStorage.getItem('tasbihTarget');
    const savedSoundSetting = localStorage.getItem('tasbihSoundEnabled');

    if (savedCount) {
      setCount(parseInt(savedCount, 10));
    }
    if (savedTarget) {
      setTarget(parseInt(savedTarget, 10));
    }
    if (savedSoundSetting) {
      setIsSoundEnabled(JSON.parse(savedSoundSetting));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('tasbihCount', String(count));
    if (target !== null && count === target) {
        toast({
            title: "Target Reached!",
            description: `You have reached your target of ${target}.`,
        });
        if ('vibrate' in navigator) {
            navigator.vibrate([100, 50, 100]); // Vibrate pattern for completion
        }
    }
  }, [count, target, toast]);

  useEffect(() => {
    if (target !== null) {
        localStorage.setItem('tasbihTarget', String(target));
    } else {
        localStorage.removeItem('tasbihTarget');
    }
  }, [target]);

    useEffect(() => {
    localStorage.setItem('tasbihSoundEnabled', JSON.stringify(isSoundEnabled));
  }, [isSoundEnabled]);

  const increment = () => {
    setCount(prevCount => prevCount + 1);
    setAnimate(true);
    setBeadRotation(prev => prev + (360 / 33));

    if (isSoundEnabled && audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(e => console.error("Error playing sound:", e));
    } else if ('vibrate' in navigator) {
        navigator.vibrate(50); // Vibrate for 50ms
    }
  };

  const handleAnimationEnd = () => {
    setAnimate(false);
  };

  const reset = () => {
    setCount(0);
    setBeadRotation(0);
  };

  const handleSetTarget = () => {
    const numTarget = parseInt(tempTarget, 10);
    if (isNaN(numTarget) || numTarget <= 0) {
      toast({
        variant: 'destructive',
        title: 'Invalid Target',
        description: 'Please enter a positive number.',
      });
      return;
    }
    setTarget(numTarget);
    setIsTargetModalOpen(false);
    setTempTarget('');
    if (count > numTarget) {
        setCount(0);
        setBeadRotation(0);
    }
  };

  const progress = target !== null ? Math.min((count / target) * 100, 100) : 0;
  const cycle = Math.floor(count / 33);
  const isTargetReached = target !== null && count >= target;

  return (
    <div className="flex h-screen flex-col bg-background overflow-hidden pb-24 animate-fade-in">
      <audio ref={audioRef} src="/sounds/tasbih-click.mp3" preload="auto"></audio>
      <header className="container mx-auto p-4 flex items-center justify-between">
        <Link href="/" passHref>
          <Button variant="ghost" size="icon" aria-label="Go back to Home">
            <ChevronLeft />
          </Button>
        </Link>
        <h1 className="text-xl font-bold text-foreground">Tasbih</h1>
        <Button variant="ghost" size="icon" onClick={() => setIsSoundEnabled(!isSoundEnabled)} aria-label={isSoundEnabled ? "Disable sound" : "Enable sound"}>
            {isSoundEnabled ? <Volume2 /> : <VolumeX />}
        </Button>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center p-4">
        <div className="relative flex flex-col items-center justify-center">
            {target !== null && (
                <div className="absolute top-[-60px] text-center">
                     <div className="flex items-center gap-2">
                        <p className="text-muted-foreground">
                            Target: {target}
                        </p>
                        <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive" onClick={() => setTarget(null)} aria-label="Remove target">
                            <X className="h-4 w-4" />
                        </Button>
                     </div>
                </div>
            )}
             <div
                className={cn(
                  "absolute h-80 w-80 rounded-full transition-transform duration-500 md:h-96 md:w-96",
                )}
                 style={{ transform: `rotate(${beadRotation}deg)` }}
              >
                {Array.from({ length: 33 }).map((_, i) => (
                  <Bead key={i} rotation={i * (360 / 33)} cycle={Math.floor(count / 33)} theme={settings.tasbihTheme} />
                ))}
              </div>
             <button
                onClick={increment}
                onAnimationEnd={handleAnimationEnd}
                className={cn(
                    "relative flex h-64 w-64 items-center justify-center rounded-full bg-primary/10 transition-transform duration-200 active:scale-95 border-8 border-transparent",
                    "md:h-80 md:w-80",
                    animate && "animate-pulse",
                    isTargetReached && "animate-pulse border-primary/80 shadow-2xl shadow-primary/50"
                )}
                aria-label={`Current count: ${count}. Tap to increment.`}
                style={{
                    background: target !== null ? `conic-gradient(hsl(var(--primary)) ${progress}%, transparent ${progress}%)` : 'hsl(var(--primary) / 0.1)',
                }}
            >
                <div
                    className={cn(
                        "relative z-10 flex h-[calc(100%-2rem)] w-[calc(100%-2rem)] items-center justify-center rounded-full bg-background",
                    )}
                >
                    <span className="font-mono text-7xl font-bold text-primary md:text-9xl" aria-live="polite">
                        {count}
                    </span>
                </div>
            </button>
        </div>
      </main>

      <footer className="container mx-auto p-4 flex flex-col items-center gap-4">
        <div className='flex justify-center gap-4'>
            <Button variant="outline" onClick={reset} className="w-32">
            <RotateCcw className="mr-2 h-4 w-4" /> Reset
            </Button>
            <Button onClick={() => setIsTargetModalOpen(true)} className="w-32">
            <Target className="mr-2 h-4 w-4" /> Target
            </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2">Tasbih counter is stored locally, no data leaves your device.</p>
      </footer>

      <Dialog open={isTargetModalOpen} onOpenChange={setIsTargetModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Set a Target</DialogTitle>
            <DialogDescription>
              Set a target for your Tasbih count. We'll reset the count if the new target is smaller than the current count.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="target-input">Target Count</Label>
            <Input
              id="target-input"
              type="number"
              value={tempTarget}
              onChange={(e) => setTempTarget(e.target.value)}
              placeholder="e.g., 33"
              onKeyDown={(e) => e.key === 'Enter' && handleSetTarget()}
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsTargetModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSetTarget}>Set Target</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
