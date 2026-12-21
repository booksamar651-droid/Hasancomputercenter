import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Edit3,
  ImagePlus,
  Layers,
  Lock,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  AdSlideItem,
  BannerKey,
  BannerLinkTarget,
  BannersConfig,
  PageBannerConfig,
  SiteData,
} from '../types/site';
import { DEFAULT_BANNERS_CONFIG, STUDIO_IMAGES } from '../data/defaultSiteData';
import { getBannersConfig, isSafeHttpUrl } from '../utils/siteStorage';
import { compressBannerImageToDataUrl, isValidImageSrc } from '../utils/imageUpload';
import { useLanguage } from '../i18n/LanguageContext';

interface OwnerBannersTabProps {
  siteData: SiteData;
  isOwner: boolean;
  onUpdateSiteData: (next: SiteData) => boolean;
  onToast: (msg: string) => void;
}

const BANNER_PRESETS = [
  { label: 'Studio Hero', url: STUDIO_IMAGES.hero },
  { label: 'Calendar Pack', url: STUDIO_IMAGES.calendarPack },
  { label: 'Islamic Poster', url: STUDIO_IMAGES.islamicPoster },
  { label: 'Flex Banner', url: STUDIO_IMAGES.flexBanner },
  { label: 'Computer Lab', url: STUDIO_IMAGES.computerLab },
  { label: 'Madrasa Books', url: STUDIO_IMAGES.bookMadrasa },
];

const BANNER_ORDER: BannerKey[] = [
  'homeHero',
  'designs',
  'website',
  'courses',
  'calendar',
  'accessGate',
];

const INTERVAL_OPTIONS: (3 | 5 | 8)[] = [3, 5, 8];

export const OwnerBannersTab: React.FC<OwnerBannersTabProps> = ({
  siteData,
  isOwner,
  onUpdateSiteData,
  onToast,
}) => {
  const { t } = useLanguage();
  const bt = t.banners;
  const ox = t.ownerExtra;
  const banners = useMemo(() => getBannersConfig(siteData), [siteData]);

  // Add New Slide Form
  const [newTitle, setNewTitle] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newBtnText, setNewBtnText] = useState('View Offer');
  const [newLinkTarget, setNewLinkTarget] = useState<BannerLinkTarget>('designs');
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [newImageUrl, setNewImageUrl] = useState<string>(STUDIO_IMAGES.calendarPack);
  const [newOverlay, setNewOverlay] = useState<number>(55);
  const newSlideFileRef = useRef<HTMLInputElement>(null);

  // Edit Slide Inline State
  const [editingSlideId, setEditingSlideId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<AdSlideItem | null>(null);
  const editSlideFileRef = useRef<HTMLInputElement>(null);

  // Page Banners local draft state (so typing is smooth and Save button commits cleanly)
  const [pageDrafts, setPageDrafts] = useState<Record<BannerKey, PageBannerConfig>>(
    () => ({ ...banners.pageBanners })
  );
  React.useEffect(() => {
    setPageDrafts({ ...banners.pageBanners });
  }, [banners.pageBanners]);

  const commitBanners = (nextBanners: BannersConfig, successMsg?: string): boolean => {
    if (!isOwner) {
      onToast(ox.toastOwnerOnlyBlocked);
      return false;
    }
    const ok = onUpdateSiteData({
      ...siteData,
      banners: nextBanners,
    });
    if (!ok) {
      onToast(ox.toastStorageFull);
      return false;
    }
    if (successMsg) onToast(successMsg);
    return true;
  };

  const linkTargetLabel = (target: BannerLinkTarget): string => {
    switch (target) {
      case 'designs':
        return bt.linkDesigns;
      case 'website':
        return bt.linkWebsite;
      case 'courses':
        return bt.linkCourses;
      case 'calendar':
        return bt.linkCalendar;
      case 'whatsapp':
        return bt.linkWhatsapp;
      case 'external':
        return bt.linkExternal;
      default:
        return bt.linkNone;
    }
  };

  const pageBannerLabel = (key: BannerKey): string => {
    switch (key) {
      case 'homeHero':
        return bt.bannerHomeHero;
      case 'designs':
        return bt.bannerDesigns;
      case 'website':
        return bt.bannerWebsite;
      case 'courses':
        return bt.bannerCourses;
      case 'calendar':
        return bt.bannerCalendar;
      case 'accessGate':
        return bt.bannerAccessGate;
    }
  };

  const handleUploadImage = async (
    file: File | undefined,
    onSuccess: (dataUrl: string) => void
  ) => {
    if (!file) return;
    if (!isOwner) {
      onToast(ox.toastOwnerOnlyBlocked);
      return;
    }
    try {
      const dataUrl = await compressBannerImageToDataUrl(file, 1400);
      onSuccess(dataUrl);
    } catch {
      onToast(bt.toastImageError);
    }
  };

  // --- Ad Slider Actions ---
  const handleAddSlide = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwner) {
      onToast(ox.toastOwnerOnlyBlocked);
      return;
    }
    if (!newTitle.trim()) {
      onToast(bt.toastTitleRequired);
      return;
    }
    if (!isValidImageSrc(newImageUrl)) {
      onToast(bt.toastImageError);
      return;
    }
    if (newLinkTarget === 'external' && !isSafeHttpUrl(newLinkUrl)) {
      onToast(bt.toastExternalUrlInvalid);
      return;
    }

    const slide: AdSlideItem = {
      id: `ad-${Date.now()}`,
      enabled: true,
      imageUrl: newImageUrl.trim(),
      title: newTitle.trim(),
      subtitle: newSubtitle.trim(),
      buttonText: newBtnText.trim(),
      linkTarget: newLinkTarget,
      linkUrl: newLinkTarget === 'external' ? newLinkUrl.trim() : undefined,
      overlayOpacity: Math.max(0, Math.min(85, Number(newOverlay) || 0)),
    };

    const ok = commitBanners(
      {
        ...banners,
        adSlides: [slide, ...banners.adSlides],
      },
      bt.toastSlideAdded
    );
    if (ok) {
      setNewTitle('');
      setNewSubtitle('');
      setNewBtnText('View Offer');
      setNewLinkTarget('designs');
      setNewLinkUrl('');
      setNewImageUrl(STUDIO_IMAGES.calendarPack);
      setNewOverlay(55);
    }
  };

  const handleToggleSlide = (id: string) => {
    const nextSlides = banners.adSlides.map((s) =>
      s.id === id ? { ...s, enabled: !s.enabled } : s
    );
    commitBanners({ ...banners, adSlides: nextSlides });
  };

  const handleDeleteSlide = (id: string) => {
    const nextSlides = banners.adSlides.filter((s) => s.id !== id);
    if (editingSlideId === id) {
      setEditingSlideId(null);
      setEditDraft(null);
    }
    commitBanners({ ...banners, adSlides: nextSlides }, bt.toastSlideDeleted);
  };

  const handleMoveSlide = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= banners.adSlides.length) return;
    const copy = [...banners.adSlides];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    commitBanners({ ...banners, adSlides: copy });
  };

  const startEditSlide = (slide: AdSlideItem) => {
    if (!isOwner) {
      onToast(ox.toastOwnerOnlyBlocked);
      return;
    }
    setEditingSlideId(slide.id);
    setEditDraft({ ...slide });
  };

  const saveEditSlide = () => {
    if (!editDraft || !editingSlideId) return;
    if (!editDraft.title.trim()) {
      onToast(bt.toastTitleRequired);
      return;
    }
    if (!isValidImageSrc(editDraft.imageUrl)) {
      onToast(bt.toastImageError);
      return;
    }
    if (editDraft.linkTarget === 'external' && !isSafeHttpUrl(editDraft.linkUrl || '')) {
      onToast(bt.toastExternalUrlInvalid);
      return;
    }
    const nextSlides = banners.adSlides.map((s) =>
      s.id === editingSlideId
        ? {
            ...editDraft,
            title: editDraft.title.trim(),
            subtitle: editDraft.subtitle.trim(),
            buttonText: editDraft.buttonText.trim(),
            linkUrl:
              editDraft.linkTarget === 'external'
                ? (editDraft.linkUrl || '').trim()
                : undefined,
            overlayOpacity: Math.max(
              0,
              Math.min(85, Number(editDraft.overlayOpacity) || 0)
            ),
          }
        : s
    );
    const ok = commitBanners({ ...banners, adSlides: nextSlides }, bt.toastSlideUpdated);
    if (ok) {
      setEditingSlideId(null);
      setEditDraft(null);
    }
  };

  const handleResetSlides = () => {
    commitBanners(
      {
        ...banners,
        adSliderEnabled: DEFAULT_BANNERS_CONFIG.adSliderEnabled,
        adSliderIntervalSec: DEFAULT_BANNERS_CONFIG.adSliderIntervalSec,
        adSlides: DEFAULT_BANNERS_CONFIG.adSlides.map((s) => ({ ...s })),
      },
      bt.toastSlidesReset
    );
  };

  // --- Page Banner Actions ---
  const patchPageDraft = (key: BannerKey, patch: Partial<PageBannerConfig>) => {
    setPageDrafts((prev) => ({
      ...prev,
      [key]: { ...prev[key], ...patch },
    }));
  };

  const handleTogglePageBanner = (key: BannerKey) => {
    const nextEnabled = !banners.pageBanners[key].enabled;
    const nextConfig: PageBannerConfig = {
      ...banners.pageBanners[key],
      enabled: nextEnabled,
    };
    patchPageDraft(key, { enabled: nextEnabled });
    commitBanners({
      ...banners,
      pageBanners: {
        ...banners.pageBanners,
        [key]: nextConfig,
      },
    });
  };

  const handleSavePageBanner = (key: BannerKey) => {
    const draft = pageDrafts[key];
    if (!isValidImageSrc(draft.imageUrl)) {
      onToast(bt.toastImageError);
      return;
    }
    const saved: PageBannerConfig = {
      ...draft,
      imageUrl: draft.imageUrl.trim(),
      overlayOpacity: Math.max(0, Math.min(85, Number(draft.overlayOpacity) || 0)),
    };
    commitBanners(
      {
        ...banners,
        pageBanners: {
          ...banners.pageBanners,
          [key]: saved,
        },
      },
      bt.toastBannerSaved
    );
  };

  const handleResetPageBanner = (key: BannerKey) => {
    const def = { ...DEFAULT_BANNERS_CONFIG.pageBanners[key] };
    patchPageDraft(key, def);
    commitBanners(
      {
        ...banners,
        pageBanners: {
          ...banners.pageBanners,
          [key]: def,
        },
      },
      bt.toastBannerReset
    );
  };

  return (
    <div className="space-y-8">
      {/* Owner-Only Banner Notice */}
      <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 px-4 py-3 flex items-center gap-2.5 text-xs sm:text-sm text-emerald-900 dark:text-emerald-200 font-medium">
        <Lock className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
        <span>{bt.ownerOnlyBannerNote}</span>
      </div>

      {/* SECTION A: AD BANNER SLIDER MANAGER */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                {bt.sliderTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {bt.sliderSubtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {/* Interval Selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                {bt.intervalLabel}:
              </span>
              <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                {INTERVAL_OPTIONS.map((sec) => {
                  const active = banners.adSliderIntervalSec === sec;
                  return (
                    <button
                      key={sec}
                      type="button"
                      disabled={!isOwner}
                      onClick={() =>
                        commitBanners({ ...banners, adSliderIntervalSec: sec })
                      }
                      className={`px-2.5 py-1 text-xs font-bold rounded-md transition-colors cursor-pointer disabled:opacity-50 ${
                        active
                          ? 'bg-emerald-700 text-white'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {sec}s
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Master Slider Toggle */}
            <button
              type="button"
              disabled={!isOwner}
              onClick={() =>
                commitBanners({
                  ...banners,
                  adSliderEnabled: !banners.adSliderEnabled,
                })
              }
              className={`h-9 px-3.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer disabled:opacity-50 ${
                banners.adSliderEnabled
                  ? 'bg-emerald-700 border-emerald-700 text-white'
                  : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300'
              }`}
            >
              {bt.sliderStatusLabel}:{' '}
              {banners.adSliderEnabled ? bt.visibleBadge : bt.hiddenBadge}
            </button>

            <button
              type="button"
              disabled={!isOwner}
              onClick={handleResetSlides}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{bt.resetSlidesBtn}</span>
            </button>
          </div>
        </div>

        {/* Add New Ad Slide Form */}
        <form
          onSubmit={handleAddSlide}
          className="rounded-xl border border-dashed border-emerald-300 dark:border-emerald-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 sm:p-5 space-y-4"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
            <Plus className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <span>{bt.addNewSlideTitle}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Live Preview */}
            <div className="lg:col-span-4 space-y-2.5">
              <div className="relative h-36 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-900">
                {isValidImageSrc(newImageUrl) && (
                  <img
                    src={newImageUrl}
                    alt={newTitle || 'Ad preview'}
                    className="w-full h-full object-cover"
                  />
                )}
                <div
                  className="absolute inset-0 flex flex-col justify-end p-3 text-white"
                  style={{
                    background: `linear-gradient(90deg, rgba(2,24,17,${Math.min(0.95, newOverlay / 100 + 0.12)}) 0%, rgba(15,23,42,${newOverlay / 100}) 100%)`,
                  }}
                >
                  <div className="text-xs font-bold line-clamp-1">
                    {newTitle || bt.slideTitleLabel}
                  </div>
                  <div className="text-[10px] text-slate-200 line-clamp-1">
                    {newSubtitle || bt.slideSubtitleLabel}
                  </div>
                  {newBtnText.trim() && (
                    <span className="mt-1.5 inline-flex w-fit px-2 py-0.5 rounded bg-amber-400 text-emerald-950 text-[10px] font-bold">
                      {newBtnText.trim()}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!isOwner}
                  onClick={() => newSlideFileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{bt.uploadImageBtn}</span>
                </button>
                <input
                  ref={newSlideFileRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    void handleUploadImage(file, (url) => setNewImageUrl(url));
                    e.target.value = '';
                  }}
                  className="hidden"
                />
                <select
                  aria-label={bt.presetLabel}
                  value=""
                  disabled={!isOwner}
                  onChange={(e) => {
                    if (e.target.value) setNewImageUrl(e.target.value);
                  }}
                  className="h-8 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                >
                  <option value="">{bt.presetLabel}...</option>
                  {BANNER_PRESETS.map((p) => (
                    <option key={p.url} value={p.url}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Slide Inputs */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {bt.slideTitleLabel}
                </label>
                <input
                  type="text"
                  value={newTitle}
                  disabled={!isOwner}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={bt.slideTitleLabel}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {bt.slideBtnTextLabel}
                </label>
                <input
                  type="text"
                  value={newBtnText}
                  disabled={!isOwner}
                  onChange={(e) => setNewBtnText(e.target.value)}
                  placeholder="View Offer"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {bt.slideSubtitleLabel}
                </label>
                <input
                  type="text"
                  value={newSubtitle}
                  disabled={!isOwner}
                  onChange={(e) => setNewSubtitle(e.target.value)}
                  placeholder={bt.slideSubtitleLabel}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {bt.slideImageLabel}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={newImageUrl.startsWith('data:') ? '' : newImageUrl}
                  disabled={!isOwner}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  placeholder={
                    newImageUrl.startsWith('data:')
                      ? 'Uploaded image ready'
                      : bt.imageUrlPlaceholder
                  }
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {bt.slideLinkTypeLabel}
                </label>
                <select
                  value={newLinkTarget}
                  disabled={!isOwner}
                  onChange={(e) => setNewLinkTarget(e.target.value as BannerLinkTarget)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm"
                >
                  {(['designs', 'website', 'courses', 'calendar', 'whatsapp', 'external', 'none'] as BannerLinkTarget[]).map(
                    (opt) => (
                      <option key={opt} value={opt}>
                        {linkTargetLabel(opt)}
                      </option>
                    )
                  )}
                </select>
              </div>
              {newLinkTarget === 'external' && (
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    {bt.slideExternalUrlLabel}
                  </label>
                  <input
                    type="url"
                    dir="ltr"
                    value={newLinkUrl}
                    disabled={!isOwner}
                    onChange={(e) => setNewLinkUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  />
                </div>
              )}
              <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                  <span>{bt.overlayOpacityLabel}:</span>
                  <input
                    type="range"
                    min={0}
                    max={85}
                    value={newOverlay}
                    disabled={!isOwner}
                    onChange={(e) => setNewOverlay(Number(e.target.value))}
                    className="w-28 accent-emerald-700"
                  />
                  <span className="font-mono-tabular text-slate-800 dark:text-slate-200">
                    {newOverlay}%
                  </span>
                </label>
                <button
                  type="submit"
                  disabled={!isOwner}
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  <Plus className="w-4 h-4" />
                  <span>{bt.addSlideBtn}</span>
                </button>
              </div>
            </div>
          </div>
        </form>

        {/* Existing Ad Slides List */}
        {banners.adSlides.length === 0 ? (
          <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {bt.noSlidesHint}
          </div>
        ) : (
          <div className="space-y-3">
            {banners.adSlides.map((slide, idx) => {
              const isEditing = editingSlideId === slide.id && editDraft !== null;
              return (
                <div
                  key={slide.id}
                  className={`rounded-xl border p-3.5 sm:p-4 transition-colors ${
                    slide.enabled
                      ? 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                      : 'border-rose-200 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/15'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center gap-3.5">
                    <div className="relative w-full md:w-44 h-24 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-900 shrink-0">
                      <img
                        src={slide.imageUrl}
                        alt={slide.title}
                        className="w-full h-full object-cover"
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          backgroundColor: `rgba(2, 24, 17, ${slide.overlayOpacity / 100})`,
                        }}
                      />
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-mono-tabular font-bold text-slate-400">
                          #{idx + 1}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                          {slide.title}
                        </h3>
                      </div>
                      {slide.subtitle && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                          {slide.subtitle}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
                        <span>
                          {linkTargetLabel(slide.linkTarget)}
                          {slide.buttonText ? ` · "${slide.buttonText}"` : ''}
                        </span>
                        <span className="font-mono-tabular">
                          {bt.overlayOpacityLabel}: {slide.overlayOpacity}%
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={!isOwner || idx === 0}
                        title={bt.moveUpBtn}
                        aria-label={bt.moveUpBtn}
                        onClick={() => handleMoveSlide(idx, -1)}
                        className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={!isOwner || idx === banners.adSlides.length - 1}
                        title={bt.moveDownBtn}
                        aria-label={bt.moveDownBtn}
                        onClick={() => handleMoveSlide(idx, 1)}
                        className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={!isOwner}
                        onClick={() => handleToggleSlide(slide.id)}
                        className={`h-8 px-2.5 rounded-lg text-[11px] font-bold border cursor-pointer disabled:opacity-50 ${
                          slide.enabled
                            ? 'bg-emerald-700 border-emerald-700 text-white'
                            : 'bg-rose-600 border-rose-600 text-white'
                        }`}
                      >
                        {slide.enabled ? bt.visibleBadge : bt.hiddenBadge}
                      </button>
                      <button
                        type="button"
                        disabled={!isOwner}
                        onClick={() =>
                          isEditing
                            ? (setEditingSlideId(null), setEditDraft(null))
                            : startEditSlide(slide)
                        }
                        className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
                      >
                        {isEditing ? (
                          <X className="w-3.5 h-3.5" />
                        ) : (
                          <Edit3 className="w-3.5 h-3.5" />
                        )}
                        <span>{isEditing ? ox.cancelBtn : bt.editSlideBtn}</span>
                      </button>
                      <button
                        type="button"
                        disabled={!isOwner}
                        aria-label={bt.deleteSlideBtn}
                        onClick={() => handleDeleteSlide(slide.id)}
                        className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Inline Slide Editor */}
                  {isEditing && editDraft && (
                    <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                          {bt.slideTitleLabel}
                        </label>
                        <input
                          type="text"
                          value={editDraft.title}
                          onChange={(e) =>
                            setEditDraft({ ...editDraft, title: e.target.value })
                          }
                          className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                          {bt.slideBtnTextLabel}
                        </label>
                        <input
                          type="text"
                          value={editDraft.buttonText}
                          onChange={(e) =>
                            setEditDraft({ ...editDraft, buttonText: e.target.value })
                          }
                          className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                          {bt.slideLinkTypeLabel}
                        </label>
                        <select
                          value={editDraft.linkTarget}
                          onChange={(e) =>
                            setEditDraft({
                              ...editDraft,
                              linkTarget: e.target.value as BannerLinkTarget,
                            })
                          }
                          className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
                        >
                          {(['designs', 'website', 'courses', 'calendar', 'whatsapp', 'external', 'none'] as BannerLinkTarget[]).map(
                            (opt) => (
                              <option key={opt} value={opt}>
                                {linkTargetLabel(opt)}
                              </option>
                            )
                          )}
                        </select>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                          {bt.slideSubtitleLabel}
                        </label>
                        <input
                          type="text"
                          value={editDraft.subtitle}
                          onChange={(e) =>
                            setEditDraft({ ...editDraft, subtitle: e.target.value })
                          }
                          className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
                        />
                      </div>
                      <div className="flex items-end gap-2">
                        <button
                          type="button"
                          onClick={() => editSlideFileRef.current?.click()}
                          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <ImagePlus className="w-3.5 h-3.5" />
                          <span>{bt.uploadImageBtn}</span>
                        </button>
                        <input
                          ref={editSlideFileRef}
                          type="file"
                          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            void handleUploadImage(file, (url) =>
                              setEditDraft((prev) =>
                                prev ? { ...prev, imageUrl: url } : prev
                              )
                            );
                            e.target.value = '';
                          }}
                          className="hidden"
                        />
                      </div>
                      {editDraft.linkTarget === 'external' && (
                        <div className="sm:col-span-2 lg:col-span-3">
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            {bt.slideExternalUrlLabel}
                          </label>
                          <input
                            type="url"
                            dir="ltr"
                            value={editDraft.linkUrl || ''}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, linkUrl: e.target.value })
                            }
                            placeholder="https://example.com"
                            className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                          />
                        </div>
                      )}
                      <div className="sm:col-span-2 lg:col-span-3 flex flex-wrap items-center justify-between gap-3 pt-1">
                        <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
                          <span>{bt.overlayOpacityLabel}:</span>
                          <input
                            type="range"
                            min={0}
                            max={85}
                            value={editDraft.overlayOpacity}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                overlayOpacity: Number(e.target.value),
                              })
                            }
                            className="w-28 accent-emerald-700"
                          />
                          <span className="font-mono-tabular">
                            {editDraft.overlayOpacity}%
                          </span>
                        </label>
                        <button
                          type="button"
                          onClick={saveEditSlide}
                          className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
                        >
                          <Check className="w-4 h-4" />
                          <span>{bt.saveSlideBtn}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* SECTION B: ALL 6 PAGE BANNERS */}
      <section className="space-y-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
            {bt.pageBannersTitle}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {bt.pageBannersSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {BANNER_ORDER.map((key) => {
            const draft = pageDrafts[key];
            const saved = banners.pageBanners[key];
            return (
              <div
                key={key}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {pageBannerLabel(key)}
                  </h3>
                  <button
                    type="button"
                    disabled={!isOwner}
                    onClick={() => handleTogglePageBanner(key)}
                    className={`h-7 px-2.5 rounded-md text-[11px] font-bold border transition-colors cursor-pointer disabled:opacity-50 ${
                      saved.enabled
                        ? 'bg-emerald-700 border-emerald-700 text-white'
                        : 'bg-rose-600 border-rose-600 text-white'
                    }`}
                  >
                    {saved.enabled ? bt.visibleBadge : bt.hiddenBadge}
                  </button>
                </div>

                {/* Live Mini Preview */}
                <div className="relative h-28 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-900">
                  {isValidImageSrc(draft.imageUrl) && (
                    <img
                      src={draft.imageUrl}
                      alt={pageBannerLabel(key)}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div
                    className="absolute inset-0 flex flex-col justify-end p-3 text-white"
                    style={{
                      backgroundColor: `rgba(2, 24, 17, ${draft.overlayOpacity / 100})`,
                    }}
                  >
                    <div className="text-xs font-bold truncate">
                      {draft.heading.trim() || pageBannerLabel(key)}
                    </div>
                    {draft.subtitle.trim() && (
                      <div className="text-[10px] text-slate-200 line-clamp-1">
                        {draft.subtitle.trim()}
                      </div>
                    )}
                  </div>
                </div>

                {/* Image Controls */}
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{bt.uploadImageBtn}</span>
                    <input
                      type="file"
                      disabled={!isOwner}
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        void handleUploadImage(file, (url) =>
                          patchPageDraft(key, { imageUrl: url })
                        );
                        e.target.value = '';
                      }}
                      className="hidden"
                    />
                  </label>

                  <select
                    aria-label={bt.presetLabel}
                    value=""
                    disabled={!isOwner}
                    onChange={(e) => {
                      if (e.target.value)
                        patchPageDraft(key, { imageUrl: e.target.value });
                    }}
                    className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                  >
                    <option value="">{bt.presetLabel}...</option>
                    {BANNER_PRESETS.map((p) => (
                      <option key={p.url} value={p.url}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      dir="ltr"
                      disabled={!isOwner}
                      value={draft.imageUrl.startsWith('data:') ? '' : draft.imageUrl}
                      onChange={(e) =>
                        patchPageDraft(key, { imageUrl: e.target.value })
                      }
                      placeholder={
                        draft.imageUrl.startsWith('data:')
                          ? 'Uploaded image ready'
                          : bt.imageUrlPlaceholder
                      }
                      className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      {bt.headingLabel}
                    </label>
                    <input
                      type="text"
                      disabled={!isOwner}
                      value={draft.heading}
                      onChange={(e) =>
                        patchPageDraft(key, { heading: e.target.value })
                      }
                      placeholder={bt.headingLabel}
                      className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      {bt.buttonTextLabel}
                    </label>
                    <input
                      type="text"
                      disabled={!isOwner}
                      value={draft.buttonText}
                      onChange={(e) =>
                        patchPageDraft(key, { buttonText: e.target.value })
                      }
                      placeholder={bt.buttonTextLabel}
                      className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      {bt.subtitleLabel}
                    </label>
                    <input
                      type="text"
                      disabled={!isOwner}
                      value={draft.subtitle}
                      onChange={(e) =>
                        patchPageDraft(key, { subtitle: e.target.value })
                      }
                      placeholder={bt.subtitleLabel}
                      className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                    <span>{bt.overlayOpacityLabel}:</span>
                    <input
                      type="range"
                      min={0}
                      max={85}
                      disabled={!isOwner}
                      value={draft.overlayOpacity}
                      onChange={(e) =>
                        patchPageDraft(key, {
                          overlayOpacity: Number(e.target.value),
                        })
                      }
                      className="flex-1 accent-emerald-700"
                    />
                    <span className="font-mono-tabular text-slate-800 dark:text-slate-200 w-9 text-end">
                      {draft.overlayOpacity}%
                    </span>
                  </label>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {bt.defaultFallbackHint}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    disabled={!isOwner}
                    onClick={() => handleResetPageBanner(key)}
                    className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{bt.resetBannerBtn}</span>
                  </button>
                  <button
                    type="button"
                    disabled={!isOwner}
                    onClick={() => handleSavePageBanner(key)}
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    <Check className="w-4 h-4" />
                    <span>{bt.saveBannerBtn}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
