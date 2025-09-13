
"use client";

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { ArrowLeft, Play, Pause, RotateCcw, Settings, Volume2, VolumeX, Music } from 'lucide-react';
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
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';

const DURATION_PRESETS = [5, 10, 15];
const MEDITATION_SETTINGS_KEY = 'barakah-meditation-settings';

export default function MeditationPage() {
  const [duration, setDuration] = useState(10 * 60); // Default to 10 minutes in seconds
  const [timeLeft, setTimeLeft] = useState(duration);
  const [isActive, setIsActive] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [customMinutes, setCustomMinutes] = useState('10');
  const [customSeconds, setCustomSeconds] = useState('00');

  // Sound state
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [isAmbientSoundEnabled, setIsAmbientSoundEnabled] = useState(false);
  const [volume, setVolume] = useState(0.5);

  const { toast } = useToast();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Audio refs
  const startSoundRef = useRef<HTMLAudioElement>(null);
  const endSoundRef = useRef<HTMLAudioElement>(null);
  const ambientSoundRef = useRef<HTMLAudioElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);


  // Load saved settings from local storage
  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem(MEDITATION_SETTINGS_KEY);
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        if (parsed.duration) {
          const savedDuration = parseInt(parsed.duration, 10);
          if (!isNaN(savedDuration)) {
            setDuration(savedDuration);
            setTimeLeft(savedDuration);
            setCustomMinutes(String(Math.floor(savedDuration / 60)));
            setCustomSeconds(String(savedDuration % 60).padStart(2, '0'));
          }
        }
        if (typeof parsed.isSoundEnabled === 'boolean') {
            setIsSoundEnabled(parsed.isSoundEnabled);
        }
        if (typeof parsed.isAmbientSoundEnabled === 'boolean') {
            setIsAmbientSoundEnabled(parsed.isAmbientSoundEnabled);
        }
        if (typeof parsed.volume === 'number') {
            setVolume(parsed.volume);
        }
      }
    } catch (error) {
      console.error("Failed to load meditation settings:", error);
    }
  }, []);

  const saveSettings = useCallback((newSettings: object) => {
    try {
        const currentSettings = JSON.parse(localStorage.getItem(MEDITATION_SETTINGS_KEY) || '{}');
        const updatedSettings = { ...currentSettings, ...newSettings };
        localStorage.setItem(MEDITATION_SETTINGS_KEY, JSON.stringify(updatedSettings));
    } catch (error) {
      console.error("Failed to save meditation settings:", error);
    }
  }, []);

  const handleSetDuration = (minutes: number) => {
    if (isActive) return;
    const newDuration = minutes * 60;
    setDuration(newDuration);
    setTimeLeft(newDuration);
    saveSettings({ duration: newDuration });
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
    saveSettings({ duration: newDuration });
    setIsSettingsModalOpen(false);
  };

  const resetTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    setIsActive(false);
    setTimeLeft(duration);
    if (ambientSoundRef.current) {
      ambientSoundRef.current.pause();
      ambientSoundRef.current.currentTime = 0;
    }
    if (videoRef.current) {
        videoRef.current.pause();
    }
  }, [duration]);
  
  // Audio playback effect
  useEffect(() => {
    if (ambientSoundRef.current) {
      ambientSoundRef.current.volume = volume;
      if (isActive && isAmbientSoundEnabled) {
        ambientSoundRef.current.play().catch(e => console.error("Ambient sound failed to play:", e));
      } else {
        ambientSoundRef.current.pause();
      }
    }
  }, [isActive, isAmbientSoundEnabled, volume]);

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

      if (isSoundEnabled && endSoundRef.current) {
        const playEndSoundTwice = () => {
          const sound = endSoundRef.current;
          if (!sound) return;
          
          sound.play().catch(e => console.error("End sound failed to play:", e));
          
          const handleFirstPlayEnd = () => {
              setTimeout(() => {
                  sound.play().catch(e => console.error("End sound (2nd) failed to play:", e));
              }, 200); // 200ms delay before second play
              sound.removeEventListener('ended', handleFirstPlayEnd);
          };
          
          sound.addEventListener('ended', handleFirstPlayEnd);
        };
        playEndSoundTwice();
      }
      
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
  }, [isActive, timeLeft, duration, toast, isSoundEnabled, resetTimer]);

  const toggleTimer = () => {
    const video = videoRef.current;
    if (!video) return;

    if (!isActive) {
      if (isSoundEnabled && startSoundRef.current) {
        startSoundRef.current.play().catch(e => console.error("Start sound failed to play:", e));
      }
      video.play().catch(e => console.error("Video failed to play:", e));
    } else {
      video.pause();
    }
    setIsActive(prev => !prev);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const progress = (timeLeft / duration) * 100;

  return (
    <div className="flex h-screen flex-col bg-background overflow-y-auto pb-24 animate-fade-in">
       <audio ref={startSoundRef} src="/sounds/meditation-start.mp3" preload="auto" />
      <audio ref={endSoundRef} src="/sounds/meditation-end.mp3" preload="auto" />
      <audio ref={ambientSoundRef} src="/sounds/meditation-ambient.mp3" loop preload="auto" />

      <header className="container mx-auto p-4 flex items-center justify-between">
        <Link href="/" passHref>
          <Button variant="ghost" size="icon" aria-label="Go back to Home">
            <ArrowLeft />
          </Button>
        </Link>
        <h1 className="text-xl font-bold text-foreground">Meditation</h1>
        <Button variant="ghost" size="icon" onClick={() => setIsSettingsModalOpen(true)} aria-label="Open settings">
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
                    aria-label={`Set meditation duration to ${preset} minutes`}
                >
                    {preset} min
                </Button>
            ))}
        </div>

        <div className="relative flex items-center justify-center w-72 h-72 md:w-80 md:h-80">
          <svg className="absolute w-full h-full" viewBox="0 0 100 100" aria-hidden="true">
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
          
          <video
            ref={videoRef}
            src="/videos/meditation-animation.mp4"
            loop
            muted
            playsInline
            className={cn(
              'absolute rounded-full w-[calc(100%-16px)] h-[calc(100%-16px)] object-cover transition-opacity duration-1000',
              isActive ? 'opacity-100' : 'opacity-0'
            )}
          />

          <div className={cn(
            'absolute inset-0 flex flex-col items-center justify-center text-center z-10 transition-opacity duration-1000',
            isActive ? 'opacity-0' : 'opacity-100'
            )}>
              <p className="text-6xl md:text-7xl font-mono font-bold text-primary tabular-nums">
                {formatTime(timeLeft)}
              </p>
               <p className="text-muted-foreground text-sm mt-2">
                  Total: {formatTime(duration)}
              </p>
          </div>
        </div>

         <div className={cn(
            'mt-6 flex flex-col items-center justify-center text-center transition-all duration-1000',
            isActive ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'
         )}>
             <p className="text-5xl md:text-6xl font-mono font-bold text-primary tabular-nums">
                {formatTime(timeLeft)}
            </p>
            <p className="text-muted-foreground text-sm mt-2">
                Total: {formatTime(duration)}
            </p>
         </div>

        <div className="flex items-center gap-4 mt-8">
          <Button
            size="lg"
            onClick={toggleTimer}
            className="w-36 transition-all"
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

      <Dialog open={isSettingsModalOpen} onOpenChange={setIsSettingsModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Meditation Settings</DialogTitle>
            <DialogDescription>
              Customize your meditation session duration and sounds.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6 pt-4">
             <div>
                <h4 className="font-medium text-foreground mb-2">Custom Duration</h4>
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="minutes-input">Minutes</Label>
                        <Input
                        id="minutes-input"
                        type="number"
                        value={customMinutes}
                        onChange={(e) => setCustomMinutes(e.target.value)}
                        placeholder="10"
                        aria-label="Set custom minutes for meditation duration"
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
                        aria-label="Set custom seconds for meditation duration"
                        />
                    </div>
                </div>
             </div>

            <div>
                <h4 className="font-medium text-foreground mb-4">Sound Options</h4>
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <Label htmlFor="sound-switch" className="flex items-center gap-2">
                            {isSoundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
                            Start/End Sounds
                        </Label>
                        <Switch
                            id="sound-switch"
                            checked={isSoundEnabled}
                            onCheckedChange={(checked) => {
                                setIsSoundEnabled(checked);
                                saveSettings({ isSoundEnabled: checked });
                            }}
                             aria-label={isSoundEnabled ? "Disable start and end sounds" : "Enable start and end sounds"}
                        />
                    </div>
                    <div className="flex items-center justify-between">
                         <Label htmlFor="ambient-switch" className="flex items-center gap-2">
                            <Music className="h-5 w-5" />
                            Ambient Background
                        </Label>
                         <Switch
                            id="ambient-switch"
                            checked={isAmbientSoundEnabled}
                            onCheckedChange={(checked) => {
                                setIsAmbientSoundEnabled(checked);
                                saveSettings({ isAmbientSoundEnabled: checked });
                            }}
                             aria-label={isAmbientSoundEnabled ? "Disable ambient background sound" : "Enable ambient background sound"}
                        />
                    </div>
                    {isAmbientSoundEnabled && (
                        <div className="space-y-2 pt-2">
                            <Label htmlFor="volume-slider">Ambient Volume</Label>
                            <Slider
                                id="volume-slider"
                                min={0}
                                max={1}
                                step={0.1}
                                value={[volume]}
                                onValueChange={(value) => {
                                    setVolume(value[0]);
                                    saveSettings({ volume: value[0] });
                                }}
                                aria-label="Adjust ambient sound volume"
                            />
                        </div>
                    )}
                </div>
            </div>
             <p className="text-xs text-muted-foreground pt-4 text-center">
                Meditation settings are stored locally on your device and no data is sent to our servers.
            </p>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsSettingsModalOpen(false)}>Cancel</Button>
            <Button onClick={handleCustomDurationSubmit}>Save Settings</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

    

