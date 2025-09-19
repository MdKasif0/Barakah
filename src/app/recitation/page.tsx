import { redirect } from 'next/navigation';
import { loadRecitationData } from '@/lib/recitation-loader';

export default async function RecitationPage() {
  const recitationData = await loadRecitationData();
  const categories = Object.keys(recitationData);
  
  // Redirect to the first available category by default
  if (categories.length > 0) {
    redirect(`/recitation/${categories[0]}`);
  }

  // Fallback if no categories are found
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold">Recitations</h1>
      <p className="text-muted-foreground mt-4">
        No recitation categories found. Please add data to the recitation directory.
      </p>
    </div>
  );
}
