import React, { useMemo, useState } from 'react';
import {
  FileCode2,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  Loader2,
  Printer,
  X,
} from 'lucide-react';
import {
  CalendarDisplayMode,
  CalendarEvent,
  CalendarSettings,
  LanguageDirection,
  PageLayout,
  SideAlignment,
  SimpleDate,
  WeekdayPosition,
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
  resolveEffectiveSideAlignment,
} from '../utils/calendarEngine';
import {
  ExportScope,
  exportCalendarToExcel,
  exportCalendarToPdf,
  exportCalendarToPng,
  exportCalendarToSvg,
  printCalendarSheet,
} from '../utils/exporters';

interface ExportModalProps {
  isOpen: boolean;
  year: number;
  month: number;
  selectedDate: SimpleDate;
  defaultScope: ExportScope;
  settings: CalendarSettings;
  events: CalendarEvent[];
  onUpdateSettings?: (patch: Partial<CalendarSettings>) => void;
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
  onUpdateSettings,
  onClose,
  onExportComplete,
}) => {
  const [scope, setScope] = useState<ExportScope>(defaultScope);
  const [exportMode, setExportMode] = useState<CalendarDisplayMode>(settings.calendarMode);
  const [pageLayout, setPageLayout] = useState<PageLayout>(settings.pageLayout);
  const [weekdayPosition, setWeekdayPosition] = useState<WeekdayPosition>(settings.weekdayPosition);
  const [sideAlignment, setSideAlignment] = useState<SideAlignment>(settings.sideAlignment);
  const [languageDirection, setLanguageDirection] = useState<LanguageDirection>(
    settings.languageDirection
  );
  const [busyFormat, setBusyFormat] = useState<'xlsx' | 'pdf' | 'png' | 'svg' | 'print' | null>(
    null
  );
  const [exportError, setExportError] = useState<string | null>(null);

  React.useEffect(() => {
    if (isOpen) {
      setScope(defaultScope);
      setExportMode(settings.calendarMode);
      setPageLayout(settings.pageLayout);
      setWeekdayPosition(settings.weekdayPosition);
      setSideAlignment(settings.sideAlignment);
      setLanguageDirection(settings.languageDirection);
      setExportError(null);
    }
  }, [
    isOpen,
    defaultScope,
    settings.calendarMode,
    settings.pageLayout,
    settings.weekdayPosition,
    settings.sideAlignment,
    settings.languageDirection,
  ]);

  const applyDesignPatch = (patch: Partial<CalendarSettings>) => {
    if (patch.pageLayout !== undefined) setPageLayout(patch.pageLayout);
    if (patch.weekdayPosition !== undefined) setWeekdayPosition(patch.weekdayPosition);
    if (patch.sideAlignment !== undefined) setSideAlignment(patch.sideAlignment);
    if (patch.languageDirection !== undefined) setLanguageDirection(patch.languageDirection);
    onUpdateSettings?.(patch);
  };

  const effectiveSettings = useMemo<CalendarSettings>(
    () => ({
      ...settings,
      calendarMode: exportMode,
      pageLayout,
      weekdayPosition,
      sideAlignment,
      languageDirection,
    }),
    [settings, exportMode, pageLayout, weekdayPosition, sideAlignment, languageDirection]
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
  const isPortrait = pageLayout === 'portrait';
  const isWeekdaySide = weekdayPosition === 'side';
  const effectiveSide = resolveEffectiveSideAlignment(effectiveSettings);
  const isRight = effectiveSide === 'right';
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

  const layoutTag = `${isPortrait ? 'Portrait' : 'Landscape'} · Days:${
    isWeekdaySide ? 'Side' : 'Top'
  } · ${isRight ? 'Right' : 'Left'}`;

  const handleExcel = async () => {
    setExportError(null);
    setBusyFormat('xlsx');
    try {
      await exportCalendarToExcel(targetYear, targetMonth, scope, effectiveSettings, events);
      onExportComplete(
        scope === 'monthly'
          ? `Downloaded Excel calendar (.xlsx) for ${header.title} (${layoutTag}).`
          : `Downloaded 12-month Excel calendar (.xlsx) for ${header.annualTitle} (${layoutTag}).`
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
          ? `Downloaded PDF wall calendar (.pdf) for ${header.title} (${layoutTag}).`
          : `Downloaded 12-month PDF wall calendar (.pdf) for ${header.annualTitle} (${layoutTag}).`
      );
      onClose();
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Failed to generate PDF file.');
    } finally {
      setBusyFormat(null);
    }
  };

  const handlePng = async () => {
    setExportError(null);
    setBusyFormat('png');
    try {
      await exportCalendarToPng(targetYear, targetMonth, scope, effectiveSettings, events);
      onExportComplete(
        scope === 'monthly'
          ? `Downloaded PNG image (.png) for ${header.title} (${layoutTag}).`
          : `Downloaded 12-month PNG poster (.png) for ${header.annualTitle} (${layoutTag}).`
      );
      onClose();
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Failed to generate PNG file.');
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
          ? `Downloaded vector SVG calendar (.svg) for ${header.title} (${layoutTag}).`
          : `Downloaded 12-month vector SVG poster (.svg) for ${header.annualTitle} (${layoutTag}).`
      );
      onClose();
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Failed to generate SVG file.');
    } finally {
      setBusyFormat(null);
    }
  };

  const handlePrint = async () => {
    setExportError(null);
    setBusyFormat('print');
    try {
      await printCalendarSheet(targetYear, targetMonth, scope, effectiveSettings, events);
      onExportComplete(`Opened print preview for ${scope === 'monthly' ? header.title : header.annualTitle} (${layoutTag}).`);
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Failed to prepare print view.');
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
              Export &amp; Print Wall Calendar
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Customize Portrait/Landscape layout, Day Name Position, and Alignment with live preview for PDF, PNG, SVG, Print &amp; Excel.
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

          {/* 4 New Design Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
            <div>
              <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Page Layout (পৃষ্ঠার মাপ)
              </p>
              <div className="grid grid-cols-2 gap-1 p-0.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700">
                {(
                  [
                    { id: 'portrait', label: 'Portrait (লম্বালম্বি)' },
                    { id: 'landscape', label: 'Landscape (আড়াআড়ি)' },
                  ] as { id: PageLayout; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => applyDesignPatch({ pageLayout: opt.id })}
                    className={`py-1.5 px-2 text-[11px] font-semibold rounded-md transition-colors font-bengali cursor-pointer ${
                      pageLayout === opt.id
                        ? 'bg-emerald-700 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Day Name Position (বারের নাম)
              </p>
              <div className="grid grid-cols-2 gap-1 p-0.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700">
                {(
                  [
                    { id: 'top', label: 'Top (উপরে)' },
                    { id: 'side', label: 'Side (পাশে)' },
                  ] as { id: WeekdayPosition; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => applyDesignPatch({ weekdayPosition: opt.id })}
                    className={`py-1.5 px-2 text-[11px] font-semibold rounded-md transition-colors font-bengali cursor-pointer ${
                      weekdayPosition === opt.id
                        ? 'bg-emerald-700 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Language Direction (ভাষার দিক)
              </p>
              <div className="grid grid-cols-2 gap-1 p-0.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700">
                {(
                  [
                    { id: 'auto', label: 'Auto (স্বয়ংক্রিয়)' },
                    { id: 'manual', label: 'Manual (নিজস্ব)' },
                  ] as { id: LanguageDirection; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => applyDesignPatch({ languageDirection: opt.id })}
                    className={`py-1.5 px-2 text-[11px] font-semibold rounded-md transition-colors font-bengali cursor-pointer ${
                      languageDirection === opt.id
                        ? 'bg-emerald-700 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Side Alignment ({languageDirection === 'auto' ? `Auto: ${isRight ? 'Right' : 'Left'}` : 'Manual'})
              </p>
              <div className="grid grid-cols-2 gap-1 p-0.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700">
                {(
                  [
                    { id: 'left', label: 'Left (বাঁ পাশে)' },
                    { id: 'right', label: 'Right (ডান পাশে)' },
                  ] as { id: SideAlignment; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      applyDesignPatch({ languageDirection: 'manual', sideAlignment: opt.id })
                    }
                    className={`py-1.5 px-2 text-[11px] font-semibold rounded-md transition-colors font-bengali cursor-pointer ${
                      effectiveSide === opt.id
                        ? 'bg-emerald-700 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live Calendar-Grid Layout Preview */}
          <div className="flex justify-center">
            <div
              className={`rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white text-slate-900 w-full transition-all ${
                isPortrait ? 'max-w-[390px]' : 'max-w-full'
              }`}
            >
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
                  {layoutTag}
                </span>
              </div>

              {scope === 'monthly' ? (
                <div className="p-2.5">
                  {(() => {
                    const numWeeks = Math.max(1, Math.round(previewGrid.length / 7));
                    const renderPreviewCell = (day: (typeof previewGrid)[number]) => {
                      const pNum = formatNum(getPrimaryDayNumber(day, effectiveSettings), lang);
                      const numColor = !day.isCurrentMonth
                        ? 'text-slate-300'
                        : day.hasPublicHoliday || day.isWeekend
                          ? 'text-rose-600'
                          : 'text-slate-900';

                      return (
                        <div
                          key={day.iso}
                          className={`p-1 overflow-hidden border-r border-b border-slate-200 ${
                            isWeekdaySide
                              ? isPortrait
                                ? 'min-h-[34px]'
                                : 'min-h-[28px]'
                              : isPortrait
                                ? 'min-h-[44px]'
                                : 'min-h-[38px]'
                          } flex flex-col justify-between ${
                            !day.isCurrentMonth
                              ? 'bg-slate-50 text-slate-300'
                              : day.hasPublicHoliday
                                ? 'bg-rose-50/40'
                                : day.isWeekend
                                  ? 'bg-amber-50/30'
                                  : 'bg-white'
                          }`}
                        >
                          <div
                            className={`w-full flex items-start justify-between gap-0.5 leading-none ${
                              isRight ? 'flex-row-reverse' : 'flex-row'
                            }`}
                          >
                            <span
                              className={`text-[9.5px] font-bold tabular-nums shrink-0 ${scriptFontClass} ${numColor}`}
                            >
                              {pNum}
                            </span>
                            {isAll && (
                              <span
                                className={`text-[6.5px] tabular-nums text-emerald-700 font-bengali truncate ${
                                  isRight ? 'text-left' : 'text-right'
                                }`}
                              >
                                {formatNum(day.bengali.day, lang)}/{formatNum(day.hijri.day, lang)}
                              </span>
                            )}
                          </div>
                          <div className="w-full flex flex-col justify-end">
                            {day.isCurrentMonth && day.events.length > 0 && (
                              <div
                                className={`text-[6px] truncate font-semibold text-rose-700 ${scriptFontClass} ${
                                  isRight ? 'text-right' : 'text-left'
                                }`}
                              >
                                {getEventTitle(day.events[0], effectiveSettings)}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    };

                    if (isWeekdaySide) {
                      const colsClass =
                        numWeeks === 4
                          ? isRight
                            ? 'grid-cols-[repeat(4,minmax(0,1fr))_38px]'
                            : 'grid-cols-[38px_repeat(4,minmax(0,1fr))]'
                          : numWeeks === 6
                            ? isRight
                              ? 'grid-cols-[repeat(6,minmax(0,1fr))_38px]'
                              : 'grid-cols-[38px_repeat(6,minmax(0,1fr))]'
                            : isRight
                              ? 'grid-cols-[repeat(5,minmax(0,1fr))_38px]'
                              : 'grid-cols-[38px_repeat(5,minmax(0,1fr))]';

                      return (
                        <div className={`grid ${colsClass} border-l border-t border-slate-200`}>
                          {weekdays.map((wd, wdRowIdx) => {
                            const wdCell = (
                              <div
                                key={`p-wd-${wd.index}`}
                                className={`px-0.5 flex items-center justify-center border-r border-b border-slate-200 bg-slate-50 text-[8.5px] font-bold text-slate-600 ${scriptFontClass}`}
                              >
                                {getWeekdayLabel(wd.index, effectiveSettings, true)}
                              </div>
                            );
                            const cells = Array.from({ length: numWeeks }, (_, w) =>
                              renderPreviewCell(previewGrid[w * 7 + wdRowIdx])
                            );
                            return isRight ? [...cells, wdCell] : [wdCell, ...cells];
                          })}
                        </div>
                      );
                    }

                    return (
                      <>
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
                          {previewGrid.map((day) => renderPreviewCell(day))}
                        </div>
                      </>
                    );
                  })()}
                </div>
              ) : (
                <div
                  className={`p-2.5 grid gap-1.5 bg-slate-50 ${
                    isPortrait ? 'grid-cols-3' : 'grid-cols-4'
                  }`}
                >
                  {monthList.map((m, idx) => (
                    <div
                      key={m.month}
                      className="rounded border border-slate-200 bg-white overflow-hidden"
                    >
                      <div
                        className={`px-1.5 py-0.5 bg-emerald-700 text-white text-[8.5px] font-semibold truncate ${scriptFontClass}`}
                      >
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
          </div>

          {/* Export & Print Action Buttons */}
          <div className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={busyFormat !== null}
                onClick={handlePdf}
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-600 dark:hover:border-emerald-500 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-left flex items-center justify-between gap-3 transition-colors disabled:opacity-60 cursor-pointer"
              >
                <div className="flex items-start gap-2.5">
                  <FileText className="w-5 h-5 text-rose-600 dark:text-rose-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      PDF (.pdf)
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      A4 {isPortrait ? 'Portrait' : 'Landscape'} print-ready
                    </div>
                  </div>
                </div>
                {busyFormat === 'pdf' && <Loader2 className="w-4 h-4 animate-spin text-emerald-700 shrink-0" />}
              </button>

              <button
                type="button"
                disabled={busyFormat !== null}
                onClick={handlePng}
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-600 dark:hover:border-emerald-500 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-left flex items-center justify-between gap-3 transition-colors disabled:opacity-60 cursor-pointer"
              >
                <div className="flex items-start gap-2.5">
                  <ImageIcon className="w-5 h-5 text-sky-600 dark:text-sky-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      PNG Image (.png)
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      High-resolution {isPortrait ? '1684×2380' : '2380×1684'}
                    </div>
                  </div>
                </div>
                {busyFormat === 'png' && <Loader2 className="w-4 h-4 animate-spin text-emerald-700 shrink-0" />}
              </button>

              <button
                type="button"
                disabled={busyFormat !== null}
                onClick={handlePrint}
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-600 dark:hover:border-emerald-500 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-left flex items-center justify-between gap-3 transition-colors disabled:opacity-60 cursor-pointer"
              >
                <div className="flex items-start gap-2.5">
                  <Printer className="w-5 h-5 text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Print Calendar
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Exact {isPortrait ? 'Portrait' : 'Landscape'} sheet print
                    </div>
                  </div>
                </div>
                {busyFormat === 'print' && <Loader2 className="w-4 h-4 animate-spin text-emerald-700 shrink-0" />}
              </button>

              <button
                type="button"
                disabled={busyFormat !== null}
                onClick={handleSvg}
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-600 dark:hover:border-emerald-500 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-left flex items-center justify-between gap-3 transition-colors disabled:opacity-60 cursor-pointer"
              >
                <div className="flex items-start gap-2.5">
                  <FileCode2 className="w-5 h-5 text-amber-700 dark:text-amber-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Vector SVG (.svg)
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Editable {isPortrait ? 'Portrait' : 'Landscape'} vector
                    </div>
                  </div>
                </div>
                {busyFormat === 'svg' && <Loader2 className="w-4 h-4 animate-spin text-emerald-700 shrink-0" />}
              </button>
            </div>

            <button
              type="button"
              disabled={busyFormat !== null}
              onClick={handleExcel}
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-600 dark:hover:border-emerald-500 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-left flex items-center justify-between gap-4 transition-colors disabled:opacity-60 cursor-pointer"
            >
              <div className="flex items-start gap-3">
                <FileSpreadsheet className="w-5 h-5 text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Excel Calendar Grid (.xlsx)
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {scope === 'monthly'
                      ? `Styled 7-column A4 ${isPortrait ? 'Portrait' : 'Landscape'} sheet with ${isRight ? 'Right' : 'Left'} alignment.`
                      : `${isPortrait ? '3×4 Portrait' : '4×3 Landscape'} 12-Month overview + 12 monthly sheets + Holidays index.`}
                  </div>
                </div>
              </div>
              {busyFormat === 'xlsx' && <Loader2 className="w-4 h-4 animate-spin text-emerald-700 shrink-0" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

