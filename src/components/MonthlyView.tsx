import React, { useMemo } from 'react';
import { CalendarPlus, ChevronLeft, ChevronRight, Pencil, Trash2 } from 'lucide-react';
import { CalendarEvent, CalendarSettings, EnrichedDay, SimpleDate } from '../types/calendar';
import {
  GREGORIAN_MONTHS,
  buildActiveMonthGrid,
  formatNum,
  getActiveMonthHeader,
  getEffectiveLang,
  getEventTitle,
  getOrderedWeekdays,
  getPrimaryDayNumber,
  getWeekdayLabel,
  resolveEffectiveSideAlignment,
  toArabicDigits,
  toBengaliDigits,
} from '../utils/calendarEngine';
import { MonthCopyBar } from './MonthCopyBar';

interface MonthlyViewProps {
  year: number;
  month: number;
  selectedDate: SimpleDate;
  settings: CalendarSettings;
  events: CalendarEvent[];
  onSelectDate: (date: SimpleDate) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onAddEventForDate: (day: EnrichedDay) => void;
  onEditEvent: (event: CalendarEvent) => void;
  onDeleteEvent: (id: string) => void;
}

const CATEGORY_TEXT: Record<CalendarEvent['category'], { label: string; colorClass: string }> = {
  islamic: { label: 'Islamic', colorClass: 'text-amber-700 dark:text-amber-400' },
  bengali: { label: 'Bengali', colorClass: 'text-emerald-700 dark:text-emerald-400' },
  national: { label: 'National', colorClass: 'text-rose-700 dark:text-rose-400' },
  holiday: { label: 'Holiday', colorClass: 'text-red-700 dark:text-red-400' },
  personal: { label: 'Custom', colorClass: 'text-sky-700 dark:text-sky-400' },
};

export const MonthlyView: React.FC<MonthlyViewProps> = ({
  year,
  month,
  selectedDate,
  settings,
  events,
  onSelectDate,
  onPrevMonth,
  onNextMonth,
  onAddEventForDate,
  onEditEvent,
  onDeleteEvent,
}) => {
  const lang = getEffectiveLang(settings);
  const isAll = settings.calendarMode === 'all';
  const isArabic = settings.calendarMode === 'arabic';
  const header = useMemo(
    () => getActiveMonthHeader(year, month, settings),
    [year, month, settings]
  );
  const weekdays = useMemo(() => getOrderedWeekdays(settings.weekStartsOn), [settings.weekStartsOn]);
  const grid = useMemo(
    () => buildActiveMonthGrid(year, month, settings, events),
    [year, month, settings, events]
  );

  const selectedIso = `${String(selectedDate.year).padStart(4, '0')}-${String(
    selectedDate.month
  ).padStart(2, '0')}-${String(selectedDate.day).padStart(2, '0')}`;

  const activeDay = useMemo(() => {
    const found = grid.find((d) => d.iso === selectedIso);
    if (found) return found;
    return grid.find((d) => d.isCurrentMonth && d.isToday) ?? grid.find((d) => d.isCurrentMonth) ?? grid[0];
  }, [grid, selectedIso]);

  const monthEventsList = useMemo(() => {
    return grid
      .filter((d) => d.isCurrentMonth && d.events.length > 0)
      .flatMap((d) =>
        d.events.map((ev) => ({
          day: d,
          event: ev,
        }))
      );
  }, [grid]);

  const scriptFontClass = isArabic ? 'font-arabic' : 'font-bengali';
  const effectiveSide = resolveEffectiveSideAlignment(settings);
  const isRight = effectiveSide === 'right';
  const isWeekdaySide = settings.weekdayPosition === 'side';
  const isPortrait = settings.pageLayout === 'portrait';
  const numWeeks = Math.max(1, Math.round(grid.length / 7));

  const renderDayCell = (day: EnrichedDay) => {
    const isSelected = activeDay?.iso === day.iso;
    const showBnMonth = day.bengali.day === 1 || day.gregorian.day === 1;
    const showHjMonth = day.hijri.day === 1 || day.gregorian.day === 1;
    const primaryNum = formatNum(getPrimaryDayNumber(day, settings), lang);

    const primaryNumClasses = `inline-flex items-center justify-center shrink-0 tabular-nums font-bold leading-none ${scriptFontClass} ${
      day.isToday
        ? 'w-6 h-6 sm:w-7 sm:h-7 rounded-md bg-emerald-700 text-white dark:bg-emerald-600'
        : !day.isCurrentMonth
          ? 'text-slate-400 dark:text-slate-600'
          : day.hasPublicHoliday || day.isWeekend
            ? 'text-rose-600 dark:text-rose-400'
            : 'text-slate-900 dark:text-slate-100'
    }`;

    return (
      <button
        key={day.iso}
        type="button"
        onClick={() => onSelectDate(day.gregorian)}
        className={`relative p-1.5 sm:p-2 overflow-hidden ${
          isWeekdaySide
            ? isPortrait
              ? 'min-h-[84px] sm:min-h-[104px]'
              : 'min-h-[68px] sm:min-h-[82px]'
            : isPortrait
              ? 'min-h-[96px] sm:min-h-[132px]'
              : 'min-h-[78px] sm:min-h-[106px]'
        } flex flex-col items-stretch justify-between transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-600 ${
          isRight ? 'text-right' : 'text-left'
        } ${
          !day.isCurrentMonth
            ? 'bg-slate-50/70 dark:bg-slate-950/40 text-slate-400 dark:text-slate-600'
            : day.hasPublicHoliday
              ? 'bg-rose-50/40 dark:bg-rose-950/20 hover:bg-rose-50 dark:hover:bg-rose-950/35'
              : day.isWeekend
                ? 'bg-amber-50/25 dark:bg-amber-950/10 hover:bg-amber-50/55 dark:hover:bg-amber-950/20'
                : 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60'
        } ${isSelected ? 'ring-2 ring-inset ring-emerald-700 dark:ring-emerald-500 z-10' : ''}`}
      >
        <div
          className={`w-full flex items-start justify-between gap-1 ${
            isRight ? 'flex-row-reverse' : 'flex-row'
          }`}
        >
          <span
            className={`${primaryNumClasses} ${
              isAll ? 'text-xs sm:text-base' : 'text-sm sm:text-lg'
            }`}
          >
            {primaryNum}
          </span>

          {isAll && (
            <div
              className={`leading-tight font-bengali min-w-0 ${
                isRight ? 'text-left' : 'text-right'
              }`}
            >
              <div
                className={`text-[9.5px] sm:text-[11px] tabular-nums truncate ${
                  !day.isCurrentMonth
                    ? 'text-slate-400 dark:text-slate-600'
                    : day.bengali.day === 1
                      ? 'font-bold text-emerald-800 dark:text-emerald-300'
                      : 'font-medium text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {formatNum(day.bengali.day, lang)}
                {showBnMonth && (
                  <span className="hidden sm:inline ml-0.5">
                    {lang === 'bn'
                      ? day.bengali.monthNameBn
                      : day.bengali.monthNameEn.slice(0, 3)}
                  </span>
                )}
              </div>
              <div
                className={`text-[9px] sm:text-[10.5px] tabular-nums truncate ${
                  !day.isCurrentMonth
                    ? 'text-slate-400 dark:text-slate-600'
                    : day.hijri.day === 1
                      ? 'font-bold text-amber-800 dark:text-amber-300'
                      : 'text-amber-700/90 dark:text-amber-400/90'
                }`}
              >
                {formatNum(day.hijri.day, lang)}
                {showHjMonth && (
                  <span className="hidden sm:inline ml-0.5">
                    {lang === 'bn'
                      ? day.hijri.monthNameBn.split(' ')[0]
                      : lang === 'ar'
                        ? day.hijri.monthNameAr.split(' ')[0]
                        : day.hijri.monthNameEn.slice(0, 3)}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="w-full pt-1 flex flex-col justify-end">
          {day.events.length > 0 && day.isCurrentMonth && (
            <div className="flex flex-col gap-0.5">
              <span
                className={`block text-[10px] sm:text-[11px] font-medium truncate ${scriptFontClass} ${
                  day.hasPublicHoliday
                    ? 'text-rose-700 dark:text-rose-300'
                    : 'text-emerald-800 dark:text-emerald-300'
                }`}
              >
                {getEventTitle(day.events[0], settings)}
              </span>
              {day.events.length > 1 && (
                <span className="text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                  +{day.events.length - 1}
                </span>
              )}
            </div>
          )}
        </div>
      </button>
    );
  };

  const sideGridColsClass =
    numWeeks === 4
      ? isRight
        ? 'grid-cols-[repeat(4,minmax(0,1fr))_54px] sm:grid-cols-[repeat(4,minmax(0,1fr))_88px]'
        : 'grid-cols-[54px_repeat(4,minmax(0,1fr))] sm:grid-cols-[88px_repeat(4,minmax(0,1fr))]'
      : numWeeks === 6
        ? isRight
          ? 'grid-cols-[repeat(6,minmax(0,1fr))_54px] sm:grid-cols-[repeat(6,minmax(0,1fr))_88px]'
          : 'grid-cols-[54px_repeat(6,minmax(0,1fr))] sm:grid-cols-[88px_repeat(6,minmax(0,1fr))]'
        : isRight
          ? 'grid-cols-[repeat(5,minmax(0,1fr))_54px] sm:grid-cols-[repeat(5,minmax(0,1fr))_88px]'
          : 'grid-cols-[54px_repeat(5,minmax(0,1fr))] sm:grid-cols-[88px_repeat(5,minmax(0,1fr))]';

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Main Calendar Grid */}
      <section
        className={`xl:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden w-full transition-all ${
          isPortrait ? 'max-w-[720px] mx-auto xl:mx-auto' : ''
        }`}
      >
        {/* Month Banner */}
        <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className={`text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 ${scriptFontClass}`}>
              {header.title}
            </h1>
            <p className={`mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 ${scriptFontClass}`}>
              {header.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-1.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={onPrevMonth}
              aria-label="Previous month"
              className="h-10 w-10 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onNextMonth}
              aria-label="Next month"
              className="h-10 w-10 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {isWeekdaySide ? (
          /* Side Weekday Layout: 7 weekday rows × week columns */
          <div className={`grid ${sideGridColsClass} divide-x divide-y divide-slate-200 dark:divide-slate-800 border-b border-slate-200 dark:border-slate-800`}>
            {weekdays.map((wd, wdRowIdx) => {
              const isWknd =
                (settings.weekendPreset === 'fri-sat' && (wd.index === 5 || wd.index === 6)) ||
                (settings.weekendPreset === 'sat-sun' && (wd.index === 0 || wd.index === 6)) ||
                (settings.weekendPreset === 'fri' && wd.index === 5);

              const headerCell = (
                <div
                  key={`wd-${wd.index}`}
                  className={`px-1 sm:px-2 flex items-center justify-center text-center text-[11px] sm:text-xs font-bold ${scriptFontClass} ${
                    isWknd
                      ? 'bg-rose-50/90 dark:bg-rose-950/35 text-rose-600 dark:text-rose-400'
                      : 'bg-slate-50 dark:bg-slate-900/90 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span className="hidden sm:inline">{getWeekdayLabel(wd.index, settings, false)}</span>
                  <span className="sm:hidden">{getWeekdayLabel(wd.index, settings, true)}</span>
                </div>
              );

              const weekCells = Array.from({ length: numWeeks }, (_, w) =>
                renderDayCell(grid[w * 7 + wdRowIdx])
              );

              return isRight ? [...weekCells, headerCell] : [headerCell, ...weekCells];
            })}
          </div>
        ) : (
          <>
            {/* Top Weekday Headers */}
            <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80">
              {weekdays.map((wd) => {
                const isWknd =
                  (settings.weekendPreset === 'fri-sat' && (wd.index === 5 || wd.index === 6)) ||
                  (settings.weekendPreset === 'sat-sun' && (wd.index === 0 || wd.index === 6)) ||
                  (settings.weekendPreset === 'fri' && wd.index === 5);
                return (
                  <div
                    key={wd.index}
                    className={`py-2.5 text-center text-xs font-semibold ${scriptFontClass} ${
                      isWknd
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <span className="hidden sm:inline">{getWeekdayLabel(wd.index, settings, false)}</span>
                    <span className="sm:hidden">{getWeekdayLabel(wd.index, settings, true)}</span>
                  </div>
                );
              })}
            </div>

            {/* Calendar Grid Cells */}
            <div className="grid grid-cols-7 divide-x divide-y divide-slate-200 dark:divide-slate-800 border-b border-slate-200 dark:border-slate-800">
              {grid.map((day) => renderDayCell(day))}
            </div>
          </>
        )}
        {/* Copy Month Dates Bar */}
        <MonthCopyBar grid={grid} settings={settings} />

        {/* Legend Footer */}
        <div className="px-4 sm:px-6 py-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
          {isAll ? (
            <>
              <span className="font-medium text-slate-900 dark:text-slate-200">Date key:</span>
              <span>{isRight ? 'Top-right = Gregorian' : 'Top-left = Gregorian'}</span>
              <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                {isRight ? 'Left (top) = Bengali' : 'Right (top) = Bengali'}
              </span>
              <span className="text-amber-700 dark:text-amber-400 font-medium">
                {isRight ? 'Left (bottom) = Hijri' : 'Right (bottom) = Hijri'}
              </span>
              <span className="text-rose-600 dark:text-rose-400 font-medium">Crimson = Weekend / Holiday</span>
            </>
          ) : (
            <>
              <span className="font-medium text-slate-900 dark:text-slate-200">
                Single-Calendar Mode:
              </span>
              <span>
                {settings.calendarMode === 'english'
                  ? 'Showing English (Gregorian) calendar only'
                  : settings.calendarMode === 'bengali'
                    ? 'শুধুমাত্র বাংলা ক্যালেন্ডার প্রদর্শিত হচ্ছে'
                    : 'يعرض التقويم الهجري العربي فقط'}
              </span>
              <span className="text-rose-600 dark:text-rose-400 font-medium">
                Crimson = Weekend / Public Holiday
              </span>
            </>
          )}
          <span className="ml-auto font-medium text-slate-500 dark:text-slate-400">
            {isPortrait ? 'Portrait' : 'Landscape'} · Days: {isWeekdaySide ? 'Side' : 'Top'} ·{' '}
            {isRight ? 'Right' : 'Left'} ({settings.languageDirection === 'auto' ? 'Auto' : 'Manual'})
          </span>
        </div>
      </section>

      {/* Right Column: Selected Day Inspector + Month Observances */}
      <aside className="xl:col-span-4 space-y-6">
        {activeDay && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className={`text-xs font-medium text-slate-500 dark:text-slate-400 ${scriptFontClass}`}>
                  {getWeekdayLabel(activeDay.dayOfWeek, settings, false)}
                  {activeDay.isToday && (
                    <>
                      <span className="mx-1.5">·</span>
                      <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                        {lang === 'bn' ? 'আজ' : lang === 'ar' ? 'اليوم' : 'Today'}
                      </span>
                    </>
                  )}
                </p>
                <h2 className={`mt-1 text-xl font-bold text-slate-900 dark:text-slate-50 tabular-nums ${scriptFontClass}`}>
                  {settings.calendarMode === 'bengali'
                    ? `${toBengaliDigits(activeDay.bengali.day)} ${activeDay.bengali.monthNameBn} ${toBengaliDigits(activeDay.bengali.year)}`
                    : settings.calendarMode === 'arabic'
                      ? `${toArabicDigits(activeDay.hijri.day)} ${activeDay.hijri.monthNameAr} ${toArabicDigits(activeDay.hijri.year)} هـ`
                      : `${formatNum(activeDay.gregorian.day, lang)} ${
                          lang === 'bn'
                            ? GREGORIAN_MONTHS[activeDay.gregorian.month - 1].bn
                            : lang === 'ar'
                              ? GREGORIAN_MONTHS[activeDay.gregorian.month - 1].ar
                              : GREGORIAN_MONTHS[activeDay.gregorian.month - 1].en
                        } ${formatNum(activeDay.gregorian.year, lang)}`}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => onAddEventForDate(activeDay)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white transition-colors whitespace-nowrap shrink-0"
              >
                <CalendarPlus className="w-3.5 h-3.5" />
                <span>Add Event</span>
              </button>
            </div>

            {/* Reference Conversion Details */}
            <dl className="mt-5 divide-y divide-slate-100 dark:divide-slate-800 border-t border-b border-slate-100 dark:border-slate-800 text-sm">
              <div className="py-3 flex items-baseline justify-between gap-4">
                <dt className="text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">
                  Gregorian
                </dt>
                <dd className="text-right tabular-nums">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    {activeDay.gregorian.day} {GREGORIAN_MONTHS[activeDay.gregorian.month - 1].en}{' '}
                    {activeDay.gregorian.year}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                    {activeDay.iso}
                  </div>
                </dd>
              </div>

              <div className="py-3 flex items-baseline justify-between gap-4">
                <dt className="text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">
                  Bengali
                </dt>
                <dd className="text-right font-bengali">
                  <div className="font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {toBengaliDigits(activeDay.bengali.day)} {activeDay.bengali.monthNameBn}{' '}
                    {toBengaliDigits(activeDay.bengali.year)}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {activeDay.bengali.day} {activeDay.bengali.monthNameEn} {activeDay.bengali.year}{' '}
                    · {activeDay.bengali.seasonEn}
                  </div>
                </dd>
              </div>

              <div className="py-3 flex items-baseline justify-between gap-4">
                <dt className="text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">
                  Hijri
                </dt>
                <dd className="text-right font-arabic">
                  <div className="font-semibold text-amber-700 dark:text-amber-400 tabular-nums">
                    {toArabicDigits(activeDay.hijri.day)} {activeDay.hijri.monthNameAr}{' '}
                    {toArabicDigits(activeDay.hijri.year)} هـ
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums font-bengali">
                    {activeDay.hijri.day} {activeDay.hijri.monthNameEn} {activeDay.hijri.year} AH
                  </div>
                </dd>
              </div>
            </dl>

            {/* Events on Selected Day */}
            <div className="mt-4">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Scheduled Events ({activeDay.events.length})
              </h3>
              {activeDay.events.length === 0 ? (
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  No observances or custom events on this date.
                </p>
              ) : (
                <ul className="mt-2.5 divide-y divide-slate-100 dark:divide-slate-800">
                  {activeDay.events.map((ev) => {
                    const cat = CATEGORY_TEXT[ev.category];
                    return (
                      <li key={ev.id} className="py-2.5 flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className={`text-sm font-semibold text-slate-900 dark:text-slate-100 ${scriptFontClass}`}>
                            {getEventTitle(ev, settings)}
                          </div>
                          <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                            <span className={`font-medium ${cat.colorClass}`}>{cat.label}</span>
                            {ev.isPublicHoliday && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-rose-600 dark:text-rose-400 font-medium">
                                  Public Holiday
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onEditEvent(ev)}
                            aria-label={`Edit ${ev.titleEn}`}
                            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteEvent(ev.id)}
                            aria-label={`Delete ${ev.titleEn}`}
                            className="p-1.5 rounded-md text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:text-rose-400 dark:hover:bg-rose-950/40 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* Month Observances List */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <h3 className={`text-sm font-semibold text-slate-900 dark:text-slate-100 ${scriptFontClass}`}>
            {header.monthOnly} — Observances ({monthEventsList.length})
          </h3>
          {monthEventsList.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              No scheduled observances this month.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
              {monthEventsList.map(({ day, event }) => (
                <li key={`${day.iso}-${event.id}`}>
                  <button
                    type="button"
                    onClick={() => onSelectDate(day.gregorian)}
                    className="w-full py-2.5 flex items-baseline justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 -mx-2 px-2 rounded-md transition-colors"
                  >
                    <div className="min-w-0">
                      <div className={`text-sm font-medium text-slate-900 dark:text-slate-100 truncate ${scriptFontClass}`}>
                        {getEventTitle(event, settings)}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                        {day.iso}
                      </div>
                    </div>
                    <span
                      className={`text-xs font-semibold tabular-nums shrink-0 ${scriptFontClass} ${
                        event.isPublicHoliday
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {formatNum(getPrimaryDayNumber(day, settings), lang)} {header.monthOnly}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
};
