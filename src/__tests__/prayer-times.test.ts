import { getPrayerTimes, getNextPrayer, getAladhanMethodId } from '@/lib/prayer-times';
import type { PrayerTimes } from '@/lib/types';

const mockPrayerTimes: PrayerTimes = {
    Fajr: '05:15',
    Sunrise: '06:30',
    Dhuhr: '12:45',
    Asr: '16:15',
    Maghrib: '19:00',
    Isha: '20:15',
};

const at = (hours: number, minutes: number) => new Date(2024, 8, 15, hours, minutes);

describe('Prayer Time Calculations', () => {
    const testLocation = { latitude: 34.0522, longitude: -118.2437 }; // Los Angeles
    const testDate = new Date(2024, 8, 15);

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('maps calculation method names to Aladhan method ids', () => {
        expect(getAladhanMethodId('MWL')).toBe(3);
        expect(getAladhanMethodId('ISNA')).toBe(2);
        expect(getAladhanMethodId('Egypt')).toBe(5);
        expect(getAladhanMethodId('Makkah')).toBe(4);
        expect(getAladhanMethodId('Karachi')).toBe(1);
        expect(getAladhanMethodId('unknown')).toBe(2);
    });

    it('requests the numeric method id and returns the timings', async () => {
        const fetchMock = jest.fn().mockResolvedValue({
            ok: true,
            json: async () => ({ code: 200, data: { timings: { ...mockPrayerTimes, Sunset: '19:00' } } }),
        });
        global.fetch = fetchMock as unknown as typeof fetch;

        const prayerTimes = await getPrayerTimes(testDate, testLocation, 'MWL');

        expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/timings/15-09-2024?'));
        expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('method=3'));
        expect(prayerTimes).toEqual(mockPrayerTimes);
    });

    it('throws when the API responds with an error', async () => {
        jest.spyOn(console, 'error').mockImplementation(() => {});
        global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 500 }) as unknown as typeof fetch;
        await expect(getPrayerTimes(testDate, testLocation, 'ISNA')).rejects.toThrow('Status: 500');
    });

    it('identifies Fajr as next before dawn', () => {
        expect(getNextPrayer(mockPrayerTimes, at(4, 0)).name).toBe('Fajr');
    });

    it('identifies the next prayer during the day, skipping Sunrise', () => {
        expect(getNextPrayer(mockPrayerTimes, at(6, 0)).name).toBe('Dhuhr');
        expect(getNextPrayer(mockPrayerTimes, at(13, 0)).name).toBe('Asr');
    });

    it("returns tomorrow's Fajr after Isha", () => {
        const now = at(21, 0);
        const next = getNextPrayer(mockPrayerTimes, now);
        expect(next.name).toBe('Fajr');
        expect(next.time.getDate()).toBe(16);
        expect(next.time.getHours()).toBe(5);
        expect(next.time.getMinutes()).toBe(15);
    });
});
