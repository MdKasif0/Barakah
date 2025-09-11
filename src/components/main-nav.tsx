"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Compass, BookOpen, Settings, User } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/qibla', label: 'Qibla', icon: Compass },
  { href: '/quran', label: 'Quran', icon: BookOpen },
  { href: '/settings', label: 'Settings', icon: Settings },
  { href: '#', label: 'Profile', icon: User },
];

export default function MainNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-20 bg-card border-t rounded-t-2xl shadow-[0_-4px_12px_rgba(0,0,0,0.05)] md:hidden">
      <div className="flex justify-around items-center h-full max-w-md mx-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link href={item.href} key={item.label}>
              <div
                className={cn(
                  'flex flex-col items-center justify-center w-16 text-muted-foreground transition-all duration-300 transform',
                  isActive ? 'text-primary -translate-y-2' : 'hover:text-primary'
                )}
              >
                <div className={cn(
                    'flex items-center justify-center h-12 w-12 rounded-full transition-all duration-300',
                    isActive ? 'bg-primary/10' : ''
                )}>
                    <item.icon className="h-6 w-6" />
                </div>
                <span className={cn(
                    "text-xs mt-1 transition-opacity duration-300",
                    isActive ? 'opacity-100 font-semibold' : 'opacity-0'
                    )}>{item.label}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
