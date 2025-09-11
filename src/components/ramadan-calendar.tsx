"use client";

import { useState, useEffect } from 'react';
import { getRamadanSchedule } from '@/lib/hijri-date';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Calendar, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useSettings } from '@/hooks/use-settings';
import { getPrayerTimes } from '@/lib/prayer-times';
import type { PrayerTimes } from '@/lib/types';
import { Skeleton } from './ui/skeleton';

type RamadanDay = {
    day: number;
    gregorian: Date;
    hijriString: string;
    isToday: boolean;
};

export default function RamadanCalendar() {
    const [schedule, setSchedule] = useState<RamadanDay[]>([]);
    const [prayerTimes, setPrayerTimes] = useState<PrayerTimes | null>(null);
    const { settings, isLoaded: settingsLoaded } = useSettings();

    useEffect(() => {
        const ramadanSchedule = getRamadanSchedule();
        setSchedule(ramadanSchedule);
    }, []);

    useEffect(() => {
        if (settingsLoaded && settings.location) {
            const today = new Date();
            const times = getPrayerTimes(today, settings.location, settings.calculationMethod);
            setPrayerTimes(times);
        }
    }, [settingsLoaded, settings.location, settings.calculationMethod]);

    const todayIndex = schedule.findIndex(day => day.isToday);
    const daysFasted = todayIndex > -1 ? todayIndex : 0;
    const progress = (daysFasted / schedule.length) * 100;

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Calendar className="h-6 w-6 text-primary" />
                        <span>This Year's Ramadan</span>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {schedule.length > 0 ? (
                    <div className="space-y-4">
                        <div className="flex justify-between text-sm text-muted-foreground">
                            <span>Start: {format(schedule[0].gregorian, 'MMMM d, yyyy')}</span>
                            <span>End: {format(schedule[schedule.length - 1].gregorian, 'MMMM d, yyyy')}</span>
                        </div>
                        <div>
                             <p className="text-sm font-medium mb-2">{daysFasted} of {schedule.length} days fasted</p>
                             <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                                <div className="bg-primary h-2.5 rounded-full" style={{width: `${progress}%`}}></div>
                            </div>
                        </div>
                    </div>
                    ) : <Skeleton className="h-16 w-full" />}
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle>Daily Schedule</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                    {schedule.map((item) => (
                        <div key={item.day} className={cn("p-4 rounded-lg flex items-center justify-between", item.isToday ? "bg-primary/20 border border-primary/50" : "bg-card border")}>
                            <div className="flex items-center gap-4">
                                <div className={cn("flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center font-bold", item.isToday ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground" )}>
                                    {item.day}
                                </div>
                                <div>
                                    <p className="font-bold">{item.hijriString}</p>
                                    <p className="text-sm text-muted-foreground">{format(item.gregorian, 'EEEE, MMMM d')}</p>
                                </div>
                            </div>
                             {new Date() > item.gregorian && !item.isToday && (
                                <CheckCircle className="h-6 w-6 text-green-500" />
                            )}
                        </div>
                    ))}
                    </div>
                </CardContent>
             </Card>

             {prayerTimes && (
                <Card>
                    <CardHeader>
                        <CardTitle>Today's Iftar & Imsak</CardTitle>
                    </CardHeader>
                    <CardContent className="flex justify-around text-center">
                        <div>
                            <p className="text-sm text-muted-foreground">Imsak</p>
                            <p className="text-2xl font-bold">{prayerTimes.Fajr}</p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Iftar</p>
                            <p className="text-2xl font-bold">{prayerTimes.Maghrib}</p>
                        </div>
                    </CardContent>
                </Card>
             )}
        </div>
    );
}
