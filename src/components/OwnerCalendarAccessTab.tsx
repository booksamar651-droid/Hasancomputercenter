import React, { useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  MessageCircle,
  Plus,
  Power,
  RotateCcw,
  Share2,
  ShieldCheck,
  Trash2,
  Unlock,
} from 'lucide-react';
import { CalendarLicenseKey, SiteData } from '../types/site';
import { DEFAULT_SITE_DATA } from '../data/defaultSiteData';
import {
  buildCalendarDemoMessage,
  buildCalendarShareMessage,
  buildWhatsAppShareUrl,
  buildWhatsAppUrl,
  copyTextToClipboard,
  generateUniqueLicenseCode,
  validateMasterCodeChange,
} from '../utils/siteStorage';
import { useLanguage } from '../i18n/LanguageContext';
import { interpolate } from '../i18n/translations';

interface OwnerCalendarAccessTabProps {
  siteData: SiteData;
  isCalendarUnlockedOnDevice: boolean;
  onUpdateSiteData: (next: SiteData) => void;
  onUnlockOnThisDevice: (code: string, siteDataOverride?: SiteData) => void;
  onLockOnThisDevice: () => void;
  onToast: (msg: string) => void;
}

export const OwnerCalendarAccessTab: React.FC<OwnerCalendarAccessTabProps> = ({
  siteData,
  isCalendarUnlockedOnDevice,
  onUpdateSiteData,
  onUnlockOnThisDevice,
  onLockOnThisDevice,
  onToast,
}) => {
  const { lang, t } = useLanguage();
  const ox = t.ownerExtra;
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [note, setNote] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Change Owner Master Code State
  const [showCurrentDisplay, setShowCurrentDisplay] = useState(false);
  const [currentMasterInput, setCurrentMasterInput] = useState('');
  const [newMasterInput, setNewMasterInput] = useState('');
  const [confirmMasterInput, setConfirmMasterInput] = useState('');
  const [showMasterFields, setShowMasterFields] = useState(false);
  const [masterError, setMasterError] = useState<string | null>(null);
  const [masterSuccess, setMasterSuccess] = useState<string | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const access = siteData.calendarAccess;
  const activeCount = access.licenseKeys.filter((k) => k.active).length;
  const defaultMasterCode = DEFAULT_SITE_DATA.calendarAccess.masterOwnerCode;
  const isCustomMasterCode =
    access.masterOwnerCode.trim().toUpperCase() !== defaultMasterCode.trim().toUpperCase();

  const updateAccess = (patch: Partial<SiteData['calendarAccess']>): SiteData => {
    const next: SiteData = {
      ...siteData,
      calendarAccess: {
        ...access,
        ...patch,
      },
    };
    onUpdateSiteData(next);
    return next;
  };

  const handleCopyText = async (id: string, text: string, label: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedId(id);
      onToast(label);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } else {
      onToast(ox.toastCopyFailed);
    }
  };

  const handleGenerateKey = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = buyerName.trim();
    const cleanedPhone = buyerPhone.replace(/\D/g, '');
    if (!cleanedName) {
      onToast(ox.toastEnterBuyerName);
      return;
    }

    const code = generateUniqueLicenseCode(
      access.licenseKeys.map((k) => k.code),
      new Date().getFullYear()
    );

    const newKey: CalendarLicenseKey = {
      id: `lic-${Date.now()}`,
      code,
      buyerName: cleanedName,
      buyerPhone: cleanedPhone,
      active: true,
      createdAt: new Date().toISOString(),
      note: note.trim() || undefined,
    };

    updateAccess({
      licenseKeys: [newKey, ...access.licenseKeys],
    });
    setBuyerName('');
    setBuyerPhone('');
    setNote('');
    onToast(interpolate(ox.toastGeneratedCode, { code }));
  };

  const toggleKeyActive = (id: string) => {
    const target = access.licenseKeys.find((k) => k.id === id);
    if (!target) return;
    updateAccess({
      licenseKeys: access.licenseKeys.map((k) =>
        k.id === id ? { ...k, active: !k.active } : k
      ),
    });
    onToast(
      interpolate(target.active ? ox.toastKeyOff : ox.toastKeyOn, {
        name: target.buyerName,
        code: target.code,
      })
    );
  };

  const setAllKeysActive = (active: boolean) => {
    if (access.licenseKeys.length === 0) return;
    updateAccess({
      licenseKeys: access.licenseKeys.map((k) => ({ ...k, active })),
    });
    onToast(
      interpolate(active ? ox.toastAllOn : ox.toastAllOff, {
        count: access.licenseKeys.length,
      })
    );
  };

  const handleUpdateMasterCode = (e: React.FormEvent) => {
    e.preventDefault();
    setMasterSuccess(null);
    const result = validateMasterCodeChange(
      currentMasterInput,
      newMasterInput,
      confirmMasterInput,
      access.masterOwnerCode,
      lang
    );
    if (!result.ok || !result.nextCode) {
      setMasterError(result.error || ox.toastMasterError);
      return;
    }

    const nextData = updateAccess({ masterOwnerCode: result.nextCode });
    onUnlockOnThisDevice(result.nextCode, nextData);
    setCurrentMasterInput('');
    setNewMasterInput('');
    setConfirmMasterInput('');
    setMasterError(null);
    setConfirmResetOpen(false);
    setMasterSuccess(ox.toastMasterUpdated);
    onToast(ox.toastMasterUpdated);
  };

  const handleResetDefaultMasterCode = () => {
    const nextData = updateAccess({ masterOwnerCode: defaultMasterCode });
    onUnlockOnThisDevice(defaultMasterCode, nextData);
    setCurrentMasterInput('');
    setNewMasterInput('');
    setConfirmMasterInput('');
    setMasterError(null);
    setConfirmResetOpen(false);
    const msg = interpolate(ox.toastMasterReset, { code: defaultMasterCode });
    setMasterSuccess(msg);
    onToast(msg);
  };

  const deleteKey = (id: string) => {
    const target = access.licenseKeys.find((k) => k.id === id);
    updateAccess({
      licenseKeys: access.licenseKeys.filter((k) => k.id !== id),
    });
    if (target) {
      onToast(interpolate(ox.toastDeletedCode, { code: target.code }));
    }
  };

  const buildBuyerWhatsAppHref = (item: CalendarLicenseKey) => {
    const targetPhone = item.buyerPhone || siteData.profile.phone;
    const country = targetPhone.length === 10 ? siteData.profile.whatsappCountryCode : '';
    const msg = buildCalendarShareMessage(
      siteData,
      {
        buyerName: item.buyerName,
        code: item.code,
      },
      lang
    );
    return buildWhatsAppUrl(country, targetPhone, msg);
  };

  const filteredKeys = access.licenseKeys.filter((k) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      k.code.toLowerCase().includes(q) ||
      k.buyerName.toLowerCase().includes(q) ||
      k.buyerPhone.includes(q) ||
      (k.note || '').toLowerCase().includes(q)
    );
  });

  const demoShareMessage = buildCalendarDemoMessage(siteData, lang);
  const demoWhatsAppHref = buildWhatsAppShareUrl(demoShareMessage);

  return (
    <div className="space-y-6">
      {/* Top Row: Free Access Toggle + Enable Demo Mode Toggle + Owner Quick Access */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Free Access for Everyone Toggle */}
        <div
          className={`rounded-xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
            access.freeForEveryone
              ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                {access.freeForEveryone ? (
                  <Unlock className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                ) : (
                  <Lock className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                )}
                <span>{t.ownerPanel.publicAccessTitle}</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {t.ownerPanel.publicAccessDesc}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={access.freeForEveryone}
              aria-label="Free Access for Everyone"
              onClick={() => {
                const next = !access.freeForEveryone;
                updateAccess({ freeForEveryone: next });
                onToast(next ? ox.toastFreeOn : ox.toastLockOn);
              }}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                access.freeForEveryone ? 'bg-emerald-700' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  access.freeForEveryone ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-semibold">
            <span
              className={`px-2 py-0.5 rounded-md ${
                access.freeForEveryone
                  ? 'bg-emerald-700 text-white'
                  : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
              }`}
            >
              {access.freeForEveryone ? ox.freeModeOn : ox.lockedModeOn}
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              {interpolate(ox.activeKeysLabel, {
                active: activeCount,
                total: access.licenseKeys.length,
              })}
            </span>
          </div>
        </div>

        {/* Enable Demo Mode Toggle */}
        <div
          className={`rounded-xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
            access.demoModeEnabled
              ? 'bg-amber-50/70 dark:bg-amber-950/25 border-amber-300 dark:border-amber-800'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                <Eye
                  className={`w-4 h-4 ${
                    access.demoModeEnabled
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-slate-400'
                  }`}
                />
                <span>{t.ownerPanel.demoCardTitle}</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {t.ownerPanel.demoCardDesc}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={access.demoModeEnabled}
              aria-label="Enable Demo Mode"
              onClick={() => {
                const next = !access.demoModeEnabled;
                updateAccess({ demoModeEnabled: next });
                onToast(next ? ox.toastDemoOn : ox.toastDemoOff);
              }}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                access.demoModeEnabled ? 'bg-amber-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  access.demoModeEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-semibold">
            <span
              className={`px-2 py-0.5 rounded-md ${
                access.demoModeEnabled
                  ? 'bg-amber-600 text-white'
                  : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {access.demoModeEnabled ? ox.demoModeOn : ox.demoModeOff}
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              {ox.demoLocksNote}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-amber-200/70 dark:border-amber-900/50">
            <button
              type="button"
              onClick={() =>
                handleCopyText(
                  'demo-link-card',
                  demoShareMessage,
                  ox.toastCopiedDemoLink
                )
              }
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-amber-400 dark:border-amber-700 bg-white dark:bg-slate-900 text-amber-900 dark:text-amber-200 text-[11px] font-semibold hover:bg-amber-100/70 dark:hover:bg-amber-950/60 cursor-pointer whitespace-nowrap"
            >
              {copiedId === 'demo-link-card' ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedId === 'demo-link-card' ? t.common.copied : t.ownerPanel.copyDemoLink}</span>
            </button>

            <a
              href={demoWhatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{t.ownerPanel.shareDemoWhatsApp}</span>
            </a>
          </div>
        </div>

        {/* Owner Master Code & Device Control */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-slate-100">
              <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span>{t.ownerPanel.masterCodeTitle}</span>
            </div>
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                isCalendarUnlockedOnDevice
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              {isCalendarUnlockedOnDevice ? t.ownerPanel.thisBrowserUnlocked : t.ownerPanel.thisBrowserLocked}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <input
                type={showCurrentDisplay ? 'text' : 'password'}
                dir="ltr"
                readOnly
                aria-label="Active Owner Master Code"
                value={access.masterOwnerCode}
                className="w-full h-9 pl-3 pr-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono-tabular text-sm font-bold uppercase text-slate-900 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={() => setShowCurrentDisplay((v) => !v)}
                aria-label={showCurrentDisplay ? 'Hide master code' : 'Show master code'}
                className="absolute end-1.5 top-1/2 -translate-y-1/2 h-6 w-6 flex items-center justify-center rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                {showCurrentDisplay ? (
                  <EyeOff className="w-3.5 h-3.5" />
                ) : (
                  <Eye className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
            <button
              type="button"
              onClick={() =>
                handleCopyText(
                  'master',
                  access.masterOwnerCode,
                  interpolate(ox.toastCopiedMaster, { code: access.masterOwnerCode })
                )
              }
              className="inline-flex items-center gap-1 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
            >
              {copiedId === 'master' ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedId === 'master' ? t.common.copied : t.common.copy}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                onUnlockOnThisDevice(access.masterOwnerCode);
                onToast(ox.toastDeviceUnlocked);
              }}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
            >
              <Unlock className="w-3.5 h-3.5" />
              <span>{t.ownerPanel.unlockForMe}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onLockOnThisDevice();
              }}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{t.ownerPanel.testLockScreen}</span>
            </button>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
            {t.ownerPanel.secretOwnerLink}{' '}
            <span dir="ltr" className="inline-block font-mono-tabular font-semibold text-emerald-700 dark:text-emerald-400">
              /?owner=true
            </span>{' '}
            {t.common.or}{' '}
            <span dir="ltr" className="inline-block font-mono-tabular font-semibold text-emerald-700 dark:text-emerald-400">
              /#owner
            </span>
          </p>
        </div>
      </div>

      {/* Security & Master Code (Change Owner Password) */}
      <form
        onSubmit={handleUpdateMasterCode}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span>{t.ownerPanel.securityTitle}</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.ownerPanel.securityDesc}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowMasterFields((v) => !v)}
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            {showMasterFields ? (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                <span>{t.ownerPanel.hideCodes}</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" />
                <span>{t.ownerPanel.showCodes}</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
          <div className="space-y-1">
            <label
              htmlFor="current-master-code"
              className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400"
            >
              {t.ownerPanel.currentMasterLabel}
            </label>
            <input
              id="current-master-code"
              type={showMasterFields ? 'text' : 'password'}
              dir="ltr"
              autoComplete="off"
              value={currentMasterInput}
              onChange={(e) => {
                setCurrentMasterInput(e.target.value.toUpperCase());
                if (masterError) setMasterError(null);
                if (masterSuccess) setMasterSuccess(null);
              }}
              placeholder={t.ownerPanel.currentMasterLabel}
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono-tabular text-xs sm:text-sm font-semibold uppercase text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="new-master-code"
              className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400"
            >
              {t.ownerPanel.newMasterLabel}
            </label>
            <input
              id="new-master-code"
              type={showMasterFields ? 'text' : 'password'}
              dir="ltr"
              autoComplete="new-password"
              value={newMasterInput}
              onChange={(e) => {
                setNewMasterInput(e.target.value.toUpperCase());
                if (masterError) setMasterError(null);
                if (masterSuccess) setMasterSuccess(null);
              }}
              placeholder="e.g. HCC-SECRET-2027"
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono-tabular text-xs sm:text-sm font-semibold uppercase text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="confirm-master-code"
              className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400"
            >
              {t.ownerPanel.confirmMasterLabel}
            </label>
            <input
              id="confirm-master-code"
              type={showMasterFields ? 'text' : 'password'}
              dir="ltr"
              autoComplete="new-password"
              value={confirmMasterInput}
              onChange={(e) => {
                setConfirmMasterInput(e.target.value.toUpperCase());
                if (masterError) setMasterError(null);
                if (masterSuccess) setMasterSuccess(null);
              }}
              placeholder={t.ownerPanel.confirmMasterLabel}
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono-tabular text-xs sm:text-sm font-semibold uppercase text-slate-900 dark:text-slate-100"
            />
          </div>

          <button
            type="submit"
            className="h-10 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Lock className="w-4 h-4" />
            <span>{t.ownerPanel.updateMasterBtn}</span>
          </button>
        </div>

        {masterError && (
          <div
            role="alert"
            className="px-3.5 py-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-medium text-rose-700 dark:text-rose-300 font-bengali"
          >
            {masterError}
          </div>
        )}

        {masterSuccess && (
          <div
            role="status"
            className="px-3.5 py-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-800 dark:text-emerald-300 font-bengali flex items-center gap-2"
          >
            <Check className="w-4 h-4 shrink-0" />
            <span>{masterSuccess}</span>
          </div>
        )}

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {isCustomMasterCode ? ox.statusCustomMaster : ox.statusDefaultMaster}
          </span>

          {!confirmResetOpen ? (
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 hover:text-amber-700 dark:text-slate-400 dark:hover:text-amber-300 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.ownerPanel.resetDefaultCode}</span>
            </button>
          ) : (
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="text-[11px] text-amber-800 dark:text-amber-300 font-medium">
                {interpolate(ox.confirmResetMasterPrompt, { code: defaultMasterCode })}
              </span>
              <button
                type="button"
                onClick={handleResetDefaultMasterCode}
                className="h-7 px-2.5 rounded-md bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-semibold cursor-pointer"
              >
                {ox.confirmResetMasterYes}
              </button>
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="h-7 px-2.5 rounded-md border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {t.common.cancel}
              </button>
            </div>
          )}
        </div>
      </form>

      {/* Generate New Access Code Form */}
      <form
        onSubmit={handleGenerateKey}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 font-bengali">
            <Plus className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <span>{t.ownerPanel.generateKeyTitle}</span>
          </h2>
          <span dir="ltr" className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400">
            Format: HCC-{new Date().getFullYear()}-XXXX
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            required
            value={buyerName}
            onChange={(e) => setBuyerName(e.target.value)}
            placeholder={ox.buyerNamePlaceholder}
            className="h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
          />
          <input
            type="tel"
            dir="ltr"
            value={buyerPhone}
            onChange={(e) => setBuyerPhone(e.target.value.replace(/\D/g, ''))}
            placeholder={ox.buyerPhonePlaceholder}
            className="h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm font-mono-tabular"
          />
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={ox.notePlaceholder}
            className="h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
          />
          <button
            type="submit"
            className="h-10 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <KeyRound className="w-4 h-4" />
            <span>{ox.generateCodeBtn}</span>
          </button>
        </div>
      </form>

      {/* License Keys Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {interpolate(ox.generatedKeysTitle, { count: access.licenseKeys.length })}
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {ox.generatedKeysDesc}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                handleCopyText(
                  'public-share',
                  buildCalendarShareMessage(siteData, undefined, lang),
                  ox.toastCopiedShareLink
                )
              }
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-900/60 cursor-pointer whitespace-nowrap"
            >
              {copiedId === 'public-share' ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Share2 className="w-3.5 h-3.5" />
              )}
              <span>{t.ownerPanel.copyPublicShareLink}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                handleCopyText(
                  'demo-link-header',
                  demoShareMessage,
                  ox.toastCopiedDemoLink
                )
              }
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 text-xs font-semibold hover:bg-amber-100 dark:hover:bg-amber-900/60 cursor-pointer whitespace-nowrap"
            >
              {copiedId === 'demo-link-header' ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Eye className="w-3.5 h-3.5" />
              )}
              <span>{t.ownerPanel.copyDemoLink}</span>
            </button>

            <a
              href={demoWhatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{t.ownerPanel.shareDemoWhatsApp}</span>
            </a>

            {access.licenseKeys.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => setAllKeysActive(false)}
                  title="Disable all buyer license keys (Owner Master Code stays active)"
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 text-xs font-semibold hover:bg-rose-100 dark:hover:bg-rose-900/60 cursor-pointer whitespace-nowrap"
                >
                  <Power className="w-3.5 h-3.5" />
                  <span>{t.ownerPanel.disableAllUsers}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAllKeysActive(true)}
                  title="Enable all buyer license keys"
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-900/60 cursor-pointer whitespace-nowrap"
                >
                  <Power className="w-3.5 h-3.5" />
                  <span>{t.ownerPanel.enableAllUsers}</span>
                </button>

                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={ox.searchPlaceholder}
                  className="h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs w-full sm:w-56"
                />
              </>
            )}
          </div>
        </div>

        {filteredKeys.length === 0 ? (
          <div className="px-4 py-10 text-center space-y-1.5">
            <KeyRound className="w-7 h-7 text-slate-300 dark:text-slate-700 mx-auto" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
              {access.licenseKeys.length === 0 ? ox.emptyNoKeys : ox.emptyNoMatch}
            </p>
            <p className="text-xs text-slate-400">
              {ox.emptyHint}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  <th className="py-2.5 px-4 whitespace-nowrap">{ox.colCode}</th>
                  <th className="py-2.5 px-4">{ox.colBuyerPhone}</th>
                  <th className="py-2.5 px-4">{ox.colStatus}</th>
                  <th className="py-2.5 px-4 text-end whitespace-nowrap">{ox.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredKeys.map((item) => {
                  const dateLabel = new Date(item.createdAt).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  });
                  return (
                    <tr
                      key={item.id}
                      className={!item.active ? 'bg-slate-50/70 dark:bg-slate-950/30 opacity-75' : ''}
                    >
                      <td className="py-3 px-4 align-top whitespace-nowrap">
                        <div className="font-mono-tabular font-bold text-slate-900 dark:text-slate-100" dir="ltr">
                          {item.code}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{dateLabel}</div>
                      </td>
                      <td className="py-3 px-4 align-top min-w-[160px]">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {item.buyerName}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                          <span dir="ltr">{item.buyerPhone || ox.noPhoneAdded}</span>
                          {item.note ? ` · ${item.note}` : ''}
                        </div>
                      </td>
                      <td className="py-3 px-4 align-middle whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={item.active}
                            aria-label={`${item.buyerName} (${item.code}) access ${item.active ? 'ON' : 'OFF'}`}
                            title={item.active ? ox.toggleOffTitle : ox.toggleOnTitle}
                            onClick={() => toggleKeyActive(item.id)}
                            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                              item.active
                                ? 'bg-emerald-600 hover:bg-emerald-700'
                                : 'bg-rose-600 hover:bg-rose-700'
                            }`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                                item.active ? 'translate-x-6' : 'translate-x-1'
                              }`}
                            />
                          </button>
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold tracking-wide ${
                              item.active
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                            }`}
                          >
                            {item.active ? ox.statusOn : ox.statusOff}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 align-top text-end whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyText(
                                item.id,
                                item.code,
                                interpolate(ox.toastCopiedCode, { code: item.code })
                              )
                            }
                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            {copiedId === item.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            <span>{t.common.copy}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleCopyText(
                                `share-${item.id}`,
                                buildCalendarShareMessage(
                                  siteData,
                                  {
                                    buyerName: item.buyerName,
                                    code: item.code,
                                  },
                                  lang
                                ),
                                interpolate(ox.toastCopiedBuyerLink, { name: item.buyerName })
                              )
                            }
                            title="Copy direct /?tab=calendar link with Access Code"
                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 cursor-pointer"
                          >
                            {copiedId === `share-${item.id}` ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Share2 className="w-3.5 h-3.5" />
                            )}
                            <span>{ox.shareLinkBtn}</span>
                          </button>

                          <a
                            href={buildBuyerWhatsAppHref(item)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>{ox.sendWhatsAppBtn}</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => deleteKey(item.id)}
                            aria-label={`Delete ${item.code}`}
                            className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Important Static Hosting Note */}
      <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/25 px-4 py-3 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
        <strong>{ox.staticNotePrefix}</strong> {ox.staticNoteBody}
      </div>
    </div>
  );
};
