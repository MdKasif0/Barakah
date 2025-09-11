import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

const FeatureButton = ({
  icon,
  label,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  href: string;
}) => (
  <Link href={href} className="flex flex-col items-center gap-2 text-center">
    <div
      className={`relative flex h-20 w-20 items-center justify-center rounded-full bg-accent/50 backdrop-blur-sm overflow-hidden`}
    >
      <div className="h-full w-full flex items-center justify-center">{icon}</div>
    </div>
    <span className="text-sm font-medium text-foreground/80">{label}</span>
  </Link>
);

const features = [
    {
    href: "#",
    label: "Zakat",
    icon: <Image src="/zakat-logo.png" alt="Zakat" layout="fill" objectFit="cover" />,
    },
    {
    href: "#",
    label: "AI",
    icon: <Image src="/ai-logo.png" alt="AI" layout="fill" objectFit="cover" />,
    },
    {
    href: "#",
    label: "Daily Updates",
    icon: <Image src="/daily-updates-logo.png" alt="Daily Updates" layout="fill" objectFit="cover" />,
    },
    {
    href: "#",
    label: "Meditation",
    icon: <Image src="/meditation-logo.png" alt="Meditation" layout="fill" objectFit="cover" />,
    },
    {
    href: "/ramadan",
    label: "Calendar",
    icon: <Image src="/calendar-logo.png" alt="Calendar" layout="fill" objectFit="cover" />,
    },
    {
    href: "#",
    label: "Sunnat",
    icon: <Image src="/sunnat-logo.png" alt="Sunnat" layout="fill" objectFit="cover" />,
    },
    {
    href: "#",
    label: "History",
    icon: <Image src="/history-logo.png" alt="History" layout="fill" objectFit="cover" />,
    },
    {
    href: "#",
    label: "Haram things",
    icon: <Image src="/haram-things-logo.png" alt="Haram things" layout="fill" objectFit="cover" />,
    },
    {
    href: "#",
    label: "Teaching",
    icon: <Image src="/teaching-logo.png" alt="Teaching" layout="fill" objectFit="cover" />,
    },
    {
    href: "#",
    label: "Recitation",
    icon: <Image src="/recitation-logo.png" alt="Recitation" layout="fill" objectFit="cover" />,
    },
    {
    href: "/quran",
    label: "Quran",
    icon: <Image src="/quran-logo.png" alt="Quran" layout="fill" objectFit="cover" />,
    },
    {
        href: "#",
        label: "Donate",
        icon: <Image src="/donate-logo.png" alt="Donate" layout="fill" objectFit="cover" />,
    },
    {
        href: "/qibla",
        label: "Qibla",
        icon: <Image src="/qibla-logo.png" alt="Qibla" layout="fill" objectFit="cover" />,
    },
    {
        href: "#",
        label: "Duas",
        icon: <Image src="/dua-logo.png" alt="Duas" layout="fill" objectFit="cover" />,
    },
    {
        href: "#",
        label: "Tasbih",
        icon: <Image src="/tasbih-logo.png" alt="Tasbih" layout="fill" objectFit="cover" />,
    },
    {
        href: "#",
        label: "Books",
        icon: <Image src="/books-logo.png" alt="Books" layout="fill" objectFit="cover" />,
    },
    {
        href: "#",
        label: "Hijri",
        icon: <Image src="/hijri-logo.png" alt="Hijri" layout="fill" objectFit="cover" />,
    },
];

export default function FeaturesPage() {
  return (
    <div className="bg-background min-h-screen pb-24">
      <header className="container mx-auto p-4 flex items-center gap-4">
        <Link href="/" passHref>
          <Button variant="ghost" size="icon">
            <ArrowLeft />
          </Button>
        </Link>
        <h1 className="text-xl font-bold text-foreground">All Features</h1>
      </header>
      <main className="container mx-auto">
        <div className="grid grid-cols-4 gap-4">
            {features.map((feature, index) => (
                <FeatureButton
                    key={index}
                    href={feature.href}
                    label={feature.label}
                    icon={feature.icon}
                />
            ))}
        </div>
      </main>
    </div>
  );
}