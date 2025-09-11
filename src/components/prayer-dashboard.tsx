
"use client";

import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { useSettings } from "@/hooks/use-settings";
import { getPrayerTimes, getNextPrayer } from "@/lib/prayer-times";
import type { PrayerTimes } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ChevronDown,
  Clock,
  ChevronRight,
  LocateFixed,
  Pencil,
} from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Skeleton } from "./ui/skeleton";
import { format, formatDistanceToNowStrict, parse } from "date-fns";
import { Progress } from "./ui/progress";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "./ui/dialog";
import { Label } from "./ui/label";
import { Checkbox } from "./ui/checkbox";
import { getHijriDate } from "@/lib/hijri-date";

type Location = {
  latitude: number;
  longitude: number;
  city: string;
};

const allFeatures = [
    {
    id: "zakat",
    href: "#",
    label: "Zakat",
    icon: <Image src="/zakat-logo.png" alt="Zakat" layout="fill" objectFit="cover" />,
    },
    {
    id: "ai",
    href: "#",
    label: "AI",
    icon: <Image src="/ai-logo.png" alt="AI" layout="fill" objectFit="cover" />,
    },
    {
    id: "daily-updates",
    href: "#",
    label: "Daily Updates",
    icon: <Image src="/daily-updates-logo.png" alt="Daily Updates" layout="fill" objectFit="cover" />,
    },
    {
    id: "meditation",
    href: "#",
    label: "Meditation",
    icon: <Image src="/meditation-logo.png" alt="Meditation" layout="fill" objectFit="cover" />,
    },
    {
    id: "calendar",
    href: "/ramadan",
    label: "Calendar",
    icon: <Image src="/calendar-logo.png" alt="Calendar" layout="fill" objectFit="cover" />,
    },
    {
    id: "sunnat",
    href: "#",
    label: "Sunnat",
    icon: <Image src="/sunnat-logo.png" alt="Sunnat" layout="fill" objectFit="cover" />,
    },
    {
    id: "history",
    href: "#",
    label: "History",
    icon: <Image src="/history-logo.png" alt="History" layout="fill" objectFit="cover" />,
    },
    {
    id: "haram-things",
    href: "#",
    label: "Haram things",
    icon: <Image src="/haram-things-logo.png" alt="Haram things" layout="fill" objectFit="cover" />,
    },
    {
    id: "teaching",
    href: "#",
    label: "Teaching",
    icon: <Image src="/teaching-logo.png" alt="Teaching" layout="fill" objectFit="cover" />,
    },
    {
    id: "recitation",
    href: "#",
    label: "Recitation",
    icon: <Image src="/recitation-logo.png" alt="Recitation" layout="fill" objectFit="cover" />,
    },
    {
    id: "quran",
    href: "/quran",
    label: "Quran",
    icon: <Image src="/quran-logo.png" alt="Quran" layout="fill" objectFit="cover" />,
    },
    {
        id: "donate",
        href: "#",
        label: "Donate",
        icon: <Image src="/donate-logo.png" alt="Donate" layout="fill" objectFit="cover" />,
    },
    {
        id: "qibla",
        href: "/qibla",
        label: "Qibla",
        icon: <Image src="/qibla-logo.png" alt="Qibla" layout="fill" objectFit="cover" />,
    },
    {
        id: "duas",
        href: "#",
        label: "Duas",
        icon: <Image src="/dua-logo.png" alt="Duas" layout="fill" objectFit="cover" />,
    },
    {
        id: "tasbih",
        href: "#",
        label: "Tasbih",
        icon: <Image src="/tasbih-logo.png" alt="Tasbih" layout="fill" objectFit="cover" />,
    },
    {
        id: "books",
        href: "#",
        label: "Books",
        icon: <Image src="/books-logo.png" alt="Books" layout="fill" objectFit="cover" />,
    },
    {
        id: "hijri",
        href: "#",
        label: "Hijri",
        icon: <Image src="/hijri-logo.png" alt="Hijri" layout="fill" objectFit="cover" />,
    },
];

const FeatureButton = ({
  icon,
  label,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  href: string;
}) => (
  <Link href={href} className="flex flex-col items-center gap-2 text-center w-20">
    <div
      className="relative flex h-20 w-20 items-center justify-center rounded-full bg-accent/50 backdrop-blur-sm overflow-hidden"
    >
      <div className="h-full w-full flex items-center justify-center">{icon}</div>
    </div>
    <span className="text-sm font-medium text-foreground/80 truncate w-full">{label}</span>
  </Link>
);


export default function PrayerDashboard() {
  const { settings, updateSettings, isLoaded: settingsLoaded } = useSettings();
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimes | null>(null);
  const [location, setLocation] = useState<Location | null>(settings.location);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const [nextPrayerInfo, setNextPrayerInfo] = useState<{
    name: string;
    countdown: string;
    time: string;
  } | null>(null);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isFeatureSelectModalOpen, setIsFeatureSelectModalOpen] = useState(false);
  const [manualLocation, setManualLocation] = useState({ lat: "", lon: "" });
  const [tempSelectedFeatures, setTempSelectedFeatures] = useState<string[]>([]);
  const adhanAudioRef = useRef<HTMLAudioElement>(null);

  const displayedFeatures = allFeatures.filter(feature => settings.selectedFeatures.includes(feature.id));

  const fetchPrayerTimes = (loc: Location, method: string) => {
    setIsLoading(true);
    const times = getPrayerTimes(new Date(), loc, method);
    setPrayerTimes(times);
    updateSettings({ location: loc });
    setIsLoading(false);
  };

  const handleGeolocation = () => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        // In a real app, you'd use a reverse geocoding service here
        const newLocation = { latitude, longitude, city: "Current Location" };
        setLocation(newLocation);
        fetchPrayerTimes(newLocation, settings.calculationMethod);
        toast({ title: "Location updated successfully!" });
        setIsLocationModalOpen(false);
      },
      (error) => {
        toast({
          variant: "destructive",
          title: "Geolocation Error",
          description: error.message,
        });
        setIsLocationModalOpen(true);
      }
    );
  };

  const requestNotificationPermission = () => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().then((permission) => {
        if (permission === "denied") {
          toast({
            variant: "destructive",
            title: "Notification Permission Denied",
            description:
              "You will not receive prayer alerts. You can enable them in your browser settings.",
          });
        }
      });
    }
  };

  useEffect(() => {
    if (settingsLoaded) {
      if (settings.location) {
        setLocation(settings.location);
        fetchPrayerTimes(settings.location, settings.calculationMethod);
      } else {
        handleGeolocation();
      }
      requestNotificationPermission();
    }
  }, [settings.location, settings.calculationMethod, settingsLoaded]);

  useEffect(() => {
    if (!prayerTimes) return;

    const timeoutIds: NodeJS.Timeout[] = [];

    const scheduleNotifications = () => {
      const now = new Date();
      Object.entries(prayerTimes).forEach(([prayerName, prayerTimeStr]) => {
        if (prayerName === "Sunrise") return;

        const prayerTime = parse(prayerTimeStr, "HH:mm", now);
        if (prayerTime > now) {
          const prayerKey =
            prayerName.toLowerCase() as keyof typeof settings.notifications;

          if (
            settings.notifications[prayerKey] ||
            settings.adhanAudio[prayerKey]
          ) {
            const timeToPrayer = prayerTime.getTime() - now.getTime();

            const timeoutId = setTimeout(() => {
              if (settings.notifications[prayerKey]) {
                new Notification(`${prayerName} Prayer Time`, {
                  body: `It's time for ${prayerName} prayer.`,
                  icon: "/icon.png",
                });
              }
              if (settings.adhanAudio[prayerKey] && adhanAudioRef.current) {
                adhanAudioRef.current
                  .play()
                  .catch((e) => console.error("Error playing adhan:", e));
              }
            }, timeToPrayer);
            timeoutIds.push(timeoutId);
          }
        }
      });
    };

    scheduleNotifications();

    const updateCountdown = () => {
      const prayer = getNextPrayer(prayerTimes);
      const newCountdown = formatDistanceToNowStrict(prayer.time, {
        addSuffix: true,
      });
      const formattedTime =
        prayer.name in prayerTimes
          ? prayerTimes[prayer.name as keyof PrayerTimes]
          : "";
      setNextPrayerInfo({
        name: prayer.name,
        countdown: newCountdown.replace("in ", ""),
        time: formattedTime,
      });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    return () => {
      clearInterval(interval);
      timeoutIds.forEach(clearTimeout);
    };
  }, [prayerTimes, settings.notifications, settings.adhanAudio]);

  const handleManualLocationSubmit = () => {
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

    const newLocation = {
      latitude: lat,
      longitude: lon,
      city: "Manual Location",
    };
    setLocation(newLocation);
    fetchPrayerTimes(newLocation, settings.calculationMethod);
    toast({ title: "Location updated successfully!" });
    setIsLocationModalOpen(false);
  };

  const handleFeatureSelectionSave = () => {
    updateSettings({ selectedFeatures: tempSelectedFeatures });
    setIsFeatureSelectModalOpen(false);
  };

  const openFeatureSelection = () => {
    setTempSelectedFeatures(settings.selectedFeatures);
    setIsFeatureSelectModalOpen(true);
  }

  const handleFeatureCheckedChange = (featureId: string, isChecked: boolean) => {
    setTempSelectedFeatures(prev => isChecked ? [...prev, featureId] : prev.filter(id => id !== featureId));
  }

  const islamicDate = getHijriDate(new Date());
  const gregorianDate = format(new Date(), "EEEE, MMMM d yyyy");

  return (
    <div className="relative min-h-screen">
      <audio ref={adhanAudioRef} src="/adhan.mp3" preload="auto"></audio>
      {/* Header with Background Image */}
      <div className="relative h-60 w-full">
        <Image
          src="/home-page-header-icon.png"
          alt="Mosque"
          fill
          objectFit="cover"
          className="z-0"
        />
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative z-10 flex flex-col justify-between h-full p-4 text-white">
          <div className="flex items-center justify-center">
            <h1 className="text-xl font-bold">Prayer time</h1>
          </div>
          <div className="flex items-center justify-center">
            <Button
              variant="secondary"
              className="rounded-full bg-white/30 backdrop-blur-sm text-white"
              onClick={() => setIsLocationModalOpen(true)}
            >
              <LocateFixed className="mr-2 h-4 w-4" />
              <span>{location?.city || "Set Location"}</span>
              <ChevronDown className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-20 -mt-16 transform rounded-t-3xl bg-background p-4 pb-24">
        {/* Prayer Time Card */}
        <Card className="overflow-hidden border-none shadow-lg -mt-8 bg-background/70 backdrop-blur-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-foreground">
              <div>
                <p className="font-semibold">{islamicDate}</p>
                <p className="text-xs text-foreground/70">{gregorianDate}</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold">
                  {nextPrayerInfo ? (
                    nextPrayerInfo.name
                  ) : (
                    <Skeleton className="w-20 h-8" />
                  )}
                </div>
                <div className="text-2xl font-bold">
                  {nextPrayerInfo ? (
                    nextPrayerInfo.time
                  ) : (
                    <Skeleton className="w-16 h-8" />
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Next Prayer Banner */}
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-card p-3 shadow-sm">
          <Clock className="h-5 w-5 text-primary" />
          <p className="text-sm text-foreground">
            {nextPrayerInfo?.name && nextPrayerInfo.countdown
              ? `${nextPrayerInfo.name} in ${nextPrayerInfo.countdown}, get ready to go to the mosque!`
              : "Loading next prayer..."}
          </p>
        </div>

        {/* Greeting */}
        <Card className="mt-6 bg-background/70 backdrop-blur-md border-none shadow-lg">
          <CardContent className="p-4">
            <p className="text-foreground/80">Assalamualaikum,</p>
            <h2 className="text-2xl font-bold text-foreground">Abdul Qadir</h2>
          </CardContent>
        </Card>

        {/* Quran Completion */}
        <Card className="mt-6">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="w-2/3">
              <div className="flex items-center text-sm font-semibold">
                <span>Quran completion</span>
                <ChevronRight className="h-4 w-4" />
              </div>
              <p className="text-xs text-foreground/60 mt-1">
                Last read Al-Baqarah 117
              </p>
              <div className="flex items-center gap-2 mt-2">
                <Progress value={4} className="h-2" />
                <span className="text-xs font-semibold text-primary">4%</span>
              </div>
            </div>
            <Image
              src="https://picsum.photos/seed/quran/100/100"
              alt="Quran"
              width={60}
              height={60}
              className="rounded-md"
              data-ai-hint="holy quran"
            />
          </CardContent>
        </Card>

        {/* Features */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold">Your Features</h3>
            <div className="flex items-center">
              <Button variant="ghost" size="icon" onClick={openFeatureSelection}>
                <Pencil className="h-5 w-5 text-primary" />
              </Button>
              <Link href="/features" className="text-sm font-semibold text-primary">
                <ChevronRight className="h-5 w-5" />
              </Link>
            </div>
          </div>
          <div className="overflow-x-auto pb-2 -mx-4 px-4" style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}>
            <div className="grid grid-flow-col grid-rows-2 gap-x-4 gap-y-6">
                {displayedFeatures.map((feature, index) => (
                <FeatureButton
                    key={index}
                    href={feature.href}
                    label={feature.label}
                    icon={feature.icon}
                />
                ))}
            </div>
          </div>
        </div>

        {/* Learning Access */}
        <div className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold">Learning access</h3>
            <Link href="#" className="text-sm font-semibold text-primary">
              <ChevronRight className="h-5 w-5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Card className="bg-yellow-100/50 border-yellow-200/80">
              <CardContent className="p-4 relative h-32">
                <h4 className="font-semibold">Material</h4>
                <p className="text-sm text-foreground/70">11/365</p>
                <Image
                  src="https://picsum.photos/seed/books/100/100"
                  alt="Material"
                  width={70}
                  height={70}
                  className="absolute bottom-2 right-2"
                  data-ai-hint="graduation cap books"
                />
              </CardContent>
            </Card>
            <Card className="bg-rose-100/50 border-rose-200/80">
              <CardContent className="p-4 relative h-32">
                <h4 className="font-semibold">Murajaah</h4>
                <p className="text-sm text-foreground/70">32/123</p>
                <Image
                  src="https://picsum.photos/seed/mic/100/100"
                  alt="Murajaah"
                  width={60}
                  height={60}
                  className="absolute bottom-2 right-2"
                  data-ai-hint="vintage microphone"
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Location Modal */}
      <Dialog open={isLocationModalOpen} onOpenChange={setIsLocationModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Set Your Location</DialogTitle>
            <DialogDescription>
              Allow access to your location for accurate prayer times, or enter
              your coordinates manually.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Button onClick={handleGeolocation} className="w-full">
              <LocateFixed className="mr-2 h-4 w-4" />
              Use My Current Location
            </Button>
            <div className="text-center text-sm text-muted-foreground">OR</div>
            <div className="space-y-2">
              <Label htmlFor="lat">Latitude</Label>
              <Input
                id="lat"
                placeholder="e.g., 34.0522"
                value={manualLocation.lat}
                onChange={(e) =>
                  setManualLocation({ ...manualLocation, lat: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lon">Longitude</Label>
              <Input
                id="lon"
                placeholder="e.g., -118.2437"
                value={manualLocation.lon}
                onChange={(e) =>
                  setManualLocation({ ...manualLocation, lon: e.target.value })
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsLocationModalOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleManualLocationSubmit}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
       {/* Feature Selection Modal */}
       <Dialog open={isFeatureSelectModalOpen} onOpenChange={setIsFeatureSelectModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Customize Your Features</DialogTitle>
            <DialogDescription>
              Select the features you want to see on your dashboard.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            {allFeatures.map(feature => (
              <div key={feature.id} className="flex items-center space-x-2">
                <Checkbox
                  id={`feature-${feature.id}`}
                  checked={tempSelectedFeatures.includes(feature.id)}
                  onCheckedChange={(checked) => handleFeatureCheckedChange(feature.id, Boolean(checked))}
                />
                <Label htmlFor={`feature-${feature.id}`} className="font-normal">
                  {feature.label}
                </Label>
              </div>
            ))}
          </div>
          <DialogFooter>
             <Button
              variant="outline"
              onClick={() => setIsFeatureSelectModalOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleFeatureSelectionSave}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
