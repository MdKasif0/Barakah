"use client";

import { useState, useMemo } from 'react';
import quranData from '@/lib/quran-data.json';
import type { Surah } from '@/lib/types';
import { Input } from './ui/input';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ScrollArea } from './ui/scroll-area';
import { Button } from './ui/button';
import { Search, X } from 'lucide-react';

export default function QuranReader() {
  const [search, setSearch] = useState('');
  const surahs: Surah[] = quranData;

  const filteredSurahs = useMemo(() => {
    const searchTerm = search.toLowerCase().trim();
    if (!searchTerm) return surahs;
    return surahs.filter(surah => 
      surah.englishName.toLowerCase().includes(searchTerm) ||
      surah.name.includes(searchTerm) ||
      surah.englishNameTranslation.toLowerCase().includes(searchTerm) ||
      String(surah.number).includes(searchTerm)
    );
  }, [search, surahs]);

  return (
    <div className="space-y-4">
      <div className="relative max-w-md mx-auto">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input 
          placeholder="Search by Surah name, number, or translation..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
        {search && (
          <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7" onClick={() => setSearch('')}>
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
      <Accordion type="single" collapsible className="w-full max-w-3xl mx-auto bg-card rounded-lg shadow">
        {filteredSurahs.map((surah) => (
          <AccordionItem key={surah.number} value={`item-${surah.number}`} className="border-b last:border-b-0">
            <AccordionTrigger className="font-headline hover:no-underline p-4">
              <div className="flex items-center justify-between w-full">
                <div className='flex items-center gap-4'>
                    <span className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary font-bold">{surah.number}</span>
                    <div>
                        <p className="font-bold text-lg">{surah.englishName}</p>
                        <p className="text-sm text-muted-foreground">{surah.englishNameTranslation}</p>
                    </div>
                </div>
                <div className='text-right'>
                    <p className="text-2xl font-arabic text-primary">{surah.name}</p>
                    <p className="text-sm text-muted-foreground">{surah.numberOfAyahs} Ayahs</p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="border-t">
              <ScrollArea className="h-96">
                <div className="p-6 space-y-8 text-right" dir="rtl">
                    <div className='pb-4 border-b-2 border-primary/20'>
                         <p className="text-3xl font-arabic text-center">{surah.name}</p>
                         {surah.number > 1 && <p className="text-2xl font-arabic text-center mt-4">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>}
                    </div>
                  {surah.ayahs.map((ayah) => (
                    <div key={ayah.number} className="flex flex-row-reverse items-start gap-4">
                        <span className="flex items-center justify-center w-8 h-8 font-bold text-primary">{ayah.numberInSurah}</span>
                        <p className="flex-1 text-3xl font-arabic leading-loose text-foreground">
                            {ayah.text}
                        </p>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </AccordionContent>
          </AccordionItem>
        ))}
         {filteredSurahs.length === 0 && (
            <div className="p-6 text-center text-muted-foreground">
                No Surahs found for "{search}".
            </div>
        )}
      </Accordion>
    </div>
  );
}
