import React, { useMemo } from 'react';
import { CalendarPlus, ChevronLeft, ChevronRight, Pencil, Trash2 } from 'lucide-react';
import { CalendarEvent, CalendarSettings, EnrichedDay, SimpleDate } from '../types/calendar';
import {
  GREGORIAN_MONTHS,
  buildActiveMonthGrid,
  formatDateDDMMYYYY,
  formatNum,
  formatShortDateWithDay,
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
import { DemoWatermark } from './DemoWatermark';
import { useLanguage } from '../i18n/LanguageContext';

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
  onUpdateHijriOffset?: (offset: number) => void;
  isDemoMode?: boolean;
  demoCenterName?: string;
  onDemoBlocked?: (actionLabel: string) => void;
}

const CATEGORY_META: Record<CalendarEvent['category'], { colorClass: string; badgeClass: string }> = {
  islamic: {
    colorClass: 'text-emerald-700 dark:text-emerald-400',
    badgeClass: 'bg-emerald-100/80 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
  bengali: {
    colorClass: 'text-rose-700 dark:text-rose-400',
    badgeClass: 'bg-rose-100/80 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
  },
  national: {
    colorClass: 'text-rose-700 dark:text-rose-400',
    badgeClass: 'bg-rose-100/80 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
  },
  holiday: {
    colorClass: 'text-red-700 dark:text-red-400',
    badgeClass: 'bg-rose-100/80 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
  },
  personal: {
    colorClass: 'text-sky-700 dark:text-sky-400',
    badgeClass: 'bg-sky-100/80 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300',
  },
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
  onUpdateHijriOffset,
  isDemoMode = false,
  demoCenterName = 'Hasan Computer Center',
  onDemoBlocked,
}) => {
  const { t, lang: appLang } = useLanguage();
  const lang = getEffectiveLang(settings);
  const getCategoryLabel = (cat: CalendarEvent['category']): string => {
    switch (cat) {
      case 'islamic':
        return t.uiExtra.catLabelIslamic;
      case 'bengali':
        return t.uiExtra.catLabelBengali;
      case 'national':
        return t.uiExtra.catLabelNational;
      case 'holiday':
        return t.uiExtra.catLabelHoliday;
      case 'personal':
        return t.uiExtra.catLabelPersonal;
    }
  };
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

  const effectiveSide = resolveEffectiveSideAlignment(settings);
  const isRight = effectiveSide === 'right';
  const isWeekdaySide = settings.weekdayPosition === 'side';
  const isPortrait = settings.pageLayout === 'portrait';
  const numWeeks = Math.max(1, Math.round(grid.length / 7));

  const scriptFontClass =
    lang === 'ur' ? 'font-urdu' : isArabic || lang === 'ar' ? 'font-arabic' : 'font-bengali';
  const fontSizes = settings.fontSizes;
  const tpl = settings.templateTheme;
  const useTpl = Boolean(tpl?.active);
  const effectiveFontClass =
    useTpl && tpl.fontStyle === 'serif'
      ? 'font-serif'
      : scriptFontClass;
  const primaryFontPx =
    settings.calendarMode === 'bengali'
      ? Math.max(fontSizes.bengali + 5, 13)
      : settings.calendarMode === 'arabic'
        ? Math.max(fontSizes.hijri + 6, 14)
        : isAll
          ? fontSizes.gregorian
          : fontSizes.gregorian + 2;
  const dynamicCellMinH = Math.max(
    isWeekdaySide ? (isPortrait ? 86 : 70) : isPortrait ? 98 : 80,
    Math.ceil(
      primaryFontPx * 1.4 +
        (isAll ? (fontSizes.bengali + fontSizes.hijri) * 1.25 : 0) +
        fontSizes.holiday * 2.5 +
        20
    )
  );
  const tplContainerRadius = useTpl
    ? tpl.borderStyle === 'sharp'
      ? 'rounded-none'
      : tpl.borderStyle === 'card'
        ? 'rounded-2xl shadow-sm'
        : 'rounded-xl'
    : 'rounded-xl';
  const hasBgImage = Boolean(useTpl && tpl.imageDataUrl && tpl.bgOpacity > 0);

  const hexToRgba = (hex: string, alpha: number) => {
    const clean = hex.replace('#', '');
    if (clean.length !== 6) return hex;
    const n = parseInt(clean, 16);
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  const bannerStyle: React.CSSProperties | undefined = useTpl
    ? tpl.headerStyle === 'solid'
      ? {
          backgroundColor: tpl.headerBg,
          color: tpl.headerText,
          borderBottom: `3px solid ${tpl.headerAccent}`,
        }
      : tpl.headerStyle === 'tinted'
        ? {
            backgroundColor: hexToRgba(tpl.headerBg, 0.14),
            color: tpl.primaryText,
            borderBottom: `2px solid ${tpl.headerAccent}`,
          }
        : {
            backgroundColor: tpl.gridBg,
            color: tpl.primaryText,
            borderBottom: `${Math.max(1, tpl.borderWidth)}px solid ${tpl.headerAccent}`,
          }
    : undefined;

  const borderLineStyle: React.CSSProperties | undefined = useTpl
    ? {
        borderColor: tpl.gridBorder,
        borderWidth: `${tpl.borderWidth}px`,
      }
    : undefined;

  const renderDayCell = (day: EnrichedDay) => {
    const isSelected = activeDay?.iso === day.iso;
    const showBnMonth = day.bengali.day === 1 || day.gregorian.day === 1;
    const showHjMonth = day.hijri.day === 1 || day.gregorian.day === 1;
    const primaryNum = formatNum(getPrimaryDayNumber(day, settings), lang);

    const primaryNumClasses = `inline-flex items-center justify-center shrink-0 tabular-nums font-bold leading-none ${effectiveFontClass} ${
      day.isToday
        ? 'min-w-6 min-h-6 px-1 py-0.5 rounded-md bg-emerald-700 text-white dark:bg-emerald-600'
        : !day.isCurrentMonth
          ? 'text-slate-400 dark:text-slate-600'
          : day.hasNonIslamicHoliday
            ? 'text-rose-600 dark:text-rose-400'
            : day.hasIslamicHoliday
              ? 'text-emerald-700 dark:text-emerald-300'
              : day.isWeekend
                ? 'text-rose-600 dark:text-rose-400'
                : useTpl
                  ? ''
                  : 'text-slate-900 dark:text-slate-100'
    }`;

    const cellBgClass = useTpl
      ? !day.isCurrentMonth
        ? 'opacity-55'
        : day.hasNonIslamicHoliday
          ? hasBgImage
            ? 'bg-rose-50/75 hover:bg-rose-100/80'
            : 'bg-rose-50/70 hover:bg-rose-100/75'
          : day.hasIslamicHoliday
            ? hasBgImage
              ? 'bg-emerald-50/75 hover:bg-emerald-100/80'
              : 'bg-emerald-50/80 hover:bg-emerald-100/75'
            : day.isWeekend
              ? 'bg-amber-50/35 hover:bg-amber-50/55'
              : 'hover:bg-black/5'
      : !day.isCurrentMonth
        ? 'bg-slate-50/70 dark:bg-slate-950/40 text-slate-400 dark:text-slate-600'
        : day.hasNonIslamicHoliday
          ? 'bg-rose-50/65 dark:bg-rose-950/25 hover:bg-rose-100/70 dark:hover:bg-rose-950/40'
          : day.hasIslamicHoliday
            ? 'bg-emerald-50/80 dark:bg-emerald-950/35 hover:bg-emerald-100/70 dark:hover:bg-emerald-950/50'
            : day.isWeekend
              ? 'bg-amber-50/25 dark:bg-amber-950/10 hover:bg-amber-50/55 dark:hover:bg-amber-950/20'
              : 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60';

    const cellInlineStyle: React.CSSProperties = {
      minHeight: `${dynamicCellMinH}px`,
      ...(useTpl
        ? {
            borderColor: tpl.gridBorder,
            borderRightWidth: `${tpl.borderWidth}px`,
            borderBottomWidth: `${tpl.borderWidth}px`,
            backgroundColor:
              !day.hasNonIslamicHoliday && !day.hasIslamicHoliday && !day.isWeekend
                ? hasBgImage
                  ? 'transparent'
                  : !day.isCurrentMonth
                    ? hexToRgba(tpl.gridBorder, 0.22)
                    : tpl.gridBg
                : undefined,
          }
        : {}),
    };

    const primaryInlineStyle: React.CSSProperties = {
      fontSize: `${primaryFontPx}px`,
      ...(useTpl &&
      !day.isToday &&
      day.isCurrentMonth &&
      !day.hasNonIslamicHoliday &&
      !day.hasIslamicHoliday &&
      !day.isWeekend
        ? { color: tpl.primaryText }
        : {}),
    };

    return (
      <button
        key={day.iso}
        type="button"
        onClick={() => onSelectDate(day.gregorian)}
        style={cellInlineStyle}
        className={`relative p-1.5 sm:p-2 overflow-hidden flex flex-col items-stretch justify-between transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-600 ${
          useTpl ? 'border-solid' : ''
        } ${isRight ? 'text-right' : 'text-left'} ${cellBgClass} ${
          isSelected ? 'ring-2 ring-inset ring-emerald-700 dark:ring-emerald-500 z-10' : ''
        }`}
      >
        <div
          className={`w-full flex items-start justify-between gap-1 min-w-0 ${
            isRight ? 'flex-row-reverse' : 'flex-row'
          }`}
        >
          <span
            className={primaryNumClasses}
            style={primaryInlineStyle}
          >
            {primaryNum}
          </span>

          {isAll && (
            <div
              className={`leading-tight ${effectiveFontClass} min-w-0 ${
                isRight ? 'text-left' : 'text-right'
              }`}
            >
              <div
                style={{ fontSize: `${fontSizes.bengali}px` }}
                className={`tabular-nums truncate ${
                  !day.isCurrentMonth
                    ? 'text-slate-400 dark:text-slate-600'
                    : day.bengali.day === 1
                      ? 'font-bold text-emerald-800 dark:text-emerald-300'
                      : 'font-medium text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {formatNum(day.bengali.day, lang)}
                {showBnMonth && (
                  <span className="hidden sm:inline ms-0.5">
                    {lang === 'bn'
                      ? day.bengali.monthNameBn
                      : lang === 'ur'
                        ? day.bengali.monthNameUr
                        : lang === 'ar'
                          ? day.bengali.monthNameAr
                          : day.bengali.monthNameEn.slice(0, 3)}
                  </span>
                )}
              </div>
              <div
                style={{ fontSize: `${fontSizes.hijri}px` }}
                className={`tabular-nums truncate ${
                  !day.isCurrentMonth
                    ? 'text-slate-400 dark:text-slate-600'
                    : day.hijri.day === 1
                      ? 'font-bold text-amber-800 dark:text-amber-300'
                      : 'text-amber-700/90 dark:text-amber-400/90'
                }`}
              >
                {formatNum(day.hijri.day, lang)}
                {showHjMonth && (
                  <span className="hidden sm:inline ms-0.5">
                    {lang === 'bn'
                      ? day.hijri.monthNameBn.split(' ')[0]
                      : lang === 'ur'
                        ? day.hijri.monthNameUr.split(' ')[0]
                        : lang === 'ar'
                          ? day.hijri.monthNameAr.split(' ')[0]
                          : day.hijri.monthNameEn.slice(0, 3)}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="w-full pt-1 flex flex-col justify-end min-w-0">
          {day.events.length > 0 && day.isCurrentMonth && (
            <div className="flex flex-col gap-0.5 min-w-0">
              {day.events.slice(0, 2).map((ev) => {
                const isIslamic = ev.category === 'islamic';
                const isNonIslHoliday = ev.isPublicHoliday && !isIslamic;
                return (
                  <span
                    key={ev.id}
                    style={{ fontSize: `${fontSizes.holiday}px` }}
                    className={`block leading-tight font-semibold truncate ${effectiveFontClass} ${
                      isIslamic
                        ? 'text-emerald-800 dark:text-emerald-300'
                        : isNonIslHoliday
                          ? 'text-rose-700 dark:text-rose-300'
                          : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {getEventTitle(ev, settings)}
                  </span>
                );
              })}
              {day.events.length > 2 && (
                <span
                  style={{ fontSize: `${Math.max(8, fontSizes.holiday - 1)}px` }}
                  className="text-slate-500 dark:text-slate-400 tabular-nums leading-none"
                >
                  +{day.events.length - 2}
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
        style={
          useTpl
            ? {
                backgroundColor: tpl.gridBg,
                borderColor: tpl.gridBorder,
                borderWidth: `${tpl.borderWidth}px`,
              }
            : undefined
        }
        className={`xl:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 ${tplContainerRadius} overflow-hidden w-full transition-all ${
          isPortrait ? 'max-w-[720px] mx-auto xl:mx-auto' : ''
        }`}
      >
        {/* Month Banner */}
        <div
          style={bannerStyle}
          className={`px-4 sm:px-6 py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
            useTpl ? '' : 'border-b border-slate-200 dark:border-slate-800'
          }`}
        >
          <div>
            <h1
              className={`text-xl sm:text-2xl font-bold ${
                useTpl && tpl.fontStyle === 'display' ? 'tracking-wide' : 'tracking-tight'
              } ${effectiveFontClass} ${
                useTpl ? '' : 'text-slate-900 dark:text-slate-50'
              }`}
            >
              {header.title}
            </h1>
            <p
              style={
                useTpl
                  ? {
                      color:
                        tpl.headerStyle === 'solid'
                          ? hexToRgba(tpl.headerText, 0.85)
                          : tpl.primaryText,
                    }
                  : undefined
              }
              className={`mt-1 text-xs sm:text-sm ${effectiveFontClass} ${
                useTpl ? '' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {header.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-1.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={onPrevMonth}
              aria-label="Previous month"
              style={
                useTpl && tpl.headerStyle === 'solid'
                  ? {
                      borderColor: hexToRgba(tpl.headerText, 0.35),
                      color: tpl.headerText,
                      backgroundColor: hexToRgba(tpl.headerText, 0.1),
                    }
                  : undefined
              }
              className="h-10 w-10 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onNextMonth}
              aria-label="Next month"
              style={
                useTpl && tpl.headerStyle === 'solid'
                  ? {
                      borderColor: hexToRgba(tpl.headerText, 0.35),
                      color: tpl.headerText,
                      backgroundColor: hexToRgba(tpl.headerText, 0.1),
                    }
                  : undefined
              }
              className="h-10 w-10 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Calendar Grid Area (with optional faint template background overlay) */}
        <div className="relative overflow-hidden">
          {hasBgImage && tpl.imageDataUrl && (
            <img
              src={tpl.imageDataUrl}
              alt=""
              aria-hidden="true"
              style={{ opacity: tpl.bgOpacity }}
              className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover z-0"
            />
          )}

          {isDemoMode && <DemoWatermark centerName={demoCenterName} />}

          <div className="relative z-10">
            {isWeekdaySide ? (
              /* Side Weekday Layout: 7 weekday rows × week columns */
              <div
                style={useTpl ? { borderColor: tpl.gridBorder, borderBottomWidth: `${tpl.borderWidth}px` } : undefined}
                className={`grid ${sideGridColsClass} ${
                  useTpl
                    ? 'border-solid'
                    : 'divide-x divide-y divide-slate-200 dark:divide-slate-800 border-b border-slate-200 dark:border-slate-800'
                }`}
              >
                {weekdays.map((wd, wdRowIdx) => {
                  const isWknd =
                    (settings.weekendPreset === 'fri-sat' && (wd.index === 5 || wd.index === 6)) ||
                    (settings.weekendPreset === 'sat-sun' && (wd.index === 0 || wd.index === 6)) ||
                    (settings.weekendPreset === 'fri' && wd.index === 5);

                  const headerCell = (
                    <div
                      key={`wd-${wd.index}`}
                      style={{
                        fontSize: `${fontSizes.weekday}px`,
                        ...(useTpl
                          ? {
                              backgroundColor: isWknd
                                ? undefined
                                : hasBgImage
                                  ? hexToRgba(tpl.weekdayBg, 0.86)
                                  : tpl.weekdayBg,
                              color: isWknd ? undefined : tpl.weekdayText,
                              borderColor: tpl.gridBorder,
                              borderRightWidth: `${tpl.borderWidth}px`,
                              borderBottomWidth: `${tpl.borderWidth}px`,
                            }
                          : {}),
                      }}
                      className={`px-1 sm:px-2 flex items-center justify-center text-center font-bold overflow-hidden ${effectiveFontClass} ${
                        useTpl ? 'border-solid' : ''
                      } ${
                        isWknd
                          ? 'bg-rose-50/90 dark:bg-rose-950/35 text-rose-600 dark:text-rose-400'
                          : useTpl
                            ? ''
                            : 'bg-slate-50 dark:bg-slate-900/90 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span className="hidden sm:inline truncate">{getWeekdayLabel(wd.index, settings, false)}</span>
                      <span className="sm:hidden truncate">{getWeekdayLabel(wd.index, settings, true)}</span>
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
                <div
                  style={
                    useTpl
                      ? {
                          backgroundColor: hasBgImage
                            ? hexToRgba(tpl.weekdayBg, 0.88)
                            : tpl.weekdayBg,
                          borderColor: tpl.gridBorder,
                          borderBottomWidth: `${tpl.borderWidth}px`,
                        }
                      : undefined
                  }
                  className={`grid grid-cols-7 ${
                    useTpl
                      ? 'border-solid'
                      : 'border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80'
                  }`}
                >
                  {weekdays.map((wd) => {
                    const isWknd =
                      (settings.weekendPreset === 'fri-sat' && (wd.index === 5 || wd.index === 6)) ||
                      (settings.weekendPreset === 'sat-sun' && (wd.index === 0 || wd.index === 6)) ||
                      (settings.weekendPreset === 'fri' && wd.index === 5);
                    return (
                      <div
                        key={wd.index}
                        style={{
                          fontSize: `${fontSizes.weekday}px`,
                          ...(useTpl && !isWknd ? { color: tpl.weekdayText } : {}),
                        }}
                        className={`py-2.5 px-1 text-center font-semibold truncate ${effectiveFontClass} ${
                          isWknd
                            ? 'text-rose-600 dark:text-rose-400'
                            : useTpl
                              ? ''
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
                <div
                  style={borderLineStyle ? { borderColor: tpl.gridBorder, borderBottomWidth: `${tpl.borderWidth}px` } : undefined}
                  className={`grid grid-cols-7 ${
                    useTpl
                      ? 'border-solid'
                      : 'divide-x divide-y divide-slate-200 dark:divide-slate-800 border-b border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {grid.map((day) => renderDayCell(day))}
                </div>
              </>
            )}
          </div>
        </div>
        {/* Copy Month Dates Bar */}
        <MonthCopyBar
          grid={grid}
          settings={settings}
          onDemoBlocked={isDemoMode ? onDemoBlocked : undefined}
        />

        {/* Legend & Inline Hijri Offset Footer */}
        <div className="px-4 sm:px-6 py-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
          {isAll ? (
            <>
              <span className="font-medium text-slate-900 dark:text-slate-200">{t.calendar.dateKey}</span>
              <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold">
                <span className="w-2.5 h-2.5 rounded-xs bg-emerald-200 border border-emerald-500 inline-block" />
                {t.calendar.islamicHoliday}
              </span>
              <span className="inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-semibold">
                <span className="w-2.5 h-2.5 rounded-xs bg-rose-200 border border-rose-500 inline-block" />
                {t.calendar.nonIslamicHoliday}
              </span>
            </>
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold">
                <span className="w-2.5 h-2.5 rounded-xs bg-emerald-200 border border-emerald-500 inline-block" />
                {t.calendar.islamicHoliday}
              </span>
              <span className="inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-semibold">
                <span className="w-2.5 h-2.5 rounded-xs bg-rose-200 border border-rose-500 inline-block" />
                {t.calendar.otherHolidayWeekend}
              </span>
            </>
          )}

          {onUpdateHijriOffset && (
            <div className="inline-flex items-center gap-1.5 ms-auto">
              <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap">
                {t.calendar.hijriOffset}:
              </span>
              <div dir="ltr" className="inline-flex items-center p-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                {[-2, -1, 0, 1, 2].map((off) => (
                  <button
                    key={off}
                    type="button"
                    onClick={() => onUpdateHijriOffset(off)}
                    className={`px-1.5 py-0.5 text-[11px] font-mono-tabular font-semibold rounded transition-colors cursor-pointer ${
                      settings.hijriOffset === off
                        ? 'bg-emerald-700 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {off > 0 ? `+${off}` : off}
                  </button>
                ))}
              </div>
            </div>
          )}

          <span className={`${onUpdateHijriOffset ? '' : 'ms-auto'} font-medium text-slate-500 dark:text-slate-400`}>
            {demoCenterName && (
              <>
                <strong className="font-semibold text-slate-700 dark:text-slate-200">{demoCenterName}</strong>
                <span className="mx-1.5 text-slate-300 dark:text-slate-700">·</span>
              </>
            )}
            {isPortrait ? t.calendar.portrait : t.calendar.landscape} · {isWeekdaySide ? t.calendar.side : t.calendar.top} ·{' '}
            {isRight ? t.calendar.right : t.calendar.left} ({settings.languageDirection === 'auto' ? t.calendar.auto : t.calendar.manual})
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
                        {t.calendar.today}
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
                            : lang === 'ur'
                              ? GREGORIAN_MONTHS[activeDay.gregorian.month - 1].ur
                              : lang === 'ar'
                                ? GREGORIAN_MONTHS[activeDay.gregorian.month - 1].ar
                                : GREGORIAN_MONTHS[activeDay.gregorian.month - 1].en
                        } ${formatNum(activeDay.gregorian.year, lang)}`}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => onAddEventForDate(activeDay)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <CalendarPlus className="w-3.5 h-3.5" />
                <span>{t.calendar.addEvent}</span>
              </button>
            </div>

            {/* Reference Conversion Details */}
            <dl className="mt-5 divide-y divide-slate-100 dark:divide-slate-800 border-t border-b border-slate-100 dark:border-slate-800 text-sm">
              <div className="py-3 flex items-baseline justify-between gap-4">
                <dt className="text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">
                  {t.calendar.gregorian}
                </dt>
                <dd className="text-end tabular-nums">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    {activeDay.gregorian.day} {GREGORIAN_MONTHS[activeDay.gregorian.month - 1].en}{' '}
                    {activeDay.gregorian.year}
                  </div>
                  <div dir="ltr" className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                    {activeDay.iso}
                  </div>
                </dd>
              </div>

              <div className="py-3 flex items-baseline justify-between gap-4">
                <dt className="text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">
                  {t.calendar.bengali}
                </dt>
                <dd className={`text-end ${appLang === 'bn' ? 'font-bengali' : ''}`}>
                  <div className="font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {appLang === 'bn'
                      ? `${toBengaliDigits(activeDay.bengali.day)} ${activeDay.bengali.monthNameBn} ${toBengaliDigits(activeDay.bengali.year)}`
                      : `${activeDay.bengali.day} ${activeDay.bengali.monthNameEn} ${activeDay.bengali.year}`}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {appLang === 'bn'
                      ? `${activeDay.bengali.day} ${activeDay.bengali.monthNameEn} ${activeDay.bengali.year} · ${activeDay.bengali.seasonEn}`
                      : activeDay.bengali.seasonEn}
                  </div>
                </dd>
              </div>

              <div className="py-3 flex items-baseline justify-between gap-4">
                <dt className="text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">
                  {t.calendar.hijri}
                </dt>
                <dd className="text-end font-arabic">
                  <div className="font-semibold text-amber-700 dark:text-amber-400 tabular-nums">
                    {appLang === 'ar'
                      ? `${toArabicDigits(activeDay.hijri.day)} ${activeDay.hijri.monthNameAr} ${toArabicDigits(activeDay.hijri.year)} هـ`
                      : `${activeDay.hijri.day} ${activeDay.hijri.monthNameEn} ${activeDay.hijri.year} ${t.uiExtra.hijriEraSuffix}`}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {appLang === 'ar'
                      ? `${activeDay.hijri.day} ${activeDay.hijri.monthNameEn} ${activeDay.hijri.year} AH`
                      : appLang === 'bn'
                        ? `${toBengaliDigits(activeDay.hijri.day)} ${activeDay.hijri.monthNameBn} ${toBengaliDigits(activeDay.hijri.year)}`
                        : `${toArabicDigits(activeDay.hijri.day)} ${activeDay.hijri.monthNameAr} ${toArabicDigits(activeDay.hijri.year)} هـ`}
                  </div>
                </dd>
              </div>
            </dl>

            {/* Events on Selected Day */}
            <div className="mt-4">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {t.calendar.scheduledEvents} ({formatNum(activeDay.events.length, lang)})
              </h3>
              {activeDay.events.length === 0 ? (
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  {t.calendar.noEventsDate}
                </p>
              ) : (
                <ul className="mt-2.5 divide-y divide-slate-100 dark:divide-slate-800">
                  {activeDay.events.map((ev) => {
                    const cat = CATEGORY_META[ev.category];
                    return (
                      <li key={ev.id} className="py-2.5 flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className={`text-sm font-semibold text-slate-900 dark:text-slate-100 ${scriptFontClass}`}>
                            {getEventTitle(ev, settings)}
                          </div>
                          <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                            <span className={`font-medium ${cat.colorClass}`}>{getCategoryLabel(ev.category)}</span>
                            {ev.isPublicHoliday && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-rose-600 dark:text-rose-400 font-medium">
                                  {t.calendar.publicHoliday}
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

        {/* Monthly Holiday List Table */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
            <div>
              <h3 className={`text-sm font-bold text-slate-900 dark:text-slate-100 ${scriptFontClass}`}>
                {header.monthOnly} — {t.calendar.holidaysTitle} ({formatNum(monthEventsList.length, lang)})
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t.calendar.holidaysSubtitle}
              </p>
            </div>
            {activeDay && (
              <button
                type="button"
                onClick={() => onAddEventForDate(activeDay)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <CalendarPlus className="w-3.5 h-3.5" />
                <span>{t.calendar.addHoliday}</span>
              </button>
            )}
          </div>

          {monthEventsList.length === 0 ? (
            <p className="px-4 py-6 text-sm text-center text-slate-500 dark:text-slate-400">
              {t.calendar.noHolidaysMonth}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    <th className="py-2 px-3 whitespace-nowrap">{t.calendar.colDateDay}</th>
                    <th className="py-2 px-3">{t.calendar.colHolidayName}</th>
                    <th className="py-2 px-2 text-end">{t.calendar.colEdit}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {monthEventsList.map(({ day, event }) => {
                    const isIslamic = event.category === 'islamic';
                    const cat = CATEGORY_META[event.category];
                    return (
                      <tr
                        key={`${day.iso}-${event.id}`}
                        className={`transition-colors ${
                          isIslamic
                            ? 'hover:bg-emerald-50/70 dark:hover:bg-emerald-950/25'
                            : event.isPublicHoliday
                              ? 'hover:bg-rose-50/60 dark:hover:bg-rose-950/25'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                        }`}
                      >
                        <td className="py-2.5 px-3 align-top whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onSelectDate(day.gregorian)}
                            className="text-left cursor-pointer"
                          >
                            <div
                              className={`font-bold tabular-nums ${
                                isIslamic
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : event.isPublicHoliday
                                    ? 'text-rose-600 dark:text-rose-400'
                                    : 'text-slate-800 dark:text-slate-200'
                              }`}
                            >
                              {formatShortDateWithDay(day.gregorian, day.dayOfWeek, 'en')}
                            </div>
                            <div className="text-[10px] font-mono-tabular text-slate-500 dark:text-slate-400 mt-0.5">
                              {formatDateDDMMYYYY(day.gregorian)}
                            </div>
                          </button>
                        </td>
                        <td className="py-2.5 px-3 align-top min-w-0">
                          <button
                            type="button"
                            onClick={() => onSelectDate(day.gregorian)}
                            className="text-left w-full cursor-pointer"
                          >
                            <div className={`font-semibold text-slate-900 dark:text-slate-100 leading-snug ${scriptFontClass}`}>
                              {getEventTitle(event, settings)}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5">
                              <span
                                className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold ${cat.badgeClass}`}
                              >
                                {isIslamic
                                  ? t.uiExtra.badgeIslamic
                                  : event.isPublicHoliday
                                    ? t.uiExtra.badgeNonIslamic
                                    : getCategoryLabel(event.category)}
                              </span>
                              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-arabic tabular-nums">
                                {day.hijri.day} {day.hijri.monthNameEn.split(' ')[0]} {day.hijri.year} AH
                              </span>
                            </div>
                          </button>
                        </td>
                        <td className="py-2.5 px-2 align-top text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => onEditEvent(event)}
                              aria-label={`Edit ${event.titleEn}`}
                              className="p-1.5 rounded text-slate-400 hover:text-slate-900 hover:bg-slate-100 dark:hover:text-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteEvent(event.id)}
                              aria-label={`Delete ${event.titleEn}`}
                              className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:text-rose-400 dark:hover:bg-rose-950/40 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
