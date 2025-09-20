

"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, MapPin, AlertCircle, Sunrise, Sunset, Clock, Moon, Sun, LocateFixed } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useSettings } from '@/hooks/use-settings';
import { getPrayerTimes, getNextPrayer, formatPrayerTime, getCityName } from '@/lib/prayer-times';
import type { PrayerTimes, PrayerName } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { getHijriDate } from '@/lib/hijri-date';
import { format, formatDistanceToNowStrict, parse } from 'date-fns';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from '@/hooks/use-toast';

const prayerDetails: { [key in Exclude<PrayerName, 'Sunrise'>]: { icon: React.ReactNode; timeOfDay: string } } = {
  Fajr: { icon: <Sunrise className="h-8 w-8 text-blue-400" />, timeOfDay: 'Dawn' },
  Dhuhr: { icon: <Sun className="h-8 w-8 text-yellow-500" />, timeOfDay: 'Noon' },
  Asr: { icon: <Clock className="h-8 w-8 text-orange-500" />, timeOfDay: 'Afternoon' },
  Maghrib: { icon: <Sunset className="h-8 w-8 text-red-500" />, timeOfDay: 'Sunset' },
  Isha: { icon: <Moon className="h-8 w-8 text-indigo-400" />, timeOfDay: 'Night' },
};

const prayerCardColors = [
  "bg-blue-100/30 border-blue-200/50 dark:bg-blue-900/20 dark:border-blue-800/50",
  "bg-yellow-100/30 border-yellow-200/50 dark:bg-yellow-900/20 dark:border-yellow-800/50",
  "bg-orange-100/30 border-orange-200/50 dark:bg-orange-900/20 dark:border-orange-800/50",
  "bg-red-100/30 border-red-200/50 dark:bg-red-900/20 dark:border-red-800/50",
  "bg-indigo-100/30 border-indigo-200/50 dark:bg-indigo-900/20 dark:border-indigo-800/50",
];

function LocationDialog({ isOpen, onOpenChange, handleGeolocation, manualLocation, setManualLocation, handleManualLocationSubmit }: {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    handleGeolocation: () => void;
    manualLocation: { lat: string, lon: string };
    setManualLocation: (loc: { lat: string, lon: string }) => void;
    handleManualLocationSubmit: () => void;
}) {
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Set Your Location</DialogTitle>
                    <DialogDescription>
                        Allow access to your location for accurate prayer times, or enter your coordinates manually.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                    <Button onClick={handleGeolocation} className="w-full">
                        <LocateFixed className="mr-2 h-4 w-4" />
                        Use My Current Location
                    </Button>
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-background px-2 text-muted-foreground">
                                OR
                            </span>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                            <Label htmlFor="lat">Latitude</Label>
                            <Input
                                id="lat"
                                placeholder="e.g., 34.0522"
                                value={manualLocation.lat}
                                onChange={(e) => setManualLocation({ ...manualLocation, lat: e.target.value })}
                            />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="lon">Longitude</Label>
                            <Input
                                id="lon"
                                placeholder="e.g., -118.2437"
                                value={manualLocation.lon}
                                onChange={(e) => setManualLocation({ ...manualLocation, lon: e.target.value })}
                            />
                        </div>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleManualLocationSubmit}>Save</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export default function PrayerPage() {
  const { settings, updateSettings, isLoaded } = useSettings();
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimes | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hijriDate, setHijriDate] = useState('');
  const [gregorianDate, setGregorianDate] = useState('');
  const [nextPrayerInfo, setNextPrayerInfo] = useState<{ name: PrayerName; countdown: string } | null>(null);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [manualLocation, setManualLocation] = useState({ lat: "", lon: "" });
  const { toast } = useToast();


  useEffect(() => {
    const fetchTimes = async () => {
      if (isLoaded) {
        if (settings.location) {
          try {
            setError(null);
            setIsLoading(true);
            const times = await getPrayerTimes(new Date(), settings.location, settings.calculationMethod);
            setPrayerTimes(times);
            setHijriDate(getHijriDate(new Date()));
            setGregorianDate(format(new Date(), 'EEEE, d MMMM yyyy'));
          } catch (e: any) {
            setError(e.message || 'An unexpected error occurred.');
          } finally {
            setIsLoading(false);
          }
        } else {
          setError('Your location is not set. Please set it to see prayer times.');
          setIsLocationModalOpen(true);
          setIsLoading(false);
        }
      }
    };

    fetchTimes();
  }, [settings.location, settings.calculationMethod, isLoaded]);

  useEffect(() => {
    if (!prayerTimes) return;

    const interval = setInterval(() => {
      const prayer = getNextPrayer(prayerTimes);
      const countdown = formatDistanceToNowStrict(prayer.time);
      setNextPrayerInfo({ name: prayer.name as PrayerName, countdown });
    }, 1000);

    return () => clearInterval(interval);
  }, [prayerTimes]);

  const handleGeolocation = () => {
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const cityName = await getCityName(latitude, longitude);
        const newLocation = { latitude, longitude, city: cityName };
        updateSettings({ location: newLocation });
        toast({ title: "Location updated successfully!" });
        setIsLocationModalOpen(false);
      },
      (error) => toast({ variant: "destructive", title: "Geolocation Error", description: error.message })
    );
  };
  
  const handleManualLocationSubmit = async () => {
    const lat = parseFloat(manualLocation.lat);
    const lon = parseFloat(manualLocation.lon);

    if (isNaN(lat) || isNaN(lon)) {
      toast({
        variant: "destructive",
        title: "Invalid Coordinates",
        description: "Please enter valid latitude and longitude.",
      });
      return;
    }

    const cityName = await getCityName(lat, lon);
    const newLocation = {
      latitude: lat,
      longitude: lon,
      city: cityName,
    };
    updateSettings({ location: newLocation });
    toast({ title: "Location updated successfully!" });
    setIsLocationModalOpen(false);
  };

  const renderPrayerCard = (prayerName: Exclude<PrayerName, 'Sunrise'>, index: number) => {
    const details = prayerDetails[prayerName];
    const time = prayerTimes ? formatPrayerTime(prayerTimes[prayerName], settings.timeFormat) : null;
    const isNextPrayer = nextPrayerInfo?.name === prayerName;

    return (
      <Card key={prayerName} className={cn(
          "shadow-md hover:shadow-lg transition-all duration-300",
          isNextPrayer && "border-primary ring-2 ring-primary/50 dark:ring-primary",
          prayerCardColors[index % prayerCardColors.length]
      )}>
        <CardContent className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {details.icon}
            <div>
              <p className="font-bold text-lg text-foreground">{prayerName}</p>
              <p className="text-sm text-muted-foreground">{details.timeOfDay}</p>
            </div>
          </div>
           <div className="text-right">
             {isLoading ? (
                <Skeleton className="h-8 w-20" />
            ) : time ? (
                <p className="text-2xl font-bold font-mono text-primary">{time}</p>
            ) : (
                <Skeleton className="h-8 w-20" />
            )}
             {isNextPrayer && nextPrayerInfo && (
                <p className="text-sm font-semibold text-primary animate-pulse">
                    in {nextPrayerInfo.countdown}
                </p>
            )}
           </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="bg-background min-h-screen pb-24 animate-fade-in">
        <header>
            <Card 
                className="relative overflow-hidden bg-cover bg-center text-white h-56 flex flex-col rounded-b-3xl rounded-t-none"
                style={{ backgroundImage: 'url(/prayer-bg.png)' }}
            >
                <div 
                    className="relative z-10 flex flex-col flex-1 p-4" 
                    style={{ textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}
                >
                    <div className="flex items-center justify-between">
                        <Link href="/" passHref>
                            <Button variant="ghost" size="icon" aria-label="Back to Home" className='bg-black/20 hover:bg-black/40 text-white'>
                                <ChevronLeft />
                            </Button>
                        </Link>
                        <div className="flex-grow text-center">
                            <h1 className="text-xl font-bold text-white">Prayer Times</h1>
                        </div>
                        <div className="w-10 h-10" />
                    </div>
                    <div className="flex-1" />
                    <div className="flex justify-between items-end">
                        <div>
                            {gregorianDate ? <div className="font-bold text-lg">{gregorianDate}</div> : <div className="font-bold text-lg"><Skeleton className="h-6 w-48 bg-white/20" /></div>}
                            {hijriDate ? <div className="text-sm text-white/80">{hijriDate}</div> : <div className="text-sm text-white/80"><Skeleton className="h-5 w-32 mt-1 bg-white/20" /></div>}
                        </div>
                        {settings.location && (
                          <div className="flex items-center gap-2 text-sm text-white/90">
                            <MapPin className="h-4 w-4" />
                            <span>{settings.location.city}</span>
                          </div>
                        )}
                    </div>
                </div>
            </Card>
        </header>

      <main className="container mx-auto max-w-lg px-4">
        <div className='-mt-16'>
            {error && (
              <Alert variant="destructive" className="mb-6">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>
                  {error}
                  <Button variant="link" className="p-0 h-auto ml-1" onClick={() => setIsLocationModalOpen(true)}>Set Location</Button>
                </AlertDescription>
              </Alert>
            )}

            <div className="space-y-4">
              {Object.keys(prayerDetails).map((name, index) => renderPrayerCard(name as Exclude<PrayerName, 'Sunrise'>, index))}
            </div>
        </div>
      </main>

      <LocationDialog 
        isOpen={isLocationModalOpen} 
        onOpenChange={setIsLocationModalOpen}
        handleGeolocation={handleGeolocation}
        manualLocation={manualLocation}
        setManualLocation={setManualLocation}
        handleManualLocationSubmit={handleManualLocationSubmit}
      />
    </div>
  );
}
