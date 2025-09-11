"use client";

import { useState, useEffect } from "react";
import { useSettings } from "@/hooks/use-settings";
import { getPrayerTimes } from "@/lib/prayer-times";
import type { PrayerTimes } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import NextPrayer from "@/components/next-prayer";
import PrayerTimesList from "@/components/prayer-times-list";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin, Search } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Skeleton } from "./ui/skeleton";

type Location = {
  latitude: number;
  longitude: number;
  city: string;
};

export default function PrayerDashboard() {
  const { settings, updateSettings, isLoaded: settingsLoaded } = useSettings();
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimes | null>(null);
  const [location, setLocation] = useState<Location | null>(settings.location);
  const [manualCity, setManualCity] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (settingsLoaded) {
      if (settings.location) {
        setLocation(settings.location);
        fetchPrayerTimes(settings.location);
      } else {
        setIsLoading(false);
      }
    }
  }, [settings.location, settingsLoaded]);

  const fetchPrayerTimes = (loc: Location) => {
    setIsLoading(true);
    // In a real app, you would fetch based on coordinates.
    // For this mock, we just get the static times.
    const times = getPrayerTimes(new Date(), loc);
    setPrayerTimes(times);
    setIsLoading(false);
  };

  const handleGeoLocation = () => {
    setIsLoading(true);
    if (!navigator.geolocation) {
      toast({
        variant: "destructive",
        title: "Geolocation not supported",
        description: "Your browser does not support geolocation.",
      });
      setIsLoading(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        // In a real app, you might use a reverse geocoding API.
        const newLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          city: "Current Location",
        };
        setLocation(newLocation);
        updateSettings({ location: newLocation });
        fetchPrayerTimes(newLocation);
        toast({
            title: "Location updated",
            description: `Prayer times for your current location are now showing.`,
          });
      },
      () => {
        toast({
          variant: "destructive",
          title: "Geolocation failed",
          description: "Could not get your location. Please enter it manually.",
        });
        setIsLoading(false);
      }
    );
  };

  const handleManualLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCity.trim()) return;
    setIsLoading(true);
    // This is a mock. A real app would geocode the city to get coordinates.
    const newLocation = {
      latitude: 40.7128,
      longitude: -74.006,
      city: manualCity,
    };
    setLocation(newLocation);
    updateSettings({ location: newLocation });
    fetchPrayerTimes(newLocation);
    toast({
        title: "Location updated",
        description: `Prayer times for ${manualCity} are now showing.`,
      });
  };

  return (
    <div className="container mx-auto p-4 space-y-6">
      <header className="text-center">
        <h1 className="text-4xl font-headline font-bold text-primary">Barakah</h1>
        <p className="text-muted-foreground font-body">Prayer Times, Qibla, & Quran</p>
      </header>

      {location && prayerTimes && !isLoading ? (
        <>
          <NextPrayer prayerTimes={prayerTimes} location={location.city} />
          <PrayerTimesList prayerTimes={prayerTimes} />
        </>
      ) : (
        <>
        <Card>
            <CardHeader><CardTitle>Next Prayer</CardTitle></CardHeader>
            <CardContent className="flex flex-col items-center justify-center p-8">
                <Skeleton className="h-8 w-32 mb-4"/>
                <Skeleton className="h-16 w-56 mb-2"/>
                <Skeleton className="h-6 w-40"/>
            </CardContent>
        </Card>
        <Card>
            <CardHeader><CardTitle>Today's Prayers</CardTitle></CardHeader>
            <CardContent className="space-y-4">
                {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
            </CardContent>
        </Card>
        </>
      )}

      {!location && !isLoading && (
         <Card className="bg-card/80">
            <CardHeader>
                <CardTitle className="font-headline">Set Your Location</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                 <Button onClick={handleGeoLocation} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
                    <MapPin className="mr-2 h-4 w-4" /> Use My Current Location
                </Button>
                <div className="relative flex items-center justify-center text-sm text-muted-foreground">
                    <div className="absolute left-0 w-full h-px bg-border"></div>
                    <span className="relative bg-card px-2">OR</span>
                </div>
                 <form onSubmit={handleManualLocation} className="flex gap-2">
                    <Input 
                        value={manualCity}
                        onChange={(e) => setManualCity(e.target.value)}
                        placeholder="Enter your city..."
                    />
                    <Button type="submit" size="icon" variant="outline">
                        <Search className="h-4 w-4" />
                    </Button>
                </form>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
