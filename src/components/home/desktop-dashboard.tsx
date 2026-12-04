"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  ChevronRight,
  Clock,
  MapPin,
  Moon,
  Play,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrayerTime } from "@/lib/prayer-times";
import { usePlaylist } from "@/hooks/use-playlist";
import { cn } from "@/lib/utils";
import type { PrayerName, PrayerTimes, RecitationItem } from "@/lib/types";

/*
 * Every image box below uses the artwork's native pixel ratio
 * (e.g. aspect-[1536/1024]), so images are never stretched or cropped.
 */

type Feature = { label: string; href: string; image: string; description: string };

const FEATURES: Record<string, Feature> = {
  donate: { label: "Donate", href: "/donate", image: "/donate-logo.png", description: "Support the project" },
  moodverse: { label: "MoodVerse", href: "/moodverse", image: "/moodverses-logo.png", description: "Verses for your mood" },
  ai: { label: "AI", href: "/ai", image: "/ai-logo.png", description: "Ask about Islam" },
  tasbih: { label: "Tasbih", href: "/tasbih", image: "/tasbih-logo.png", description: "Digital dhikr counter" },
  qibla: { label: "Qibla", href: "/qibla", image: "/qibla-logo.png", description: "Find the direction" },
  meditation: { label: "Meditation", href: "/meditation", image: "/meditation-logo.jpg", description: "Calm and reflect" },
  calendar: { label: "Calendar", href: "/calendar", image: "/calendar-logo.png", description: "Hijri dates & events" },
  duas: { label: "Duas", href: "/duas", image: "/dua-logo.png", description: "Collection of supplications" },
  books: { label: "Books", href: "/books", image: "/books-logo.png", description: "Explore Islamic texts" },
  zakat: { label: "Zakat", href: "/zakat", image: "/zakat-logo.png", description: "Calculate your zakat" },
  "daily-updates": { label: "Daily Updates", href: "/daily-updates", image: "/daily-updates.png", description: "What's new today" },
  sunnah: { label: "Sunnah", href: "/sunnah", image: "/sunnah-logo.png", description: "Follow the Prophet's way" },
  history: { label: "History", href: "/history", image: "/history-logo.png", description: "Learn about Islamic history" },
  "haram-things": { label: "Haram things", href: "/haram-things", image: "/haram-things-logo.png", description: "What to avoid" },
  teaching: { label: "Teaching", href: "/teaching", image: "/teaching-logo.png", description: "Guidance and lessons" },
  recitation: { label: "Recitation", href: "/recitation", image: "/recitation-logo.png", description: "Quran & nasheeds" },
  quran: { label: "Quran", href: "/quran", image: "/quran-logo.png", description: "Read the Holy Quran" },
};

const LEARNING_IDS = ["books", "history", "teaching", "sunnah", "haram-things", "duas"];

const NAV_LINKS = [
  { href: "/home", label: "Home" },
  { href: "/prayer", label: "Prayer" },
  { href: "/quran", label: "Quran" },
  { href: "/recitation", label: "Recitation" },
  { href: "/settings", label: "Settings" },
];

const TIMELINE: { name: PrayerName; icon: LucideIcon }[] = [
  { name: "Fajr", icon: Moon },
  { name: "Sunrise", icon: Sunrise },
  { name: "Dhuhr", icon: Sun },
  { name: "Asr", icon: Sun },
  { name: "Maghrib", icon: Sunset },
  { name: "Isha", icon: Moon },
];

function toMinutes(hhmm: string | undefined) {
  if (!hhmm) return NaN;
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export type DesktopDashboardProps = {
  userName: string;
  city: string | null;
  currentDate: { islamic: string; gregorian: string } | null;
  prayerTimes: PrayerTimes | null;
  nextPrayerInfo: { name: string; countdown: string; time: string } | null;
  timeFormat: "12h" | "24h";
  quranProgress: { suraName: string; percent: number } | null;
  featureIds: string[];
  recitations: RecitationItem[] | null;
  onOpenLocation: () => void;
  onShare: () => void;
};

function SectionHeader({ title, href, linkLabel = "View all" }: { title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-5 flex items-center justify-between">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      {href && (
        <Link
          href={href}
          className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          {linkLabel}
          <ChevronRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

function DesktopHeader({ city, onOpenLocation }: { city: string | null; onOpenLocation: () => void }) {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-6 lg:gap-8 lg:px-8">
        <Link href="/home" className="flex shrink-0 items-center gap-2.5 text-lg font-bold tracking-tight">
          <Image src="/barakah-logo-192.png" alt="" width={32} height={32} className="h-8 w-8 rounded-lg" />
          Barakah
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1">
          {NAV_LINKS.map(({ href, label }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={onOpenLocation} className="gap-2">
            <MapPin className="h-4 w-4 text-red-500" />
            <span className="max-w-[7rem] truncate lg:max-w-[12rem]">{city || "Set location"}</span>
          </Button>
          <Button asChild size="sm" className="gap-2">
            <Link href="/ai" aria-label="Ask AI">
              <Sparkles className="h-4 w-4" />
              <span className="hidden lg:inline">Ask AI</span>
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

/** Greeting hero on the 3:2 mosque illustration. */
function HeroCard({ userName, currentDate }: Pick<DesktopDashboardProps, "userName" | "currentDate">) {
  return (
    <section className="relative aspect-[1536/1024] w-full overflow-hidden rounded-3xl shadow-lg">
      <Image
        src="/home-page-header-icon.png"
        alt="Illustrated mosque"
        fill
        priority
        sizes="(min-width: 1280px) 720px, 58vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/0 to-black/70" />
      <div className="absolute inset-0 flex flex-col justify-between p-8 text-white">
        <div>
          <p className="text-white/80">Assalamualaikum,</p>
          <h1 className="text-4xl font-bold tracking-tight">{userName}</h1>
        </div>
        <div>
          {currentDate ? (
            <>
              <p className="text-2xl font-semibold">{currentDate.islamic}</p>
              <p className="text-sm text-white/80">{currentDate.gregorian}</p>
            </>
          ) : (
            <>
              <Skeleton className="h-8 w-64 bg-white/20" />
              <Skeleton className="mt-2 h-4 w-48 bg-white/20" />
            </>
          )}
        </div>
      </div>
    </section>
  );
}

/** Next prayer on the namaz illustration; text sits on its plain teal left side. */
function NextPrayerCard({ nextPrayerInfo }: Pick<DesktopDashboardProps, "nextPrayerInfo">) {
  return (
    <Link
      href="/prayer"
      className="group relative block aspect-[1349/758] w-full overflow-hidden rounded-3xl shadow-lg"
    >
      <Image
        src="/namaz-timing.png"
        alt="Mosque illustration"
        fill
        sizes="(min-width: 1280px) 500px, 40vw"
        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/45 via-black/10 to-transparent" />
      <div className="absolute inset-0 flex flex-col justify-between p-6 text-white">
        <p className="text-xs font-semibold uppercase tracking-widest text-white/80">Next prayer</p>
        {nextPrayerInfo ? (
          <div>
            <p className="text-4xl font-bold">{nextPrayerInfo.name}</p>
            <p className="text-xl font-medium tabular-nums text-white/90">{nextPrayerInfo.time}</p>
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-black/30 px-3 py-1 text-xs backdrop-blur">
              <Clock className="h-3.5 w-3.5" />
              in {nextPrayerInfo.countdown}
            </span>
          </div>
        ) : (
          <div>
            <Skeleton className="h-10 w-32 bg-white/20" />
            <Skeleton className="mt-2 h-6 w-24 bg-white/20" />
          </div>
        )}
      </div>
    </Link>
  );
}

function QuranCard({ quranProgress }: Pick<DesktopDashboardProps, "quranProgress">) {
  return (
    <Link
      href="/quran"
      className="group flex flex-1 items-center gap-5 rounded-3xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
    >
      {/* 484x515 artwork, rendered at its own ratio. */}
      <Image src="/read-quran-card.png" alt="" width={484} height={515} className="h-auto w-16 shrink-0 rounded-md" />
      <div className="min-w-0 flex-1">
        {quranProgress ? (
          <>
            <p className="text-sm text-muted-foreground">Continue reading</p>
            <p className="truncate text-lg font-semibold">{quranProgress.suraName}</p>
            <div className="mt-2 flex items-center gap-3">
              <Progress value={quranProgress.percent} className="h-2" />
              <span className="text-sm font-semibold tabular-nums">{quranProgress.percent}%</span>
            </div>
          </>
        ) : (
          <>
            <p className="text-lg font-semibold">Start reading the Quran</p>
            <p className="text-sm text-muted-foreground">Begin your journey with the Holy Book.</p>
          </>
        )}
      </div>
      <ArrowRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" />
    </Link>
  );
}

function PrayerTimesStrip({
  prayerTimes,
  nextPrayerInfo,
  timeFormat,
}: Pick<DesktopDashboardProps, "prayerTimes" | "nextPrayerInfo" | "timeFormat">) {
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  return (
    <section aria-label="Today's prayer times">
      <ol className="grid grid-cols-3 gap-3 lg:grid-cols-6">
        {TIMELINE.map(({ name, icon: Icon }) => {
          const time = prayerTimes?.[name];
          const isNext = nextPrayerInfo?.name === name;
          const isPast = !isNext && toMinutes(time) <= nowMinutes;
          return (
            <li
              key={name}
              aria-current={isNext ? "time" : undefined}
              className={cn(
                "flex items-center justify-between rounded-2xl border p-4",
                isNext ? "border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/20" : "border-border bg-card",
                isPast && "opacity-55"
              )}
            >
              <div>
                <p className={cn("text-sm", isNext ? "font-semibold" : "text-muted-foreground")}>{name}</p>
                {prayerTimes ? (
                  <p className="text-lg font-semibold tabular-nums">{formatPrayerTime(time, timeFormat)}</p>
                ) : (
                  <Skeleton className="mt-1 h-6 w-16" />
                )}
              </div>
              <Icon className={cn("h-5 w-5", isNext ? "text-primary-foreground" : "text-muted-foreground")} />
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function LogoBox({ src, alt, className }: { src: string; alt: string; className?: string }) {
  // Square box with object-contain: square logos fill it, the 558x447
  // calendar is letterboxed instead of cropped or squashed.
  return (
    <span className={cn("relative block aspect-square shrink-0", className)}>
      <Image src={src} alt={alt} fill sizes="96px" className="object-contain" />
    </span>
  );
}

function RecitationGrid({ recitations }: Pick<DesktopDashboardProps, "recitations">) {
  const { playTrack, currentTrack, isPlaying } = usePlaylist();
  const router = useRouter();

  if (recitations && recitations.length === 0) return null;

  return (
    <section>
      <SectionHeader title="Featured recitations" href="/recitation" />
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        {recitations
          ? recitations.slice(0, 8).map((item) => {
              // mqdefault is a true 16:9 frame (hqdefault is 4:3 with black bars).
              const thumbnail = item.thumbnail || `https://i.ytimg.com/vi/${item.youtubeId}/mqdefault.jpg`;
              const active = currentTrack?.id === item.id && isPlaying;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    playTrack(item);
                    router.push(`/recitation/player/${item.id}`);
                  }}
                  className="group text-left"
                >
                  <span
                    className={cn(
                      "relative block aspect-video overflow-hidden rounded-2xl bg-muted shadow-md ring-2 transition",
                      active ? "ring-primary" : "ring-transparent"
                    )}
                  >
                    <Image
                      src={thumbnail}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 300px, 50vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                    <span className="absolute bottom-3 left-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-black shadow transition-transform group-hover:scale-110">
                      <Play className="ml-0.5 h-4 w-4 fill-current" />
                    </span>
                  </span>
                  <span className="mt-3 block truncate text-sm font-medium">{item.title}</span>
                  <span className="block truncate text-xs capitalize text-muted-foreground">
                    {item.tags[0] || item.category || "Recitation"}
                  </span>
                </button>
              );
            })
          : Array.from({ length: 8 }).map((_, i) => (
              <div key={i}>
                <Skeleton className="aspect-video rounded-2xl" />
                <Skeleton className="mt-3 h-4 w-3/4" />
              </div>
            ))}
      </div>
    </section>
  );
}

export default function DesktopDashboard(props: DesktopDashboardProps) {
  const {
    userName,
    city,
    currentDate,
    prayerTimes,
    nextPrayerInfo,
    timeFormat,
    quranProgress,
    featureIds,
    recitations,
    onOpenLocation,
    onShare,
  } = props;

  const features = featureIds.map((id) => FEATURES[id]).filter(Boolean);
  const learning = LEARNING_IDS.map((id) => FEATURES[id]);

  return (
    <div className="min-h-screen">
      <DesktopHeader city={city} onOpenLocation={onOpenLocation} />

      <div className="mx-auto max-w-7xl space-y-14 px-6 py-8 lg:px-8">
        {/* Today */}
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <HeroCard userName={userName} currentDate={currentDate} />
            </div>
            <div className="flex flex-col gap-6 md:max-lg:grid md:max-lg:grid-cols-2 lg:col-span-5">
              <NextPrayerCard nextPrayerInfo={nextPrayerInfo} />
              <QuranCard quranProgress={quranProgress} />
            </div>
          </div>
          <PrayerTimesStrip prayerTimes={prayerTimes} nextPrayerInfo={nextPrayerInfo} timeFormat={timeFormat} />
        </div>

        {/* Features */}
        {features.length > 0 && (
          <section>
            <SectionHeader title="Your features" href="/features" linkLabel="Customize" />
            <div className="grid grid-cols-6 gap-4 xl:grid-cols-9">
              {features.map(({ label, href, image }) => (
                <Link
                  key={href}
                  href={href}
                  className="group flex flex-col items-center gap-3 rounded-2xl border border-border bg-card p-4 text-center transition-colors hover:border-primary/40 hover:bg-accent/40"
                >
                  <LogoBox
                    src={image}
                    alt=""
                    className="w-16 overflow-hidden rounded-2xl transition-transform group-hover:scale-105"
                  />
                  <span className="text-sm font-medium leading-tight">{label}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <RecitationGrid recitations={recitations} />

        {/* Learning */}
        <section>
          <SectionHeader title="Learning access" href="/learning" />
          <div className="grid grid-cols-3 gap-4 lg:grid-cols-6">
            {learning.map(({ label, href, image, description }) => (
              <Link
                key={href}
                href={href}
                className="group flex flex-col rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
              >
                <LogoBox src={image} alt="" className="w-20 transition-transform group-hover:scale-105" />
                <span className="mt-4 text-sm font-semibold">{label}</span>
                <span className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{description}</span>
              </Link>
            ))}
          </div>
        </section>

        {/*
         * Contact (1184x896) and Share (1248x832) have different ratios. The
         * column widths are proportional to those ratios so both cards end up
         * the same height with neither image cropped.
         */}
        <section className="grid grid-cols-[1.3214fr_1.5fr] gap-6">
          <Link
            href="/contact"
            className="group relative block aspect-[1184/896] overflow-hidden rounded-3xl shadow-lg"
          >
            <Image
              src="/contact-us.png"
              alt="Contact us"
              fill
              sizes="(min-width: 1280px) 570px, 45vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0" />
            <div className="absolute bottom-0 left-0 p-6 text-white">
              <p className="text-xl font-semibold">Contact Us</p>
              <p className="text-sm text-white/80">We&apos;d love to hear from you</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={onShare}
            aria-label="Share Barakah"
            className="group relative block aspect-[1248/832] overflow-hidden rounded-3xl shadow-lg"
          >
            <Image
              src="/share-barakah.png"
              alt=""
              fill
              sizes="(min-width: 1280px) 650px, 50vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </button>
        </section>
      </div>
    </div>
  );
}
