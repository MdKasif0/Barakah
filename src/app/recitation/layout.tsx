
"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { useTheme } from 'next-themes';

const FILTERS = ['All', 'New Release', 'Trending', 'Top'];

export default function RecitationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [userName, setUserName] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    // This effect runs only on the client.
    setUserName(localStorage.getItem('userName') || 'User');
    // For this design, we want to enforce a dark theme feel
    // while still using the theme variables. We can do this
    // by setting the theme programmatically for this layout.
    const originalTheme = theme;
    setTheme('dark');
    
    // Revert to original theme when unmounting
    return () => {
      setTheme(originalTheme || 'system');
    }
  }, [theme, setTheme]);

  return (
    <div className="relative min-h-screen bg-background pb-24 animate-fade-in text-white overflow-x-hidden">
      {/* Decorative background blurs */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-primary/30 rounded-full filter blur-3xl opacity-50 animate-fade-in"></div>
      <div className="absolute top-[-5rem] right-[-5rem] w-80 h-80 bg-accent/30 rounded-full filter blur-3xl opacity-40 animate-fade-in"></div>

      <div className="relative z-10">
        <header className="container mx-auto p-4 pt-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12 border-2 border-white/50">
               <AvatarImage src="https://picsum.photos/seed/user/100/100" data-ai-hint="profile woman" />
               <AvatarFallback>{userName ? userName.charAt(0).toUpperCase() : 'U'}</AvatarFallback>
            </Avatar>
            <h1 className="text-2xl font-bold text-white">Hi, {userName || 'Samantha'}</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-11 w-11 rounded-full bg-white/10 hover:bg-white/20">
              <Search className="h-6 w-6" />
            </Button>
            <Button variant="ghost" size="icon" className="h-11 w-11 rounded-full bg-white/10 hover:bg-white/20">
              <Heart className="h-6 w-6" />
            </Button>
          </div>
        </header>

        <div className="px-4 mt-6">
           <div className="flex gap-2 overflow-x-auto" style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}>
              {FILTERS.map((filter) => (
                  <Button
                      key={filter}
                      variant={activeFilter === filter ? 'default' : 'secondary'}
                      className={cn(
                          "rounded-full h-10 text-base font-semibold px-6",
                          activeFilter === filter 
                              ? "bg-lime-300 text-black hover:bg-lime-400"
                              : "bg-white/10 text-white/80 hover:bg-white/20"
                      )}
                      onClick={() => setActiveFilter(filter)}
                  >
                      {filter}
                  </Button>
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
