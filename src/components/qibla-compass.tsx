
"use client";

import { useState, useEffect, useRef } from 'react';
import { useSettings } from '@/hooks/use-settings';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Button } from './ui/button';
import { Compass, LocateFixed, MapPin, Navigation } from 'lucide-react';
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

type Location = {
    latitude: number;
    longitude: number;
    city: string;
};


export default function QiblaCompass() {
  const [qiblaDirection, setQiblaDirection] = useState<number>(0);
  const [distance, setDistance] = useState<number>(0);
  const [heading, setHeading] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { settings, updateSettings, isLoaded } = useSettings();
  const { toast } = useToast();
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [manualLocation, setManualLocation] = useState({ lat: "", lon: "" });
  const [isPermissionGranted, setIsPermissionGranted] = useState<boolean | null>(null);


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
    if (isLoaded && settings.location) {
      calculateQibla(settings.location.latitude, settings.location.longitude);
    } else if (isLoaded && !settings.location) {
        setIsLocationModalOpen(true);
    }
  }, [settings.location, isLoaded]);

  const handleOrientation = (event: DeviceOrientationEvent) => {
    // webkitCompassHeading is for iOS
    const compassHeading = (event as any).webkitCompassHeading || (event.alpha === null ? null : (360 - event.alpha));
    
    if (compassHeading !== null) {
      setHeading(compassHeading);
      setError(null);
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
          window.addEventListener('deviceorientation', handleOrientation, true);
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
      // For non-iOS 13+ devices
      window.addEventListener('deviceorientation', handleOrientation, true);
      setIsPermissionGranted(true);
    }
  };

  useEffect(() => {
    // Don't request permissions until user interacts, to avoid browser blocking
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, []);

  const handleManualLocationSubmit = () => {
    const lat = parseFloat(manualLocation.lat);
    const lon = parseFloat(manualLocation.lon);

    if (isNaN(lat) || isNaN(lon)) {
      toast({
        variant: "destructive",
        title: "Invalid Coordinates",
        description: "Please enter valid latitude and longitude.",
      });
      return;
    }

    const newLocation = {
      latitude: lat,
      longitude: lon,
      city: "Manual Location",
    };
    updateSettings({ location: newLocation });
    toast({ title: "Location updated successfully!" });
    setIsLocationModalOpen(false);
  };

  const handleGeolocation = () => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const newLocation = { latitude, longitude, city: "Current Location" };
        updateSettings({ location: newLocation });
        toast({ title: "Location updated successfully!" });
        setIsLocationModalOpen(false);
      },
      (error) => {
        toast({
          variant: "destructive",
          title: "Geolocation Error",
          description: error.message,
        });
      }
    );
  };


  const rotation = heading !== null ? qiblaDirection - heading : 0;
  
  if (!isLoaded) {
    return (
        <div className="flex flex-col items-center justify-center w-full max-w-sm mx-auto text-center gap-8">
            <div className="w-64 h-64 bg-muted rounded-full animate-pulse" />
            <div className="h-6 w-48 bg-muted rounded-md animate-pulse" />
            <div className="h-8 w-32 bg-muted rounded-md animate-pulse" />
        </div>
    )
  }
  
  if (!settings.location) {
    return (
        <>
            <Alert>
                <Compass className="h-4 w-4" />
                <AlertTitle>Location needed</AlertTitle>
                <AlertDescription>
                    Please set your location to use the Qibla compass.
                    <Button variant="link" className="p-0 h-auto ml-1" onClick={() => setIsLocationModalOpen(true)}>Set Location</Button>
                </AlertDescription>
            </Alert>
            <LocationDialog
                isOpen={isLocationModalOpen}
                onOpenChange={setIsLocationModalOpen}
                handleGeolocation={handleGeolocation}
                manualLocation={manualLocation}
                setManualLocation={setManualLocation}
                handleManualLocationSubmit={handleManualLocationSubmit}
            />
        </>
    )
  }

  if (isPermissionGranted === null) {
    return (
        <div className="flex flex-col items-center justify-center text-center gap-4">
            <Compass className="h-16 w-16 text-primary" />
            <h2 className="text-xl font-bold">Qibla Compass</h2>
            <p className="text-muted-foreground max-w-xs">
                To provide an accurate, live compass, we need access to your device's motion and orientation sensors.
            </p>
            <Button onClick={requestPermissions}>Allow Sensor Access</Button>
        </div>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-sm mx-auto text-center gap-8">
        <div className='flex flex-col gap-2'>
            <div className='flex items-center justify-center gap-2 text-lg font-semibold text-foreground'>
                <MapPin className="h-5 w-5 text-primary"/>
                <p>{settings.location.city}</p>
            </div>
            <p className="text-2xl font-bold text-muted-foreground">
                {distance.toFixed(0)} KM to Ka'bah
            </p>
        </div>

        <div className="relative w-64 h-64 md:w-80 md:h-80">
             <div 
                className='w-full h-full bg-muted/30 rounded-full transition-transform duration-200 ease-linear'
                style={{ transform: `rotate(${-heading}deg)`}}
             >
                {/* Compass markings */}
                <div className="absolute inset-0 flex items-center justify-center text-xl font-bold text-foreground">
                    <span className="absolute -top-2">N</span>
                </div>
                <div className="absolute inset-0 flex items-center justify-center text-lg font-semibold text-muted-foreground">
                     <span className="absolute -right-2">E</span>
                </div>
                <div className="absolute inset-0 flex items-center justify-center text-lg font-semibold text-muted-foreground">
                     <span className="absolute -bottom-2">S</span>
                </div>
                <div className="absolute inset-0 flex items-center justify-center text-lg font-semibold text-muted-foreground">
                     <span className="absolute -left-2">W</span>
                </div>
             </div>
             
             <div 
                className='absolute inset-0 flex items-center justify-center transition-transform duration-500 ease-in-out'
                style={{ transform: `rotate(${rotation}deg)`}}
            >
                {/* Needle pointing to Qibla */}
                <div className='relative w-full h-full flex justify-center'>
                    <Navigation className="w-16 h-16 text-primary drop-shadow-lg" />
                </div>
            </div>
        </div>

        {error && (
             <Alert variant="destructive" className="text-left">
                <Compass className="h-4 w-4" />
                <AlertTitle>Sensor Error</AlertTitle>
                <AlertDescription>{error} <Button variant="link" className="p-0 h-auto" onClick={requestPermissions}>Try again</Button></AlertDescription>
            </Alert>
        )}

        <div className='flex flex-col gap-2 p-4 rounded-lg bg-accent/50'>
            <p className="text-lg font-semibold">
                Qibla is at <span className="font-bold text-primary">{qiblaDirection.toFixed(1)}°</span> from North
            </p>
        </div>

         <LocationDialog
            isOpen={isLocationModalOpen}
            onOpenChange={setIsLocationModalOpen}
            handleGeolocation={handleGeolocation}
            manualLocation={manualLocation}
            setManualLocation={setManualLocation}
            handleManualLocationSubmit={handleManualLocationSubmit}
        />
    </div>
  );
}


function LocationDialog({ isOpen, onOpenChange, handleGeolocation, manualLocation, setManualLocation, handleManualLocationSubmit }: {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    handleGeolocation: () => void;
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
                        Allow access to your location for accurate Qibla direction, or enter coordinates manually.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                    <Button onClick={handleGeolocation} className="w-full">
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

    