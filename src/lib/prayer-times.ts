import { add, format, parse } from 'date-fns';
import type { PrayerTimes, PrayerName } from './types';
import { PRAYER_NAMES } from './constants';
// import * as adhan from 'adhan';

// Mock adhan library
const adhan = {
    CalculationMethod: {
        MWL: () => ({}),
        ISNA: () => ({}),
        Egypt: () => ({}),
        Makkah: () => ({}),
        Karachi: () => ({}),
    },
    Coordinates: class {
        constructor(lat: number, lon: number) {}
    },
    PrayerTimes: class {
        fajr: Date;
        sunrise: Date;
        dhuhr: Date;
        asr: Date;
        maghrib: Date;
        isha: Date;

        constructor(coordinates: any, date: Date, params: any) {
            const now = new Date();
            this.fajr = new Date(now.getTime() + 5 * 60 * 60 * 1000);
            this.sunrise = new Date(now.getTime() + 6 * 60 * 60 * 1000);
            this.dhuhr = new Date(now.getTime() + 12 * 60 * 60 * 1000);
            this.asr = new Date(now.getTime() + 15 * 60 * 60 * 1000);
            this.maghrib = new Date(now.getTime() + 18 * 60 * 60 * 1000);
            this.isha = new Date(now.getTime() + 19 * 60 * 60 * 1000);
        }
    }
};


export function getPrayerTimes(date: Date, coordinates: { latitude: number; longitude: number }, method: string): PrayerTimes {
  const params = adhan.CalculationMethod[method as keyof typeof adhan.CalculationMethod]();
  const prayerTimes = new adhan.PrayerTimes(
    new adhan.Coordinates(coordinates.latitude, coordinates.longitude),
    date,
    params
  );

  return {
    Fajr: format(prayerTimes.fajr, 'HH:mm'),
    Sunrise: format(prayerTimes.sunrise, 'HH:mm'),
    Dhuhr: format(prayerTimes.dhuhr, 'HH:mm'),
    Asr: format(prayerTimes.asr, 'HH:mm'),
    Maghrib: format(prayerTimes.maghrib, 'HH:mm'),
    Isha: format(prayerTimes.isha, 'HH:mm'),
  };
}

export function getNextPrayer(prayerTimes: PrayerTimes) {
  const now = new Date();
  
  for (const prayer of PRAYER_NAMES) {
    if (prayer === 'Sunrise') continue;

    const prayerTimeStr = prayerTimes[prayer];
    if (!prayerTimeStr) continue;

    const prayerDateTime = parse(prayerTimeStr, 'HH:mm', now);

    if (now < prayerDateTime) {
      return { name: prayer, time: prayerDateTime };
    }
  }

  // If all prayers for today are done, the next prayer is Fajr of the next day.
  const fajrTime = prayerTimes['Fajr'];
  const fajrDateTime = add(parse(fajrTime, 'HH:mm', new Date()), { days: 1 });
  return { name: 'Fajr' as PrayerName, time: fajrDateTime };
}
