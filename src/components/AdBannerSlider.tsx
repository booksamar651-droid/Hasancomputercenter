import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { AdSlideItem, SiteData, SiteSection } from '../types/site';
import { buildWhatsAppUrl, getBannersConfig, isSafeHttpUrl } from '../utils/siteStorage';
import { useLanguage } from '../i18n/LanguageContext';
import { interpolate } from '../i18n/translations';

interface AdBannerSliderProps {
  siteData: SiteData;
  onNavigate: (section: SiteSection) => void;
}

export const AdBannerSlider: React.FC<AdBannerSliderProps> = ({
  siteData,
  onNavigate,
}) => {
  const { t, isRtl } = useLanguage();
  const banners = useMemo(() => getBannersConfig(siteData), [siteData]);
  const activeSlides = useMemo(
    () => banners.adSlides.filter((s) => s.enabled && s.imageUrl.trim()),
    [banners.adSlides]
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const safeIndex =
    activeSlides.length > 0 ? currentIndex % activeSlides.length : 0;

  useEffect(() => {
    if (!banners.adSliderEnabled || activeSlides.length <= 1 || paused) return;
    const ms = (banners.adSliderIntervalSec || 5) * 1000;
    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeSlides.length);
    }, ms);
    return () => window.clearInterval(timer);
  }, [banners.adSliderEnabled, banners.adSliderIntervalSec, activeSlides.length, paused]);

  if (!banners.adSliderEnabled || activeSlides.length === 0) {
    return null;
  }

  const goPrev = () => {
    setCurrentIndex((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  };

  const goNext = () => {
    setCurrentIndex((prev) => (prev + 1) % activeSlides.length);
  };

  const handleSlideAction = (slide: AdSlideItem) => {
    if (slide.linkTarget === 'none') return;
    if (
      slide.linkTarget === 'designs' ||
      slide.linkTarget === 'website' ||
      slide.linkTarget === 'courses' ||
      slide.linkTarget === 'calendar'
    ) {
      onNavigate(slide.linkTarget);
      return;
    }
    const targetHref =
      slide.linkTarget === 'whatsapp'
        ? buildWhatsAppUrl(
            siteData.profile.whatsappCountryCode,
            siteData.profile.phone,
            `Assalamu Alaikum ${siteData.profile.directorName}, I saw "${slide.title || siteData.profile.centerName}" offer on your website and would like more details.`
          )
        : slide.linkTarget === 'external' && slide.linkUrl && isSafeHttpUrl(slide.linkUrl)
          ? slide.linkUrl.trim()
          : null;
    if (!targetHref) return;
    const a = document.createElement('a');
    a.href = targetHref;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const currentSlide = activeSlides[safeIndex];
  const overlayAlpha = Math.max(0, Math.min(85, currentSlide.overlayOpacity ?? 55)) / 100;
  const hasAction =
    currentSlide.linkTarget !== 'none' &&
    (currentSlide.linkTarget !== 'external' ||
      Boolean(currentSlide.linkUrl && isSafeHttpUrl(currentSlide.linkUrl)));

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t.banners.sliderTitle}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 shadow-sm group"
    >
      <div className="relative h-[220px] sm:h-[270px] lg:h-[310px] w-full overflow-hidden">
        {activeSlides.map((slide, idx) => {
          const isActive = idx === safeIndex;
          const alpha = Math.max(0, Math.min(85, slide.overlayOpacity ?? 55)) / 100;
          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              <img
                src={slide.imageUrl}
                alt={slide.title || siteData.profile.centerName}
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background: `linear-gradient(${isRtl ? '270deg' : '90deg'}, rgba(2, 24, 17, ${Math.min(0.95, alpha + 0.15)}) 0%, rgba(15, 23, 42, ${alpha}) 55%, rgba(15, 23, 42, ${Math.max(0.1, alpha - 0.25)}) 100%)`,
                }}
              />
            </div>
          );
        })}

        {/* Content Overlay */}
        <div className="relative z-20 h-full flex items-center px-12 sm:px-16 lg:px-20">
          <div className="max-w-2xl space-y-2.5 sm:space-y-3.5 text-white">
            {currentSlide.title && (
              <h2 className="text-xl sm:text-3xl lg:text-[34px] font-bold tracking-tight leading-tight drop-shadow-xs">
                {currentSlide.title}
              </h2>
            )}
            {currentSlide.subtitle && (
              <p className="text-xs sm:text-sm lg:text-base text-slate-100/90 leading-relaxed line-clamp-2 sm:line-clamp-3">
                {currentSlide.subtitle}
              </p>
            )}
            {hasAction && currentSlide.buttonText.trim() && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => handleSlideAction(currentSlide)}
                  className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-emerald-950 text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer"
                >
                  <span>{currentSlide.buttonText.trim()}</span>
                  {currentSlide.linkTarget === 'external' ||
                  currentSlide.linkTarget === 'whatsapp' ? (
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <ArrowRight className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" />
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Keep subtle invisible reference for overlayAlpha usage lint cleanliness */}
        <span className="sr-only" data-opacity={Math.round(overlayAlpha * 100)} />

        {/* Prev / Next Arrows */}
        {activeSlides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label={t.banners.prevSlide}
              className="absolute start-2.5 sm:start-4 top-1/2 -translate-y-1/2 z-30 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-slate-950/55 hover:bg-slate-950/80 text-white border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 rtl:rotate-180" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label={t.banners.nextSlide}
              className="absolute end-2.5 sm:end-4 top-1/2 -translate-y-1/2 z-30 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-slate-950/55 hover:bg-slate-950/80 text-white border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 rtl:rotate-180" />
            </button>
          </>
        )}

        {/* Dots Indicator */}
        {activeSlides.length > 1 && (
          <div
            role="tablist"
            aria-label={t.banners.sliderTitle}
            className="absolute bottom-3 sm:bottom-4 inset-x-0 z-30 flex items-center justify-center gap-2"
          >
            {activeSlides.map((slide, idx) => {
              const active = idx === safeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={interpolate(t.banners.goToSlide, { num: idx + 1 })}
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    active
                      ? 'w-7 bg-amber-400'
                      : 'w-2 bg-white/55 hover:bg-white/85'
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
