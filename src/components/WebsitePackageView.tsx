import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Crown,
  KeyRound,
  MessageCircle,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import { SiteData, SiteSection } from '../types/site';
import { buildWhatsAppUrl, getBannersConfig } from '../utils/siteStorage';
import { useLanguage } from '../i18n/LanguageContext';
import { interpolate } from '../i18n/translations';

interface WebsitePackageViewProps {
  siteData: SiteData;
  vipPassActive: boolean;
  isOwner?: boolean;
  onToggleVipPass: (active: boolean) => void;
  onNavigate: (section: SiteSection) => void;
  onToast: (msg: string) => void;
}

export const WebsitePackageView: React.FC<WebsitePackageViewProps> = ({
  siteData,
  vipPassActive,
  isOwner = false,
  onToggleVipPass,
  onNavigate,
  onToast,
}) => {
  const { t, lang } = useLanguage();
  const { profile, websitePackage, designs } = siteData;
  const websiteBanner = getBannersConfig(siteData).pageBanners.website;

  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>(() =>
    websitePackage.customizationOptions
      .filter((opt) => opt.pricingMode === 'free')
      .map((opt) => opt.id)
  );
  const [buyerName, setBuyerName] = useState('');
  const [buyerCenter, setBuyerCenter] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerNotes, setBuyerNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [vipInput, setVipInput] = useState('');
  const [vipError, setVipError] = useState<string | null>(null);

  const toggleAddOn = (id: string) => {
    setSelectedAddOnIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const basePrice = websitePackage.pricingMode === 'free' ? 0 : websitePackage.price;

  const selectedAddOns = useMemo(
    () =>
      websitePackage.customizationOptions.filter((opt) =>
        selectedAddOnIds.includes(opt.id)
      ),
    [websitePackage.customizationOptions, selectedAddOnIds]
  );

  const addOnTotal = useMemo(
    () =>
      selectedAddOns.reduce(
        (sum, opt) => sum + (opt.pricingMode === 'paid' ? opt.price : 0),
        0
      ),
    [selectedAddOns]
  );

  const grandTotal = basePrice + addOnTotal;
  const freeDesignCount = websitePackage.allDesignsFreeForBuyers
    ? designs.length
    : designs.filter((d) => d.includedInWebsitePass || d.pricingMode === 'free').length;

  const handleOrderWebsite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim() || !buyerPhone.trim()) {
      setFormError('Please enter your name and mobile number.');
      return;
    }
    setFormError(null);

    const addOnLines =
      selectedAddOns.length > 0
        ? selectedAddOns
            .map(
              (a) =>
                `- ${a.titleEn} (${a.pricingMode === 'free' ? 'FREE' : `₹${a.price}`})`
            )
            .join('\n')
        : '- Standard Setup';

    const message = [
      `Assalamu Alaikum ${profile.directorName},`,
      `I want to buy the *${websitePackage.titleEn}*.`,
      '',
      `Buyer Name: ${buyerName.trim()}`,
      `Center / Shop Name: ${buyerCenter.trim() || 'Not specified'}`,
      `Mobile: ${buyerPhone.trim()}`,
      '',
      `Base Package: ${basePrice === 0 ? 'FREE' : `₹${basePrice}`}`,
      `Selected Customizations:`,
      addOnLines,
      `Estimated Total: ${grandTotal === 0 ? 'FREE' : `₹${grandTotal}`}`,
      buyerNotes.trim() ? `\nNotes: ${buyerNotes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const url = buildWhatsAppUrl(
      profile.whatsappCountryCode,
      profile.phone,
      message
    );
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    onToast('Opening WhatsApp with your website order details.');
  };

  const handleActivateVip = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      vipInput.trim().toUpperCase() ===
      websitePackage.vipAccessCode.trim().toUpperCase()
    ) {
      setVipError(null);
      onToggleVipPass(true);
      setVipInput('');
      onToast('Website Buyer VIP Pass activated! Included designs are now FREE.');
    } else {
      setVipError(
        `Invalid code. Use the Website Buyer code (Demo code: ${websitePackage.vipAccessCode}).`
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{t.common.backToHome}</span>
        </button>
      </div>

      {/* Top Hero Card */}
      <section className="relative rounded-2xl overflow-hidden bg-emerald-950 text-emerald-50 border border-emerald-900 p-6 sm:p-10">
        {websiteBanner.enabled && websiteBanner.imageUrl && (
          <>
            <img
              src={websiteBanner.imageUrl}
              alt={websiteBanner.heading.trim() || websitePackage.titleEn}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                backgroundColor: `rgba(2, 44, 34, ${Math.min(85, websiteBanner.overlayOpacity) / 100})`,
              }}
            />
          </>
        )}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-amber-300">
              <Crown className="w-4 h-4" />
              <span>{t.store.websitePkgHeroEyebrow}</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">
              {websiteBanner.heading.trim() ||
                (lang === 'bn' ? websitePackage.titleBn : websitePackage.titleEn)}
            </h1>
            <p className="text-sm sm:text-base text-emerald-100/90 leading-relaxed">
              {websiteBanner.subtitle.trim() || websitePackage.tagline}
            </p>

            <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-emerald-100">
              {websitePackage.includedFeatures.map((feat) => (
                <div key={feat} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Buyer VIP Pass Box */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-xl bg-white/10 border border-emerald-800 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                  {t.store.websitePriceLabel}
                </span>
                <span className="text-xs text-emerald-200">
                  {interpolate(t.uiExtra.websiteFreeDesignsUnlocked, { count: freeDesignCount })}
                </span>
              </div>
              <div className="flex items-baseline gap-3">
                <span className="text-4xl font-bold tabular-nums text-white">
                  {basePrice === 0 ? 'FREE' : `₹${basePrice}`}
                </span>
                {basePrice > 0 && websitePackage.originalPrice > basePrice && (
                  <span className="text-base line-through tabular-nums text-emerald-300/70">
                    ₹{websitePackage.originalPrice}
                  </span>
                )}
              </div>
              <p className="text-xs text-emerald-100/80">
                {websitePackage.allDesignsFreeForBuyers
                  ? t.uiExtra.websiteAllDesignsNote
                  : t.uiExtra.websiteSelectedDesignsNote}
              </p>
            </div>

            {/* VIP Access Activation */}
            <div className="rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 p-5 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <KeyRound className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  <span>{t.store.websiteVipTitle}</span>
                </div>
                {vipPassActive && (
                  <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    Active
                  </span>
                )}
              </div>

              {vipPassActive ? (
                <div className="space-y-3">
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {t.uiExtra.websiteVipActiveDesc}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigate('designs')}
                      className="flex-1 py-2 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      Open Free Designs
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onToggleVipPass(false);
                        onToast('VIP Pass deactivated.');
                      }}
                      className="py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      Deactivate
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleActivateVip} className="space-y-2.5">
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {t.uiExtra.websiteVipPromptPrefix} ({t.uiExtra.websiteDemoCodeLabel}{' '}
                    <strong className="font-mono-tabular text-emerald-700 dark:text-emerald-400" dir="ltr">
                      {websitePackage.vipAccessCode}
                    </strong>
                    )
                  </p>
                  {vipError && (
                    <p className="text-xs text-rose-600 dark:text-rose-400">{vipError}</p>
                  )}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={vipInput}
                      onChange={(e) => setVipInput(e.target.value)}
                      placeholder={websitePackage.vipAccessCode}
                      className="flex-1 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono-tabular uppercase"
                    />
                    <button
                      type="submit"
                      className="px-3.5 h-9 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      {t.common.unlock}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Customization Options (Free / Paid) + WhatsApp Order Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {t.store.websiteCustomizeTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Select what you want customized for your website setup.
              </p>
            </div>
            {isOwner && (
              <button
                type="button"
                onClick={() => onNavigate('owner')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline shrink-0 cursor-pointer"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Edit Free/Paid</span>
              </button>
            )}
          </div>

          <div className="space-y-3">
            {websitePackage.customizationOptions.map((opt) => {
              const checked = selectedAddOnIds.includes(opt.id);
              const isFree = opt.pricingMode === 'free';
              return (
                <label
                  key={opt.id}
                  className={`flex items-start justify-between gap-4 p-4 rounded-xl border cursor-pointer transition-colors ${
                    checked
                      ? 'border-emerald-600 bg-emerald-50/40 dark:bg-emerald-950/20'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAddOn(opt.id)}
                      className="mt-1 w-4 h-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                    />
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {opt.titleEn}
                      </div>
                      {lang === 'bn' && (
                        <div className="text-xs text-emerald-700 dark:text-emerald-400 font-bengali">
                          {opt.titleBn}
                        </div>
                      )}
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                        {opt.description}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`text-sm font-bold tabular-nums ${
                        isFree
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {isFree ? 'FREE' : `+₹${opt.price}`}
                    </span>
                  </div>
                </label>
              );
            })}
          </div>
        </section>

        {/* Direct WhatsApp Website Order Form */}
        <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 text-xs font-semibold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            <span>Direct WhatsApp Setup Order</span>
          </div>
          <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">
            {t.store.websiteOrderTitle}
          </h2>

          <form onSubmit={handleOrderWebsite} className="mt-4 space-y-3.5">
            {formError && (
              <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
                {formError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.store.yourName}
              </label>
              <input
                type="text"
                required
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="e.g., Maulana Tariqul Islam"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.store.yourCenter}
              </label>
              <input
                type="text"
                value={buyerCenter}
                onChange={(e) => setBuyerCenter(e.target.value)}
                placeholder="e.g., Noor Computer & Offset Press"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.store.mobileWhatsApp}
              </label>
              <input
                type="tel"
                dir="ltr"
                required
                value={buyerPhone}
                onChange={(e) => setBuyerPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono-tabular"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.store.customNotes}
              </label>
              <textarea
                rows={2}
                value={buyerNotes}
                onChange={(e) => setBuyerNotes(e.target.value)}
                placeholder="Colors, courses, or custom designs you want included..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>{t.store.websiteBase}</span>
                <span className="tabular-nums font-medium">
                  {basePrice === 0 ? t.common.free : `₹${basePrice}`}
                </span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>{t.store.selectedCustomizations} ({selectedAddOns.length})</span>
                <span className="tabular-nums font-medium">
                  {addOnTotal === 0 ? t.common.free : `+₹${addOnTotal}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-slate-900 dark:text-slate-100 pt-1.5 border-t border-slate-100 dark:border-slate-800">
                <span>{t.store.totalEstimate}</span>
                <span className="tabular-nums text-emerald-700 dark:text-emerald-400">
                  {grandTotal === 0 ? t.common.free : `₹${grandTotal}`}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{interpolate(t.store.websiteOrderBtn, { phone: profile.phone })}</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
