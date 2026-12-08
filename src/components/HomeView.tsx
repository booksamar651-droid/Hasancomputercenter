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
import { buildWhatsAppUrl } from '../utils/siteStorage';

interface HomeViewProps {
  siteData: SiteData;
  vipPassActive: boolean;
  onNavigate: (section: SiteSection) => void;
  onAddToCart: (design: DesignItem) => void;
  onDownloadFree: (design: DesignItem) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  siteData,
  vipPassActive,
  onNavigate,
  onAddToCart,
  onDownloadFree,
}) => {
  const { profile, designs, websitePackage, courses } = siteData;
  const featuredDesigns = designs.slice(0, 3);

  const isDesignUnlockedFree = (item: DesignItem) =>
    item.pricingMode === 'free' ||
    (vipPassActive &&
      (websitePackage.allDesignsFreeForBuyers || item.includedInWebsitePass));

  const whatsappDirectUrl = buildWhatsAppUrl(
    profile.whatsappCountryCode,
    profile.phone,
    `Assalamu Alaikum ${profile.directorName}, I visited ${profile.centerName} website and want to know more about your designs, website package, or courses.`
  );

  return (
    <div className="space-y-14 sm:space-y-20">
      {/* 1. Editorial Split Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center pt-2">
        <div className="lg:col-span-6 space-y-6">
          <div className="text-xs font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
            {profile.directorTitle} · {profile.hours}
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-bold tracking-tight leading-[1.12] text-slate-900 dark:text-slate-50 font-bengali">
            প্রিন্ট-রেডি ডিজাইন, ক্যালেন্ডার ওয়েবসাইট ও কম্পিউটার প্রশিক্ষণ
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-bengali">
            {profile.taglineBn}
          </p>

          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            {profile.taglineEn}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('designs')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Explore Design Store</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('website')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 hover:border-emerald-600 dark:hover:border-emerald-500 text-sm font-semibold transition-colors cursor-pointer"
            >
              <Crown className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>Buy This Website</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('calendar')}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors cursor-pointer"
            >
              <CalendarDays className="w-4 h-4" />
              <span>Open Calendar Tool</span>
            </button>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-4">
            <div>
              <div className="text-xl sm:text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                {designs.length}+
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 font-bengali">
                রেডিমেড ডিজাইন প্যাক
              </div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                {courses.length}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 font-bengali">
                প্রফেশনাল কম্পিউটার কোর্স
              </div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                100% Free
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 font-bengali">
                ওয়েবসাইট ক্রেতাদের জন্য ডিজাইন
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
            <img
              src={STUDIO_IMAGES.hero}
              alt={`${profile.centerName} graphic design and calendar publishing studio`}
              className="w-full aspect-16/10 object-cover"
            />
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
                <span>WhatsApp: {profile.phone}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Design Store Grid */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
              Design Store · ডিজাইন স্টোর
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 font-bengali">
              প্রিন্ট-রেডি ক্যালেন্ডার, পোস্টার ও কার্ড ডিজাইন
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('designs')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:underline self-start sm:self-auto cursor-pointer"
          >
            <span>View All {designs.length} Designs</span>
            <ArrowRight className="w-4 h-4" />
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
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 font-bengali">
                    {item.titleBn}
                  </p>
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
                        <span>Download Free</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAddToCart(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 hover:bg-emerald-700 dark:hover:bg-emerald-500 text-white dark:text-slate-900 dark:hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Add to Cart</span>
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
              Own This Complete Website · ওয়েবসাইট কিনুন
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-bengali">
              {websitePackage.titleBn}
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
                Complete Setup
              </span>
              {websitePackage.allDesignsFreeForBuyers && (
                <span className="text-xs font-semibold text-amber-300">
                  All Designs Included Free
                </span>
              )}
            </div>

            <div className="flex items-baseline gap-3">
              <span className="text-3xl sm:text-4xl font-bold tabular-nums text-white">
                {websitePackage.pricingMode === 'free'
                  ? 'FREE'
                  : `₹${websitePackage.price}`}
              </span>
              {websitePackage.pricingMode === 'paid' &&
                websitePackage.originalPrice > websitePackage.price && (
                  <span className="text-sm line-through tabular-nums text-emerald-300/70">
                    ₹{websitePackage.originalPrice}
                  </span>
                )}
            </div>

            <p className="text-xs text-emerald-200/90 font-bengali">
              আপনার নিজের নাম, কম্পিউটার সেন্টারের নাম, মোবাইল ও হোয়াটসঅ্যাপ নম্বর দিয়ে কাস্টমাইজ করে দেওয়া হবে — Free ও Paid সব অপশন আপনি নিজেই কন্ট্রোল করতে পারবেন।
            </p>

            <button
              type="button"
              onClick={() => onNavigate('website')}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-emerald-950 text-sm font-bold transition-colors cursor-pointer"
            >
              <span>Customize &amp; Order Website</span>
              <ArrowRight className="w-4 h-4" />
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
              Courses &amp; Admission · কম্পিউটার কোর্সসমূহ
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 font-bengali">
              হাতে-কলমে প্র্যাকটিক্যাল কম্পিউটার ও ডিজাইন শিক্ষা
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
                    <span className="text-emerald-700 dark:text-emerald-400 font-mono-tabular mr-2">
                      0{idx + 1}.
                    </span>
                    {course.titleEn}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-bengali mt-0.5">
                    {course.titleBn} · {course.duration}
                  </div>
                </div>
                <div className="text-xs sm:text-sm font-bold tabular-nums shrink-0 text-slate-800 dark:text-slate-200">
                  {course.pricingMode === 'free' ? (
                    <span className="text-emerald-700 dark:text-emerald-400">FREE</span>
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
            <span>View Full Course Details &amp; Syllabus</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
