"use client";

import { useSettings } from "@/hooks/use-settings";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Switch } from "./ui/switch";
import { CALCULATION_METHODS } from "@/lib/constants";
import { Skeleton } from "./ui/skeleton";

export default function SettingsPanel() {
  const { settings, updateSettings, isLoaded } = useSettings();

  if (!isLoaded) {
    return (
        <div className="max-w-md mx-auto space-y-6">
            <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="h-4 w-48 mt-2" />
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                    <div className="flex items-center justify-between">
                         <Skeleton className="h-4 w-28" />
                         <Skeleton className="h-6 w-11 rounded-full" />
                    </div>
                </CardContent>
            </Card>
        </div>
    );
  }

  return (
    <div className="max-w-md mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Prayer Times</CardTitle>
          <CardDescription>Adjust how prayer times are calculated.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="calc-method">Calculation Method</Label>
            <Select
              value={settings.calculationMethod}
              onValueChange={(value) => updateSettings({ calculationMethod: value })}
            >
              <SelectTrigger id="calc-method">
                <SelectValue placeholder="Select a method" />
              </SelectTrigger>
              <SelectContent>
                {CALCULATION_METHODS.map(method => (
                  <SelectItem key={method.value} value={method.value}>
                    {method.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Notifications</CardTitle>
          <CardDescription>Manage audio alerts for prayers.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <Label htmlFor="adhan-audio" className="flex flex-col space-y-1">
              <span>Adhan Audio</span>
              <span className="font-normal leading-snug text-muted-foreground">
                Play the call to prayer at prayer times.
              </span>
            </Label>
            <Switch
              id="adhan-audio"
              checked={settings.adhanAudio}
              onCheckedChange={(checked) => updateSettings({ adhanAudio: checked })}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
