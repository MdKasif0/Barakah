
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { loadRecitationData } from '@/lib/recitation-loader';
import { capitalize } from '@/lib/utils';
import Image from 'next/image';

export default async function RecitationListPage({ params }: { params: { category: string } }) {
  const { category } = params;
  const recitationData = await loadRecitationData();
  const items = recitationData[category] || [];

  return (
    <div className="bg-background min-h-screen pb-24 animate-fade-in">
      <header className="container mx-auto p-4 flex items-center gap-4">
        <Link href="/recitation" passHref>
          <Button variant="ghost" size="icon" aria-label="Back to categories">
            <ChevronLeft />
          </Button>
        </Link>
        <h1 className="text-xl font-bold text-foreground">{capitalize(category)}</h1>
      </header>
      <main className="container mx-auto p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <Link key={item.id} href={`/recitation/${category}/${item.id}`} passHref>
              <Card className="hover:shadow-lg transition-shadow overflow-hidden group">
                 <div className="relative aspect-video">
                     <Image
                      src={item.thumbnail || `/default-thumbnail.png`}
                      alt={item.title}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                 </div>
                <CardContent className="p-4">
                  <p className="font-semibold truncate">{item.title}</p>
                  {item.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
           {items.length === 0 && (
                <p className="text-muted-foreground text-center col-span-full">
                    No items found in this category.
                </p>
           )}
        </div>
      </main>
    </div>
  );
}

export async function generateStaticParams() {
  const recitationData = await loadRecitationData();
  return Object.keys(recitationData).map(category => ({
    category: category,
  }));
}
