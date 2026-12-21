import React from 'react';
import {
  ArrowRight,
  CalendarDays,
  Check,
  Crown,
  Download,
  GraduationCap,
  ShoppingBag,
} from 'lucide-react';
import { DesignItem, SiteData, SiteSection } from '../types/site';
import { DESIGN_CATEGORY_META, STUDIO_IMAGES } from '../data/defaultSiteData';
import { buildWhatsAppUrl, getBannersConfig, hasCdrFormat } from '../utils/siteStorage';
import { AdBannerSlider } from './AdBannerSlider';
import { useLanguage } from '../i18n/LanguageContext';
import { interpolate } from '../i18n/translations';

interface HomeViewProps {
  siteData: SiteData;
  vipPassActive: boolean;
  isAccessUnlocked?: boolean;
  onNavigate: (section: SiteSection) => void;
  onAddToCart: (design: DesignItem) => void;
  onDownloadFree: (design: DesignItem) => void;
  onRequestPaidAccess?: (design: DesignItem) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  siteData,
  vipPassActive,
  isAccessUnlocked = false,
  onNavigate,
  onAddToCart,
  onDownloadFree,
  onRequestPaidAccess,
}) => {
  const { t, lang } = useLanguage();
  const { profile, designs, websitePackage, courses } = siteData;
  const heroBanner = getBannersConfig(siteData).pageBanners.homeHero;
  const featuredDesigns = designs.slice(0, 3);

  const isDesignUnlockedFree = (item: DesignItem) =>
    item.pricingMode === 'free' ||
    isAccessUnlocked ||
    (vipPassActive &&
      (websitePackage.allDesignsFreeForBuyers || item.includedInWebsitePass));

  const whatsappDirectUrl = buildWhatsAppUrl(
    profile.whatsappCountryCode,
    profile.phone,
    `Assalamu Alaikum ${profile.directorName}, I visited ${profile.centerName} website and want to know more about your designs, website package, or courses.`
  );

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* 0. Public Auto-Sliding Ad Banner Slider */}
      <AdBannerSlider siteData={siteData} onNavigate={onNavigate} />

      {/* 1. Editorial Split Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center pt-1">
        <div className={`${heroBanner.enabled ? 'lg:col-span-6' : 'lg:col-span-12'} space-y-6`}>
          <div className="text-xs font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
            {profile.directorTitle} · {profile.hours}
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-bold tracking-tight leading-[1.15] text-slate-900 dark:text-slate-50">
            {heroBanner.heading.trim() || t.store.heroTitle}
          </h1>

          {heroBanner.subtitle.trim() ? (
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              {heroBanner.subtitle.trim()}
            </p>
          ) : (
            <>
              {lang === 'bn' && (
                <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-bengali">
                  {profile.taglineBn}
                </p>
              )}

              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {profile.taglineEn}
              </p>
            </>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('designs')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{heroBanner.buttonText.trim() || t.store.exploreDesigns}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('website')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 hover:border-emerald-600 dark:hover:border-emerald-500 text-sm font-semibold transition-colors cursor-pointer"
            >
              <Crown className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>{t.store.buyThisWebsite}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('calendar')}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors cursor-pointer"
            >
              <CalendarDays className="w-4 h-4" />
              <span>{t.store.openCalendarTool}</span>
            </button>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-4">
            <div>
              <div className="text-xl sm:text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                {designs.length}+
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t.store.statDesigns}
              </div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                {courses.length}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t.store.statCourses}
              </div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                100% {t.common.free}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t.store.statFreeDesigns}
              </div>
            </div>
          </div>
        </div>

        {heroBanner.enabled && (
          <div className="lg:col-span-6">
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
              <div className="relative">
                <img
                  src={heroBanner.imageUrl || STUDIO_IMAGES.hero}
                  alt={`${profile.centerName} graphic design and calendar publishing studio`}
                  className="w-full aspect-16/10 object-cover"
                />
                {heroBanner.overlayOpacity > 0 && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      backgroundColor: `rgba(2, 24, 17, ${Math.min(85, heroBanner.overlayOpacity) / 100})`,
                    }}
                  />
                )}
              </div>
              <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {profile.directorName}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {profile.address}
                  </div>
                </div>
                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <span>
                    {t.common.whatsapp}: <span dir="ltr" className="inline-block font-mono-tabular">{profile.phone}</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </a>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 2. Featured Design Store Grid */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
              {t.store.featuredEyebrow}
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {t.store.featuredTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('designs')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:underline self-start sm:self-auto cursor-pointer"
          >
            <span>{interpolate(t.store.viewAllDesigns, { count: designs.length })}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredDesigns.map((item) => {
            const isFree = isDesignUnlockedFree(item);
            return (
              <article
                key={item.id}
                className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="aspect-4/3 bg-slate-100 dark:bg-slate-950 overflow-hidden">
                  <img
                    src={item.imageUrl}
                    alt={item.titleEn}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {DESIGN_CATEGORY_META[item.category].en}
                  </div>
                  <h3 className="mt-1.5 text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
                    {item.titleEn}
                  </h3>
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
                  <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-2 flex-1">
                    {item.description}
                  </p>

                  <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                    <div>
                      {isFree ? (
                        <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                          {vipPassActive && item.pricingMode === 'paid'
                            ? 'FREE (Website Pass)'
                            : 'FREE'}
                        </span>
                      ) : (
                        <span className="text-base font-bold tabular-nums text-slate-900 dark:text-slate-100">
                          ₹{item.price}
                        </span>
                      )}
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.formats.join(' · ')}
                      </div>
                    </div>

                    {isFree ? (
                      <button
                        type="button"
                        onClick={() => onDownloadFree(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors cursor-pointer"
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
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 hover:bg-emerald-700 dark:hover:bg-emerald-500 text-white dark:text-slate-900 dark:hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>
                          {onRequestPaidAccess
                            ? t.paidDesignGate.cdrLockedBtn
                            : t.common.addToCart}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3. Website Buyer VIP All-Access Banner */}
      <section className="rounded-2xl bg-emerald-950 text-emerald-50 border border-emerald-900 overflow-hidden">
        <div className="p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="text-xs font-semibold uppercase tracking-widest text-amber-300">
              {t.store.vipBannerEyebrow}
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {lang === 'bn' ? websitePackage.titleBn : websitePackage.titleEn}
            </h2>
            <p className="text-sm sm:text-base text-emerald-100/90 leading-relaxed">
              {websitePackage.tagline}
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs sm:text-sm text-emerald-100">
              {websitePackage.includedFeatures.slice(0, 4).map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 bg-white/5 border border-emerald-800/80 rounded-xl p-6 space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-medium uppercase tracking-wider text-emerald-200">
                {t.store.completeSetup}
              </span>
              {websitePackage.allDesignsFreeForBuyers && (
                <span className="text-xs font-semibold text-amber-300">
                  {t.store.allDesignsFreeBadge}
                </span>
              )}
            </div>

            <div className="flex items-baseline gap-3">
              <span className="text-3xl sm:text-4xl font-bold tabular-nums text-white">
                {websitePackage.pricingMode === 'free'
                  ? t.common.free
                  : `₹${websitePackage.price}`}
              </span>
              {websitePackage.pricingMode === 'paid' &&
                websitePackage.originalPrice > websitePackage.price && (
                  <span className="text-sm line-through tabular-nums text-emerald-300/70">
                    ₹{websitePackage.originalPrice}
                  </span>
                )}
            </div>

            <p className="text-xs text-emerald-200/90">
              {t.store.vipBannerNote}
            </p>

            <button
              type="button"
              onClick={() => onNavigate('website')}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-emerald-950 text-sm font-bold transition-colors cursor-pointer"
            >
              <span>{t.store.customizeOrderBtn}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>
        </div>
      </section>

      {/* 4. Computer Training Courses Showcase */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5">
          <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
            <img
              src={STUDIO_IMAGES.computerLab}
              alt={`${profile.centerName} practical computer training lab`}
              className="w-full aspect-16/10 object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
              {t.store.coursesEyebrow}
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {t.store.coursesTitle}
            </h2>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
            {courses.map((course, idx) => (
              <div
                key={course.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    <span className="text-emerald-700 dark:text-emerald-400 font-mono-tabular me-2">
                      0{idx + 1}.
                    </span>
                    {course.titleEn}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {lang === 'bn' ? `${course.titleBn} · ${course.duration}` : course.duration}
                  </div>
                </div>
                <div className="text-xs sm:text-sm font-bold tabular-nums shrink-0 text-slate-800 dark:text-slate-200">
                  {course.pricingMode === 'free' ? (
                    <span className="text-emerald-700 dark:text-emerald-400">{t.common.free}</span>
                  ) : (
                    <span>₹{course.fee}</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('courses')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 dark:bg-slate-100 hover:bg-emerald-700 dark:hover:bg-emerald-500 text-white dark:text-slate-900 dark:hover:text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <GraduationCap className="w-4 h-4" />
            <span>{t.store.viewFullCoursesBtn}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>
      </section>
    </div>
  );
};
