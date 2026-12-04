
"use client";

import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, Pencil, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState, useMemo } from 'react';
import { useSettings } from '@/hooks/use-settings';
import { cn } from '@/lib/utils';


const allFeatures = [
    {
        id: "donate",
        href: "/donate",
        label: "Donate",
        icon: <Image src="/donate-logo.png" alt="Donate" fill sizes="80px" className="object-cover" />,
    },
    {
        id: "ai",
        href: "/ai",
        label: "AI",
        icon: <Image src="/ai-logo.png" alt="AI" fill sizes="80px" className="object-cover" />,
    },
    {
        id: "tasbih",
        href: "/tasbih",
        label: "Tasbih",
        icon: <Image src="/tasbih-logo.png" alt="Tasbih" fill sizes="80px" className="object-cover" />,
    },
    {
        id: "qibla",
        href: "/qibla",
        label: "Qibla",
        icon: <Image src="/qibla-logo.png" alt="Qibla" fill sizes="80px" className="object-cover" />,
    },
    {
        id: "meditation",
        href: "/meditation",
        label: "Meditation",
        icon: <Image src="/meditation-logo.jpg" alt="Meditation" fill sizes="80px" className="object-cover" />,
    },
    {
        id: "moodverse",
        href: "/moodverse",
        label: "MoodVerse",
        icon: <Image src="/moodverses-logo.png" alt="MoodVerse" fill sizes="80px" className="object-cover" />,
    },
    {
        id: "calendar",
        href: "/calendar",
        label: "Calendar",
        icon: <Image src="/calendar-logo.png" alt="Calendar" fill sizes="80px" className="object-cover" />,
    },
    {
        id: "duas",
        href: "/duas",
        label: "Duas",
        icon: <Image src="/dua-logo.png" alt="Duas" fill sizes="80px" className="object-cover" />,
    },
    {
        id: "books",
        href: "/books",
        label: "Books",
        icon: <Image src="/books-logo.png" alt="Books" fill sizes="80px" className="object-cover" />,
    },
    {
        id: "zakat",
        href: "/zakat",
        label: "Zakat",
        icon: <Image src="/zakat-logo.png" alt="Zakat" fill sizes="80px" className="object-cover" />,
    },
    {
        id: "daily-updates",
        href: "/daily-updates",
        label: "Daily Updates",
        icon: <Image src="/daily-updates.png" alt="Daily Updates" fill sizes="80px" className="object-cover" />,
    },
    {
        id: "sunnah",
        href: "/sunnah",
        label: "Sunnah",
        icon: <Image src="/sunnah-logo.png" alt="Sunnah" fill sizes="80px" className="object-cover" />,
    },
    {
        id: "history",
        href: "/history",
        label: "History",
        icon: <Image src="/history-logo.png" alt="History" fill sizes="80px" className="object-cover" />,
    },
    {
        id: "haram-things",
        href: "/haram-things",
        label: "Haram things",
        icon: <Image src="/haram-things-logo.png" alt="Haram things" fill sizes="80px" className="object-cover" />,
    },
    {
        id: "teaching",
        href: "/teaching",
        label: "Teaching",
        icon: <Image src="/teaching-logo.png" alt="Teaching" fill sizes="80px" className="object-cover" />,
    },
    {
        id: "recitation",
        href: "/recitation",
        label: "Recitation",
        icon: <Image src="/recitation-logo.png" alt="Recitation" fill sizes="80px" className="object-cover" />,
    },
    {
        id: "quran",
        href: "/quran",
        label: "Quran",
        icon: <Image src="/quran-logo.png" alt="Quran" fill sizes="80px" className="object-cover" />,
    },
];

const FeatureButton = ({
  icon,
  label,
  href,
  onClick,
  isEditMode,
  isSelected,
}: {
  icon: React.ReactNode;
  label: string;
  href: string;
  onClick: () => void;
  isEditMode: boolean;
  isSelected: boolean;
}) => {
  const content = (
     <div
      onClick={isEditMode ? onClick : undefined}
      className={cn(
        "flex flex-col items-center gap-2 text-center transition-all duration-300",
        isEditMode && "cursor-pointer",
        isEditMode && !isSelected && "opacity-50 hover:opacity-100"
      )}
    >
        <div
        className="relative flex h-20 w-20 items-center justify-center rounded-full bg-accent/50 backdrop-blur-sm overflow-hidden"
        >
            {isEditMode && (
                <div className={cn(
                    "absolute top-1 right-1 z-10 h-5 w-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center transition-all duration-300 transform",
                    isSelected ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
                )}>
                    <CheckCircle2 className="h-4 w-4" />
                </div>
            )}
            <div className="h-full w-full flex items-center justify-center">{icon}</div>
        </div>
        <span className="text-sm font-medium text-foreground/80">{label}</span>
    </div>
  );

  return isEditMode ? content : <Link href={href}>{content}</Link>;
};


export default function FeaturesPage() {
    const { settings, updateSettings } = useSettings();
    const [isEditMode, setIsEditMode] = useState(false);
    const [tempSelectedFeatures, setTempSelectedFeatures] = useState<string[]>(settings.selectedFeatures);

    const sortedFeatures = useMemo(() => {
        if (!isEditMode) return allFeatures;
        
        const selected = tempSelectedFeatures.map(id => allFeatures.find(f => f.id === id)).filter((f): f is (typeof allFeatures)[0] => !!f);
        const unselected = allFeatures.filter(f => !tempSelectedFeatures.includes(f.id));
        return [...selected, ...unselected];
    }, [isEditMode, tempSelectedFeatures]);


    const handleSave = () => {
        updateSettings({ selectedFeatures: tempSelectedFeatures });
        setIsEditMode(false);
    };
    
    const handleCancel = () => {
        setTempSelectedFeatures(settings.selectedFeatures);
        setIsEditMode(false);
    };

    const toggleFeature = (featureId: string) => {
        setTempSelectedFeatures(prev => 
            prev.includes(featureId) 
            ? prev.filter(id => id !== featureId)
            : [...prev, featureId]
        );
    };

    const enterEditMode = () => {
        setTempSelectedFeatures(settings.selectedFeatures);
        setIsEditMode(true);
    };

  return (
    <div className="bg-background min-h-screen pb-24 animate-fade-in">
       <header className="container mx-auto p-4 flex items-center justify-between">
        {isEditMode ? (
          <>
            <Button variant="ghost" onClick={handleCancel}>Cancel</Button>
            <Button onClick={handleSave}>Save</Button>
          </>
        ) : (
          <>
            <div className="flex items-center gap-4">
              <Link href="/" passHref>
                <Button variant="ghost" size="icon">
                  <ChevronLeft />
                </Button>
              </Link>
              <h1 className="text-xl font-bold text-foreground">All Features</h1>
            </div>
            <Button variant="ghost" size="icon" onClick={enterEditMode}>
              <Pencil className="h-5 w-5 text-primary" />
            </Button>
          </>
        )}
      </header>
      <main className="container mx-auto">
        <div className="grid grid-cols-4 gap-4">
            {sortedFeatures.map((feature) => (
                <FeatureButton
                    key={feature.id}
                    href={feature.href}
                    label={feature.label}
                    icon={feature.icon}
                    isEditMode={isEditMode}
                    isSelected={tempSelectedFeatures.includes(feature.id)}
                    onClick={() => toggleFeature(feature.id)}
                />
            ))}
        </div>
      </main>
    </div>
  );
}
