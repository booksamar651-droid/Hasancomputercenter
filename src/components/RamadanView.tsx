import React, { useEffect, useMemo, useRef, useState } from 'react';
import ExcelJS from 'exceljs';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  LocateFixed,
  MapPin,
  MessageCircle,
  MoonStar,
  Printer,
  SlidersHorizontal,
  Sunrise,
  Sunset,
} from 'lucide-react';
import { CalendarSettings } from '../types/calendar';
import {
  GREGORIAN_MONTHS,
  WEEKDAYS,
  toArabicDigits,
  toBengaliDigits,
} from '../utils/calendarEngine';
import {
  RAMADAN_CALC_METHODS,
  RAMADAN_CITIES,
  RamadanCalcMethod,
  RamadanCity,
  RamadanCopyScript,
  RamadanDayRow,
  buildRamadanCopyText,
  buildRamadanTimetable,
  getDefaultCityForLocation,
  getRamadanSeasonOptions,
} from '../utils/ramadanEngine';
import { detectLocationFromCoordinates } from '../utils/calendarLocations';
import { DemoWatermark } from './DemoWatermark';
import { useLanguage } from '../i18n/LanguageContext';
import { interpolate } from '../i18n/translations';

interface RamadanViewProps {
  settings: CalendarSettings;
  directorName: string;
  centerName: string;
  phone: string;
  onUpdateHijriOffset: (offset: number) => void;
  onToast: (msg: string) => void;
  isDemoMode?: boolean;
  onDemoBlocked?: (actionLabel: string) => void;
}

const QUICK_YEARS = [2026, 2027, 2028, 2029, 2030];

const ASHRA_LABELS = {
  1: {
    bn: 'প্রথম আশরা — রহমত (১–১০ রমজান)',
    en: '1st Ashra — Mercy (Days 1–10)',
    ar: 'العشر الأول — الرحمة (١–١٠ رمضان)',
  },
  2: {
    bn: 'দ্বিতীয় আশরা — মাগফিরাত (১১–২০ রমজান)',
    en: '2nd Ashra — Forgiveness (Days 11–20)',
    ar: 'العشر الثاني — المغفرة (١١–٢٠ رمضان)',
  },
  3: {
    bn: 'তৃতীয় আশরা — নাজাত (২১–৩০ রমজান)',
    en: '3rd Ashra — Protection (Days 21–30)',
    ar: 'العشر الأخير — العتق من النار (٢١–٣٠ رمضان)',
  },
} as const;

async function copyText(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  if (typeof document === 'undefined') return false;
  try {
    const el = document.createElement('textarea');
    el.value = text;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.left = '-9999px';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.focus();
    el.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

async function exportRamadanExcel(
  rows: RamadanDayRow[],
  hijriYear: number,
  placeBn: string,
  placeEn: string,
  centerName: string,
  directorName: string,
  phone: string
): Promise<void> {
  const wb = new ExcelJS.Workbook();
  wb.creator = centerName;
  const gYear = rows[0]?.day.gregorian.year ?? 2027;
  const ws = wb.addWorksheet(`Ramadan ${hijriYear} (${gYear})`, {
    views: [{ showGridLines: true }],
  });

  ws.columns = [
    { width: 9 },
    { width: 17 },
    { width: 17 },
    { width: 11 },
    { width: 15 },
    { width: 14 },
    { width: 15 },
    { width: 14 },
  ];

  // Title banner
  ws.mergeCells('A1:H1');
  const titleCell = ws.getCell('A1');
  titleCell.value = `পবিত্র রমজান ${toBengaliDigits(hijriYear)} হিজরি (${gYear}) — সাহরি ও ইফতারের সময়সূচী | ${placeBn}`;
  titleCell.font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF064E3B' } };
  titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
  ws.getRow(1).height = 34;

  // Subtitle banner
  ws.mergeCells('A2:H2');
  const subCell = ws.getCell('A2');
  subCell.value = `${centerName} · ${directorName} · Mob/WhatsApp: ${phone} · Location: ${placeEn}`;
  subCell.font = { size: 10, color: { argb: 'FFFEF3C7' }, bold: true };
  subCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF065F46' } };
  subCell.alignment = { horizontal: 'center', vertical: 'middle' };
  ws.getRow(2).height = 22;

  // Column header
  const headers = [
    'রোজা',
    'ইংরেজি তারিখ',
    'বাংলা তারিখ',
    'বার',
    'সাহরি শেষ',
    'সূর্যোদয়',
    'ইফতার',
    'রোজার সময়',
  ];
  const headerRow = ws.addRow(headers);
  headerRow.height = 26;
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, size: 11, color: { argb: 'FF064E3B' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD1FAE5' } };
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
    cell.border = {
      top: { style: 'thin', color: { argb: 'FF047857' } },
      bottom: { style: 'medium', color: { argb: 'FF047857' } },
      left: { style: 'thin', color: { argb: 'FFA7F3D0' } },
      right: { style: 'thin', color: { argb: 'FFA7F3D0' } },
    };
  });

  let lastAshra = 0;
  for (const r of rows) {
    if (r.ashra !== lastAshra) {
      lastAshra = r.ashra;
      const ashraRow = ws.addRow([ASHRA_LABELS[r.ashra].bn]);
      ws.mergeCells(`A${ashraRow.number}:H${ashraRow.number}`);
      ashraRow.height = 21;
      const c = ashraRow.getCell(1);
      c.font = { bold: true, size: 10, color: { argb: 'FF92400E' } };
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF3C7' } };
      c.alignment = { horizontal: 'center', vertical: 'middle' };
    }

    const g = r.day.gregorian;
    const b = r.day.bengali;
    const wd = WEEKDAYS[r.day.dayOfWeek];
    const isFriday = r.day.dayOfWeek === 5;
    const dataRow = ws.addRow([
      toBengaliDigits(String(r.rozaNumber).padStart(2, '0')),
      `${g.day} ${GREGORIAN_MONTHS[g.month - 1].shortEn} ${g.year}`,
      `${toBengaliDigits(b.day)} ${b.monthNameBn}`,
      wd.shortBn,
      r.sehriBn,
      r.sunriseBn,
      r.iftarBn,
      r.durationBn,
    ]);
    dataRow.height = 22;
    dataRow.eachCell((cell, colNumber) => {
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
      cell.font = {
        size: 10,
        bold: colNumber === 1 || colNumber === 5 || colNumber === 7,
        color: {
          argb: isFriday
            ? 'FFBE123C'
            : colNumber === 5
              ? 'FF065F46'
              : colNumber === 7
                ? 'FFB45309'
                : 'FF1E293B',
        },
      };
      if (isFriday) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF1F2' } };
      } else if (r.rozaNumber % 2 === 0) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
      }
      cell.border = {
        top: { style: 'hair', color: { argb: 'FFCBD5E1' } },
        bottom: { style: 'hair', color: { argb: 'FFCBD5E1' } },
        left: { style: 'hair', color: { argb: 'FFCBD5E1' } },
        right: { style: 'hair', color: { argb: 'FFCBD5E1' } },
      };
    });
  }

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ramadan-${hijriYear}-${gYear}-${placeEn.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.xlsx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const RamadanView: React.FC<RamadanViewProps> = ({
  settings,
  directorName,
  centerName,
  phone,
  onUpdateHijriOffset,
  onToast,
  isDemoMode = false,
  onDemoBlocked,
}) => {
  const { t, lang: appLang } = useLanguage();
  const defaultCity = useMemo(
    () => getDefaultCityForLocation(settings.locationId),
    [settings.locationId]
  );

  const [selectedCityId, setSelectedCityId] = useState<string>(defaultCity.id);
  const [customGps, setCustomGps] = useState<{
    lat: number;
    lon: number;
    labelBn: string;
    labelEn: string;
    timeZone: string;
  } | null>(null);
  const [detectingGps, setDetectingGps] = useState(false);

  const [calcMethod, setCalcMethod] = useState<RamadanCalcMethod>(defaultCity.defaultMethod);
  const [sehriBuffer, setSehriBuffer] = useState<number>(defaultCity.defaultSehriBuffer);
  const [iftarBuffer, setIftarBuffer] = useState<number>(defaultCity.defaultIftarBuffer);
  const [showAdjustPanel, setShowAdjustPanel] = useState(false);
  const [tableLang, setTableLang] = useState<'bn' | 'en' | 'ar'>(
    appLang === 'bn' ? 'bn' : appLang === 'ar' ? 'ar' : 'en'
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setTableLang(appLang === 'bn' ? 'bn' : appLang === 'ar' ? 'ar' : 'en');
  }, [appLang]);

  // Sync default city when user changes global location in Calendar toolbar
  useEffect(() => {
    setCustomGps(null);
    setSelectedCityId(defaultCity.id);
    setCalcMethod(defaultCity.defaultMethod);
    setSehriBuffer(defaultCity.defaultSehriBuffer);
    setIftarBuffer(defaultCity.defaultIftarBuffer);
  }, [defaultCity]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const seasons = useMemo(() => getRamadanSeasonOptions(settings), [settings]);

  // Default to upcoming Ramadan 2027 (or first season >= 2027)
  const [selectedHijriYear, setSelectedHijriYear] = useState<number>(() => {
    const s2027 = seasons.find((s) => s.gregorianYear === 2027);
    return s2027?.hijriYear ?? seasons[0]?.hijriYear ?? 1448;
  });

  const activeSeasonIdx = Math.max(
    0,
    seasons.findIndex((s) => s.hijriYear === selectedHijriYear)
  );
  const activeSeason = seasons[activeSeasonIdx] ?? seasons[0];

  const activeCity: RamadanCity = useMemo(
    () => RAMADAN_CITIES.find((c) => c.id === selectedCityId) ?? defaultCity,
    [selectedCityId, defaultCity]
  );

  const activeLat = customGps?.lat ?? activeCity.lat;
  const activeLon = customGps?.lon ?? activeCity.lon;
  const activeTz = customGps?.timeZone ?? activeCity.timeZone;
  const placeNameBn = customGps?.labelBn ?? activeCity.nameBn;
  const placeNameEn = customGps?.labelEn ?? activeCity.nameEn;
  const placeNameAr = customGps ? customGps.labelEn : activeCity.nameAr;

  const rows = useMemo(() => {
    if (!activeSeason) return [];
    return buildRamadanTimetable(
      activeSeason.hijriYear,
      activeLat,
      activeLon,
      activeTz,
      calcMethod,
      sehriBuffer,
      iftarBuffer,
      settings
    );
  }, [
    activeSeason,
    activeLat,
    activeLon,
    activeTz,
    calcMethod,
    sehriBuffer,
    iftarBuffer,
    settings,
  ]);

  const handleSelectCity = (cityId: string) => {
    const city = RAMADAN_CITIES.find((c) => c.id === cityId);
    if (!city) return;
    setCustomGps(null);
    setSelectedCityId(city.id);
    setCalcMethod(city.defaultMethod);
    setSehriBuffer(city.defaultSehriBuffer);
    setIftarBuffer(city.defaultIftarBuffer);
  };

  const handleDetectGps = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      onToast('GPS is not supported on this browser. Please select a city.');
      return;
    }
    setDetectingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setDetectingGps(false);
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lon = Number(pos.coords.longitude.toFixed(4));
        const region = detectLocationFromCoordinates(lat, lon);
        const tz =
          Intl.DateTimeFormat().resolvedOptions().timeZone || region.timeZone;
        const coordStr = `${lat}°N, ${lon}°E`;
        setCustomGps({
          lat,
          lon,
          labelBn: `আপনার GPS লোকেশন (${coordStr})`,
          labelEn: interpolate(t.uiExtra.ramadanGpsLabel, { coords: coordStr }),
          timeZone: tz,
        });
        setCalcMethod(
          region.id === 'saudi-arabia' || region.id === 'uae-gulf'
            ? 'umm-al-qura'
            : region.id === 'usa-canada'
              ? 'isna'
              : region.id === 'uk-europe' || region.id === 'malaysia-singapore'
                ? 'mwl'
                : 'karachi'
        );
        onToast(interpolate(t.uiExtra.ramadanToastGps, { coords: coordStr }));
      },
      () => {
        setDetectingGps(false);
        onToast('GPS permission denied. Please choose your city/district from the list.');
      },
      { timeout: 7000, maximumAge: 300000 }
    );
  };

  const handleCopy = async (script: RamadanCopyScript, subsetRows?: RamadanDayRow[], keyOverride?: string) => {
    if (isDemoMode && onDemoBlocked) {
      onDemoBlocked('Copy Date');
      return;
    }
    if (!activeSeason) return;
    const text = buildRamadanCopyText(
      subsetRows ?? rows,
      activeSeason.hijriYear,
      placeNameBn,
      placeNameEn,
      placeNameAr,
      script,
      { centerName, directorName, phone }
    );
    const ok = await copyText(text);
    if (ok) {
      const k = keyOverride ?? script;
      setCopiedKey(k);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedKey(null), 2000);
      onToast(
        script === 'bengali'
          ? t.uiExtra.ramadanToastCopiedBn
          : script === 'english'
            ? t.uiExtra.ramadanToastCopiedEn
            : script === 'arabic'
              ? t.uiExtra.ramadanToastCopiedAr
              : t.uiExtra.ramadanToastCopiedWa
      );
    }
  };

  const handleExportExcel = async () => {
    if (isDemoMode && onDemoBlocked) {
      onDemoBlocked('Export Excel (.xlsx)');
      return;
    }
    if (!activeSeason || rows.length === 0) return;
    await exportRamadanExcel(
      rows,
      activeSeason.hijriYear,
      placeNameBn,
      placeNameEn,
      centerName,
      directorName,
      phone
    );
    onToast(`Downloaded Ramadan ${activeSeason.hijriYear} Excel timetable (.xlsx).`);
  };

  const handleQuickYear = (gYear: number) => {
    const match = seasons.find((s) => s.gregorianYear === gYear);
    if (match) {
      setSelectedHijriYear(match.hijriYear);
    }
  };

  // Group cities by region label for clean <optgroup>
  const cityGroups = useMemo(() => {
    const groups: { label: string; cities: RamadanCity[] }[] = [
      { label: t.uiExtra.ramadanGroupWb, cities: RAMADAN_CITIES.filter((c) => c.locationId === 'west-bengal-india') },
      { label: t.uiExtra.ramadanGroupBd, cities: RAMADAN_CITIES.filter((c) => c.locationId === 'bangladesh') },
      { label: t.uiExtra.ramadanGroupSa, cities: RAMADAN_CITIES.filter((c) => c.locationId === 'saudi-arabia') },
      { label: t.uiExtra.ramadanGroupGulf, cities: RAMADAN_CITIES.filter((c) => c.locationId === 'uae-gulf') },
      { label: t.uiExtra.ramadanGroupPk, cities: RAMADAN_CITIES.filter((c) => c.locationId === 'pakistan') },
      { label: 'Malaysia & Singapore', cities: RAMADAN_CITIES.filter((c) => c.locationId === 'malaysia-singapore') },
      { label: 'UK & Europe', cities: RAMADAN_CITIES.filter((c) => c.locationId === 'uk-europe') },
      { label: 'USA & Canada', cities: RAMADAN_CITIES.filter((c) => c.locationId === 'usa-canada') },
    ];
    return groups;
  }, [t.uiExtra]);

  const firstRow = rows[0];
  const lastRow = rows[rows.length - 1];

  return (
    <div className="space-y-5">
      {/* Ramadan Hero Banner & Year Switcher */}
      <section className="rounded-2xl bg-emerald-950 text-emerald-50 border border-emerald-900 overflow-hidden">
        <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-amber-300">
              <MoonStar className="w-4 h-4" />
              <span>{t.calendar.ramadanBannerTag}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {activeSeason
                ? appLang === 'bn'
                  ? activeSeason.labelBn
                  : activeSeason.labelEn
                : t.uiExtra.ramadanTitleFallback}
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/90">
              {t.calendar.ramadanPlaceLabel}{' '}
              <strong className="text-amber-300">
                {appLang === 'bn' ? placeNameBn : appLang === 'ar' ? placeNameAr : placeNameEn}
              </strong>
              {appLang === 'bn' ? ` (${placeNameEn})` : ''} · {t.uiExtra.ramadanTotalDays}{' '}
              <strong>
                {appLang === 'bn'
                  ? toBengaliDigits(rows.length)
                  : appLang === 'ar'
                    ? toArabicDigits(rows.length)
                    : rows.length}
              </strong>{' '}
              {t.uiExtra.ramadanDaysUnit} ·{' '}
              {firstRow && lastRow
                ? appLang === 'bn'
                  ? `${toBengaliDigits(firstRow.day.gregorian.day)} ${GREGORIAN_MONTHS[firstRow.day.gregorian.month - 1].bn} – ${toBengaliDigits(lastRow.day.gregorian.day)} ${GREGORIAN_MONTHS[lastRow.day.gregorian.month - 1].bn} ${toBengaliDigits(lastRow.day.gregorian.year)}`
                  : appLang === 'ar'
                    ? `${toArabicDigits(firstRow.day.gregorian.day)} ${GREGORIAN_MONTHS[firstRow.day.gregorian.month - 1].ar} – ${toArabicDigits(lastRow.day.gregorian.day)} ${GREGORIAN_MONTHS[lastRow.day.gregorian.month - 1].ar} ${toArabicDigits(lastRow.day.gregorian.year)}`
                    : `${firstRow.day.gregorian.day} ${GREGORIAN_MONTHS[firstRow.day.gregorian.month - 1].shortEn} – ${lastRow.day.gregorian.day} ${GREGORIAN_MONTHS[lastRow.day.gregorian.month - 1].shortEn} ${lastRow.day.gregorian.year}`
                : ''}
            </p>
          </div>

          {/* Year Quick Switcher: 2026 / 2027 / 2028 / 2029 / 2030 + Prev/Next */}
          <div className="flex flex-col sm:items-end gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {QUICK_YEARS.map((gy) => {
                const isActive = activeSeason?.gregorianYear === gy;
                return (
                  <button
                    key={gy}
                    type="button"
                    onClick={() => handleQuickYear(gy)}
                    className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold tabular-nums transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-amber-400 text-emerald-950'
                        : 'bg-white/10 text-emerald-100 hover:bg-white/20'
                    }`}
                  >
                    {appLang === 'bn' ? `${toBengaliDigits(gy)} (${gy})` : gy}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous Ramadan year"
                disabled={activeSeasonIdx <= 0}
                onClick={() => {
                  if (activeSeasonIdx > 0) setSelectedHijriYear(seasons[activeSeasonIdx - 1].hijriYear);
                }}
                className="h-9 w-9 flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40 text-white cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
              </button>
              <select
                aria-label="Select Ramadan year"
                value={selectedHijriYear}
                onChange={(e) => setSelectedHijriYear(Number(e.target.value))}
                className="h-9 px-3 rounded-lg bg-white/10 border border-emerald-700 text-xs sm:text-sm font-semibold text-white"
              >
                {seasons.map((s) => (
                  <option key={s.hijriYear} value={s.hijriYear} className="text-slate-900">
                    {appLang === 'bn' ? `${s.labelBn} — ${s.gregorianYear}` : s.labelEn}
                  </option>
                ))}
              </select>
              <button
                type="button"
                aria-label="Next Ramadan year"
                disabled={activeSeasonIdx >= seasons.length - 1}
                onClick={() => {
                  if (activeSeasonIdx < seasons.length - 1) {
                    setSelectedHijriYear(seasons[activeSeasonIdx + 1].hijriYear);
                  }
                }}
                className="h-9 w-9 flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40 text-white cursor-pointer"
              >
                <ChevronRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            </div>
          </div>
        </div>

        {/* Summary Metrics Strip */}
        {firstRow && lastRow && (
          <div className="px-5 sm:px-6 py-3.5 bg-emerald-900/60 border-t border-emerald-800/80 grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="flex items-center gap-2.5">
              <Sunrise className="w-4 h-4 text-amber-300 shrink-0" />
              <div>
                <div className="text-emerald-200">{t.uiExtra.ramadanFirstSehri}</div>
                <div className="text-sm font-bold text-white tabular-nums">
                  {appLang === 'bn' ? firstRow.sehriBn : appLang === 'ar' ? firstRow.sehriAr : firstRow.sehriEn}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Sunset className="w-4 h-4 text-amber-300 shrink-0" />
              <div>
                <div className="text-emerald-200">{t.uiExtra.ramadanFirstIftar}</div>
                <div className="text-sm font-bold text-white tabular-nums">
                  {appLang === 'bn' ? firstRow.iftarBn : appLang === 'ar' ? firstRow.iftarAr : firstRow.iftarEn}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Sunrise className="w-4 h-4 text-emerald-300 shrink-0" />
              <div>
                <div className="text-emerald-200">{t.uiExtra.ramadanLastSehri}</div>
                <div className="text-sm font-bold text-white tabular-nums">
                  {appLang === 'bn' ? lastRow.sehriBn : appLang === 'ar' ? lastRow.sehriAr : lastRow.sehriEn}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Sunset className="w-4 h-4 text-emerald-300 shrink-0" />
              <div>
                <div className="text-emerald-200">{t.uiExtra.ramadanLastIftar}</div>
                <div className="text-sm font-bold text-white tabular-nums">
                  {appLang === 'bn' ? lastRow.iftarBn : appLang === 'ar' ? lastRow.iftarAr : lastRow.iftarEn}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* City / GPS Controls + Calculation Settings */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 font-bengali">
              <MapPin className="w-4 h-4 shrink-0" />
              <span>{t.calendar.ramadanSelectCity}</span>
            </span>

            <select
              aria-label="Select city or district for Ramadan timings"
              value={customGps ? '' : selectedCityId}
              onChange={(e) => handleSelectCity(e.target.value)}
              className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm font-semibold font-bengali text-slate-900 dark:text-slate-100"
            >
              {customGps && (
                <option value="">{appLang === 'bn' ? customGps.labelBn : customGps.labelEn}</option>
              )}
              {cityGroups.map((group) => (
                <optgroup key={group.label} label={group.label}>
                  {group.cities.map((c) => (
                    <option key={c.id} value={c.id}>
                      {appLang === 'bn' ? `${c.nameBn} — ${c.nameEn}` : appLang === 'ar' ? c.nameAr : c.nameEn}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>

            <button
              type="button"
              onClick={handleDetectGps}
              disabled={detectingGps}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <LocateFixed className="w-3.5 h-3.5 shrink-0" />
              <span>{detectingGps ? t.calendar.detecting : t.calendar.ramadanMyGps}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(
                [
                  { id: 'bn', label: t.calendar.bengali },
                  { id: 'en', label: 'EN' },
                  { id: 'ar', label: appLang === 'ar' ? 'العربية' : 'AR' },
                ] as const
              ).map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setTableLang(l.id)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                    tableLang === l.id
                      ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowAdjustPanel((v) => !v)}
              className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                showAdjustPanel
                  ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{t.calendar.ramadanAdjustBtn}</span>
            </button>
          </div>
        </div>

        {showAdjustPanel && (
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                {t.uiExtra.ramadanCalcMethod}
              </label>
              <select
                value={calcMethod}
                onChange={(e) => setCalcMethod(e.target.value as RamadanCalcMethod)}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {RAMADAN_CALC_METHODS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {appLang === 'bn' ? m.nameBn : m.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                {t.uiExtra.ramadanSehriBuffer}
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSehriBuffer((v) => Math.max(-10, v - 1))}
                  className="h-9 w-9 rounded-lg border border-slate-200 dark:border-slate-700 font-bold cursor-pointer"
                >
                  −
                </button>
                <span className="flex-1 text-center font-mono-tabular font-bold" dir="ltr">
                  {sehriBuffer > 0 ? `+${sehriBuffer}` : sehriBuffer} min
                </span>
                <button
                  type="button"
                  onClick={() => setSehriBuffer((v) => Math.min(10, v + 1))}
                  className="h-9 w-9 rounded-lg border border-slate-200 dark:border-slate-700 font-bold cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                {t.uiExtra.ramadanIftarBuffer}
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIftarBuffer((v) => Math.max(-10, v - 1))}
                  className="h-9 w-9 rounded-lg border border-slate-200 dark:border-slate-700 font-bold cursor-pointer"
                >
                  −
                </button>
                <span className="flex-1 text-center font-mono-tabular font-bold" dir="ltr">
                  {iftarBuffer > 0 ? `+${iftarBuffer}` : iftarBuffer} min
                </span>
                <button
                  type="button"
                  onClick={() => setIftarBuffer((v) => Math.min(10, v + 1))}
                  className="h-9 w-9 rounded-lg border border-slate-200 dark:border-slate-700 font-bold cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                {t.uiExtra.ramadanStartAdjust}
              </label>
              <div className="grid grid-cols-5 gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg" dir="ltr">
                {[-2, -1, 0, 1, 2].map((off) => (
                  <button
                    key={off}
                    type="button"
                    onClick={() => onUpdateHijriOffset(off)}
                    className={`h-8 rounded-md font-mono-tabular font-semibold cursor-pointer ${
                      settings.hijriOffset === off
                        ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {off > 0 ? `+${off}` : off}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Timetable Card */}
      <section className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        {isDemoMode && <DemoWatermark centerName={centerName} />}
        {/* Top Copy & Export Toolbar */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/30 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleCopy('bengali')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                copiedKey === 'bengali'
                  ? 'border-emerald-600 bg-emerald-700 text-white'
                  : 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100'
              }`}
            >
              {copiedKey === 'bengali' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === 'bengali' ? t.uiExtra.ramadanCopiedBnBtn : t.uiExtra.ramadanCopyBnBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => handleCopy('english')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                copiedKey === 'english'
                  ? 'border-slate-800 bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {copiedKey === 'english' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === 'english' ? t.uiExtra.ramadanCopiedEnBtn : t.uiExtra.ramadanCopyEnBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => handleCopy('arabic')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                copiedKey === 'arabic'
                  ? 'border-amber-600 bg-amber-700 text-white'
                  : 'border-amber-200 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 hover:bg-amber-100'
              }`}
            >
              {copiedKey === 'arabic' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === 'arabic' ? t.uiExtra.ramadanCopiedArBtn : t.uiExtra.ramadanCopyArBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => handleCopy('whatsapp')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                copiedKey === 'whatsapp'
                  ? 'border-emerald-600 bg-emerald-700 text-white'
                  : 'border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
              }`}
            >
              {copiedKey === 'whatsapp' ? <Check className="w-3.5 h-3.5" /> : <MessageCircle className="w-3.5 h-3.5" />}
              <span>{copiedKey === 'whatsapp' ? t.uiExtra.ramadanCopiedWaBtn : t.uiExtra.ramadanCopyWaBtn}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportExcel}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Excel (.xlsx)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (isDemoMode && onDemoBlocked) {
                  onDemoBlocked('Print');
                  return;
                }
                window.print();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{t.common.print}</span>
            </button>
          </div>
        </div>

        {/* 29 / 30 Days Responsive Table */}
        <div className="overflow-x-auto">
          <table
            dir={tableLang === 'ar' ? 'rtl' : 'ltr'}
            className={`w-full text-center border-collapse text-xs sm:text-sm ${
              tableLang === 'ar' ? 'font-arabic' : 'font-bengali'
            }`}
          >
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 font-bold">
                <th className="py-3 px-3">
                  {tableLang === 'bn' && appLang === 'bn' ? t.calendar.ramadanRoza : tableLang === 'ar' ? 'رمضان' : t.calendar.ramadanRoza}
                </th>
                <th className="py-3 px-3">
                  {tableLang === 'ar' ? 'التاريخ الميلادي' : t.calendar.ramadanGregDate}
                </th>
                <th className="py-3 px-3">
                  {tableLang === 'ar' ? 'التاريخ البنغالي' : t.calendar.ramadanBnDate}
                </th>
                <th className="py-3 px-3">
                  {tableLang === 'ar' ? 'اليوم' : t.calendar.ramadanDay}
                </th>
                <th className="py-3 px-3 text-emerald-800 dark:text-emerald-300">
                  {tableLang === 'ar' ? 'الإمساك / السحور' : t.calendar.ramadanSehri}
                </th>
                <th className="py-3 px-3 text-slate-600 dark:text-slate-400">
                  {tableLang === 'ar' ? 'الشروق' : t.calendar.ramadanSunrise}
                </th>
                <th className="py-3 px-3 text-amber-800 dark:text-amber-300">
                  {tableLang === 'ar' ? 'الإفطار' : t.calendar.ramadanIftar}
                </th>
                <th className="py-3 px-3">
                  {tableLang === 'ar' ? 'المدة' : t.calendar.ramadanDuration}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.map((r, idx) => {
                const showAshra = idx === 0 || r.ashra !== rows[idx - 1].ashra;
                const isFriday = r.day.dayOfWeek === 5;
                const isQadr = r.rozaNumber === 27;
                const g = r.day.gregorian;
                const b = r.day.bengali;
                const wd = WEEKDAYS[r.day.dayOfWeek];
                const ashraRows = rows.filter((item) => item.ashra === r.ashra);
                const ashraCopyKey = `ashra-${r.ashra}`;

                return (
                  <React.Fragment key={r.day.iso}>
                    {showAshra && (
                      <tr className="bg-amber-50/90 dark:bg-amber-950/30 border-y border-amber-200/80 dark:border-amber-900/60">
                        <td colSpan={8} className="py-2 px-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-bold text-amber-900 dark:text-amber-300">
                              {ASHRA_LABELS[r.ashra][tableLang]}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopy(tableLang === 'ar' ? 'arabic' : tableLang === 'en' ? 'english' : 'bengali', ashraRows, ashraCopyKey)}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 dark:text-amber-300 hover:underline cursor-pointer"
                            >
                              {copiedKey === ashraCopyKey ? (
                                <>
                                  <Check className="w-3 h-3" />
                                  <span>{t.uiExtra.ramadanCopiedShort}</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>{t.uiExtra.ramadanCopyAshraBtn}</span>
                                </>
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    )}

                    <tr
                      className={
                        isQadr
                          ? 'bg-emerald-50/60 dark:bg-emerald-950/25'
                          : isFriday
                            ? 'bg-rose-50/50 dark:bg-rose-950/15'
                            : r.day.isToday
                              ? 'bg-emerald-100/50 dark:bg-emerald-950/40'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }
                    >
                      <td className="py-2.5 px-3 font-bold tabular-nums text-slate-900 dark:text-slate-100">
                        {tableLang === 'bn'
                          ? toBengaliDigits(String(r.rozaNumber).padStart(2, '0'))
                          : tableLang === 'ar'
                            ? toArabicDigits(String(r.rozaNumber).padStart(2, '0'))
                            : String(r.rozaNumber).padStart(2, '0')}
                        {isQadr && (
                          <span className="block text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                            {t.uiExtra.ramadanShabeQadr}
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums whitespace-nowrap text-slate-800 dark:text-slate-200">
                        {tableLang === 'bn'
                          ? `${toBengaliDigits(g.day)} ${GREGORIAN_MONTHS[g.month - 1].bn} ${toBengaliDigits(g.year)}`
                          : tableLang === 'ar'
                            ? `${toArabicDigits(g.day)} ${GREGORIAN_MONTHS[g.month - 1].ar} ${toArabicDigits(g.year)}`
                            : `${g.day} ${GREGORIAN_MONTHS[g.month - 1].shortEn} ${g.year}`}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums whitespace-nowrap text-emerald-800 dark:text-emerald-400">
                        {tableLang === 'bn'
                          ? `${toBengaliDigits(b.day)} ${b.monthNameBn}`
                          : tableLang === 'ar'
                            ? `${toArabicDigits(b.day)} ${b.monthNameEn}`
                            : `${b.day} ${b.monthNameEn}`}
                      </td>
                      <td
                        className={`py-2.5 px-3 font-semibold whitespace-nowrap ${
                          isFriday
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {tableLang === 'bn' ? wd.shortBn : tableLang === 'ar' ? wd.ar : wd.shortEn}
                      </td>
                      <td className="py-2.5 px-3 font-bold tabular-nums whitespace-nowrap text-emerald-700 dark:text-emerald-400">
                        {tableLang === 'bn' ? r.sehriBn : tableLang === 'ar' ? r.sehriAr : r.sehriEn}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums whitespace-nowrap text-slate-500 dark:text-slate-400">
                        {tableLang === 'bn' ? r.sunriseBn : tableLang === 'ar' ? r.sunriseAr : r.sunriseEn}
                      </td>
                      <td className="py-2.5 px-3 font-bold tabular-nums whitespace-nowrap text-amber-700 dark:text-amber-400">
                        {tableLang === 'bn' ? r.iftarBn : tableLang === 'ar' ? r.iftarAr : r.iftarEn}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums whitespace-nowrap text-slate-600 dark:text-slate-400">
                        {tableLang === 'bn' ? r.durationBn : tableLang === 'ar' ? r.durationAr : r.durationEn}
                      </td>
                    </tr>
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer Note */}
        <div className="px-4 sm:px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 text-xs text-slate-600 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2">
          <span>{t.uiExtra.ramadanWarningNote}</span>
          <span className="font-mono-tabular text-[11px] text-slate-500" dir="ltr">
            {activeLat.toFixed(3)}°N, {activeLon.toFixed(3)}°E · {activeTz}
          </span>
        </div>
      </section>
    </div>
  );
};
