import { loadRecitationData } from '@/lib/recitation-loader';
import RecitationLayoutClient from './layout-client';

type RecitationLayoutProps = {
  children: React.ReactNode;
};

export default async function RecitationLayout({ children }: RecitationLayoutProps) {
  const recitationData = await loadRecitationData();
  
  return (
    <RecitationLayoutClient allData={recitationData}>
      {children}
    </RecitationLayoutClient>
  );
}
