import React, { useMemo, useState } from 'react';
import { FileCode2, FileSpreadsheet, FileText, Loader2, X } from 'lucide-react';
import {
  CalendarDisplayMode,
  CalendarEvent,
  CalendarSettings,
  SimpleDate,
} from '../types/calendar';
import {
  buildActiveMonthGrid,
  formatNum,
  getActiveMonthHeader,
  getActiveMonthList,
  getDateCoordsForMode,
  getEffectiveLang,
  getEventTitle,
  getOrderedWeekdays,
  getPrimaryDayNumber,
  getWeekdayLabel,
} from '../utils/calendarEngine';
import {
  ExportScope,
  exportCalendarToExcel,
  exportCalendarToPdf,
  exportCalendarToSvg,
} from '../utils/exporters';

interface ExportModalProps {
  isOpen: boolean;
  year: number;
  month: number;
  selectedDate: SimpleDate;
  defaultScope: ExportScope;
  settings: CalendarSettings;
  events: CalendarEvent[];
  onClose: () => void;
  onExportComplete: (message: string) => void;
}

const MODE_OPTIONS: { id: CalendarDisplayMode; label: string }[] = [
  { id: 'all', label: 'All 3' },
  { id: 'english', label: 'English' },
  { id: 'bengali', label: 'বাংলা' },
  { id: 'arabic', label: 'العربية' },
];

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  year,
  month,
  selectedDate,
  defaultScope,
  settings,
  events,
  onClose,
  onExportComplete,
}) => {
  const [scope, setScope] = useState<ExportScope>(defaultScope);
  const [exportMode, setExportMode] = useState<CalendarDisplayMode>(settings.calendarMode);
  const [busyFormat, setBusyFormat] = useState<'xlsx' | 'pdf' | 'svg' | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  React.useEffect(() => {
    if (isOpen) {
      setScope(defaultScope);
      setExportMode(settings.calendarMode);
      setExportError(null);
    }
  }, [isOpen, defaultScope, settings.calendarMode]);

  const effectiveSettings = useMemo<CalendarSettings>(
    () => ({ ...settings, calendarMode: exportMode }),
    [settings, exportMode]
  );

  // If user switches export calendar mode inside the modal, compute the corresponding year & month cleanly
  const { targetYear, targetMonth } = useMemo(() => {
    if (exportMode === settings.calendarMode) {
      return { targetYear: year, targetMonth: month };
    }
    const coords = getDateCoordsForMode(selectedDate, exportMode, effectiveSettings);
    return { targetYear: coords.year, targetMonth: coords.month };
  }, [exportMode, settings.calendarMode, year, month, selectedDate, effectiveSettings]);

  const lang = getEffectiveLang(effectiveSettings);
  const isAll = exportMode === 'all';
  const scriptFontClass = exportMode === 'arabic' ? 'font-arabic' : 'font-bengali';

  const header = useMemo(
    () => getActiveMonthHeader(targetYear, targetMonth, effectiveSettings),
    [targetYear, targetMonth, effectiveSettings]
  );
  const weekdays = useMemo(
    () => getOrderedWeekdays(effectiveSettings.weekStartsOn),
    [effectiveSettings.weekStartsOn]
  );
  const previewGrid = useMemo(
    () => buildActiveMonthGrid(targetYear, targetMonth, effectiveSettings, events),
    [targetYear, targetMonth, effectiveSettings, events]
  );
  const monthList = useMemo(() => getActiveMonthList(effectiveSettings), [effectiveSettings]);

  if (!isOpen) return null;

  const handleExcel = async () => {
    setExportError(null);
    setBusyFormat('xlsx');
    try {
      await exportCalendarToExcel(targetYear, targetMonth, scope, effectiveSettings, events);
      onExportComplete(
        scope === 'monthly'
          ? `Downloaded Excel calendar (.xlsx) for ${header.title}.`
          : `Downloaded 12-month Excel calendar (.xlsx) for ${header.annualTitle}.`
      );
      onClose();
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Failed to generate Excel file.');
    } finally {
      setBusyFormat(null);
    }
  };

  const handlePdf = async () => {
    setExportError(null);
    setBusyFormat('pdf');
    try {
      await exportCalendarToPdf(targetYear, targetMonth, scope, effectiveSettings, events);
      onExportComplete(
        scope === 'monthly'
          ? `Downloaded PDF wall calendar (.pdf) for ${header.title}.`
          : `Downloaded 12-month PDF wall calendar (.pdf) for ${header.annualTitle}.`
      );
      onClose();
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Failed to generate PDF file.');
    } finally {
      setBusyFormat(null);
    }
  };

  const handleSvg = () => {
    setExportError(null);
    setBusyFormat('svg');
    try {
      exportCalendarToSvg(targetYear, targetMonth, scope, effectiveSettings, events);
      onExportComplete(
        scope === 'monthly'
          ? `Downloaded vector SVG calendar (.svg) for ${header.title}.`
          : `Downloaded 12-month vector SVG poster (.svg) for ${header.annualTitle}.`
      );
      onClose();
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Failed to generate SVG file.');
    } finally {
      setBusyFormat(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
    >
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 id="export-modal-title" className="text-base font-bold text-slate-900 dark:text-slate-100">
              Export Wall Calendar
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Choose All 3 calendars or a single calendar (English, বাংলা, or العربية) in Excel, PDF, or SVG.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[84vh] overflow-y-auto">
          {exportError && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-medium text-rose-700 dark:text-rose-300">
              {exportError}
            </div>
          )}

          {/* Calendar Type + Range Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                Calendar Style
              </p>
              <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                {MODE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setExportMode(opt.id)}
                    className={`py-1.5 px-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      opt.id === 'arabic' ? 'font-arabic' : 'font-bengali'
                    } ${
                      exportMode === opt.id
                        ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                Export Range
              </p>
              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => setScope('monthly')}
                  className={`py-1.5 px-2 text-xs font-semibold rounded-md transition-colors truncate ${scriptFontClass} ${
                    scope === 'monthly'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  1 Month ({header.monthOnly})
                </button>
                <button
                  type="button"
                  onClick={() => setScope('annual')}
                  className={`py-1.5 px-2 text-xs font-semibold rounded-md transition-colors truncate ${scriptFontClass} ${
                    scope === 'annual'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  12 Months ({formatNum(targetYear, lang)})
                </button>
              </div>
            </div>
          </div>

          {/* Live Calendar-Grid Layout Preview */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white text-slate-900">
            <div className="px-3.5 py-2.5 bg-slate-900 text-white border-b-2 border-emerald-700 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className={`text-xs font-bold truncate ${scriptFontClass}`}>
                  {scope === 'monthly' ? header.title : header.annualTitle}
                </div>
                <div className={`text-[10px] text-emerald-200 truncate ${scriptFontClass}`}>
                  {scope === 'monthly' ? header.subtitle : header.annualSubtitle}
                </div>
              </div>
              <span className="text-[10px] text-slate-300 font-medium whitespace-nowrap shrink-0">
                Layout Preview
              </span>
            </div>

            {scope === 'monthly' ? (
              <div className="p-2.5">
                <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50">
                  {weekdays.map((wd) => (
                    <div
                      key={wd.index}
                      className={`py-1 text-center text-[9px] font-bold text-slate-600 ${scriptFontClass}`}
                    >
                      {getWeekdayLabel(wd.index, effectiveSettings, true)}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7 border-l border-t border-slate-200">
                  {previewGrid.slice(0, 35).map((day) => {
                    const pNum = formatNum(getPrimaryDayNumber(day, effectiveSettings), lang);
                    return (
                      <div
                        key={day.iso}
                        className={`p-1 border-r border-b border-slate-200 min-h-[34px] flex flex-col justify-between ${
                          !day.isCurrentMonth
                            ? 'bg-slate-50 text-slate-300'
                            : day.hasPublicHoliday
                              ? 'bg-rose-50'
                              : day.isWeekend
                                ? 'bg-amber-50/50'
                                : 'bg-white'
                        }`}
                      >
                        {isAll ? (
                          <div className="flex items-start justify-between leading-none">
                            <span
                              className={`text-[10px] font-bold tabular-nums ${scriptFontClass} ${
                                !day.isCurrentMonth
                                  ? 'text-slate-300'
                                  : day.hasPublicHoliday || day.isWeekend
                                    ? 'text-rose-600'
                                    : 'text-slate-900'
                              }`}
                            >
                              {pNum}
                            </span>
                            <span className="text-[7.5px] tabular-nums text-emerald-700 font-bengali">
                              {formatNum(day.bengali.day, lang)}/{formatNum(day.hijri.day, lang)}
                            </span>
                          </div>
                        ) : (
                          <div
                            className={`text-center text-[11px] font-bold tabular-nums leading-tight ${scriptFontClass} ${
                              !day.isCurrentMonth
                                ? 'text-slate-300'
                                : day.hasPublicHoliday || day.isWeekend
                                  ? 'text-rose-600'
                                  : 'text-slate-900'
                            }`}
                          >
                            {pNum}
                          </div>
                        )}
                        {day.isCurrentMonth && day.events.length > 0 && (
                          <div className={`text-[7px] truncate font-semibold text-rose-700 ${scriptFontClass}`}>
                            {getEventTitle(day.events[0], effectiveSettings)}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="p-2.5 grid grid-cols-4 gap-1.5 bg-slate-50">
                {monthList.map((m, idx) => (
                  <div
                    key={m.month}
                    className="rounded border border-slate-200 bg-white overflow-hidden"
                  >
                    <div className={`px-1.5 py-0.5 bg-emerald-700 text-white text-[8.5px] font-semibold truncate ${scriptFontClass}`}>
                      {m.shortLabel}
                    </div>
                    <div className="p-1 grid grid-cols-7 gap-0.5">
                      {Array.from({ length: 28 }, (_, i) => (
                        <span
                          key={i}
                          className={`h-1 rounded-[1px] ${
                            i % 7 === 5 || i % 7 === 6
                              ? 'bg-rose-300'
                              : (idx + i) % 11 === 0
                                ? 'bg-emerald-500'
                                : 'bg-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Export Format Buttons */}
          <div className="space-y-2.5">
            <button
              type="button"
              disabled={busyFormat !== null}
              onClick={handleExcel}
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-600 dark:hover:border-emerald-500 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-left flex items-center justify-between gap-4 transition-colors disabled:opacity-60"
            >
              <div className="flex items-start gap-3">
                <FileSpreadsheet className="w-5 h-5 text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Excel Calendar Grid (.xlsx)
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {scope === 'monthly'
                      ? 'Styled 7-column wall-calendar sheet with borders, holiday shading, and A4 print setup.'
                      : '3×4 12-Month Wall Calendar overview + 12 monthly calendar grid sheets + Holidays index.'}
                  </div>
                </div>
              </div>
              {busyFormat === 'xlsx' && <Loader2 className="w-4 h-4 animate-spin text-emerald-700 shrink-0" />}
            </button>

            <button
              type="button"
              disabled={busyFormat !== null}
              onClick={handlePdf}
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-600 dark:hover:border-emerald-500 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-left flex items-center justify-between gap-4 transition-colors disabled:opacity-60"
            >
              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-rose-600 dark:text-rose-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Print-Ready Wall Calendar PDF (.pdf)
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {scope === 'monthly'
                      ? 'High-resolution A4 landscape calendar sheet with full English, Bengali, or Arabic typography.'
                      : 'Page 1: 12-Month Wall Calendar Overview + Pages 2–13: All 12 Monthly Calendar Sheets.'}
                  </div>
                </div>
              </div>
              {busyFormat === 'pdf' && <Loader2 className="w-4 h-4 animate-spin text-emerald-700 shrink-0" />}
            </button>

            <button
              type="button"
              disabled={busyFormat !== null}
              onClick={handleSvg}
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-600 dark:hover:border-emerald-500 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-left flex items-center justify-between gap-4 transition-colors disabled:opacity-60"
            >
              <div className="flex items-start gap-3">
                <FileCode2 className="w-5 h-5 text-amber-700 dark:text-amber-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Scalable Vector Wall Calendar (.svg)
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {scope === 'monthly'
                      ? 'Editable vector wall sheet ready for Illustrator, Figma, or print shops.'
                      : 'Single-poster 12-month vector wall calendar (1680×2160) with holiday highlights.'}
                  </div>
                </div>
              </div>
              {busyFormat === 'svg' && <Loader2 className="w-4 h-4 animate-spin text-emerald-700 shrink-0" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
