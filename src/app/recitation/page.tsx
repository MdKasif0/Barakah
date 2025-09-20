
import { redirect } from 'next/navigation';

export default async function RecitationPage() {
  // Redirect to the 'all' filter which will show the quran category by default
  redirect(`/recitation/all`);
}
