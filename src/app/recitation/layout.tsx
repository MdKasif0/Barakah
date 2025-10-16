
"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, Search, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useTheme } from 'next-themes';
import { usePathname } from 'next/navigation';

export default function RecitationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { theme, setTheme } = useTheme();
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

  useEffect(() => {
    // For this design, we want to enforce a dark theme feel
    const originalTheme = theme;
    if (theme !== 'dark') {
      setTheme('dark');
    }
    
    // Revert to original theme when unmounting if it wasn't dark already
    return () => {
      if (originalTheme && originalTheme !== 'dark') {
        setTheme(originalTheme);
      }
    }
  }, [theme, setTheme]);
  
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
    <div className="relative min-h-screen bg-background pb-24 animate-fade-in text-white overflow-x-hidden">
      {/* Decorative background blurs */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-primary/30 rounded-full filter blur-3xl opacity-50 animate-fade-in"></div>
      <div className="absolute top-[-5rem] right-[-5rem] w-80 h-80 bg-accent/30 rounded-full filter blur-3xl opacity-40 animate-fade-in"></div>

      <div className="relative z-10">
        <header className="container mx-auto p-4 pt-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/home">
                <Button variant="ghost" size="icon" className="h-11 w-11 rounded-full bg-white/10 hover:bg-white/20">
                  <Home className="h-6 w-6" />
                </Button>
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/recitation/search">
                <Button variant="ghost" size="icon" className="h-11 w-11 rounded-full bg-white/10 hover:bg-white/20">
                <Search className="h-6 w-6" />
                </Button>
            </Link>
            <Link href="/recitation/favorites">
                <Button variant="ghost" size="icon" className="h-11 w-11 rounded-full bg-white/10 hover:bg-white/20">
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
                                ? "bg-lime-300 text-black hover:bg-lime-400"
                                : "bg-white/10 text-white/80 hover:bg-white/20"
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
