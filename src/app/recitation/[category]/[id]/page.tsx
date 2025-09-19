
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { loadRecitationData } from '@/lib/recitation-loader';
import YouTubePlayer from '@/components/recitation-player';
import { capitalize } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

export default async function RecitationPlayerPage({ params }: { params: { category: string, id: string } }) {
  const { category, id } = params;
  const recitationData = await loadRecitationData();
  const item = recitationData[category]?.find(item => item.id === id);

  if (!item || !item.youtubeId) {
    notFound();
  }

  const fallbackThumbnail = `/default-thumbnail.png`;
  const thumbnail = item.thumbnail || `https://i.ytimg.com/vi/${item.youtubeId}/hqdefault.jpg`;

  return (
    <div className="bg-background min-h-screen pb-24 animate-fade-in">
       <header className="container mx-auto p-4 flex items-center justify-between sticky top-0 bg-background/80 backdrop-blur-md z-20">
        <div className="flex items-center gap-4">
            <Link href={`/recitation/${category}`} passHref>
                <Button variant="ghost" size="icon" aria-label={`Back to ${category} list`}>
                    <ChevronLeft />
                </Button>
            </Link>
            <div>
                <h1 className="text-xl font-bold text-foreground truncate">{item.title}</h1>
                <p className="text-sm text-muted-foreground">Category: {capitalize(category)}</p>
            </div>
        </div>
      </header>

      <main className="container mx-auto p-4 max-w-3xl">
        <YouTubePlayer videoId={item.youtubeId} thumbnail={thumbnail} title={item.title} />
        <div className="mt-6 p-4 border rounded-lg bg-card shadow-sm">
            <h2 className="text-2xl font-bold mb-2">{item.title}</h2>
            {item.description && (
                <p className="text-muted-foreground mb-4">{item.description}</p>
            )}
            <div className="flex flex-wrap gap-2 mb-4">
                {item.tags.map(tag => (
                    <Badge key={tag} variant="secondary">{tag}</Badge>
                ))}
            </div>
            <div className="text-xs text-muted-foreground space-y-1 border-t pt-4 mt-4">
                 {item.duration && <p>Duration: {Math.floor(item.duration / 60)}:{String(item.duration % 60).padStart(2, '0')}</p>}
                <p>Added: {format(new Date(item.addedAt), 'PPP')}</p>
            </div>
        </div>
      </main>
    </div>
  );
}

export async function generateStaticParams() {
  const recitationData = await loadRecitationData();
  const paths = [];
  for (const category in recitationData) {
    for (const item of recitationData[category]) {
      paths.push({ category, id: item.id });
    }
  }
  return paths;
}
