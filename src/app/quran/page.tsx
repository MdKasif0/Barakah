
"use client";

import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import QuranReader from '@/components/quran-reader';

export default function QuranPage() {
  return (
    <div className="bg-background min-h-screen animate-fade-in pb-24">
       <header className="container mx-auto p-4 flex items-center gap-4 sticky top-0 bg-background/80 backdrop-blur-md z-10">
        <Link href="/" passHref>
            <Button variant="ghost" size="icon">
                <ChevronLeft />
            </Button>
        </Link>
        <h1 className="text-xl font-bold text-foreground">Quran</h1>
      </header>
      <main className="container mx-auto p-4">
        <QuranReader />
      </main>
    </div>
  );
}
