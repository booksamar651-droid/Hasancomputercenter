import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { CalendarSettings, EnrichedDay } from '../types/calendar';
import {
  GREGORIAN_MONTHS,
  getOrderedWeekdays,
  resolveEffectiveSideAlignment,
  toArabicDigits,
  toBengaliDigits,
} from '../utils/calendarEngine';
import { useLanguage } from '../i18n/LanguageContext';

export type CopyDateScript = 'bengali' | 'english' | 'arabic';

interface MonthCopyBarProps {
  grid: EnrichedDay[];
  settings: CalendarSettings;
  compact?: boolean;
  onDemoBlocked?: (actionLabel: string) => void;
}

export function buildMonthCopyText(
  grid: EnrichedDay[],
  settings: CalendarSettings,
  script: CopyDateScript
): string {
  const currentDays = grid.filter((d) => d.isCurrentMonth);
  if (currentDays.length === 0) return '';

  const first = currentDays[0];
  const last = currentDays[currentDays.length - 1];
  const weekdays = getOrderedWeekdays(settings.weekStartsOn);

  let titleLine = '';
  let weekdayLabels: string[] = [];

  if (script === 'bengali') {
    const startBn = first.bengali;
    const endBn = last.bengali;
    const span =
      startBn.month === endBn.month && startBn.year === endBn.year
        ? `${startBn.monthNameBn} ${toBengaliDigits(startBn.year)}`
        : startBn.year === endBn.year
          ? `${startBn.monthNameBn} - ${endBn.monthNameBn} ${toBengaliDigits(startBn.year)}`
          : `${startBn.monthNameBn} ${toBengaliDigits(startBn.year)} - ${endBn.monthNameBn} ${toBengaliDigits(endBn.year)}`;
    titleLine = `বাংলা তারিখ — ${span}`;
    weekdayLabels = weekdays.map((w) => w.shortBn);
  } else if (script === 'english') {
    const startG = first.gregorian;
    const endG = last.gregorian;
    const startM = GREGORIAN_MONTHS[startG.month - 1].en;
    const endM = GREGORIAN_MONTHS[endG.month - 1].en;
    const span =
      startG.month === endG.month && startG.year === endG.year
        ? `${startM} ${startG.year}`
        : startG.year === endG.year
          ? `${startM} - ${endM} ${startG.year}`
          : `${startM} ${startG.year} - ${endM} ${endG.year}`;
    titleLine = `English Date — ${span}`;
    weekdayLabels = weekdays.map((w) => w.shortEn);
  } else {
    const startH = first.hijri;
    const endH = last.hijri;
    const span =
      startH.month === endH.month && startH.year === endH.year
        ? `${startH.monthNameAr} ${toArabicDigits(startH.year)} هـ`
        : startH.year === endH.year
          ? `${startH.monthNameAr} - ${endH.monthNameAr} ${toArabicDigits(startH.year)} هـ`
          : `${startH.monthNameAr} ${toArabicDigits(startH.year)} - ${endH.monthNameAr} ${toArabicDigits(endH.year)} هـ`;
    titleLine = `التاريخ الهجري — ${span}`;
    weekdayLabels = weekdays.map((w) => w.shortAr);
  }

  const activeWeeks: EnrichedDay[][] = [];
  const weekCount = Math.ceil(grid.length / 7);
  for (let r = 0; r < weekCount; r++) {
    const slice = grid.slice(r * 7, r * 7 + 7);
    if (slice.some((d) => d.isCurrentMonth)) {
      activeWeeks.push(slice);
    }
  }

  const formatCell = (d?: EnrichedDay): string => {
    if (!d || !d.isCurrentMonth) return '';
    if (script === 'bengali') return toBengaliDigits(d.bengali.day);
    if (script === 'english') return String(d.gregorian.day);
    return toArabicDigits(d.hijri.day);
  };

  const rows: string[] = [titleLine];

  if (settings.weekdayPosition === 'side') {
    const isRight = resolveEffectiveSideAlignment(settings) === 'right';
    for (let wdRowIdx = 0; wdRowIdx < 7; wdRowIdx++) {
      const wdLabel = weekdayLabels[wdRowIdx];
      const weekCells = activeWeeks.map((week) => formatCell(week[wdRowIdx]));
      rows.push((isRight ? [...weekCells, wdLabel] : [wdLabel, ...weekCells]).join('\t'));
    }
  } else {
    rows.push(weekdayLabels.join('\t'));
    for (const week of activeWeeks) {
      rows.push(week.map((d) => formatCell(d)).join('\t'));
    }
  }

  return rows.join('\n');
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below for iframe clipboard restrictions
    }
  }

  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '0';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

const BUTTONS: {
  id: CopyDateScript;
  label: string;
  compactLabel: string;
  copiedLabel: string;
  accentClass: string;
  copiedClass: string;
}[] = [
  {
    id: 'bengali',
    label: 'বাংলা তারিখ কপি করুন',
    compactLabel: 'বাংলা তারিখ কপি',
    copiedLabel: 'বাংলা কপি হয়েছে',
    accentClass:
      'border-emerald-200 dark:border-emerald-800/80 text-emerald-800 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30 hover:bg-emerald-100 dark:hover:bg-emerald-950/60',
    copiedClass:
      'border-emerald-600 bg-emerald-700 text-white dark:border-emerald-500 dark:bg-emerald-600',
  },
  {
    id: 'english',
    label: 'English Date কপি করুন',
    compactLabel: 'English Date কপি',
    copiedLabel: 'English কপি হয়েছে',
    accentClass:
      'border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800',
    copiedClass:
      'border-slate-800 bg-slate-900 text-white dark:border-slate-200 dark:bg-slate-100 dark:text-slate-900',
  },
  {
    id: 'arabic',
    label: 'আরবি তারিখ কপি করুন',
    compactLabel: 'আরবি তারিখ কপি',
    copiedLabel: 'আরবি কপি হয়েছে',
    accentClass:
      'border-amber-200 dark:border-amber-800/80 text-amber-800 dark:text-amber-300 bg-amber-50/70 dark:bg-amber-950/30 hover:bg-amber-100 dark:hover:bg-amber-950/60',
    copiedClass:
      'border-amber-600 bg-amber-700 text-white dark:border-amber-500 dark:bg-amber-600',
  },
];

export const MonthCopyBar: React.FC<MonthCopyBarProps> = ({
  grid,
  settings,
  compact = false,
  onDemoBlocked,
}) => {
  const { t } = useLanguage();
  const [copiedId, setCopiedId] = useState<CopyDateScript | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async (script: CopyDateScript) => {
    if (onDemoBlocked) {
      onDemoBlocked('Copy Date');
      return;
    }
    const text = buildMonthCopyText(grid, settings, script);
    if (!text) return;
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedId(script);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setCopiedId(null);
      }, 2000);
    }
  };

  return (
    <div
      className={
        compact
          ? 'mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-1.5'
          : 'px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 flex flex-wrap items-center gap-2'
      }
    >
      {BUTTONS.map((btn) => {
        const isCopied = copiedId === btn.id;
        const label =
          btn.id === 'bengali'
            ? t.calendar.copyBn
            : btn.id === 'english'
              ? t.calendar.copyEn
              : t.calendar.copyAr;
        const copiedLabel =
          btn.id === 'bengali'
            ? t.calendar.copiedBn
            : btn.id === 'english'
              ? t.calendar.copiedEn
              : t.calendar.copiedAr;
        return (
          <button
            key={btn.id}
            type="button"
            onClick={() => handleCopy(btn.id)}
            title={label}
            className={`inline-flex items-center justify-center gap-1.5 font-semibold rounded-lg border transition-colors cursor-pointer ${
              compact
                ? 'flex-1 min-w-[110px] px-2 py-1.5 text-[11px] leading-tight whitespace-nowrap'
                : 'px-3 py-2 text-xs sm:text-sm whitespace-nowrap'
            } ${isCopied ? btn.copiedClass : btn.accentClass}`}
          >
            {isCopied ? (
              <Check className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
            ) : (
              <Copy className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
            )}
            <span>{isCopied ? copiedLabel : label}</span>
          </button>
        );
      })}
    </div>
  );
};
