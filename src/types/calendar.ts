export type BengaliCalendarSystem = 'bangladesh-revised' | 'west-bengal-traditional';
export type HijriCalendarSystem = 'umalqura' | 'tabular';
export type DisplayLanguage = 'bn' | 'en' | 'ur' | 'ar';
export type CalendarDisplayMode = 'all' | 'english' | 'bengali' | 'arabic';
export type ActiveView = 'monthly' | 'annual' | 'ramadan' | 'converter' | 'events';
export type WeekendPreset = 'fri-sat' | 'sat-sun' | 'fri';

export type EventCategory = 'islamic' | 'bengali' | 'national' | 'holiday' | 'personal';
export type EventRecurrence = 'fixed-gregorian' | 'annual-gregorian' | 'annual-bengali' | 'annual-hijri';

export interface SimpleDate {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
}

export interface BengaliDate {
  year: number;
  month: number; // 1-12
  day: number; // 1-32
  monthNameEn: string;
  monthNameBn: string;
  monthNameUr: string;
  monthNameAr: string;
  seasonEn: string;
  seasonBn: string;
}

export interface HijriDate {
  year: number;
  month: number; // 1-12
  day: number; // 1-30
  monthNameEn: string;
  monthNameBn: string;
  monthNameUr: string;
  monthNameAr: string;
}

export type CalendarLocationId =
  | 'west-bengal-india'
  | 'bangladesh'
  | 'saudi-arabia'
  | 'uae-gulf'
  | 'pakistan'
  | 'malaysia-singapore'
  | 'uk-europe'
  | 'usa-canada';

export type PageLayout = 'portrait' | 'landscape';
export type WeekdayPosition = 'top' | 'side';
export type SideAlignment = 'left' | 'right';
export type LanguageDirection = 'auto' | 'manual';

export interface CalendarFontSizes {
  gregorian: number; // 12–28
  bengali: number;   // 8–18
  hijri: number;     // 8–18
  weekday: number;   // 9–18
  holiday: number;   // 8–16
}

export type TemplateBorderStyle = 'sharp' | 'rounded' | 'card';
export type TemplateHeaderStyle = 'solid' | 'tinted' | 'minimal';
export type TemplateFontStyle = 'sans' | 'serif' | 'display';

export interface CalendarTemplateTheme {
  active: boolean;
  name: string;
  imageDataUrl?: string;
  bgOpacity: number; // 0 to 0.45
  headerBg: string;
  headerText: string;
  headerAccent: string;
  gridBg: string;
  gridBorder: string;
  borderWidth: number; // 1 | 1.5 | 2
  borderStyle: TemplateBorderStyle;
  headerStyle: TemplateHeaderStyle;
  fontStyle: TemplateFontStyle;
  primaryText: string;
  weekdayBg: string;
  weekdayText: string;
  suggestedAlignment?: SideAlignment;
  palette?: string[];
}

export interface CalendarSettings {
  locationId: CalendarLocationId;
  locationLabel: string;
  timeZone: string;
  calendarMode: CalendarDisplayMode;
  bengaliSystem: BengaliCalendarSystem;
  bengaliOffset: number; // -2 to +2 days for regional Panjika adjustment
  hijriSystem: HijriCalendarSystem;
  hijriOffset: number; // -2 to +2 days for moon sighting adjustment
  language: DisplayLanguage;
  weekendPreset: WeekendPreset;
  weekStartsOn: 0 | 6; // 0 = Sunday, 6 = Saturday
  theme: 'light' | 'dark';
  pageLayout: PageLayout;
  weekdayPosition: WeekdayPosition;
  sideAlignment: SideAlignment;
  languageDirection: LanguageDirection;
  fontSizes: CalendarFontSizes;
  templateTheme: CalendarTemplateTheme;
}

export interface CalendarEvent {
  id: string;
  titleEn: string;
  titleBn: string;
  titleAr?: string;
  category: EventCategory;
  recurrence: EventRecurrence;
  /** For fixed-gregorian: YYYY-MM-DD */
  gregorianDate?: string;
  /** For annual-gregorian / annual-bengali / annual-hijri: month 1-12 */
  month?: number;
  /** For annual-gregorian / annual-bengali / annual-hijri: day 1-31 */
  day?: number;
  isPublicHoliday: boolean;
  specialRule?: 'last-friday-ramadan';
  description?: string;
  isSystemDefault?: boolean;
  updatedAt: string;
}

export interface EnrichedDay {
  iso: string; // YYYY-MM-DD
  gregorian: SimpleDate;
  dayOfWeek: number; // 0 = Sun ... 6 = Sat
  bengali: BengaliDate;
  hijri: HijriDate;
  isCurrentMonth: boolean;
  isToday: boolean;
  isWeekend: boolean;
  events: CalendarEvent[];
  hasPublicHoliday: boolean;
  hasIslamicHoliday: boolean;
  hasNonIslamicHoliday: boolean;
}
