declare module 'moment-hijri' {
  import type { Moment, MomentInput } from 'moment';

  interface HijriMoment extends Moment {
    iYear(): number;
    iMonth(): number;
    iDate(): number;
  }

  interface MomentHijri {
    (input?: MomentInput, format?: string): HijriMoment;
    locale(locale: string): string;
  }

  const momentHijri: MomentHijri;
  export default momentHijri;
}
