import {
  BengaliCalendarSystem,
  CalendarLocationId,
  CalendarSettings,
  HijriCalendarSystem,
  WeekendPreset,
} from '../types/calendar';

export interface CalendarLocationPreset {
  id: CalendarLocationId;
  nameEn: string;
  nameBn: string;
  ruleSummaryBn: string;
  ruleSummaryEn: string;
  timeZone: string;
  bengaliSystem: BengaliCalendarSystem;
  bengaliOffset: number;
  hijriSystem: HijriCalendarSystem;
  hijriOffset: number;
  weekendPreset: WeekendPreset;
}

export const CALENDAR_LOCATIONS: CalendarLocationPreset[] = [
  {
    id: 'west-bengal-india',
    nameEn: 'West Bengal & India (Kolkata)',
    nameBn: 'পশ্চিমবঙ্গ ও ভারত (কলকাতা)',
    ruleSummaryBn: 'পশ্চিমবঙ্গ পঞ্জিকা · ভারতীয় চাঁদ (-১ দিন)',
    ruleSummaryEn: 'West Bengal Panjika · India Moon (-1 day)',
    timeZone: 'Asia/Kolkata',
    bengaliSystem: 'west-bengal-traditional',
    bengaliOffset: 0,
    hijriSystem: 'umalqura',
    hijriOffset: -1,
    weekendPreset: 'sat-sun',
  },
  {
    id: 'bangladesh',
    nameEn: 'Bangladesh (Dhaka)',
    nameBn: 'বাংলাদেশ (ঢাকা)',
    ruleSummaryBn: 'বাংলা একাডেমি · বাংলাদেশ চাঁদ (-১ দিন)',
    ruleSummaryEn: 'Bangla Academy · Bangladesh Moon (-1 day)',
    timeZone: 'Asia/Dhaka',
    bengaliSystem: 'bangladesh-revised',
    bengaliOffset: 0,
    hijriSystem: 'umalqura',
    hijriOffset: -1,
    weekendPreset: 'fri-sat',
  },
  {
    id: 'saudi-arabia',
    nameEn: 'Saudi Arabia (Makkah / Riyadh)',
    nameBn: 'সৌদি আরব (মক্কা-মদিনা)',
    ruleSummaryBn: 'বাংলা একাডেমি · উম্মুল কুরা (০ দিন)',
    ruleSummaryEn: 'Bangla Academy · Umm al-Qura (0 day)',
    timeZone: 'Asia/Riyadh',
    bengaliSystem: 'bangladesh-revised',
    bengaliOffset: 0,
    hijriSystem: 'umalqura',
    hijriOffset: 0,
    weekendPreset: 'fri-sat',
  },
  {
    id: 'uae-gulf',
    nameEn: 'UAE / Qatar / Kuwait / Oman',
    nameBn: 'সংযুক্ত আরব আমিরাত ও উপসাগরীয় দেশ',
    ruleSummaryBn: 'বাংলা একাডেমি · উপসাগরীয় হিজরি (০ দিন)',
    ruleSummaryEn: 'Bangla Academy · Gulf Hijri (0 day)',
    timeZone: 'Asia/Dubai',
    bengaliSystem: 'bangladesh-revised',
    bengaliOffset: 0,
    hijriSystem: 'umalqura',
    hijriOffset: 0,
    weekendPreset: 'fri-sat',
  },
  {
    id: 'pakistan',
    nameEn: 'Pakistan (Karachi / Lahore)',
    nameBn: 'পাকিস্তান (করাচি / লাহোর)',
    ruleSummaryBn: 'পঞ্জিকা · দক্ষিণ এশিয়া চাঁদ (-১ দিন)',
    ruleSummaryEn: 'Panjika · South Asia Moon (-1 day)',
    timeZone: 'Asia/Karachi',
    bengaliSystem: 'west-bengal-traditional',
    bengaliOffset: 0,
    hijriSystem: 'umalqura',
    hijriOffset: -1,
    weekendPreset: 'sat-sun',
  },
  {
    id: 'malaysia-singapore',
    nameEn: 'Malaysia & Singapore',
    nameBn: 'মালয়েশিয়া ও সিঙ্গাপুর',
    ruleSummaryBn: 'বাংলা একাডেমি · দক্ষিণ-পূর্ব এশিয়া (০ দিন)',
    ruleSummaryEn: 'Bangla Academy · SE Asia (0 day)',
    timeZone: 'Asia/Kuala_Lumpur',
    bengaliSystem: 'bangladesh-revised',
    bengaliOffset: 0,
    hijriSystem: 'umalqura',
    hijriOffset: 0,
    weekendPreset: 'sat-sun',
  },
  {
    id: 'uk-europe',
    nameEn: 'UK & Europe (London)',
    nameBn: 'যুক্তরাজ্য ও ইউরোপ (লন্ডন)',
    ruleSummaryBn: 'বাংলা একাডেমি · উম্মুল কুরা (০ দিন)',
    ruleSummaryEn: 'Bangla Academy · Umm al-Qura (0 day)',
    timeZone: 'Europe/London',
    bengaliSystem: 'bangladesh-revised',
    bengaliOffset: 0,
    hijriSystem: 'umalqura',
    hijriOffset: 0,
    weekendPreset: 'sat-sun',
  },
  {
    id: 'usa-canada',
    nameEn: 'USA & Canada (New York)',
    nameBn: 'আমেরিকা ও কানাডা (নিউ ইয়র্ক)',
    ruleSummaryBn: 'বাংলা একাডেমি · FCNA / উম্মুল কুরা (০ দিন)',
    ruleSummaryEn: 'Bangla Academy · FCNA / Umm al-Qura (0 day)',
    timeZone: 'America/New_York',
    bengaliSystem: 'bangladesh-revised',
    bengaliOffset: 0,
    hijriSystem: 'umalqura',
    hijriOffset: 0,
    weekendPreset: 'sat-sun',
  },
];

export function getLocationPreset(id: CalendarLocationId): CalendarLocationPreset {
  return CALENDAR_LOCATIONS.find((loc) => loc.id === id) ?? CALENDAR_LOCATIONS[0];
}

export function detectLocationFromTimezone(tz?: string): CalendarLocationPreset {
  const zone =
    tz ||
    (typeof Intl !== 'undefined'
      ? Intl.DateTimeFormat().resolvedOptions().timeZone
      : '') ||
    '';

  if (/Asia\/(Kolkata|Calcutta)/i.test(zone)) {
    return getLocationPreset('west-bengal-india');
  }
  if (/Asia\/Dhaka/i.test(zone)) {
    return getLocationPreset('bangladesh');
  }
  if (/Asia\/Riyadh/i.test(zone)) {
    return getLocationPreset('saudi-arabia');
  }
  if (/Asia\/(Dubai|Qatar|Kuwait|Bahrain|Muscat)/i.test(zone)) {
    return getLocationPreset('uae-gulf');
  }
  if (/Asia\/Karachi/i.test(zone)) {
    return getLocationPreset('pakistan');
  }
  if (/Asia\/(Kuala_Lumpur|Singapore|Jakarta|Brunei)/i.test(zone)) {
    return getLocationPreset('malaysia-singapore');
  }
  if (/^Europe\//i.test(zone)) {
    return getLocationPreset('uk-europe');
  }
  if (/^America\//i.test(zone)) {
    return getLocationPreset('usa-canada');
  }

  // Default to West Bengal & India (primary user region)
  return getLocationPreset('west-bengal-india');
}

/**
 * Maps GPS latitude & longitude to the matching regional Bengali + Hijri calendar preset.
 */
export function detectLocationFromCoordinates(
  lat: number,
  lon: number
): CalendarLocationPreset {
  // Bangladesh bounding polygon (approximate: 20.5°N–26.7°N, 88.02°E–92.7°E, excluding West Bengal west of 88.85°E south of 24.5°N)
  const inBangladesh =
    lat >= 20.5 &&
    lat <= 26.65 &&
    lon >= 88.05 &&
    lon <= 92.68 &&
    !(lon < 88.85 && lat < 24.3) &&
    !(lon > 91.2 && lat < 24.1 && lat > 23.0 && lon > 91.55); // excludes Tripura

  if (inBangladesh) {
    return getLocationPreset('bangladesh');
  }

  // India (including West Bengal, Tripura, Assam, etc.)
  if (lat >= 6.5 && lat <= 35.8 && lon >= 68.0 && lon <= 97.5) {
    return getLocationPreset('west-bengal-india');
  }

  // Pakistan
  if (lat >= 23.5 && lat <= 37.2 && lon >= 60.8 && lon < 75.5) {
    return getLocationPreset('pakistan');
  }

  // UAE / Qatar / Kuwait / Bahrain / Oman
  if (lat >= 16.5 && lat <= 30.2 && lon >= 46.5 && lon <= 60.0) {
    if (lon >= 50.5) {
      return getLocationPreset('uae-gulf');
    }
    return getLocationPreset('saudi-arabia');
  }

  // Saudi Arabia / Hijaz / Levant
  if (lat >= 12.0 && lat <= 33.0 && lon >= 34.0 && lon < 50.5) {
    return getLocationPreset('saudi-arabia');
  }

  // Malaysia / Singapore / Indonesia
  if (lat >= -11.0 && lat <= 7.5 && lon >= 95.0 && lon <= 141.0) {
    return getLocationPreset('malaysia-singapore');
  }

  // Europe / UK
  if (lat >= 35.0 && lat <= 71.0 && lon >= -11.0 && lon <= 40.0) {
    return getLocationPreset('uk-europe');
  }

  // North America
  if (lat >= 15.0 && lat <= 72.0 && lon >= -168.0 && lon <= -52.0) {
    return getLocationPreset('usa-canada');
  }

  return detectLocationFromTimezone();
}

export function applyLocationToSettings(
  prev: CalendarSettings,
  preset: CalendarLocationPreset,
  customLabel?: string
): CalendarSettings {
  return {
    ...prev,
    locationId: preset.id,
    locationLabel: customLabel || preset.nameBn,
    timeZone: preset.timeZone,
    bengaliSystem: preset.bengaliSystem,
    bengaliOffset: preset.bengaliOffset,
    hijriSystem: preset.hijriSystem,
    hijriOffset: preset.hijriOffset,
    weekendPreset: preset.weekendPreset,
  };
}
