
"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, MapPin, AlertCircle, Sunrise, Sunset, Clock, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useSettings } from '@/hooks/use-settings';
import { getPrayerTimes, getNextPrayer, formatPrayerTime } from '@/lib/prayer-times';
import type { PrayerTimes, PrayerName } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { getHijriDate } from '@/lib/hijri-date';
import { format, formatDistanceToNowStrict, parse } from 'date-fns';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { cn } from '@/lib/utils';

const prayerDetails: { [key in Exclude<PrayerName, 'Sunrise'>]: { icon: React.ReactNode; timeOfDay: string } } = {
  Fajr: { icon: <Sunrise className="h-8 w-8 text-blue-400" />, timeOfDay: 'Dawn' },
  Dhuhr: { icon: <Sun className="h-8 w-8 text-yellow-500" />, timeOfDay: 'Noon' },
  Asr: { icon: <Clock className="h-8 w-8 text-orange-500" />, timeOfDay: 'Afternoon' },
  Maghrib: { icon: <Sunset className="h-8 w-8 text-red-500" />, timeOfDay: 'Sunset' },
  Isha: { icon: <Moon className="h-8 w-8 text-indigo-400" />, timeOfDay: 'Night' },
};

export default function PrayerPage() {
  const { settings, isLoaded } = useSettings();
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimes | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hijriDate, setHijriDate] = useState('');
  const [gregorianDate, setGregorianDate] = useState('');
  const [nextPrayerInfo, setNextPrayerInfo] = useState<{ name: PrayerName; countdown: string } | null>(null);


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
          setError('Your location is not set. Please set it in the settings to see prayer times.');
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

  const renderPrayerCard = (prayerName: Exclude<PrayerName, 'Sunrise'>) => {
    const details = prayerDetails[prayerName];
    const time = prayerTimes ? formatPrayerTime(prayerTimes[prayerName], settings.timeFormat) : null;
    const isNextPrayer = nextPrayerInfo?.name === prayerName;

    return (
      <Card key={prayerName} className={cn(
          "shadow-md hover:shadow-lg transition-all duration-300",
          isNextPrayer && "border-primary ring-2 ring-primary/50"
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
            ) : (
                <p className="text-2xl font-bold font-mono text-primary">{time}</p>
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
      <header className="container mx-auto p-4 flex items-center gap-4">
        <Link href="/" passHref>
          <Button variant="ghost" size="icon" aria-label="Back to Home">
            <ChevronLeft />
          </Button>
        </Link>
        <h1 className="text-xl font-bold text-foreground">Prayer Times</h1>
      </header>

      <main className="container mx-auto max-w-2xl">
        <Card className="mb-6 bg-accent/30 border-primary/20">
          <CardHeader>
            <CardTitle className="text-center text-primary text-2xl font-headline">
              {gregorianDate || <Skeleton className="h-8 w-64 mx-auto" />}
            </CardTitle>
            <CardDescription className="text-center">
              {hijriDate || <Skeleton className="h-5 w-40 mx-auto mt-1" />}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span>{settings.location?.city || 'Location not set'}</span>
          </CardContent>
        </Card>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>
              {error}
              {error.includes('location') && (
                <Link href="/settings" passHref>
                  <Button variant="link" className="p-0 h-auto ml-1">Go to Settings</Button>
                </Link>
              )}
            </AlertDescription>
          </Alert>
        )}

        <div className="space-y-4">
          {Object.keys(prayerDetails).map(name => renderPrayerCard(name as Exclude<PrayerName, 'Sunrise'>))}
        </div>
      </main>
    </div>
  );
}
