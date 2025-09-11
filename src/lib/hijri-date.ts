"use client";

import HijriDate from 'hijri-date/lib/safe';

export function getHijriDate(date: Date): string {
  const hijri = new HijriDate(date);
  return hijri.toFormat('d MMMM yyyy');
}

export function getRamadanSchedule() {
    const today = new Date();
    const year = today.getFullYear();
    const hijriToday = new HijriDate(today);
    const hijriYear = hijriToday.getFullYear();
    
    // Ramadan is the 9th month
    const ramadanStartDate = new HijriDate(hijriYear, 9, 1).toGregorian();
    const ramadanEndDate = new HijriDate(hijriYear, 9, 29).toGregorian(); // Assuming 29 days, can be 30

    // Let's create a schedule for 30 days to be safe
    const schedule = [];
    for (let i = 0; i < 30; i++) {
        const date = new Date(ramadanStartDate.getTime() + i * 24 * 60 * 60 * 1000);
        const hijri = new HijriDate(date);
        
        // Only include days that are in Ramadan
        if(hijri.getMonth() === 9) {
            schedule.push({
                day: i + 1,
                gregorian: date,
                hijri: hijri,
                hijriString: hijri.toFormat('d MMMM'),
                isToday: hijri.getDate() === hijriToday.getDate() && hijri.getMonth() === hijriToday.getMonth() && hijri.getFullYear() === hijriToday.getFullYear()
            });
        }
    }
    
    return schedule;
}
