
"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Settings, Headphones, BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';

const NamazIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width="24" 
        height="24" 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round"
        {...props}
    >
        <path d="M4 12v-2a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2"></path>
        <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
        <path d="M12 12v8"></path>
        <path d="M10 4V2"></path>
        <path d="M14 4V2"></path>
        <path d="M8 7h8"></path>
        <path d="M4 22h16"></path>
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
