
import Link from 'next/link';
import QiblaCompass from "@/components/qibla-compass";
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function QiblaPage() {
  return (
    <div 
      className="min-h-screen animate-fade-in"
      style={{ background: 'radial-gradient(ellipse at center, #FDF5E6, #FFE4B5)'}}
    >
       <header className="container mx-auto p-4 flex items-center gap-4">
        <Link href="/" passHref>
            <Button variant="ghost" size="icon">
                <ChevronLeft />
            </Button>
        </Link>
        <h1 className="text-xl font-bold text-foreground">Qibla direction</h1>
      </header>
      <main className="container mx-auto p-4">
        <QiblaCompass />
      </main>
    </div>
  );
}
