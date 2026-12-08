import React, { useRef, useState } from 'react';
import {
  Crown,
  Download,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  CourseItem,
  DesignCategory,
  DesignItem,
  PricingMode,
  SiteData,
  WebsiteCustomizationOption,
} from '../types/site';
import {
  DEFAULT_SITE_DATA,
  DESIGN_CATEGORY_META,
  STUDIO_IMAGES,
} from '../data/defaultSiteData';

interface OwnerPanelViewProps {
  siteData: SiteData;
  vipPassActive: boolean;
  onUpdateSiteData: (next: SiteData) => void;
  onToggleVipPass: (active: boolean) => void;
  onToast: (msg: string) => void;
}

type OwnerTab = 'designs' | 'website' | 'courses' | 'profile';

const IMAGE_PRESETS = [
  { label: 'Wall Calendar Pack', url: STUDIO_IMAGES.calendarPack },
  { label: 'Islamic Poster / Card', url: STUDIO_IMAGES.islamicPoster },
  { label: 'Business / Flex Pack', url: STUDIO_IMAGES.flexBanner },
  { label: 'Madrasa / Book Pack', url: STUDIO_IMAGES.bookMadrasa },
  { label: 'Studio Desk Hero', url: STUDIO_IMAGES.hero },
  { label: 'Computer Lab', url: STUDIO_IMAGES.computerLab },
];

export const OwnerPanelView: React.FC<OwnerPanelViewProps> = ({
  siteData,
  vipPassActive,
  onUpdateSiteData,
  onToggleVipPass,
  onToast,
}) => {
  const [tab, setTab] = useState<OwnerTab>('designs');
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  // Add Customization Option State
  const [newOptTitleEn, setNewOptTitleEn] = useState('');
  const [newOptTitleBn, setNewOptTitleBn] = useState('');
  const [newOptMode, setNewOptMode] = useState<PricingMode>('free');
  const [newOptPrice, setNewOptPrice] = useState('0');
  const [newOptDesc, setNewOptDesc] = useState('');

  // Add Course State
  const [newCrsTitleEn, setNewCrsTitleEn] = useState('');
  const [newCrsTitleBn, setNewCrsTitleBn] = useState('');
  const [newCrsDuration, setNewCrsDuration] = useState('3 Months');
  const [newCrsSchedule, setNewCrsSchedule] = useState('3 Days / Week');
  const [newCrsMode, setNewCrsMode] = useState<PricingMode>('paid');
  const [newCrsFee, setNewCrsFee] = useState('2500');
  const [newCrsTools, setNewCrsTools] = useState('CorelDRAW, Photoshop, MS Office');
  const [newCrsTopics, setNewCrsTopics] = useState(
    'Complete practical lab training, Project assignments, Print-ready portfolio'
  );

  // --- Design Actions ---
  const updateDesign = (id: string, patch: Partial<DesignItem>) => {
    onUpdateSiteData({
      ...siteData,
      designs: siteData.designs.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    });
  };

  const deleteDesign = (id: string) => {
    onUpdateSiteData({
      ...siteData,
      designs: siteData.designs.filter((d) => d.id !== id),
    });
    onToast('Design removed from store.');
  };

  const handleAddDesign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDesTitleEn.trim()) return;
    const item: DesignItem = {
      id: `des-${Date.now()}`,
      titleEn: newDesTitleEn.trim(),
      titleBn: newDesTitleBn.trim() || newDesTitleEn.trim(),
      category: newDesCategory,
      description:
        newDesDesc.trim() ||
        'Editable print-ready design template crafted by Hasan Computer Center.',
      formats: newDesFormats
        .split(',')
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean),
      dimensions: newDesDims.trim() || 'CMYK 300 DPI',
      price: Math.max(0, Number(newDesPrice) || 0),
      pricingMode: newDesPricingMode,
      includedInWebsitePass: true,
      imageUrl: newDesImage,
      downloadUrl: newDesUrl.trim() || undefined,
    };
    onUpdateSiteData({
      ...siteData,
      designs: [item, ...siteData.designs],
    });
    setNewDesTitleEn('');
    setNewDesTitleBn('');
    setNewDesDesc('');
    setNewDesUrl('');
    onToast(`Added "${item.titleEn}" to Design Store.`);
  };

  // --- Website Package Actions ---
  const updateCustomizationOption = (
    id: string,
    patch: Partial<WebsiteCustomizationOption>
  ) => {
    onUpdateSiteData({
      ...siteData,
      websitePackage: {
        ...siteData.websitePackage,
        customizationOptions: siteData.websitePackage.customizationOptions.map((o) =>
          o.id === id ? { ...o, ...patch } : o
        ),
      },
    });
  };

  const deleteCustomizationOption = (id: string) => {
    onUpdateSiteData({
      ...siteData,
      websitePackage: {
        ...siteData.websitePackage,
        customizationOptions: siteData.websitePackage.customizationOptions.filter(
          (o) => o.id !== id
        ),
      },
    });
    onToast('Customization option removed.');
  };

  const handleAddCustomizationOption = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOptTitleEn.trim()) return;
    const opt: WebsiteCustomizationOption = {
      id: `cust-${Date.now()}`,
      titleEn: newOptTitleEn.trim(),
      titleBn: newOptTitleBn.trim() || newOptTitleEn.trim(),
      description: newOptDesc.trim() || 'Custom website setup add-on.',
      pricingMode: newOptMode,
      price: newOptMode === 'free' ? 0 : Math.max(0, Number(newOptPrice) || 0),
    };
    onUpdateSiteData({
      ...siteData,
      websitePackage: {
        ...siteData.websitePackage,
        customizationOptions: [...siteData.websitePackage.customizationOptions, opt],
      },
    });
    setNewOptTitleEn('');
    setNewOptTitleBn('');
    setNewOptDesc('');
    onToast('Added website customization option.');
  };

  // --- Course Actions ---
  const updateCourse = (id: string, patch: Partial<CourseItem>) => {
    onUpdateSiteData({
      ...siteData,
      courses: siteData.courses.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    });
  };

  const deleteCourse = (id: string) => {
    onUpdateSiteData({
      ...siteData,
      courses: siteData.courses.filter((c) => c.id !== id),
    });
    onToast('Course deleted.');
  };

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCrsTitleEn.trim()) return;
    const topics = newCrsTopics
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const course: CourseItem = {
      id: `crs-${Date.now()}`,
      titleEn: newCrsTitleEn.trim(),
      titleBn: newCrsTitleBn.trim() || newCrsTitleEn.trim(),
      level: 'Practical Training',
      duration: newCrsDuration.trim() || '3 Months',
      schedule: newCrsSchedule.trim() || '3 Days / Week',
      pricingMode: newCrsMode,
      fee: newCrsMode === 'free' ? 0 : Math.max(0, Number(newCrsFee) || 0),
      certificate: true,
      softwareTools: newCrsTools
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      syllabusModules: [
        {
          heading: 'Core Practical Modules',
          topics: topics.length > 0 ? topics : ['Hands-on practical training'],
        },
      ],
      careerOutcomes: ['Practical job & self-employment skills'],
      imageUrl: STUDIO_IMAGES.computerLab,
    };
    onUpdateSiteData({
      ...siteData,
      courses: [...siteData.courses, course],
    });
    setNewCrsTitleEn('');
    setNewCrsTitleBn('');
    onToast(`Added course "${course.titleEn}".`);
  };

  // --- Backup / Restore ---
  const handleBackupJson = () => {
    const blob = new Blob([JSON.stringify(siteData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hasan-computer-center-site-backup.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onToast('Site backup JSON downloaded.');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as SiteData;
        if (parsed.profile && Array.isArray(parsed.designs)) {
          onUpdateSiteData(parsed);
          onToast('Site settings & catalog restored from JSON.');
        }
      } catch {
        onToast('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Owner Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
            Owner Customization Studio
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-50 font-bengali">
            ডিজাইন, ওয়েবসাইট ও কোর্স কন্ট্রোল প্যানেল (Free / Paid)
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-bengali">
            এখান থেকে আপনি যেকোনো ডিজাইন, ওয়েবসাইট কাস্টমাইজেশন এবং কোর্সকে এক ক্লিকে <strong>Free</strong> অথবা <strong>Paid</strong> করতে পারবেন, নতুন ডিজাইন/কোর্স যোগ করতে পারবেন।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              onToggleVipPass(!vipPassActive);
              onToast(
                !vipPassActive
                  ? 'Previewing site as Website Buyer (VIP Free Mode ON).'
                  : 'Switched back to regular Visitor pricing.'
              );
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              vipPassActive
                ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-400 text-amber-900 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Crown className="w-3.5 h-3.5 text-amber-500" />
            <span>{vipPassActive ? 'VIP Buyer Mode: ON' : 'Preview VIP Buyer Mode'}</span>
          </button>

          <button
            type="button"
            onClick={handleBackupJson}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Backup JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Restore</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportJson}
            className="hidden"
          />
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-3">
        {(
          [
            { id: 'designs', label: `Designs (${siteData.designs.length})` },
            { id: 'website', label: 'Website Package & VIP Rules' },
            { id: 'courses', label: `Courses (${siteData.courses.length})` },
            { id: 'profile', label: 'Center Name & Phone' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              tab === t.id
                ? 'bg-emerald-700 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: DESIGNS FREE / PAID MANAGER */}
      {tab === 'designs' && (
        <div className="space-y-6">
          {/* Quick Add Design Form */}
          <form
            onSubmit={handleAddDesign}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
          >
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span>Add New Design to Store</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                required
                value={newDesTitleEn}
                onChange={(e) => setNewDesTitleEn(e.target.value)}
                placeholder="Design Title (English) *"
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
              />
              <input
                type="text"
                value={newDesTitleBn}
                onChange={(e) => setNewDesTitleBn(e.target.value)}
                placeholder="ডিজাইনের নাম (বাংলা)"
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm font-bengali"
              />
              <select
                value={newDesCategory}
                onChange={(e) => setNewDesCategory(e.target.value as DesignCategory)}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
              >
                {(Object.keys(DESIGN_CATEGORY_META) as DesignCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {DESIGN_CATEGORY_META[cat].en}
                  </option>
                ))}
              </select>
              <select
                value={newDesImage}
                onChange={(e) => setNewDesImage(e.target.value)}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
              >
                {IMAGE_PRESETS.map((img) => (
                  <option key={img.url} value={img.url}>
                    Preview: {img.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden h-9">
                <button
                  type="button"
                  onClick={() => setNewDesPricingMode('paid')}
                  className={`flex-1 text-xs font-semibold cursor-pointer ${
                    newDesPricingMode === 'paid'
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                      : 'bg-white dark:bg-slate-950 text-slate-600'
                  }`}
                >
                  Paid
                </button>
                <button
                  type="button"
                  onClick={() => setNewDesPricingMode('free')}
                  className={`flex-1 text-xs font-semibold cursor-pointer ${
                    newDesPricingMode === 'free'
                      ? 'bg-emerald-700 text-white'
                      : 'bg-white dark:bg-slate-950 text-slate-600'
                  }`}
                >
                  Free
                </button>
              </div>
              <input
                type="number"
                min={0}
                value={newDesPrice}
                onChange={(e) => setNewDesPrice(e.target.value)}
                placeholder="Price (₹)"
                disabled={newDesPricingMode === 'free'}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm tabular-nums disabled:opacity-50"
              />
              <input
                type="text"
                value={newDesFormats}
                onChange={(e) => setNewDesFormats(e.target.value)}
                placeholder="Formats (CDR, PSD, PDF)"
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
              />
              <input
                type="text"
                value={newDesDims}
                onChange={(e) => setNewDesDims(e.target.value)}
                placeholder="Size / Spec"
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
              />
              <input
                type="url"
                value={newDesUrl}
                onChange={(e) => setNewDesUrl(e.target.value)}
                placeholder="Google Drive / File Link (Optional)"
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={newDesDesc}
                onChange={(e) => setNewDesDesc(e.target.value)}
                placeholder="Short description of this design pack..."
                className="flex-1 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
              />
              <button
                type="submit"
                className="px-4 h-9 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer"
              >
                Add Design
              </button>
            </div>
          </form>

          {/* Existing Designs Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
                    <th className="py-3 px-4">Design</th>
                    <th className="py-3 px-4">Free / Paid</th>
                    <th className="py-3 px-4">Price (₹)</th>
                    <th className="py-3 px-4">Free for Website Buyers?</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {siteData.designs.map((d) => (
                    <tr key={d.id}>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {d.titleEn}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 font-bengali">
                          {d.titleBn}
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
                            Free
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
                            Paid
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="number"
                          min={0}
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
                        <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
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
                          <span>{d.includedInWebsitePass ? 'Free in VIP Pass' : 'Paid separately'}</span>
                        </label>
                      </td>
                      <td className="py-3 px-4 text-right">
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
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: WEBSITE PACKAGE & FREE/PAID CUSTOMIZATION RULES */}
      {tab === 'website' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Main Website Package Pricing &amp; VIP Rule
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Website Status
                </label>
                <div className="flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden h-9">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSiteData({
                        ...siteData,
                        websitePackage: {
                          ...siteData.websitePackage,
                          pricingMode: 'paid',
                        },
                      })
                    }
                    className={`flex-1 text-xs font-semibold cursor-pointer ${
                      siteData.websitePackage.pricingMode === 'paid'
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                        : 'text-slate-600'
                    }`}
                  >
                    Paid
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSiteData({
                        ...siteData,
                        websitePackage: {
                          ...siteData.websitePackage,
                          pricingMode: 'free',
                        },
                      })
                    }
                    className={`flex-1 text-xs font-semibold cursor-pointer ${
                      siteData.websitePackage.pricingMode === 'free'
                        ? 'bg-emerald-700 text-white'
                        : 'text-slate-600'
                    }`}
                  >
                    Free
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Website Price (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={siteData.websitePackage.price}
                  onChange={(e) =>
                    onUpdateSiteData({
                      ...siteData,
                      websitePackage: {
                        ...siteData.websitePackage,
                        price: Math.max(0, Number(e.target.value) || 0),
                      },
                    })
                  }
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  VIP Unlock Code for Website Buyers
                </label>
                <input
                  type="text"
                  value={siteData.websitePackage.vipAccessCode}
                  onChange={(e) =>
                    onUpdateSiteData({
                      ...siteData,
                      websitePackage: {
                        ...siteData.websitePackage,
                        vipAccessCode: e.target.value.toUpperCase(),
                      },
                    })
                  }
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono-tabular uppercase"
                />
              </div>

              <div className="flex items-end pb-1">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={siteData.websitePackage.allDesignsFreeForBuyers}
                    onChange={(e) =>
                      onUpdateSiteData({
                        ...siteData,
                        websitePackage: {
                          ...siteData.websitePackage,
                          allDesignsFreeForBuyers: e.target.checked,
                        },
                      })
                    }
                    className="w-4 h-4 rounded border-slate-300 text-emerald-700"
                  />
                  <span>All Designs FREE for Website Buyers</span>
                </label>
              </div>
            </div>
          </div>

          {/* Customization Options (Free vs Paid) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 font-bengali">
              Website Customization Add-ons (Free না Paid সেট করুন)
            </h2>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {siteData.websitePackage.customizationOptions.map((opt) => (
                <div
                  key={opt.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {opt.titleEn}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-bengali">
                      {opt.titleBn}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
                      <button
                        type="button"
                        onClick={() =>
                          updateCustomizationOption(opt.id, {
                            pricingMode: 'free',
                            price: 0,
                          })
                        }
                        className={`px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                          opt.pricingMode === 'free'
                            ? 'bg-emerald-700 text-white'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        Free
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateCustomizationOption(opt.id, {
                            pricingMode: 'paid',
                            price: opt.price > 0 ? opt.price : 499,
                          })
                        }
                        className={`px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                          opt.pricingMode === 'paid'
                            ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        Paid
                      </button>
                    </div>
                    <input
                      type="number"
                      min={0}
                      disabled={opt.pricingMode === 'free'}
                      value={opt.price}
                      onChange={(e) =>
                        updateCustomizationOption(opt.id, {
                          price: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-20 h-8 px-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs tabular-nums disabled:opacity-45"
                    />
                    <button
                      type="button"
                      onClick={() => deleteCustomizationOption(opt.id)}
                      className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleAddCustomizationOption}
              className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5"
            >
              <input
                type="text"
                required
                value={newOptTitleEn}
                onChange={(e) => setNewOptTitleEn(e.target.value)}
                placeholder="New Customization (EN) *"
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
              <input
                type="text"
                value={newOptTitleBn}
                onChange={(e) => setNewOptTitleBn(e.target.value)}
                placeholder="বাংলা নাম"
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-bengali"
              />
              <select
                value={newOptMode}
                onChange={(e) => setNewOptMode(e.target.value as PricingMode)}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              >
                <option value="free">Free</option>
                <option value="paid">Paid</option>
              </select>
              <input
                type="number"
                min={0}
                disabled={newOptMode === 'free'}
                value={newOptPrice}
                onChange={(e) => setNewOptPrice(e.target.value)}
                placeholder="Price (₹)"
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs tabular-nums disabled:opacity-45"
              />
              <button
                type="submit"
                className="h-9 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
              >
                Add Option
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 3: COURSES MANAGER */}
      {tab === 'courses' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddCourse}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
          >
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Add New Computer Course
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                required
                value={newCrsTitleEn}
                onChange={(e) => setNewCrsTitleEn(e.target.value)}
                placeholder="Course Name (EN) *"
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
              <input
                type="text"
                value={newCrsTitleBn}
                onChange={(e) => setNewCrsTitleBn(e.target.value)}
                placeholder="কোর্সের নাম (বাংলা)"
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-bengali"
              />
              <input
                type="text"
                value={newCrsDuration}
                onChange={(e) => setNewCrsDuration(e.target.value)}
                placeholder="Duration (e.g. 6 Months)"
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
              <div className="flex gap-2">
                <select
                  value={newCrsMode}
                  onChange={(e) => setNewCrsMode(e.target.value as PricingMode)}
                  className="h-9 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                >
                  <option value="paid">Paid</option>
                  <option value="free">Free</option>
                </select>
                <input
                  type="number"
                  min={0}
                  disabled={newCrsMode === 'free'}
                  value={newCrsFee}
                  onChange={(e) => setNewCrsFee(e.target.value)}
                  placeholder="Fee (₹)"
                  className="flex-1 h-9 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs tabular-nums disabled:opacity-45"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
              <input
                type="text"
                value={newCrsTools}
                onChange={(e) => setNewCrsTools(e.target.value)}
                placeholder="Software tools (comma separated)"
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
              <input
                type="text"
                value={newCrsTopics}
                onChange={(e) => setNewCrsTopics(e.target.value)}
                placeholder="Topics taught (comma separated)"
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
              <button
                type="submit"
                className="h-9 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
              >
                Add Course
              </button>
            </div>
          </form>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
            {siteData.courses.map((c) => (
              <div
                key={c.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {c.titleEn}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-bengali">
                    {c.titleBn} · {c.duration}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => updateCourse(c.id, { pricingMode: 'free', fee: 0 })}
                      className={`px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                        c.pricingMode === 'free'
                          ? 'bg-emerald-700 text-white'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Free
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateCourse(c.id, {
                          pricingMode: 'paid',
                          fee: c.fee > 0 ? c.fee : 3000,
                        })
                      }
                      className={`px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                        c.pricingMode === 'paid'
                          ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Paid
                    </button>
                  </div>
                  <input
                    type="number"
                    min={0}
                    disabled={c.pricingMode === 'free'}
                    value={c.fee}
                    onChange={(e) =>
                      updateCourse(c.id, {
                        fee: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-24 h-8 px-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs tabular-nums disabled:opacity-45"
                  />
                  <button
                    type="button"
                    onClick={() => deleteCourse(c.id)}
                    className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: CENTER PROFILE & RESET */}
      {tab === 'profile' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Center / Website Name
              </label>
              <input
                type="text"
                value={siteData.profile.centerName}
                onChange={(e) =>
                  onUpdateSiteData({
                    ...siteData,
                    profile: { ...siteData.profile, centerName: e.target.value },
                  })
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Director / Owner Name
              </label>
              <input
                type="text"
                value={siteData.profile.directorName}
                onChange={(e) =>
                  onUpdateSiteData({
                    ...siteData,
                    profile: { ...siteData.profile, directorName: e.target.value },
                  })
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Director Subtitle
              </label>
              <input
                type="text"
                value={siteData.profile.directorTitle}
                onChange={(e) =>
                  onUpdateSiteData({
                    ...siteData,
                    profile: { ...siteData.profile, directorTitle: e.target.value },
                  })
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Mobile &amp; WhatsApp Number
              </label>
              <input
                type="tel"
                value={siteData.profile.phone}
                onChange={(e) =>
                  onUpdateSiteData({
                    ...siteData,
                    profile: {
                      ...siteData.profile,
                      phone: e.target.value.replace(/\D/g, ''),
                    },
                  })
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono-tabular"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Center Tagline (বাংলা)
              </label>
              <input
                type="text"
                value={siteData.profile.taglineBn}
                onChange={(e) =>
                  onUpdateSiteData({
                    ...siteData,
                    profile: { ...siteData.profile, taglineBn: e.target.value },
                  })
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-bengali"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              All changes save automatically in your browser.
            </span>
            <button
              type="button"
              onClick={() => {
                onUpdateSiteData(DEFAULT_SITE_DATA);
                onToast('Reset website data back to defaults.');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Default Catalog</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
