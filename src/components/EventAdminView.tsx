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
import { CalendarEvent, EventCategory } from '../types/calendar';
import {
  BENGALI_MONTHS,
  GREGORIAN_MONTHS,
  HIJRI_MONTHS,
} from '../utils/calendarEngine';
import { isValidCalendarEvent } from '../utils/storage';

interface EventAdminViewProps {
  events: CalendarEvent[];
  onCreateNew: () => void;
  onEdit: (event: CalendarEvent) => void;
  onDelete: (id: string) => void;
  onResetDefaults: () => void;
  onImportEvents: (imported: CalendarEvent[]) => void;
}

function formatRuleSchedule(ev: CalendarEvent): string {
  if (ev.recurrence === 'fixed-gregorian') {
    return ev.gregorianDate || '—';
  }
  const m = ev.month ?? 1;
  const d = ev.day ?? 1;
  if (ev.recurrence === 'annual-bengali') {
    return `${d} ${BENGALI_MONTHS[m - 1]?.en ?? m} (BS)`;
  }
  if (ev.recurrence === 'annual-hijri') {
    return `${d} ${HIJRI_MONTHS[m - 1]?.en ?? m} (AH)`;
  }
  return `${d} ${GREGORIAN_MONTHS[m - 1]?.en ?? m} (Annual)`;
}

function formatRecurrenceLabel(rec: CalendarEvent['recurrence']): string {
  switch (rec) {
    case 'fixed-gregorian':
      return 'One-Time';
    case 'annual-gregorian':
      return 'Annual Gregorian';
    case 'annual-bengali':
      return 'Annual Bengali';
    case 'annual-hijri':
      return 'Annual Hijri';
  }
}

export const EventAdminView: React.FC<EventAdminViewProps> = ({
  events,
  onCreateNew,
  onEdit,
  onDelete,
  onResetDefaults,
  onImportEvents,
}) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | EventCategory>('all');
  const [holidaysOnly, setHolidaysOnly] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((ev) => {
      if (category !== 'all' && ev.category !== category) return false;
      if (holidaysOnly && !ev.isPublicHoliday) return false;
      if (!q) return true;
      return (
        ev.titleEn.toLowerCase().includes(q) ||
        ev.titleBn.toLowerCase().includes(q) ||
        (ev.description || '').toLowerCase().includes(q) ||
        formatRuleSchedule(ev).toLowerCase().includes(q)
      );
    });
  }, [events, search, category, holidaysOnly]);

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(events, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `panjika-hijri-events-${new Date().toISOString().slice(0, 10)}.json`;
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
            Event &amp; Holiday Management
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Manage Hijri, Bengali, National, and custom events. Changes save immediately to local browser storage and update all calendar views and exports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add Event</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Backup JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Upload className="w-4 h-4" />
            <span>Import JSON</span>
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
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Defaults</span>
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
                className="px-2.5 py-1 rounded-md bg-rose-600 hover:bg-rose-700 text-white font-semibold"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2 py-1 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {importError && (
        <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-300">
          {importError}
        </div>
      )}

      {/* Filters & Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, date, or note..."
                className="h-9 pl-9 pr-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto">
              {(['all', 'islamic', 'bengali', 'national', 'holiday', 'personal'] as const).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap shrink-0 ${
                      category === cat
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none whitespace-nowrap">
            <input
              type="checkbox"
              checked={holidaysOnly}
              onChange={(e) => setHolidaysOnly(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
            />
            <span>Public Holidays Only ({events.filter((e) => e.isPublicHoliday).length})</span>
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
                <th className="py-3 px-4">Event Title</th>
                <th className="py-3 px-4">Schedule Date</th>
                <th className="py-3 px-4">Recurrence</th>
                <th className="py-3 px-4">Category &amp; Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500 dark:text-slate-400">
                    No events match your current filters.
                  </td>
                </tr>
              ) : (
                filtered.map((ev) => (
                  <tr
                    key={ev.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 font-bengali">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {ev.titleEn}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {ev.titleBn}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono-tabular text-xs font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      {formatRuleSchedule(ev)}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {formatRecurrenceLabel(ev.recurrence)}
                    </td>
                    <td className="py-3 px-4 text-xs whitespace-nowrap">
                      <span className="capitalize font-medium text-slate-700 dark:text-slate-300">
                        {ev.category}
                      </span>
                      {ev.isPublicHoliday && (
                        <>
                          <span className="mx-1.5 text-slate-300 dark:text-slate-700">·</span>
                          <span className="font-semibold text-rose-600 dark:text-rose-400">
                            Public Holiday
                          </span>
                        </>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEdit(ev)}
                          aria-label={`Edit ${ev.titleEn}`}
                          className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(ev.id)}
                          aria-label={`Delete ${ev.titleEn}`}
                          className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:text-rose-400 dark:hover:bg-rose-950/40 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
