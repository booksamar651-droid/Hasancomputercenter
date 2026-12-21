export type SiteSection =
  | 'home'
  | 'designs'
  | 'website'
  | 'courses'
  | 'calendar'
  | 'owner';

export type PricingMode = 'paid' | 'free';

export type DesignCategory =
  | 'calendar'
  | 'islamic'
  | 'invitation'
  | 'banner'
  | 'madrasa'
  | 'business';

export interface DesignItem {
  id: string;
  titleEn: string;
  titleBn: string;
  category: DesignCategory;
  description: string;
  formats: string[];
  dimensions: string;
  price: number;
  pricingMode: PricingMode;
  includedInWebsitePass: boolean;
  imageUrl: string;
  featured?: boolean;
  downloadUrl?: string;
  downloadFileName?: string;
  downloadFileData?: string;
  downloadFileSize?: number;
}

export interface WebsiteCustomizationOption {
  id: string;
  titleEn: string;
  titleBn: string;
  description: string;
  pricingMode: PricingMode;
  price: number;
}

export interface WebsitePackageConfig {
  titleEn: string;
  titleBn: string;
  tagline: string;
  pricingMode: PricingMode;
  price: number;
  originalPrice: number;
  allDesignsFreeForBuyers: boolean;
  vipAccessCode: string;
  includedFeatures: string[];
  customizationOptions: WebsiteCustomizationOption[];
}

export interface CourseSyllabusModule {
  heading: string;
  topics: string[];
}

export interface CourseItem {
  id: string;
  titleEn: string;
  titleBn: string;
  level: string;
  duration: string;
  schedule: string;
  pricingMode: PricingMode;
  fee: number;
  monthlyFee?: number;
  certificate: boolean;
  softwareTools: string[];
  syllabusModules: CourseSyllabusModule[];
  careerOutcomes: string[];
  imageUrl: string;
}

export interface CenterProfile {
  centerName: string;
  websiteTitle?: string;
  directorName: string;
  directorTitle: string;
  phone: string;
  whatsappCountryCode: string;
  address: string;
  taglineEn: string;
  taglineBn: string;
  hours: string;
}

export interface CalendarLicenseKey {
  id: string;
  code: string; // e.g. HCC-2026-AB12
  buyerName: string;
  buyerPhone: string;
  active: boolean;
  createdAt: string;
  note?: string;
}

export interface CalendarAccessConfig {
  freeForEveryone: boolean;
  demoModeEnabled: boolean;
  masterOwnerCode: string;
  licenseKeys: CalendarLicenseKey[];
}

export interface SiteData {
  profile: CenterProfile;
  designs: DesignItem[];
  websitePackage: WebsitePackageConfig;
  courses: CourseItem[];
  calendarAccess: CalendarAccessConfig;
}
