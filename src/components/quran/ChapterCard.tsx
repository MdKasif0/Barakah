
"use client";

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Book, MapPin } from 'lucide-react';
import type { Surah } from '@/lib/types';
import { cn } from '@/lib/utils';

interface ChapterCardProps {
  surah: Surah;
}

const ChapterCard: React.FC<ChapterCardProps> = ({ surah }) => {
  return (
    <Link
      href={`/quran/${surah.number}`}
      className="block cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 rounded-xl"
    >
      <motion.div
        className="h-full"
        whileHover={{ scale: 1.03, y: -5 }}
        transition={{ type: 'spring', stiffness: 400, damping: 15 }}
      >
        <div className="h-full rounded-xl border bg-card text-card-foreground shadow-sm transition-shadow hover:shadow-lg p-4 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
               <span className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary font-bold text-sm">
                {surah.number}
              </span>
              <div>
                <h3 className="font-bold text-lg text-foreground">{surah.englishName}</h3>
                <p className="text-sm text-muted-foreground">{surah.englishNameTranslation}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xl font-arabic text-primary">{surah.name}</p>
            </div>
          </div>
          <div className="flex items-center justify-between text-xs text-muted-foreground mt-4 pt-2 border-t">
             <div className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                <span>{surah.revelationType}</span>
            </div>
            <div className="flex items-center gap-1">
                <Book className="h-3 w-3" />
                <span>{surah.numberOfAyahs} Ayahs</span>
            </div>
          </div>
        </div>
      </motion.div>
    </Link>
  );
};

export default ChapterCard;
