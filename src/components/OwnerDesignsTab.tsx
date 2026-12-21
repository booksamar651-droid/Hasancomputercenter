import React, { useRef, useState } from 'react';
import {
  FileArchive,
  ImagePlus,
  Link2,
  Lock,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  DesignCategory,
  DesignItem,
  PricingMode,
  SiteData,
} from '../types/site';
import {
  DESIGN_CATEGORY_META,
  STUDIO_IMAGES,
} from '../data/defaultSiteData';
import {
  formatFileSize,
  hasCdrFormat,
  isSafeHttpUrl,
} from '../utils/siteStorage';
import { useLanguage } from '../i18n/LanguageContext';
import { interpolate } from '../i18n/translations';

interface OwnerDesignsTabProps {
  siteData: SiteData;
  isOwner: boolean;
  onUpdateSiteData: (next: SiteData) => boolean;
  onToast: (msg: string) => void;
}

const IMAGE_PRESETS = [
  { label: 'Wall Calendar Pack', url: STUDIO_IMAGES.calendarPack },
  { label: 'Islamic Poster / Card', url: STUDIO_IMAGES.islamicPoster },
  { label: 'Business / Flex Pack', url: STUDIO_IMAGES.flexBanner },
  { label: 'Madrasa / Book Pack', url: STUDIO_IMAGES.bookMadrasa },
  { label: 'Studio Desk Hero', url: STUDIO_IMAGES.hero },
  { label: 'Computer Lab', url: STUDIO_IMAGES.computerLab },
];

const MAX_SOURCE_FILE_BYTES = 2 * 1024 * 1024; // 2 MB localStorage safety cap
const ALLOWED_SOURCE_EXT_RE = /\.(cdr|psd|pdf|zip|ai|eps)$/i;
const ALLOWED_IMAGE_MIME_RE = /^image\/(jpeg|jpg|png|webp)$/i;
const ALLOWED_IMAGE_EXT_RE = /\.(jpe?g|png|webp)$/i;

function ensureCdrInFormats(formats: string[], fileName?: string, url?: string): string[] {
  const needsCdr =
    (fileName && /\.cdr$/i.test(fileName.trim())) ||
    (url && /\.cdr(\?|#|$)/i.test(url.trim()));
  if (!needsCdr) return formats;
  if (formats.some((f) => f.trim().toUpperCase() === 'CDR')) return formats;
  return ['CDR', ...formats];
}

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (
      !ALLOWED_IMAGE_MIME_RE.test(file.type) &&
      !ALLOWED_IMAGE_EXT_RE.test(file.name)
    ) {
      reject(new Error('invalid_image'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('read_failed'));
    reader.onload = () => {
      const rawUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () => reject(new Error('load_failed'));
      img.onload = () => {
        const maxSide = 1200;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/webp', 0.82);
        if (compressed.startsWith('data:image/webp')) {
          resolve(compressed);
        } else {
          resolve(canvas.toDataURL('image/jpeg', 0.84));
        }
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

function readSourceFileToDataUrl(file: File): Promise<{
  data: string;
  name: string;
  size: number;
}> {
  return new Promise((resolve, reject) => {
    if (!ALLOWED_SOURCE_EXT_RE.test(file.name)) {
      reject(new Error('invalid_ext'));
      return;
    }
    if (file.size > MAX_SOURCE_FILE_BYTES) {
      reject(new Error('too_large'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('read_failed'));
    reader.onload = () => {
      resolve({
        data: String(reader.result || ''),
        name: file.name,
        size: file.size,
      });
    };
    reader.readAsDataURL(file);
  });
}

export const OwnerDesignsTab: React.FC<OwnerDesignsTabProps> = ({
  siteData,
  isOwner,
  onUpdateSiteData,
  onToast,
}) => {
  const { lang, t } = useLanguage();
  const ox = t.ownerExtra;

  // Add Design Form State
  const [newDesTitleEn, setNewDesTitleEn] = useState('');
  const [newDesTitleBn, setNewDesTitleBn] = useState('');
  const [newDesCategory, setNewDesCategory] = useState<DesignCategory>('calendar');
  const [newDesPrice, setNewDesPrice] = useState('199');
  const [newDesPricingMode, setNewDesPricingMode] = useState<PricingMode>('paid');
  const [newDesFormats, setNewDesFormats] = useState('CDR, PSD, PDF');
  const [newDesDims, setNewDesDims] = useState('18 × 24 in · CMYK 300 DPI');
  const [newDesDesc, setNewDesDesc] = useState('');
  const [newDesImage, setNewDesImage] = useState<string>(STUDIO_IMAGES.calendarPack);
  const [newDesUrl, setNewDesUrl] = useState('');
  const [newDesFile, setNewDesFile] = useState<{
    data: string;
    name: string;
    size: number;
  } | null>(null);

  const newImgInputRef = useRef<HTMLInputElement>(null);
  const newFileInputRef = useRef<HTMLInputElement>(null);

  // Edit Image Modal State
  const [editingImageDesign, setEditingImageDesign] = useState<DesignItem | null>(null);
  const [modalImageDraft, setModalImageDraft] = useState('');
  const [modalImageUrlInput, setModalImageUrlInput] = useState('');
  const modalImgInputRef = useRef<HTMLInputElement>(null);

  // Edit Source File / CDR Link Modal State
  const [editingFileDesign, setEditingFileDesign] = useState<DesignItem | null>(null);
  const [modalFileUrlDraft, setModalFileUrlDraft] = useState('');
  const [modalFileDraft, setModalFileDraft] = useState<{
    data?: string;
    name?: string;
    size?: number;
  }>({});
  const modalFileInputRef = useRef<HTMLInputElement>(null);

  const commitSiteData = (next: SiteData): boolean => {
    if (!isOwner) {
      onToast(ox.toastOwnerOnlyBlocked);
      return false;
    }
    const ok = onUpdateSiteData(next);
    if (!ok) {
      onToast(ox.toastStorageFull);
      return false;
    }
    return true;
  };

  const updateDesign = (id: string, patch: Partial<DesignItem>): boolean => {
    if (!isOwner) {
      onToast(ox.toastOwnerOnlyBlocked);
      return false;
    }
    return commitSiteData({
      ...siteData,
      designs: siteData.designs.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    });
  };

  const deleteDesign = (id: string) => {
    if (!isOwner) {
      onToast(ox.toastOwnerOnlyBlocked);
      return;
    }
    const ok = commitSiteData({
      ...siteData,
      designs: siteData.designs.filter((d) => d.id !== id),
    });
    if (ok) onToast(ox.toastDesignRemoved);
  };

  const handleNewImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !isOwner) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setNewDesImage(dataUrl);
    } catch {
      onToast(ox.toastImageInvalid);
    }
  };

  const handleNewFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !isOwner) return;
    try {
      const loaded = await readSourceFileToDataUrl(file);
      setNewDesFile(loaded);
      if (/\.cdr$/i.test(loaded.name)) {
        const list = newDesFormats
          .split(',')
          .map((s) => s.trim().toUpperCase())
          .filter(Boolean);
        if (!list.includes('CDR')) {
          setNewDesFormats(['CDR', ...list].join(', '));
        }
      }
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      onToast(code === 'too_large' ? ox.toastFileTooLarge : ox.toastFileInvalidType);
    }
  };

  const handleAddDesign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwner) {
      onToast(ox.toastOwnerOnlyBlocked);
      return;
    }
    if (!newDesTitleEn.trim()) return;

    const trimmedUrl = newDesUrl.trim();
    if (trimmedUrl && !isSafeHttpUrl(trimmedUrl)) {
      onToast(ox.toastUrlInvalid);
      return;
    }

    const baseFormats = newDesFormats
      .split(',')
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);
    const finalFormats = ensureCdrInFormats(
      baseFormats,
      newDesFile?.name,
      trimmedUrl || undefined
    );

    const item: DesignItem = {
      id: `des-${Date.now()}`,
      titleEn: newDesTitleEn.trim(),
      titleBn: newDesTitleBn.trim() || newDesTitleEn.trim(),
      category: newDesCategory,
      description:
        newDesDesc.trim() ||
        `Editable print-ready design template crafted by ${siteData.profile.centerName}.`,
      formats: finalFormats.length > 0 ? finalFormats : ['CDR'],
      dimensions: newDesDims.trim() || 'CMYK 300 DPI',
      price: Math.max(0, Number(newDesPrice) || 0),
      pricingMode: newDesPricingMode,
      includedInWebsitePass: true,
      imageUrl: newDesImage,
      downloadUrl: trimmedUrl || undefined,
      downloadFileName: newDesFile?.name,
      downloadFileData: newDesFile?.data,
      downloadFileSize: newDesFile?.size,
    };

    const ok = commitSiteData({
      ...siteData,
      designs: [item, ...siteData.designs],
    });
    if (!ok) return;

    setNewDesTitleEn('');
    setNewDesTitleBn('');
    setNewDesDesc('');
    setNewDesUrl('');
    setNewDesFile(null);
    setNewDesImage(STUDIO_IMAGES.calendarPack);
    onToast(interpolate(ox.toastDesignAdded, { title: item.titleEn }));
  };

  // --- Image Modal Handlers ---
  const openImageModal = (design: DesignItem) => {
    if (!isOwner) {
      onToast(ox.toastOwnerOnlyBlocked);
      return;
    }
    setEditingImageDesign(design);
    setModalImageDraft(design.imageUrl);
    setModalImageUrlInput(
      isSafeHttpUrl(design.imageUrl) ? design.imageUrl : ''
    );
  };

  const handleModalImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !isOwner) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setModalImageDraft(dataUrl);
      setModalImageUrlInput('');
    } catch {
      onToast(ox.toastImageInvalid);
    }
  };

  const handleSaveImageModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingImageDesign || !isOwner) return;
    const trimmedUrl = modalImageUrlInput.trim();
    if (trimmedUrl && !isSafeHttpUrl(trimmedUrl)) {
      onToast(ox.toastUrlInvalid);
      return;
    }
    const nextUrl = trimmedUrl || modalImageDraft;
    if (!nextUrl) return;
    const ok = updateDesign(editingImageDesign.id, { imageUrl: nextUrl });
    if (ok) {
      setEditingImageDesign(null);
      onToast(ox.toastImageUpdated);
    }
  };

  // --- File / CDR Modal Handlers ---
  const openFileModal = (design: DesignItem) => {
    if (!isOwner) {
      onToast(ox.toastOwnerOnlyBlocked);
      return;
    }
    setEditingFileDesign(design);
    setModalFileUrlDraft(design.downloadUrl || '');
    setModalFileDraft({
      data: design.downloadFileData,
      name: design.downloadFileName,
      size: design.downloadFileSize,
    });
  };

  const handleModalFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !isOwner) return;
    try {
      const loaded = await readSourceFileToDataUrl(file);
      setModalFileDraft({
        data: loaded.data,
        name: loaded.name,
        size: loaded.size,
      });
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      onToast(code === 'too_large' ? ox.toastFileTooLarge : ox.toastFileInvalidType);
    }
  };

  const handleSaveFileModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFileDesign || !isOwner) return;
    const trimmedUrl = modalFileUrlDraft.trim();
    if (trimmedUrl && !isSafeHttpUrl(trimmedUrl)) {
      onToast(ox.toastUrlInvalid);
      return;
    }
    const nextFormats = ensureCdrInFormats(
      editingFileDesign.formats,
      modalFileDraft.name,
      trimmedUrl || undefined
    );
    const ok = updateDesign(editingFileDesign.id, {
      downloadUrl: trimmedUrl || undefined,
      downloadFileData: modalFileDraft.data || undefined,
      downloadFileName: modalFileDraft.name || undefined,
      downloadFileSize: modalFileDraft.size || undefined,
      formats: nextFormats,
    });
    if (ok) {
      setEditingFileDesign(null);
      onToast(ox.toastFileUpdated);
    }
  };

  const handleClearFileModal = () => {
    setModalFileDraft({});
    setModalFileUrlDraft('');
  };

  return (
    <div className="space-y-6">
      {/* Owner-Only Protection Notice */}
      <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl border border-emerald-200 dark:border-emerald-900/70 bg-emerald-50/70 dark:bg-emerald-950/30 text-xs text-emerald-900 dark:text-emerald-200">
        <Lock className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
        <span className="font-medium leading-relaxed">{ox.ownerOnlyNote}</span>
      </div>

      {/* Add New Design Form */}
      <form
        onSubmit={handleAddDesign}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
      >
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Plus className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          <span>{t.ownerPanel.addNewDesign}</span>
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Preview Image Upload & Preset Box */}
          <div className="lg:col-span-3 space-y-2">
            <div className="aspect-4/3 w-full rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-950">
              <img
                src={newDesImage}
                alt="New design preview"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => newImgInputRef.current?.click()}
                className="flex-1 inline-flex items-center justify-center gap-1.5 h-8 px-2.5 rounded-lg bg-slate-900 dark:bg-slate-100 hover:bg-emerald-700 dark:hover:bg-emerald-500 text-white dark:text-slate-900 dark:hover:text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <ImagePlus className="w-3.5 h-3.5 shrink-0" />
                <span>{ox.uploadImageBtn}</span>
              </button>
              <input
                ref={newImgInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleNewImageUpload}
                className="hidden"
              />
            </div>
            <select
              value={
                IMAGE_PRESETS.some((p) => p.url === newDesImage)
                  ? newDesImage
                  : ''
              }
              onChange={(e) => {
                if (e.target.value) setNewDesImage(e.target.value);
              }}
              className="w-full h-8 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            >
              <option value="">{ox.choosePresetLabel}</option>
              {IMAGE_PRESETS.map((img) => (
                <option key={img.url} value={img.url}>
                  {img.label}
                </option>
              ))}
            </select>
          </div>

          {/* Fields */}
          <div className="lg:col-span-9 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={newDesTitleEn}
                onChange={(e) => setNewDesTitleEn(e.target.value)}
                placeholder={ox.designTitleEnPh}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
              />
              <input
                type="text"
                value={newDesTitleBn}
                onChange={(e) => setNewDesTitleBn(e.target.value)}
                placeholder={ox.designTitleBnPh}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
              />
              <select
                value={newDesCategory}
                onChange={(e) => setNewDesCategory(e.target.value as DesignCategory)}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
              >
                {(Object.keys(DESIGN_CATEGORY_META) as DesignCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {lang === 'bn' ? DESIGN_CATEGORY_META[cat].bn : DESIGN_CATEGORY_META[cat].en}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden h-9">
                <button
                  type="button"
                  onClick={() => setNewDesPricingMode('paid')}
                  className={`flex-1 text-xs font-semibold cursor-pointer ${
                    newDesPricingMode === 'paid'
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                      : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {t.common.paid}
                </button>
                <button
                  type="button"
                  onClick={() => setNewDesPricingMode('free')}
                  className={`flex-1 text-xs font-semibold cursor-pointer ${
                    newDesPricingMode === 'free'
                      ? 'bg-emerald-700 text-white'
                      : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {t.common.free}
                </button>
              </div>
              <input
                type="number"
                dir="ltr"
                min={0}
                value={newDesPrice}
                onChange={(e) => setNewDesPrice(e.target.value)}
                placeholder={ox.pricePlaceholder}
                disabled={newDesPricingMode === 'free'}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm tabular-nums disabled:opacity-50"
              />
              <input
                type="text"
                value={newDesFormats}
                onChange={(e) => setNewDesFormats(e.target.value)}
                placeholder={ox.formatsPlaceholder}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
              />
              <input
                type="text"
                value={newDesDims}
                onChange={(e) => setNewDesDims(e.target.value)}
                placeholder={ox.dimsPlaceholder}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
              />
            </div>

            {/* Source File Upload or Drive Link */}
            <div className="p-3 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/40 space-y-2">
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={() => newFileInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs font-semibold whitespace-nowrap cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 shrink-0" />
                  <span>{ox.uploadSourceFileBtn}</span>
                </button>
                <input
                  ref={newFileInputRef}
                  type="file"
                  accept=".cdr,.psd,.pdf,.zip,.ai,.eps"
                  onChange={handleNewFileUpload}
                  className="hidden"
                />
                <input
                  type="url"
                  dir="ltr"
                  value={newDesUrl}
                  onChange={(e) => setNewDesUrl(e.target.value)}
                  placeholder={ox.driveLinkPlaceholder}
                  className="flex-1 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <span>{ox.driveLinkNote}</span>
                {newDesFile && (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
                    <FileArchive className="w-3.5 h-3.5" />
                    <span dir="ltr">
                      {newDesFile.name} ({formatFileSize(newDesFile.size)})
                    </span>
                    <button
                      type="button"
                      onClick={() => setNewDesFile(null)}
                      aria-label={ox.removeFileBtn}
                      className="text-rose-600 hover:underline cursor-pointer ms-1"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={newDesDesc}
                onChange={(e) => setNewDesDesc(e.target.value)}
                placeholder={ox.designDescPh}
                className="flex-1 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
              />
              <button
                type="submit"
                className="px-4 h-9 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer"
              >
                {ox.addDesignBtn}
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Existing Designs Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
                <th className="py-3 px-4 text-start">{ox.colDesign}</th>
                <th className="py-3 px-4 text-start">{ox.colFreePaid}</th>
                <th className="py-3 px-4 text-start">{ox.colPrice}</th>
                <th className="py-3 px-4 text-start">{ox.colFileCdr}</th>
                <th className="py-3 px-4 text-start">{ox.colVipFree}</th>
                <th className="py-3 px-4 text-end">{ox.colAction}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {siteData.designs.map((d) => {
                const cdrReady = hasCdrFormat(d);
                const hasUploadedFile = Boolean(d.downloadFileName && d.downloadFileData);
                const hasDriveLink = Boolean(d.downloadUrl && isSafeHttpUrl(d.downloadUrl));

                return (
                  <tr key={d.id} className="align-middle">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3 min-w-[240px]">
                        <img
                          src={d.imageUrl}
                          alt={d.titleEn}
                          className="w-16 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-950 shrink-0"
                        />
                        <div className="min-w-0 space-y-1">
                          <div className="font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                            {lang === 'bn' ? d.titleBn : d.titleEn}
                          </div>
                          {lang === 'bn' && d.titleEn !== d.titleBn && (
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {d.titleEn}
                            </div>
                          )}
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openImageModal(d)}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                            >
                              <ImagePlus className="w-3 h-3" />
                              <span>{ox.changeImageBtn}</span>
                            </button>
                            {cdrReady && (
                              <span className="text-[10px] font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 px-1.5 py-0.5 rounded">
                                CDR
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
                        <button
                          type="button"
                          onClick={() => updateDesign(d.id, { pricingMode: 'free' })}
                          className={`px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                            d.pricingMode === 'free'
                              ? 'bg-emerald-700 text-white'
                              : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {t.common.free}
                        </button>
                        <button
                          type="button"
                          onClick={() => updateDesign(d.id, { pricingMode: 'paid' })}
                          className={`px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                            d.pricingMode === 'paid'
                              ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                              : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {t.common.paid}
                        </button>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <input
                        type="number"
                        dir="ltr"
                        min={0}
                        aria-label={`${ox.colPrice} - ${d.titleEn}`}
                        value={d.price}
                        disabled={d.pricingMode === 'free'}
                        onChange={(e) =>
                          updateDesign(d.id, {
                            price: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-24 h-8 px-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs tabular-nums disabled:opacity-45"
                      />
                    </td>

                    <td className="py-3 px-4">
                      <div className="space-y-1 min-w-[170px]">
                        <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate max-w-[200px]">
                          {hasUploadedFile ? (
                            <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                              <FileArchive className="w-3.5 h-3.5 shrink-0" />
                              <span dir="ltr" className="truncate">
                                {d.downloadFileName}
                              </span>
                            </span>
                          ) : hasDriveLink ? (
                            <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                              <Link2 className="w-3.5 h-3.5 shrink-0" />
                              <span>{ox.driveLinkAttached}</span>
                            </span>
                          ) : (
                            <span className="text-slate-400 dark:text-slate-500">
                              {ox.noFileAttached}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => openFileModal(d)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:border-emerald-500 text-[11px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
                        >
                          <Upload className="w-3 h-3 text-emerald-700 dark:text-emerald-400" />
                          <span>{ox.changeFileBtn}</span>
                        </button>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <label className="inline-flex items-center gap-2 text-xs cursor-pointer whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={d.includedInWebsitePass}
                          onChange={(e) =>
                            updateDesign(d.id, {
                              includedInWebsitePass: e.target.checked,
                            })
                          }
                          className="w-4 h-4 rounded border-slate-300 text-emerald-700"
                        />
                        <span>{d.includedInWebsitePass ? ox.freeInVip : ox.paidSeparately}</span>
                      </label>
                    </td>

                    <td className="py-3 px-4 text-end">
                      <button
                        type="button"
                        onClick={() => deleteDesign(d.id)}
                        aria-label={`Delete ${d.titleEn}`}
                        className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Change Design Preview Image */}
      {editingImageDesign && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditingImageDesign(null)}
        >
          <form
            onSubmit={handleSaveImageModal}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-2xl"
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {ox.imageModalTitle}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {lang === 'bn' ? editingImageDesign.titleBn : editingImageDesign.titleEn}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingImageDesign(null)}
                aria-label={t.common.close}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="aspect-16/10 w-full rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-950">
                <img
                  src={
                    modalImageUrlInput.trim() && isSafeHttpUrl(modalImageUrlInput)
                      ? modalImageUrlInput.trim()
                      : modalImageDraft
                  }
                  alt={editingImageDesign.titleEn}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => modalImgInputRef.current?.click()}
                  className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4" />
                  <span>{ox.uploadImageBtn} (JPG / PNG / WEBP)</span>
                </button>
                <input
                  ref={modalImgInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleModalImageUpload}
                  className="hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {ox.orPasteImageUrl}
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={modalImageUrlInput}
                  onChange={(e) => setModalImageUrlInput(e.target.value)}
                  placeholder={ox.imageUrlPlaceholder}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                  {ox.choosePresetLabel}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {IMAGE_PRESETS.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => {
                        setModalImageDraft(preset.url);
                        setModalImageUrlInput('');
                      }}
                      className={`rounded-lg overflow-hidden border-2 transition-colors cursor-pointer ${
                        !modalImageUrlInput.trim() && modalImageDraft === preset.url
                          ? 'border-emerald-600'
                          : 'border-transparent hover:border-slate-300 dark:hover:border-slate-600'
                      }`}
                    >
                      <img
                        src={preset.url}
                        alt={preset.label}
                        className="w-full aspect-16/10 object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingImageDesign(null)}
                className="h-9 px-4 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {ox.cancelBtn}
              </button>
              <button
                type="submit"
                className="h-9 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
              >
                {ox.saveChangesBtn}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Change CDR / Source File or Drive Link */}
      {editingFileDesign && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditingFileDesign(null)}
        >
          <form
            onSubmit={handleSaveFileModal}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-2xl"
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {ox.fileModalTitle}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {lang === 'bn' ? editingFileDesign.titleBn : editingFileDesign.titleEn}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingFileDesign(null)}
                aria-label={t.common.close}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Current Attachment */}
              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/50 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    {ox.currentFileLabel}
                  </div>
                  {modalFileDraft.name ? (
                    <div className="text-xs sm:text-sm font-semibold text-emerald-700 dark:text-emerald-400 truncate mt-0.5" dir="ltr">
                      {modalFileDraft.name}{' '}
                      {modalFileDraft.size ? `(${formatFileSize(modalFileDraft.size)})` : ''}
                    </div>
                  ) : modalFileUrlDraft.trim() ? (
                    <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400 truncate mt-0.5" dir="ltr">
                      {modalFileUrlDraft.trim()}
                    </div>
                  ) : (
                    <div className="text-xs text-slate-500 mt-0.5">
                      {ox.noFileAttached}
                    </div>
                  )}
                </div>

                {(modalFileDraft.name || modalFileUrlDraft.trim()) && (
                  <button
                    type="button"
                    onClick={handleClearFileModal}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{ox.removeFileBtn}</span>
                  </button>
                )}
              </div>

              {/* Upload local CDR/PSD/PDF/ZIP */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => modalFileInputRef.current?.click()}
                  className="w-full inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border-2 border-dashed border-emerald-400 dark:border-emerald-700 bg-emerald-50/50 dark:bg-emerald-950/25 hover:bg-emerald-50 dark:hover:bg-emerald-950/45 text-emerald-800 dark:text-emerald-300 text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>{ox.uploadSourceFileBtn} (.cdr / .psd / .pdf / .zip)</span>
                </button>
                <input
                  ref={modalFileInputRef}
                  type="file"
                  accept=".cdr,.psd,.pdf,.zip,.ai,.eps"
                  onChange={handleModalFileUpload}
                  className="hidden"
                />
              </div>

              {/* Google Drive Link */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {ox.driveLinkPlaceholder}
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={modalFileUrlDraft}
                  onChange={(e) => setModalFileUrlDraft(e.target.value)}
                  placeholder="https://drive.google.com/file/d/..."
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
                />
                <p className="mt-1.5 text-[11px] text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 rounded-lg px-3 py-2 leading-relaxed">
                  {ox.driveLinkNote}
                </p>
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingFileDesign(null)}
                className="h-9 px-4 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {ox.cancelBtn}
              </button>
              <button
                type="submit"
                className="h-9 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
              >
                {ox.saveChangesBtn}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
