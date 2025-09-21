
// A simple implementation of Hijri Date, as the library has CJS/ESM issues with Next.js
import i18n from 'moment-hijri';

i18n.locale('en');

class HijriDate {
  private date: Date;
  private hijriMonths = [
    'Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani',
    'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', 'Shaban',
    'Ramadan', 'Shawwal', 'Dhu al-Qidah', 'Dhu al-Hijjah'
  ];

  constructor(gregorianDate: Date) {
    this.date = gregorianDate;
  }

  // This is a very rough approximation and not astronomically accurate.
  // For a real application, a more robust library or API would be necessary.
  private toHijri() {
    const epoch = new Date(622, 6, 16).getTime();
    const current = this.date.getTime();
    const days = (current - epoch) / (1000 * 60 * 60 * 24);
    const lunarYear = 354.367;
    const year = Math.floor(days / lunarYear) + 1;
    let daysInYear = days % lunarYear;
    
    let month = 0;
    const monthLengths = [30, 29, 30, 29, 30, 29, 30, 29, 30, 29, 30, 29];
    if (year % 30 === 2 || year % 30 === 5 || year % 30 === 7 || year % 30 === 10 || year % 30 === 13 || year % 30 === 16 || year % 30 === 18 || year % 30 === 21 || year % 30 === 24 || year % 30 === 26 || year % 30 === 29) {
      monthLengths[11] = 30; // Leap year
    }

    for (let i = 0; i < 12; i++) {
        if (daysInYear > monthLengths[i]) {
            daysInYear -= monthLengths[i];
            month++;
        } else {
            break;
        }
    }
    
    const day = Math.floor(daysInYear) + 1;

    return {
        year: year,
        month: month,
        day: day,
        monthName: this.hijriMonths[month]
    };
  }

  toFormat(formatStr: string): string {
    const h = this.toHijri();
    return formatStr
      .replace('d', String(h.day))
      .replace('MMMM', h.monthName)
      .replace('yyyy', String(h.year));
  }
}


export function getHijriDate(date: Date): string {
  const hijri = new HijriDate(date);
  return hijri.toFormat('d MMMM yyyy');
}

export function isRamadan(date: Date): boolean {
    return i18n(date).iMonth() + 1 === 9;
}

export function getCountdownToRamadan(date: Date): number {
    const hijri = i18n(date);
    const currentHijriYear = hijri.iYear();
    
    // Ramadan of the current Hijri year
    let nextRamadan = i18n(`${currentHijriYear}/9/1`, 'iYYYY/iM/iD');

    // If Ramadan for this year has already passed
    if (hijri.isAfter(nextRamadan)) {
        nextRamadan = i18n(`${currentHijriYear + 1}/9/1`, 'iYYYY/iM/iD');
    }

    const today = i18n(date).startOf('day');
    const daysUntilRamadan = nextRamadan.diff(today, 'days');

    return daysUntilRamadan;
}


export function getRamadanSchedule() {
    // This function will need a more robust implementation for accurate Ramadan dates.
    // For now, it will return a placeholder schedule.
    const schedule = [];
    const today = new Date();
    const currentYear = today.getFullYear();
    // This is an approximation for Ramadan start date.
    // A real implementation should use a verified source.
    const ramadanStartDate = new Date(currentYear, 2, 11); // Approx March 11

    for (let i = 0; i < 30; i++) {
        const date = new Date(ramadanStartDate.getTime() + i * 24 * 60 * 60 * 1000);
        const hijri = new HijriDate(date);
        
        schedule.push({
            day: i + 1,
            gregorian: date,
            hijriString: hijri.toFormat('d MMMM'),
            isToday: today.toDateString() === date.toDateString()
        });
    }
    
    return schedule;
}
