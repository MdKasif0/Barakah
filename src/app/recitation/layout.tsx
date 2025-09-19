
"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { capitalize } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ChevronLeft, BookAudio, Clapperboard, MicVocal } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarTrigger,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
} from '@/components/ui/sidebar';
import { loadRecitationData } from '@/lib/recitation-loader';
import { useEffect, useState } from 'react';

const categoryIcons: { [key: string]: React.ReactNode } = {
  quran: <BookAudio />,
  nasheeds: <MicVocal />,
  duas: <MicVocal />,
  lectures: <Clapperboard />,
};

type RecitationLayoutProps = {
  children: React.ReactNode;
};

export default function RecitationLayout({ children }: RecitationLayoutProps) {
  const pathname = usePathname();
  const isMobile = useIsMobile();
  const [categories, setCategories] = useState<string[]>([]);
  const currentCategory = pathname.split('/')[2] || categories[0];

  useEffect(() => {
    // This is a workaround to use an async function in a client component.
    // The loader itself caches the data, so this is efficient.
    const fetchData = async () => {
      const data = await loadRecitationData();
      setCategories(Object.keys(data));
    };
    fetchData();
  }, []);
  
  if (categories.length === 0) {
      return (
          <div className="flex h-screen items-center justify-center">
              <p className="text-muted-foreground">Loading recitations...</p>
          </div>
      )
  }

  const navContent = (
    <>
      {categories.map((category) =>
        isMobile ? (
          <TabsTrigger key={category} value={category} asChild>
            <Link href={`/recitation/${category}`}>{capitalize(category)}</Link>
          </TabsTrigger>
        ) : (
          <SidebarMenuItem key={category}>
            <SidebarMenuButton
              asChild
              isActive={currentCategory === category}
              tooltip={capitalize(category)}
            >
              <Link href={`/recitation/${category}`}>
                {categoryIcons[category] || <BookAudio />}
                <span>{capitalize(category)}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        )
      )}
    </>
  );

  return (
    <div className="bg-background min-h-screen pb-24 animate-fade-in">
      <SidebarProvider defaultOpen>
        {!isMobile && (
           <Sidebar>
            <SidebarHeader>
                <div className='flex items-center justify-between'>
                     <h2 className="font-semibold text-lg p-2">Categories</h2>
                     <SidebarTrigger />
                </div>
            </SidebarHeader>
            <SidebarContent>
              <SidebarMenu>{navContent}</SidebarMenu>
            </SidebarContent>
          </Sidebar>
        )}
        <SidebarInset>
             <header className="container mx-auto p-4 flex items-center gap-4">
                {isMobile ? <SidebarTrigger /> : <Link href="/"><Button variant="ghost" size="icon"><ChevronLeft /></Button></Link>}
                <div className="flex-1">
                 <h1 className="text-xl font-bold text-foreground">Recitations</h1>
                </div>
            </header>

            {isMobile && (
              <div className="px-4">
                <Tabs value={currentCategory} className="w-full">
                  <TabsList className="grid w-full grid-cols-3">
                    {navContent}
                  </TabsList>
                </Tabs>
              </div>
            )}
            
            <main>{children}</main>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
