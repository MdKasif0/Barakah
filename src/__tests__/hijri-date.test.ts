import { getHijriDate, isRamadan, getCountdownToRamadan, getRamadanSchedule } from '@/lib/hijri-date';

describe('Hijri date helpers', () => {
    it('converts Gregorian dates using the Umm al-Qura calendar', () => {
        // Cross-checked with the Aladhan gToH API.
        expect(getHijriDate(new Date(2026, 11, 4))).toBe('24 Jumada al-Akhirah 1448');
    });

    it('detects Ramadan', () => {
        expect(isRamadan(new Date(2026, 1, 20))).toBe(true);
        expect(isRamadan(new Date(2026, 11, 4))).toBe(false);
    });

    it('counts days until the next Ramadan', () => {
        // 1 Ramadan 1448 is 8 February 2027.
        expect(getCountdownToRamadan(new Date(2026, 11, 4))).toBe(66);
        expect(getCountdownToRamadan(new Date(2027, 1, 7))).toBe(1);
    });

    it('builds a Ramadan schedule that stays inside Ramadan', () => {
        const schedule = getRamadanSchedule();
        expect(schedule.length).toBeGreaterThanOrEqual(29);
        expect(schedule.length).toBeLessThanOrEqual(30);
        expect(schedule.every(day => isRamadan(day.gregorian))).toBe(true);
        expect(schedule[0].hijriString).toBe('1 Ramadan');
    });
});
