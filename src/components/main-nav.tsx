
"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Settings, Headphones, BookOpen, User } from 'lucide-react';
import { cn } from '@/lib/utils';

const NamazIcon = ({ className }: { className?: string }) => (
    <svg 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      stroke="currentColor"
    >
        <path d="M4 3C4 3 4 1 6 1C8 1 8 3 8 3V21C8 22.1046 7.10457 23 6 23C4.89543 23 4 22.1046 4 21V3Z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M16 3C16 3 16 1 18 1C20 1 20 3 20 3V21C20 22.1046 19.1046 23 18 23C16.8954 23 16 22.1046 16 21V3Z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M15 2H9C7.34315 2 6 3.34315 6 5V21H18V5C18 3.34315 16.6569 2 15 2Z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M12 6C10.8954 6 10 6.89543 10 8V11C10 12.1046 10.8954 13 12 13C13.1046 13 14 12.1046 14 11V8C14 6.89543 13.1046 6 12 6Z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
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
