
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import PrayerDashboard from "@/components/prayer-dashboard";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const onboardingComplete = localStorage.getItem('onboardingComplete');
    if (onboardingComplete !== 'true') {
      router.replace('/');
    }
  }, [router]);

  // We can add a loader here while checking for onboarding status
  // For now, it might flash the old content if not handled properly.
  // A better approach would be a loading state in a layout.
  if (localStorage.getItem('onboardingComplete') !== 'true') {
      return null; // or a loading spinner
  }

  return (
    <div className="bg-background">
      <PrayerDashboard />
    </div>
  );
}
