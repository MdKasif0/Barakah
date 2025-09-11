"use client";

import { useState, useEffect } from "react";
import { formatDistanceToNowStrict } from "date-fns";
import { getNextPrayer } from "@/lib/prayer-times";
import type { PrayerTimes } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, MapPin } from "lucide-react";

interface NextPrayerProps {
  prayerTimes: PrayerTimes;
  location: string;
}

export default function NextPrayer({ prayerTimes, location }: NextPrayerProps) {
  const [nextPrayer, setNextPrayer] = useState(getNextPrayer(prayerTimes));
  const [countdown, setCountdown] = useState("");

  useEffect(() => {
    const prayer = getNextPrayer(prayerTimes);
    setNextPrayer(prayer);

    const interval = setInterval(() => {
      const newCountdown = formatDistanceToNowStrict(prayer.time, {
        addSuffix: true,
      });
      setCountdown(newCountdown);
    }, 1000);

    return () => clearInterval(interval);
  }, [prayerTimes]);

  return (
    <Card className="w-full bg-primary/20 border-primary/50 shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline text-center text-primary-foreground">
          Next Prayer
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center text-center">
        <h3 className="text-3xl font-bold font-headline text-primary-foreground">
          {nextPrayer.name}
        </h3>
        <p className="text-5xl font-bold font-mono my-2 text-primary-foreground">{countdown.replace("in ", "")}</p>
        <div className="flex items-center text-sm text-primary-foreground/80 mt-2">
          <MapPin className="mr-2 h-4 w-4" />
          <span>{location}</span>
        </div>
      </CardContent>
    </Card>
  );
}
