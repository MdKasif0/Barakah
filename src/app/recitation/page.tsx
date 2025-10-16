
"use client"

import { useEffect, useState } from 'react';
import { RecitationCard } from '@/components/recitation/recitation-card';
import { loadRecitationData } from '@/lib/recitation-loader';
import type { RecitationData } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function RecitationPage() {
  const [data, setData] = useState<RecitationData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const recitationData = await loadRecitationData();
        setData(recitationData);
      } catch (error) {
        console.error("Failed to load recitation data:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  const renderSection = (category: string, title: string) => {
    if (!data || !data[category] || data[category].length === 0) {
      return null;
    }

    const items = data[category].slice(0, 5); // Show first 5 items as a preview

    return (
      <section>
        <div className="flex items-center justify-between mb-4 px-4 md:px-0">
          <h2 className="text-2xl font-bold text-foreground">{title}</h2>
          <Link href={`/recitation/${category}`} passHref>
             <Button variant="link" className="text-sm font-semibold text-primary">See all</Button>
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 px-4 md:px-0">
          {items.map(item => (
            <RecitationCard key={item.id} item={item} />
          ))}
        </div>
      </section>
    );
  };
  
  if (isLoading) {
    return (
        <div className="p-4 space-y-10">
            <section>
                <Skeleton className="h-8 w-64 mb-4" />
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                    {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-64 rounded-xl" />)}
                </div>
            </section>
             <section>
                <Skeleton className="h-8 w-64 mb-4" />
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                    {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-64 rounded-xl" />)}
                </div>
            </section>
        </div>
    );
  }

  return (
    <div className="space-y-10">
      {renderSection('quran', 'Featured Quran Recitations')}
      {renderSection('nasheed', 'Featured Nasheeds')}
    </div>
  );
}
