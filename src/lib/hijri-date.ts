
// Hijri (Umm al-Qura) date helpers backed by moment-hijri.
import momentHijri from 'moment-hijri';

momentHijri.locale('en');

const HIJRI_MONTHS = [
  'Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani',
  'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', 'Shaban',
  'Ramadan', 'Shawwal', 'Dhu al-Qidah', 'Dhu al-Hijjah',
];

const RAMADAN_MONTH_INDEX = 8; // 0-based (Ramadan is the 9th month)

function formatHijri(date: Date, includeYear: boolean): string {
  const m = momentHijri(date);
  const day = m.iDate();
  const monthName = HIJRI_MONTHS[m.iMonth()];
  return includeYear ? `${day} ${monthName} ${m.iYear()}` : `${day} ${monthName}`;
}

export function getHijriDate(date: Date): string {
  return formatHijri(date, true);
}

export function isRamadan(date: Date): boolean {
  return momentHijri(date).iMonth() === RAMADAN_MONTH_INDEX;
}

/** Start (1 Ramadan) of the given Hijri year, as a Gregorian Date. */
function getRamadanStart(hijriYear: number): Date {
  return momentHijri(`${hijriYear}/9/1`, 'iYYYY/iM/iD').toDate();
}

export function getCountdownToRamadan(date: Date): number {
  const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const hijriYear = momentHijri(today).iYear();
  let nextRamadan = getRamadanStart(hijriYear);

  // If this year's Ramadan has already started, count to next year's.
  if (today >= nextRamadan) {
    nextRamadan = getRamadanStart(hijriYear + 1);
  }

  return Math.round((nextRamadan.getTime() - today.getTime()) / (24 * 60 * 60 * 1000));
}

/**
 * The 29/30 days of the current Ramadan, or the upcoming one if it is not
 * Ramadan right now. Dates follow the Umm al-Qura calendar; local moon
 * sighting may shift them by a day.
 */
export function getRamadanSchedule() {
  const today = new Date();
  const todayHijri = momentHijri(today);
  const hijriYear =
    todayHijri.iMonth() > RAMADAN_MONTH_INDEX ? todayHijri.iYear() + 1 : todayHijri.iYear();

  const start = getRamadanStart(hijriYear);
  const schedule = [];

  for (let i = 0; i < 30; i++) {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    // Stop when the month rolls over into Shawwal (29-day Ramadan).
    if (momentHijri(date).iMonth() !== RAMADAN_MONTH_INDEX) break;

    schedule.push({
      day: i + 1,
      gregorian: date,
      hijriString: formatHijri(date, false),
      isToday: today.toDateString() === date.toDateString(),
    });
  }

  return schedule;
}
