"use client";

import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { useSettings } from '@/hooks/use-settings';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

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
  <Link href={href} className="flex flex-col items-center gap-2 text-center">
    <div
      className={`relative flex h-20 w-20 items-center justify-center rounded-full bg-accent/50 backdrop-blur-sm overflow-hidden`}
    >
      <div className="h-full w-full flex items-center justify-center">{icon}</div>
    </div>
    <span className="text-sm font-medium text-foreground/80">{label}</span>
  </Link>
);


export default function FeaturesPage() {
    const { settings, updateSettings } = useSettings();
    const [isFeatureSelectModalOpen, setIsFeatureSelectModalOpen] = useState(false);
    const [tempSelectedFeatures, setTempSelectedFeatures] = useState<string[]>([]);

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

  return (
    <div className="bg-background min-h-screen pb-24">
      <header className="container mx-auto p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
            <Link href="/" passHref>
            <Button variant="ghost" size="icon">
                <ArrowLeft />
            </Button>
            </Link>
            <h1 className="text-xl font-bold text-foreground">All Features</h1>
        </div>
        <Button variant="ghost" size="icon" onClick={openFeatureSelection}>
            <Pencil className="h-5 w-5 text-primary" />
        </Button>
      </header>
      <main className="container mx-auto">
        <div className="grid grid-cols-4 gap-4">
            {allFeatures.map((feature) => (
                <FeatureButton
                    key={feature.id}
                    href={feature.href}
                    label={feature.label}
                    icon={feature.icon}
                />
            ))}
        </div>
      </main>
      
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
