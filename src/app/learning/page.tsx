
"use client";

import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const allFeatures = [
    {
        id: "books",
        href: "/books",
        label: "Books",
        description: "Explore Islamic texts",
        icon: <Image src="/books-logo.png" alt="Books" fill sizes="80px" className="object-cover" />,
        color: "bg-blue-100/50 border-blue-200/80",
    },
    {
        id: "history",
        href: "/history",
        label: "History",
        description: "Learn about Islamic history",
        icon: <Image src="/history-logo.png" alt="History" fill sizes="80px" className="object-cover" />,
        color: "bg-orange-100/50 border-orange-200/80",
    },
    {
        id: "teaching",
        href: "/teaching",
        label: "Teaching",
        description: "Guidance and lessons",
        icon: <Image src="/teaching-logo.png" alt="Teaching" fill sizes="80px" className="object-cover" />,
        color: "bg-green-100/50 border-green-200/80",
    },
    {
        id: "sunnah",
        href: "/sunnah",
        label: "Sunnah",
        description: "Follow the Prophet's way",
        icon: <Image src="/sunnah-logo.png" alt="Sunnah" fill sizes="80px" className="object-cover" />,
        color: "bg-purple-100/50 border-purple-200/80",
    },
    {
        id: "haram-things",
        href: "/haram-things",
        label: "Haram Things",
        description: "What to avoid",
        icon: <Image src="/haram-things-logo.png" alt="Haram things" fill sizes="80px" className="object-cover" />,
        color: "bg-red-100/50 border-red-200/80",
    },
    {
        id: "duas",
        href: "/duas",
        label: "Duas",
        description: "Collection of supplications",
        icon: <Image src="/dua-logo.png" alt="Duas" fill sizes="80px" className="object-cover" />,
        color: "bg-emerald-100/50 border-emerald-200/80",
    },
];

export default function LearningPage() {
  return (
    <div className="bg-background min-h-screen pb-24 animate-fade-in">
       <header className="container mx-auto p-4 flex items-center gap-4">
        <Link href="/home" passHref>
            <Button variant="ghost" size="icon">
                <ChevronLeft />
            </Button>
        </Link>
        <h1 className="text-xl font-bold text-foreground">Learning Access</h1>
      </header>
      <main className="container mx-auto p-4">
        <div className="grid grid-cols-2 gap-4">
          {allFeatures.map((feature) => (
             <Link key={feature.id} href={feature.href}>
                <Card className={feature.color}>
                    <CardContent className="p-4 relative h-40">
                        <h4 className="font-semibold">{feature.label}</h4>
                        <p className="text-sm text-foreground/70">{feature.description}</p>
                        <div className="absolute bottom-2 right-2 w-20 h-20">
                            {feature.icon}
                        </div>
                    </CardContent>
                </Card>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}

    