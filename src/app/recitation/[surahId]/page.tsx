
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import quranData from '@/lib/quran-data.json';
import type { Surah } from '@/lib/types';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';
import RecitationPlayer from '@/components/recitation-player';

const surahs: Surah[] = quranData;

export default function RecitationSurahPage({ params }: { params: { surahId: string } }) {
  const surahId = parseInt(params.surahId, 10);
  const surah = surahs.find(s => s.number === surahId);

  if (!surah) {
    notFound();
  }

  return (
    <div className="bg-background min-h-screen pb-24 animate-fade-in">
       <header className="container mx-auto p-4 flex items-center justify-between sticky top-0 bg-background/80 backdrop-blur-md z-20">
        <div className="flex items-center gap-4">
            <Link href="/recitation" passHref>
                <Button variant="ghost" size="icon" aria-label="Back to recitations list">
                    <ChevronLeft />
                </Button>
            </Link>
            <div>
                <h1 className="text-xl font-bold text-foreground">{surah.englishName}</h1>
                <p className="text-sm text-muted-foreground">{surah.englishNameTranslation}</p>
            </div>
        </div>
        <div className="text-right">
             <p className="text-2xl font-arabic text-primary">{surah.name}</p>
        </div>
      </header>

      <main className="container mx-auto p-4 max-w-3xl">
        <Suspense fallback={<div className="text-center text-muted-foreground pt-10">Loading Player...</div>}>
            <RecitationPlayer surah={surah} />
        </Suspense>
      </main>
    </div>
  );
}

export async function generateStaticParams() {
  return surahs.map(surah => ({
    surahId: String(surah.number),
  }));
}
