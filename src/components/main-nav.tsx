
"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Settings, Headphones, BookOpen, User } from 'lucide-react';
import { cn } from '@/lib/utils';

const NamazIcon = ({ className }: { className?: string }) => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M16.5 6.5a4.5 4.5 0 1 1-9 0a4.5 4.5 0 0 1 9 0z" />
      <path d="M5.5 21a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h13a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1z" />
      <path d="M8.5 15.5v-3.003a1 1 0 0 1 .742-.97l4.002-1.001a1 1 0 0 1 1.256.97v3.003" />
      <path d="M12.5 10.5V7" />
      <path d="M9.5 10.5V7" />
    </svg>
);


const navItems = [
  { href: '/home', label: 'Home', icon: Home },
  { href: '/prayer', label: 'Prayer', icon: NamazIcon },
  { href: '/quran', label: 'Quran', icon: BookOpen },
  { href: '/recitation', label: 'Recitation', icon: Headphones },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function MainNav() {
  const pathname = usePathname();
  
  // Don't show nav on onboarding pages or the AI chat page
  if (pathname.startsWith('/onboarding') || pathname === '/' || pathname === '/ai') {
    return null;
  }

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
