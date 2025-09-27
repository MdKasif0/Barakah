"use client";

import Image from "next/image";
import { WifiOff } from "lucide-react";

export default function OfflinePage() {
  return (
    <div className="relative h-screen w-screen overflow-hidden">
      <Image
        src="/offline-background.png"
        alt="Barakah App Offline"
        fill
        className="object-cover"
      />
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex flex-col items-center justify-center text-center text-white p-8">
        <WifiOff className="h-16 w-16 mb-6 text-white/80" />
        <h1 className="text-3xl font-bold mb-2">You are Offline</h1>
        <p className="max-w-md text-white/80">
          Please check your internet connection. Some features may be available if they have been previously cached.
        </p>
      </div>
    </div>
  );
}
