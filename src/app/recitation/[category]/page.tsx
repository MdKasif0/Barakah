
"use client";

import { useState, useMemo, useEffect, Suspense } from 'react';
import { notFound } from 'next/navigation';
import { loadRecitationData } from '@/lib/recitation-loader';
import { RecitationListItem } from '@/components/recitation/recitation-list-item';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import type { RecitationData, RecitationItem } from '@/lib/types';
import Fuse from 'fuse.js';

function RecitationCategoryPageContent({ params }: { params: { category: string } }) {
  const { category } = params;
  const [allData, setAllData] = useState<RecitationData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function fetchData() {
      const data = await loadRecitationData();
      setAllData(data);
    }
    fetchData();
  }, []);

  const items = useMemo(() => {
    if (!allData) return [];
    // The layout redirects to 'quran', so we handle 'all' as a special case to show quran data.
    if (category === 'all') {
      return allData['quran'] || [];
    }
    return allData[category] || [];
  }, [allData, category]);

  const fuse = useMemo(() => {
    if (items.length === 0) return null;
    return new Fuse(items, {
      keys: ['title', 'description', 'tags'],
      threshold: 0.3,
    });
  }, [items]);

  const filteredItems = useMemo(() => {
    if (!searchQuery) return items;
    if (!fuse) return [];
    return fuse.search(searchQuery).map(result => result.item);
  }, [searchQuery, items, fuse]);


  if (!allData) {
    return (
      <div className="p-4 md:p-6">
        <div className="space-y-4">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="flex items-center gap-4 p-2">
              <div className="h-16 w-16 rounded-lg bg-muted animate-pulse" />
              <div className="flex-1 space-y-2">
                <div className="h-5 w-3/4 rounded bg-muted animate-pulse" />
                <div className="h-4 w-1/2 rounded bg-muted animate-pulse" />
              </div>
              <div className="h-5 w-1/4 rounded bg-muted animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }
  
  const categoryKey = category === 'all' ? 'quran' : category;

  if (allData && !allData[categoryKey]) {
    notFound();
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          placeholder="Search by creater name or content name..."
          className="pl-10 h-12 text-base rounded-full bg-card border-border/50"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        {filteredItems.map((item) => (
          <RecitationListItem key={item.id} item={item} />
        ))}
      </div>
      {filteredItems.length === 0 && (
        <p className="text-muted-foreground text-center col-span-full py-16">
          No items found for "{searchQuery}".
        </p>
      )}
    </div>
  );
}

export default function RecitationCategoryPage({ params }: { params: { category: string } }) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <RecitationCategoryPageContent params={params} />
    </Suspense>
  )
}
