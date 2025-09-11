"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, Bookmark, User } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/ramadan', label: 'Prayer', icon: Search },
  { href: '/quran', label: 'Quran', icon: Bookmark },
  { href: '/settings', label: 'Settings', icon: User },
];

export default function MainNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-sm z-50 md:hidden">
      <div className="flex justify-around items-center h-16 bg-gray-800 text-white rounded-full shadow-lg">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link href={item.href} key={item.label} className="flex-1 flex justify-center items-center h-full">
               <div
                className={cn(
                  'relative flex flex-col items-center justify-center gap-1 w-12 h-12 transition-all duration-300 transform',
                  !isActive && 'text-gray-400 hover:text-white'
                )}
              >
                <div className={cn(
                    'absolute flex items-center justify-center h-12 w-12 rounded-full transition-all duration-300',
                     isActive ? 'bg-white' : 'bg-transparent'
                )}>
                   <item.icon className={cn("h-6 w-6", isActive ? 'text-gray-900' : '')} />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
