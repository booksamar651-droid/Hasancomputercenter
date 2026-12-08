import React, { useMemo, useState } from 'react';
import { ArrowRight, Calendar, Minus, Plus } from 'lucide-react';
import { CalendarEvent, CalendarSettings, SimpleDate } from '../types/calendar';
import {
  BENGALI_MONTHS,
  GREGORIAN_MONTHS,
  HIJRI_MONTHS,
  WEEKDAYS,
  bengaliToGregorian,
  doesEventMatchDay,
  getBengaliMonthLengths,
  getDayOfWeek,
  getDaysInGregorianMonth,
  getTodaySimpleDate,
  gregorianToBengali,
  gregorianToHijri,
  hijriToGregorian,
  toArabicDigits,
  toBengaliDigits,
  toIsoDate,
} from '../utils/calendarEngine';

interface DateConverterProps {
  settings: CalendarSettings;
  events: CalendarEvent[];
  onViewInCalendar: (date: SimpleDate) => void;
}

type SourceCalendar = 'gregorian' | 'bengali' | 'hijri';

function normalizeDigits(raw: string): string {
  const bnMap: Record<string, string> = {
    '০': '0',
    '১': '1',
    '২': '2',
    '৩': '3',
    '৪': '4',
    '৫': '5',
    '৬': '6',
    '৭': '7',
    '৮': '8',
    '৯': '9',
    '٠': '0',
    '١': '1',
    '٢': '2',
    '٣': '3',
    '٤': '4',
    '٥': '5',
    '٦': '6',
    '٧': '7',
    '٨': '8',
    '٩': '9',
  };
  return raw.replace(/[০-৯٠-٩]/g, (ch) => bnMap[ch] ?? ch).replace(/[^\d]/g, '');
}

export const DateConverter: React.FC<DateConverterProps> = ({
  settings,
  events,
  onViewInCalendar,
}) => {
  const today = useMemo(() => getTodaySimpleDate(settings.timeZone), [settings.timeZone]);
  const todayBn = useMemo(
    () => gregorianToBengali(today, settings.bengaliSystem, settings.bengaliOffset),
    [today, settings.bengaliSystem, settings.bengaliOffset]
  );
  const todayHj = useMemo(
    () => gregorianToHijri(today, settings.hijriSystem, settings.hijriOffset),
    [today, settings.hijriSystem, settings.hijriOffset]
  );

  const [source, setSource] = useState<SourceCalendar>('bengali');

  // Gregorian inputs
  const [gYear, setGYear] = useState(today.year);
  const [gYearText, setGYearText] = useState(String(today.year));
  const [gMonth, setGMonth] = useState(today.month);
  const [gDay, setGDay] = useState(today.day);

  // Bengali inputs
  const [bYear, setBYear] = useState(todayBn.year);
  const [bYearText, setBYearText] = useState(String(todayBn.year));
  const [bMonth, setBMonth] = useState(todayBn.month);
  const [bDay, setBDay] = useState(todayBn.day);

  // Hijri inputs
  const [hYear, setHYear] = useState(todayHj.year);
  const [hYearText, setHYearText] = useState(String(todayHj.year));
  const [hMonth, setHMonth] = useState(todayHj.month);
  const [hDay, setHDay] = useState(todayHj.day);

  const maxGregDay = getDaysInGregorianMonth(gYear, gMonth);
  const maxBnDay = getBengaliMonthLengths(bYear, settings.bengaliSystem)[bMonth - 1];

  const resolvedGregorian = useMemo<SimpleDate>(() => {
    if (source === 'gregorian') {
      return { year: gYear, month: gMonth, day: Math.min(gDay, maxGregDay) };
    }
    if (source === 'bengali') {
      return bengaliToGregorian(
        bYear,
        bMonth,
        Math.min(bDay, maxBnDay),
        settings.bengaliSystem,
        settings.bengaliOffset
      );
    }
    return hijriToGregorian(hYear, hMonth, hDay, settings.hijriSystem, settings.hijriOffset);
  }, [
    source,
    gYear,
    gMonth,
    gDay,
    maxGregDay,
    bYear,
    bMonth,
    bDay,
    maxBnDay,
    hYear,
    hMonth,
    hDay,
    settings.bengaliSystem,
    settings.bengaliOffset,
    settings.hijriSystem,
    settings.hijriOffset,
  ]);

  const resolvedBengali = useMemo(
    () => gregorianToBengali(resolvedGregorian, settings.bengaliSystem, settings.bengaliOffset),
    [resolvedGregorian, settings.bengaliSystem, settings.bengaliOffset]
  );

  const resolvedHijri = useMemo(
    () => gregorianToHijri(resolvedGregorian, settings.hijriSystem, settings.hijriOffset),
    [resolvedGregorian, settings.hijriSystem, settings.hijriOffset]
  );

  const weekday = WEEKDAYS[getDayOfWeek(resolvedGregorian)];
  const matchedEvents = useMemo(
    () => events.filter((ev) => doesEventMatchDay(ev, resolvedGregorian, resolvedBengali, resolvedHijri)),
    [events, resolvedGregorian, resolvedBengali, resolvedHijri]
  );

  const syncAllInputs = (g: SimpleDate) => {
    const bn = gregorianToBengali(g, settings.bengaliSystem, settings.bengaliOffset);
    const hj = gregorianToHijri(g, settings.hijriSystem, settings.hijriOffset);
    setGYear(g.year);
    setGYearText(String(g.year));
    setGMonth(g.month);
    setGDay(g.day);
    setBYear(bn.year);
    setBYearText(String(bn.year));
    setBMonth(bn.month);
    setBDay(bn.day);
    setHYear(hj.year);
    setHYearText(String(hj.year));
    setHMonth(hj.month);
    setHDay(hj.day);
  };

  const handleSetToday = () => {
    syncAllInputs(getTodaySimpleDate(settings.timeZone));
  };

  const handleStepYear = (
    current: number,
    delta: number,
    min: number,
    max: number,
    setVal: (n: number) => void,
    setText: (s: string) => void
  ) => {
    const next = Math.max(min, Math.min(max, current + delta));
    setVal(next);
    setText(String(next));
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Triple-Calendar Date Converter
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 font-bengali">
              Location:{' '}
              <strong className="text-emerald-700 dark:text-emerald-400">
                {settings.locationLabel}
              </strong>{' '}
              · Bengali (
              {settings.bengaliSystem === 'bangladesh-revised'
                ? 'Bangla Academy'
                : 'West Bengal Panjika'}
              {settings.bengaliOffset !== 0
                ? `, ${settings.bengaliOffset > 0 ? '+' : ''}${settings.bengaliOffset}d`
                : ''}
              ) · Hijri ({settings.hijriSystem === 'umalqura' ? 'Umm al-Qura' : 'Tabular'}
              {settings.hijriOffset !== 0
                ? `, ${settings.hijriOffset > 0 ? '+' : ''}${settings.hijriOffset}d`
                : ''}
              )
            </p>
          </div>

          <button
            type="button"
            onClick={handleSetToday}
            className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap self-start sm:self-auto"
          >
            Reset to Today
          </button>
        </div>

        {/* Source Calendar Selector */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {(
              [
                { id: 'gregorian', label: 'From Gregorian' },
                { id: 'bengali', label: 'From Bengali (বাংলা)' },
                { id: 'hijri', label: 'From Hijri (العربية)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  syncAllInputs(resolvedGregorian);
                  setSource(tab.id);
                }}
                className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 font-bengali ${
                  source === tab.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Inputs */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {source === 'gregorian' && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Gregorian Day
                </label>
                <select
                  value={Math.min(gDay, maxGregDay)}
                  onChange={(e) => setGDay(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-medium tabular-nums text-slate-900 dark:text-slate-100"
                >
                  {Array.from({ length: maxGregDay }, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Gregorian Month
                </label>
                <select
                  value={gMonth}
                  onChange={(e) => setGMonth(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-medium text-slate-900 dark:text-slate-100"
                >
                  {GREGORIAN_MONTHS.map((m, idx) => (
                    <option key={m.en} value={idx + 1}>
                      {m.en} ({m.bn})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Gregorian Year
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Decrease Gregorian year"
                    onClick={() => handleStepYear(gYear, -1, 1900, 2150, setGYear, setGYearText)}
                    className="h-11 w-10 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={gYearText}
                    onChange={(e) => {
                      const clean = normalizeDigits(e.target.value).slice(0, 4);
                      setGYearText(clean);
                      const n = Number(clean);
                      if (clean.length === 4 && n >= 1900 && n <= 2150) {
                        setGYear(n);
                      }
                    }}
                    onBlur={() => {
                      const n = Number(gYearText);
                      const clamped = Number.isNaN(n) ? gYear : Math.max(1900, Math.min(2150, n));
                      setGYear(clamped);
                      setGYearText(String(clamped));
                    }}
                    className="w-full h-11 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-medium text-center tabular-nums text-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    aria-label="Increase Gregorian year"
                    onClick={() => handleStepYear(gYear, 1, 1900, 2150, setGYear, setGYearText)}
                    className="h-11 w-10 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </>
          )}

          {source === 'bengali' && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Bengali Day (তারিখ)
                </label>
                <select
                  value={Math.min(bDay, maxBnDay)}
                  onChange={(e) => setBDay(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-medium tabular-nums text-slate-900 dark:text-slate-100 font-bengali"
                >
                  {Array.from({ length: maxBnDay }, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d}>
                      {toBengaliDigits(d)} ({d})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Bengali Month (মাস)
                </label>
                <select
                  value={bMonth}
                  onChange={(e) => setBMonth(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-medium text-slate-900 dark:text-slate-100 font-bengali"
                >
                  {BENGALI_MONTHS.map((m, idx) => (
                    <option key={m.en} value={idx + 1}>
                      {m.bn} ({m.en})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Bengali Year (বঙ্গাব্দ)
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Decrease Bengali year"
                    onClick={() => handleStepYear(bYear, -1, 1300, 1550, setBYear, setBYearText)}
                    className="h-11 w-10 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={bYearText}
                    onChange={(e) => {
                      const clean = normalizeDigits(e.target.value).slice(0, 4);
                      setBYearText(clean);
                      const n = Number(clean);
                      if (clean.length === 4 && n >= 1300 && n <= 1550) {
                        setBYear(n);
                      }
                    }}
                    onBlur={() => {
                      const n = Number(bYearText);
                      const clamped = Number.isNaN(n) ? bYear : Math.max(1300, Math.min(1550, n));
                      setBYear(clamped);
                      setBYearText(String(clamped));
                    }}
                    className="w-full h-11 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-medium text-center tabular-nums text-slate-900 dark:text-slate-100 font-bengali"
                  />
                  <button
                    type="button"
                    aria-label="Increase Bengali year"
                    onClick={() => handleStepYear(bYear, 1, 1300, 1550, setBYear, setBYearText)}
                    className="h-11 w-10 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </>
          )}

          {source === 'hijri' && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Hijri Day
                </label>
                <select
                  value={hDay}
                  onChange={(e) => setHDay(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-medium tabular-nums text-slate-900 dark:text-slate-100"
                >
                  {Array.from({ length: 30 }, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d}>
                      {d} ({toArabicDigits(d)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Hijri Month
                </label>
                <select
                  value={hMonth}
                  onChange={(e) => setHMonth(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-medium text-slate-900 dark:text-slate-100 font-arabic"
                >
                  {HIJRI_MONTHS.map((m, idx) => (
                    <option key={m.en} value={idx + 1}>
                      {idx + 1}. {m.ar} ({m.en})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Hijri Year (AH)
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Decrease Hijri year"
                    onClick={() => handleStepYear(hYear, -1, 1320, 1570, setHYear, setHYearText)}
                    className="h-11 w-10 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={hYearText}
                    onChange={(e) => {
                      const clean = normalizeDigits(e.target.value).slice(0, 4);
                      setHYearText(clean);
                      const n = Number(clean);
                      if (clean.length === 4 && n >= 1320 && n <= 1570) {
                        setHYear(n);
                      }
                    }}
                    onBlur={() => {
                      const n = Number(hYearText);
                      const clamped = Number.isNaN(n) ? hYear : Math.max(1320, Math.min(1570, n));
                      setHYear(clamped);
                      setHYearText(String(clamped));
                    }}
                    className="w-full h-11 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-medium text-center tabular-nums text-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    aria-label="Increase Hijri year"
                    onClick={() => handleStepYear(hYear, 1, 1320, 1570, setHYear, setHYearText)}
                    className="h-11 w-10 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Synchronized Result Columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Gregorian · {weekday.en}
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">
            {resolvedGregorian.day} {GREGORIAN_MONTHS[resolvedGregorian.month - 1].en}{' '}
            {resolvedGregorian.year}
          </p>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 font-bengali">
            {toBengaliDigits(resolvedGregorian.day)}{' '}
            {GREGORIAN_MONTHS[resolvedGregorian.month - 1].bn}{' '}
            {toBengaliDigits(resolvedGregorian.year)} · {weekday.bn}
          </p>
          <p className="mt-3 text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
            ISO {toIsoDate(resolvedGregorian)}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            Bengali (Bangabda) · {resolvedBengali.seasonEn}
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-50 tabular-nums font-bengali">
            {toBengaliDigits(resolvedBengali.day)} {resolvedBengali.monthNameBn}{' '}
            {toBengaliDigits(resolvedBengali.year)}
          </p>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 tabular-nums">
            {resolvedBengali.day} {resolvedBengali.monthNameEn} {resolvedBengali.year} BS
          </p>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 font-bengali">
            ঋতু: {resolvedBengali.seasonBn}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
            Hijri Islamic · {settings.hijriSystem === 'umalqura' ? 'Umm al-Qura' : 'Tabular'}
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">
            {resolvedHijri.day} {resolvedHijri.monthNameEn} {resolvedHijri.year} AH
          </p>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 font-bengali tabular-nums">
            {toBengaliDigits(resolvedHijri.day)} {resolvedHijri.monthNameBn}{' '}
            {toBengaliDigits(resolvedHijri.year)} হিজরি
          </p>
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400 font-arabic" dir="rtl">
            {toArabicDigits(resolvedHijri.day)} {resolvedHijri.monthNameAr}{' '}
            {toArabicDigits(resolvedHijri.year)} هـ
          </p>
        </div>
      </div>

      {/* Matching Events + Open in Calendar Action */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Observances on this date
          </h2>
          {matchedEvents.length === 0 ? (
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              No holidays or scheduled events fall on {toIsoDate(resolvedGregorian)}.
            </p>
          ) : (
            <ul className="mt-1.5 space-y-1">
              {matchedEvents.map((ev) => (
                <li
                  key={ev.id}
                  className="text-sm text-slate-800 dark:text-slate-200 font-bengali"
                >
                  <span className="font-semibold">{ev.titleEn}</span>
                  <span className="mx-1.5 text-slate-400">·</span>
                  <span>{ev.titleBn}</span>
                  {ev.isPublicHoliday && (
                    <span className="ml-2 text-xs font-semibold text-rose-600 dark:text-rose-400">
                      (Public Holiday)
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          type="button"
          onClick={() => onViewInCalendar(resolvedGregorian)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Calendar className="w-4 h-4" />
          <span>Open in Monthly View</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
