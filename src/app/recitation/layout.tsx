
"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, Search, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { usePathname } from 'next/navigation';

export default function RecitationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const isPlayerPage = /^\/recitation\/player\/.+$/.test(pathname);

  const getActiveFilter = () => {
    if (pathname === '/recitation/quran') return 'Quran';
    if (pathname === '/recitation/nasheed') return 'Nasheed';
    return 'All';
  }
  
  const [activeFilter, setActiveFilter] = useState(getActiveFilter());
  
  useEffect(() => {
    setActiveFilter(getActiveFilter());
  }, [pathname]);

  const FILTERS = ['All', 'Quran', 'Nasheed'];
  const filterLinks: Record<string, string> = {
      All: '/recitation',
      Quran: '/recitation/quran',
      Nasheed: '/recitation/nasheed'
  }

  // If it's the player page, render children without the layout chrome
  if (isPlayerPage) {
    return <>{children}</>;
  }

  return (
    <div className="relative min-h-screen bg-background pb-24 animate-fade-in text-foreground overflow-x-hidden">
      {/* Decorative background blurs */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-primary/10 rounded-full filter blur-3xl opacity-50 animate-fade-in"></div>
      <div className="absolute top-[-5rem] right-[-5rem] w-80 h-80 bg-accent/10 rounded-full filter blur-3xl opacity-40 animate-fade-in"></div>

      <div className="relative z-10">
        <header className="container mx-auto p-4 pt-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/home">
                <Button variant="ghost" size="icon" className="h-11 w-11 rounded-full bg-foreground/5 hover:bg-foreground/10">
                  <Home className="h-6 w-6" />
                </Button>
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/recitation/search">
                <Button variant="ghost" size="icon" className="h-11 w-11 rounded-full bg-foreground/5 hover:bg-foreground/10">
                <Search className="h-6 w-6" />
                </Button>
            </Link>
            <Link href="/recitation/favorites">
                <Button variant="ghost" size="icon" className="h-11 w-11 rounded-full bg-foreground/5 hover:bg-foreground/10">
                <Heart className="h-6 w-6" />
                </Button>
            </Link>
          </div>
        </header>

        <div className="px-4 mt-6">
           <div className="flex gap-2 overflow-x-auto" style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}>
              {FILTERS.map((filter) => (
                  <Link href={filterLinks[filter]} key={filter}>
                    <Button
                        variant={activeFilter === filter ? 'default' : 'secondary'}
                        className={cn(
                            "rounded-full h-10 text-base font-semibold px-6",
                            activeFilter === filter 
                                ? "bg-primary text-primary-foreground hover:bg-primary/90"
                                : "bg-muted text-muted-foreground hover:bg-muted/80"
                        )}
                    >
                        {filter}
                    </Button>
                  </Link>
              ))}
           </div>
        </div>
        
        <main className="container mx-auto mt-8">
          {children}
        </main>
      </div>
    </div>
  );
}
