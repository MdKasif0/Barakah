
"use client";

import { useState, useEffect, useMemo, useRef } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { getPrayerTimes, formatPrayerTime } from '@/lib/prayer-times';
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
import { Button } from './ui/button';

// Set moment-hijri to use English locale to ensure numbers are not in Arabic script
i18n.locale('en');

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
  const [month, setMonth] = useState(new Date());
  const calendarRef = useRef<any>(null);

  const hijriDate = useMemo(() => {
    if (!date) return '';
    const hijri = i18n(date);
    return `${hijri.iDate()} ${hijri.format('iMMMM')} ${hijri.iYear()}`;
  }, [date]);

  const hijriMonthName = useMemo(() => {
      const hijri = i18n(month);
      return `${hijri.format('iMMMM')} ${hijri.iYear()}`;
  }, [month]);

  const selectedEvent = useMemo(() => {
    if (!date) return null;
    const selectedHijriMonth = parseInt(i18n(date).format('iM'));
    const selectedHijriDay = parseInt(i18n(date).format('iD'));
    return islamicEvents.find(event => event.month === selectedHijriMonth && event.day === selectedHijriDay) || null;
  }, [date]);

  const eventsByDay = useMemo(() => {
    const currentDisplayMonth = month.getMonth();
    const currentDisplayYear = month.getFullYear();
    const eventsMap = new Map<number, { name: string }>();
    
    islamicEvents.forEach(event => {
        // We check a wide range of Hijri years to cover edge cases for the current Gregorian month
        for (let i = -1; i <= 1; i++) {
            const hijriYear = i18n(month).iYear() + i;
            try {
                const gregorianDate = i18n(`${hijriYear}/${event.month}/${event.day}`, 'iYYYY/iM/iD').toDate();
                if(gregorianDate.getMonth() === currentDisplayMonth && gregorianDate.getFullYear() === currentDisplayYear) {
                    eventsMap.set(gregorianDate.getDate(), { name: event.name });
                }
            } catch (e) {
                // moment-hijri can throw an error for invalid dates
            }
        }
    });
    return eventsMap;
  }, [month]);


  useEffect(() => {
    async function fetchPrayerTimes() {
        if (settingsLoaded && settings.location && date) {
          setIsLoadingPrayerTimes(true);
          try {
            const times = await getPrayerTimes(date, settings.location, settings.calculationMethod);
            setPrayerTimes(times);
          } catch (error) {
            console.error("Error fetching prayer times:", error);
            setPrayerTimes(null);
          } finally {
            setIsLoadingPrayerTimes(false);
          }
        } else if (settingsLoaded && !settings.location) {
          setIsLoadingPrayerTimes(false);
        }
    }
    fetchPrayerTimes();
  }, [date, settings.location, settings.calculationMethod, settingsLoaded]);
  
  const goToToday = () => {
    const today = new Date();
    setDate(today);
    setMonth(today);
    calendarRef.current?.goToMonth(today);
  };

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
           <div className="flex flex-col items-center justify-center h-full">
            <span className="text-base font-semibold">{gregorianDay}</span>
            <span className="text-[10px] text-muted-foreground">{hijriDay}</span>
          </div>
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
        "relative h-full w-full flex flex-col items-center justify-center transition-colors duration-200",
        isToday && !isSelected && "border-2 border-primary rounded-md"
      )}>
          <DayCellContent date={date} />
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6">
        <div className="flex justify-between items-center">
            <Button onClick={goToToday}>Today</Button>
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
                ref={calendarRef}
                mode="single"
                selected={date}
                onSelect={setDate}
                month={month}
                onMonthChange={setMonth}
                className="w-full"
                components={{
                    Day: (props) => <DayWithHijri {...props} />,
                }}
                weekStartsOn={settings.firstDayOfWeek}
                captionLayout="dropdown-buttons"
                fromYear={new Date().getFullYear() - 50}
                toYear={new Date().getFullYear() + 50}
                footer={
                    (settings.calendarView === 'hijri' || settings.calendarView === 'dual') && (
                        <div className="text-center text-sm font-semibold text-primary pt-2 border-t mt-2">
                            {hijriMonthName}
                        </div>
                    )
                }
                />
            </CardContent>
            </Card>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-4 px-2">
                <div className="h-2 w-2 rounded-full bg-primary" />
                <span>Indicates an important Islamic holiday.</span>
            </div>
        </div>
        <div className="flex-1">
            <Card>
            <CardHeader>
                <CardTitle className="text-lg">
                 {date ? format(date, 'MMMM d, yyyy') : ''}
                </CardTitle>
                <CardDescription>{hijriDate}</CardDescription>
                 {selectedEvent && (
                    <div className="pt-4 text-center border-t mt-4">
                        <CardTitle className="text-primary text-xl font-bold">{selectedEvent.name}</CardTitle>
                        <CardDescription>Islamic Holiday</CardDescription>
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
                        <span className="font-mono font-bold text-lg">{formatPrayerTime(prayerTimes[prayer as keyof PrayerTimes], settings.timeFormat)}</span>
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
