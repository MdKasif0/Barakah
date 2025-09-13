
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function RecitationPage() {
  return (
    <div className="bg-background min-h-screen">
       <header className="container mx-auto p-4 flex items-center gap-4">
        <Link href="/" passHref>
            <Button variant="ghost" size="icon">
                <ChevronLeft />
            </Button>
        </Link>
        <h1 className="text-xl font-bold text-foreground">Recitation</h1>
      </header>
      <main className="container mx-auto p-4">
        <p>Recitation content goes here.</p>
      </main>
    </div>
  );
}
