import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  LocateFixed,
  MapPin,
  Menu,
  Moon,
  Phone,
  ShoppingBag,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import {
  ActiveView,
  BengaliCalendarSystem,
  CalendarDisplayMode,
  CalendarEvent,
  CalendarLocationId,
  CalendarSettings,
  EnrichedDay,
  HijriCalendarSystem,
  LanguageDirection,
  PageLayout,
  SideAlignment,
  SimpleDate,
  WeekdayPosition,
  WeekendPreset,
} from './types/calendar';
import { DesignItem, SiteData, SiteSection } from './types/site';
import {
  GREGORIAN_MONTHS,
  formatNum,
  getActiveMonthList,
  getActiveYearOptions,
  getDateCoordsForMode,
  getEffectiveLang,
  getTodaySimpleDate,
  gregorianToBengali,
  gregorianToHijri,
  resolveEffectiveSideAlignment,
  toArabicDigits,
  toBengaliDigits,
} from './utils/calendarEngine';
import {
  loadEvents,
  loadSettings,
  resetDefaultEvents,
  saveEvents,
  saveSettings,
} from './utils/storage';
import {
  buildWhatsAppUrl,
  loadSiteData,
  loadVipPassActive,
  saveSiteData,
  saveVipPassActive,
  triggerFreeDesignDownload,
} from './utils/siteStorage';
import {
  CALENDAR_LOCATIONS,
  applyLocationToSettings,
  detectLocationFromCoordinates,
  detectLocationFromTimezone,
  getLocationPreset,
} from './utils/calendarLocations';
import { HomeView } from './components/HomeView';
import { DesignStoreView } from './components/DesignStoreView';
import { WebsitePackageView } from './components/WebsitePackageView';
import { CoursesView } from './components/CoursesView';
import { OwnerPanelView } from './components/OwnerPanelView';
import { CartDrawer } from './components/CartDrawer';
import { MonthlyView } from './components/MonthlyView';
import { AnnualView } from './components/AnnualView';
import { RamadanView } from './components/RamadanView';
import { DateConverter } from './components/DateConverter';
import { EventAdminView } from './components/EventAdminView';
import { EventFormModal } from './components/EventFormModal';
import { ExportModal } from './components/ExportModal';

const SITE_NAV_ITEMS: { id: SiteSection; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'designs', label: 'Designs' },
  { id: 'website', label: 'Buy Website' },
  { id: 'courses', label: 'Courses' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'owner', label: 'Owner Panel' },
];

const CALENDAR_SUB_TABS: { id: ActiveView; label: string }[] = [
  { id: 'monthly', label: 'Monthly' },
  { id: 'annual', label: '12-Month' },
  { id: 'ramadan', label: 'Ramadan (রমজান)' },
  { id: 'converter', label: 'Converter' },
  { id: 'events', label: 'Events' },
];

const CALENDAR_MODE_TABS: { id: CalendarDisplayMode; label: string }[] = [
  { id: 'all', label: 'All 3' },
  { id: 'english', label: 'English' },
  { id: 'bengali', label: 'বাংলা' },
  { id: 'arabic', label: 'العربية' },
];

const WhatsAppGlyph = () => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className="w-3.5 h-3.5 shrink-0"
  >
    <path d="M12.031 2C6.504 2 2.008 6.496 2.008 12.023c0 1.766.462 3.49 1.339 5.012L2 22l5.106-1.339a9.973 9.973 0 0 0 4.925 1.298h.004c5.526 0 10.023-4.496 10.023-10.023C22.058 6.496 17.558 2 12.031 2zm5.847 14.23c-.246.693-1.441 1.326-1.988 1.404-.508.074-1.15.105-1.855-.118-.428-.136-.977-.318-1.68-.622-2.957-1.276-4.888-4.253-5.036-4.45-.148-.197-1.202-1.6-1.202-3.052 0-1.452.762-2.166 1.032-2.461.27-.295.59-.369.787-.369.197 0 .394.002.566.01.182.009.426-.069.666.508.246.591.836 2.043.91 2.19.074.148.123.32.025.517-.098.197-.148.32-.295.492-.148.172-.31.384-.443.516-.148.148-.301.309-.13.604.172.295.765 1.262 1.643 2.044 1.129 1.006 2.081 1.318 2.376 1.466.295.148.468.123.64-.074.172-.197.738-.861.935-1.157.197-.295.394-.246.664-.148.27.098 1.723.812 2.018.96.295.148.492.221.566.344.074.123.074.713-.172 1.406z" />
  </svg>
);

export default function App() {
  // Website Store, Courses & Owner Data
  const [siteSection, setSiteSection] = useState<SiteSection>('home');
  const [siteData, setSiteData] = useState<SiteData>(() => loadSiteData());
  const [vipPassActive, setVipPassActive] = useState<boolean>(() => loadVipPassActive());
  const [cartItemIds, setCartItemIds] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  // Calendar Studio State
  const [settings, setSettings] = useState<CalendarSettings>(() => loadSettings());
  const [events, setEvents] = useState<CalendarEvent[]>(() => loadEvents());
  const [activeView, setActiveView] = useState<ActiveView>('monthly');
  const [detectingLocation, setDetectingLocation] = useState(false);

  const today = useMemo(
    () => getTodaySimpleDate(settings.timeZone),
    [settings.timeZone]
  );

  const initialCoords = getDateCoordsForMode(today, settings.calendarMode, settings);
  const [viewYear, setViewYear] = useState<number>(initialCoords.year);
  const [viewMonth, setViewMonth] = useState<number>(initialCoords.month);
  const [selectedDate, setSelectedDate] = useState<SimpleDate>(today);

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [settingsBarOpen, setSettingsBarOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);

  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [prefillIso, setPrefillIso] = useState<string | undefined>(undefined);

  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveEvents(events);
  }, [events]);

  useEffect(() => {
    saveSiteData(siteData);
  }, [siteData]);

  useEffect(() => {
    saveVipPassActive(vipPassActive);
  }, [vipPassActive]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (msg: string) => setToast(msg);

  const navigateSection = (next: SiteSection) => {
    setSiteSection(next);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Design Store & Cart Handlers
  const cartItems = useMemo(
    () => siteData.designs.filter((d) => cartItemIds.includes(d.id)),
    [siteData.designs, cartItemIds]
  );

  const handleAddToCart = (design: DesignItem) => {
    if (!cartItemIds.includes(design.id)) {
      setCartItemIds((prev) => [...prev, design.id]);
      showToast(`Added "${design.titleEn}" to cart.`);
    }
    setCartOpen(true);
  };

  const handleDownloadFreeDesign = (design: DesignItem) => {
    triggerFreeDesignDownload(
      design.titleEn,
      design.titleBn,
      design.formats,
      design.dimensions,
      siteData.profile.centerName,
      siteData.profile.directorName,
      siteData.profile.phone,
      design.downloadUrl
    );
    showToast(`Unlocked & downloaded "${design.titleEn}" for FREE.`);
  };

  // Calendar Studio Handlers
  const updateSettings = (patch: Partial<CalendarSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleSwitchCalendarMode = (nextMode: CalendarDisplayMode) => {
    if (nextMode === settings.calendarMode) return;
    const nextSettings: CalendarSettings = { ...settings, calendarMode: nextMode };
    const coords = getDateCoordsForMode(selectedDate, nextMode, nextSettings);
    setSettings(nextSettings);
    setViewYear(coords.year);
    setViewMonth(coords.month);
  };

  const handlePrevMonth = () => {
    if (viewMonth === 1) {
      setViewYear((y) => y - 1);
      setViewMonth(12);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 12) {
      setViewYear((y) => y + 1);
      setViewMonth(1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleJumpToday = () => {
    const t = getTodaySimpleDate(settings.timeZone);
    const coords = getDateCoordsForMode(t, settings.calendarMode, settings);
    setViewYear(coords.year);
    setViewMonth(coords.month);
    setSelectedDate(t);
  };

  const applyRegionalPreset = (
    preset: ReturnType<typeof getLocationPreset>,
    sourceLabel?: string
  ) => {
    const nextSettings = applyLocationToSettings(settings, preset);
    const localToday = getTodaySimpleDate(nextSettings.timeZone);
    const coords = getDateCoordsForMode(
      localToday,
      nextSettings.calendarMode,
      nextSettings
    );
    setSettings(nextSettings);
    setSelectedDate(localToday);
    setViewYear(coords.year);
    setViewMonth(coords.month);
    showToast(
      sourceLabel
        ? `${sourceLabel}: ${preset.nameBn} (${preset.ruleSummaryBn})`
        : `লোকেশন সেট হয়েছে: ${preset.nameBn} (${preset.ruleSummaryBn})`
    );
  };

  const handleSelectLocation = (locationId: CalendarLocationId) => {
    const preset = getLocationPreset(locationId);
    applyRegionalPreset(preset);
  };

  const handleAutoDetectLocation = () => {
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      setDetectingLocation(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setDetectingLocation(false);
          const preset = detectLocationFromCoordinates(
            pos.coords.latitude,
            pos.coords.longitude
          );
          applyRegionalPreset(preset, 'GPS লোকেশন পাওয়া গেছে');
        },
        () => {
          setDetectingLocation(false);
          const preset = detectLocationFromTimezone();
          applyRegionalPreset(preset, 'অটো টাইমজোন লোকেশন');
        },
        { timeout: 6000, maximumAge: 300000 }
      );
    } else {
      const preset = detectLocationFromTimezone();
      applyRegionalPreset(preset, 'অটো টাইমজোন লোকেশন');
    }
  };

  const handleSelectDate = (date: SimpleDate) => {
    setSelectedDate(date);
    const coords = getDateCoordsForMode(date, settings.calendarMode, settings);
    if (coords.year !== viewYear || coords.month !== viewMonth) {
      setViewYear(coords.year);
      setViewMonth(coords.month);
    }
  };

  const handleJumpToMonth = (year: number, month: number, gregorianDate?: SimpleDate) => {
    setViewYear(year);
    setViewMonth(month);
    if (gregorianDate) {
      setSelectedDate(gregorianDate);
    }
    setActiveView('monthly');
  };

  const handleViewFromConverter = (gregDate: SimpleDate) => {
    const coords = getDateCoordsForMode(gregDate, settings.calendarMode, settings);
    setViewYear(coords.year);
    setViewMonth(coords.month);
    setSelectedDate(gregDate);
    setActiveView('monthly');
  };

  const handleSaveEvent = (saved: CalendarEvent) => {
    setEvents((prev) => {
      const exists = prev.some((e) => e.id === saved.id);
      if (exists) {
        return prev.map((e) => (e.id === saved.id ? saved : e));
      }
      return [saved, ...prev];
    });
    showToast(`Saved "${saved.titleEn}".`);
  };

  const handleDeleteEvent = (id: string) => {
    const target = events.find((e) => e.id === id);
    setEvents((prev) => prev.filter((e) => e.id !== id));
    if (target) {
      showToast(`Deleted "${target.titleEn}".`);
    }
  };

  const handleAddEventForDate = (day: EnrichedDay) => {
    setEditingEvent(null);
    setPrefillIso(day.iso);
    setEventModalOpen(true);
  };

  const handleEditEvent = (event: CalendarEvent) => {
    setEditingEvent(event);
    setPrefillIso(undefined);
    setEventModalOpen(true);
  };

  const handleResetDefaults = () => {
    const defaults = resetDefaultEvents();
    setEvents(defaults);
    showToast('Restored default Islamic, Bengali, and National observances.');
  };

  const handleImportEvents = (imported: CalendarEvent[]) => {
    setEvents(imported);
    showToast(`Imported ${imported.length} events successfully.`);
  };

  const todayBn = gregorianToBengali(today, settings.bengaliSystem, settings.bengaliOffset);
  const todayHj = gregorianToHijri(today, settings.hijriSystem, settings.hijriOffset);
  const activeMonthList = useMemo(() => getActiveMonthList(settings), [settings]);
  const activeYearOptions = useMemo(
    () => getActiveYearOptions(settings.calendarMode),
    [settings.calendarMode]
  );
  const effectiveLang = getEffectiveLang(settings);

  const whatsappContactHref = buildWhatsAppUrl(
    siteData.profile.whatsappCountryCode,
    siteData.profile.phone,
    `Assalamu Alaikum ${siteData.profile.directorName}, I am contacting you from ${siteData.profile.centerName} website.`
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Creator & Institution Masthead */}
      <div className="bg-emerald-950 text-emerald-50 border-b-2 border-amber-500/70">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-1.5 sm:gap-4 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-2.5">
            <span className="text-sm sm:text-base font-bold tracking-tight text-white">
              {siteData.profile.directorName}
            </span>
            <span className="hidden sm:inline text-emerald-500/70" aria-hidden="true">
              |
            </span>
            <span className="text-xs sm:text-sm font-medium text-amber-300">
              {siteData.profile.directorTitle}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href={`tel:+${siteData.profile.whatsappCountryCode}${siteData.profile.phone}`}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold tabular-nums text-emerald-100 hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
            >
              <Phone className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>Mob: {siteData.profile.phone}</span>
            </a>

            <a
              href={whatsappContactHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Contact on WhatsApp ${siteData.profile.phone}`}
              title={`WhatsApp: ${siteData.profile.phone}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-600/90 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <WhatsAppGlyph />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => navigateSection('home')}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-md cursor-pointer"
          >
            {siteData.profile.centerName}
          </button>

          <nav
            aria-label="Primary website navigation"
            className="hidden lg:flex items-center gap-6 text-sm font-medium"
          >
            {SITE_NAV_ITEMS.map((item) => {
              const active = siteSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateSection(item.id)}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-emerald-700 text-slate-900 dark:border-emerald-500 dark:text-slate-50 font-semibold'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Open design cart"
              className="relative inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span className="hidden sm:inline">Cart</span>
              {cartItems.length > 0 && (
                <span className="inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-md bg-emerald-700 text-white text-[11px] font-bold tabular-nums">
                  {cartItems.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
              }
              aria-label="Toggle light or dark mode"
              className="h-9 w-9 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {settings.theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="lg:hidden h-9 w-9 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2 flex flex-col gap-1"
          >
            {SITE_NAV_ITEMS.map((item) => {
              const active = siteSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateSection(item.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {siteSection === 'home' && (
          <HomeView
            siteData={siteData}
            vipPassActive={vipPassActive}
            onNavigate={navigateSection}
            onAddToCart={handleAddToCart}
            onDownloadFree={handleDownloadFreeDesign}
          />
        )}

        {siteSection === 'designs' && (
          <DesignStoreView
            siteData={siteData}
            vipPassActive={vipPassActive}
            cartItemIds={cartItemIds}
            onAddToCart={handleAddToCart}
            onDownloadFree={handleDownloadFreeDesign}
            onNavigate={navigateSection}
          />
        )}

        {siteSection === 'website' && (
          <WebsitePackageView
            siteData={siteData}
            vipPassActive={vipPassActive}
            onToggleVipPass={setVipPassActive}
            onNavigate={navigateSection}
            onToast={showToast}
          />
        )}

        {siteSection === 'courses' && (
          <CoursesView siteData={siteData} onToast={showToast} />
        )}

        {siteSection === 'owner' && (
          <OwnerPanelView
            siteData={siteData}
            vipPassActive={vipPassActive}
            onUpdateSiteData={setSiteData}
            onToggleVipPass={setVipPassActive}
            onToast={showToast}
          />
        )}

        {siteSection === 'calendar' && (
          <div className="space-y-5">
            {/* Calendar Studio Sub-Navigation & Export Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                {CALENDAR_SUB_TABS.map((item) => {
                  const active = activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveView(item.id)}
                      className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-emerald-700 text-white'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setExportModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Export Excel / PDF / SVG</span>
              </button>
            </div>

            {/* Workspace Context, Location Selector, 4-Way Calendar Mode & Calibration Toolbar */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 flex flex-col gap-3">
              {/* Location-Based Bengali & Arabic Date Bar */}
              <div className="pb-3 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 font-bengali">
                    <MapPin className="w-4 h-4 shrink-0" />
                    <span>লোকেশন অনুযায়ী বাংলা ও আরবি তারিখ:</span>
                  </span>

                  <select
                    aria-label="Select calendar location"
                    value={settings.locationId}
                    onChange={(e) =>
                      handleSelectLocation(e.target.value as CalendarLocationId)
                    }
                    className="h-9 px-3 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/30 text-xs sm:text-sm font-semibold font-bengali text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  >
                    {CALENDAR_LOCATIONS.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.nameBn} — {loc.nameEn}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={handleAutoDetectLocation}
                    disabled={detectingLocation}
                    className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-semibold font-bengali transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <LocateFixed className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {detectingLocation ? 'খোঁজা হচ্ছে...' : 'আমার লোকেশন দিন'}
                    </span>
                  </button>
                </div>

                <div className="text-xs text-slate-600 dark:text-slate-400 font-bengali">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {getLocationPreset(settings.locationId).ruleSummaryBn}
                  </span>
                  {(settings.bengaliOffset !==
                    getLocationPreset(settings.locationId).bengaliOffset ||
                    settings.hijriOffset !==
                      getLocationPreset(settings.locationId).hijriOffset) && (
                    <span className="ml-1.5 text-amber-700 dark:text-amber-400 font-medium">
                      (কাস্টম অফসেট চালু)
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <div
                    role="group"
                    aria-label="Choose calendar mode"
                    className="inline-flex p-1 bg-slate-100 dark:bg-slate-800 rounded-lg"
                  >
                    {CALENDAR_MODE_TABS.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => handleSwitchCalendarMode(tab.id)}
                        className={`px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          tab.id === 'arabic' ? 'font-arabic' : 'font-bengali'
                        } ${
                          settings.calendarMode === tab.id
                            ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleJumpToday}
                    className="text-xs sm:text-sm text-left hover:underline font-bengali text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      Today:{' '}
                    </span>
                    {settings.calendarMode === 'bengali' ? (
                      <span className="tabular-nums">
                        {toBengaliDigits(todayBn.day)} {todayBn.monthNameBn}{' '}
                        {toBengaliDigits(todayBn.year)}
                      </span>
                    ) : settings.calendarMode === 'arabic' ? (
                      <span className="font-arabic tabular-nums">
                        {toArabicDigits(todayHj.day)} {todayHj.monthNameAr}{' '}
                        {toArabicDigits(todayHj.year)} هـ
                      </span>
                    ) : settings.calendarMode === 'english' ? (
                      <span className="tabular-nums">
                        {today.day} {GREGORIAN_MONTHS[today.month - 1].shortEn} {today.year}
                      </span>
                    ) : (
                      <span className="tabular-nums">
                        {today.day} {GREGORIAN_MONTHS[today.month - 1].shortEn} {today.year} ·{' '}
                        {todayBn.day} {todayBn.monthNameEn} · {todayHj.day} {todayHj.monthNameEn}
                      </span>
                    )}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {activeView === 'monthly' && (
                    <div className="flex items-center gap-1.5">
                      <select
                        aria-label="Jump to month"
                        value={viewMonth}
                        onChange={(e) => setViewMonth(Number(e.target.value))}
                        className={`h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 ${
                          settings.calendarMode === 'arabic' ? 'font-arabic' : 'font-bengali'
                        }`}
                      >
                        {activeMonthList.map((m) => (
                          <option key={m.month} value={m.month}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                      <select
                        aria-label="Jump to year"
                        value={viewYear}
                        onChange={(e) => setViewYear(Number(e.target.value))}
                        className={`h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm font-medium tabular-nums text-slate-800 dark:text-slate-200 ${
                          settings.calendarMode === 'arabic' ? 'font-arabic' : 'font-bengali'
                        }`}
                      >
                        {activeYearOptions.map((y) => (
                          <option key={y} value={y}>
                            {formatNum(y, effectiveLang)}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {settings.calendarMode === 'all' && (
                    <div className="inline-flex p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                      {(
                        [
                          { id: 'en', label: 'EN' },
                          { id: 'bn', label: 'বাংলা' },
                          { id: 'ar', label: 'عربي' },
                        ] as const
                      ).map((l) => (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => updateSettings({ language: l.id })}
                          className={`px-2 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                            l.id === 'ar' ? 'font-arabic' : 'font-bengali'
                          } ${
                            settings.language === l.id
                              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                              : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {l.label}
                        </button>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setSettingsBarOpen((v) => !v)}
                    aria-expanded={settingsBarOpen}
                    className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      settingsBarOpen
                        ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Settings</span>
                  </button>
                </div>
              </div>

              {settingsBarOpen && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Bengali Calendar System
                    </label>
                    <select
                      value={settings.bengaliSystem}
                      onChange={(e) =>
                        updateSettings({
                          bengaliSystem: e.target.value as BengaliCalendarSystem,
                        })
                      }
                      className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                    >
                      <option value="bangladesh-revised">Bangla Academy Revised (BD)</option>
                      <option value="west-bengal-traditional">
                        West Bengal Traditional (Panjika)
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Bengali Date Offset (বাংলা তারিখ)
                    </label>
                    <div className="grid grid-cols-5 gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                      {[-2, -1, 0, 1, 2].map((offset) => (
                        <button
                          key={offset}
                          type="button"
                          onClick={() => updateSettings({ bengaliOffset: offset })}
                          className={`h-8 rounded-md font-mono-tabular font-semibold transition-colors cursor-pointer ${
                            settings.bengaliOffset === offset
                              ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                          }`}
                        >
                          {offset > 0 ? `+${offset}` : offset}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Hijri Calculation Method
                    </label>
                    <select
                      value={settings.hijriSystem}
                      onChange={(e) =>
                        updateSettings({ hijriSystem: e.target.value as HijriCalendarSystem })
                      }
                      className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                    >
                      <option value="umalqura">Umm al-Qura (Astronomical)</option>
                      <option value="tabular">Tabular Islamic (Civil)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Hijri Crescent Offset (হিজরি তারিখ)
                    </label>
                    <div className="grid grid-cols-5 gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                      {[-2, -1, 0, 1, 2].map((offset) => (
                        <button
                          key={offset}
                          type="button"
                          onClick={() => updateSettings({ hijriOffset: offset })}
                          className={`h-8 rounded-md font-mono-tabular font-semibold transition-colors cursor-pointer ${
                            settings.hijriOffset === offset
                              ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                          }`}
                        >
                          {offset > 0 ? `+${offset}` : offset}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Weekend &amp; Week Start
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <select
                        aria-label="Weekend days"
                        value={settings.weekendPreset}
                        onChange={(e) =>
                          updateSettings({ weekendPreset: e.target.value as WeekendPreset })
                        }
                        className="h-9 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                      >
                        <option value="fri-sat">Fri–Sat</option>
                        <option value="sat-sun">Sat–Sun</option>
                        <option value="fri">Friday only</option>
                      </select>
                      <select
                        aria-label="Week starts on"
                        value={settings.weekStartsOn}
                        onChange={(e) =>
                          updateSettings({ weekStartsOn: Number(e.target.value) as 0 | 6 })
                        }
                        className="h-9 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                      >
                        <option value={0}>Start Sun</option>
                        <option value={6}>Start Sat</option>
                      </select>
                    </div>
                  </div>

                  {/* Calendar Design Controls */}
                  <div className="sm:col-span-2 lg:col-span-5 pt-3 mt-1 border-t border-slate-200 dark:border-slate-800">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                      <span className="font-bold text-slate-800 dark:text-slate-100 text-xs">
                        Calendar Design Controls (ক্যালেন্ডার ডিজাইন ও লেআউট)
                      </span>
                      <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                        Active:{' '}
                        {settings.pageLayout === 'portrait' ? 'Portrait' : 'Landscape'} · Days:{' '}
                        {settings.weekdayPosition === 'side' ? 'Side' : 'Top'} ·{' '}
                        {resolveEffectiveSideAlignment(settings) === 'right'
                          ? 'Right Side'
                          : 'Left Side'}{' '}
                        ({settings.languageDirection === 'auto' ? 'Auto' : 'Manual'})
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {/* Page Layout */}
                      <div>
                        <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                          Page Layout (পৃষ্ঠার মাপ)
                        </label>
                        <div className="grid grid-cols-2 gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                          {(
                            [
                              { id: 'portrait', label: 'Portrait' },
                              { id: 'landscape', label: 'Landscape' },
                            ] as { id: PageLayout; label: string }[]
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => updateSettings({ pageLayout: opt.id })}
                              className={`h-8 px-2 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap font-bengali ${
                                settings.pageLayout === opt.id
                                  ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Day Name Position (Weekday Headers) */}
                      <div>
                        <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                          Day Name (বারের নাম)
                        </label>
                        <div className="grid grid-cols-2 gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                          {(
                            [
                              { id: 'top', label: 'Top (উপরে)' },
                              { id: 'side', label: 'Side (পাশে)' },
                            ] as { id: WeekdayPosition; label: string }[]
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => updateSettings({ weekdayPosition: opt.id })}
                              className={`h-8 px-2 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap font-bengali ${
                                settings.weekdayPosition === opt.id
                                  ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Language Direction */}
                      <div>
                        <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                          Language Direction (ভাষার দিক)
                        </label>
                        <div className="grid grid-cols-2 gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                          {(
                            [
                              { id: 'auto', label: 'Auto (স্বয়ংক্রিয়)' },
                              { id: 'manual', label: 'Manual (নিজস্ব)' },
                            ] as { id: LanguageDirection; label: string }[]
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => updateSettings({ languageDirection: opt.id })}
                              className={`h-8 px-2 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap font-bengali ${
                                settings.languageDirection === opt.id
                                  ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Side Alignment */}
                      <div>
                        <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                          Side Alignment (ডান / বাঁ পাশ)
                        </label>
                        <div className="grid grid-cols-2 gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                          {(
                            [
                              { id: 'left', label: 'Left (বাঁ পাশে)' },
                              { id: 'right', label: 'Right (ডান পাশে)' },
                            ] as { id: SideAlignment; label: string }[]
                          ).map((opt) => {
                            const active = resolveEffectiveSideAlignment(settings) === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  updateSettings({
                                    languageDirection: 'manual',
                                    sideAlignment: opt.id,
                                  })
                                }
                                className={`h-8 px-2 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap font-bengali ${
                                  active
                                    ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {activeView === 'monthly' && (
              <MonthlyView
                year={viewYear}
                month={viewMonth}
                selectedDate={selectedDate}
                settings={settings}
                events={events}
                onSelectDate={handleSelectDate}
                onPrevMonth={handlePrevMonth}
                onNextMonth={handleNextMonth}
                onAddEventForDate={handleAddEventForDate}
                onEditEvent={handleEditEvent}
                onDeleteEvent={handleDeleteEvent}
              />
            )}

            {activeView === 'annual' && (
              <AnnualView
                year={viewYear}
                settings={settings}
                events={events}
                onChangeYear={(y) => setViewYear(y)}
                onJumpToMonth={handleJumpToMonth}
              />
            )}

            {activeView === 'ramadan' && (
              <RamadanView
                settings={settings}
                directorName={siteData.profile.directorName}
                centerName={siteData.profile.centerName}
                phone={siteData.profile.phone}
                onUpdateHijriOffset={(offset) => updateSettings({ hijriOffset: offset })}
                onToast={showToast}
              />
            )}

            {activeView === 'converter' && (
              <DateConverter
                settings={settings}
                events={events}
                onViewInCalendar={handleViewFromConverter}
              />
            )}

            {activeView === 'events' && (
              <EventAdminView
                events={events}
                onCreateNew={() => {
                  setEditingEvent(null);
                  setPrefillIso(undefined);
                  setEventModalOpen(true);
                }}
                onEdit={handleEditEvent}
                onDelete={handleDeleteEvent}
                onResetDefaults={handleResetDefaults}
                onImportEvents={handleImportEvents}
              />
            )}
          </div>
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 mt-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>
              <strong className="font-semibold text-slate-700 dark:text-slate-200">
                {siteData.profile.directorName}
              </strong>{' '}
              · {siteData.profile.directorTitle} · Mob:{' '}
              <a
                href={`tel:+${siteData.profile.whatsappCountryCode}${siteData.profile.phone}`}
                className="font-mono-tabular hover:text-emerald-700 dark:hover:text-emerald-400 underline-offset-2 hover:underline"
              >
                {siteData.profile.phone}
              </a>
            </span>
            <a
              href={whatsappContactHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              <WhatsAppGlyph />
              <span>WhatsApp</span>
            </a>
          </span>

          <div className="flex flex-wrap items-center gap-4">
            {SITE_NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateSection(item.id)}
                className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </footer>

      {/* Slide-over Cart & Checkout Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        items={cartItems}
        siteData={siteData}
        vipPassActive={vipPassActive}
        onClose={() => setCartOpen(false)}
        onRemoveItem={(id) =>
          setCartItemIds((prev) => prev.filter((item) => item !== id))
        }
        onClearCart={() => setCartItemIds([])}
        onOrderComplete={showToast}
      />

      {/* Calendar Modals */}
      <EventFormModal
        isOpen={eventModalOpen}
        initialEvent={editingEvent}
        prefillIsoDate={prefillIso}
        onClose={() => setEventModalOpen(false)}
        onSave={handleSaveEvent}
      />

      <ExportModal
        isOpen={exportModalOpen}
        year={viewYear}
        month={viewMonth}
        selectedDate={selectedDate}
        defaultScope={activeView === 'annual' ? 'annual' : 'monthly'}
        settings={settings}
        events={events}
        onUpdateSettings={updateSettings}
        onClose={() => setExportModalOpen(false)}
        onExportComplete={showToast}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-medium shadow-lg max-w-md"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-700 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
