import { SiteData } from '../types/site';
import { DEFAULT_SITE_DATA } from '../data/defaultSiteData';

const SITE_DATA_KEY = 'hcc_site_data_v1';
const VIP_PASS_KEY = 'hcc_vip_pass_active_v1';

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
    };
  } catch {
    return DEFAULT_SITE_DATA;
  }
}

export function saveSiteData(data: SiteData): void {
  try {
    localStorage.setItem(SITE_DATA_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota issues
  }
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

export function buildWhatsAppUrl(
  countryCode: string,
  phone: string,
  message: string
): string {
  const digits = `${countryCode}${phone}`.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function triggerFreeDesignDownload(
  titleEn: string,
  titleBn: string,
  formats: string[],
  dimensions: string,
  centerName: string,
  directorName: string,
  phone: string,
  customDownloadUrl?: string
): void {
  if (customDownloadUrl && /^https?:\/\//i.test(customDownloadUrl.trim())) {
    const a = document.createElement('a');
    a.href = customDownloadUrl.trim();
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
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
