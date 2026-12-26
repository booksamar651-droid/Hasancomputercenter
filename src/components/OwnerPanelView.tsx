import React, { useRef, useState } from 'react';
import {
  Check,
  Cloud,
  CloudOff,
  Crown,
  Download,
  Globe,
  Home,
  Lock,
  LogOut,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  CourseItem,
  PricingMode,
  RegisteredUserAccount,
  SiteData,
  WebsiteCustomizationOption,
} from '../types/site';
import {
  DEFAULT_SITE_DATA,
  STUDIO_IMAGES,
} from '../data/defaultSiteData';
import { OwnerCalendarAccessTab } from './OwnerCalendarAccessTab';
import { OwnerDesignsTab } from './OwnerDesignsTab';
import { OwnerBannersTab } from './OwnerBannersTab';
import { OwnerUsersTab } from './OwnerUsersTab';
import { useLanguage } from '../i18n/LanguageContext';

interface OwnerPanelViewProps {
  siteData: SiteData;
  users?: RegisteredUserAccount[];
  vipPassActive: boolean;
  isOwner?: boolean;
  isCloudAdmin?: boolean;
  cloudAdminEmail?: string | null;
  isCloudSyncing?: boolean;
  isCalendarUnlockedOnDevice: boolean;
  onUpdateSiteData: (next: SiteData) => boolean;
  onConnectCloudAdmin?: () => void;
  onSyncAllToCloud?: () => void;
  onToggleUserCalendarAccess?: (userId: string, nextValue: boolean) => void;
  onToggleUserPaidDesignsAccess?: (userId: string, nextValue: boolean) => void;
  onDeleteUser?: (userId: string) => void;
  onToggleVipPass: (active: boolean) => void;
  onUnlockCalendarOnDevice: (code: string, siteDataOverride?: SiteData) => void;
  onLockCalendarOnDevice: () => void;
  onGoHome?: () => void;
  onLogoutOwner?: () => void;
  onToast: (msg: string) => void;
}

type OwnerTab = 'license' | 'users' | 'banners' | 'designs' | 'website' | 'courses' | 'profile';

export const OwnerPanelView: React.FC<OwnerPanelViewProps> = ({
  siteData,
  users = [],
  vipPassActive,
  isOwner = false,
  isCloudAdmin = false,
  cloudAdminEmail = null,
  isCloudSyncing = false,
  isCalendarUnlockedOnDevice,
  onUpdateSiteData,
  onConnectCloudAdmin,
  onSyncAllToCloud,
  onToggleUserCalendarAccess,
  onToggleUserPaidDesignsAccess,
  onDeleteUser,
  onToggleVipPass,
  onUnlockCalendarOnDevice,
  onLockCalendarOnDevice,
  onGoHome,
  onLogoutOwner,
  onToast,
}) => {
  const { lang, t } = useLanguage();
  const ox = t.ownerExtra;
  const [tab, setTab] = useState<OwnerTab>('license');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Branding / Website Name draft state (synced whenever profile changes)
  const [brandNameDraft, setBrandNameDraft] = useState(siteData.profile.centerName);
  const [websiteTitleDraft, setWebsiteTitleDraft] = useState(
    siteData.profile.websiteTitle || siteData.profile.centerName
  );
  React.useEffect(() => {
    setBrandNameDraft(siteData.profile.centerName);
    setWebsiteTitleDraft(siteData.profile.websiteTitle || siteData.profile.centerName);
  }, [siteData.profile.centerName, siteData.profile.websiteTitle]);

  const handleSaveBranding = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwner) {
      onToast(ox.toastOwnerOnlyBlocked);
      return;
    }
    const cleanName = brandNameDraft.trim();
    const cleanTitle = websiteTitleDraft.trim();
    if (!cleanName) {
      onToast(ox.toastBrandEmpty);
      return;
    }
    const ok = onUpdateSiteData({
      ...siteData,
      profile: {
        ...siteData.profile,
        centerName: cleanName,
        websiteTitle: cleanTitle || cleanName,
      },
    });
    if (ok) {
      onToast(ox.toastBrandSaved);
    }
  };

  const guardOwnerProfileChange = (next: SiteData) => {
    if (!isOwner) {
      onToast(ox.toastOwnerOnlyBlocked);
      return;
    }
    onUpdateSiteData(next);
  };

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
          onUpdateSiteData({
            ...parsed,
            calendarAccess: parsed.calendarAccess ?? siteData.calendarAccess,
          });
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
            {t.ownerPanel.eyebrow}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-50">
            {t.ownerPanel.title}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {t.ownerPanel.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onGoHome && (
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-xs font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 cursor-pointer whitespace-nowrap"
            >
              <Home className="w-3.5 h-3.5" />
              <span>{t.common.home}</span>
            </button>
          )}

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
            <span>{vipPassActive ? t.ownerPanel.vipOn : t.ownerPanel.vipPreview}</span>
          </button>

          <button
            type="button"
            onClick={handleBackupJson}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.ownerPanel.backupJson}</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{t.ownerPanel.restore}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportJson}
            className="hidden"
          />

          {onLogoutOwner && (
            <button
              type="button"
              onClick={onLogoutOwner}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-xs font-semibold text-rose-800 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/60 cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.ownerPanel.logout}</span>
            </button>
          )}
        </div>
      </div>

      {/* Cross-Device Cloud Sync Banner */}
      <div
        className={`rounded-xl border px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          isCloudAdmin
            ? 'bg-emerald-50/80 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-800'
            : 'bg-amber-50/85 dark:bg-amber-950/35 border-amber-300 dark:border-amber-800'
        }`}
      >
        <div className="flex items-start sm:items-center gap-2.5 min-w-0">
          {isCloudAdmin ? (
            <Cloud className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5 sm:mt-0" />
          ) : (
            <CloudOff className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
          )}
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
              {isCloudAdmin
                ? lang === 'bn'
                  ? 'ক্লাউড সিঙ্ক চালু আছে (সব মোবাইলে কাজ করবে)'
                  : lang === 'ur'
                    ? 'کلاؤڈ سنک فعال ہے (تمام موبائل پر کام کرے گا)'
                    : lang === 'ar'
                      ? 'المزامنة السحابية مفعلة (يعمل على جميع الهواتف)'
                      : 'Cloud Sync Active (Works on All Mobiles)'
                : lang === 'bn'
                  ? 'অন্য মোবাইলে Access Code কাজ করাতে Cloud Sync চালু করুন'
                  : lang === 'ur'
                    ? 'دوسرے موبائل پر Access Code چلانے کے لیے Cloud Sync آن کریں'
                    : lang === 'ar'
                      ? 'فعّل المزامنة السحابية لكي تعمل رموز الوصول على الهواتف الأخرى'
                      : 'Connect Cloud Sync so Access Codes work on all mobiles'}
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
              {isCloudAdmin
                ? `${cloudAdminEmail || ''} · ${
                    lang === 'bn'
                      ? 'সব নতুন কোড, মাস্টার কোড ও পরিবর্তন অটোমেটিক ক্লাউডে সেভ হচ্ছে।'
                      : 'All new codes, master code, banners & settings auto-sync to cloud.'
                  }`
                : lang === 'bn'
                  ? 'একবার মালিকের Google অ্যাকাউন্ট দিয়ে কানেক্ট করে "Sync to Cloud" চাপুন।'
                  : 'Sign in once with the owner Google account and push your local codes to cloud.'}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isCloudAdmin ? (
            <button
              type="button"
              disabled={isCloudSyncing}
              onClick={onSyncAllToCloud}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              <Cloud className="w-3.5 h-3.5" />
              <span>
                {isCloudSyncing
                  ? lang === 'bn'
                    ? 'সিঙ্ক হচ্ছে...'
                    : 'Syncing...'
                  : lang === 'bn'
                    ? 'সব ডেটা ক্লাউডে সিঙ্ক করুন'
                    : 'Sync Local Data to Cloud'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              disabled={isCloudSyncing}
              onClick={onConnectCloudAdmin}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              <Cloud className="w-3.5 h-3.5" />
              <span>
                {lang === 'bn'
                  ? 'Connect Cloud Sync (Google)'
                  : 'Connect Cloud Sync (Google)'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-3">
        {(
          [
            {
              id: 'license',
              label: `${t.ownerPanel.tabLicense} (${siteData.calendarAccess.licenseKeys.filter((k) => k.active).length})`,
            },
            {
              id: 'users',
              label: `${t.userAuth.ownerTabUsers} (${users.length})`,
            },
            { id: 'banners', label: t.banners.tabBanners },
            { id: 'designs', label: `${t.ownerPanel.tabDesigns} (${siteData.designs.length})` },
            { id: 'website', label: t.ownerPanel.tabWebsite },
            { id: 'courses', label: `${t.ownerPanel.tabCourses} (${siteData.courses.length})` },
            { id: 'profile', label: t.ownerPanel.tabProfile },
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

      {/* TAB 0: CALENDAR ACCESS / LICENSE KEYS */}
      {tab === 'license' && (
        <OwnerCalendarAccessTab
          siteData={siteData}
          isCalendarUnlockedOnDevice={isCalendarUnlockedOnDevice}
          onUpdateSiteData={onUpdateSiteData}
          onUnlockOnThisDevice={onUnlockCalendarOnDevice}
          onLockOnThisDevice={onLockCalendarOnDevice}
          onToast={onToast}
        />
      )}

      {/* TAB: REGISTERED USERS & OWNER APPROVAL */}
      {tab === 'users' && (
        <OwnerUsersTab
          users={users}
          isOwner={isOwner}
          onToggleCalendarAccess={(id, next) => onToggleUserCalendarAccess?.(id, next)}
          onTogglePaidDesignsAccess={(id, next) => onToggleUserPaidDesignsAccess?.(id, next)}
          onDeleteUser={(id) => onDeleteUser?.(id)}
          onToast={onToast}
        />
      )}

      {/* TAB: ALL BANNERS & AD SLIDER */}
      {tab === 'banners' && (
        <OwnerBannersTab
          siteData={siteData}
          isOwner={isOwner}
          onUpdateSiteData={onUpdateSiteData}
          onToast={onToast}
        />
      )}

      {/* TAB 1: DESIGNS FREE / PAID, IMAGE & CDR MANAGER */}
      {tab === 'designs' && (
        <OwnerDesignsTab
          siteData={siteData}
          isOwner={isOwner}
          onUpdateSiteData={onUpdateSiteData}
          onToast={onToast}
        />
      )}

      {/* TAB 2: WEBSITE PACKAGE & FREE/PAID CUSTOMIZATION RULES */}
      {tab === 'website' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {t.ownerPanel.websitePkgTitle}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {ox.websiteStatusLabel}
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
                  {ox.websitePriceLabel}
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
                  {ox.vipCodeLabel}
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
                  <span>{ox.allDesignsFreeLabel}</span>
                </label>
              </div>
            </div>
          </div>

          {/* Customization Options (Free vs Paid) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {t.ownerPanel.websiteAddonsTitle}
            </h2>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {siteData.websitePackage.customizationOptions.map((opt) => (
                <div
                  key={opt.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {lang === 'bn' ? opt.titleBn : opt.titleEn}
                    </div>
                    {lang === 'bn' && opt.titleEn !== opt.titleBn && (
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {opt.titleEn}
                      </div>
                    )}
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
                placeholder={ox.addonTitleEnPh}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
              <input
                type="text"
                value={newOptTitleBn}
                onChange={(e) => setNewOptTitleBn(e.target.value)}
                placeholder={ox.addonTitleBnPh}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
              <select
                value={newOptMode}
                onChange={(e) => setNewOptMode(e.target.value as PricingMode)}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              >
                <option value="free">{t.common.free}</option>
                <option value="paid">{t.common.paid}</option>
              </select>
              <input
                type="number"
                min={0}
                disabled={newOptMode === 'free'}
                value={newOptPrice}
                onChange={(e) => setNewOptPrice(e.target.value)}
                placeholder={ox.colPrice}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs tabular-nums disabled:opacity-45"
              />
              <button
                type="submit"
                className="h-9 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
              >
                {ox.addOptionBtn}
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
              {t.ownerPanel.addNewCourse}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                required
                value={newCrsTitleEn}
                onChange={(e) => setNewCrsTitleEn(e.target.value)}
                placeholder={ox.courseTitleEnPh}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
              <input
                type="text"
                value={newCrsTitleBn}
                onChange={(e) => setNewCrsTitleBn(e.target.value)}
                placeholder={ox.courseTitleBnPh}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
              <input
                type="text"
                value={newCrsDuration}
                onChange={(e) => setNewCrsDuration(e.target.value)}
                placeholder={ox.courseDurationPh}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
              <div className="flex gap-2">
                <select
                  value={newCrsMode}
                  onChange={(e) => setNewCrsMode(e.target.value as PricingMode)}
                  className="h-9 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                >
                  <option value="paid">{t.common.paid}</option>
                  <option value="free">{t.common.free}</option>
                </select>
                <input
                  type="number"
                  min={0}
                  disabled={newCrsMode === 'free'}
                  value={newCrsFee}
                  onChange={(e) => setNewCrsFee(e.target.value)}
                  placeholder={ox.colPrice}
                  className="flex-1 h-9 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs tabular-nums disabled:opacity-45"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
              <input
                type="text"
                value={newCrsTools}
                onChange={(e) => setNewCrsTools(e.target.value)}
                placeholder={ox.courseToolsPh}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
              <input
                type="text"
                value={newCrsTopics}
                onChange={(e) => setNewCrsTopics(e.target.value)}
                placeholder={ox.courseTopicsPh}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
              <button
                type="submit"
                className="h-9 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
              >
                {ox.addCourseBtn}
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
                    {lang === 'bn' ? c.titleBn : c.titleEn}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {c.duration}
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

      {/* TAB 4: CENTER PROFILE, WEBSITE NAME & RESET */}
      {tab === 'profile' && (
        <div className="space-y-5">
          {/* Website Name / Browser Title Card */}
          <form
            onSubmit={handleSaveBranding}
            className="bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/60 rounded-xl p-5 sm:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                    {ox.brandingCardTitle}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    {ox.brandingCardDesc}
                  </p>
                </div>
              </div>
              {!isOwner && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-[11px] font-semibold">
                  <Lock className="w-3 h-3" />
                  <span>Owner Only</span>
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {ox.websiteNameLabel}
                </label>
                <input
                  type="text"
                  value={brandNameDraft}
                  disabled={!isOwner}
                  onChange={(e) => {
                    const val = e.target.value;
                    const prevTrimmed = brandNameDraft.trim();
                    setBrandNameDraft(val);
                    if (!websiteTitleDraft.trim() || websiteTitleDraft.trim() === prevTrimmed) {
                      setWebsiteTitleDraft(val);
                    }
                  }}
                  placeholder={t.ownerPanel.centerNameLabel}
                  className="w-full h-10 px-3 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-white dark:bg-slate-950 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-60"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {ox.websiteTitleLabel}
                </label>
                <input
                  type="text"
                  value={websiteTitleDraft}
                  disabled={!isOwner}
                  onChange={(e) => setWebsiteTitleDraft(e.target.value)}
                  placeholder={brandNameDraft || t.ownerPanel.centerNameLabel}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-60"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isOwner ? ox.websiteTitleHint : ox.brandingOwnerOnlyNote}
              </p>
              <button
                type="submit"
                disabled={!isOwner}
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Check className="w-4 h-4" />
                <span>{ox.saveBrandBtn}</span>
              </button>
            </div>
          </form>

          {/* Existing Center Profile Fields */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {t.ownerPanel.centerNameLabel}
                </label>
                <input
                  type="text"
                  value={siteData.profile.centerName}
                  disabled={!isOwner}
                  onChange={(e) => {
                    const nextName = e.target.value;
                    const wasSynced =
                      !siteData.profile.websiteTitle ||
                      siteData.profile.websiteTitle === siteData.profile.centerName;
                    guardOwnerProfileChange({
                      ...siteData,
                      profile: {
                        ...siteData.profile,
                        centerName: nextName,
                        ...(wasSynced ? { websiteTitle: nextName } : {}),
                      },
                    });
                  }}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm disabled:opacity-60"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {t.ownerPanel.directorNameLabel}
                </label>
                <input
                  type="text"
                  value={siteData.profile.directorName}
                  disabled={!isOwner}
                  onChange={(e) =>
                    guardOwnerProfileChange({
                      ...siteData,
                      profile: { ...siteData.profile, directorName: e.target.value },
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm disabled:opacity-60"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {ox.directorSubtitleLabel}
                </label>
                <input
                  type="text"
                  value={siteData.profile.directorTitle}
                  disabled={!isOwner}
                  onChange={(e) =>
                    guardOwnerProfileChange({
                      ...siteData,
                      profile: { ...siteData.profile, directorTitle: e.target.value },
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm disabled:opacity-60"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {ox.mobileWhatsAppLabel}
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={siteData.profile.phone}
                  disabled={!isOwner}
                  onChange={(e) =>
                    guardOwnerProfileChange({
                      ...siteData,
                      profile: {
                        ...siteData.profile,
                        phone: e.target.value.replace(/\D/g, ''),
                      },
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono-tabular disabled:opacity-60"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {ox.centerTaglineLabel}
                </label>
                <input
                  type="text"
                  disabled={!isOwner}
                  value={lang === 'bn' ? siteData.profile.taglineBn : siteData.profile.taglineEn}
                  onChange={(e) =>
                    guardOwnerProfileChange({
                      ...siteData,
                      profile:
                        lang === 'bn'
                          ? { ...siteData.profile, taglineBn: e.target.value }
                          : { ...siteData.profile, taglineEn: e.target.value },
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm disabled:opacity-60"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {ox.autoSaveNote}
              </span>
              <button
                type="button"
                disabled={!isOwner}
                onClick={() => {
                  if (!isOwner) {
                    onToast(ox.toastOwnerOnlyBlocked);
                    return;
                  }
                  onUpdateSiteData(DEFAULT_SITE_DATA);
                  onToast(ox.toastResetCatalog);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 disabled:opacity-50 text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{ox.resetCatalogBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
