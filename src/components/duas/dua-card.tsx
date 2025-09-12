
"use client";

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Heart } from 'lucide-react';
import type { Dua } from '@/lib/types';
import { cn } from '@/lib/utils';
import Highlighter from "react-highlight-words";

interface DuaCardProps {
  dua: Dua;
  onSelect: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  highlightWords?: string[];
}

export function DuaCard({ dua, onSelect, isFavorite, onToggleFavorite, highlightWords = [] }: DuaCardProps) {
  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleFavorite();
  };

  return (
    <Card 
      className="flex flex-col h-full hover:shadow-lg transition-shadow duration-300 cursor-pointer group"
      onClick={onSelect}
    >
      <CardHeader className="flex-row items-start justify-between pb-2">
        <CardTitle className="text-lg font-semibold leading-snug tracking-tight">
           <Highlighter
              highlightClassName="bg-primary/20 text-primary-foreground rounded"
              searchWords={highlightWords}
              autoEscape={true}
              textToHighlight={dua.title}
            />
        </CardTitle>
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full h-9 w-9 shrink-0"
          onClick={handleFavoriteClick}
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Heart className={cn(
            "h-5 w-5 text-muted-foreground transition-all duration-200 group-hover:text-red-500",
            isFavorite && "fill-red-500 text-red-500"
          )} />
        </Button>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-between pt-2">
        <p className="text-sm text-muted-foreground line-clamp-3">
           <Highlighter
              highlightClassName="bg-yellow-200 dark:bg-yellow-700 rounded"
              searchWords={highlightWords}
              autoEscape={true}
              textToHighlight={dua.translation}
            />
        </p>
        <div className="text-right mt-4">
            <p className="font-arabic text-xl text-primary truncate">
                {dua.arabic}
            </p>
        </div>
      </CardContent>
    </Card>
  );
}

    