import { DEFAULT_EVENTS } from '../data/defaultEvents';
import { CalendarEvent, CalendarLocationId, CalendarSettings } from '../types/calendar';
import {
  CALENDAR_LOCATIONS,
  detectLocationFromTimezone,
  getLocationPreset,
} from './calendarLocations';

const SETTINGS_KEY = 'panjika_hijri_settings_v3';
const EVENTS_KEY = 'panjika_hijri_events_v1';

const AUTO_LOCATION = detectLocationFromTimezone();

export const DEFAULT_SETTINGS: CalendarSettings = {
  locationId: AUTO_LOCATION.id,
  locationLabel: AUTO_LOCATION.nameBn,
  timeZone: AUTO_LOCATION.timeZone,
  calendarMode: 'all',
  bengaliSystem: AUTO_LOCATION.bengaliSystem,
  bengaliOffset: AUTO_LOCATION.bengaliOffset,
  hijriSystem: AUTO_LOCATION.hijriSystem,
  hijriOffset: AUTO_LOCATION.hijriOffset,
  language: 'en',
  weekendPreset: AUTO_LOCATION.weekendPreset,
  weekStartsOn: 0,
  theme: 'light',
  pageLayout: 'landscape',
  weekdayPosition: 'top',
  sideAlignment: 'left',
  languageDirection: 'auto',
};

export function loadSettings(): CalendarSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      const detected = detectLocationFromTimezone();
      return {
        ...DEFAULT_SETTINGS,
        locationId: detected.id,
        locationLabel: detected.nameBn,
        timeZone: detected.timeZone,
        bengaliSystem: detected.bengaliSystem,
        bengaliOffset: detected.bengaliOffset,
        hijriSystem: detected.hijriSystem,
        hijriOffset: detected.hijriOffset,
        weekendPreset: detected.weekendPreset,
      };
    }
    const parsed = JSON.parse(raw) as Partial<CalendarSettings>;
    const validModes = ['all', 'english', 'bengali', 'arabic'] as const;
    const validLangs = ['en', 'bn', 'ar'] as const;
    const validLocationIds = CALENDAR_LOCATIONS.map((l) => l.id);
    const resolvedLocationId: CalendarLocationId = validLocationIds.includes(
      parsed.locationId as CalendarLocationId
    )
      ? (parsed.locationId as CalendarLocationId)
      : detectLocationFromTimezone().id;
    const locPreset = getLocationPreset(resolvedLocationId);

    return {
      locationId: resolvedLocationId,
      locationLabel:
        typeof parsed.locationLabel === 'string' && parsed.locationLabel.trim()
          ? parsed.locationLabel
          : locPreset.nameBn,
      timeZone:
        typeof parsed.timeZone === 'string' && parsed.timeZone.trim()
          ? parsed.timeZone
          : locPreset.timeZone,
      calendarMode: validModes.includes(parsed.calendarMode as (typeof validModes)[number])
        ? (parsed.calendarMode as CalendarSettings['calendarMode'])
        : 'all',
      bengaliSystem:
        parsed.bengaliSystem === 'west-bengal-traditional' ||
        parsed.bengaliSystem === 'bangladesh-revised'
          ? parsed.bengaliSystem
          : locPreset.bengaliSystem,
      bengaliOffset:
        typeof parsed.bengaliOffset === 'number' &&
        parsed.bengaliOffset >= -2 &&
        parsed.bengaliOffset <= 2
          ? Math.round(parsed.bengaliOffset)
          : locPreset.bengaliOffset,
      hijriSystem: parsed.hijriSystem === 'tabular' ? 'tabular' : 'umalqura',
      hijriOffset:
        typeof parsed.hijriOffset === 'number' &&
        parsed.hijriOffset >= -2 &&
        parsed.hijriOffset <= 2
          ? Math.round(parsed.hijriOffset)
          : locPreset.hijriOffset,
      language: validLangs.includes(parsed.language as (typeof validLangs)[number])
        ? (parsed.language as CalendarSettings['language'])
        : 'en',
      weekendPreset:
        parsed.weekendPreset === 'sat-sun' ||
        parsed.weekendPreset === 'fri' ||
        parsed.weekendPreset === 'fri-sat'
          ? parsed.weekendPreset
          : locPreset.weekendPreset,
      weekStartsOn: parsed.weekStartsOn === 6 ? 6 : 0,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      pageLayout: parsed.pageLayout === 'portrait' ? 'portrait' : 'landscape',
      weekdayPosition: parsed.weekdayPosition === 'side' ? 'side' : 'top',
      sideAlignment: parsed.sideAlignment === 'right' ? 'right' : 'left',
      languageDirection: parsed.languageDirection === 'manual' ? 'manual' : 'auto',
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: CalendarSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadEvents(): CalendarEvent[] {
  try {
    const raw = localStorage.getItem(EVENTS_KEY);
    if (!raw) return DEFAULT_EVENTS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_EVENTS;
    return parsed.filter(isValidCalendarEvent);
  } catch {
    return DEFAULT_EVENTS;
  }
}

export function saveEvents(events: CalendarEvent[]): void {
  try {
    localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
  } catch {
    // Ignore storage quota errors
  }
}

export function isValidCalendarEvent(candidate: unknown): candidate is CalendarEvent {
  if (!candidate || typeof candidate !== 'object') return false;
  const e = candidate as Record<string, unknown>;
  const validCategories = ['islamic', 'bengali', 'national', 'holiday', 'personal'];
  const validRecurrences = [
    'fixed-gregorian',
    'annual-gregorian',
    'annual-bengali',
    'annual-hijri',
  ];
  return (
    typeof e.id === 'string' &&
    e.id.length > 0 &&
    typeof e.titleEn === 'string' &&
    typeof e.titleBn === 'string' &&
    validCategories.includes(String(e.category)) &&
    validRecurrences.includes(String(e.recurrence)) &&
    typeof e.isPublicHoliday === 'boolean'
  );
}

export function resetDefaultEvents(): CalendarEvent[] {
  saveEvents(DEFAULT_EVENTS);
  return DEFAULT_EVENTS;
}
