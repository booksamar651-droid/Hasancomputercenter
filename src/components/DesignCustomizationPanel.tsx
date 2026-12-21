import React, { useRef, useState } from 'react';
import {
  ImagePlus,
  Loader2,
  Minus,
  Palette,
  Plus,
  RotateCcw,
  Type,
  Upload,
} from 'lucide-react';
import {
  CalendarFontSizes,
  CalendarSettings,
  CalendarTemplateTheme,
  TemplateBorderStyle,
  TemplateFontStyle,
  TemplateHeaderStyle,
} from '../types/calendar';
import {
  DEFAULT_FONT_SIZES,
  DEFAULT_TEMPLATE_THEME,
  FONT_SIZE_LIMITS,
} from '../utils/storage';
import { analyzeTemplateImage } from '../utils/templateAnalyzer';
import { useLanguage } from '../i18n/LanguageContext';

interface DesignCustomizationPanelProps {
  settings: CalendarSettings;
  onUpdateSettings: (patch: Partial<CalendarSettings>) => void;
  compact?: boolean;
}

const FONT_ITEM_KEYS: Array<keyof CalendarFontSizes> = [
  'gregorian',
  'bengali',
  'hijri',
  'weekday',
  'holiday',
];

export const DesignCustomizationPanel: React.FC<DesignCustomizationPanelProps> = ({
  settings,
  onUpdateSettings,
  compact = false,
}) => {
  const { t, lang } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const fontSizes = settings.fontSizes ?? DEFAULT_FONT_SIZES;
  const tpl = settings.templateTheme ?? DEFAULT_TEMPLATE_THEME;

  const fontLabel = (key: keyof CalendarFontSizes): string => {
    switch (key) {
      case 'gregorian':
        return t.uiExtra.fontGregorian;
      case 'bengali':
        return t.uiExtra.fontBengali;
      case 'hijri':
        return t.uiExtra.fontHijri;
      case 'weekday':
        return t.uiExtra.fontWeekday;
      case 'holiday':
        return t.uiExtra.fontHoliday;
    }
  };

  const isDefaultFonts = FONT_ITEM_KEYS.every(
    (key) => fontSizes[key] === DEFAULT_FONT_SIZES[key]
  );

  const updateFontSize = (key: keyof CalendarFontSizes, value: number) => {
    const { min, max } = FONT_SIZE_LIMITS[key];
    const clamped = Math.max(min, Math.min(max, Math.round(value)));
    onUpdateSettings({
      fontSizes: {
        ...fontSizes,
        [key]: clamped,
      },
    });
  };

  const resetFontSizes = () => {
    onUpdateSettings({ fontSizes: { ...DEFAULT_FONT_SIZES } });
  };

  const updateTemplate = (patch: Partial<CalendarTemplateTheme>) => {
    onUpdateSettings({
      templateTheme: {
        ...tpl,
        ...patch,
      },
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError(null);
    setStatusNote(null);
    setAnalyzing(true);
    try {
      const result = await analyzeTemplateImage(file, lang);
      onUpdateSettings({
        templateTheme: result.theme,
      });
      setStatusNote(
        `${t.uiExtra.templateAnalyzedPrefix} ${lang === 'bn' ? result.summaryBn : result.summaryEn}`
      );
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : t.uiExtra.templateAnalyzeError
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleResetTemplate = () => {
    setUploadError(null);
    setStatusNote(null);
    onUpdateSettings({
      templateTheme: { ...DEFAULT_TEMPLATE_THEME },
    });
  };

  return (
    <div
      className={`pt-3 mt-1 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 ${
        compact ? 'gap-3' : 'lg:grid-cols-12 gap-4'
      }`}
    >
      {/* 1. Font Size Controls */}
      <div
        className={`${
          compact ? '' : 'lg:col-span-7'
        } rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="inline-flex items-center gap-1.5">
            <Type className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
            <span className="font-bold text-slate-800 dark:text-slate-100 text-xs">
              {t.uiExtra.fontSizeControlTitle}
            </span>
          </div>
          <button
            type="button"
            disabled={isDefaultFonts}
            onClick={resetFontSizes}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-45 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{t.uiExtra.resetFontsBtn}</span>
          </button>
        </div>

        <div
          className={`grid grid-cols-1 ${
            compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 md:grid-cols-3'
          } gap-2.5`}
        >
          {FONT_ITEM_KEYS.map((key) => {
            const { min, max } = FONT_SIZE_LIMITS[key];
            const val = fontSizes[key];
            const label = fontLabel(key);
            return (
              <div
                key={key}
                className="rounded-lg border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-950/60 px-2.5 py-2"
              >
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-slate-800 dark:text-slate-100 truncate leading-tight">
                      {label}
                    </div>
                  </div>
                  <span className="text-[11px] font-mono-tabular font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
                    {val}px
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={`Decrease ${label}`}
                    disabled={val <= min}
                    onClick={() => updateFontSize(key, val - 1)}
                    className="w-6 h-6 rounded border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 shrink-0 cursor-pointer"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <input
                    type="range"
                    aria-label={label}
                    min={min}
                    max={max}
                    step={1}
                    value={val}
                    onChange={(e) => updateFontSize(key, Number(e.target.value))}
                    className="w-full h-1.5 accent-emerald-700 cursor-pointer"
                  />
                  <button
                    type="button"
                    aria-label={`Increase ${label}`}
                    disabled={val >= max}
                    onClick={() => updateFontSize(key, val + 1)}
                    className="w-6 h-6 rounded border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Custom Template Upload & Smart Matching Design */}
      <div
        className={`${
          compact ? '' : 'lg:col-span-5'
        } rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3 flex flex-col gap-2.5`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
            <span className="font-bold text-slate-800 dark:text-slate-100 text-xs">
              {t.uiExtra.templateMatchTitle}
            </span>
          </div>
          {tpl.active && (
            <button
              type="button"
              onClick={handleResetTemplate}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950/70 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{t.uiExtra.resetDefaultBtn}</span>
            </button>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={analyzing}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer shrink-0"
          >
            {analyzing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            <span>{analyzing ? t.uiExtra.analyzingBtn : t.uiExtra.uploadTemplateBtn}</span>
          </button>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {t.uiExtra.templateUploadHint}
          </span>
        </div>

        {uploadError && (
          <div className="px-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-[11px] font-medium text-rose-700 dark:text-rose-300">
            {uploadError}
          </div>
        )}

        {statusNote && (
          <div className="px-2.5 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-[11px] font-medium text-emerald-800 dark:text-emerald-300">
            {statusNote}
          </div>
        )}

        {tpl.active ? (
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 p-2.5 space-y-2.5">
            <div className="flex items-start gap-2.5">
              {tpl.imageDataUrl ? (
                <img
                  src={tpl.imageDataUrl}
                  alt={tpl.name || 'Uploaded template'}
                  className="w-16 h-14 object-cover rounded-md border border-slate-200 dark:border-slate-700 shrink-0"
                />
              ) : (
                <div className="w-16 h-14 rounded-md border border-slate-200 dark:border-slate-700 flex items-center justify-center bg-slate-100 dark:bg-slate-800 shrink-0">
                  <ImagePlus className="w-5 h-5 text-slate-400" />
                </div>
              )}

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-slate-800 dark:text-slate-100 truncate">
                    {tpl.name || 'Custom Template'}
                  </span>
                  {tpl.suggestedAlignment && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSettings({
                          languageDirection: 'manual',
                          sideAlignment: tpl.suggestedAlignment,
                        })
                      }
                      className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-emerald-100 dark:hover:bg-emerald-950/60 cursor-pointer whitespace-nowrap"
                    >
                      {t.uiExtra.alignPrefix}{' '}
                      {tpl.suggestedAlignment === 'right' ? t.calendar.right : t.calendar.left}
                    </button>
                  )}
                </div>

                {/* Editable Color Pickers for Matched Theme */}
                <div className="flex flex-wrap items-center gap-2 text-[10px]">
                  {(
                    [
                      { key: 'headerBg', label: t.uiExtra.colorHeader },
                      { key: 'headerAccent', label: t.uiExtra.colorAccent },
                      { key: 'gridBorder', label: t.uiExtra.colorBorder },
                      { key: 'gridBg', label: t.uiExtra.colorBg },
                    ] as Array<{ key: 'headerBg' | 'headerAccent' | 'gridBorder' | 'gridBg'; label: string }>
                  ).map((c) => (
                    <label
                      key={c.key}
                      className="inline-flex items-center gap-1 cursor-pointer text-slate-600 dark:text-slate-400"
                    >
                      <input
                        type="color"
                        aria-label={`${c.label} color`}
                        value={tpl[c.key]}
                        onChange={(e) => {
                          const hex = e.target.value.toUpperCase();
                          if (c.key === 'headerBg') {
                            const n = parseInt(hex.slice(1), 16);
                            const r = (n >> 16) & 255;
                            const g = (n >> 8) & 255;
                            const b = n & 255;
                            const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
                            updateTemplate({
                              headerBg: hex,
                              headerText: lum < 0.58 ? '#FFFFFF' : '#0F172A',
                            });
                          } else {
                            updateTemplate({ [c.key]: hex });
                          }
                        }}
                        className="w-4 h-4 rounded border border-slate-300 dark:border-slate-600 cursor-pointer p-0 bg-transparent"
                      />
                      <span>{c.label}</span>
                    </label>
                  ))}
                </div>

                {tpl.palette && tpl.palette.length > 0 && (
                  <div className="flex items-center gap-1 pt-0.5">
                    {tpl.palette.map((hex, i) => (
                      <button
                        key={`${hex}-${i}`}
                        type="button"
                        title={`Use ${hex} as Header color`}
                        onClick={() => {
                          const n = parseInt(hex.slice(1), 16);
                          const r = (n >> 16) & 255;
                          const g = (n >> 8) & 255;
                          const b = n & 255;
                          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
                          updateTemplate({
                            headerBg: hex,
                            headerText: lum < 0.58 ? '#FFFFFF' : '#0F172A',
                          });
                        }}
                        style={{ backgroundColor: hex }}
                        className="w-4 h-4 rounded-xs border border-slate-300 dark:border-slate-600 cursor-pointer hover:scale-110 transition-transform"
                      />
                    ))}
                    <span className="text-[9.5px] text-slate-400 ms-1">{t.uiExtra.paletteLabel}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Style Controls + Opacity Slider */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
              <div>
                <div className="flex items-center justify-between text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  <span>{t.uiExtra.bgOpacityLabel}</span>
                  <span className="font-mono-tabular text-emerald-700 dark:text-emerald-400">
                    {Math.round(tpl.bgOpacity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  aria-label={t.uiExtra.bgOpacityLabel}
                  min={0}
                  max={0.45}
                  step={0.01}
                  value={tpl.bgOpacity}
                  onChange={(e) => updateTemplate({ bgOpacity: Number(e.target.value) })}
                  className="w-full h-1.5 accent-emerald-700 cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-3 gap-1">
                <select
                  aria-label="Template header style"
                  value={tpl.headerStyle}
                  onChange={(e) =>
                    updateTemplate({ headerStyle: e.target.value as TemplateHeaderStyle })
                  }
                  className="h-7 px-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[10px] text-slate-700 dark:text-slate-200"
                >
                  <option value="solid">{t.uiExtra.headerStyleSolid}</option>
                  <option value="tinted">{t.uiExtra.headerStyleTinted}</option>
                  <option value="minimal">{t.uiExtra.headerStyleMinimal}</option>
                </select>
                <select
                  aria-label="Template border style"
                  value={tpl.borderStyle}
                  onChange={(e) =>
                    updateTemplate({ borderStyle: e.target.value as TemplateBorderStyle })
                  }
                  className="h-7 px-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[10px] text-slate-700 dark:text-slate-200"
                >
                  <option value="sharp">{t.uiExtra.borderStyleSharp}</option>
                  <option value="rounded">{t.uiExtra.borderStyleRounded}</option>
                  <option value="card">{t.uiExtra.borderStyleCard}</option>
                </select>
                <select
                  aria-label="Template font style"
                  value={tpl.fontStyle}
                  onChange={(e) =>
                    updateTemplate({ fontStyle: e.target.value as TemplateFontStyle })
                  }
                  className="h-7 px-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[10px] text-slate-700 dark:text-slate-200"
                >
                  <option value="sans">{t.uiExtra.fontStyleSans}</option>
                  <option value="serif">{t.uiExtra.fontStyleSerif}</option>
                  <option value="display">{t.uiExtra.fontStyleDisplay}</option>
                </select>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            {t.uiExtra.templateEmptyHint}
          </p>
        )}
      </div>
    </div>
  );
};
