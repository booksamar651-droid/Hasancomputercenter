import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  CalendarEvent,
  EventCategory,
  EventRecurrence,
} from '../types/calendar';
import {
  BENGALI_MONTHS,
  GREGORIAN_MONTHS,
  HIJRI_MONTHS,
  getTodaySimpleDate,
  toIsoDate,
} from '../utils/calendarEngine';
import { useLanguage } from '../i18n/LanguageContext';

interface EventFormModalProps {
  isOpen: boolean;
  initialEvent: CalendarEvent | null;
  prefillIsoDate?: string;
  onClose: () => void;
  onSave: (event: CalendarEvent) => void;
}

export const EventFormModal: React.FC<EventFormModalProps> = ({
  isOpen,
  initialEvent,
  prefillIsoDate,
  onClose,
  onSave,
}) => {
  const { t, lang } = useLanguage();
  const [titleEn, setTitleEn] = useState('');
  const [titleBn, setTitleBn] = useState('');
  const [titleAr, setTitleAr] = useState('');
  const [category, setCategory] = useState<EventCategory>('personal');
  const [recurrence, setRecurrence] = useState<EventRecurrence>('fixed-gregorian');
  const [gregorianDate, setGregorianDate] = useState(toIsoDate(getTodaySimpleDate()));
  const [month, setMonth] = useState(1);
  const [day, setDay] = useState(1);
  const [isPublicHoliday, setIsPublicHoliday] = useState(false);
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (initialEvent) {
      setTitleEn(initialEvent.titleEn);
      setTitleBn(initialEvent.titleBn);
      setTitleAr(initialEvent.titleAr || '');
      setCategory(initialEvent.category);
      setRecurrence(initialEvent.recurrence);
      setGregorianDate(initialEvent.gregorianDate || prefillIsoDate || toIsoDate(getTodaySimpleDate()));
      setMonth(initialEvent.month ?? 1);
      setDay(initialEvent.day ?? 1);
      setIsPublicHoliday(initialEvent.isPublicHoliday);
      setDescription(initialEvent.description || '');
    } else {
      setTitleEn('');
      setTitleBn('');
      setTitleAr('');
      setCategory('personal');
      setRecurrence('fixed-gregorian');
      setGregorianDate(prefillIsoDate || toIsoDate(getTodaySimpleDate()));
      setMonth(1);
      setDay(1);
      setIsPublicHoliday(false);
      setDescription('');
    }
  }, [isOpen, initialEvent, prefillIsoDate]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEn = titleEn.trim();
    const cleanBn = titleBn.trim() || cleanEn;
    const cleanAr = titleAr.trim() || undefined;

    if (!cleanEn) {
      setError('Please enter an event title in English.');
      return;
    }

    if (recurrence === 'fixed-gregorian' && !/^\d{4}-\d{2}-\d{2}$/.test(gregorianDate)) {
      setError('Please select a valid Gregorian date.');
      return;
    }

    const saved: CalendarEvent = {
      id: initialEvent?.id || `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      titleEn: cleanEn,
      titleBn: cleanBn,
      titleAr: cleanAr,
      category,
      recurrence,
      gregorianDate: recurrence === 'fixed-gregorian' ? gregorianDate : undefined,
      month: recurrence !== 'fixed-gregorian' ? month : undefined,
      day: recurrence !== 'fixed-gregorian' ? day : undefined,
      isPublicHoliday,
      specialRule: initialEvent?.specialRule,
      description: description.trim() || undefined,
      isSystemDefault: initialEvent?.isSystemDefault ?? false,
      updatedAt: new Date().toISOString(),
    };

    onSave(saved);
    onClose();
  };

  const monthOptions =
    recurrence === 'annual-bengali'
      ? BENGALI_MONTHS.map((m, idx) => ({
          value: idx + 1,
          label: lang === 'bn' ? `${m.bn} (${m.en})` : m.en,
        }))
      : recurrence === 'annual-hijri'
        ? HIJRI_MONTHS.map((m, idx) => ({
            value: idx + 1,
            label: lang === 'bn' ? `${m.bn} (${m.en})` : lang === 'ar' ? `${m.ar} (${m.en})` : m.en,
          }))
        : GREGORIAN_MONTHS.map((m, idx) => ({
            value: idx + 1,
            label: lang === 'bn' ? `${m.bn} (${m.en})` : m.en,
          }));

  const maxDayForRecurrence = recurrence === 'annual-hijri' ? 30 : 31;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-modal-title"
    >
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 id="event-modal-title" className="text-base font-bold text-slate-900 dark:text-slate-100">
            {initialEvent ? 'Edit Calendar Event' : 'Add Calendar Event'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[82vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-medium text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Title (English) *
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                placeholder="e.g., Community Iftar"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t.uiExtra.titleSecondaryLabel}
              </label>
              <input
                type="text"
                maxLength={120}
                value={titleBn}
                onChange={(e) => setTitleBn(e.target.value)}
                placeholder={t.uiExtra.titleSecondaryPh}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Title (العربية — Optional)
            </label>
            <input
              type="text"
              dir="rtl"
              maxLength={120}
              value={titleAr}
              onChange={(e) => setTitleAr(e.target.value)}
              placeholder="مثال: إفطار جماعي"
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 font-arabic focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EventCategory)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="islamic">Islamic (Hijri)</option>
                <option value="bengali">Bengali Cultural</option>
                <option value="national">National Day</option>
                <option value="holiday">Public Holiday</option>
                <option value="personal">Custom / Organization</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Calendar Rule
              </label>
              <select
                value={recurrence}
                onChange={(e) => setRecurrence(e.target.value as EventRecurrence)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="fixed-gregorian">One-Time Date (Gregorian)</option>
                <option value="annual-gregorian">Annual Recurring (Gregorian)</option>
                <option value="annual-bengali">Annual Recurring (Bengali BS)</option>
                <option value="annual-hijri">Annual Recurring (Hijri AH)</option>
              </select>
            </div>
          </div>

          {recurrence === 'fixed-gregorian' ? (
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Gregorian Date
              </label>
              <input
                type="date"
                required
                value={gregorianDate}
                onChange={(e) => setGregorianDate(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono-tabular text-slate-900 dark:text-slate-100"
              />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Month
                </label>
                <select
                  value={month}
                  onChange={(e) => setMonth(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 font-bengali"
                >
                  {monthOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Day
                </label>
                <select
                  value={Math.min(day, maxDayForRecurrence)}
                  onChange={(e) => setDay(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm tabular-nums text-slate-900 dark:text-slate-100"
                >
                  {Array.from({ length: maxDayForRecurrence }, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Description / Notes
            </label>
            <textarea
              rows={2}
              maxLength={300}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional observance notes or schedule details"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer select-none pt-1">
            <input
              type="checkbox"
              checked={isPublicHoliday}
              onChange={(e) => setIsPublicHoliday(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
            />
            <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
              {t.uiExtra.publicHolidayToggleDesc}
            </span>
          </label>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white transition-colors"
            >
              {initialEvent ? 'Save Changes' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
