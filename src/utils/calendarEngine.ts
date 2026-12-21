import {
  BengaliCalendarSystem,
  BengaliDate,
  CalendarDisplayMode,
  CalendarEvent,
  CalendarSettings,
  DisplayLanguage,
  EnrichedDay,
  HijriCalendarSystem,
  HijriDate,
  SimpleDate,
  WeekendPreset,
} from '../types/calendar';

export const BENGALI_MONTHS = [
  { en: 'Boishakh', bn: 'বৈশাখ', ur: 'بیساکھ', ar: 'بيشاك', seasonEn: 'Grishma (Summer)', seasonBn: 'গ্রীষ্ম', seasonUr: 'گرمی', seasonAr: 'الصيف' },
  { en: 'Joishtho', bn: 'জ্যৈষ্ঠ', ur: 'جیٹھ', ar: 'جويشتو', seasonEn: 'Grishma (Summer)', seasonBn: 'গ্রীষ্ম', seasonUr: 'گرمی', seasonAr: 'الصيف' },
  { en: 'Asharh', bn: 'আষাঢ়', ur: 'آساڑھ', ar: 'أشار', seasonEn: 'Barsha (Monsoon)', seasonBn: 'বর্ষা', seasonUr: 'برسات', seasonAr: 'المطر' },
  { en: 'Srabon', bn: 'শ্রাবণ', ur: 'ساون', ar: 'سرابون', seasonEn: 'Barsha (Monsoon)', seasonBn: 'বর্ষা', seasonUr: 'برسات', seasonAr: 'المطر' },
  { en: 'Bhadro', bn: 'ভাদ্র', ur: 'بھادوں', ar: 'بادرو', seasonEn: 'Shorot (Autumn)', seasonBn: 'শরৎ', seasonUr: 'خزاں اوائل', seasonAr: 'الخريف المبكر' },
  { en: 'Ashwin', bn: 'আশ্বিন', ur: 'آسوج', ar: 'أشوين', seasonEn: 'Shorot (Autumn)', seasonBn: 'শরৎ', seasonUr: 'خزاں اوائل', seasonAr: 'الخريف المبكر' },
  { en: 'Kartik', bn: 'কার্তিক', ur: 'کاتک', ar: 'كارتيك', seasonEn: 'Hemonto (Late Autumn)', seasonBn: 'হেমন্ত', seasonUr: 'خزاں', seasonAr: 'الخريف' },
  { en: 'Ogrohayon', bn: 'অগ্রহায়ণ', ur: 'اگہن', ar: 'أوغروهايون', seasonEn: 'Hemonto (Late Autumn)', seasonBn: 'হেমন্ত', seasonUr: 'خزاں', seasonAr: 'الخريف' },
  { en: 'Poush', bn: 'পৌষ', ur: 'پوس', ar: 'بوش', seasonEn: 'Sheet (Winter)', seasonBn: 'শীত', seasonUr: 'سردی', seasonAr: 'الشتاء' },
  { en: 'Magh', bn: 'মাঘ', ur: 'ماگھ', ar: 'ماغ', seasonEn: 'Sheet (Winter)', seasonBn: 'শীত', seasonUr: 'سردی', seasonAr: 'الشتاء' },
  { en: 'Falgun', bn: 'ফাল্গুন', ur: 'پھاگن', ar: 'فالغون', seasonEn: 'Bosonto (Spring)', seasonBn: 'বসন্ত', seasonUr: 'بہار', seasonAr: 'الربيع' },
  { en: 'Chaitra', bn: 'চৈত্র', ur: 'چیت', ar: 'تشايترا', seasonEn: 'Bosonto (Spring)', seasonBn: 'বসন্ত', seasonUr: 'بہار', seasonAr: 'الربيع' },
] as const;

export const HIJRI_MONTHS = [
  { en: 'Muharram', shortEn: 'Muh', bn: 'মহররম', ur: 'محرم الحرام', ar: 'محرم' },
  { en: 'Safar', shortEn: 'Saf', bn: 'সফর', ur: 'صفر المظفر', ar: 'صفر' },
  { en: "Rabi' al-Awwal", shortEn: 'Rab I', bn: 'রবিউল আউয়াল', ur: 'ربیع الاول', ar: 'ربيع الأول' },
  { en: "Rabi' al-Thani", shortEn: 'Rab II', bn: 'রবিউস সানি', ur: 'ربیع الثانی', ar: 'ربيع الآخر' },
  { en: 'Jumada al-Ula', shortEn: 'Jum I', bn: 'জমাদিউল আউয়াল', ur: 'جمادی الاولیٰ', ar: 'جمادى الأولى' },
  { en: 'Jumada al-Akhirah', shortEn: 'Jum II', bn: 'জমাদিউস সানি', ur: 'جمادی الثانیہ', ar: 'جمادى الآخرة' },
  { en: 'Rajab', shortEn: 'Raj', bn: 'রজব', ur: 'رجب المرجب', ar: 'رجب' },
  { en: "Sha'ban", shortEn: 'Sha', bn: 'শাবান', ur: 'شعبان المعظم', ar: 'شعبان' },
  { en: 'Ramadan', shortEn: 'Ram', bn: 'রমজান', ur: 'رمضان المبارک', ar: 'رمضان' },
  { en: 'Shawwal', shortEn: 'Shw', bn: 'শাওয়াল', ur: 'شوال المکرم', ar: 'شوال' },
  { en: "Dhu al-Qi'dah", shortEn: 'Dhu Q', bn: 'জিলকদ', ur: 'ذوالقعدۃ', ar: 'ذو القعدة' },
  { en: 'Dhu al-Hijjah', shortEn: 'Dhu H', bn: 'জিলহজ', ur: 'ذوالحجۃ', ar: 'ذو الحجة' },
] as const;

export const GREGORIAN_MONTHS = [
  { en: 'January', shortEn: 'Jan', bn: 'জানুয়ারি', ur: 'جنوری', ar: 'يناير' },
  { en: 'February', shortEn: 'Feb', bn: 'ফেব্রুয়ারি', ur: 'فروری', ar: 'فبراير' },
  { en: 'March', shortEn: 'Mar', bn: 'মার্চ', ur: 'مارچ', ar: 'مارس' },
  { en: 'April', shortEn: 'Apr', bn: 'এপ্রিল', ur: 'اپریل', ar: 'أبريل' },
  { en: 'May', shortEn: 'May', bn: 'মে', ur: 'مئی', ar: 'مايو' },
  { en: 'June', shortEn: 'Jun', bn: 'জুন', ur: 'جون', ar: 'يونيو' },
  { en: 'July', shortEn: 'Jul', bn: 'জুলাই', ur: 'جولائی', ar: 'يوليو' },
  { en: 'August', shortEn: 'Aug', bn: 'আগস্ট', ur: 'اگست', ar: 'أغسطس' },
  { en: 'September', shortEn: 'Sep', bn: 'সেপ্টেম্বর', ur: 'ستمبر', ar: 'سبتمبر' },
  { en: 'October', shortEn: 'Oct', bn: 'অক্টোবর', ur: 'اکتوبر', ar: 'أكتوبر' },
  { en: 'November', shortEn: 'Nov', bn: 'নভেম্বর', ur: 'نومبر', ar: 'نوفمبر' },
  { en: 'December', shortEn: 'Dec', bn: 'ডিসেম্বর', ur: 'دسمبر', ar: 'ديسمبر' },
] as const;

export const WEEKDAYS = [
  { en: 'Sunday', shortEn: 'Sun', bn: 'রবিবার', shortBn: 'রবি', ur: 'اتوار', shortUr: 'اتوار', ar: 'الأحد', shortAr: 'أحد' },
  { en: 'Monday', shortEn: 'Mon', bn: 'সোমবার', shortBn: 'সোম', ur: 'پیر', shortUr: 'پیر', ar: 'الإثنين', shortAr: 'إثنين' },
  { en: 'Tuesday', shortEn: 'Tue', bn: 'মঙ্গলবার', shortBn: 'মঙ্গল', ur: 'منگل', shortUr: 'منگل', ar: 'الثلاثاء', shortAr: 'ثلاثاء' },
  { en: 'Wednesday', shortEn: 'Wed', bn: 'বুধবার', shortBn: 'বুধ', ur: 'بدھ', shortUr: 'بدھ', ar: 'الأربعاء', shortAr: 'أربعاء' },
  { en: 'Thursday', shortEn: 'Thu', bn: 'বৃহস্পতিবার', shortBn: 'বৃহঃ', ur: 'جمعرات', shortUr: 'جمعرات', ar: 'الخميس', shortAr: 'خميس' },
  { en: 'Friday', shortEn: 'Fri', bn: 'শুক্রবার', shortBn: 'শুক্র', ur: 'جمعہ', shortUr: 'جمعہ', ar: 'الجمعة', shortAr: 'جمعة' },
  { en: 'Saturday', shortEn: 'Sat', bn: 'শনিবার', shortBn: 'শনি', ur: 'ہفتہ', shortUr: 'ہفتہ', ar: 'السبت', shortAr: 'سبت' },
] as const;

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toBengaliDigits(input: number | string): string {
  return String(input).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

export function toArabicDigits(input: number | string): string {
  return String(input).replace(/\d/g, (d) => AR_DIGITS[Number(d)]);
}

export function formatNum(input: number | string, lang: DisplayLanguage): string {
  if (lang === 'bn') return toBengaliDigits(input);
  if (lang === 'ar' || lang === 'ur') return toArabicDigits(input);
  return String(input);
}

export function getEffectiveLang(settings: CalendarSettings): DisplayLanguage {
  if (settings.calendarMode === 'english') return 'en';
  if (settings.calendarMode === 'bengali') return 'bn';
  if (settings.calendarMode === 'arabic') return 'ar';
  return settings.language;
}

export function getEventTitle(event: CalendarEvent, settings: CalendarSettings): string {
  const lang = getEffectiveLang(settings);
  if (lang === 'bn') return event.titleBn || event.titleEn;
  if (lang === 'ar' || lang === 'ur') return event.titleAr || event.titleEn;
  return event.titleEn;
}

export function getWeekdayLabel(
  wdIndex: number,
  settings: CalendarSettings,
  short = false
): string {
  const wd = WEEKDAYS[wdIndex];
  const lang = getEffectiveLang(settings);
  if (lang === 'bn') return short ? wd.shortBn : wd.bn;
  if (lang === 'ur') return short ? wd.shortUr : wd.ur;
  if (lang === 'ar') return short ? wd.shortAr : wd.ar;
  return short ? wd.shortEn : wd.en;
}

export function isGregorianLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getDaysInGregorianMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0, 12, 0, 0)).getUTCDate();
}

export function toIsoDate(d: SimpleDate): string {
  return `${String(d.year).padStart(4, '0')}-${String(d.month).padStart(2, '0')}-${String(d.day).padStart(2, '0')}`;
}

export function parseIsoDate(iso: string): SimpleDate | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12) return null;
  const maxDay = getDaysInGregorianMonth(year, month);
  if (day < 1 || day > maxDay) return null;
  return { year, month, day };
}

export function getTodaySimpleDate(timeZone?: string): SimpleDate {
  const now = new Date();
  if (timeZone) {
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).formatToParts(now);
      const y = Number(parts.find((p) => p.type === 'year')?.value);
      const m = Number(parts.find((p) => p.type === 'month')?.value);
      const d = Number(parts.find((p) => p.type === 'day')?.value);
      if (y && m && d) {
        return { year: y, month: m, day: d };
      }
    } catch {
      // Fall back to local browser time
    }
  }
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  };
}

export function addDays(d: SimpleDate, deltaDays: number): SimpleDate {
  const utc = new Date(Date.UTC(d.year, d.month - 1, d.day + deltaDays, 12, 0, 0));
  return {
    year: utc.getUTCFullYear(),
    month: utc.getUTCMonth() + 1,
    day: utc.getUTCDate(),
  };
}

export function getDayOfWeek(d: SimpleDate): number {
  return new Date(Date.UTC(d.year, d.month - 1, d.day, 12, 0, 0)).getUTCDay();
}

export function isWeekendDay(dayOfWeek: number, preset: WeekendPreset): boolean {
  if (preset === 'fri-sat') return dayOfWeek === 5 || dayOfWeek === 6;
  if (preset === 'sat-sun') return dayOfWeek === 0 || dayOfWeek === 6;
  return dayOfWeek === 5;
}

export function gregorianToJdn(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

export function jdnToGregorian(jdn: number): SimpleDate {
  const a = jdn + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  const day = e - Math.floor((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * Math.floor(m / 10);
  const year = 100 * b + d - 4800 + Math.floor(m / 10);
  return { year, month, day };
}

export function getBengaliMonthLengths(
  bsYear: number,
  system: BengaliCalendarSystem = 'bangladesh-revised'
): number[] {
  if (system === 'bangladesh-revised') {
    const gregEndYear = bsYear + 594;
    const leap = isGregorianLeapYear(gregEndYear);
    return [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, leap ? 30 : 29, 30];
  }
  const gregStartYear = bsYear + 593;
  const isLongYear = isGregorianLeapYear(gregStartYear);
  return [31, 31, 32, 31, 31, 30, 30, 29, 30, 30, 30, isLongYear ? 31 : 30];
}

function getBengaliYearStartGregorian(
  gregStartYear: number,
  system: BengaliCalendarSystem
): SimpleDate {
  if (system === 'bangladesh-revised') {
    return { year: gregStartYear, month: 4, day: 14 };
  }
  const day = isGregorianLeapYear(gregStartYear) ? 14 : 15;
  return { year: gregStartYear, month: 4, day };
}

export function gregorianToBengali(
  date: SimpleDate,
  system: BengaliCalendarSystem = 'bangladesh-revised',
  offsetDays = 0
): BengaliDate {
  const shifted = offsetDays === 0 ? date : addDays(date, offsetDays);
  const targetJdn = gregorianToJdn(shifted.year, shifted.month, shifted.day);
  let startGreg = getBengaliYearStartGregorian(shifted.year, system);
  let startJdn = gregorianToJdn(startGreg.year, startGreg.month, startGreg.day);

  if (targetJdn < startJdn) {
    startGreg = getBengaliYearStartGregorian(shifted.year - 1, system);
    startJdn = gregorianToJdn(startGreg.year, startGreg.month, startGreg.day);
  }

  const bsYear = startGreg.year - 593;
  const lengths = getBengaliMonthLengths(bsYear, system);
  let offset = targetJdn - startJdn;

  let monthIdx = 0;
  while (monthIdx < 11 && offset >= lengths[monthIdx]) {
    offset -= lengths[monthIdx];
    monthIdx += 1;
  }

  const monthInfo = BENGALI_MONTHS[monthIdx];
  return {
    year: bsYear,
    month: monthIdx + 1,
    day: offset + 1,
    monthNameEn: monthInfo.en,
    monthNameBn: monthInfo.bn,
    monthNameUr: monthInfo.ur,
    monthNameAr: monthInfo.ar,
    seasonEn: monthInfo.seasonEn,
    seasonBn: monthInfo.seasonBn,
  };
}

export function bengaliToGregorian(
  bsYear: number,
  bsMonth: number,
  bsDay: number,
  system: BengaliCalendarSystem = 'bangladesh-revised',
  offsetDays = 0
): SimpleDate {
  const clampedMonth = Math.max(1, Math.min(12, bsMonth));
  const lengths = getBengaliMonthLengths(bsYear, system);
  const clampedDay = Math.max(1, Math.min(lengths[clampedMonth - 1], bsDay));

  const gregStartYear = bsYear + 593;
  const startGreg = getBengaliYearStartGregorian(gregStartYear, system);
  const startJdn = gregorianToJdn(startGreg.year, startGreg.month, startGreg.day);

  let daysElapsed = clampedDay - 1;
  for (let i = 0; i < clampedMonth - 1; i++) {
    daysElapsed += lengths[i];
  }

  return jdnToGregorian(startJdn + daysElapsed - offsetDays);
}

export function jdnToTabularHijri(jdn: number): { year: number; month: number; day: number } {
  const l1 = jdn - 1948440 + 10632;
  const n = Math.floor((l1 - 1) / 10631);
  const l2 = l1 - 10631 * n + 354;
  const j =
    Math.floor((10985 - l2) / 5316) * Math.floor((50 * l2) / 17719) +
    Math.floor(l2 / 5670) * Math.floor((43 * l2) / 15238);
  const l3 =
    l2 -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const month = Math.floor((24 * l3) / 709);
  const day = l3 - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  return { year, month, day };
}

export function tabularHijriToJdn(year: number, month: number, day: number): number {
  return (
    Math.floor((11 * year + 3) / 30) +
    354 * year +
    30 * month -
    Math.floor((month - 1) / 2) +
    day +
    1948440 -
    385
  );
}

let umalquraFormatter: Intl.DateTimeFormat | null = null;
let umalquraSupported: boolean | null = null;

function getUmalquraFormatter(): Intl.DateTimeFormat | null {
  if (umalquraSupported === false) return null;
  if (umalquraFormatter) return umalquraFormatter;
  try {
    const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    });
    const parts = fmt.formatToParts(new Date(Date.UTC(2025, 0, 1, 12, 0, 0)));
    const y = Number(parts.find((p) => p.type === 'year')?.value);
    if (!Number.isNaN(y) && y > 1300 && y < 1600) {
      umalquraFormatter = fmt;
      umalquraSupported = true;
      return fmt;
    }
    umalquraSupported = false;
    return null;
  } catch {
    umalquraSupported = false;
    return null;
  }
}

export function gregorianToHijri(
  date: SimpleDate,
  system: HijriCalendarSystem = 'umalqura',
  offsetDays = 0
): HijriDate {
  const shifted = offsetDays === 0 ? date : addDays(date, offsetDays);
  let year: number;
  let month: number;
  let day: number;

  const fmt = system === 'umalqura' ? getUmalquraFormatter() : null;
  if (fmt) {
    const utc = new Date(Date.UTC(shifted.year, shifted.month - 1, shifted.day, 12, 0, 0));
    const parts = fmt.formatToParts(utc);
    const yStr = parts.find((p) => p.type === 'year')?.value ?? '';
    const mStr = parts.find((p) => p.type === 'month')?.value ?? '';
    const dStr = parts.find((p) => p.type === 'day')?.value ?? '';
    year = parseInt(yStr.replace(/\D/g, ''), 10);
    month = parseInt(mStr.replace(/\D/g, ''), 10);
    day = parseInt(dStr.replace(/\D/g, ''), 10);

    if (Number.isNaN(year) || Number.isNaN(month) || Number.isNaN(day) || month < 1 || month > 12) {
      const fallback = jdnToTabularHijri(gregorianToJdn(shifted.year, shifted.month, shifted.day));
      year = fallback.year;
      month = fallback.month;
      day = fallback.day;
    }
  } else {
    const res = jdnToTabularHijri(gregorianToJdn(shifted.year, shifted.month, shifted.day));
    year = res.year;
    month = res.month;
    day = res.day;
  }

  const info = HIJRI_MONTHS[Math.max(0, Math.min(11, month - 1))];
  return {
    year,
    month,
    day,
    monthNameEn: info.en,
    monthNameBn: info.bn,
    monthNameUr: info.ur,
    monthNameAr: info.ar,
  };
}

export function hijriToGregorian(
  hYear: number,
  hMonth: number,
  hDay: number,
  system: HijriCalendarSystem = 'umalqura',
  offsetDays = 0
): SimpleDate {
  const clampedMonth = Math.max(1, Math.min(12, hMonth));
  const clampedDay = Math.max(1, Math.min(30, hDay));
  const approxJdn = tabularHijriToJdn(hYear, clampedMonth, clampedDay);
  const approxGreg = jdnToGregorian(approxJdn - offsetDays);

  if (system === 'tabular') {
    return approxGreg;
  }

  for (let delta = -4; delta <= 4; delta++) {
    const candidate = addDays(approxGreg, delta);
    const check = gregorianToHijri(candidate, 'umalqura', offsetDays);
    if (check.year === hYear && check.month === clampedMonth && check.day === clampedDay) {
      return candidate;
    }
  }
  return approxGreg;
}

export function doesEventMatchDay(
  event: CalendarEvent,
  gregorian: SimpleDate,
  bengali: BengaliDate,
  hijri: HijriDate,
  settings?: Pick<CalendarSettings, 'hijriSystem' | 'hijriOffset'>
): boolean {
  if (event.specialRule === 'last-friday-ramadan') {
    if (hijri.month !== 9 || getDayOfWeek(gregorian) !== 5) return false;
    const nextFriday = addDays(gregorian, 7);
    const nextHijri = gregorianToHijri(
      nextFriday,
      settings?.hijriSystem ?? 'umalqura',
      settings?.hijriOffset ?? 0
    );
    return nextHijri.month !== 9;
  }
  if (event.recurrence === 'fixed-gregorian') {
    return event.gregorianDate === toIsoDate(gregorian);
  }
  if (event.recurrence === 'annual-gregorian') {
    return event.month === gregorian.month && event.day === gregorian.day;
  }
  if (event.recurrence === 'annual-bengali') {
    return event.month === bengali.month && event.day === bengali.day;
  }
  if (event.recurrence === 'annual-hijri') {
    return event.month === hijri.month && event.day === hijri.day;
  }
  return false;
}

export function formatDateDDMMYYYY(d: SimpleDate): string {
  return `${String(d.day).padStart(2, '0')}/${String(d.month).padStart(2, '0')}/${d.year}`;
}

export function formatShortDateWithDay(
  d: SimpleDate,
  dayOfWeek: number,
  lang: DisplayLanguage
): string {
  const wd = WEEKDAYS[dayOfWeek];
  const m = GREGORIAN_MONTHS[d.month - 1];
  if (lang === 'bn') {
    return `${toBengaliDigits(d.day)} ${m.bn.slice(0, 5)} - ${wd.shortBn}`;
  }
  if (lang === 'ur') {
    return `${toArabicDigits(d.day)} ${m.ur} - ${wd.shortUr}`;
  }
  if (lang === 'ar') {
    return `${toArabicDigits(d.day)} ${m.ar} - ${wd.shortAr}`;
  }
  return `${String(d.day).padStart(2, '0')} ${m.shortEn} - ${wd.shortEn}`;
}

export interface ResolvedEventDate {
  iso: string;
  gregorian: SimpleDate;
  dayOfWeek: number;
  ddmmyyyy: string;
  shortWithDay: string;
  hijri: HijriDate;
  bengali: BengaliDate;
}

/**
 * Resolves exact Gregorian, Weekday, Hijri, and Bengali dates for an event within a given Gregorian year.
 * Automatically updates when settings.hijriOffset or settings.hijriSystem changes.
 */
export function resolveEventDatesForYear(
  event: CalendarEvent,
  year: number,
  settings: CalendarSettings
): ResolvedEventDate[] {
  const results: ResolvedEventDate[] = [];

  if (event.recurrence === 'fixed-gregorian') {
    const parsed = event.gregorianDate ? parseIsoDate(event.gregorianDate) : null;
    if (!parsed || parsed.year !== year) return results;
    const dow = getDayOfWeek(parsed);
    const hijri = gregorianToHijri(parsed, settings.hijriSystem, settings.hijriOffset);
    const bengali = gregorianToBengali(parsed, settings.bengaliSystem, settings.bengaliOffset);
    results.push({
      iso: toIsoDate(parsed),
      gregorian: parsed,
      dayOfWeek: dow,
      ddmmyyyy: formatDateDDMMYYYY(parsed),
      shortWithDay: formatShortDateWithDay(parsed, dow, 'en'),
      hijri,
      bengali,
    });
    return results;
  }

  if (event.recurrence === 'annual-gregorian') {
    const m = event.month ?? 1;
    const maxDay = getDaysInGregorianMonth(year, m);
    const d = Math.min(event.day ?? 1, maxDay);
    const date: SimpleDate = { year, month: m, day: d };
    const dow = getDayOfWeek(date);
    const hijri = gregorianToHijri(date, settings.hijriSystem, settings.hijriOffset);
    const bengali = gregorianToBengali(date, settings.bengaliSystem, settings.bengaliOffset);
    results.push({
      iso: toIsoDate(date),
      gregorian: date,
      dayOfWeek: dow,
      ddmmyyyy: formatDateDDMMYYYY(date),
      shortWithDay: formatShortDateWithDay(date, dow, 'en'),
      hijri,
      bengali,
    });
    return results;
  }

  const daysInYear = isGregorianLeapYear(year) ? 366 : 365;
  let cursor: SimpleDate = { year, month: 1, day: 1 };
  for (let i = 0; i < daysInYear; i++) {
    const bengali = gregorianToBengali(cursor, settings.bengaliSystem, settings.bengaliOffset);
    const hijri = gregorianToHijri(cursor, settings.hijriSystem, settings.hijriOffset);
    if (doesEventMatchDay(event, cursor, bengali, hijri, settings)) {
      const dow = getDayOfWeek(cursor);
      results.push({
        iso: toIsoDate(cursor),
        gregorian: cursor,
        dayOfWeek: dow,
        ddmmyyyy: formatDateDDMMYYYY(cursor),
        shortWithDay: formatShortDateWithDay(cursor, dow, 'en'),
        hijri,
        bengali,
      });
    }
    cursor = addDays(cursor, 1);
  }
  return results;
}

export function buildEnrichedDay(
  date: SimpleDate,
  isCurrentMonth: boolean,
  settings: CalendarSettings,
  events: CalendarEvent[],
  todayIso: string
): EnrichedDay {
  const iso = toIsoDate(date);
  const bengali = gregorianToBengali(date, settings.bengaliSystem, settings.bengaliOffset);
  const hijri = gregorianToHijri(date, settings.hijriSystem, settings.hijriOffset);
  const dayOfWeek = getDayOfWeek(date);
  const matchedEvents = events.filter((ev) =>
    doesEventMatchDay(ev, date, bengali, hijri, settings)
  );
  const hasIslamicHoliday = matchedEvents.some((e) => e.category === 'islamic');
  const hasNonIslamicHoliday = matchedEvents.some(
    (e) => e.isPublicHoliday && e.category !== 'islamic'
  );

  return {
    iso,
    gregorian: date,
    dayOfWeek,
    bengali,
    hijri,
    isCurrentMonth,
    isToday: iso === todayIso,
    isWeekend: isWeekendDay(dayOfWeek, settings.weekendPreset),
    events: matchedEvents,
    hasPublicHoliday: matchedEvents.some((e) => e.isPublicHoliday),
    hasIslamicHoliday,
    hasNonIslamicHoliday,
  };
}

/**
 * Generates the 35 or 42 day grid for a Gregorian month
 */
export function buildMonthGrid(
  year: number,
  month: number,
  settings: CalendarSettings,
  events: CalendarEvent[]
): EnrichedDay[] {
  const todayIso = toIsoDate(getTodaySimpleDate(settings.timeZone));
  const firstDayOfMonth: SimpleDate = { year, month, day: 1 };
  const firstDow = getDayOfWeek(firstDayOfMonth);
  const leadingDays = (firstDow - settings.weekStartsOn + 7) % 7;
  const daysInMonth = getDaysInGregorianMonth(year, month);
  const totalCells = Math.ceil((leadingDays + daysInMonth) / 7) * 7;

  const grid: EnrichedDay[] = [];
  for (let i = 0; i < totalCells; i++) {
    const offset = i - leadingDays;
    const cellDate = addDays(firstDayOfMonth, offset);
    const isCurrentMonth = cellDate.month === month && cellDate.year === year;
    grid.push(buildEnrichedDay(cellDate, isCurrentMonth, settings, events, todayIso));
  }
  return grid;
}

/**
 * Generates exact days of a single Gregorian month (1..daysInMonth)
 */
export function buildMonthDaysOnly(
  year: number,
  month: number,
  settings: CalendarSettings,
  events: CalendarEvent[]
): EnrichedDay[] {
  const todayIso = toIsoDate(getTodaySimpleDate(settings.timeZone));
  const daysInMonth = getDaysInGregorianMonth(year, month);
  const days: EnrichedDay[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    days.push(buildEnrichedDay({ year, month, day: d }, true, settings, events, todayIso));
  }
  return days;
}

/**
 * Generates a native 35 or 42 day grid for a Bengali month (1..daysInBengaliMonth)
 */
export function buildBengaliMonthGrid(
  bsYear: number,
  bsMonth: number,
  settings: CalendarSettings,
  events: CalendarEvent[]
): EnrichedDay[] {
  const todayIso = toIsoDate(getTodaySimpleDate(settings.timeZone));
  const firstDayGreg = bengaliToGregorian(
    bsYear,
    bsMonth,
    1,
    settings.bengaliSystem,
    settings.bengaliOffset
  );
  const daysInMonth = getBengaliMonthLengths(bsYear, settings.bengaliSystem)[bsMonth - 1];
  const firstDow = getDayOfWeek(firstDayGreg);
  const leadingDays = (firstDow - settings.weekStartsOn + 7) % 7;
  const totalCells = Math.ceil((leadingDays + daysInMonth) / 7) * 7;

  const grid: EnrichedDay[] = [];
  for (let i = 0; i < totalCells; i++) {
    const offset = i - leadingDays;
    const cellDate = addDays(firstDayGreg, offset);
    const isCurrentMonth = offset >= 0 && offset < daysInMonth;
    grid.push(buildEnrichedDay(cellDate, isCurrentMonth, settings, events, todayIso));
  }
  return grid;
}

export function buildBengaliMonthDaysOnly(
  bsYear: number,
  bsMonth: number,
  settings: CalendarSettings,
  events: CalendarEvent[]
): EnrichedDay[] {
  const todayIso = toIsoDate(getTodaySimpleDate(settings.timeZone));
  const firstDayGreg = bengaliToGregorian(
    bsYear,
    bsMonth,
    1,
    settings.bengaliSystem,
    settings.bengaliOffset
  );
  const daysInMonth = getBengaliMonthLengths(bsYear, settings.bengaliSystem)[bsMonth - 1];
  const days: EnrichedDay[] = [];
  for (let i = 0; i < daysInMonth; i++) {
    days.push(buildEnrichedDay(addDays(firstDayGreg, i), true, settings, events, todayIso));
  }
  return days;
}

/**
 * Generates a native 35 or 42 day grid for a Hijri month (exact 29 or 30 days)
 */
export function buildHijriMonthGrid(
  hYear: number,
  hMonth: number,
  settings: CalendarSettings,
  events: CalendarEvent[]
): EnrichedDay[] {
  const todayIso = toIsoDate(getTodaySimpleDate(settings.timeZone));
  const firstDayGreg = hijriToGregorian(hYear, hMonth, 1, settings.hijriSystem, settings.hijriOffset);

  // Measure exact length (29 or 30 days) of this Hijri month
  let daysInMonth = 0;
  for (let k = 0; k < 31; k++) {
    const candidate = addDays(firstDayGreg, k);
    const hj = gregorianToHijri(candidate, settings.hijriSystem, settings.hijriOffset);
    if (hj.year === hYear && hj.month === hMonth) {
      daysInMonth = k + 1;
    } else if (k > 0) {
      break;
    }
  }
  if (daysInMonth < 28) daysInMonth = 29;

  const firstDow = getDayOfWeek(firstDayGreg);
  const leadingDays = (firstDow - settings.weekStartsOn + 7) % 7;
  const totalCells = Math.ceil((leadingDays + daysInMonth) / 7) * 7;

  const grid: EnrichedDay[] = [];
  for (let i = 0; i < totalCells; i++) {
    const offset = i - leadingDays;
    const cellDate = addDays(firstDayGreg, offset);
    const isCurrentMonth = offset >= 0 && offset < daysInMonth;
    grid.push(buildEnrichedDay(cellDate, isCurrentMonth, settings, events, todayIso));
  }
  return grid;
}

export function buildHijriMonthDaysOnly(
  hYear: number,
  hMonth: number,
  settings: CalendarSettings,
  events: CalendarEvent[]
): EnrichedDay[] {
  const todayIso = toIsoDate(getTodaySimpleDate(settings.timeZone));
  const firstDayGreg = hijriToGregorian(hYear, hMonth, 1, settings.hijriSystem, settings.hijriOffset);
  const days: EnrichedDay[] = [];
  for (let k = 0; k < 31; k++) {
    const candidate = addDays(firstDayGreg, k);
    const hj = gregorianToHijri(candidate, settings.hijriSystem, settings.hijriOffset);
    if (hj.year === hYear && hj.month === hMonth) {
      days.push(buildEnrichedDay(candidate, true, settings, events, todayIso));
    } else if (k > 0) {
      break;
    }
  }
  return days;
}

/**
 * Mode-aware grid builders powering Monthly View, 12-Month View, and all Exports
 */
export function buildActiveMonthGrid(
  year: number,
  month: number,
  settings: CalendarSettings,
  events: CalendarEvent[]
): EnrichedDay[] {
  if (settings.calendarMode === 'bengali') {
    return buildBengaliMonthGrid(year, month, settings, events);
  }
  if (settings.calendarMode === 'arabic') {
    return buildHijriMonthGrid(year, month, settings, events);
  }
  return buildMonthGrid(year, month, settings, events);
}

export function buildActiveMonthDaysOnly(
  year: number,
  month: number,
  settings: CalendarSettings,
  events: CalendarEvent[]
): EnrichedDay[] {
  if (settings.calendarMode === 'bengali') {
    return buildBengaliMonthDaysOnly(year, month, settings, events);
  }
  if (settings.calendarMode === 'arabic') {
    return buildHijriMonthDaysOnly(year, month, settings, events);
  }
  return buildMonthDaysOnly(year, month, settings, events);
}

export function getPrimaryDayNumber(day: EnrichedDay, settings: CalendarSettings): number {
  if (settings.calendarMode === 'bengali') return day.bengali.day;
  if (settings.calendarMode === 'arabic') return day.hijri.day;
  return day.gregorian.day;
}

export function getDateCoordsForMode(
  gregorianDate: SimpleDate,
  mode: CalendarDisplayMode,
  settings: CalendarSettings
): { year: number; month: number } {
  if (mode === 'bengali') {
    const bn = gregorianToBengali(gregorianDate, settings.bengaliSystem, settings.bengaliOffset);
    return { year: bn.year, month: bn.month };
  }
  if (mode === 'arabic') {
    const hj = gregorianToHijri(gregorianDate, settings.hijriSystem, settings.hijriOffset);
    return { year: hj.year, month: hj.month };
  }
  return { year: gregorianDate.year, month: gregorianDate.month };
}

export function getActiveMonthList(settings: CalendarSettings): {
  month: number;
  label: string;
  shortLabel: string;
  sheetShort: string;
}[] {
  if (settings.calendarMode === 'bengali') {
    return BENGALI_MONTHS.map((m, idx) => ({
      month: idx + 1,
      label: m.bn,
      shortLabel: m.bn,
      sheetShort: m.en,
    }));
  }
  if (settings.calendarMode === 'arabic') {
    return HIJRI_MONTHS.map((m, idx) => ({
      month: idx + 1,
      label: m.ar,
      shortLabel: m.ar,
      sheetShort: m.shortEn,
    }));
  }
  const lang = getEffectiveLang(settings);
  return GREGORIAN_MONTHS.map((m, idx) => ({
    month: idx + 1,
    label: lang === 'bn' ? m.bn : lang === 'ur' ? m.ur : lang === 'ar' ? m.ar : m.en,
    shortLabel: lang === 'bn' ? m.bn : lang === 'ur' ? m.ur : lang === 'ar' ? m.ar : m.shortEn,
    sheetShort: m.shortEn,
  }));
}

export function getActiveYearOptions(mode: CalendarDisplayMode): number[] {
  if (mode === 'bengali') {
    return Array.from({ length: 101 }, (_, i) => 1380 + i);
  }
  if (mode === 'arabic') {
    return Array.from({ length: 101 }, (_, i) => 1390 + i);
  }
  return Array.from({ length: 101 }, (_, i) => 1970 + i);
}

export function getActiveMonthHeader(
  year: number,
  month: number,
  settings: CalendarSettings
): {
  title: string;
  monthOnly: string;
  subtitle: string;
  sheetName: string;
  fileTag: string;
  annualTitle: string;
  annualSubtitle: string;
} {
  if (settings.calendarMode === 'english') {
    const m = GREGORIAN_MONTHS[month - 1];
    return {
      title: `${m.en} ${year}`,
      monthOnly: m.en,
      subtitle: `Gregorian Calendar · ${year}`,
      sheetName: `${m.shortEn} ${year}`,
      fileTag: `English-${year}-${String(month).padStart(2, '0')}`,
      annualTitle: `${year} English Calendar`,
      annualSubtitle: `Gregorian Calendar · 12 Months`,
    };
  }

  if (settings.calendarMode === 'bengali') {
    const m = BENGALI_MONTHS[month - 1];
    const bnOffsetTag =
      settings.bengaliOffset !== 0
        ? ` · ${settings.bengaliOffset > 0 ? '+' : ''}${toBengaliDigits(settings.bengaliOffset)} দিন`
        : '';
    return {
      title: `${m.bn} ${toBengaliDigits(year)}`,
      monthOnly: m.bn,
      subtitle: `বঙ্গাব্দ ${toBengaliDigits(year)} · ঋতু: ${m.seasonBn} (${
        settings.bengaliSystem === 'bangladesh-revised' ? 'বাংলা একাডেমি' : 'পঞ্জিকা'
      })${bnOffsetTag}`,
      sheetName: `${m.en} ${year}`,
      fileTag: `Bangla-${year}-${String(month).padStart(2, '0')}`,
      annualTitle: `বাংলা ক্যালেন্ডার ${toBengaliDigits(year)} বঙ্গাব্দ`,
      annualSubtitle:
        settings.bengaliSystem === 'bangladesh-revised'
          ? 'বাংলা একাডেমি সংশোধিত পঞ্জিকা · ১২ মাস (বৈশাখ – চৈত্র)'
          : 'ঐতিহ্যবাহী বাংলা পঞ্জিকা · ১২ মাস (বৈশাখ – চৈত্র)',
    };
  }

  if (settings.calendarMode === 'arabic') {
    const m = HIJRI_MONTHS[month - 1];
    const offsetText =
      settings.hijriOffset !== 0
        ? ` · ${settings.hijriOffset > 0 ? '+' : ''}${toArabicDigits(settings.hijriOffset)}`
        : '';
    return {
      title: `${m.ar} ${toArabicDigits(year)} هـ`,
      monthOnly: m.ar,
      subtitle: `${m.en} ${year} AH · ${
        settings.hijriSystem === 'umalqura' ? 'تقويم أم القرى' : 'التقويم الهجري'
      }${offsetText}`,
      sheetName: `${m.shortEn} ${year}`,
      fileTag: `Arabic-Hijri-${year}-${String(month).padStart(2, '0')}`,
      annualTitle: `التقويم الهجري ${toArabicDigits(year)} هـ`,
      annualSubtitle: `١٢ شهراً هجرياً (محرم – ذو الحجة) · ${year} AH`,
    };
  }

  // 'all' mode (combined Gregorian + Bengali + Hijri)
  const m = GREGORIAN_MONTHS[month - 1];
  const lang = settings.language;
  const spans = getMonthCalendarSpans(year, month, settings);
  const title =
    lang === 'bn'
      ? `${m.bn} ${toBengaliDigits(year)}`
      : lang === 'ur'
        ? `${m.ur} ${toArabicDigits(year)}`
        : lang === 'ar'
          ? `${m.ar} ${toArabicDigits(year)}`
          : `${m.en} ${year}`;
  const subtitle =
    lang === 'bn'
      ? `${spans.bengaliSpanBn} · ${spans.hijriSpanBn} · ${spans.seasonsBn}`
      : lang === 'ur'
        ? `${spans.bengaliSpanUr} · ${spans.hijriSpanUr} · ${spans.seasonsUr}`
        : lang === 'ar'
          ? `${spans.bengaliSpanAr} · ${spans.hijriSpanAr} · ${spans.seasonsAr}`
          : `${spans.bengaliSpanEn} · ${spans.hijriSpanEn} · ${spans.seasonsEn}`;

  const janSpans = getMonthCalendarSpans(year, 1, settings);
  const decSpans = getMonthCalendarSpans(year, 12, settings);
  const bsRange = `${janSpans.bengaliSpanEn.split(' ').pop()}–${decSpans.bengaliSpanEn.split(' ').pop()} BS`;
  const hjRange = `${janSpans.hijriSpanEn.match(/\d{4}/)?.[0] ?? ''}–${decSpans.hijriSpanEn.match(/\d{4}/)?.[0] ?? ''} AH`;

  return {
    title,
    monthOnly: lang === 'bn' ? m.bn : lang === 'ur' ? m.ur : lang === 'ar' ? m.ar : m.en,
    subtitle,
    sheetName: `${m.shortEn} ${year}`,
    fileTag: `All-${year}-${String(month).padStart(2, '0')}`,
    annualTitle:
      lang === 'bn'
        ? `বার্ষিক ক্যালেন্ডার ${toBengaliDigits(year)}`
        : lang === 'ur'
          ? `سالانہ کیلنڈر ${toArabicDigits(year)}`
          : lang === 'ar'
            ? `التقويم السنوي ${toArabicDigits(year)}`
            : `${year} Full 12-Month Calendar`,
    annualSubtitle: `${bsRange} · ${hjRange}`,
  };
}

/**
 * Summarizes the Bengali & Hijri month/year spans covered by a Gregorian month
 */
export function getMonthCalendarSpans(
  year: number,
  month: number,
  settings: CalendarSettings
): {
  bengaliSpanEn: string;
  bengaliSpanBn: string;
  bengaliSpanUr: string;
  bengaliSpanAr: string;
  hijriSpanEn: string;
  hijriSpanBn: string;
  hijriSpanUr: string;
  hijriSpanAr: string;
  seasonsEn: string;
  seasonsBn: string;
  seasonsUr: string;
  seasonsAr: string;
} {
  const startDate: SimpleDate = { year, month, day: 1 };
  const endDate: SimpleDate = { year, month, day: getDaysInGregorianMonth(year, month) };

  const bStart = gregorianToBengali(startDate, settings.bengaliSystem, settings.bengaliOffset);
  const bEnd = gregorianToBengali(endDate, settings.bengaliSystem, settings.bengaliOffset);
  const bStartMeta = BENGALI_MONTHS[bStart.month - 1];
  const bEndMeta = BENGALI_MONTHS[bEnd.month - 1];

  const hStart = gregorianToHijri(startDate, settings.hijriSystem, settings.hijriOffset);
  const hEnd = gregorianToHijri(endDate, settings.hijriSystem, settings.hijriOffset);
  const hStartMeta = HIJRI_MONTHS[hStart.month - 1];
  const hEndMeta = HIJRI_MONTHS[hEnd.month - 1];

  const bengaliSpanEn =
    bStart.year === bEnd.year
      ? `${bStart.monthNameEn} – ${bEnd.monthNameEn} ${bStart.year}`
      : `${bStart.monthNameEn} ${bStart.year} – ${bEnd.monthNameEn} ${bEnd.year}`;

  const bengaliSpanBn =
    bStart.year === bEnd.year
      ? `${bStart.monthNameBn} – ${bEnd.monthNameBn} ${toBengaliDigits(bStart.year)}`
      : `${bStart.monthNameBn} ${toBengaliDigits(bStart.year)} – ${bEnd.monthNameBn} ${toBengaliDigits(bEnd.year)}`;

  const bengaliSpanUr =
    bStart.year === bEnd.year
      ? `${bStartMeta.ur} – ${bEndMeta.ur} ${toArabicDigits(bStart.year)}`
      : `${bStartMeta.ur} ${toArabicDigits(bStart.year)} – ${bEndMeta.ur} ${toArabicDigits(bEnd.year)}`;

  const bengaliSpanAr =
    bStart.year === bEnd.year
      ? `${bStartMeta.ar} – ${bEndMeta.ar} ${toArabicDigits(bStart.year)}`
      : `${bStartMeta.ar} ${toArabicDigits(bStart.year)} – ${bEndMeta.ar} ${toArabicDigits(bEnd.year)}`;

  const hijriSpanEn =
    hStart.month === hEnd.month
      ? `${hStart.monthNameEn} ${hStart.year} AH`
      : hStart.year === hEnd.year
        ? `${hStart.monthNameEn} – ${hEnd.monthNameEn} ${hStart.year} AH`
        : `${hStart.monthNameEn} ${hStart.year} – ${hEnd.monthNameEn} ${hEnd.year} AH`;

  const hijriSpanBn =
    hStart.month === hEnd.month
      ? `${hStart.monthNameBn} ${toBengaliDigits(hStart.year)} হিজরি`
      : hStart.year === hEnd.year
        ? `${hStart.monthNameBn} – ${hEnd.monthNameBn} ${toBengaliDigits(hStart.year)} হিজরি`
        : `${hStart.monthNameBn} ${toBengaliDigits(hStart.year)} – ${hEnd.monthNameBn} ${toBengaliDigits(hEnd.year)} হিজরি`;

  const hijriSpanUr =
    hStart.month === hEnd.month
      ? `${hStartMeta.ur} ${toArabicDigits(hStart.year)} ھ`
      : hStart.year === hEnd.year
        ? `${hStartMeta.ur} – ${hEndMeta.ur} ${toArabicDigits(hStart.year)} ھ`
        : `${hStartMeta.ur} ${toArabicDigits(hStart.year)} – ${hEndMeta.ur} ${toArabicDigits(hEnd.year)} ھ`;

  const hijriSpanAr =
    hStart.month === hEnd.month
      ? `${hStartMeta.ar} ${toArabicDigits(hStart.year)} هـ`
      : hStart.year === hEnd.year
        ? `${hStartMeta.ar} – ${hEndMeta.ar} ${toArabicDigits(hStart.year)} هـ`
        : `${hStartMeta.ar} ${toArabicDigits(hStart.year)} – ${hEndMeta.ar} ${toArabicDigits(hEnd.year)} هـ`;

  const seasonsEn =
    bStart.seasonEn === bEnd.seasonEn ? bStart.seasonEn : `${bStart.seasonEn} / ${bEnd.seasonEn}`;
  const seasonsBn =
    bStart.seasonBn === bEnd.seasonBn ? bStart.seasonBn : `${bStart.seasonBn} / ${bEnd.seasonBn}`;
  const seasonsUr =
    bStartMeta.seasonUr === bEndMeta.seasonUr ? bStartMeta.seasonUr : `${bStartMeta.seasonUr} / ${bEndMeta.seasonUr}`;
  const seasonsAr =
    bStartMeta.seasonAr === bEndMeta.seasonAr ? bStartMeta.seasonAr : `${bStartMeta.seasonAr} / ${bEndMeta.seasonAr}`;

  return {
    bengaliSpanEn,
    bengaliSpanBn,
    bengaliSpanUr,
    bengaliSpanAr,
    hijriSpanEn,
    hijriSpanBn,
    hijriSpanUr,
    hijriSpanAr,
    seasonsEn,
    seasonsBn,
    seasonsUr,
    seasonsAr,
  };
}

export function getOrderedWeekdays(weekStartsOn: 0 | 6) {
  const list = [];
  for (let i = 0; i < 7; i++) {
    const idx = (weekStartsOn + i) % 7;
    list.push({ index: idx, ...WEEKDAYS[idx] });
  }
  return list;
}

/**
 * Resolves the effective side alignment for dates inside each calendar cell.
 * In Auto mode: Arabic/Urdu calendar aligns right; English, Bengali, and combined align left.
 * In Manual mode: uses the user's explicit sideAlignment choice.
 */
export function resolveEffectiveSideAlignment(
  settings: Pick<CalendarSettings, 'calendarMode' | 'languageDirection' | 'sideAlignment'>
): 'left' | 'right' {
  if (settings.languageDirection === 'manual') {
    return settings.sideAlignment === 'right' ? 'right' : 'left';
  }
  return settings.calendarMode === 'arabic' ? 'right' : 'left';
}

