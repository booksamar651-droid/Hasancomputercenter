import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Crown,
  Download,
  Eye,
  Lock,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import {
  DesignCategory,
  DesignItem,
  SiteData,
  SiteSection,
} from '../types/site';
import { DESIGN_CATEGORY_META } from '../data/defaultSiteData';
import { getBannersConfig, hasCdrFormat } from '../utils/siteStorage';
import { useLanguage } from '../i18n/LanguageContext';

interface DesignStoreViewProps {
  siteData: SiteData;
  vipPassActive: boolean;
  isAccessUnlocked?: boolean;
  cartItemIds: string[];
  onAddToCart: (design: DesignItem) => void;
  onDownloadFree: (design: DesignItem) => void;
  onRequestPaidAccess?: (design: DesignItem) => void;
  onNavigate: (section: SiteSection) => void;
}

export const DesignStoreView: React.FC<DesignStoreViewProps> = ({
  siteData,
  vipPassActive,
  isAccessUnlocked = false,
  cartItemIds,
  onAddToCart,
  onDownloadFree,
  onRequestPaidAccess,
  onNavigate,
}) => {
  const { t, lang } = useLanguage();
  const designsBanner = getBannersConfig(siteData).pageBanners.designs;
  const [selectedCategory, setSelectedCategory] = useState<'all' | DesignCategory>('all');
  const [priceFilter, setPriceFilter] = useState<'all' | 'free' | 'paid'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewItem, setPreviewItem] = useState<DesignItem | null>(null);

  const isUnlockedFree = (item: DesignItem) =>
    item.pricingMode === 'free' ||
    isAccessUnlocked ||
    (vipPassActive &&
      (siteData.websitePackage.allDesignsFreeForBuyers ||
        item.includedInWebsitePass));

  const filteredDesigns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return siteData.designs.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      const freeNow = isUnlockedFree(item);
      if (priceFilter === 'free' && !freeNow) return false;
      if (priceFilter === 'paid' && freeNow) return false;
      if (!q) return true;
      return (
        item.titleEn.toLowerCase().includes(q) ||
        item.titleBn.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.formats.some((f) => f.toLowerCase().includes(q))
      );
    });
  }, [siteData.designs, selectedCategory, priceFilter, searchQuery, vipPassActive, isAccessUnlocked, siteData.websitePackage.allDesignsFreeForBuyers]);

  const categories = Object.keys(DESIGN_CATEGORY_META) as DesignCategory[];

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

      {/* Header & VIP Pass Banner */}
      {designsBanner.enabled ? (
        <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 text-white">
          <img
            src={designsBanner.imageUrl}
            alt={designsBanner.heading.trim() || t.store.designsTitle}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              backgroundColor: `rgba(2, 24, 17, ${Math.min(85, designsBanner.overlayOpacity) / 100})`,
            }}
          />
          <div className="relative z-10 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-amber-300">
                {siteData.profile.centerName} · {t.store.featuredEyebrow}
              </p>
              <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-white">
                {designsBanner.heading.trim() || t.store.designsTitle}
              </h1>
              <p className="mt-1 text-sm text-emerald-50/90 max-w-2xl">
                {designsBanner.subtitle.trim() || t.store.designsSubtitle}
              </p>
            </div>

            {vipPassActive ? (
              <div className="px-4 py-3 rounded-xl bg-emerald-950/80 border border-emerald-500/40 flex items-center gap-3 shrink-0 backdrop-blur-xs">
                <Crown className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-white">
                    {t.store.vipActiveTitle}
                  </div>
                  <div className="text-[11px] text-emerald-200">
                    {t.store.vipActiveDesc}
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('website')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-emerald-950 text-xs sm:text-sm font-bold transition-colors self-start lg:self-auto cursor-pointer shrink-0"
              >
                <Crown className="w-4 h-4 shrink-0" />
                <span>{designsBanner.buttonText.trim() || t.store.vipPromoBtn}</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {designsBanner.heading.trim() || t.store.designsTitle}
          </h1>
          {!vipPassActive && (
            <button
              type="button"
              onClick={() => onNavigate('website')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-300 text-xs font-semibold cursor-pointer self-start sm:self-auto"
            >
              <Crown className="w-4 h-4 shrink-0" />
              <span>{designsBanner.buttonText.trim() || t.store.vipPromoBtn}</span>
            </button>
          )}
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-emerald-700 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {t.common.all} ({siteData.designs.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-emerald-700 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {lang === 'bn' ? DESIGN_CATEGORY_META[cat].bn : DESIGN_CATEGORY_META[cat].en}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {(
              [
                { id: 'all', label: t.common.all },
                { id: 'free', label: t.common.free },
                { id: 'paid', label: t.common.paid },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPriceFilter(opt.id)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  priceFilter === opt.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="relative flex-1 sm:flex-initial">
            <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.store.searchDesigns}
              className="w-full sm:w-56 h-9 ps-9 pe-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filteredDesigns.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          {t.store.noDesignsMatch}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredDesigns.map((item) => {
            const isFree = isUnlockedFree(item);
            const inCart = cartItemIds.includes(item.id);
            return (
              <article
                key={item.id}
                className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="relative aspect-4/3 bg-slate-100 dark:bg-slate-950 overflow-hidden">
                  <img
                    src={item.imageUrl}
                    alt={item.titleEn}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    aria-label={`Preview ${item.titleEn}`}
                    className="absolute top-3 end-3 h-8 px-2.5 rounded-lg bg-slate-950/75 hover:bg-slate-950 text-white text-xs font-medium inline-flex items-center gap-1.5 backdrop-blur-xs transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{t.common.details}</span>
                  </button>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <span>{DESIGN_CATEGORY_META[item.category].en}</span>
                    <span className="font-mono-tabular">{item.formats.join(' / ')}</span>
                  </div>

                  <h2 className="mt-1.5 text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
                    {item.titleEn}
                  </h2>
                  {lang === 'bn' && (
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 font-bengali">
                      {item.titleBn}
                    </p>
                  )}
                  {hasCdrFormat(item) && (
                    <div className="mt-2">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
                        <Check className="w-3 h-3 shrink-0" />
                        <span>{t.ownerExtra.cdrAvailableBadge}</span>
                      </span>
                    </div>
                  )}
                  <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed flex-1">
                    {item.description}
                  </p>

                  <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                    <div>
                      {isFree ? (
                        <div className="flex items-baseline gap-2">
                          <span className="text-base font-bold text-emerald-700 dark:text-emerald-400">
                            FREE
                          </span>
                          {vipPassActive && item.pricingMode === 'paid' && (
                            <span className="text-xs line-through tabular-nums text-slate-400">
                              ₹{item.price}
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="text-lg font-bold tabular-nums text-slate-900 dark:text-slate-100">
                          ₹{item.price}
                        </div>
                      )}
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.dimensions}
                      </div>
                    </div>

                    {isFree ? (
                      <button
                        type="button"
                        onClick={() => onDownloadFree(item)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>
                          {item.pricingMode === 'free'
                            ? t.common.downloadFree
                            : t.paidDesignGate.downloadUnlockedBtn}
                        </span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          onRequestPaidAccess
                            ? onRequestPaidAccess(item)
                            : onAddToCart(item)
                        }
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          inCart
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300'
                            : 'bg-slate-900 dark:bg-slate-100 hover:bg-emerald-700 dark:hover:bg-emerald-500 text-white dark:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {onRequestPaidAccess ? (
                          <>
                            <Lock className="w-3.5 h-3.5" />
                            <span>{t.paidDesignGate.cdrLockedBtn}</span>
                          </>
                        ) : inCart ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>{t.common.inCart}</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>{t.common.buyAdd}</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Design Details Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                {DESIGN_CATEGORY_META[previewItem.category].en}
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                aria-label="Close preview"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto p-5 space-y-4">
              <img
                src={previewItem.imageUrl}
                alt={previewItem.titleEn}
                className="w-full aspect-16/10 object-cover rounded-xl border border-slate-200 dark:border-slate-800"
              />
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  {previewItem.titleEn}
                </h2>
                {lang === 'bn' && (
                  <p className="text-sm text-slate-600 dark:text-slate-400 font-bengali mt-0.5">
                    {previewItem.titleBn}
                  </p>
                )}
                {hasCdrFormat(previewItem) && (
                  <div className="mt-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>{t.ownerExtra.cdrAvailableBadge}</span>
                    </span>
                  </div>
                )}
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {previewItem.description}
              </p>

              <dl className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs">
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">{t.store.editableFormats}</dt>
                  <dd className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                    {previewItem.formats.join(', ')}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">{t.store.printSpecs}</dt>
                  <dd className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                    {previewItem.dimensions}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 flex items-center justify-between gap-3">
              <div>
                {isUnlockedFree(previewItem) ? (
                  <span className="text-lg font-bold text-emerald-700 dark:text-emerald-400">
                    {t.common.free}
                  </span>
                ) : (
                  <span className="text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                    ₹{previewItem.price}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {isUnlockedFree(previewItem) ? (
                  <button
                    type="button"
                    onClick={() => {
                      onDownloadFree(previewItem);
                      setPreviewItem(null);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>
                      {previewItem.pricingMode === 'free'
                        ? t.common.downloadFree
                        : t.paidDesignGate.downloadUnlockedBtn}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const target = previewItem;
                      setPreviewItem(null);
                      if (onRequestPaidAccess) {
                        onRequestPaidAccess(target);
                      } else {
                        onAddToCart(target);
                      }
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
                  >
                    {onRequestPaidAccess ? (
                      <>
                        <Lock className="w-4 h-4" />
                        <span>{t.paidDesignGate.cdrLockedBtn}</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" />
                        <span>{t.common.addToCart}</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
