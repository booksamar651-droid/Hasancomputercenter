import { DEFAULT_EVENTS } from '../data/defaultEvents';
import {
  CalendarEvent,
  CalendarFontSizes,
  CalendarLocationId,
  CalendarSettings,
  CalendarTemplateTheme,
  TemplateBorderStyle,
  TemplateFontStyle,
  TemplateHeaderStyle,
} from '../types/calendar';
import {
  CALENDAR_LOCATIONS,
  detectLocationFromTimezone,
  getLocationPreset,
} from './calendarLocations';

const SETTINGS_KEY = 'panjika_hijri_settings_v3';
const EVENTS_KEY = 'panjika_hijri_events_v1';
const EVENTS_MIGRATION_KEY = 'panjika_hijri_events_migrated_wb_v2';

const AUTO_LOCATION = detectLocationFromTimezone();

export const DEFAULT_FONT_SIZES: CalendarFontSizes = {
  gregorian: 16,
  bengali: 11,
  hijri: 10,
  weekday: 12,
  holiday: 10,
};

export const FONT_SIZE_LIMITS: Record<
  keyof CalendarFontSizes,
  { min: number; max: number }
> = {
  gregorian: { min: 12, max: 28 },
  bengali: { min: 8, max: 18 },
  hijri: { min: 8, max: 18 },
  weekday: { min: 9, max: 18 },
  holiday: { min: 8, max: 16 },
};

export const DEFAULT_TEMPLATE_THEME: CalendarTemplateTheme = {
  active: false,
  name: '',
  imageDataUrl: undefined,
  bgOpacity: 0.14,
  headerBg: '#0F172A',
  headerText: '#FFFFFF',
  headerAccent: '#047857',
  gridBg: '#FFFFFF',
  gridBorder: '#CBD5E1',
  borderWidth: 1,
  borderStyle: 'rounded',
  headerStyle: 'solid',
  fontStyle: 'sans',
  primaryText: '#0F172A',
  weekdayBg: '#F1F5F9',
  weekdayText: '#334155',
  suggestedAlignment: undefined,
  palette: [],
};

function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.round(val)));
}

function sanitizeHex(val: unknown, fallback: string): string {
  if (typeof val === 'string' && /^#[0-9A-Fa-f]{6}$/.test(val.trim())) {
    return val.trim().toUpperCase();
  }
  return fallback;
}

function sanitizeFontSizes(raw: unknown): CalendarFontSizes {
  const src = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  return {
    gregorian: clampNum(src.gregorian, FONT_SIZE_LIMITS.gregorian.min, FONT_SIZE_LIMITS.gregorian.max, DEFAULT_FONT_SIZES.gregorian),
    bengali: clampNum(src.bengali, FONT_SIZE_LIMITS.bengali.min, FONT_SIZE_LIMITS.bengali.max, DEFAULT_FONT_SIZES.bengali),
    hijri: clampNum(src.hijri, FONT_SIZE_LIMITS.hijri.min, FONT_SIZE_LIMITS.hijri.max, DEFAULT_FONT_SIZES.hijri),
    weekday: clampNum(src.weekday, FONT_SIZE_LIMITS.weekday.min, FONT_SIZE_LIMITS.weekday.max, DEFAULT_FONT_SIZES.weekday),
    holiday: clampNum(src.holiday, FONT_SIZE_LIMITS.holiday.min, FONT_SIZE_LIMITS.holiday.max, DEFAULT_FONT_SIZES.holiday),
  };
}

function sanitizeTemplateTheme(raw: unknown): CalendarTemplateTheme {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_TEMPLATE_THEME };
  const src = raw as Record<string, unknown>;
  const validBorderStyles: TemplateBorderStyle[] = ['sharp', 'rounded', 'card'];
  const validHeaderStyles: TemplateHeaderStyle[] = ['solid', 'tinted', 'minimal'];
  const validFontStyles: TemplateFontStyle[] = ['sans', 'serif', 'display'];
  const bw = src.borderWidth === 1.5 || src.borderWidth === 2 ? src.borderWidth : 1;
  const opacity =
    typeof src.bgOpacity === 'number' && Number.isFinite(src.bgOpacity)
      ? Math.max(0, Math.min(0.45, Math.round(src.bgOpacity * 100) / 100))
      : DEFAULT_TEMPLATE_THEME.bgOpacity;

  return {
    active: Boolean(src.active),
    name: typeof src.name === 'string' ? src.name.slice(0, 80) : '',
    imageDataUrl:
      typeof src.imageDataUrl === 'string' && src.imageDataUrl.startsWith('data:image/')
        ? src.imageDataUrl
        : undefined,
    bgOpacity: opacity,
    headerBg: sanitizeHex(src.headerBg, DEFAULT_TEMPLATE_THEME.headerBg),
    headerText: sanitizeHex(src.headerText, DEFAULT_TEMPLATE_THEME.headerText),
    headerAccent: sanitizeHex(src.headerAccent, DEFAULT_TEMPLATE_THEME.headerAccent),
    gridBg: sanitizeHex(src.gridBg, DEFAULT_TEMPLATE_THEME.gridBg),
    gridBorder: sanitizeHex(src.gridBorder, DEFAULT_TEMPLATE_THEME.gridBorder),
    borderWidth: bw,
    borderStyle: validBorderStyles.includes(src.borderStyle as TemplateBorderStyle)
      ? (src.borderStyle as TemplateBorderStyle)
      : 'rounded',
    headerStyle: validHeaderStyles.includes(src.headerStyle as TemplateHeaderStyle)
      ? (src.headerStyle as TemplateHeaderStyle)
      : 'solid',
    fontStyle: validFontStyles.includes(src.fontStyle as TemplateFontStyle)
      ? (src.fontStyle as TemplateFontStyle)
      : 'sans',
    primaryText: sanitizeHex(src.primaryText, DEFAULT_TEMPLATE_THEME.primaryText),
    weekdayBg: sanitizeHex(src.weekdayBg, DEFAULT_TEMPLATE_THEME.weekdayBg),
    weekdayText: sanitizeHex(src.weekdayText, DEFAULT_TEMPLATE_THEME.weekdayText),
    suggestedAlignment:
      src.suggestedAlignment === 'left' || src.suggestedAlignment === 'right'
        ? src.suggestedAlignment
        : undefined,
    palette: Array.isArray(src.palette)
      ? src.palette
          .filter((c): c is string => typeof c === 'string' && /^#[0-9A-Fa-f]{6}$/.test(c))
          .slice(0, 6)
      : [],
  };
}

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
  fontSizes: { ...DEFAULT_FONT_SIZES },
  templateTheme: { ...DEFAULT_TEMPLATE_THEME },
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
        fontSizes: { ...DEFAULT_FONT_SIZES },
        templateTheme: { ...DEFAULT_TEMPLATE_THEME },
      };
    }
    const parsed = JSON.parse(raw) as Partial<CalendarSettings>;
    const validModes = ['all', 'english', 'bengali', 'arabic'] as const;
    const validLangs = ['en', 'bn', 'ur', 'ar'] as const;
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
      fontSizes: sanitizeFontSizes(parsed.fontSizes),
      templateTheme: sanitizeTemplateTheme(parsed.templateTheme),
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
    if (!raw) {
      localStorage.setItem(EVENTS_MIGRATION_KEY, '1');
      return DEFAULT_EVENTS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      localStorage.setItem(EVENTS_MIGRATION_KEY, '1');
      return DEFAULT_EVENTS;
    }
    const existing = parsed.filter(isValidCalendarEvent);
    const migrated = localStorage.getItem(EVENTS_MIGRATION_KEY) === '1';
    if (!migrated) {
      const customEvents = existing.filter((e) => !e.isSystemDefault);
      const mergedSystem = DEFAULT_EVENTS.map((def) => {
        const prev = existing.find((e) => e.id === def.id);
        return prev && prev.updatedAt !== def.updatedAt ? prev : def;
      });
      const merged = [...mergedSystem, ...customEvents];
      saveEvents(merged);
      localStorage.setItem(EVENTS_MIGRATION_KEY, '1');
      return merged;
    }
    return existing;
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
