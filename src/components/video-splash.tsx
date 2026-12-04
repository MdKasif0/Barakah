
"use client";

import { useEffect, useRef } from 'react';

// Upper bound so a stalled or missing video can never trap the user.
const SPLASH_MAX_MS = 8000;

interface VideoSplashProps {
  onVideoEnd: () => void;
}

export default function VideoSplash({ onVideoEnd }: VideoSplashProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const finishedRef = useRef(false);
  const onEndRef = useRef(onVideoEnd);
  onEndRef.current = onVideoEnd;

  const finish = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onEndRef.current();
  };

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.play().catch(error => {
        // Autoplay was prevented by the browser: skip the splash.
        console.warn("Video autoplay was prevented:", error);
        finish();
      });
    }
    const timeout = setTimeout(finish, SPLASH_MAX_MS);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <div className="fixed inset-0 w-screen h-screen bg-black z-[200]" onClick={finish} role="button" aria-label="Skip intro">
      <video
        ref={videoRef}
        onEnded={finish}
        onError={finish}
        muted
        playsInline
        className="w-full h-full object-cover"
      >
        <source src="/videos/splash.mp4" type="video/mp4" onError={finish} />
        Your browser does not support the video tag.
      </video>
    </div>
  );
}
