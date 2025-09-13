
"use client";
import IslamicCalendar from "@/components/islamic-calendar";
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';


export default function CalendarPage() {
    return (
    <div className="container mx-auto p-4 pb-24 animate-fade-in">
       <header className="container mx-auto p-4 flex items-center gap-4">
        <Link href="/" passHref>
            <Button variant="ghost" size="icon">
                <ChevronLeft />
            </Button>
        </Link>
        <h1 className="text-xl font-bold text-foreground">Islamic Calendar</h1>
      </header>
      <main className="container mx-auto">
        <IslamicCalendar />
      </main>
    </div>
  );
}
