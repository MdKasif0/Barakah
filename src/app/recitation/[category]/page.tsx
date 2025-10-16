
"use client";

import { useState, useEffect, useMemo } from 'react';
import { useParams, notFound } from 'next/navigation';
import { loadRecitationData } from '@/lib/recitation-loader';
import { RecitationCard } from '@/components/recitation/recitation-card';
import type { RecitationItem } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function RecitationCategoryPage() {
  const params = useParams();
  const category = params.category as string;
  const [items, setItems] = useState<RecitationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      try {
        const data = await loadRecitationData();
        const categoryKey = Object.keys(data).find(k => k.toLowerCase() === category.toLowerCase());
        
        if (!categoryKey || !data[categoryKey]) {
          notFound();
          return;
        }
        setItems(data[categoryKey]);
      } catch (error) {
        console.error(`Failed to load data for category ${category}:`, error);
        notFound();
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, [category]);

  const title = useMemo(() => {
    if (!category) return "Recitations";
    return category.charAt(0).toUpperCase() + category.slice(1);
  }, [category]);

  if (isLoading) {
    return (
      <div className="p-4">
        <Skeleton className="h-8 w-48 mb-6" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {[...Array(10)].map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <h1 className="text-3xl font-bold text-foreground mb-6">{title}</h1>
      {items.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {items.map(item => (
            <RecitationCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 text-muted-foreground">
          <p className="text-lg">No items found in this category.</p>
        </div>
      )}
    </div>
  );
}
