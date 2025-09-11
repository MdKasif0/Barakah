"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Compass, BookOpen, Settings, Moon } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/qibla', label: 'Qibla', icon: Compass },
  { href: '/quran', label: 'Quran', icon: BookOpen },
  { href: '/ramadan', label: 'Ramadan', icon: Moon },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function MainNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-20 bg-card border-t rounded-t-3xl shadow-[0_-4px_16px_rgba(0,0,0,0.08)] md:hidden">
      <div className="flex justify-around items-center h-full max-w-md mx-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link href={item.href} key={item.label} className="flex-1">
              <div
                className={cn(
                  'flex flex-col items-center justify-center gap-1 w-full h-full text-muted-foreground transition-all duration-300 transform',
                  isActive ? 'text-primary' : 'hover:text-primary'
                )}
              >
                <div className={cn(
                    'relative flex items-center justify-center h-8 w-16 rounded-full transition-all duration-300',
                )}>
                    {isActive && <span className="absolute -top-2 h-1 w-8 rounded-full bg-primary" />}
                    <item.icon className="h-6 w-6" />
                </div>
                <span className={cn(
                    "text-xs transition-opacity duration-300",
                    isActive ? 'font-bold' : ''
                    )}>{item.label}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
