
"use client";

import { useEffect, useRef } from 'react';

interface VideoSplashProps {
  onVideoEnd: () => void;
}

export default function VideoSplash({ onVideoEnd }: VideoSplashProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleVideoEnd = () => {
    try {
      sessionStorage.setItem('splashPlayed', 'true');
    } catch (e) {
      console.warn('sessionStorage is not available. Splash screen may show again.');
    }
    onVideoEnd();
  };

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.play().catch(error => {
        // Autoplay was prevented.
        console.warn("Video autoplay was prevented:", error);
        handleVideoEnd(); // Treat as if video ended
      });
    }
  }, [onVideoEnd]);

  return (
    <div className="fixed inset-0 w-screen h-screen bg-black z-[200]">
      <video
        ref={videoRef}
        onEnded={handleVideoEnd}
        muted
        playsInline
        className="w-full h-full object-cover"
      >
        <source src="/videos/splash.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>
    </div>
  );
}
