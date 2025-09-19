
"use client";

import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { ChevronRight } from 'lucide-react';

interface DuaCategoryCardProps {
    category: string;
    icon: React.ReactNode;
    duaCount: number;
    isFavoriteCard?: boolean;
    colorClass?: string;
}

export default function DuaCategoryCard({ category, icon, duaCount, isFavoriteCard = false, colorClass }: DuaCategoryCardProps) {
    const categorySlug = category.toLowerCase().replace(/\s+/g, '-');
    return (
        <Link href={`/duas/${categorySlug}`} className="focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 rounded-lg block">
            <Card className={cn(
                "h-full hover:shadow-lg transition-all duration-300 group hover:border-primary/50",
                isFavoriteCard 
                    ? "bg-gradient-to-br from-yellow-100 to-amber-200 dark:from-yellow-800/20 dark:to-amber-900/20 border-amber-300/50"
                    : colorClass
            )}>
                <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className={cn(
                            "flex items-center justify-center h-12 w-12 rounded-full",
                            isFavoriteCard ? "bg-amber-400/80 text-white" : "bg-primary/10 text-primary"
                        )}>
                            {icon}
                        </div>
                        <div>
                            <p className="font-bold text-lg capitalize">{category}</p>
                            <p className="text-sm text-muted-foreground">{duaCount} duas</p>
                        </div>
                    </div>
                    <ChevronRight className="h-6 w-6 text-muted-foreground group-hover:translate-x-1 transition-transform"/>
                </CardContent>
            </Card>
        </Link>
    );
}
