import { loadRecitationData } from '@/lib/recitation-loader';
import RecitationLayoutClient from './layout-client';

type RecitationLayoutProps = {
  children: React.ReactNode;
};

export default async function RecitationLayout({ children }: RecitationLayoutProps) {
  const recitationData = await loadRecitationData();
  const categories = Object.keys(recitationData);
  
  return (
    <RecitationLayoutClient categories={categories}>
      {children}
    </RecitationLayoutClient>
  );
}
