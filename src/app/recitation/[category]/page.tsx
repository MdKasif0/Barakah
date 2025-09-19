
import { loadRecitationData } from '@/lib/recitation-loader';
import { RecitationCard } from '@/components/recitation/recitation-card';
import { notFound } from 'next/navigation';

export default async function RecitationCategoryPage({ params }: { params: { category: string } }) {
  const { category } = params;
  const recitationData = await loadRecitationData();
  const items = recitationData[category];

  if (!items) {
    notFound();
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 p-4 md:p-6">
      {items.map((item) => (
        <RecitationCard key={item.id} item={item} />
      ))}
      {items.length === 0 && (
        <p className="text-muted-foreground text-center col-span-full py-16">
          No items found in this category.
        </p>
      )}
    </div>
  );
}

export async function generateStaticParams() {
  const recitationData = await loadRecitationData();
  return Object.keys(recitationData).map(category => ({
    category: category,
  }));
}
