
"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Settings, Headphones, BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';

const NamazIcon = ({ className }: { className?: string }) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        className={className}
    >
        <path d="M12 21a9 9 0 0 0-9-9c0-4.97 4.03-9 9-9s9 4.03 9 9a9 9 0 0 0-9 9z" />
        <path d="M9 12a3 3 0 1 1 6 0" />
        <path d="M12 17a5 5 0 0 0-5 5" />
    </svg>
);


const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/prayer', label: 'Prayer', icon: NamazIcon },
  { href: '/quran', label: 'Quran', icon: BookOpen },
  { href: '/recitation', label: 'Recitation', icon: Headphones },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function MainNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-4rem)] max-w-xs z-50 md:hidden">
      <div className="flex justify-around items-center h-16 bg-background/70 text-foreground rounded-full shadow-lg backdrop-blur-md border border-border/20">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link href={item.href} key={item.label} className="flex-1 flex justify-center items-center h-full">
               <div
                className={cn(
                  'relative flex flex-col items-center justify-center gap-1 w-12 h-12 transition-all duration-300 transform',
                  !isActive && 'text-muted-foreground hover:text-foreground'
                )}
              >
                <div className={cn(
                    'absolute flex items-center justify-center h-12 w-12 rounded-full transition-all duration-300',
                     isActive ? 'bg-background' : 'bg-transparent'
                )}>
                   <item.icon className={cn("h-6 w-6", isActive ? 'text-foreground' : '')} />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
