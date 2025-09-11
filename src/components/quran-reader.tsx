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

export default function QuranReader() {
  const [search, setSearch] = useState('');
  const surahs: Surah[] = quranData;

  const filteredSurahs = useMemo(() => {
    if (!search) return surahs;
    return surahs.filter(surah => 
      surah.englishName.toLowerCase().includes(search.toLowerCase()) ||
      surah.name.includes(search) ||
      surah.englishNameTranslation.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, surahs]);

  return (
    <div className="space-y-4">
      <Input 
        placeholder="Search Surahs..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="max-w-md mx-auto"
      />
      <Accordion type="single" collapsible className="w-full max-w-3xl mx-auto">
        {filteredSurahs.map((surah) => (
          <AccordionItem key={surah.number} value={`item-${surah.number}`}>
            <AccordionTrigger className="font-headline hover:no-underline">
              <div className="flex items-center justify-between w-full pr-4">
                <div className='flex items-center gap-4'>
                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/20 text-primary-foreground font-bold">{surah.number}</span>
                    <div>
                        <p>{surah.englishName}</p>
                        <p className="text-sm text-muted-foreground">{surah.englishNameTranslation}</p>
                    </div>
                </div>
                <div className='text-right'>
                    <p className="text-lg font-arabic">{surah.name}</p>
                    <p className="text-sm text-muted-foreground">{surah.numberOfAyahs} Ayahs</p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <ScrollArea className="h-96 p-4 border rounded-md">
                <div className="space-y-6 text-right" dir="rtl">
                  {surah.ayahs.map((ayah, index) => (
                    <p key={index} className="text-2xl font-arabic leading-loose">
                      {ayah.text}
                      <span className="inline-block mx-2 text-sm text-primary font-sans">
                        ({ayah.number})
                      </span>
                    </p>
                  ))}
                </div>
              </ScrollArea>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
