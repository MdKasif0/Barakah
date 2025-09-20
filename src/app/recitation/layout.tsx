
"use client"

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bell, Search, Youtube } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

const FILTERS = ['All', 'Calming', 'Recitation', 'Feel good'];

export default function RecitationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [activeFilter, setActiveFilter] = useState('All');
  const [userName, setUserName] = useState('');

  useEffect(() => {
    // This effect runs only on the client.
    setUserName(localStorage.getItem('userName') || '');
  }, []);

  const currentCategory = pathname.split('/')[2] || 'all';

  useEffect(() => {
    const filtersLower = FILTERS.map(f => f.toLowerCase());
    if (filtersLower.includes(currentCategory)) {
      setActiveFilter(currentCategory.charAt(0).toUpperCase() + currentCategory.slice(1));
    } else {
      setActiveFilter('All');
    }
  }, [currentCategory]);

  return (
    <div className="bg-background min-h-screen pb-24 animate-fade-in">
      <header className="container mx-auto p-4 flex items-center justify-between sticky top-0 bg-background/80 backdrop-blur-sm z-10">
        <div className="flex items-center gap-2">
          <Youtube className="h-7 w-7 text-primary" />
          <h1 className="text-xl font-bold text-foreground">Quran Recitation</h1>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon">
            <Bell className="h-6 w-6" />
          </Button>
          <Button variant="ghost" size="icon">
            <Search className="h-6 w-6" />
          </Button>
          <Avatar className="h-9 w-9 bg-primary text-primary-foreground">
             <AvatarFallback>{userName ? userName.charAt(0).toUpperCase() : 'U'}</AvatarFallback>
          </Avatar>
        </div>
      </header>

       <div className="px-4 pb-4 border-b">
         <div className="flex gap-2 overflow-x-auto" style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}>
            {FILTERS.map((filter) => (
                <Link href={`/recitation/${filter.toLowerCase()}`} key={filter}>
                    <Button
                        variant={activeFilter === filter ? 'default' : 'secondary'}
                        className={cn(
                            "rounded-full h-9",
                             activeFilter !== filter && "bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200"
                        )}
                        onClick={() => setActiveFilter(filter)}
                    >
                        {filter}
                    </Button>
                </Link>
            ))}
         </div>
      </div>
      
      <main>{children}</main>
    </div>
  );
}
