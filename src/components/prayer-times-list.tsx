"use client";

import { Clock, Sunrise, Sunset } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PRAYER_NAMES } from "@/lib/constants";
import { getNextPrayer } from "@/lib/prayer-times";
import type { PrayerTimes } from "@/lib/types";
import { cn } from "@/lib/utils";

interface PrayerTimesListProps {
  prayerTimes: PrayerTimes;
}

const prayerIcons: { [key: string]: React.ReactNode } = {
  Fajr: <Sunrise className="h-5 w-5 text-primary" />,
  Sunrise: <Sunrise className="h-5 w-5 text-yellow-500" />,
  Dhuhr: <Clock className="h-5 w-5 text-primary" />,
  Asr: <Clock className="h-5 w-5 text-primary" />,
  Maghrib: <Sunset className="h-5 w-5 text-orange-500" />,
  Isha: <Clock className="h-5 w-5 text-primary" />,
};

export default function PrayerTimesList({ prayerTimes }: PrayerTimesListProps) {
  const nextPrayer = getNextPrayer(prayerTimes);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Today's Prayers</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {PRAYER_NAMES.map((prayer) => (
            <li
              key={prayer}
              className={cn(
                "flex items-center justify-between p-3 rounded-lg transition-colors",
                prayer === nextPrayer.name && "bg-primary/20"
              )}
            >
              <div className="flex items-center gap-3">
                {prayerIcons[prayer]}
                <span className="font-semibold font-body">{prayer}</span>
              </div>
              <span className="font-mono font-bold text-lg">{prayerTimes[prayer]}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
