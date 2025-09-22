
import Link from 'next/link';
import QiblaCompass from "@/components/qibla-compass";
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function QiblaPage() {
  return (
    <div 
      className="min-h-screen animate-fade-in bg-[radial-gradient(ellipse_at_center,_#FDF5E6,_#FFE4B5)] dark:bg-[radial-gradient(ellipse_at_center,_#4a2511,_#000000)]"
    >
       <header className="container mx-auto p-4 flex items-center gap-4">
        <Link href="/" passHref>
            <Button variant="ghost" size="icon" className="dark:text-white dark:hover:bg-white/10">
                <ChevronLeft />
            </Button>
        </Link>
        <h1 className="text-xl font-bold text-foreground dark:text-white">Qibla direction</h1>
      </header>
      <main className="container mx-auto p-4">
        <QiblaCompass />
      </main>
    </div>
  );
}
