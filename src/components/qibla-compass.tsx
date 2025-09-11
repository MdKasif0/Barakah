"use client";

import { useState, useEffect } from 'react';
import { useSettings } from '@/hooks/use-settings';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Compass, LocateFixed } from 'lucide-react';
import { Button } from './ui/button';

// Kaaba's coordinates
const KAABA_LAT = 21.4225;
const KAABA_LON = 39.8262;

function toRadians(degrees: number) {
  return degrees * (Math.PI / 180);
}

function toDegrees(radians: number) {
  return radians * (180 / Math.PI);
}

export default function QiblaCompass() {
  const [qiblaDirection, setQiblaDirection] = useState<number>(0);
  const [heading, setHeading] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { settings } = useSettings();
  const { toast } = useToast();

  const calculateQiblaDirection = (lat: number, lon: number) => {
    const userLatRad = toRadians(lat);
    const kaabaLatRad = toRadians(KAABA_LAT);
    const lonDiffRad = toRadians(KAABA_LON - lon);

    const y = Math.sin(lonDiffRad) * Math.cos(kaabaLatRad);
    const x = Math.cos(userLatRad) * Math.sin(kaabaLatRad) -
              Math.sin(userLatRad) * Math.cos(kaabaLatRad) * Math.cos(lonDiffRad);
    
    let direction = toDegrees(Math.atan2(y, x));
    direction = (direction + 360) % 360; // Normalize to 0-360
    setQiblaDirection(direction);
  };
  
  useEffect(() => {
    if (settings.location) {
      calculateQiblaDirection(settings.location.latitude, settings.location.longitude);
    }
  }, [settings.location]);

  const handleOrientation = (event: DeviceOrientationEvent) => {
    // webkitCompassHeading is for iOS
    const compassHeading = (event as any).webkitCompassHeading || (360 - event.alpha);
    if (compassHeading !== null) {
      setHeading(compassHeading);
      setError(null);
    } else {
        setError("Your device does not provide compass information.");
    }
  };

  const requestPermissions = () => {
    if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
      (DeviceOrientationEvent as any).requestPermission()
        .then((permissionState: string) => {
          if (permissionState === 'granted') {
            window.addEventListener('deviceorientation', handleOrientation);
          } else {
            setError("Permission to access device orientation was denied.");
          }
        })
        .catch((err: any) => {
            console.error(err);
            setError("Error requesting device orientation permission.");
        });
    } else {
      // For non-iOS 13+ browsers
      window.addEventListener('deviceorientation', handleOrientation);
    }
  };

  useEffect(() => {
    requestPermissions();
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, []);


  if (!settings.location) {
    return (
        <Alert>
            <Compass className="h-4 w-4" />
            <AlertTitle>Location needed</AlertTitle>
            <AlertDescription>Please set your location on the Home page to use the Qibla compass.</AlertDescription>
        </Alert>
    )
  }

  if (error) {
     return (
        <Alert variant="destructive">
            <Compass className="h-4 w-4" />
            <AlertTitle>Sensor Error</AlertTitle>
            <AlertDescription>{error} <Button variant="link" onClick={requestPermissions}>Try again</Button></AlertDescription>
        </Alert>
    )
  }

  const rotation = qiblaDirection - (heading ?? 0);

  return (
    <Card className="w-full max-w-sm mx-auto overflow-hidden">
      <CardHeader>
        <CardTitle className="text-center font-headline">Qibla Direction</CardTitle>
        <CardDescription className="text-center">{settings.location.city}</CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-center p-8">
        <div className="relative w-64 h-64 rounded-full border-4 border-primary/30 flex items-center justify-center">
          <span className="absolute top-0 -mt-2 text-sm font-bold">N</span>
          <span className="absolute bottom-0 -mb-2 text-sm font-bold">S</span>
          <span className="absolute left-0 -ml-2 text-sm font-bold">W</span>
          <span className="absolute right-0 -mr-2 text-sm font-bold">E</span>
          
          {/* Compass Needle */}
          <div
            className="absolute w-full h-full transition-transform duration-500 ease-in-out"
            style={{ transform: `rotate(${-(heading ?? 0)}deg)` }}
          >
            <div className="absolute top-1/2 left-1/2 w-1 h-28 bg-red-500 rounded-full transform -translate-x-1/2 -translate-y-full origin-bottom"></div>
            <div className="absolute top-1/2 left-1/2 w-1 h-28 bg-muted rounded-full transform -translate-x-1/2 translate-y-0 origin-top"></div>
            <div className="absolute top-1/2 left-1/2 w-4 h-4 bg-foreground rounded-full transform -translate-x-1/2 -translate-y-1/2"></div>
          </div>
          
          {/* Qibla Pointer */}
          <div
            className="absolute w-full h-full transition-transform duration-500 ease-in-out"
            style={{ transform: `rotate(${rotation}deg)` }}
          >
             <LocateFixed className="w-8 h-8 text-accent absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          </div>

          <div className="z-10 text-center">
            {heading !== null ? (
                <>
                    <p className="text-2xl font-bold font-mono">{qiblaDirection.toFixed(0)}°</p>
                    <p className="text-sm text-muted-foreground">from North</p>
                </>
            ) : (
                <p>Aligning...</p>
            )}
           
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
