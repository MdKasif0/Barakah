
import Link from 'next/link';
import { ChevronLeft, ListMusic } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { loadRecitationData } from '@/lib/recitation-loader';
import { capitalize } from '@/lib/utils'; // Assuming you have a capitalize utility

export default async function RecitationCategoriesPage() {
  const recitationData = await loadRecitationData();
  const categories = Object.keys(recitationData);

  return (
    <div className="bg-background min-h-screen pb-24 animate-fade-in">
      <header className="container mx-auto p-4 flex items-center gap-4">
        <Link href="/" passHref>
          <Button variant="ghost" size="icon" aria-label="Go back to Home">
            <ChevronLeft />
          </Button>
        </Link>
        <h1 className="text-xl font-bold text-foreground">Recitation Categories</h1>
      </header>
      <main className="container mx-auto p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.length > 0 ? (
            categories.map((category) => (
              <Link key={category} href={`/recitation/${category}`} passHref>
                <Card className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <ListMusic />
                        {capitalize(category)}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">
                      {recitationData[category].length} item(s) available
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))
          ) : (
            <p className="text-muted-foreground text-center col-span-full">
              No recitation categories found.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}


