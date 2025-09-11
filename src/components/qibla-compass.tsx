"use client";

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useSettings } from '@/hooks/use-settings';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Button } from './ui/button';
import { Compass, MapPin } from 'lucide-react';

// Kaaba's coordinates
const KAABA_LAT = 21.4225;
const KAABA_LON = 39.8262;

function toRadians(degrees: number) {
  return degrees * (Math.PI / 180);
}

function toDegrees(radians: number) {
  return radians * (180 / Math.PI);
}

function getDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
    const R = 6371; // Radius of the Earth in km
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRadians(lat1)) *
        Math.cos(toRadians(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in km
}


export default function QiblaCompass() {
  const [qiblaDirection, setQiblaDirection] = useState<number>(0);
  const [distance, setDistance] = useState<number>(0);
  const [heading, setHeading] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { settings } = useSettings();
  const { toast } = useToast();

  const calculateQibla = (lat: number, lon: number) => {
    // Direction
    const userLatRad = toRadians(lat);
    const kaabaLatRad = toRadians(KAABA_LAT);
    const lonDiffRad = toRadians(KAABA_LON - lon);

    const y = Math.sin(lonDiffRad) * Math.cos(kaabaLatRad);
    const x = Math.cos(userLatRad) * Math.sin(kaabaLatRad) -
              Math.sin(userLatRad) * Math.cos(kaabaLatRad) * Math.cos(lonDiffRad);
    
    let direction = toDegrees(Math.atan2(y, x));
    direction = (direction + 360) % 360; // Normalize to 0-360
    setQiblaDirection(direction);

    // Distance
    const dist = getDistance(lat, lon, KAABA_LAT, KAABA_LON);
    setDistance(dist);
  };
  
  useEffect(() => {
    if (settings.location) {
      calculateQibla(settings.location.latitude, settings.location.longitude);
    }
  }, [settings.location]);

  const handleOrientation = (event: DeviceOrientationEvent) => {
    const compassHeading = (event as any).webkitCompassHeading || (event.alpha === null ? null : 360 - event.alpha);
    if (compassHeading !== null) {
      setHeading(compassHeading);
      setError(null);
    } else if (error !== "Your device does not provide compass information. Showing static direction.") {
        setError("Your device does not provide compass information. Showing static direction.");
        toast({
            title: "Sensor Information",
            description: "Your device does not provide compass information. Showing static direction.",
            duration: 5000,
        })
    }
  };

  const requestPermissions = () => {
    if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
      (DeviceOrientationEvent as any).requestPermission()
        .then((permissionState: string) => {
          if (permissionState === 'granted') {
            window.addEventListener('deviceorientation', handleOrientation);
          } else {
            setError("Permission denied. Showing static Qibla direction.");
          }
        })
        .catch((err: any) => {
            console.error(err);
            setError("Permission denied. Showing static Qibla direction.");
        });
    } else {
      window.addEventListener('deviceorientation', handleOrientation);
    }
  };

  useEffect(() => {
    requestPermissions();
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, []);

  const rotation = heading !== null ? qiblaDirection - heading : 0;
  
  if (!settings.location) {
    return (
        <Alert>
            <Compass className="h-4 w-4" />
            <AlertTitle>Location needed</AlertTitle>
            <AlertDescription>Please set your location on the Home page to use the Qibla compass.</AlertDescription>
        </Alert>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-sm mx-auto text-center gap-8">
        <div className='flex flex-col gap-2'>
            <div className='flex items-center gap-2'>
                <MapPin className="h-5 w-5 text-primary"/>
                <p className="text-lg font-semibold">{settings.location.city}</p>
            </div>
            {/* In a real app, you'd get the country from the location data */}
            <p className="text-2xl font-bold">🇮🇩 Indonesia</p>
        </div>

        <div className="relative w-64 h-64 md:w-80 md:h-80">
             <Image 
                src="https://picsum.photos/seed/compass/500/500"
                alt="Compass Base"
                width={320}
                height={320}
                className="w-full h-full transition-transform duration-500 ease-in-out"
                style={{ transform: `rotate(${-heading}deg)`}}
                data-ai-hint="compass illustration"
             />
             <div 
                className='absolute inset-0 flex items-center justify-center transition-transform duration-500 ease-in-out'
                style={{ transform: `rotate(${rotation}deg)`}}
            >
                <Image
                    src="/kaaba-icon.svg"
                    alt="Kaaba"
                    width={40}
                    height={40}
                    className='absolute -top-1'
                />
            </div>
        </div>

        {error && (
             <Alert variant="destructive" className="text-left">
                <Compass className="h-4 w-4" />
                <AlertTitle>Sensor Error</AlertTitle>
                <AlertDescription>{error} <Button variant="link" className="p-0 h-auto" onClick={requestPermissions}>Try again</Button></AlertDescription>
            </Alert>
        )}

        <div className='flex flex-col gap-2'>
            <p className="text-lg">
                Qibla <span className="font-bold">{qiblaDirection.toFixed(2).replace('.', ',')}'</span> from north
            </p>
            <p className="text-xl font-bold">
                Distance to Ka'bah {distance.toFixed(0)} KM
            </p>
        </div>
    </div>
  );
}
