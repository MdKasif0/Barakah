
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function QuranPage() {
  return (
    <div className="bg-background min-h-screen animate-fade-in">
       <header className="container mx-auto p-4 flex items-center gap-4">
        <Link href="/" passHref>
            <Button variant="ghost" size="icon">
                <ChevronLeft />
            </Button>
        </Link>
        <h1 className="text-xl font-bold text-foreground">Quran</h1>
      </header>
      <main className="container mx-auto p-4 flex justify-center items-center">
        <p className="text-2xl text-muted-foreground">Coming Soon</p>
      </main>
    </div>
  );
}
