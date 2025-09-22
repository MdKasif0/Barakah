
"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { useSettings } from '@/hooks/use-settings';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Button } from './ui/button';
import { Compass, LocateFixed, MapPin, CheckCircle, Volume2, VolumeX } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Switch } from './ui/switch';
import Image from 'next/image';
import { getCityName } from '@/lib/prayer-times';


// Kaaba's coordinates
const KAABA_LAT = 21.4225;
const KAABA_LON = 39.8262;
const ALIGNMENT_THRESHOLD = 5; // Degrees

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

type Location = {
    latitude: number;
    longitude: number;
    city: string;
};


export default function QiblaCompass() {
  const [qiblaDirection, setQiblaDirection] = useState<number>(0);
  const [distance, setDistance] = useState<number>(0);
  const [heading, setHeading] = useState<number | null>(0);
  const [error, setError] = useState<string | null>(null);
  const { settings, updateSettings, isLoaded } = useSettings();
  const { toast } = useToast();
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [manualLocation, setManualLocation] = useState({ lat: "", lon: "" });
  const [isPermissionGranted, setIsPermissionGranted] = useState<boolean | null>(null);
  const [isAligned, setIsAligned] = useState(false);
  const alignmentSoundRef = useRef<HTMLAudioElement>(null);


  const calculateQibla = useCallback((lat: number, lon: number) => {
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
  }, []);
  
  useEffect(() => {
    if (isLoaded) {
      handleGeolocation(true); // Attempt to get location on component mount
    }
  }, [isLoaded, calculateQibla]);

  useEffect(() => {
    if (settings.location) {
        calculateQibla(settings.location.latitude, settings.location.longitude);
    }
  }, [settings.location, calculateQibla]);
  
  const wasAligned = useRef(false);

  useEffect(() => {
    if (heading === null) return;
    
    const difference = Math.abs(qiblaDirection - heading);
    const aligned = difference < ALIGNMENT_THRESHOLD || difference > (360 - ALIGNMENT_THRESHOLD);
    setIsAligned(aligned);

    if (aligned && !wasAligned.current) {
      // Play sound
      if (settings.qiblaSound && alignmentSoundRef.current) {
        alignmentSoundRef.current.play().catch(e => console.error("Could not play sound:", e));
      }
      // Haptic feedback
      if ('vibrate' in navigator) {
        navigator.vibrate(100);
      }
    }
    wasAligned.current = aligned;

  }, [heading, qiblaDirection, settings.qiblaSound]);

  const handleOrientation = (event: DeviceOrientationEvent) => {
    // webkitCompassHeading is for iOS
    const compassHeading = (event as any).webkitCompassHeading || (event.alpha === null ? null : (360 - event.alpha));
    
    if (compassHeading !== null) {
      setHeading(compassHeading);
      if(error) setError(null);
    } else if (!error) {
        setError("Your device isn't providing compass information. The Qibla direction is shown relative to North.");
        toast({
            title: "Limited Sensor Information",
            description: "Showing static direction. Your device doesn't have a compass or it is not enabled.",
            duration: 5000,
        })
    }
  };

  const requestPermissions = async () => {
    if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
      try {
        const permissionState = await (DeviceOrientationEvent as any).requestPermission();
        if (permissionState === 'granted') {
          window.addEventListener('deviceorientationabsolute', handleOrientation, true);
          setIsPermissionGranted(true);
        } else {
          setError("Permission for device orientation was denied.");
          setIsPermissionGranted(false);
        }
      } catch (err) {
          console.error(err);
          setError("An error occurred while requesting device orientation permission.");
          setIsPermissionGranted(false);
      }
    } else {
      // For non-iOS 13+ devices, or for Android
      window.addEventListener('deviceorientationabsolute', handleOrientation, true);
      // We can't be certain permission is granted, but we attempt to listen
      setIsPermissionGranted(true);
    }
  };

  useEffect(() => {
    return () => {
      window.removeEventListener('deviceorientationabsolute', handleOrientation, true);
    };
  }, []);

  const handleManualLocationSubmit = async () => {
    const lat = parseFloat(manualLocation.lat);
    const lon = parseFloat(manualLocation.lon);

    if (isNaN(lat) || isNaN(lon)) {
      toast({ variant: "destructive", title: "Invalid Coordinates" });
      return;
    }

    const cityName = await getCityName(lat, lon);
    const newLocation = { latitude: lat, longitude: lon, city: cityName };
    updateSettings({ location: newLocation });
    toast({ title: "Location updated successfully!" });
    setIsLocationModalOpen(false);
  };

  const handleGeolocation = useCallback((silentFail = false) => {
    if (!navigator.geolocation) {
        if (!silentFail) {
            toast({ variant: "destructive", title: "Geolocation Not Supported" });
        }
        setIsLocationModalOpen(true);
        return;
    }
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const cityName = await getCityName(latitude, longitude);
        const newLocation = { latitude, longitude, city: cityName };
        updateSettings({ location: newLocation });
        if (!silentFail) {
            toast({ title: "Location updated successfully!" });
        }
        calculateQibla(latitude, longitude);
        setIsLocationModalOpen(false);
      },
      (geoError) => {
          console.error("Geolocation Error:", geoError.message);
          
          if (!silentFail || !settings.location) {
             setIsLocationModalOpen(true);
          }
          if (!silentFail) {
            let description;
            switch(geoError.code) {
                case geoError.PERMISSION_DENIED:
                    description = "Location access was denied. You can enter your location manually.";
                    break;
                case geoError.POSITION_UNAVAILABLE:
                    description = "Location information is unavailable. Please ensure your device's location services are enabled and try again.";
                    break;
                default:
                    description = "Unable to retrieve your location. Please check your device's location services.";
            }

            toast({ 
                variant: "destructive", 
                title: "Could Not Get Location",
                description: description
            });
          }
      }
    );
  }, [updateSettings, calculateQibla, settings.location, toast]);
  
  if (!isLoaded) {
    return (
        <div className="flex flex-col items-center justify-center w-full max-w-sm mx-auto text-center gap-8 p-4 pb-24">
            <div className="w-64 h-64 bg-muted rounded-full animate-pulse" />
            <div className="h-6 w-48 bg-muted rounded-md animate-pulse" />
            <div className="h-8 w-32 bg-muted rounded-md animate-pulse" />
        </div>
    )
  }
  
  if (!settings.location && !isLocationModalOpen) {
    return (
        <div className='flex flex-col gap-4 items-center justify-center min-h-[50vh] p-4 text-center'>
             <Compass className="h-16 w-16 text-primary" />
            <Alert>
                <Compass className="h-4 w-4" />
                <AlertTitle>Location Needed</AlertTitle>
                <AlertDescription>
                    To provide an accurate Qibla direction, please enable location services.
                </AlertDescription>
            </Alert>
            <Button onClick={() => handleGeolocation()}>Enable Location</Button>
        </div>
    )
  }

  if (isPermissionGranted === null) {
    return (
        <div className="flex flex-col items-center justify-center text-center gap-4 p-4 pb-24">
            <Compass className="h-16 w-16 text-primary" />
            <h2 className="text-xl font-bold">Qibla Compass</h2>
            <p className="text-muted-foreground max-w-xs">
                To provide an accurate, live compass, we need access to your device's motion and orientation sensors.
            </p>
            <Button onClick={requestPermissions}>Allow Sensor Access</Button>
            <Alert className="mt-4">
                <Compass className="h-4 w-4" />
                <AlertTitle>How to use</AlertTitle>
                <AlertDescription>Turn your phone until the dial points North and the Kaaba icon aligns with the top arrow.</AlertDescription>
            </Alert>
        </div>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-sm mx-auto text-center gap-8 p-4 pb-28">
        <audio ref={alignmentSoundRef} src="/sounds/qibla-aligned.mp3" preload="auto"></audio>

        <div className='flex flex-col gap-2'>
            <div className='flex items-center justify-center gap-2 text-lg font-semibold text-foreground'>
                <MapPin className="h-5 w-5 text-primary"/>
                <p>{settings.location?.city || 'Unknown Location'}</p>
            </div>
             {isAligned ? (
                <div className="flex items-center justify-center gap-2 text-2xl font-bold text-green-500 animate-pulse">
                    <CheckCircle />
                    <p>Perfect Alignment!</p>
                </div>
            ) : (
                <p className="text-2xl font-bold text-muted-foreground">
                    {distance > 0 ? `${distance.toFixed(0)} KM to Ka'bah` : 'Calculating...'}
                </p>
            )}
        </div>

        <div className="relative w-72 h-72 md:w-80 md:h-80">
            {/* The static marker at the top */}
            <div 
                className='absolute -top-3 left-1/2 -translate-x-1/2 flex flex-col items-center z-10'
                style={{
                    transform: `translateX(-50%) rotate(${qiblaDirection - (heading ?? 0)}deg)`,
                    transformOrigin: '50% 160px', // Center of compass
                    transition: 'transform 0.2s linear'
                }}
            >
                <div className='w-8 h-8 rounded-full bg-white dark:bg-zinc-800 border-2 border-gray-200 dark:border-zinc-700 flex items-center justify-center shadow-lg'>
                     <Image src="/kaaba-logo.png" alt="Kaaba" width={20} height={20} />
                </div>
                 <div className='w-0 h-0 border-x-4 border-x-transparent border-t-[8px] border-t-orange-500 mt-1' />
            </div>

            {/* The rotating compass dial */}
            <div 
                className='w-full h-full transition-transform duration-200 ease-linear'
                style={{ transform: `rotate(${-heading}deg)`}}
            >
                <div className="relative w-full h-full border-[3px] border-orange-200 dark:border-orange-800/50 rounded-full">
                    {/* Cardinal and intercardinal markers */}
                    <span className="absolute top-3 left-1/2 -translate-x-1/2 text-2xl font-bold">N</span>
                    <span className="absolute bottom-3 left-1/2 -translate-x-1/2 text-2xl font-bold">S</span>
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-2xl font-bold">W</span>
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-2xl font-bold">E</span>

                    <div className="absolute top-1/2 left-1/2 w-3 h-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-300 dark:bg-orange-700/50" style={{ transform: 'translateX(100px) rotate(45deg) translateX(-100px) ' }} />
                    <div className="absolute top-1/2 left-1/2 w-3 h-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-300 dark:bg-orange-700/50" style={{ transform: 'translateX(100px) rotate(135deg) translateX(-100px) ' }} />
                    <div className="absolute top-1/2 left-1/2 w-3 h-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-300 dark:bg-orange-700/50" style={{ transform: 'translateX(100px) rotate(225deg) translateX(-100px) ' }} />
                    <div className="absolute top-1/2 left-1/2 w-3 h-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-300 dark:bg-orange-700/50" style={{ transform: 'translateX(100px) rotate(315deg) translateX(-100px) ' }} />
                </div>
            </div>
            
            {/* The static center needle */}
            <div className="absolute inset-0 flex justify-center items-center">
                 <div 
                    className="w-4 h-24 bg-orange-500 rounded-t-full" 
                    style={{ 
                        clipPath: 'polygon(50% 0, 100% 100%, 0 100%)',
                        transform: 'translateY(-50%)'
                    }}
                 />
                 <div className="absolute w-8 h-8 bg-orange-500 rounded-full border-2 border-white dark:border-zinc-800 shadow-inner" />
            </div>

        </div>

        {error && (
             <Alert variant="destructive" className="text-left">
                <Compass className="h-4 w-4" />
                <AlertTitle>Sensor Error</AlertTitle>
                <AlertDescription>{error} <Button variant="link" className="p-0 h-auto" onClick={requestPermissions}>Try again</Button></AlertDescription>
            </Alert>
        )}
        
        <div className="flex flex-col gap-4 p-4 rounded-lg bg-accent/50 w-full">
            <p className="text-lg font-semibold">
                Qibla is at <span className="font-bold text-primary">{qiblaDirection.toFixed(1)}°</span> from North
            </p>
             <div className="flex items-center justify-between">
                <Label htmlFor="sound-switch" className="flex items-center gap-2">
                    {settings.qiblaSound ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
                    Alignment Sound
                </Label>
                <Switch
                    id="sound-switch"
                    checked={settings.qiblaSound}
                    onCheckedChange={(checked) => updateSettings({ qiblaSound: checked })}
                    aria-label={settings.qiblaSound ? "Disable alignment sound" : "Enable alignment sound"}
                />
            </div>
        </div>

         <LocationDialog isOpen={isLocationModalOpen} onOpenChange={setIsLocationModalOpen} {...{handleGeolocation, manualLocation, setManualLocation, handleManualLocationSubmit}}/>
    </div>
  );
}


function LocationDialog({ isOpen, onOpenChange, handleGeolocation, manualLocation, setManualLocation, handleManualLocationSubmit }: {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    handleGeolocation: (silentFail?: boolean) => void;
    manualLocation: { lat: string, lon: string };
    setManualLocation: (loc: { lat: string, lon: string }) => void;
    handleManualLocationSubmit: () => void;
}) {
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Set Your Location</DialogTitle>
                    <DialogDescription>
                        For an accurate Qibla direction, please enable location services or enter your coordinates manually.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                    <Button onClick={() => handleGeolocation(false)} className="w-full">
                        <LocateFixed className="mr-2 h-4 w-4" />
                        Use My Current Location
                    </Button>
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-background px-2 text-muted-foreground">
                                OR
                            </span>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                            <Label htmlFor="lat">Latitude</Label>
                            <Input
                                id="lat"
                                placeholder="e.g., 34.0522"
                                value={manualLocation.lat}
                                onChange={(e) => setManualLocation({ ...manualLocation, lat: e.target.value })}
                            />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="lon">Longitude</Label>
                            <Input
                                id="lon"
                                placeholder="e.g., -118.2437"
                                value={manualLocation.lon}
                                onChange={(e) => setManualLocation({ ...manualLocation, lon: e.target.value })}
                            />
                        </div>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleManualLocationSubmit}>Save</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
    

    

    

    
