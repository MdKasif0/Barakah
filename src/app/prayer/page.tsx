

"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, MapPin, AlertCircle, Sunrise, Sunset, Clock, Moon, Sun, LocateFixed } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useSettings } from '@/hooks/use-settings';
import { getPrayerTimes, getNextPrayer, formatPrayerTime, getCityName } from '@/lib/prayer-times';
import type { PrayerTimes, PrayerName } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { getHijriDate, isRamadan, getCountdownToRamadan } from '@/lib/hijri-date';
import { format, formatDistanceToNowStrict, parse, addDays, subDays } from 'date-fns';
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
import { PrayerIcon, BellIcon, BellOffIcon } from '@/components/ui/icons';

const prayerDetails: { [key in Exclude<PrayerName, 'Sunrise'>]: { icon: React.ReactNode; timeOfDay: string } } = {
  Fajr: { icon: <PrayerIcon prayer="Fajr" />, timeOfDay: 'Dawn' },
  Dhuhr: { icon: <PrayerIcon prayer="Dhuhr" />, timeOfDay: 'Noon' },
  Asr: { icon: <PrayerIcon prayer="Asr" />, timeOfDay: 'Afternoon' },
  Maghrib: { icon: <PrayerIcon prayer="Maghrib" />, timeOfDay: 'Sunset' },
  Isha: { icon: <PrayerIcon prayer="Isha" />, timeOfDay: 'Night' },
};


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
  const [date, setDate] = useState(new Date());
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimes | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hijriDate, setHijriDate] = useState('');
  const [gregorianDate, setGregorianDate] = useState('');
  const [nextPrayerInfo, setNextPrayerInfo] = useState<{ name: PrayerName; countdown: string } | null>(null);
  const [currentPrayer, setCurrentPrayer] = useState<PrayerName | null>(null);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [manualLocation, setManualLocation] = useState({ lat: "", lon: "" });
  const { toast } = useToast();
  const [showRamadanCard, setShowRamadanCard] = useState(false);
  const [ramadanCountdown, setRamadanCountdown] = useState<number | null>(null);


  useEffect(() => {
    const today = new Date();
    setShowRamadanCard(isRamadan(today));
    if (!isRamadan(today)) {
        setRamadanCountdown(getCountdownToRamadan(today));
    }

    const fetchTimes = async () => {
      if (isLoaded) {
        if (settings.location) {
          try {
            setError(null);
            setIsLoading(true);
            const times = await getPrayerTimes(date, settings.location, settings.calculationMethod);
            setPrayerTimes(times);
            setHijriDate(getHijriDate(date));
            setGregorianDate(format(date, 'EEE, d MMMM yyyy'));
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
  }, [date, settings.location, settings.calculationMethod, isLoaded]);

  useEffect(() => {
    if (!prayerTimes) return;

    const tick = () => {
      const now = new Date();
      const prayer = getNextPrayer(prayerTimes, now);
      const countdown = formatDistanceToNowStrict(prayer.time);
      setNextPrayerInfo({ name: prayer.name as PrayerName, countdown });

      // Determine current prayer
      let current: PrayerName | null = null;
      const prayerEntries = Object.entries(prayerTimes) as [PrayerName, string][];
      for (let i = prayerEntries.length - 1; i >= 0; i--) {
        const [name, timeStr] = prayerEntries[i];
        if (name === 'Sunrise') continue;
        const prayerTime = parse(timeStr, 'HH:mm', now);
        if (now >= prayerTime) {
          current = name;
          break;
        }
      }
      if (!current) {
        current = 'Isha'; // Before Fajr, it's still Isha time
      }
      setCurrentPrayer(current);
    };

    tick(); // show values immediately instead of after the first second
    const interval = setInterval(tick, 1000);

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
  
  const changeDate = (direction: 'next' | 'prev') => {
      setDate(currentDate => direction === 'next' ? addDays(currentDate, 1) : subDays(currentDate, 1));
  }

  const renderPrayerRow = (prayerName: Exclude<PrayerName, 'Sunrise'>) => {
    const details = prayerDetails[prayerName];
    const time = prayerTimes ? formatPrayerTime(prayerTimes[prayerName], settings.timeFormat) : null;
    const prayerKey = prayerName.toLowerCase() as keyof typeof settings.notifications;
    const isNotificationOn = settings.notifications[prayerKey];
    const isNextPrayer = nextPrayerInfo?.name === prayerName;

    return (
      <div key={prayerName} className={cn(
          "flex items-center justify-between py-3 border-b border-orange-200/50",
          isNextPrayer && "text-orange-500 font-bold"
      )}>
        <div className="flex items-center gap-4">
            {details.icon}
            <div className="text-lg">{prayerName}</div>
        </div>
        <div className="flex items-center gap-4">
            <div className="font-mono text-lg">{time || <Skeleton className="h-6 w-20" />}</div>
            <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8"
                onClick={() => updateSettings({ notifications: { ...settings.notifications, [prayerKey]: !isNotificationOn }})}
            >
                {isNotificationOn ? <BellIcon className="h-6 w-6 text-orange-400" /> : <BellOffIcon className="h-6 w-6 text-muted-foreground" />}
            </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-background min-h-screen pb-24 animate-fade-in">
        <header>
            <Card 
                className="relative overflow-hidden bg-cover bg-center text-white h-60 flex flex-col justify-between rounded-b-3xl rounded-t-none"
                style={{ backgroundImage: 'url(/prayer-bg.png)' }}
            >
                <div 
                    className="relative z-10 flex flex-col flex-1 p-4" 
                    style={{ textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}
                >
                    <div className="flex items-center gap-4">
                        <Link href="/home" passHref>
                            <Button variant="ghost" size="icon" aria-label="Back to Home" className='bg-black/20 hover:bg-black/40 text-white'>
                                <ChevronLeft />
                            </Button>
                        </Link>
                         <h1 className="text-xl font-bold text-white">Prayer Times</h1>
                    </div>
                </div>

                {showRamadanCard ? (
                    <Card className="absolute bottom-4 left-4 right-4 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-2xl shadow-lg">
                        <div className="p-4 flex items-center justify-around">
                            <div className="text-center">
                                <div className="text-sm">Suhoor</div>
                                <div className="font-bold text-lg">
                                    {prayerTimes ? formatPrayerTime(prayerTimes['Fajr'], settings.timeFormat) : <Skeleton className="h-6 w-20 bg-white/30" />}
                                </div>
                            </div>
                            <div className="h-10 w-px bg-white/30"></div>
                            <div className="text-center">
                                <div className="text-sm">Iftaar</div>
                                <div className="font-bold text-lg">
                                    {prayerTimes ? formatPrayerTime(prayerTimes['Maghrib'], settings.timeFormat) : <Skeleton className="h-6 w-20 bg-white/30" />}
                                </div>
                            </div>
                        </div>
                    </Card>
                ) : (
                    <Card className="absolute bottom-4 left-4 right-4 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-2xl shadow-lg">
                        <div className="p-4 text-center">
                           <div className="text-sm font-semibold">Countdown to Ramadan</div>
                            {ramadanCountdown !== null ? (
                                <div className="font-bold text-2xl mt-1">
                                    <span className="text-orange-300">{ramadanCountdown}</span> days
                                </div>
                            ) : (
                                <Skeleton className="h-8 w-24 mx-auto mt-1 bg-white/30" />
                            )}
                        </div>
                    </Card>
                )}
            </Card>
        </header>

      <main className="container mx-auto max-w-xl px-4 pt-4">
        <div className="flex items-center justify-between p-4">
            <Button variant="ghost" size="icon" onClick={() => changeDate('prev')}>
                <ChevronLeft className="h-6 w-6 text-orange-400" />
            </Button>
            <div className="text-center">
                <div className="font-bold text-lg text-foreground">{hijriDate || <Skeleton className="h-6 w-32" />}</div>
                <div className="text-sm text-muted-foreground">{gregorianDate || <Skeleton className="h-5 w-40" />}</div>
            </div>
             <Button variant="ghost" size="icon" onClick={() => changeDate('next')}>
                <ChevronRight className="h-6 w-6 text-orange-400" />
            </Button>
        </div>

        <div className="grid grid-cols-2 gap-4 my-4">
            <Card className="bg-gradient-to-br from-orange-100 to-amber-200 text-amber-900 p-4 rounded-2xl shadow-lg relative overflow-hidden">
                <p className="text-sm">Now time is</p>
                <div className="text-xl font-bold text-orange-600">{currentPrayer || <Skeleton className="h-7 w-20" />}</div>
                {currentPrayer && prayerTimes ? <div className="text-3xl font-bold">{formatPrayerTime(prayerTimes[currentPrayer], settings.timeFormat)}</div> : <Skeleton className="h-9 w-32 mt-1" />}
                 <p className="text-xs mt-2 opacity-70">Ends in {nextPrayerInfo?.countdown || '...'}</p>
            </Card>
             <Card className="bg-gradient-to-br from-orange-100 to-amber-200 text-amber-900 p-4 rounded-2xl shadow-lg relative overflow-hidden">
                <p className="text-sm">Next prayer is</p>
                <div className="text-xl font-bold text-orange-600">{nextPrayerInfo?.name || <Skeleton className="h-7 w-20" />}</div>
                 {nextPrayerInfo && prayerTimes ? <div className="text-3xl font-bold">{formatPrayerTime(prayerTimes[nextPrayerInfo.name], settings.timeFormat)}</div> : <Skeleton className="h-9 w-32 mt-1" />}
                <div className="text-xs mt-2 opacity-70">Adhan in {nextPrayerInfo?.countdown || <Skeleton className="h-4 w-12 inline-block" />}</div>
            </Card>
        </div>

        {error && (
            <Alert variant="destructive" className="my-6">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>
                    {error}
                    <Button variant="link" className="p-0 h-auto ml-1" onClick={() => setIsLocationModalOpen(true)}>Set Location</Button>
                </AlertDescription>
            </Alert>
        )}

        <Card className="p-4 mt-4 rounded-2xl shadow-lg">
            <CardHeader className="p-2">
                <div className="flex items-center gap-2">
                    <MapPin className="h-6 w-6 text-orange-500" />
                    <div>
                        <CardTitle className="text-lg">Al Masjid an Nabawi</CardTitle>
                        <CardDescription>{settings.location?.city || 'Medina, Saudi Arabia'}</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="px-2 pb-0">
                {Object.keys(prayerDetails).map((name) => renderPrayerRow(name as Exclude<PrayerName, 'Sunrise'>))}
            </CardContent>
        </Card>

        <Card className="p-4 mt-4 rounded-2xl shadow-lg">
            <div className="flex items-center justify-around">
                 <div className="text-center">
                    <div className="text-sm text-muted-foreground">Sunrise</div>
                    <div className="font-bold text-lg">
                        {prayerTimes ? formatPrayerTime(prayerTimes['Sunrise'], settings.timeFormat) : <Skeleton className="h-6 w-20" />}
                    </div>
                </div>
                <div className="h-10 w-px bg-orange-200/50"></div>
                <div className="text-center">
                    <div className="text-sm text-muted-foreground">Mid Day</div>
                     <div className="font-bold text-lg">
                        {prayerTimes ? formatPrayerTime(prayerTimes['Dhuhr'], settings.timeFormat) : <Skeleton className="h-6 w-20" />}
                    </div>
                </div>
                 <div className="h-10 w-px bg-orange-200/50"></div>
                <div className="text-center">
                    <div className="text-sm text-muted-foreground">Sunset</div>
                     <div className="font-bold text-lg">
                        {prayerTimes ? formatPrayerTime(prayerTimes['Maghrib'], settings.timeFormat) : <Skeleton className="h-6 w-20" />}
                    </div>
                </div>
            </div>
        </Card>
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
