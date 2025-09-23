
"use client"

import DiscoverWeeklyCard from '@/components/recitation/discover-weekly-card';
import TopPlaylists from '@/components/recitation/top-playlists';

export default function RecitationPage() {

  return (
    <div className="p-4 space-y-10">
      <section>
        <h2 className="text-2xl font-bold text-white mb-4">Curated & trending</h2>
        <DiscoverWeeklyCard />
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white">Top daily playlists</h2>
           <p className="text-sm font-semibold text-white/70">See all</p>
        </div>
        <TopPlaylists />
      </section>
    </div>
  );
}
