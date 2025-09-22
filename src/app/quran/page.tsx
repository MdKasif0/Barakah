"use client";

import Link from 'next/link';
import { ChevronLeft, Headphones, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import QuranReader from '@/components/quran-reader';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function QuranPage() {
  return (
    <div className="bg-background min-h-screen animate-fade-in pb-24">
       <header className="container mx-auto p-4 flex items-center gap-4 sticky top-0 bg-background/80 backdrop-blur-md z-10">
        <h1 className="text-2xl font-bold text-foreground">Quran</h1>
        <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search surah..."
              className="pl-9 h-10 rounded-full bg-muted/50"
            />
        </div>
        <Button variant="ghost" size="icon">
          <Headphones className="h-6 w-6 text-foreground" />
        </Button>
      </header>
      <main className="container mx-auto p-4">
         <Tabs defaultValue="sura" className="w-full mb-6">
            <TabsList className="grid w-full max-w-xs grid-cols-2">
                <TabsTrigger value="sura">Sura</TabsTrigger>
                <TabsTrigger value="juz" disabled>Juz</TabsTrigger>
            </TabsList>
        </Tabs>
        <h2 className="text-xl font-bold text-foreground mb-4">Sura list</h2>
        <QuranReader />
      </main>
    </div>
  );
}
