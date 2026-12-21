import {
  CalendarLocationId,
  CalendarSettings,
  EnrichedDay,
  SimpleDate,
} from '../types/calendar';
import {
  GREGORIAN_MONTHS,
  WEEKDAYS,
  buildHijriMonthDaysOnly,
  gregorianToHijri,
  gregorianToJdn,
  toArabicDigits,
  toBengaliDigits,
} from './calendarEngine';

export type RamadanCalcMethod = 'karachi' | 'umm-al-qura' | 'mwl' | 'isna' | 'egypt';

export interface RamadanCity {
  id: string;
  locationId: CalendarLocationId;
  nameEn: string;
  nameBn: string;
  nameAr: string;
  lat: number;
  lon: number;
  timeZone: string;
  defaultMethod: RamadanCalcMethod;
  defaultSehriBuffer: number; // minutes (usually negative or 0, e.g. -2)
  defaultIftarBuffer: number; // minutes (usually positive or 0, e.g. +1)
}

export interface RamadanMethodMeta {
  id: RamadanCalcMethod;
  nameEn: string;
  nameBn: string;
  fajrAngle: number;
}

export const RAMADAN_CALC_METHODS: RamadanMethodMeta[] = [
  {
    id: 'karachi',
    nameEn: 'Karachi (Fajr 18°) — India / BD / PK',
    nameBn: 'করাচি পদ্ধতি (১৮°) — ভারত / বাংলাদেশ / পাকিস্তান',
    fajrAngle: 18,
  },
  {
    id: 'umm-al-qura',
    nameEn: 'Umm al-Qura (Fajr 18.5°) — Makkah / Gulf',
    nameBn: 'উম্মুল কুরা (১৮.৫°) — মক্কা / সৌদি আরব',
    fajrAngle: 18.5,
  },
  {
    id: 'mwl',
    nameEn: 'Muslim World League (Fajr 18°)',
    nameBn: 'মুসলিম ওয়ার্ল্ড লিগ (১৮°)',
    fajrAngle: 18,
  },
  {
    id: 'isna',
    nameEn: 'ISNA (Fajr 15°) — North America',
    nameBn: 'ইসনা (১৫°) — আমেরিকা / কানাডা',
    fajrAngle: 15,
  },
  {
    id: 'egypt',
    nameEn: 'Egyptian Authority (Fajr 19.5°)',
    nameBn: 'মিশরীয় পদ্ধতি (১৯.৫°)',
    fajrAngle: 19.5,
  },
];

export const RAMADAN_CITIES: RamadanCity[] = [
  // West Bengal & India
  { id: 'kolkata', locationId: 'west-bengal-india', nameEn: 'Kolkata', nameBn: 'কলকাতা', nameAr: 'كولكاتا', lat: 22.5726, lon: 88.3639, timeZone: 'Asia/Kolkata', defaultMethod: 'karachi', defaultSehriBuffer: -2, defaultIftarBuffer: 1 },
  { id: 'murshidabad', locationId: 'west-bengal-india', nameEn: 'Murshidabad (Berhampore)', nameBn: 'মুর্শিদাবাদ (বহরমপুর)', nameAr: 'مرشد آباد', lat: 24.1000, lon: 88.2500, timeZone: 'Asia/Kolkata', defaultMethod: 'karachi', defaultSehriBuffer: -2, defaultIftarBuffer: 1 },
  { id: 'malda', locationId: 'west-bengal-india', nameEn: 'Malda', nameBn: 'মালদা', nameAr: 'مالدا', lat: 25.0108, lon: 88.1411, timeZone: 'Asia/Kolkata', defaultMethod: 'karachi', defaultSehriBuffer: -2, defaultIftarBuffer: 1 },
  { id: 'uttar-dinajpur', locationId: 'west-bengal-india', nameEn: 'Uttar Dinajpur (Raiganj)', nameBn: 'উত্তর দিনাজপুর (রায়গঞ্জ)', nameAr: 'ديناجبور', lat: 25.6167, lon: 88.1167, timeZone: 'Asia/Kolkata', defaultMethod: 'karachi', defaultSehriBuffer: -2, defaultIftarBuffer: 1 },
  { id: 'nadia', locationId: 'west-bengal-india', nameEn: 'Nadia (Krishnanagar)', nameBn: 'নদীয়া (কৃষ্ণনগর)', nameAr: 'ناديا', lat: 23.4013, lon: 88.4960, timeZone: 'Asia/Kolkata', defaultMethod: 'karachi', defaultSehriBuffer: -2, defaultIftarBuffer: 1 },
  { id: 'north-24-pgs', locationId: 'west-bengal-india', nameEn: 'North 24 Parganas (Barasat)', nameBn: 'উত্তর ২৪ পরগনা (বারাসাত)', nameAr: 'شمال ٢٤ بارغاناس', lat: 22.7224, lon: 88.4810, timeZone: 'Asia/Kolkata', defaultMethod: 'karachi', defaultSehriBuffer: -2, defaultIftarBuffer: 1 },
  { id: 'south-24-pgs', locationId: 'west-bengal-india', nameEn: 'South 24 Parganas (Alipore)', nameBn: 'দক্ষিণ ২৪ পরগনা (বারুইপুর)', nameAr: 'جنوب ٢٤ بارغاناس', lat: 22.3654, lon: 88.4310, timeZone: 'Asia/Kolkata', defaultMethod: 'karachi', defaultSehriBuffer: -2, defaultIftarBuffer: 1 },
  { id: 'howrah', locationId: 'west-bengal-india', nameEn: 'Howrah', nameBn: 'হাওড়া', nameAr: 'هاوراه', lat: 22.5958, lon: 88.2636, timeZone: 'Asia/Kolkata', defaultMethod: 'karachi', defaultSehriBuffer: -2, defaultIftarBuffer: 1 },
  { id: 'hooghly', locationId: 'west-bengal-india', nameEn: 'Hooghly (Chinsurah)', nameBn: 'হুগলি (চুঁচুড়া)', nameAr: 'هوغلي', lat: 22.8963, lon: 88.3967, timeZone: 'Asia/Kolkata', defaultMethod: 'karachi', defaultSehriBuffer: -2, defaultIftarBuffer: 1 },
  { id: 'bardhaman', locationId: 'west-bengal-india', nameEn: 'Purba Bardhaman', nameBn: 'পূর্ব বর্ধমান', nameAr: 'باردمان', lat: 23.2324, lon: 87.8615, timeZone: 'Asia/Kolkata', defaultMethod: 'karachi', defaultSehriBuffer: -2, defaultIftarBuffer: 1 },
  { id: 'birbhum', locationId: 'west-bengal-india', nameEn: 'Birbhum (Suri)', nameBn: 'বীরভূম (সিউড়ি)', nameAr: 'بيربهوم', lat: 23.9056, lon: 87.5263, timeZone: 'Asia/Kolkata', defaultMethod: 'karachi', defaultSehriBuffer: -2, defaultIftarBuffer: 1 },
  { id: 'medinipur', locationId: 'west-bengal-india', nameEn: 'Paschim Medinipur', nameBn: 'পশ্চিম মেদিনীপুর', nameAr: 'ميدينيبور', lat: 22.4257, lon: 87.3199, timeZone: 'Asia/Kolkata', defaultMethod: 'karachi', defaultSehriBuffer: -2, defaultIftarBuffer: 1 },
  { id: 'cooch-behar', locationId: 'west-bengal-india', nameEn: 'Cooch Behar', nameBn: 'কোচবিহার', nameAr: 'كوتش بيهار', lat: 26.3169, lon: 89.4457, timeZone: 'Asia/Kolkata', defaultMethod: 'karachi', defaultSehriBuffer: -2, defaultIftarBuffer: 1 },
  { id: 'siliguri', locationId: 'west-bengal-india', nameEn: 'Siliguri (Darjeeling)', nameBn: 'শিলিগুড়ি (দার্জিলিং)', nameAr: 'سيليغوري', lat: 26.7271, lon: 88.3953, timeZone: 'Asia/Kolkata', defaultMethod: 'karachi', defaultSehriBuffer: -2, defaultIftarBuffer: 1 },
  { id: 'guwahati', locationId: 'west-bengal-india', nameEn: 'Guwahati (Assam)', nameBn: 'গুয়াহাটি (আসাম)', nameAr: 'غواهاتي', lat: 26.1445, lon: 91.7362, timeZone: 'Asia/Kolkata', defaultMethod: 'karachi', defaultSehriBuffer: -2, defaultIftarBuffer: 1 },
  { id: 'agartala', locationId: 'west-bengal-india', nameEn: 'Agartala (Tripura)', nameBn: 'আগরতলা (ত্রিপুরা)', nameAr: 'أغارتالا', lat: 23.8315, lon: 91.2868, timeZone: 'Asia/Kolkata', defaultMethod: 'karachi', defaultSehriBuffer: -2, defaultIftarBuffer: 1 },
  { id: 'delhi', locationId: 'west-bengal-india', nameEn: 'New Delhi', nameBn: 'নয়াদিল্লি', nameAr: 'نيودلهي', lat: 28.6139, lon: 77.2090, timeZone: 'Asia/Kolkata', defaultMethod: 'karachi', defaultSehriBuffer: -2, defaultIftarBuffer: 1 },
  { id: 'mumbai', locationId: 'west-bengal-india', nameEn: 'Mumbai', nameBn: 'মুম্বাই', nameAr: 'مومباي', lat: 19.0760, lon: 72.8777, timeZone: 'Asia/Kolkata', defaultMethod: 'karachi', defaultSehriBuffer: -2, defaultIftarBuffer: 1 },
  { id: 'hyderabad', locationId: 'west-bengal-india', nameEn: 'Hyderabad', nameBn: 'হায়দরাবাদ', nameAr: 'حيدر آباد', lat: 17.3850, lon: 78.4867, timeZone: 'Asia/Kolkata', defaultMethod: 'karachi', defaultSehriBuffer: -2, defaultIftarBuffer: 1 },

  // Bangladesh
  { id: 'dhaka', locationId: 'bangladesh', nameEn: 'Dhaka', nameBn: 'ঢাকা', nameAr: 'دكا', lat: 23.8103, lon: 90.4125, timeZone: 'Asia/Dhaka', defaultMethod: 'karachi', defaultSehriBuffer: -1, defaultIftarBuffer: 1 },
  { id: 'chattogram', locationId: 'bangladesh', nameEn: 'Chattogram', nameBn: 'চট্টগ্রাম', nameAr: 'شيتاغونغ', lat: 22.3569, lon: 91.7832, timeZone: 'Asia/Dhaka', defaultMethod: 'karachi', defaultSehriBuffer: -1, defaultIftarBuffer: 1 },
  { id: 'rajshahi', locationId: 'bangladesh', nameEn: 'Rajshahi', nameBn: 'রাজশাহী', nameAr: 'راجشاهي', lat: 24.3745, lon: 88.6042, timeZone: 'Asia/Dhaka', defaultMethod: 'karachi', defaultSehriBuffer: -1, defaultIftarBuffer: 1 },
  { id: 'khulna', locationId: 'bangladesh', nameEn: 'Khulna', nameBn: 'খুলনা', nameAr: 'خولنا', lat: 22.8456, lon: 89.5403, timeZone: 'Asia/Dhaka', defaultMethod: 'karachi', defaultSehriBuffer: -1, defaultIftarBuffer: 1 },
  { id: 'sylhet', locationId: 'bangladesh', nameEn: 'Sylhet', nameBn: 'সিলেট', nameAr: 'سيلهيت', lat: 24.8949, lon: 91.8687, timeZone: 'Asia/Dhaka', defaultMethod: 'karachi', defaultSehriBuffer: -1, defaultIftarBuffer: 1 },
  { id: 'barishal', locationId: 'bangladesh', nameEn: 'Barishal', nameBn: 'বরিশাল', nameAr: 'باريسال', lat: 22.7010, lon: 90.3535, timeZone: 'Asia/Dhaka', defaultMethod: 'karachi', defaultSehriBuffer: -1, defaultIftarBuffer: 1 },
  { id: 'rangpur', locationId: 'bangladesh', nameEn: 'Rangpur', nameBn: 'রংপুর', nameAr: 'رانغبور', lat: 25.7439, lon: 89.2752, timeZone: 'Asia/Dhaka', defaultMethod: 'karachi', defaultSehriBuffer: -1, defaultIftarBuffer: 1 },
  { id: 'mymensingh', locationId: 'bangladesh', nameEn: 'Mymensingh', nameBn: 'ময়মনসিংহ', nameAr: 'ميمنسينغ', lat: 24.7471, lon: 90.4203, timeZone: 'Asia/Dhaka', defaultMethod: 'karachi', defaultSehriBuffer: -1, defaultIftarBuffer: 1 },

  // Saudi Arabia
  { id: 'makkah', locationId: 'saudi-arabia', nameEn: 'Makkah al-Mukarramah', nameBn: 'মক্কা মুকাররমা', nameAr: 'مكة المكرمة', lat: 21.4225, lon: 39.8262, timeZone: 'Asia/Riyadh', defaultMethod: 'umm-al-qura', defaultSehriBuffer: 0, defaultIftarBuffer: 0 },
  { id: 'madinah', locationId: 'saudi-arabia', nameEn: 'Madinah al-Munawwarah', nameBn: 'মদিনা মুনাওয়ারা', nameAr: 'المدينة المنورة', lat: 24.4672, lon: 39.6112, timeZone: 'Asia/Riyadh', defaultMethod: 'umm-al-qura', defaultSehriBuffer: 0, defaultIftarBuffer: 0 },
  { id: 'riyadh', locationId: 'saudi-arabia', nameEn: 'Riyadh', nameBn: 'রিয়াদ', nameAr: 'الرياض', lat: 24.7136, lon: 46.6753, timeZone: 'Asia/Riyadh', defaultMethod: 'umm-al-qura', defaultSehriBuffer: 0, defaultIftarBuffer: 0 },
  { id: 'jeddah', locationId: 'saudi-arabia', nameEn: 'Jeddah', nameBn: 'জেদ্দা', nameAr: 'جدة', lat: 21.5433, lon: 39.1728, timeZone: 'Asia/Riyadh', defaultMethod: 'umm-al-qura', defaultSehriBuffer: 0, defaultIftarBuffer: 0 },

  // UAE / Gulf
  { id: 'dubai', locationId: 'uae-gulf', nameEn: 'Dubai', nameBn: 'দুবাই', nameAr: 'دبي', lat: 25.2048, lon: 55.2708, timeZone: 'Asia/Dubai', defaultMethod: 'umm-al-qura', defaultSehriBuffer: 0, defaultIftarBuffer: 0 },
  { id: 'doha', locationId: 'uae-gulf', nameEn: 'Doha (Qatar)', nameBn: 'দোহা (কাতার)', nameAr: 'الدوحة', lat: 25.2854, lon: 51.5310, timeZone: 'Asia/Qatar', defaultMethod: 'umm-al-qura', defaultSehriBuffer: 0, defaultIftarBuffer: 0 },
  { id: 'kuwait', locationId: 'uae-gulf', nameEn: 'Kuwait City', nameBn: 'কুয়েত সিটি', nameAr: 'الكويت', lat: 29.3759, lon: 47.9774, timeZone: 'Asia/Kuwait', defaultMethod: 'umm-al-qura', defaultSehriBuffer: 0, defaultIftarBuffer: 0 },
  { id: 'muscat', locationId: 'uae-gulf', nameEn: 'Muscat (Oman)', nameBn: 'মাসকাট (ওমান)', nameAr: 'مسقط', lat: 23.5880, lon: 58.3829, timeZone: 'Asia/Muscat', defaultMethod: 'umm-al-qura', defaultSehriBuffer: 0, defaultIftarBuffer: 0 },

  // Pakistan
  { id: 'karachi', locationId: 'pakistan', nameEn: 'Karachi', nameBn: 'করাচি', nameAr: 'كراتشي', lat: 24.8607, lon: 67.0011, timeZone: 'Asia/Karachi', defaultMethod: 'karachi', defaultSehriBuffer: -1, defaultIftarBuffer: 1 },
  { id: 'lahore', locationId: 'pakistan', nameEn: 'Lahore', nameBn: 'লাহোর', nameAr: 'لاهور', lat: 31.5497, lon: 74.3436, timeZone: 'Asia/Karachi', defaultMethod: 'karachi', defaultSehriBuffer: -1, defaultIftarBuffer: 1 },
  { id: 'islamabad', locationId: 'pakistan', nameEn: 'Islamabad', nameBn: 'ইসলামাবাদ', nameAr: 'إسلام آباد', lat: 33.6844, lon: 73.0479, timeZone: 'Asia/Karachi', defaultMethod: 'karachi', defaultSehriBuffer: -1, defaultIftarBuffer: 1 },

  // Malaysia / Singapore
  { id: 'kuala-lumpur', locationId: 'malaysia-singapore', nameEn: 'Kuala Lumpur', nameBn: 'কুয়ালালামপুর', nameAr: 'كوالالمبور', lat: 3.1390, lon: 101.6869, timeZone: 'Asia/Kuala_Lumpur', defaultMethod: 'mwl', defaultSehriBuffer: -2, defaultIftarBuffer: 1 },
  { id: 'singapore', locationId: 'malaysia-singapore', nameEn: 'Singapore', nameBn: 'সিঙ্গাপুর', nameAr: 'سنغافورة', lat: 1.3521, lon: 103.8198, timeZone: 'Asia/Singapore', defaultMethod: 'mwl', defaultSehriBuffer: -2, defaultIftarBuffer: 1 },

  // UK / Europe
  { id: 'london', locationId: 'uk-europe', nameEn: 'London', nameBn: 'লন্ডন', nameAr: 'لندن', lat: 51.5074, lon: -0.1278, timeZone: 'Europe/London', defaultMethod: 'mwl', defaultSehriBuffer: -2, defaultIftarBuffer: 1 },
  { id: 'birmingham', locationId: 'uk-europe', nameEn: 'Birmingham', nameBn: 'বার্মিংহাম', nameAr: 'برمنغهام', lat: 52.4862, lon: -1.8904, timeZone: 'Europe/London', defaultMethod: 'mwl', defaultSehriBuffer: -2, defaultIftarBuffer: 1 },

  // USA / Canada
  { id: 'new-york', locationId: 'usa-canada', nameEn: 'New York', nameBn: 'নিউ ইয়র্ক', nameAr: 'نيويورك', lat: 40.7128, lon: -74.0060, timeZone: 'America/New_York', defaultMethod: 'isna', defaultSehriBuffer: -1, defaultIftarBuffer: 1 },
  { id: 'toronto', locationId: 'usa-canada', nameEn: 'Toronto', nameBn: 'টরন্টো', nameAr: 'تورونتو', lat: 43.6532, lon: -79.3832, timeZone: 'America/Toronto', defaultMethod: 'isna', defaultSehriBuffer: -1, defaultIftarBuffer: 1 },
];

export function getDefaultCityForLocation(locationId: CalendarLocationId): RamadanCity {
  return (
    RAMADAN_CITIES.find((c) => c.locationId === locationId) ?? RAMADAN_CITIES[0]
  );
}

// ---------- Astronomical Solar Time Calculation (Meeus / PrayTimes Standard) ----------

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

function fixAngle(a: number): number {
  const res = a - 360 * Math.floor(a / 360);
  return res < 0 ? res + 360 : res;
}

function fixHour(h: number): number {
  const res = h - 24 * Math.floor(h / 24);
  return res < 0 ? res + 24 : res;
}

/**
 * Exact UTC offset (in hours, e.g. 5.5 for Kolkata, 6 for Dhaka, 0/1 for London DST)
 * for a given local calendar date in an IANA timeZone.
 */
export function getTimezoneOffsetHours(date: SimpleDate, timeZone: string): number {
  try {
    const noonUtc = new Date(Date.UTC(date.year, date.month - 1, date.day, 12, 0, 0));
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour12: false,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).formatToParts(noonUtc);

    const getNum = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
    let hour = getNum('hour');
    if (hour === 24) hour = 0;
    const localAsUtc = Date.UTC(
      getNum('year'),
      getNum('month') - 1,
      getNum('day'),
      hour,
      getNum('minute'),
      getNum('second')
    );
    return (localAsUtc - noonUtc.getTime()) / 3600000;
  } catch {
    return 5.5;
  }
}

function sunPosition(jd: number): { declination: number; equationOfTime: number } {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(
    q + 1.915 * Math.sin(g * DEG2RAD) + 0.020 * Math.sin(2 * g * DEG2RAD)
  );
  const e = 23.439 - 0.00000036 * D;

  const RA =
    fixHour(
      (Math.atan2(
        Math.cos(e * DEG2RAD) * Math.sin(L * DEG2RAD),
        Math.cos(L * DEG2RAD)
      ) *
        RAD2DEG) /
        15
    );
  const declination =
    Math.asin(Math.sin(e * DEG2RAD) * Math.sin(L * DEG2RAD)) * RAD2DEG;
  const equationOfTime = q / 15 - RA;
  return { declination, equationOfTime };
}

function computeSunTime(
  jd: number,
  lat: number,
  lon: number,
  tzOffset: number,
  angleDeg: number,
  isMorning: boolean
): number | null {
  const noonGuess = 12;
  const { declination, equationOfTime } = sunPosition(jd + noonGuess / 24);
  const midDay = fixHour(12 - equationOfTime);

  const cosH =
    (-Math.sin(angleDeg * DEG2RAD) -
      Math.sin(declination * DEG2RAD) * Math.sin(lat * DEG2RAD)) /
    (Math.cos(declination * DEG2RAD) * Math.cos(lat * DEG2RAD));

  if (cosH < -1 || cosH > 1) return null;

  const H = (Math.acos(cosH) * RAD2DEG) / 15;
  const approxTime = isMorning ? midDay - H : midDay + H;

  // One refinement pass at actual event hour for sub-minute accuracy
  const refined = sunPosition(jd + approxTime / 24);
  const refinedMid = fixHour(12 - refined.equationOfTime);
  const cosH2 =
    (-Math.sin(angleDeg * DEG2RAD) -
      Math.sin(refined.declination * DEG2RAD) * Math.sin(lat * DEG2RAD)) /
    (Math.cos(refined.declination * DEG2RAD) * Math.cos(lat * DEG2RAD));
  if (cosH2 < -1 || cosH2 > 1) return null;

  const H2 = (Math.acos(cosH2) * RAD2DEG) / 15;
  const solarHour = isMorning ? refinedMid - H2 : refinedMid + H2;
  return solarHour + tzOffset - lon / 15;
}

function formatMinutesToTime(
  totalMinutes: number,
  lang: 'en' | 'bn' | 'ar'
): string {
  let mins = ((totalMinutes % 1440) + 1440) % 1440;
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const isPm = h24 >= 12;
  const hh = String(h12).padStart(2, '0');
  const mm = String(m).padStart(2, '0');

  if (lang === 'bn') {
    const suffix =
      h24 < 6
        ? 'ভোর'
        : h24 < 12
          ? 'সকাল'
          : h24 < 15
            ? 'দুপুর'
            : h24 < 17
              ? 'বিকাল'
              : h24 < 19
                ? 'সন্ধ্যা'
                : 'রাত';
    return `${toBengaliDigits(hh)}:${toBengaliDigits(mm)} ${suffix}`;
  }
  if (lang === 'ar') {
    const suffix = isPm ? 'م' : 'ص';
    return `${toArabicDigits(hh)}:${toArabicDigits(mm)} ${suffix}`;
  }
  return `${hh}:${mm} ${isPm ? 'PM' : 'AM'}`;
}

export function formatMinutesCompact(totalMinutes: number, lang: 'en' | 'bn' | 'ar'): string {
  let mins = ((totalMinutes % 1440) + 1440) % 1440;
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const isPm = h24 >= 12;
  const hh = String(h12).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  if (lang === 'bn') return `${toBengaliDigits(hh)}:${toBengaliDigits(mm)}`;
  if (lang === 'ar') return `${toArabicDigits(hh)}:${toArabicDigits(mm)}`;
  return `${hh}:${mm} ${isPm ? 'PM' : 'AM'}`;
}

export interface RamadanDayRow {
  rozaNumber: number;
  ashra: 1 | 2 | 3;
  day: EnrichedDay;
  sehriMinutes: number;
  sunriseMinutes: number;
  iftarMinutes: number;
  fastingMinutes: number;
  sehriEn: string;
  sehriBn: string;
  sehriAr: string;
  sunriseEn: string;
  sunriseBn: string;
  sunriseAr: string;
  iftarEn: string;
  iftarBn: string;
  iftarAr: string;
  durationEn: string;
  durationBn: string;
  durationAr: string;
}

export interface RamadanSeasonOption {
  hijriYear: number;
  gregorianYear: number;
  labelEn: string;
  labelBn: string;
  startGreg: SimpleDate;
  endGreg: SimpleDate;
}

/**
 * Returns all Hijri Ramadan seasons that fall in Gregorian years 2025..2040
 * (automatically handles rare dual-Ramadan years like 2030).
 */
export function getRamadanSeasonOptions(
  settings: CalendarSettings
): RamadanSeasonOption[] {
  const seasons: RamadanSeasonOption[] = [];
  const startHijri = gregorianToHijri(
    { year: 2025, month: 1, day: 1 },
    settings.hijriSystem,
    settings.hijriOffset
  ).year;
  const endHijri = gregorianToHijri(
    { year: 2040, month: 12, day: 31 },
    settings.hijriSystem,
    settings.hijriOffset
  ).year;

  for (let hYear = startHijri; hYear <= endHijri; hYear++) {
    const days = buildHijriMonthDaysOnly(hYear, 9, settings, []);
    if (days.length === 0) continue;
    const first = days[0].gregorian;
    const last = days[days.length - 1].gregorian;
    if (first.year < 2025 || first.year > 2040) continue;
    const firstMonthEn = GREGORIAN_MONTHS[first.month - 1].shortEn;
    const lastMonthEn = GREGORIAN_MONTHS[last.month - 1].shortEn;
    const firstMonthBn = GREGORIAN_MONTHS[first.month - 1].bn;
    const lastMonthBn = GREGORIAN_MONTHS[last.month - 1].bn;
    const spanEn =
      first.month === last.month
        ? `${firstMonthEn} ${first.year}`
        : first.year === last.year
          ? `${firstMonthEn}–${lastMonthEn} ${first.year}`
          : `${firstMonthEn} ${first.year}–${lastMonthEn} ${last.year}`;
    const spanBn =
      first.month === last.month
        ? `${firstMonthBn} ${toBengaliDigits(first.year)}`
        : `${firstMonthBn}–${lastMonthBn} ${toBengaliDigits(first.year)}`;

    seasons.push({
      hijriYear: hYear,
      gregorianYear: first.year,
      labelEn: `Ramadan ${hYear} AH (${spanEn})`,
      labelBn: `রমজান ${toBengaliDigits(hYear)} হিজরি (${spanBn})`,
      startGreg: first,
      endGreg: last,
    });
  }
  return seasons;
}

export function buildRamadanTimetable(
  hijriYear: number,
  lat: number,
  lon: number,
  timeZone: string,
  method: RamadanCalcMethod,
  sehriBufferMin: number,
  iftarBufferMin: number,
  settings: CalendarSettings
): RamadanDayRow[] {
  const days = buildHijriMonthDaysOnly(hijriYear, 9, settings, []);
  const methodMeta =
    RAMADAN_CALC_METHODS.find((m) => m.id === method) ?? RAMADAN_CALC_METHODS[0];

  return days.map((day, idx) => {
    const g = day.gregorian;
    // Julian date at 00:00 UTC of Gregorian date
    const jd = gregorianToJdn(g.year, g.month, g.day) - 0.5;
    const tzOffset = getTimezoneOffsetHours(g, timeZone);

    // Morning Fajr/Sehri, Sunrise, Sunset/Maghrib (0.833° standard refraction + sun radius)
    const fajrHr =
      computeSunTime(jd, lat, lon, tzOffset, methodMeta.fajrAngle, true) ?? 4.75;
    const sunriseHr =
      computeSunTime(jd, lat, lon, tzOffset, 0.833, true) ?? 6.0;
    const maghribHr =
      computeSunTime(jd, lat, lon, tzOffset, 0.833, false) ?? 18.0;

    // Conservative rounding: floor Sehri (stop before Fajr), ceil Iftar (start after sunset)
    const sehriMinutes = Math.floor(fajrHr * 60) + sehriBufferMin;
    const sunriseMinutes = Math.round(sunriseHr * 60);
    const iftarMinutes = Math.ceil(maghribHr * 60) + iftarBufferMin;
    const fastingMinutes = Math.max(0, iftarMinutes - sehriMinutes);

    const durH = Math.floor(fastingMinutes / 60);
    const durM = fastingMinutes % 60;
    const rozaNumber = idx + 1;
    const ashra: 1 | 2 | 3 = rozaNumber <= 10 ? 1 : rozaNumber <= 20 ? 2 : 3;

    return {
      rozaNumber,
      ashra,
      day,
      sehriMinutes,
      sunriseMinutes,
      iftarMinutes,
      fastingMinutes,
      sehriEn: formatMinutesToTime(sehriMinutes, 'en'),
      sehriBn: formatMinutesToTime(sehriMinutes, 'bn'),
      sehriAr: formatMinutesToTime(sehriMinutes, 'ar'),
      sunriseEn: formatMinutesToTime(sunriseMinutes, 'en'),
      sunriseBn: formatMinutesToTime(sunriseMinutes, 'bn'),
      sunriseAr: formatMinutesToTime(sunriseMinutes, 'ar'),
      iftarEn: formatMinutesToTime(iftarMinutes, 'en'),
      iftarBn: formatMinutesToTime(iftarMinutes, 'bn'),
      iftarAr: formatMinutesToTime(iftarMinutes, 'ar'),
      durationEn: `${durH}h ${String(durM).padStart(2, '0')}m`,
      durationBn: `${toBengaliDigits(durH)} ঘ. ${toBengaliDigits(String(durM).padStart(2, '0'))} মি.`,
      durationAr: `${toArabicDigits(durH)} س ${toArabicDigits(String(durM).padStart(2, '0'))} د`,
    };
  });
}

export type RamadanCopyScript = 'bengali' | 'english' | 'arabic' | 'whatsapp';

export function buildRamadanCopyText(
  rows: RamadanDayRow[],
  hijriYear: number,
  placeNameBn: string,
  placeNameEn: string,
  placeNameAr: string,
  script: RamadanCopyScript,
  branding?: { centerName?: string; directorName?: string; phone?: string }
): string {
  if (rows.length === 0) return '';
  const gYear = rows[0].day.gregorian.year;
  const brandCenter = branding?.centerName?.trim() || 'Hasan Computer Center';
  const brandDirector = branding?.directorName?.trim() || 'Mufti Abdulla Hasan';
  const brandPhone = branding?.phone?.trim() || '9153308908';

  if (script === 'bengali') {
    const lines = [
      `পবিত্র রমজান ${toBengaliDigits(hijriYear)} হিজরি (${toBengaliDigits(gYear)} ইং) — সাহরি ও ইফতারের সময়সূচী`,
      `স্থান: ${placeNameBn} | ${brandDirector} · ${brandCenter} · মোবা: ${brandPhone}`,
      ['রোজা', 'ইংরেজি তারিখ', 'বাংলা তারিখ', 'বার', 'সাহরি শেষ', 'সূর্যোদয়', 'ইফতার', 'রোজার সময়'].join('\t'),
    ];
    for (const r of rows) {
      const g = r.day.gregorian;
      const b = r.day.bengali;
      const wd = WEEKDAYS[r.day.dayOfWeek].shortBn;
      lines.push(
        [
          toBengaliDigits(String(r.rozaNumber).padStart(2, '0')),
          `${toBengaliDigits(g.day)} ${GREGORIAN_MONTHS[g.month - 1].bn}`,
          `${toBengaliDigits(b.day)} ${b.monthNameBn}`,
          wd,
          r.sehriBn,
          r.sunriseBn,
          r.iftarBn,
          r.durationBn,
        ].join('\t')
      );
    }
    return lines.join('\n');
  }

  if (script === 'arabic') {
    const lines = [
      `إمساكية شهر رمضان المبارك ${toArabicDigits(hijriYear)} هـ (${toArabicDigits(gYear)} م) — ${placeNameAr}`,
      ['رمضان', 'التاريخ الميلادي', 'اليوم', 'الإمساك / السحور', 'الشروق', 'الإفطار / المغرب', 'المدة'].join('\t'),
    ];
    for (const r of rows) {
      const g = r.day.gregorian;
      const wd = WEEKDAYS[r.day.dayOfWeek].ar;
      lines.push(
        [
          toArabicDigits(String(r.rozaNumber).padStart(2, '0')),
          `${toArabicDigits(g.day)} ${GREGORIAN_MONTHS[g.month - 1].ar}`,
          wd,
          r.sehriAr,
          r.sunriseAr,
          r.iftarAr,
          r.durationAr,
        ].join('\t')
      );
    }
    return lines.join('\n');
  }

  if (script === 'whatsapp') {
    const lines = [
      `🌙 *রমজান ${toBengaliDigits(hijriYear)} হিজরি (${toBengaliDigits(gYear)}) — সাহরি ও ইফতারের সময়সূচী*`,
      `📍 স্থান: *${placeNameBn}*`,
      `━━━━━━━━━━━━━━━━━━`,
    ];
    for (const r of rows) {
      const g = r.day.gregorian;
      const wd = WEEKDAYS[r.day.dayOfWeek].shortBn;
      lines.push(
        `রোজা ${toBengaliDigits(String(r.rozaNumber).padStart(2, '0'))} | ${toBengaliDigits(g.day)} ${GREGORIAN_MONTHS[g.month - 1].bn} (${wd}) | সাহরি: *${formatMinutesCompact(r.sehriMinutes, 'bn')}* | ইফতার: *${formatMinutesCompact(r.iftarMinutes, 'bn')}*`
      );
    }
    lines.push(`━━━━━━━━━━━━━━━━━━`);
    lines.push(`${brandCenter} · ${brandDirector} · ${brandPhone}`);
    return lines.join('\n');
  }

  // English tab-separated (Excel / Word / CorelDRAW ready)
  const lines = [
    `Ramadan ${hijriYear} AH (${gYear}) — Sehri & Iftar Timetable`,
    `Location: ${placeNameEn} | ${brandCenter} · ${brandDirector} · Mob: ${brandPhone}`,
    ['Roza', 'Date', 'Bengali Date', 'Day', 'Sehri Ends', 'Sunrise', 'Iftar', 'Duration'].join('\t'),
  ];
  for (const r of rows) {
    const g = r.day.gregorian;
    const b = r.day.bengali;
    const wd = WEEKDAYS[r.day.dayOfWeek].shortEn;
    lines.push(
      [
        String(r.rozaNumber).padStart(2, '0'),
        `${g.day} ${GREGORIAN_MONTHS[g.month - 1].shortEn} ${g.year}`,
        `${b.day} ${b.monthNameEn}`,
        wd,
        r.sehriEn,
        r.sunriseEn,
        r.iftarEn,
        r.durationEn,
      ].join('\t')
    );
  }
  return lines.join('\n');
}
