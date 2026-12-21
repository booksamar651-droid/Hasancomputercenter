import {
  AdSlideItem,
  BannerKey,
  BannerLinkTarget,
  BannersConfig,
  CalendarAccessConfig,
  CalendarLicenseKey,
  DesignItem,
  PageBannerConfig,
  SiteData,
} from '../types/site';
import { DEFAULT_BANNERS_CONFIG, DEFAULT_SITE_DATA } from '../data/defaultSiteData';
import { AppLanguage, TRANSLATIONS } from '../i18n/translations';

export const SITE_DATA_KEY = 'hcc_site_data_v1';
const VIP_PASS_KEY = 'hcc_vip_pass_active_v1';
export const CALENDAR_ACCESS_CODE_KEY = 'hcc_calendar_access_code_v1';
export const OWNER_AUTH_KEY = 'hcc_owner_auth_v1';

function sanitizeLicenseKey(candidate: unknown): CalendarLicenseKey | null {
  if (!candidate || typeof candidate !== 'object') return null;
  const k = candidate as Record<string, unknown>;
  if (typeof k.id !== 'string' || typeof k.code !== 'string' || !k.code.trim()) {
    return null;
  }
  return {
    id: k.id,
    code: k.code.trim().toUpperCase(),
    buyerName: typeof k.buyerName === 'string' ? k.buyerName.trim() : '',
    buyerPhone: typeof k.buyerPhone === 'string' ? k.buyerPhone.replace(/\D/g, '') : '',
    active: k.active !== false,
    createdAt: typeof k.createdAt === 'string' ? k.createdAt : new Date().toISOString(),
    note: typeof k.note === 'string' ? k.note.trim() : undefined,
  };
}

function sanitizeCalendarAccess(raw: unknown): CalendarAccessConfig {
  const def = DEFAULT_SITE_DATA.calendarAccess;
  if (!raw || typeof raw !== 'object') {
    return {
      freeForEveryone: def.freeForEveryone,
      demoModeEnabled: def.demoModeEnabled,
      masterOwnerCode: def.masterOwnerCode,
      licenseKeys: [],
    };
  }
  const src = raw as Record<string, unknown>;
  const keys = Array.isArray(src.licenseKeys)
    ? src.licenseKeys.map(sanitizeLicenseKey).filter((x): x is CalendarLicenseKey => x !== null)
    : [];
  return {
    freeForEveryone: Boolean(src.freeForEveryone),
    demoModeEnabled:
      typeof src.demoModeEnabled === 'boolean' ? src.demoModeEnabled : def.demoModeEnabled,
    masterOwnerCode:
      typeof src.masterOwnerCode === 'string' && src.masterOwnerCode.trim()
        ? src.masterOwnerCode.trim().toUpperCase()
        : def.masterOwnerCode,
    licenseKeys: keys,
  };
}

const VALID_LINK_TARGETS: BannerLinkTarget[] = [
  'none',
  'designs',
  'website',
  'courses',
  'calendar',
  'whatsapp',
  'external',
];

const BANNER_KEYS: BannerKey[] = [
  'homeHero',
  'designs',
  'website',
  'courses',
  'calendar',
  'accessGate',
];

function clampOpacity(val: unknown, fallback: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(85, Math.round(n)));
}

function sanitizeAdSlide(raw: unknown): AdSlideItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const s = raw as Record<string, unknown>;
  if (typeof s.id !== 'string' || !s.id.trim()) return null;
  const linkTarget = VALID_LINK_TARGETS.includes(s.linkTarget as BannerLinkTarget)
    ? (s.linkTarget as BannerLinkTarget)
    : 'none';
  return {
    id: s.id,
    enabled: s.enabled !== false,
    imageUrl: typeof s.imageUrl === 'string' && s.imageUrl.trim() ? s.imageUrl.trim() : DEFAULT_BANNERS_CONFIG.adSlides[0].imageUrl,
    title: typeof s.title === 'string' ? s.title : '',
    subtitle: typeof s.subtitle === 'string' ? s.subtitle : '',
    buttonText: typeof s.buttonText === 'string' ? s.buttonText : '',
    linkTarget,
    linkUrl: typeof s.linkUrl === 'string' ? s.linkUrl.trim() : undefined,
    overlayOpacity: clampOpacity(s.overlayOpacity, 55),
  };
}

function sanitizePageBanner(raw: unknown, fallback: PageBannerConfig): PageBannerConfig {
  if (!raw || typeof raw !== 'object') return { ...fallback };
  const b = raw as Record<string, unknown>;
  return {
    enabled: typeof b.enabled === 'boolean' ? b.enabled : fallback.enabled,
    imageUrl: typeof b.imageUrl === 'string' && b.imageUrl.trim() ? b.imageUrl.trim() : fallback.imageUrl,
    heading: typeof b.heading === 'string' ? b.heading : fallback.heading,
    subtitle: typeof b.subtitle === 'string' ? b.subtitle : fallback.subtitle,
    buttonText: typeof b.buttonText === 'string' ? b.buttonText : fallback.buttonText,
    overlayOpacity: clampOpacity(b.overlayOpacity, fallback.overlayOpacity),
  };
}

export function sanitizeBannersConfig(raw: unknown): BannersConfig {
  if (!raw || typeof raw !== 'object') {
    return {
      adSliderEnabled: DEFAULT_BANNERS_CONFIG.adSliderEnabled,
      adSliderIntervalSec: DEFAULT_BANNERS_CONFIG.adSliderIntervalSec,
      adSlides: DEFAULT_BANNERS_CONFIG.adSlides.map((x) => ({ ...x })),
      pageBanners: BANNER_KEYS.reduce((acc, k) => {
        acc[k] = { ...DEFAULT_BANNERS_CONFIG.pageBanners[k] };
        return acc;
      }, {} as Record<BannerKey, PageBannerConfig>),
    };
  }
  const src = raw as Record<string, unknown>;
  const interval = Number(src.adSliderIntervalSec);
  const adSliderIntervalSec: 3 | 5 | 8 =
    interval === 3 ? 3 : interval === 8 ? 8 : 5;
  const adSlides = Array.isArray(src.adSlides)
    ? src.adSlides.map(sanitizeAdSlide).filter((x): x is AdSlideItem => x !== null)
    : DEFAULT_BANNERS_CONFIG.adSlides.map((x) => ({ ...x }));
  const rawPages =
    src.pageBanners && typeof src.pageBanners === 'object'
      ? (src.pageBanners as Record<string, unknown>)
      : {};
  const pageBanners = BANNER_KEYS.reduce((acc, k) => {
    acc[k] = sanitizePageBanner(rawPages[k], DEFAULT_BANNERS_CONFIG.pageBanners[k]);
    return acc;
  }, {} as Record<BannerKey, PageBannerConfig>);
  return {
    adSliderEnabled:
      typeof src.adSliderEnabled === 'boolean'
        ? src.adSliderEnabled
        : DEFAULT_BANNERS_CONFIG.adSliderEnabled,
    adSliderIntervalSec,
    adSlides,
    pageBanners,
  };
}

export function getBannersConfig(siteData: SiteData): BannersConfig {
  return sanitizeBannersConfig(siteData.banners);
}

export function loadSiteData(): SiteData {
  try {
    const raw = localStorage.getItem(SITE_DATA_KEY);
    if (!raw) return DEFAULT_SITE_DATA;
    const parsed = JSON.parse(raw) as Partial<SiteData>;
    return {
      profile: {
        ...DEFAULT_SITE_DATA.profile,
        ...(parsed.profile || {}),
      },
      designs:
        Array.isArray(parsed.designs) && parsed.designs.length > 0
          ? parsed.designs
          : DEFAULT_SITE_DATA.designs,
      websitePackage: {
        ...DEFAULT_SITE_DATA.websitePackage,
        ...(parsed.websitePackage || {}),
        includedFeatures: Array.isArray(parsed.websitePackage?.includedFeatures)
          ? parsed.websitePackage.includedFeatures
          : DEFAULT_SITE_DATA.websitePackage.includedFeatures,
        customizationOptions: Array.isArray(parsed.websitePackage?.customizationOptions)
          ? parsed.websitePackage.customizationOptions
          : DEFAULT_SITE_DATA.websitePackage.customizationOptions,
      },
      courses:
        Array.isArray(parsed.courses) && parsed.courses.length > 0
          ? parsed.courses
          : DEFAULT_SITE_DATA.courses,
      calendarAccess: sanitizeCalendarAccess(parsed.calendarAccess),
      banners: sanitizeBannersConfig(parsed.banners),
    };
  } catch {
    return DEFAULT_SITE_DATA;
  }
}

export function saveSiteData(data: SiteData): boolean {
  try {
    localStorage.setItem(SITE_DATA_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function isSafeHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function hasCdrFormat(item: Pick<DesignItem, 'formats' | 'downloadFileName' | 'downloadUrl'>): boolean {
  if (item.formats.some((f) => f.trim().toUpperCase() === 'CDR')) return true;
  if (item.downloadFileName && /\.cdr$/i.test(item.downloadFileName.trim())) return true;
  if (item.downloadUrl && /\.cdr(\?|#|$)/i.test(item.downloadUrl.trim())) return true;
  return false;
}

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function loadVipPassActive(): boolean {
  try {
    return localStorage.getItem(VIP_PASS_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveVipPassActive(active: boolean): void {
  try {
    localStorage.setItem(VIP_PASS_KEY, active ? 'true' : 'false');
  } catch {
    // Ignore storage quota issues
  }
}

export function loadCalendarAccessCode(): string {
  try {
    return (localStorage.getItem(CALENDAR_ACCESS_CODE_KEY) || '').trim().toUpperCase();
  } catch {
    return '';
  }
}

export function saveCalendarAccessCode(code: string): void {
  try {
    localStorage.setItem(CALENDAR_ACCESS_CODE_KEY, code.trim().toUpperCase());
  } catch {
    // Ignore storage quota issues
  }
}

export function clearCalendarAccessCode(): void {
  try {
    localStorage.removeItem(CALENDAR_ACCESS_CODE_KEY);
  } catch {
    // Ignore storage quota issues
  }
}

export function loadOwnerAuth(): boolean {
  try {
    return localStorage.getItem(OWNER_AUTH_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveOwnerAuth(active: boolean): void {
  try {
    localStorage.setItem(OWNER_AUTH_KEY, active ? 'true' : 'false');
  } catch {
    // Ignore storage quota issues
  }
}

export function clearOwnerAuth(): void {
  try {
    localStorage.removeItem(OWNER_AUTH_KEY);
  } catch {
    // Ignore storage quota issues
  }
}

export function generateUniqueLicenseCode(existingCodes: string[], year = 2026): string {
  const existing = new Set(existingCodes.map((c) => c.trim().toUpperCase()));
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const rand = (len: number) => {
    const out: string[] = [];
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const buf = new Uint32Array(len);
      crypto.getRandomValues(buf);
      for (let i = 0; i < len; i++) {
        out.push(chars[buf[i] % chars.length]);
      }
      return out.join('');
    }
    for (let i = 0; i < len; i++) {
      out.push(chars[Math.floor(Math.random() * chars.length)]);
    }
    return out.join('');
  };

  for (let attempt = 0; attempt < 50; attempt++) {
    const candidate = `HCC-${year}-${rand(4)}`;
    if (!existing.has(candidate)) return candidate;
  }
  return `HCC-${year}-${Date.now().toString(36).slice(-4).toUpperCase()}`;
}

export function isOwnerMasterCode(rawCode: string, siteData: SiteData): boolean {
  const code = rawCode.trim().toUpperCase();
  if (!code) return false;
  const master = (siteData.calendarAccess?.masterOwnerCode || '').trim().toUpperCase();
  return Boolean(master && code === master);
}

export interface MasterCodeUpdateResult {
  ok: boolean;
  error?: string;
  nextCode?: string;
}

export function validateMasterCodeChange(
  currentInput: string,
  newInput: string,
  confirmInput: string,
  activeMasterCode: string,
  lang: AppLanguage = 'bn'
): MasterCodeUpdateResult {
  const err = TRANSLATIONS[lang].uiExtra;
  const current = currentInput.trim().toUpperCase();
  const next = newInput.trim().toUpperCase();
  const confirm = confirmInput.trim().toUpperCase();
  const active = activeMasterCode.trim().toUpperCase();

  if (!current || !next || !confirm) {
    return { ok: false, error: err.errMasterFillAll };
  }
  if (current !== active) {
    return { ok: false, error: err.errMasterWrongCurrent };
  }
  if (next.length < 4) {
    return { ok: false, error: err.errMasterMinLen };
  }
  if (next !== confirm) {
    return { ok: false, error: err.errMasterMismatch };
  }
  if (next === active) {
    return { ok: false, error: err.errMasterSame };
  }
  return { ok: true, nextCode: next };
}

export function isCalendarAccessCodeValid(rawCode: string, siteData: SiteData): boolean {
  const code = rawCode.trim().toUpperCase();
  if (!code) return false;
  if (isOwnerMasterCode(code, siteData)) return true;
  const keys = siteData.calendarAccess?.licenseKeys || [];
  return keys.some((k) => k.active && k.code.trim().toUpperCase() === code);
}

export function getSuspendedLicenseKey(
  rawCode: string,
  siteData: SiteData
): CalendarLicenseKey | null {
  const code = rawCode.trim().toUpperCase();
  if (!code) return null;
  if (isOwnerMasterCode(code, siteData)) return null;
  const keys = siteData.calendarAccess?.licenseKeys || [];
  return keys.find((k) => !k.active && k.code.trim().toUpperCase() === code) ?? null;
}

export function buildWhatsAppUrl(
  countryCode: string,
  phone: string,
  message: string
): string {
  const digits = `${countryCode}${phone}`.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildCalendarShareUrl(): string {
  if (typeof window === 'undefined') return '/?tab=calendar';
  try {
    const url = new URL(window.location.href);
    url.search = '?tab=calendar';
    url.hash = '';
    return url.toString();
  } catch {
    return `${window.location.origin}/?tab=calendar`;
  }
}

export function buildCalendarShareMessage(
  siteData: SiteData,
  options?: { buyerName?: string; code?: string },
  lang: AppLanguage = 'bn'
): string {
  const shareUrl = buildCalendarShareUrl();
  const { centerName, directorName, phone } = siteData.profile;

  if (options?.code) {
    if (lang === 'en') {
      const greeting = options.buyerName ? `Assalamu Alaikum ${options.buyerName},` : 'Assalamu Alaikum,';
      return [
        greeting,
        `Thank you for purchasing the ${centerName} Calendar Tool!`,
        '',
        `Calendar Link: ${shareUrl}`,
        `Your Access Code: ${options.code}`,
        '',
        'How to use:',
        '1. Open the link above',
        '2. Enter your Access Code',
        '3. Click "Unlock Calendar"',
        '',
        `Support: ${directorName} (${phone})`,
      ].join('\n');
    }
    if (lang === 'ur') {
      const greeting = options.buyerName ? `السلام علیکم ${options.buyerName}،` : 'السلام علیکم،';
      return [
        greeting,
        `${centerName} کا کیلنڈر ٹول لینے کا شکریہ!`,
        '',
        `کیلنڈر لنک: ${shareUrl}`,
        `آپ کا Access Code: ${options.code}`,
        '',
        'استعمال کا طریقہ:',
        '1. اوپر دیے گئے لنک پر کلک کریں',
        '2. اپنا Access Code درج کریں',
        '3. "Unlock Calendar" پر کلک کریں',
        '',
        `مدد کے لیے: ${directorName} (${phone})`,
      ].join('\n');
    }
    if (lang === 'ar') {
      const greeting = options.buyerName ? `السلام عليكم ${options.buyerName}،` : 'السلام عليكم،';
      return [
        greeting,
        `شكراً لاقتنائك أداة التقويم من ${centerName}!`,
        '',
        `رابط التقويم: ${shareUrl}`,
        `رمز الوصول الخاص بك: ${options.code}`,
        '',
        'طريقة الاستخدام:',
        '1. افتح الرابط أعلاه',
        '2. أدخل رمز الوصول الخاص بك',
        '3. انقر على "Unlock Calendar"',
        '',
        `للدعم: ${directorName} (${phone})`,
      ].join('\n');
    }
    const greeting = options.buyerName
      ? `আসসালামু আলাইকুম ${options.buyerName},`
      : 'আসসালামু আলাইকুম,';
    return [
      greeting,
      `${centerName}-এর ক্যালেন্ডার টুলটি নেওয়ার জন্য ধন্যবাদ!`,
      '',
      `ক্যালেন্ডার লিংক: ${shareUrl}`,
      `আপনার Access Code: ${options.code}`,
      '',
      'ব্যবহারের নিয়ম:',
      '১. উপরের লিংকে ক্লিক করুন',
      '২. আপনার Access Code-টি বক্সে দিন',
      '৩. "Unlock Calendar" বাটনে ক্লিক করুন',
      '',
      `যেকোনো সহায়তায়: ${directorName} (${phone})`,
    ].join('\n');
  }

  if (lang === 'en') {
    return [
      'Open the link below and enter your Access Code to use the calendar:',
      shareUrl,
      '',
      `WhatsApp for an Access Code: ${phone}`,
      `(${centerName} · ${directorName})`,
    ].join('\n');
  }
  if (lang === 'ur') {
    return [
      'کیلنڈر استعمال کرنے کے لیے نیچے لنک کھولیں اور اپنا Access Code درج کریں:',
      shareUrl,
      '',
      `Access Code حاصل کرنے کے لیے واٹس ایپ کریں: ${phone}`,
      `(${centerName} · ${directorName})`,
    ].join('\n');
  }
  if (lang === 'ar') {
    return [
      'افتح الرابط أدناه وأدخل رمز الوصول لاستخدام التقويم:',
      shareUrl,
      '',
      `للحصول على رمز الوصول تواصل عبر واتساب: ${phone}`,
      `(${centerName} · ${directorName})`,
    ].join('\n');
  }
  return [
    'ক্যালেন্ডার ব্যবহার করতে নিচের লিংকে ক্লিক করে আপনার Access Code দিন:',
    shareUrl,
    '',
    `Access Code পেতে WhatsApp করুন: ${phone}`,
    `(${centerName} · ${directorName})`,
  ].join('\n');
}

export function buildCalendarDemoUrl(): string {
  if (typeof window === 'undefined') return '/?tab=calendar&demo=true';
  try {
    const url = new URL(window.location.href);
    url.search = '?tab=calendar&demo=true';
    url.hash = '';
    return url.toString();
  } catch {
    return `${window.location.origin}/?tab=calendar&demo=true`;
  }
}

export function buildCalendarDemoMessage(
  siteData: SiteData,
  lang: AppLanguage = 'bn'
): string {
  const demoUrl = buildCalendarDemoUrl();
  const { centerName, directorName, phone } = siteData.profile;
  if (lang === 'en') {
    return [
      'Click the link below to try the free calendar demo:',
      demoUrl,
      '',
      'Test month/year switching, font sizes, templates, and holidays live.',
      `WhatsApp for the full Access Code: ${phone}`,
      `(${centerName} · ${directorName})`,
    ].join('\n');
  }
  if (lang === 'ur') {
    return [
      'کیلنڈر کا فری ڈیمو دیکھنے کے لیے نیچے دیے گئے لنک پر کلک کریں:',
      demoUrl,
      '',
      'مہینہ/سال تبدیل کر کے، فونٹ سائز، ٹیمپلیٹ اور تعطیلات لائیو چیک کریں۔',
      `مکمل Access Code کے لیے واٹس ایپ کریں: ${phone}`,
      `(${centerName} · ${directorName})`,
    ].join('\n');
  }
  if (lang === 'ar') {
    return [
      'انقر على الرابط أدناه لتجربة العرض التجريبي المجاني للتقويم:',
      demoUrl,
      '',
      'جرّب تغيير الشهر والسنة وحجم الخطوط والقوالب والعطلات مباشرة.',
      `للحصول على رمز الوصول الكامل عبر واتساب: ${phone}`,
      `(${centerName} · ${directorName})`,
    ].join('\n');
  }
  return [
    'ক্যালেন্ডারের ফ্রি ডেমো দেখতে নিচের লিংকে ক্লিক করুন:',
    demoUrl,
    '',
    'মাস/বছর পরিবর্তন, ফন্ট সাইজ, টেমপ্লেট ও ছুটির তালিকা লাইভ পরীক্ষা করে দেখুন।',
    `ফুল Access Code নিতে WhatsApp করুন: ${phone}`,
    `(${centerName} · ${directorName})`,
  ].join('\n');
}

export function buildWhatsAppShareUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function triggerFreeDesignDownload(
  titleEn: string,
  titleBn: string,
  formats: string[],
  dimensions: string,
  centerName: string,
  directorName: string,
  phone: string,
  customDownloadUrl?: string,
  fileData?: string,
  fileName?: string
): void {
  if (customDownloadUrl && isSafeHttpUrl(customDownloadUrl)) {
    const a = document.createElement('a');
    a.href = customDownloadUrl.trim();
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return;
  }

  if (fileData && fileData.startsWith('data:')) {
    const safeFile = (fileName || `${titleEn.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'design'}.cdr`).trim();
    const a = document.createElement('a');
    a.href = fileData;
    a.download = safeFile;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return;
  }

  const content = [
    `${centerName} — Design Download & License Voucher`,
    `Director: ${directorName} | Mob/WhatsApp: ${phone}`,
    '============================================================',
    `Design Title (EN): ${titleEn}`,
    `Design Title (BN): ${titleBn}`,
    `Included Formats : ${formats.join(', ')}`,
    `Print Spec       : ${dimensions}`,
    `Access Status    : UNLOCKED (FREE / WEBSITE BUYER VIP ACCESS)`,
    '------------------------------------------------------------',
    `Note: For raw high-resolution CDR/PSD/AI source files or custom`,
    `editing, message us directly on WhatsApp: +91 ${phone}`,
    '============================================================',
  ].join('\n');

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const safeName = titleEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeName || 'design'}-voucher.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
