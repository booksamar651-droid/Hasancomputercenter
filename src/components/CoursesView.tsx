import React, { useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Briefcase,
  Check,
  Clock,
  GraduationCap,
  MessageCircle,
  X,
} from 'lucide-react';
import { CourseItem, SiteData, SiteSection } from '../types/site';
import { STUDIO_IMAGES } from '../data/defaultSiteData';
import { buildWhatsAppUrl, getBannersConfig } from '../utils/siteStorage';
import { useLanguage } from '../i18n/LanguageContext';

interface CoursesViewProps {
  siteData: SiteData;
  onNavigate?: (section: SiteSection) => void;
  onToast: (msg: string) => void;
}

export const CoursesView: React.FC<CoursesViewProps> = ({
  siteData,
  onNavigate,
  onToast,
}) => {
  const { t, lang } = useLanguage();
  const { profile, courses } = siteData;
  const coursesBanner = getBannersConfig(siteData).pageBanners.courses;
  const [enrollingCourse, setEnrollingCourse] = useState<CourseItem | null>(null);
  const [studentName, setStudentName] = useState('');
  const [studentPhone, setStudentPhone] = useState('');
  const [preferredBatch, setPreferredBatch] = useState('Morning (8 AM – 12 PM)');
  const [error, setError] = useState<string | null>(null);

  const handleSubmitAdmission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enrollingCourse) return;
    if (!studentName.trim() || !studentPhone.trim()) {
      setError('Please enter student name and mobile number.');
      return;
    }
    setError(null);

    const msg = [
      `Assalamu Alaikum ${profile.directorName},`,
      `I want admission details for the course at *${profile.centerName}*:`,
      '',
      `Course: ${enrollingCourse.titleEn} (${enrollingCourse.titleBn})`,
      `Duration: ${enrollingCourse.duration}`,
      `Fee: ${enrollingCourse.pricingMode === 'free' ? 'FREE' : `₹${enrollingCourse.fee}`}`,
      `Student Name: ${studentName.trim()}`,
      `Mobile/WhatsApp: ${studentPhone.trim()}`,
      `Preferred Batch: ${preferredBatch}`,
    ].join('\n');

    const url = buildWhatsAppUrl(
      profile.whatsappCountryCode,
      profile.phone,
      msg
    );
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    setEnrollingCourse(null);
    setStudentName('');
    setStudentPhone('');
    onToast('Admission inquiry opened on WhatsApp.');
  };

  return (
    <div className="space-y-6">
      {onNavigate && (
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
      )}

      {/* Academy Header Banner */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div
          className={`${coursesBanner.enabled ? 'lg:col-span-7' : 'lg:col-span-12'} p-6 sm:p-8 flex flex-col justify-center space-y-4`}
        >
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
            <GraduationCap className="w-4 h-4" />
            <span>{profile.centerName} · {t.nav.courses}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {coursesBanner.heading.trim() || t.store.coursesHeroTitle}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {coursesBanner.subtitle.trim() || t.store.coursesHeroDesc}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div className="font-bold text-slate-900 dark:text-slate-100">
                100% Practical Lab
              </div>
              <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                {t.uiExtra.coursesSeparatePc}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div className="font-bold text-slate-900 dark:text-slate-100">
                Verified Certificate
              </div>
              <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                {t.uiExtra.coursesCertificate}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div className="font-bold text-slate-900 dark:text-slate-100">
                Flexible Timings
              </div>
              <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                {profile.hours}
              </div>
            </div>
          </div>
        </div>

        {coursesBanner.enabled && (
          <div className="relative lg:col-span-5 bg-slate-100 dark:bg-slate-950 min-h-[220px]">
            <img
              src={coursesBanner.imageUrl || STUDIO_IMAGES.computerLab}
              alt={`${profile.centerName} training classroom`}
              className="w-full h-full min-h-[220px] object-cover"
            />
            {coursesBanner.overlayOpacity > 0 && (
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  backgroundColor: `rgba(2, 24, 17, ${Math.min(85, coursesBanner.overlayOpacity) / 100})`,
                }}
              />
            )}
          </div>
        )}
      </section>

      {/* Detailed Course Cards */}
      <div className="space-y-6">
        {courses.map((course, idx) => {
          const isFree = course.pricingMode === 'free';
          return (
            <article
              key={course.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden"
            >
              <div className="p-5 sm:p-7 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    <span className="font-mono-tabular">Course 0{idx + 1}</span>
                    <span aria-hidden="true">·</span>
                    <span>{course.level}</span>
                    {course.certificate && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                          <Award className="w-3.5 h-3.5" />
                          Certificate Included
                        </span>
                      </>
                    )}
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50">
                    {course.titleEn}
                  </h2>
                  {lang === 'bn' && (
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400 font-bengali">
                      {course.titleBn}
                    </p>
                  )}
                  <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      Duration: <strong className="text-slate-800 dark:text-slate-200">{course.duration}</strong>
                    </span>
                    <span>Schedule: {course.schedule}</span>
                  </div>
                </div>

                <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-3 shrink-0">
                  <div className="lg:text-right">
                    <div className="text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                      {isFree ? (
                        <span className="text-emerald-700 dark:text-emerald-400">FREE</span>
                      ) : (
                        `₹${course.fee}`
                      )}
                    </div>
                    {!isFree && course.monthlyFee ? (
                      <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        or ₹{course.monthlyFee}/month
                      </div>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setEnrollingCourse(course);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{t.store.enrollBtn}</span>
                  </button>
                </div>
              </div>

              {/* Detailed Syllabus & Software Covered */}
              <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    <BookOpen className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                    <span>{t.store.whatYouWillLearn}</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {course.syllabusModules.map((mod) => (
                      <div
                        key={mod.heading}
                        className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-2"
                      >
                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {mod.heading}
                        </h3>
                        <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                          {mod.topics.map((topic) => (
                            <li key={topic} className="flex items-start gap-2">
                              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                              <span>{topic}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-4 space-y-5 lg:border-s lg:border-slate-200 dark:lg:border-slate-800 lg:ps-6">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {t.store.softwareTools}
                    </h3>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {course.softwareTools.map((tool) => (
                        <span
                          key={tool}
                          className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <Briefcase className="w-3.5 h-3.5" />
                      <span>{t.store.careerOutcomes}</span>
                    </div>
                    <ul className="mt-2.5 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                      {course.careerOutcomes.map((out) => (
                        <li key={out} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 mt-1.5 shrink-0" />
                          <span>{out}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Admission Inquiry Modal */}
      {enrollingCourse && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Course Admission Inquiry
                </h2>
                <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                  {enrollingCourse.titleEn}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEnrollingCourse(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitAdmission} className="p-5 space-y-4">
              {error && (
                <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-700 dark:text-rose-300">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Student Name *
                </label>
                <input
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Enter full name"
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Mobile / WhatsApp Number *
                </label>
                <input
                  type="tel"
                  required
                  value={studentPhone}
                  onChange={(e) => setStudentPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono-tabular"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Preferred Batch Timing
                </label>
                <select
                  value={preferredBatch}
                  onChange={(e) => setPreferredBatch(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                >
                  <option>Morning (8 AM – 12 PM)</option>
                  <option>Afternoon (12 PM – 4 PM)</option>
                  <option>Evening (4 PM – 8 PM)</option>
                  <option>Weekend Special Batch</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send Admission Request on WhatsApp</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
