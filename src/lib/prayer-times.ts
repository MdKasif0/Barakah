import { add, format, parse } from 'date-fns';
import type { PrayerTimes, PrayerName } from './types';
import { PRAYER_NAMES } from './constants';

// This is a mock function. In a real app, you would use a library like adhan.js
// with the user's coordinates and selected calculation method.
export function getPrayerTimes(date: Date, coordinates: { latitude: number; longitude: number }): PrayerTimes {
  // Mock times for demonstration.
  return {
    Fajr: '04:30',
    Sunrise: '06:00',
    Dhuhr: '12:30',
    Asr: '16:15',
    Maghrib: '19:00',
    Isha: '20:30',
  };
}

export function getNextPrayer(prayerTimes: PrayerTimes) {
  const now = new Date();
  const currentTime = format(now, 'HH:mm');

  for (const prayer of PRAYER_NAMES) {
    if (prayer === 'Sunrise') continue; // Sunrise is not a formal prayer

    const prayerTime = prayerTimes[prayer];
    if (currentTime < prayerTime) {
      const prayerDateTime = parse(prayerTime, 'HH:mm', new Date());
      return { name: prayer, time: prayerDateTime };
    }
  }

  // If all prayers for today are done, the next prayer is Fajr of the next day.
  const fajrTime = prayerTimes['Fajr'];
  const fajrDateTime = add(parse(fajrTime, 'HH:mm', new Date()), { days: 1 });
  return { name: 'Fajr' as PrayerName, time: fajrDateTime };
}
