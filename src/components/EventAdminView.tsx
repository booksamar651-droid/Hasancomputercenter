import React, { useMemo, useRef, useState } from 'react';
import {
  Download,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { CalendarEvent, CalendarSettings, EventCategory } from '../types/calendar';
import {
  BENGALI_MONTHS,
  GREGORIAN_MONTHS,
  HIJRI_MONTHS,
  ResolvedEventDate,
  formatDateDDMMYYYY,
  formatShortDateWithDay,
  getDayOfWeek,
  gregorianToHijri,
  parseIsoDate,
  resolveEventDatesForYear,
} from '../utils/calendarEngine';
import { isValidCalendarEvent } from '../utils/storage';
import { DemoWatermark } from './DemoWatermark';
import { useLanguage } from '../i18n/LanguageContext';
import { interpolate } from '../i18n/translations';

interface EventAdminViewProps {
  events: CalendarEvent[];
  settings: CalendarSettings;
  activeYear: number;
  onUpdateHijriOffset: (offset: number) => void;
  onCreateNew: () => void;
  onEdit: (event: CalendarEvent) => void;
  onDelete: (id: string) => void;
  onResetDefaults: () => void;
  onImportEvents: (imported: CalendarEvent[]) => void;
  isDemoMode?: boolean;
  demoCenterName?: string;
  onDemoBlocked?: (actionLabel: string) => void;
}

const YEAR_OPTIONS = [2025, 2026, 2027, 2028, 2029, 2030];

function formatRuleSchedule(ev: CalendarEvent): string {
  if (ev.specialRule === 'last-friday-ramadan') {
    return 'Last Friday of Ramadan (AH)';
  }
  if (ev.recurrence === 'fixed-gregorian') {
    const parsed = ev.gregorianDate ? parseIsoDate(ev.gregorianDate) : null;
    return parsed ? formatDateDDMMYYYY(parsed) : ev.gregorianDate || '—';
  }
  const m = ev.month ?? 1;
  const d = ev.day ?? 1;
  if (ev.recurrence === 'annual-bengali') {
    return `${d} ${BENGALI_MONTHS[m - 1]?.en ?? m} (BS)`;
  }
  if (ev.recurrence === 'annual-hijri') {
    return `${d} ${HIJRI_MONTHS[m - 1]?.en ?? m} (AH)`;
  }
  return `${String(d).padStart(2, '0')} ${GREGORIAN_MONTHS[m - 1]?.shortEn ?? m} (Annual)`;
}

type AdminCategoryFilter = 'all' | 'islamic' | 'non-islamic' | EventCategory;

interface ResolvedRow {
  event: CalendarEvent;
  resolved: ResolvedEventDate | null;
  fallbackDateLabel: string;
  fallbackHijriLabel: string;
  sortKey: string;
}

export const EventAdminView: React.FC<EventAdminViewProps> = ({
  events,
  settings,
  activeYear,
  onUpdateHijriOffset,
  onCreateNew,
  onEdit,
  onDelete,
  onResetDefaults,
  onImportEvents,
  isDemoMode = false,
  demoCenterName = 'Hasan Computer Center',
  onDemoBlocked,
}) => {
  const { t, lang } = useLanguage();
  const [selectedYear, setSelectedYear] = useState<number>(
    YEAR_OPTIONS.includes(activeYear) ? activeYear : 2026
  );
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<AdminCategoryFilter>('all');
  const [holidaysOnly, setHolidaysOnly] = useState(false);
  const [selectedYearOnly, setSelectedYearOnly] = useState(true);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const resolvedRows = useMemo<ResolvedRow[]>(() => {
    const out: ResolvedRow[] = [];
    for (const ev of events) {
      const dates = resolveEventDatesForYear(ev, selectedYear, settings);
      if (dates.length > 0) {
        for (const r of dates) {
          out.push({
            event: ev,
            resolved: r,
            fallbackDateLabel: r.ddmmyyyy,
            fallbackHijriLabel: `${r.hijri.day} ${r.hijri.monthNameEn} ${r.hijri.year} AH`,
            sortKey: r.iso,
          });
        }
      } else if (!selectedYearOnly) {
        const parsed = ev.gregorianDate ? parseIsoDate(ev.gregorianDate) : null;
        const hijri = parsed
          ? gregorianToHijri(parsed, settings.hijriSystem, settings.hijriOffset)
          : null;
        out.push({
          event: ev,
          resolved: null,
          fallbackDateLabel: parsed
            ? `${formatDateDDMMYYYY(parsed)} (${formatShortDateWithDay(parsed, getDayOfWeek(parsed), 'en')})`
            : formatRuleSchedule(ev),
          fallbackHijriLabel: hijri
            ? `${hijri.day} ${hijri.monthNameEn} ${hijri.year} AH`
            : '—',
          sortKey: ev.gregorianDate || `9999-${ev.id}`,
        });
      }
    }
    return out.sort((a, b) => a.sortKey.localeCompare(b.sortKey));
  }, [events, selectedYear, settings, selectedYearOnly]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return resolvedRows.filter(({ event: ev, resolved, fallbackDateLabel, fallbackHijriLabel }) => {
      if (category === 'islamic' && ev.category !== 'islamic') return false;
      if (category === 'non-islamic' && ev.category === 'islamic') return false;
      if (
        category !== 'all' &&
        category !== 'islamic' &&
        category !== 'non-islamic' &&
        ev.category !== category
      ) {
        return false;
      }
      if (holidaysOnly && !ev.isPublicHoliday) return false;
      if (!q) return true;
      return (
        ev.titleEn.toLowerCase().includes(q) ||
        ev.titleBn.toLowerCase().includes(q) ||
        (ev.titleAr || '').toLowerCase().includes(q) ||
        (ev.description || '').toLowerCase().includes(q) ||
        (resolved?.ddmmyyyy || fallbackDateLabel).toLowerCase().includes(q) ||
        (resolved?.shortWithDay || '').toLowerCase().includes(q) ||
        fallbackHijriLabel.toLowerCase().includes(q)
      );
    });
  }, [resolvedRows, search, category, holidaysOnly]);

  const islamicCount = useMemo(
    () => resolvedRows.filter((r) => r.event.category === 'islamic').length,
    [resolvedRows]
  );
  const nonIslamicHolidayCount = useMemo(
    () => resolvedRows.filter((r) => r.event.category !== 'islamic' && r.event.isPublicHoliday).length,
    [resolvedRows]
  );

  const handleExportJson = () => {
    if (isDemoMode && onDemoBlocked) {
      onDemoBlocked('Backup JSON Export');
      return;
    }
    const blob = new Blob([JSON.stringify(events, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `holidays-${selectedYear}-offset-${settings.hijriOffset}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) {
          setImportError('Invalid file format: expected a JSON array of calendar events.');
          return;
        }
        const valid = parsed.filter(isValidCalendarEvent);
        if (valid.length === 0) {
          setImportError('No valid calendar events were found in the uploaded file.');
          return;
        }
        onImportEvents(valid);
      } catch {
        setImportError('Could not parse JSON file. Please upload a valid event backup.');
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      {/* Header & Bulk Actions */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {interpolate(t.uiExtra.holidaysAdminTitle, { year: selectedYear })}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {t.uiExtra.holidaysAdminDesc}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t.uiExtra.addHolidayBtn}</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{t.uiExtra.backupJsonBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>{t.uiExtra.importJsonBtn}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.uiExtra.resetDefaultsBtn}</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-xs">
              <span className="font-medium text-rose-700 dark:text-rose-300">Restore defaults?</span>
              <button
                type="button"
                onClick={() => {
                  onResetDefaults();
                  setConfirmReset(false);
                }}
                className="px-2.5 py-1 rounded-md bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2 py-1 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Year & Moon-Sighting Offset Control Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              {t.uiExtra.yearLabel}
            </label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums"
            >
              {YEAR_OPTIONS.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              {t.uiExtra.hijriOffsetLabel}
            </span>
            <div className="grid grid-cols-5 gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
              {[-2, -1, 0, 1, 2].map((off) => (
                <button
                  key={off}
                  type="button"
                  onClick={() => onUpdateHijriOffset(off)}
                  className={`h-8 px-2.5 rounded-md font-mono-tabular text-xs font-semibold transition-colors cursor-pointer ${
                    settings.hijriOffset === off
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {off > 0 ? `+${off}` : off}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            <span className="w-2 h-2 rounded-full bg-emerald-600" />
            {t.uiExtra.islamicCountLabel}: {islamicCount}
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
            <span className="w-2 h-2 rounded-full bg-rose-600" />
            {t.uiExtra.nonIslamicCountLabel}: {nonIslamicHolidayCount}
          </span>
        </div>
      </div>

      {importError && (
        <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-300">
          {importError}
        </div>
      )}

      {/* Filters & Exact-Date Table */}
      <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        {isDemoMode && <DemoWatermark centerName={demoCenterName} />}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search holiday, DD/MM/YYYY, Hijri..."
                className="h-9 pl-9 pr-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'islamic', label: 'Islamic' },
                  { id: 'non-islamic', label: 'Non-Islamic' },
                  { id: 'bengali', label: 'Bengali' },
                  { id: 'national', label: 'National' },
                  { id: 'holiday', label: 'Festival' },
                  { id: 'personal', label: 'Custom' },
                ] as { id: AdminCategoryFilter; label: string }[]
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    category === cat.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none whitespace-nowrap">
              <input
                type="checkbox"
                checked={selectedYearOnly}
                onChange={(e) => setSelectedYearOnly(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
              />
              <span>{selectedYear} Only</span>
            </label>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none whitespace-nowrap">
              <input
                type="checkbox"
                checked={holidaysOnly}
                onChange={(e) => setHolidaysOnly(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
              />
              <span>Public Holidays Only</span>
            </label>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
                <th className="py-3 px-4 whitespace-nowrap">Exact Date (DD/MM/YYYY)</th>
                <th className="py-3 px-4 whitespace-nowrap">Hijri Date</th>
                <th className="py-3 px-4">Holiday / Event Name</th>
                <th className="py-3 px-4 whitespace-nowrap">Category &amp; Rule</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500 dark:text-slate-400">
                    No holidays match your current filters.
                  </td>
                </tr>
              ) : (
                filtered.map(({ event: ev, resolved, fallbackDateLabel, fallbackHijriLabel }, idx) => {
                  const isIslamic = ev.category === 'islamic';
                  return (
                    <tr
                      key={`${ev.id}-${resolved?.iso ?? idx}`}
                      className={`transition-colors ${
                        isIslamic
                          ? 'bg-emerald-50/30 dark:bg-emerald-950/10 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/25'
                          : ev.isPublicHoliday
                            ? 'bg-rose-50/25 dark:bg-rose-950/10 hover:bg-rose-50/60 dark:hover:bg-rose-950/25'
                            : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div
                          className={`font-mono-tabular text-xs font-bold ${
                            isIslamic
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : ev.isPublicHoliday
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {resolved ? resolved.ddmmyyyy : fallbackDateLabel}
                        </div>
                        {resolved && (
                          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            {resolved.shortWithDay}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="text-xs font-semibold text-amber-800 dark:text-amber-300 tabular-nums">
                          {resolved
                            ? `${resolved.hijri.day} ${resolved.hijri.monthNameEn} ${resolved.hijri.year} AH`
                            : fallbackHijriLabel}
                        </div>
                        {resolved && (
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-arabic">
                            {resolved.hijri.monthNameAr}
                          </div>
                        )}
                      </td>
                      <td className={`py-3 px-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {lang === 'bn'
                            ? ev.titleBn
                            : lang === 'ar'
                              ? ev.titleAr || ev.titleEn
                              : ev.titleEn}
                        </div>
                        {lang === 'bn' && ev.titleEn && ev.titleEn !== ev.titleBn && (
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {ev.titleEn}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded font-semibold ${
                            isIslamic
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : ev.isPublicHoliday
                                ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {isIslamic ? 'Islamic Holiday' : ev.isPublicHoliday ? 'Non-Islamic Holiday' : ev.category}
                        </span>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                          {formatRuleSchedule(ev)}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEdit(ev)}
                            aria-label={`Edit ${ev.titleEn}`}
                            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(ev.id)}
                            aria-label={`Delete ${ev.titleEn}`}
                            className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:text-rose-400 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
