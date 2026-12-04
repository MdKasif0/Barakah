

"use client";

import Image from "next/image";
import { useState, useEffect, useRef, useCallback } from "react";
import { useSettings } from "@/hooks/use-settings";
import { getPrayerTimes, getNextPrayer, formatPrayerTime, getCityName } from "@/lib/prayer-times";
import type { PrayerTimes, PrayerName, RecitationData, RecitationItem } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ChevronRight,
  Clock,
  LocateFixed,
  MapPin,
  BookOpen,
  PlayCircle,
} from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Skeleton } from "./ui/skeleton";
import { format, formatDistanceToNowStrict, isSameDay, parse } from "date-fns";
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
import { getHijriDate } from "@/lib/hijri-date";
import { cn } from "@/lib/utils";
import { suraMetadata } from "@/lib/quran-metadata";
import { QURAN_PROGRESS_KEY, TOTAL_QURAN_AYAHS } from "@/lib/constants";
import { loadRecitationData } from "@/lib/recitation-loader";
import { usePlaylist } from "@/hooks/use-playlist";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { useRouter } from 'next/navigation';
import DesktopDashboard from "@/components/home/desktop-dashboard";

type Location = {
  latitude: number;
  longitude: number;
  city: string;
};

const allFeatures = [
    {
        id: "donate",
        href: "/donate",
        label: "Donate",
        icon: <Image src="/donate-logo.png" alt="Donate" fill className="object-cover" sizes="80px" />,
    },
    {
        id: "moodverse",
        href: "/moodverse",
        label: "MoodVerse",
        icon: <Image src="/moodverses-logo.png" alt="MoodVerse" fill className="object-cover" sizes="80px" />,
    },
    {
        id: "ai",
        href: "/ai",
        label: "AI",
        icon: <Image src="/ai-logo.png" alt="AI" fill className="object-cover" sizes="80px" />,
    },
    {
        id: "tasbih",
        href: "/tasbih",
        label: "Tasbih",
        icon: <Image src="/tasbih-logo.png" alt="Tasbih" fill className="object-cover" sizes="80px" />,
    },
    {
        id: "qibla",
        href: "/qibla",
        label: "Qibla",
        icon: <Image src="/qibla-logo.png" alt="Qibla" fill className="object-cover" sizes="80px" />,
    },
    {
        id: "meditation",
        href: "/meditation",
        label: "Meditation",
        icon: <Image src="/meditation-logo.jpg" alt="Meditation" fill className="object-cover" sizes="80px" />,
    },
    {
        id: "calendar",
        href: "/calendar",
        label: "Calendar",
        icon: <Image src="/calendar-logo.png" alt="Calendar" fill className="object-cover" sizes="80px" />,
    },
    {
        id: "duas",
        href: "/duas",
        label: "Duas",
        icon: <Image src="/dua-logo.png" alt="Duas" fill className="object-cover" sizes="80px" />,
    },
    {
        id: "books",
        href: "/books",
        label: "Books",
        icon: <Image src="/books-logo.png" alt="Books" fill className="object-cover" sizes="80px" />,
    },
    {
        id: "zakat",
        href: "/zakat",
        label: "Zakat",
        icon: <Image src="/zakat-logo.png" alt="Zakat" fill className="object-cover" sizes="80px" />,
    },
    {
        id: "daily-updates",
        href: "/daily-updates",
        label: "Daily Updates",
        icon: <Image src="/daily-updates.png" alt="Daily Updates" fill className="object-cover" sizes="80px" />,
    },
    {
        id: "sunnah",
        href: "/sunnah",
        label: "Sunnah",
        icon: <Image src="/sunnah-logo.png" alt="Sunnah" fill className="object-cover" sizes="80px" />,
    },
    {
        id: "history",
        href: "/history",
        label: "History",
        icon: <Image src="/history-logo.png" alt="History" fill className="object-cover" sizes="80px" />,
    },
    {
        id: "haram-things",
        href: "/haram-things",
        label: "Haram things",
        icon: <Image src="/haram-things-logo.png" alt="Haram things" fill className="object-cover" sizes="80px" />,
    },
    {
        id: "teaching",
        href: "/teaching",
        label: "Teaching",
        icon: <Image src="/teaching-logo.png" alt="Teaching" fill className="object-cover" sizes="80px" />,
    },
    {
        id: "recitation",
        href: "/recitation",
        label: "Recitation",
        icon: <Image src="/recitation-logo.png" alt="Recitation" fill className="object-cover" sizes="80px" />,
    },
    {
        id: "quran",
        href: "/quran",
        label: "Quran",
        icon: <Image src="/quran-logo.png" alt="Quran" fill className="object-cover" sizes="80px" />,
    },
];

const featureColors = [
  "bg-blue-100/50",
  "bg-emerald-100/50",
  "bg-amber-100/50",
  "bg-rose-100/50",
  "bg-indigo-100/50",
  "bg-pink-100/50",
  "bg-purple-100/50",
  "bg-cyan-100/50",
  "bg-lime-100/50",
  "bg-orange-100/50",
];

const FeatureButton = ({
  icon,
  label,
  href,
  backgroundColor,
}: {
  icon: React.ReactNode;
  label: string;
  href: string;
  backgroundColor: string;
}) => (
  <Link href={href} className="flex flex-col items-center gap-2 text-center w-20">
    <div
      className={cn(
        "relative flex h-20 w-20 items-center justify-center rounded-full border border-white/10 backdrop-blur-sm overflow-hidden shadow-lg",
        backgroundColor
      )}
    >
      <div className="h-full w-full flex items-center justify-center">{icon}</div>
    </div>
    <span className="text-sm font-medium text-foreground/80 truncate w-full">{label}</span>
  </Link>
);


const NOTIFIABLE_PRAYERS: Exclude<PrayerName, 'Sunrise'>[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

type QuranProgress = { suraName: string; percent: number };

function readQuranProgress(): QuranProgress | null {
  try {
    const raw = localStorage.getItem(QURAN_PROGRESS_KEY);
    if (!raw) return null;
    const { sura } = JSON.parse(raw) as { sura: number };
    const meta = suraMetadata[sura];
    if (!meta) return null;
    const ayahsThrough = meta.start + meta.ayas;
    return {
      suraName: meta.tname,
      percent: Math.round((ayahsThrough / TOTAL_QURAN_AYAHS) * 100),
    };
  } catch {
    return null;
  }
}

/** Interleaves the first Quran and nasheed items; null while loading. */
function useRecitationHighlights() {
    const [alternatingItems, setAlternatingItems] = useState<RecitationItem[] | null>(null);

    useEffect(() => {
        async function fetchHighlights() {
            try {
                const data: RecitationData = await loadRecitationData();
                const quranItems = data.quran?.slice(0, 5) || [];
                const nasheedItems = data.nasheed?.slice(0, 5) || [];
                const items: RecitationItem[] = [];
                
                const maxLength = Math.max(quranItems.length, nasheedItems.length);
                for (let i = 0; i < maxLength; i++) {
                    if (quranItems[i]) items.push(quranItems[i]);
                    if (nasheedItems[i]) items.push(nasheedItems[i]);
                }

                setAlternatingItems(items);
            } catch (error) {
                console.error("Failed to load recitation highlights", error);
                setAlternatingItems([]);
            }
        }
        fetchHighlights();
    }, []);

    return alternatingItems;
}

const RecitationHighlightCard = ({ alternatingItems }: { alternatingItems: RecitationItem[] | null }) => {
    const { playTrack } = usePlaylist();
    const router = useRouter();

    if (!alternatingItems) {
        return (
            <div className="mt-6">
                <Skeleton className="w-full aspect-[16/9] rounded-2xl" />
            </div>
        );
    }
    
    if (alternatingItems.length === 0) return null;

    const handlePlay = (item: RecitationItem) => {
        playTrack(item);
        router.push(`/recitation/player/${item.id}`);
    };

    return (
        <div className="mt-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold">Featured Recitations</h3>
                <Link href="/recitation" className="text-sm font-semibold text-primary">
                    <ChevronRight className="h-5 w-5" />
                </Link>
            </div>
            <Carousel opts={{ align: "start", loop: false }} className="w-full">
                <CarouselContent className="-ml-2">
                    {alternatingItems.map((item) => {
                        const thumbnail = item.thumbnail || `https://i.ytimg.com/vi/${item.youtubeId}/hqdefault.jpg`;
                        return (
                            <CarouselItem key={item.id} className="pl-4 basis-2/3 md:basis-1/3">
                                <div 
                                  className="relative aspect-[16/9] rounded-2xl overflow-hidden group cursor-pointer shadow-lg"
                                  onClick={() => handlePlay(item)}
                                >
                                    <Image 
                                        src={thumbnail}
                                        alt={item.title}
                                        fill
                                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                        <PlayCircle className="h-16 w-16 text-white/80" />
                                    </div>
                                </div>
                            </CarouselItem>
                        )
                    })}
                </CarouselContent>
                 <CarouselPrevious className="hidden sm:flex" />
                <CarouselNext className="hidden sm:flex" />
            </Carousel>
        </div>
    )
}

const NamazTimingsCard = ({
  setIsLocationModalOpen,
  prayerTimes,
  nextPrayerInfo,
  currentDate,
}: {
  setIsLocationModalOpen: (isOpen: boolean) => void;
  prayerTimes: PrayerTimes | null;
  nextPrayerInfo: { name: string; countdown: string; time: string } | null;
  currentDate: { islamic: string; gregorian: string } | null;
}) => {
  const { settings } = useSettings();
  const prayerNames: Exclude<PrayerName, 'Sunrise'>[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

  const prayerNameMapping: { [key: string]: string } = {
    Fajr: 'Fajr',
    Dhuhr: 'Dhuhr',
    Asr: 'Asr',
    Maghrib: 'Maghrib',
    Isha: 'Isha',
  };

  return (
    <Link href="/prayer">
      <div className="mt-6 cursor-pointer">
        <div className="flex justify-between items-center mb-2 px-2">
            <h3 className="text-lg font-bold">Prayer time</h3>
            <Button variant="ghost" onClick={(e) => { e.preventDefault(); setIsLocationModalOpen(true); }} className="flex items-center gap-1">
            <MapPin className="h-4 w-4 text-red-500" />
            <span className="font-semibold">{settings.location?.city || 'Set Location'}</span>
            <ChevronRight className="h-4 w-4 opacity-50" />
            </Button>
        </div>

        <div className="rounded-2xl shadow-lg overflow-hidden border border-border/10">
            {/* Top part */}
            <div className="relative text-white p-4 h-48 flex flex-col justify-between">
                <Image src="/namaz-timing.png" alt="Mosque background" fill sizes="100vw" className="z-0 object-cover" />
                <div className="absolute inset-0 bg-black/30 z-0"></div>
                <div className="relative z-10">
                    {currentDate ? (
                    <>
                        <p className="font-bold text-lg">{currentDate.islamic}</p>
                        <p className="text-xs opacity-90">{currentDate.gregorian}</p>
                    </>
                    ) : (
                    <>
                        <Skeleton className="h-6 w-32 bg-white/20" />
                        <Skeleton className="h-4 w-40 mt-1 bg-white/20" />
                    </>
                    )}
                </div>

                <div className="relative z-10">
                    {nextPrayerInfo ? (
                    <div className="mt-4">
                        <p className="text-2xl font-bold">
                        {prayerNameMapping[nextPrayerInfo.name] || nextPrayerInfo.name}{' '}
                        {nextPrayerInfo.time}
                        </p>
                        <div className="inline-flex items-center gap-1.5 bg-black/20 rounded-full px-3 py-1 text-xs mt-1">
                        <Clock className="h-3 w-3" />
                        <span>in {nextPrayerInfo.countdown}</span>
                        </div>
                    </div>
                    ) : (
                    <div className="mt-4">
                        <Skeleton className="h-8 w-48 bg-white/20" />
                        <Skeleton className="h-5 w-24 mt-2 bg-white/20 rounded-full" />
                    </div>
                    )}
                </div>
            </div>

            {/* Bottom part */}
            <div className="bg-background p-3">
            <div className="flex justify-around text-center">
                {prayerTimes ? (
                prayerNames.map((prayer) => {
                    const isNext = prayer === nextPrayerInfo?.name;
                    const displayName = prayerNameMapping[prayer] || prayer;
                    return (
                    <div key={prayer} className="flex flex-col items-center">
                        <p className={cn("text-xs", isNext ? 'text-red-500 font-bold' : 'text-muted-foreground')}>
                        {displayName}
                        </p>
                        <p className={cn("font-mono font-semibold text-sm", isNext ? 'text-red-500' : 'text-foreground')}>
                        {formatPrayerTime(prayerTimes[prayer], settings.timeFormat)}
                        </p>
                        {isNext && <div className="mt-1 w-0 h-0 border-l-4 border-r-4 border-b-4 border-l-transparent border-r-transparent border-b-red-500"></div>}
                    </div>
                    );
                })
                ) : (
                Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex flex-col items-center gap-1">
                    <Skeleton className="h-4 w-10 bg-muted" />
                    <Skeleton className="h-5 w-12 bg-muted" />
                    </div>
                ))
                )}
            </div>
            </div>
        </div>
        </div>
    </Link>
  );
};


export default function PrayerDashboard() {
  const { settings, updateSettings, isLoaded: settingsLoaded } = useSettings();
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimes | null>(null);
  const { toast } = useToast();
  const [nextPrayerInfo, setNextPrayerInfo] = useState<{
    name: string;
    countdown: string;
    time: string;
  } | null>(null);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [manualLocation, setManualLocation] = useState({ lat: "", lon: "" });
  const adhanAudioRef = useRef<HTMLAudioElement>(null);
  const [currentDate, setCurrentDate] = useState<{ islamic: string; gregorian: string } | null>(null);
  const [userName, setUserName] = useState('');
  const [quranProgress, setQuranProgress] = useState<QuranProgress | null>(null);
  const [prayerTimesDate, setPrayerTimesDate] = useState<Date | null>(null);


  const recitationHighlights = useRecitationHighlights();
  const displayedFeatures = allFeatures.filter(feature => settings.selectedFeatures.includes(feature.id));

  const fetchPrayerTimes = useCallback(async (loc: Location, method: string) => {
    const today = new Date();
    try {
      const times = await getPrayerTimes(today, loc, method);
      setPrayerTimes(times);
      setPrayerTimesDate(today);
    } catch {
      toast({
        variant: "destructive",
        title: "Could not load prayer times",
        description: "Check your internet connection and try again.",
      });
    }
  }, [toast]);

  const handleGeolocation = () => {
    if (!navigator.geolocation) {
      toast({
        variant: "destructive",
        title: "Geolocation Not Supported",
        description: "Your browser does not support geolocation.",
      });
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const cityName = await getCityName(latitude, longitude);
        const newLocation = { latitude, longitude, city: cityName };
        updateSettings({ location: newLocation });
        fetchPrayerTimes(newLocation, settings.calculationMethod);
        toast({ title: "Location updated successfully!" });
        setIsLocationModalOpen(false);
      },
      () => {
        toast({
          variant: "destructive",
          title: "Geolocation Error",
          description: "Permission denied. Please enter your location manually or enable location services in your browser settings.",
        });
      }
    );
  };

  useEffect(() => {
    // This will only run on the client, after initial hydration
    setUserName(localStorage.getItem('userName') || 'User');
    setQuranProgress(readQuranProgress());

    setCurrentDate({
        islamic: getHijriDate(new Date()),
        gregorian: format(new Date(), "EEEE, MMMM d, yyyy"),
    });

    if (settingsLoaded) {
      if (settings.location) {
        fetchPrayerTimes(settings.location, settings.calculationMethod);
      } else {
        setIsLocationModalOpen(true);
      }
    }
  }, [settings.location, settings.calculationMethod, settingsLoaded, fetchPrayerTimes]);

  // Countdown to the next prayer. Also refetches when the day rolls over so
  // the times never go stale in a long-lived tab or installed PWA.
  useEffect(() => {
    if (!prayerTimes) return;

    const updateCountdown = () => {
      const now = new Date();
      if (prayerTimesDate && !isSameDay(prayerTimesDate, now) && settings.location) {
        fetchPrayerTimes(settings.location, settings.calculationMethod);
        setCurrentDate({
          islamic: getHijriDate(now),
          gregorian: format(now, "EEEE, MMMM d, yyyy"),
        });
      }
      const prayer = getNextPrayer(prayerTimes, now);
      setNextPrayerInfo({
        name: prayer.name,
        countdown: formatDistanceToNowStrict(prayer.time, { addSuffix: false }),
        time: formatPrayerTime(prayerTimes[prayer.name as keyof PrayerTimes], settings.timeFormat),
      });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 30000);
    return () => clearInterval(interval);
  }, [prayerTimes, prayerTimesDate, settings.timeFormat, settings.location, settings.calculationMethod, fetchPrayerTimes]);

  // Schedule today's remaining prayer alerts once per prayer-times change.
  // Timers are cleared on every re-run so alerts are never duplicated.
  const { notifications, adhanAudio, pushNotificationsEnabled } = settings;
  useEffect(() => {
    if (!prayerTimes || !pushNotificationsEnabled) return;
    if (typeof window === 'undefined' || !('Notification' in window) || Notification.permission !== 'granted') return;

    const timers: ReturnType<typeof setTimeout>[] = [];
    const now = new Date();

    for (const prayerName of NOTIFIABLE_PRAYERS) {
      const prayerKey = prayerName.toLowerCase() as keyof typeof notifications;
      const isNotifEnabled = notifications[prayerKey];
      const isAudioEnabled = adhanAudio[prayerKey];
      if (!isNotifEnabled && !isAudioEnabled) continue;

      const prayerTime = parse(prayerTimes[prayerName], "HH:mm", now);
      const delay = prayerTime.getTime() - now.getTime();
      if (delay <= 0) continue;

      timers.push(setTimeout(async () => {
        if (isNotifEnabled) {
          const options: NotificationOptions = {
            body: `It's time for the ${prayerName} prayer.`,
            icon: "/barakah-logo-192.png",
            badge: "/barakah-badge.png",
            tag: `barakah-prayer-reminder-${prayerName}`,
            data: { prayerName, url: '/prayer' },
          };
          try {
            const registration = 'serviceWorker' in navigator
              ? await navigator.serviceWorker.getRegistration()
              : undefined;
            if (registration) {
              await registration.showNotification(`${prayerName} Prayer Time`, options);
            } else {
              new Notification(`${prayerName} Prayer Time`, options);
            }
          } catch (e) {
            console.error("Could not show prayer notification:", e);
          }
        }
        if (isAudioEnabled && adhanAudioRef.current) {
          adhanAudioRef.current.play().catch(e => console.error("Error playing adhan:", e));
        }
      }, delay));
    }

    return () => timers.forEach(clearTimeout);
  }, [prayerTimes, notifications, adhanAudio, pushNotificationsEnabled]);

  const handleManualLocationSubmit = async () => {
    const lat = parseFloat(manualLocation.lat);
    const lon = parseFloat(manualLocation.lon);

    if (isNaN(lat) || isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      toast({
        variant: "destructive",
        title: "Invalid Coordinates",
        description: "Latitude must be between -90 and 90, longitude between -180 and 180.",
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
    fetchPrayerTimes(newLocation, settings.calculationMethod);
    toast({ title: "Location updated successfully!" });
    setIsLocationModalOpen(false);
  };
  
  const handleShareApp = async () => {
    const shareData = {
      title: 'Barakah: Your Islamic Lifestyle Companion',
      text: 'Check out Barakah, a beautiful app for prayer times, Quran, duas, and more. A modern spiritual experience awaits!',
      url: 'https://barakah-v3.netlify.app/',
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareData.url);
        toast({
          title: 'Link Copied!',
          description: 'App link copied to your clipboard. Share it with your friends and family!',
        });
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return; // user closed the share sheet
      console.error('Error sharing:', error);
      toast({
        variant: 'destructive',
        title: 'Sharing Failed',
        description: 'Could not share the app at this time.',
      });
    }
  };

  return (
    <div className="relative min-h-screen">
      <audio ref={adhanAudioRef} src="/adhan.mp3" preload="none"></audio>

      {/* Desktop and tablet layout */}
      <div className="hidden md:block">
        <DesktopDashboard
          userName={userName}
          city={settings.location?.city ?? null}
          currentDate={currentDate}
          prayerTimes={prayerTimes}
          nextPrayerInfo={nextPrayerInfo}
          timeFormat={settings.timeFormat}
          quranProgress={quranProgress}
          featureIds={settings.selectedFeatures}
          recitations={recitationHighlights}
          onOpenLocation={() => setIsLocationModalOpen(true)}
          onShare={handleShareApp}
        />
      </div>

      {/* Mobile layout */}
      <div className="md:hidden">
      {/* Header with Background Image */}
      <div className="relative h-64 w-full overflow-hidden rounded-b-3xl">
        <Image
          src="/home-page-header-icon.png"
          alt="Mosque"
          fill
          priority
          sizes="100vw"
          className="z-0 object-cover"
        />
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative z-10 flex flex-col justify-between h-full p-4 text-white">
           <div className="flex items-start justify-between">
            <div>
              <p className="text-white/80">Assalamualaikum,</p>
              <h2 className="text-2xl font-bold text-white">{userName}</h2>
            </div>
             <Button variant="ghost" size="icon" onClick={() => setIsLocationModalOpen(true)}>
                <MapPin className="h-5 w-5 text-white" />
            </Button>
          </div>
          <div>{/* This space can be used for other elements at the bottom if needed */}</div>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-20 -mt-32 transform rounded-t-3xl bg-transparent p-4 pb-24">
        {/* Next Prayer Time Card */}
         <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/10 p-3 shadow-lg backdrop-blur-sm">
            <div className="flex items-center justify-between text-white">
              <div>
                {currentDate ? (
                    <>
                        <p className="font-semibold text-base">{currentDate.islamic}</p>
                        <p className="text-xs text-white/70">{currentDate.gregorian}</p>
                    </>
                ) : (
                    <>
                        <Skeleton className="w-40 h-6 mb-1 bg-white/20" />
                        <Skeleton className="w-48 h-4 bg-white/20" />
                    </>
                )}
              </div>
              <div className="text-right">
                <div className="text-xl font-bold">
                  {nextPrayerInfo ? (
                    nextPrayerInfo.name
                  ) : (
                    <Skeleton className="w-16 h-7 bg-white/20" />
                  )}
                </div>
                <div className="text-xl font-bold">
                  {nextPrayerInfo ? (
                    nextPrayerInfo.time
                  ) : (
                    <Skeleton className="w-14 h-7 bg-white/20" />
                  )}
                </div>
              </div>
            </div>
            <div className="mt-2 flex items-center gap-2 text-white text-xs">
                <Clock className="h-4 w-4" />
                <p>
                    {nextPrayerInfo?.countdown ? `in ${nextPrayerInfo.countdown}` : 'Loading...'}
                </p>
            </div>
        </div>
        
        {/* Quran Card: Conditional */}
        {quranProgress ? (
          <Link href="/quran" className="block">
          <div className="mt-6 overflow-hidden rounded-2xl border border-border/10 dark:border-white/10 bg-card/80 dark:bg-white/10 p-4 shadow-lg backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <div className="w-2/3 text-foreground dark:text-white">
                <div className="flex items-center text-sm font-semibold">
                  <span>Quran completion</span>
                  <ChevronRight className="h-4 w-4" />
                </div>
                <p className="text-xs text-muted-foreground dark:text-white/60 mt-1">
                  Last read {quranProgress.suraName}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <Progress value={quranProgress.percent} className="h-2 bg-primary/20 dark:bg-white/20" />
                  <span className="text-xs font-semibold text-foreground dark:text-white">{quranProgress.percent}%</span>
                </div>
              </div>
              <Image
                src="/read-quran-card.png"
                alt="Quran"
                width={60}
                height={60}
                className="rounded-md"
              />
            </div>
          </div>
          </Link>
        ) : (
          <Link href="/quran">
             <div className="mt-6 block overflow-hidden rounded-2xl border border-border/10 bg-card/80 p-6 shadow-lg backdrop-blur-sm transition-transform hover:scale-105 dark:border-white/10 dark:bg-white/10">
              <div className="flex items-center justify-between">
                <div className="text-foreground dark:text-white">
                  <div className="flex items-center text-lg font-semibold">
                    <BookOpen className="mr-3 h-5 w-5" />
                    <span>Start Reading Quran</span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground dark:text-white/70">
                    Begin your journey with the Holy Book.
                  </p>
                </div>
                <Image
                  src="/read-quran-card.png"
                  alt="Quran"
                  width={70}
                  height={70}
                  className="rounded-lg"
                />
              </div>
            </div>
          </Link>
        )}

        {/* Features */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold">Your Features</h3>
            <Link href="/features" className="text-sm font-semibold text-primary">
              <ChevronRight className="h-5 w-5" />
            </Link>
          </div>
          <div className="overflow-x-auto pb-2 -mx-4 px-4" style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}>
            <div className="grid grid-flow-col grid-rows-2 gap-x-4 gap-y-6">
                {displayedFeatures.map((feature, index) => (
                <FeatureButton
                    key={index}
                    href={feature.href}
                    label={feature.label}
                    icon={feature.icon}
                    backgroundColor={featureColors[index % featureColors.length]}
                />
                ))}
            </div>
          </div>
        </div>

        <NamazTimingsCard
          setIsLocationModalOpen={setIsLocationModalOpen}
          prayerTimes={prayerTimes}
          nextPrayerInfo={nextPrayerInfo}
          currentDate={currentDate}
        />
        
        {/* Recitation Highlight Card */}
        <RecitationHighlightCard alternatingItems={recitationHighlights} />

        {/* Learning Access */}
        <div className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold">Learning access</h3>
            <Link href="/learning" className="text-sm font-semibold text-primary">
              <ChevronRight className="h-5 w-5" />
            </Link>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 -mx-2 px-2" style={{ scrollbarWidth: 'none' }}>
            <Link href="/books" className="w-[48%] flex-shrink-0">
                <Card className="bg-blue-100/50 border-blue-200/80">
                <CardContent className="p-4 relative h-32">
                    <h4 className="font-semibold">Books</h4>
                    <p className="text-sm text-foreground/70">Explore Islamic texts</p>
                    <div className="absolute bottom-2 right-2 w-[70px] h-[70px]">
                        {allFeatures.find(f => f.id === 'books')?.icon}
                    </div>
                </CardContent>
                </Card>
            </Link>
            <Link href="/history" className="w-[48%] flex-shrink-0">
                <Card className="bg-orange-100/50 border-orange-200/80">
                <CardContent className="p-4 relative h-32">
                    <h4 className="font-semibold">History</h4>
                    <p className="text-sm text-foreground/70">Learn about Islamic history</p>
                    <div className="absolute bottom-2 right-2 w-[70px] h-[70px]">
                        {allFeatures.find(f => f.id === 'history')?.icon}
                    </div>
                </CardContent>
                </Card>
            </Link>
            <Link href="/teaching" className="w-[48%] flex-shrink-0">
                <Card className="bg-green-100/50 border-green-200/80">
                <CardContent className="p-4 relative h-32">
                    <h4 className="font-semibold">Teaching</h4>
                    <p className="text-sm text-foreground/70">Guidance and lessons</p>
                    <div className="absolute bottom-2 right-2 w-[70px] h-[70px]">
                        {allFeatures.find(f => f.id === 'teaching')?.icon}
                    </div>
                </CardContent>
                </Card>
            </Link>
            <Link href="/sunnah" className="w-[48%] flex-shrink-0">
                <Card className="bg-purple-100/50 border-purple-200/80">
                <CardContent className="p-4 relative h-32">
                    <h4 className="font-semibold">Sunnah</h4>
                    <p className="text-sm text-foreground/70">Follow the Prophet's way</p>
                    <div className="absolute bottom-2 right-2 w-[70px] h-[70px]">
                        {allFeatures.find(f => f.id === 'sunnah')?.icon}
                    </div>
                </CardContent>
                </Card>
            </Link>
             <Link href="/haram-things" className="w-[48%] flex-shrink-0">
                <Card className="bg-red-100/50 border-red-200/80">
                <CardContent className="p-4 relative h-32">
                    <h4 className="font-semibold">Haram Things</h4>
                    <p className="text-sm text-foreground/70">What to avoid</p>
                    <div className="absolute bottom-2 right-2 w-[70px] h-[70px]">
                        {allFeatures.find(f => f.id === 'haram-things')?.icon}
                    </div>
                </CardContent>
                </Card>
            </Link>
             <Link href="/duas" className="w-[48%] flex-shrink-0">
                <Card className="bg-emerald-100/50 border-emerald-200/80">
                <CardContent className="p-4 relative h-32">
                    <h4 className="font-semibold">Duas</h4>
                    <p className="text-sm text-foreground/70">Collection of supplications</p>
                    <div className="absolute bottom-2 right-2 w-[70px] h-[70px]">
                        {allFeatures.find(f => f.id === 'duas')?.icon}
                    </div>
                </CardContent>
                </Card>
            </Link>
          </div>
        </div>
        
        {/* Contact Us & Share Cards */}
        <div className="mt-8 max-w-md mx-auto space-y-6">
            <div>
              <h3 className="text-lg font-bold mb-4">Get in Touch</h3>
              <Link href="/contact">
                  <Card className="relative aspect-[3/2] bg-cyan-100/50 overflow-hidden group">
                      <Image src="/contact-us.png" alt="Contact Us" fill sizes="(max-width: 448px) 100vw, 448px" className="object-cover transition-transform duration-300 group-hover:scale-105" />
                      <div className="absolute inset-0 bg-black/40" />
                      <CardContent className="p-4 relative h-full flex flex-col justify-end text-white">
                          <h4 className="font-semibold text-lg">Contact Us</h4>
                          <p className="text-sm text-white/80">We'd love to hear from you</p>
                      </CardContent>
                  </Card>
              </Link>
            </div>

            <div>
              <h3 className="text-lg font-bold mb-4">Share Barakah</h3>
                              <Card
                  onClick={handleShareApp}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleShareApp(); } }}
                  role="button"
                  tabIndex={0}
                  aria-label="Share Barakah"
                  className="relative aspect-[3/2] overflow-hidden group cursor-pointer"
               >
                  <Image src="/share-barakah.png" alt="Share Barakah" fill sizes="(max-width: 448px) 100vw, 448px" className="object-cover transition-transform duration-300 group-hover:scale-105" />
              </Card>
            </div>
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
                        onChange={(e) =>
                        setManualLocation({ ...manualLocation, lat: e.target.value })
                        }
                    />
                </div>
                <div className="space-y-1">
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
    </div>
  );
}
