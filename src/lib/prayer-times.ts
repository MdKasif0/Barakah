

import { add, format, parse } from 'date-fns';
import type { PrayerTimes, PrayerName } from './types';
import { PRAYER_NAMES, CALCULATION_METHODS, DEFAULT_CALCULATION_METHOD_ID } from './constants';

/**
 * The Aladhan API only understands numeric method ids. Any other value is
 * silently treated as its default (ISNA), so map our setting names to ids.
 */
export function getAladhanMethodId(method: string): number {
  const match = CALCULATION_METHODS.find(m => m.value === method || String(m.aladhanId) === method);
  return match ? match.aladhanId : DEFAULT_CALCULATION_METHOD_ID;
}

export async function getPrayerTimes(date: Date, coordinates: { latitude: number; longitude: number }, method: string): Promise<PrayerTimes> {
  const formattedDate = format(date, 'dd-MM-yyyy');
  const methodId = getAladhanMethodId(method);
  const url = `https://api.aladhan.com/v1/timings/${formattedDate}?latitude=${coordinates.latitude}&longitude=${coordinates.longitude}&method=${methodId}`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch prayer times. Status: ${response.status}`);
    }
    const data = await response.json();

    if (data.code !== 200) {
        throw new Error(data.data || 'Failed to retrieve prayer times from API.');
    }

    const timings = data.data.timings;

    // The API returns times in HH:mm format, which is what we need.
    return {
        Fajr: timings.Fajr,
        Sunrise: timings.Sunrise,
        Dhuhr: timings.Dhuhr,
        Asr: timings.Asr,
        Maghrib: timings.Maghrib,
        Isha: timings.Isha,
    };
  } catch (error) {
    console.error("Error fetching prayer times:", error);
    // Propagate the error to be handled by the UI component.
    throw error;
  }
}

export async function getCityName(latitude: number, longitude: number): Promise<string> {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`;
    try {
        const response = await fetch(url);
        if (!response.ok) {
            return "Current Location";
        }
        const data = await response.json();
        return data.city || data.locality || "Current Location";
    } catch (error) {
        console.error("Error fetching city name:", error);
        return "Current Location";
    }
}


export function getNextPrayer(prayerTimes: PrayerTimes, fromDate: Date = new Date()) {
  const now = fromDate;
  
  for (const prayer of PRAYER_NAMES) {
    if (prayer === 'Sunrise') continue;

    const prayerTimeStr = prayerTimes[prayer as keyof PrayerTimes];
    if (!prayerTimeStr) continue;

    const prayerDateTime = parse(prayerTimeStr, 'HH:mm', now);

    if (now < prayerDateTime) {
      return { name: prayer, time: prayerDateTime };
    }
  }

  // If all prayers for today are done, the next prayer is Fajr of the next day.
  const fajrTime = prayerTimes['Fajr'];
  const fajrDateTime = add(parse(fajrTime, 'HH:mm', now), { days: 1 });
  return { name: 'Fajr' as PrayerName, time: fajrDateTime };
}

export function formatPrayerTime(time: string | undefined, timeFormat: '12h' | '24h'): string {
    if (!time) {
        return "--:--";
    }
    const date = parse(time, 'HH:mm', new Date());
    if (timeFormat === '24h') {
        return format(date, 'HH:mm');
    }
    return format(date, 'h:mm a');
}
