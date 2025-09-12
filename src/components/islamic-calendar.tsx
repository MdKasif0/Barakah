
"use client";

import { useState, useEffect, useMemo } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getPrayerTimes } from '@/lib/prayer-times';
import type { PrayerTimes } from '@/lib/types';
import { useSettings } from '@/hooks/use-settings';
import { format, isSameDay } from 'date-fns';
import i18n from 'moment-hijri';
import { PRAYER_NAMES } from '@/lib/constants';
import { Skeleton } from './ui/skeleton';
import { cn } from '@/lib/utils';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";


const prayerIcons: { [key: string]: string } = {
  Fajr: '🌅',
  Sunrise: '☀️',
  Dhuhr: '🕛',
  Asr: '🕒',
  Maghrib: '🌇',
  Isha: '🌙',
};


export default function IslamicCalendar() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimes | null>(null);
  const [isLoadingPrayerTimes, setIsLoadingPrayerTimes] = useState(true);
  const { settings, updateSettings, isLoaded: settingsLoaded } = useSettings();

  const hijriDate = useMemo(() => {
    if (!date) return '';
    const hijri = i18n(date);
    return `${hijri.iDate()} ${hijri.format('iMMMM')} ${hijri.iYear()}`;
  }, [date]);


  useEffect(() => {
    if (settingsLoaded && settings.location && date) {
      setIsLoadingPrayerTimes(true);
      try {
        const times = getPrayerTimes(date, settings.location, settings.calculationMethod);
        setPrayerTimes(times);
      } catch (error) {
        console.error("Error fetching prayer times:", error);
        setPrayerTimes(null);
      } finally {
        setIsLoadingPrayerTimes(false);
      }
    }
  }, [date, settings.location, settings.calculationMethod, settingsLoaded]);

  const DayCellContent = ({ date }: { date: Date }) => {
    const gregorianDay = format(date, 'd');
    const hijriDay = i18n(date).format('iD');
    
    switch (settings.calendarView) {
      case 'hijri':
        return <span className="text-lg">{hijriDay}</span>;
      case 'dual':
        return (
          <>
            <span>{gregorianDay}</span>
            <span className="absolute bottom-0 text-[10px] text-muted-foreground">{hijriDay}</span>
          </>
        );
      case 'gregorian':
      default:
        return <span>{gregorianDay}</span>;
    }
  };

  const DayWithHijri = ({ date, ...props }: { date: Date } & any) => {
    const isSelected = props['aria-selected'];
    const isToday = isSameDay(date, new Date());
    
    return (
      <div className={cn(
        "relative h-full w-full flex flex-col items-center justify-center", 
        isToday && !isSelected && "border-2 border-primary rounded-md"
      )}>
          <DayCellContent date={date} />
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6">
        <div className="flex justify-center">
            <Tabs
            value={settings.calendarView}
            onValueChange={(value) => updateSettings({ calendarView: value as 'gregorian' | 'hijri' | 'dual' })}
            className="w-fit"
            >
                <TabsList>
                    <TabsTrigger value="gregorian">Gregorian</TabsTrigger>
                    <TabsTrigger value="hijri">Hijri</TabsTrigger>
                    <TabsTrigger value="dual">Dual</TabsTrigger>
                </TabsList>
            </Tabs>
        </div>
        <div className="flex flex-col md:flex-row gap-6">
        <div className="flex-1">
            <Card>
            <CardContent className="p-2">
                <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                className="w-full"
                components={{
                    Day: (props) => <DayWithHijri {...props} />,
                }}
                />
            </CardContent>
            </Card>
        </div>
        <div className="flex-1">
            <Card>
            <CardHeader>
                <CardTitle className="text-lg">
                Prayer Times for {date ? format(date, 'MMMM d, yyyy') : ''}
                </CardTitle>
                <p className="text-sm text-muted-foreground">{hijriDate}</p>
            </CardHeader>
            <CardContent>
                {isLoadingPrayerTimes ? (
                    <ul className="space-y-2">
                        {PRAYER_NAMES.map((prayer) => (
                            <li key={prayer} className="flex items-center justify-between p-3 rounded-lg">
                                <Skeleton className="h-5 w-24" />
                                <Skeleton className="h-5 w-16" />
                            </li>
                        ))}
                    </ul>
                ) : prayerTimes ? (
                <ul className="space-y-2">
                    {PRAYER_NAMES.map((prayer) => (
                    <li key={prayer} className="flex items-center justify-between p-3 rounded-lg transition-colors hover:bg-accent">
                        <div className="flex items-center gap-3">
                        <span className="text-xl">{prayerIcons[prayer]}</span>
                        <span className="font-semibold">{prayer}</span>
                        </div>
                        <span className="font-mono font-bold text-lg">{prayerTimes[prayer as keyof PrayerTimes]}</span>
                    </li>
                    ))}
                </ul>
                ) : (
                <p className="text-muted-foreground text-center">
                    Could not load prayer times. Make sure your location is set in settings.
                </p>
                )}
            </CardContent>
            </Card>
        </div>
        </div>
    </div>
  );
}
