import React, { useMemo, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { CalendarEvent, CalendarSettings, EventCategory, SimpleDate } from '../types/calendar';
import {
  buildActiveMonthDaysOnly,
  buildActiveMonthGrid,
  formatNum,
  getActiveMonthHeader,
  getActiveYearOptions,
  getEffectiveLang,
  getEventTitle,
  getOrderedWeekdays,
  getPrimaryDayNumber,
  getWeekdayLabel,
} from '../utils/calendarEngine';
import { MonthCopyBar } from './MonthCopyBar';
import { DemoWatermark } from './DemoWatermark';
import { useLanguage } from '../i18n/LanguageContext';

interface AnnualViewProps {
  year: number;
  settings: CalendarSettings;
  events: CalendarEvent[];
  onChangeYear: (year: number) => void;
  onJumpToMonth: (year: number, month: number, gregorianDate?: SimpleDate) => void;
  isDemoMode?: boolean;
  demoCenterName?: string;
  onDemoBlocked?: (actionLabel: string) => void;
}

export const AnnualView: React.FC<AnnualViewProps> = ({
  year,
  settings,
  events,
  onChangeYear,
  onJumpToMonth,
  isDemoMode = false,
  demoCenterName = 'Hasan Computer Center',
  onDemoBlocked,
}) => {
  const { t } = useLanguage();
  const lang = getEffectiveLang(settings);
  const isAll = settings.calendarMode === 'all';
  const scriptFontClass =
    lang === 'ur' ? 'font-urdu' : lang === 'ar' ? 'font-arabic' : 'font-bengali';

  const [categoryFilter, setCategoryFilter] = useState<'all' | EventCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const weekdays = useMemo(() => getOrderedWeekdays(settings.weekStartsOn), [settings.weekStartsOn]);
  const topHeader = useMemo(() => getActiveMonthHeader(year, 1, settings), [year, settings]);
  const yearOptions = useMemo(() => getActiveYearOptions(settings.calendarMode), [settings.calendarMode]);

  const monthsData = useMemo(() => {
    return Array.from({ length: 12 }, (_, idx) => {
      const m = idx + 1;
      const grid = buildActiveMonthGrid(year, m, settings, events);
      const header = getActiveMonthHeader(year, m, settings);
      return {
        month: m,
        header,
        grid,
      };
    });
  }, [year, settings, events]);

  const annualEvents = useMemo(() => {
    const list: {
      iso: string;
      month: number;
      gregorianDate: SimpleDate;
      primaryDateLabel: string;
      event: CalendarEvent;
    }[] = [];

    for (let m = 1; m <= 12; m++) {
      const mHeader = getActiveMonthHeader(year, m, settings);
      const days = buildActiveMonthDaysOnly(year, m, settings, events);
      for (const d of days) {
        for (const ev of d.events) {
          list.push({
            iso: d.iso,
            month: m,
            gregorianDate: d.gregorian,
            primaryDateLabel: `${formatNum(getPrimaryDayNumber(d, settings), lang)} ${mHeader.monthOnly} ${formatNum(year, lang)}`,
            event: ev,
          });
        }
      }
    }
    return list;
  }, [year, settings, events, lang]);

  const filteredAnnualEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return annualEvents.filter((item) => {
      if (categoryFilter !== 'all' && item.event.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.event.titleEn.toLowerCase().includes(q) ||
        item.event.titleBn.toLowerCase().includes(q) ||
        (item.event.titleAr || '').toLowerCase().includes(q) ||
        item.primaryDateLabel.toLowerCase().includes(q) ||
        item.iso.includes(q)
      );
    });
  }, [annualEvents, categoryFilter, searchQuery]);

  return (
    <div className="space-y-8">
      {/* Annual Header Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className={`text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 tabular-nums ${scriptFontClass}`}>
            {topHeader.annualTitle}
          </h1>
          <p className={`mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 ${scriptFontClass}`}>
            <span>{topHeader.annualSubtitle}</span>
            <span className="mx-2 text-slate-300 dark:text-slate-700">·</span>
            <span>{annualEvents.length} observances</span>
            {demoCenterName && (
              <>
                <span className="mx-2 text-slate-300 dark:text-slate-700">·</span>
                <strong className="font-semibold text-slate-700 dark:text-slate-200">{demoCenterName}</strong>
              </>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeYear(year - 1)}
            aria-label="Previous year"
            className="h-10 w-10 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <select
            aria-label="Select year"
            value={year}
            onChange={(e) => onChangeYear(Number(e.target.value))}
            className={`h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100 ${scriptFontClass}`}
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {formatNum(y, lang)}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => onChangeYear(year + 1)}
            aria-label="Next year"
            className="h-10 w-10 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 12-Month Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {monthsData.map(({ month, header, grid }) => (
          <article
            key={month}
            className="relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col"
          >
            {isDemoMode && <DemoWatermark centerName={demoCenterName} compact />}
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="min-w-0">
                <h2 className={`text-base font-bold text-slate-900 dark:text-slate-100 ${scriptFontClass}`}>
                  {header.monthOnly}
                </h2>
                <div className={`mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate ${scriptFontClass}`}>
                  {header.subtitle}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onJumpToMonth(year, month)}
                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t.common.open}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Mini Weekday Row */}
            <div className="grid grid-cols-7 mt-2.5 mb-1">
              {weekdays.map((wd) => {
                const isWknd =
                  (settings.weekendPreset === 'fri-sat' && (wd.index === 5 || wd.index === 6)) ||
                  (settings.weekendPreset === 'sat-sun' && (wd.index === 0 || wd.index === 6)) ||
                  (settings.weekendPreset === 'fri' && wd.index === 5);
                return (
                  <div
                    key={wd.index}
                    className={`text-center text-[10px] font-semibold py-1 ${scriptFontClass} ${
                      isWknd ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {getWeekdayLabel(wd.index, settings, true)}
                  </div>
                );
              })}
            </div>

            {/* Mini Day Cells */}
            <div className="grid grid-cols-7 gap-0.5 flex-1">
              {grid.map((day) => {
                if (!day.isCurrentMonth) {
                  return <div key={day.iso} className={isAll ? 'h-11' : 'h-9'} />;
                }
                const primaryNum = formatNum(getPrimaryDayNumber(day, settings), lang);
                return (
                  <button
                    key={day.iso}
                    type="button"
                    title={`${day.iso}${
                      day.events.length > 0 ? ` — ${day.events.map((e) => getEventTitle(e, settings)).join(', ')}` : ''
                    }`}
                    onClick={() => onJumpToMonth(year, month, day.gregorian)}
                    className={`${isAll ? 'h-11' : 'h-9'} rounded-md flex flex-col items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                      day.isToday
                        ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                        : day.hasPublicHoliday
                          ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950/60'
                          : day.events.length > 0
                            ? 'bg-emerald-50/70 dark:bg-emerald-950/30 hover:bg-emerald-100/70 dark:hover:bg-emerald-950/50'
                            : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span
                      className={`${isAll ? 'text-xs' : 'text-sm'} font-bold leading-none tabular-nums ${scriptFontClass} ${
                        day.isToday
                          ? 'text-white'
                          : day.hasPublicHoliday || day.isWeekend
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {primaryNum}
                    </span>
                    {isAll && (
                      <span
                        className={`mt-0.5 text-[9px] leading-none tabular-nums font-bengali ${
                          day.isToday
                            ? 'text-emerald-100'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        <span className={day.isToday ? 'text-white' : 'text-emerald-700 dark:text-emerald-400'}>
                          {formatNum(day.bengali.day, lang)}
                        </span>
                        /
                        <span className={day.isToday ? 'text-emerald-100' : 'text-amber-700 dark:text-amber-400'}>
                          {formatNum(day.hijri.day, lang)}
                        </span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Copy Month Dates Bar */}
            <MonthCopyBar
              grid={grid}
              settings={settings}
              compact
              onDemoBlocked={isDemoMode ? onDemoBlocked : undefined}
            />
          </article>
        ))}
      </div>

      {/* Annual Holidays & Observances Table */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div>
            <h2 className={`text-base font-bold text-slate-900 dark:text-slate-100 ${scriptFontClass}`}>
              {formatNum(year, lang)} {t.calendar.observancesIndex}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {formatNum(filteredAnnualEvents.length, lang)} / {formatNum(annualEvents.length, lang)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.calendar.searchHolidays}
                className="h-9 ps-9 pe-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(
                [
                  { id: 'all', label: t.calendar.catAll },
                  { id: 'islamic', label: t.calendar.catIslamic },
                  { id: 'bengali', label: t.calendar.catBengali },
                  { id: 'national', label: t.calendar.catNational },
                  { id: 'personal', label: t.calendar.catPersonal },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    categoryFilter === cat.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
                <th className="py-3 px-4">{t.calendar.colCalendarDate}</th>
                <th className="py-3 px-4">{t.calendar.colIsoDate}</th>
                <th className="py-3 px-4">{t.calendar.colEvent}</th>
                <th className="py-3 px-4">{t.calendar.colType}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredAnnualEvents.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-500 dark:text-slate-400">
                    {t.calendar.noMatchingObservances}
                  </td>
                </tr>
              ) : (
                filteredAnnualEvents.map((row) => (
                  <tr
                    key={`${row.iso}-${row.event.id}`}
                    onClick={() => onJumpToMonth(year, row.month, row.gregorianDate)}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
                  >
                    <td className={`py-3 px-4 font-semibold text-slate-900 dark:text-slate-100 tabular-nums whitespace-nowrap ${scriptFontClass}`}>
                      {row.primaryDateLabel}
                    </td>
                    <td className="py-3 px-4 font-mono-tabular text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {row.iso}
                    </td>
                    <td className={`py-3 px-4 font-semibold text-slate-900 dark:text-slate-100 ${scriptFontClass}`}>
                      {getEventTitle(row.event, settings)}
                    </td>
                    <td className="py-3 px-4 text-xs whitespace-nowrap">
                      <span className="capitalize text-slate-600 dark:text-slate-400">
                        {row.event.category}
                      </span>
                      {row.event.isPublicHoliday && (
                        <>
                          <span className="mx-1.5 text-slate-300 dark:text-slate-700">·</span>
                          <span className="font-semibold text-rose-600 dark:text-rose-400">
                            {t.calendar.publicHoliday}
                          </span>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
