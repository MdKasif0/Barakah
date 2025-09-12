
"use client";

import { useState, useEffect, useMemo } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { getPrayerTimes } from '@/lib/prayer-times';
import type { PrayerTimes } from '@/lib/types';
import { useSettings } from '@/hooks/use-settings';
import { format, isSameDay } from 'date-fns';
import i18n from 'moment-hijri';
import { PRAYER_NAMES } from '@/lib/constants';
import { Skeleton } from './ui/skeleton';
import { cn } from '@/lib/utils';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { islamicEvents } from '@/lib/islamic-events';
import { Badge } from './ui/badge';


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

  const selectedEvent = useMemo(() => {
    if (!date) return null;
    const selectedHijriMonth = parseInt(i18n(date).format('iM'));
    const selectedHijriDay = parseInt(i18n(date).format('iD'));
    return islamicEvents.find(event => event.month === selectedHijriMonth && event.day === selectedHijriDay) || null;
  }, [date]);

  const eventsByDay = useMemo(() => {
    if(!date) return new Map();
    const year = date.getFullYear();
    const month = date.getMonth();
    const eventsMap = new Map<number, { name: string }>();
    
    islamicEvents.forEach(event => {
        // Convert hijri event date to gregorian for the current year
        const gregorianDate = i18n(`${i18n(date).iYear()}/${event.month}/${event.day}`, 'iYYYY/iM/iD').toDate();
        if(gregorianDate.getMonth() === month && gregorianDate.getFullYear() === year) {
            eventsMap.set(gregorianDate.getDate(), { name: event.name });
        }
        // Also check for events in the previous gregorian year that might fall in the current hijri year view
        const gregorianDatePrevYear = i18n(`${i18n(date).iYear() - 1}/${event.month}/${event.day}`, 'iYYYY/iM/iD').toDate();
         if(gregorianDatePrevYear.getFullYear() === year && gregorianDatePrevYear.getMonth() === month) {
            eventsMap.set(gregorianDatePrevYear.getDate(), { name: event.name });
        }
         // Also check for events in the next gregorian year that might fall in the current hijri year view
        const gregorianDateNextYear = i18n(`${i18n(date).iYear() + 1}/${event.month}/${event.day}`, 'iYYYY/iM/iD').toDate();
            if(gregorianDateNextYear.getFullYear() === year && gregorianDateNextYear.getMonth() === month) {
            eventsMap.set(gregorianDateNextYear.getDate(), { name: event.name });
        }
    });
    return eventsMap;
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
    const event = eventsByDay.get(date.getDate());
    
    return (
      <div className="relative w-full h-full flex flex-col items-center justify-center transition-all duration-300">
        {settings.calendarView === 'gregorian' ? (
          <span className="text-lg">{gregorianDay}</span>
        ) : settings.calendarView === 'hijri' ? (
          <span className="text-lg">{hijriDay}</span>
        ) : (
          <>
            <span>{gregorianDay}</span>
            <span className="absolute bottom-0 text-[10px] text-muted-foreground">{hijriDay}</span>
          </>
        )}
        {event && <div className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-primary" />}
      </div>
    );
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
                captionLayout="dropdown-buttons"
                fromYear={new Date().getFullYear() - 10}
                toYear={new Date().getFullYear() + 10}
                />
            </CardContent>
            </Card>
        </div>
        <div className="flex-1">
            <Card>
            <CardHeader>
                <CardTitle className="text-lg">
                 {date ? format(date, 'MMMM d, yyyy') : ''}
                </CardTitle>
                <CardDescription>{hijriDate}</CardDescription>
                 {selectedEvent && (
                    <div className="pt-2">
                        <Badge variant="default" className="text-sm">{selectedEvent.name}</Badge>
                    </div>
                )}
            </CardHeader>
            <CardContent>
                <CardTitle className="text-lg mb-4">Prayer Times</CardTitle>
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
