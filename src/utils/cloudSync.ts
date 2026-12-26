import {
  User,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  BannersConfig,
  CalendarLicenseKey,
  CourseItem,
  DesignItem,
  SiteData,
  WebsitePackageConfig,
} from '../types/site';
import {
  ADMIN_OWNER_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';
import { sanitizeBannersConfig } from './siteStorage';

const MASTER_HASH_PREFIX = 'hcc_master_v1:';
const CODE_ID_REGEX = /^[A-Z0-9_-]{4,40}$/;

export function isFirebaseAdminUser(user: User | null): boolean {
  if (!user || !user.emailVerified || !user.email) return false;
  return user.email.trim().toLowerCase() === ADMIN_OWNER_EMAIL;
}

export async function hashMasterCode(rawCode: string): Promise<string> {
  const clean = rawCode.trim().toUpperCase();
  const encoder = new TextEncoder();
  const data = encoder.encode(`${MASTER_HASH_PREFIX}${clean}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function isValidCloudCodeFormat(rawCode: string): boolean {
  return CODE_ID_REGEX.test(rawCode.trim().toUpperCase());
}

/**
 * Strips oversized inline base64 payloads so Firestore's 1MB document limit is never exceeded.
 */
function stripLargeDataUrl(value: string | undefined, maxBytes = 80_000): string | undefined {
  if (!value) return undefined;
  if (value.startsWith('data:') && value.length > maxBytes) {
    return undefined;
  }
  return value;
}

function sanitizeDesignsForCloud(designs: DesignItem[]): DesignItem[] {
  return designs.slice(0, 100).map((d) => {
    const cleanImg = stripLargeDataUrl(d.imageUrl, 60_000) || d.imageUrl;
    const next: DesignItem = {
      id: d.id,
      titleEn: d.titleEn,
      titleBn: d.titleBn,
      category: d.category,
      description: d.description,
      formats: Array.isArray(d.formats) ? d.formats.slice(0, 12) : [],
      dimensions: d.dimensions,
      price: Number.isFinite(d.price) ? d.price : 0,
      pricingMode: d.pricingMode === 'free' ? 'free' : 'paid',
      includedInWebsitePass: Boolean(d.includedInWebsitePass),
      imageUrl: cleanImg.startsWith('data:') && cleanImg.length > 60_000 ? '' : cleanImg,
    };
    if (d.featured !== undefined) next.featured = Boolean(d.featured);
    if (d.downloadUrl) next.downloadUrl = d.downloadUrl;
    if (d.downloadFileName) next.downloadFileName = d.downloadFileName;
    if (d.downloadFileSize) next.downloadFileSize = d.downloadFileSize;
    // Omit oversized base64 file binaries (use external Drive/URL for large CDR files)
    const safeFileData = stripLargeDataUrl(d.downloadFileData, 60_000);
    if (safeFileData) next.downloadFileData = safeFileData;
    return next;
  });
}

function sanitizeBannersForCloud(banners?: BannersConfig): BannersConfig {
  const clean = sanitizeBannersConfig(banners);
  const safeSlides = clean.adSlides.slice(0, 20).map((s) => {
    const safeUrl = stripLargeDataUrl(s.imageUrl, 60_000);
    return {
      id: s.id,
      enabled: s.enabled,
      imageUrl: safeUrl ?? '',
      title: s.title,
      subtitle: s.subtitle,
      buttonText: s.buttonText,
      linkTarget: s.linkTarget,
      ...(s.linkUrl ? { linkUrl: s.linkUrl } : {}),
      overlayOpacity: s.overlayOpacity,
    };
  });
  const safePages = { ...clean.pageBanners };
  (Object.keys(safePages) as Array<keyof typeof safePages>).forEach((k) => {
    const safeUrl = stripLargeDataUrl(safePages[k].imageUrl, 60_000);
    safePages[k] = {
      ...safePages[k],
      imageUrl: safeUrl ?? '',
    };
  });
  return {
    adSliderEnabled: clean.adSliderEnabled,
    adSliderIntervalSec: clean.adSliderIntervalSec,
    adSlides: safeSlides,
    pageBanners: safePages,
  };
}

export interface PublicCloudSiteConfig {
  profile: SiteData['profile'];
  freeForEveryone: boolean;
  demoModeEnabled: boolean;
  banners?: BannersConfig;
  designs?: DesignItem[];
  websitePackage?: WebsitePackageConfig;
  courses?: CourseItem[];
}

export async function fetchPublicSiteConfig(): Promise<PublicCloudSiteConfig | null> {
  const path = 'siteConfig/public';
  try {
    const snap = await getDoc(doc(db, 'siteConfig', 'public'));
    if (!snap.exists()) return null;
    const data = snap.data() as Record<string, unknown>;
    return {
      profile: data.profile as SiteData['profile'],
      freeForEveryone: Boolean(data.freeForEveryone),
      demoModeEnabled: data.demoModeEnabled !== false,
      banners: data.banners ? sanitizeBannersConfig(data.banners) : undefined,
      designs: Array.isArray(data.designs) ? (data.designs as DesignItem[]) : undefined,
      websitePackage: data.websitePackage as WebsitePackageConfig | undefined,
      courses: Array.isArray(data.courses) ? (data.courses as CourseItem[]) : undefined,
    };
  } catch (error) {
    // Public read failure should fall back gracefully to local data without crashing the UI
    console.warn('Could not fetch public siteConfig from cloud:', error);
    return null;
  }
}

export async function pushPublicSiteConfig(siteData: SiteData): Promise<void> {
  if (!isFirebaseAdminUser(auth.currentUser)) return;
  const path = 'siteConfig/public';
  try {
    const cleanProfile: Record<string, string> = {
      centerName: siteData.profile.centerName || 'Hasan Computer Center',
      directorName: siteData.profile.directorName || '',
      directorTitle: siteData.profile.directorTitle || '',
      phone: siteData.profile.phone || '',
      whatsappCountryCode: siteData.profile.whatsappCountryCode || '91',
      address: siteData.profile.address || '',
      taglineEn: siteData.profile.taglineEn || '',
      taglineBn: siteData.profile.taglineBn || '',
      hours: siteData.profile.hours || '',
    };
    if (siteData.profile.websiteTitle) {
      cleanProfile.websiteTitle = siteData.profile.websiteTitle;
    }

    await setDoc(doc(db, 'siteConfig', 'public'), {
      profile: cleanProfile,
      freeForEveryone: Boolean(siteData.calendarAccess?.freeForEveryone),
      demoModeEnabled: Boolean(siteData.calendarAccess?.demoModeEnabled),
      banners: sanitizeBannersForCloud(siteData.banners),
      designs: sanitizeDesignsForCloud(siteData.designs),
      websitePackage: siteData.websitePackage,
      courses: siteData.courses.slice(0, 50),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export type CloudCodeCheckStatus =
  | 'valid_master'
  | 'valid_license'
  | 'suspended'
  | 'not_found'
  | 'error';

export async function verifyMasterCodeInCloud(rawCode: string): Promise<boolean> {
  const clean = rawCode.trim().toUpperCase();
  if (!clean) return false;
  try {
    const codeHash = await hashMasterCode(clean);
    const snap = await getDoc(doc(db, 'masterAccess', codeHash));
    return snap.exists() && snap.data()?.active === true;
  } catch (error) {
    console.warn('Cloud master code check error:', error);
    return false;
  }
}

export async function verifyAccessCodeInCloud(
  rawCode: string
): Promise<CloudCodeCheckStatus> {
  const clean = rawCode.trim().toUpperCase();
  if (!clean) return 'not_found';

  try {
    // 1. Check hashed Owner Master Code
    const isMaster = await verifyMasterCodeInCloud(clean);
    if (isMaster) return 'valid_master';

    // 2. Check buyer Access Code (non-PII doc)
    if (!isValidCloudCodeFormat(clean)) return 'not_found';
    const snap = await getDoc(doc(db, 'accessCodes', clean));
    if (!snap.exists()) return 'not_found';
    return snap.data()?.active === true ? 'valid_license' : 'suspended';
  } catch (error) {
    console.warn('Cloud access code verification error:', error);
    return 'error';
  }
}

export async function setCloudMasterCode(
  nextMasterCode: string,
  previousMasterCode?: string
): Promise<void> {
  if (!isFirebaseAdminUser(auth.currentUser)) return;
  const cleanNext = nextMasterCode.trim().toUpperCase();
  if (!cleanNext) return;
  const nextHash = await hashMasterCode(cleanNext);
  const path = `masterAccess/${nextHash}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'masterAccess', nextHash), {
      active: true,
      updatedAt: serverTimestamp(),
    });
    if (previousMasterCode && previousMasterCode.trim().toUpperCase() !== cleanNext) {
      const prevHash = await hashMasterCode(previousMasterCode);
      batch.delete(doc(db, 'masterAccess', prevHash));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function upsertCloudLicenseKey(item: CalendarLicenseKey): Promise<void> {
  if (!isFirebaseAdminUser(auth.currentUser)) return;
  const cleanCode = item.code.trim().toUpperCase();
  if (!isValidCloudCodeFormat(cleanCode)) return;
  const path = `accessCodes/${cleanCode}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'accessCodes', cleanCode), {
      code: cleanCode,
      active: item.active !== false,
      updatedAt: serverTimestamp(),
    });
    const record: Record<string, unknown> = {
      code: cleanCode,
      buyerName: (item.buyerName || '').trim().slice(0, 120),
      buyerPhone: (item.buyerPhone || '').replace(/\D/g, '').slice(0, 30),
      active: item.active !== false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (item.note?.trim()) {
      record.note = item.note.trim().slice(0, 240);
    }
    batch.set(doc(db, 'licenseRecords', cleanCode), record);
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function toggleCloudLicenseKey(code: string, active: boolean): Promise<void> {
  if (!isFirebaseAdminUser(auth.currentUser)) return;
  const cleanCode = code.trim().toUpperCase();
  if (!isValidCloudCodeFormat(cleanCode)) return;
  const path = `accessCodes/${cleanCode}`;
  try {
    const batch = writeBatch(db);
    batch.set(
      doc(db, 'accessCodes', cleanCode),
      { code: cleanCode, active, updatedAt: serverTimestamp() },
      { merge: true }
    );
    batch.update(doc(db, 'licenseRecords', cleanCode), {
      active,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudLicenseKey(code: string): Promise<void> {
  if (!isFirebaseAdminUser(auth.currentUser)) return;
  const cleanCode = code.trim().toUpperCase();
  if (!isValidCloudCodeFormat(cleanCode)) return;
  const path = `accessCodes/${cleanCode}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'accessCodes', cleanCode));
    batch.delete(doc(db, 'licenseRecords', cleanCode));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

function timestampToIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string' && val) return val;
  return new Date().toISOString();
}

export async function fetchAdminLicenseRecords(): Promise<CalendarLicenseKey[]> {
  if (!isFirebaseAdminUser(auth.currentUser)) return [];
  const path = 'licenseRecords';
  try {
    const snap = await getDocs(
      querySafeLicenseRecords()
    );
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: `cloud-${d.id}`,
        code: String(data.code || d.id).toUpperCase(),
        buyerName: String(data.buyerName || ''),
        buyerPhone: String(data.buyerPhone || ''),
        active: data.active !== false,
        createdAt: timestampToIso(data.createdAt),
        note: typeof data.note === 'string' ? data.note : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

function querySafeLicenseRecords() {
  return query(
    collection(db, 'licenseRecords'),
    orderBy('createdAt', 'desc'),
    limit(200)
  );
}

export async function syncAllLocalSiteDataToCloud(siteData: SiteData): Promise<void> {
  if (!isFirebaseAdminUser(auth.currentUser)) {
    throw new Error('ADMIN_REQUIRED');
  }
  // 1. Public site config
  await pushPublicSiteConfig(siteData);
  // 2. Active Owner Master Code (hashed)
  if (siteData.calendarAccess?.masterOwnerCode) {
    await setCloudMasterCode(siteData.calendarAccess.masterOwnerCode);
  }
  // 3. All license keys (split into non-PII lookup + admin metadata)
  for (const key of siteData.calendarAccess.licenseKeys.slice(0, 100)) {
    await upsertCloudLicenseKey(key);
  }
}

// --- Google Auth & Cloud Users ---
export interface CloudUserProfile {
  uid: string;
  fullName: string;
  email: string;
  photoURL?: string;
  calendarAccess: boolean;
  paidDesignsAccess: boolean;
  createdAt: string;
}

export async function signInWithGooglePopup(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}

export async function ensureCloudUserProfile(user: User): Promise<CloudUserProfile> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      const data = existing.data() as Record<string, unknown>;
      return {
        uid: user.uid,
        fullName: String(data.fullName || user.displayName || user.email || 'User'),
        email: String(data.email || user.email || ''),
        photoURL: typeof data.photoURL === 'string' ? data.photoURL : undefined,
        calendarAccess: data.calendarAccess === true,
        paidDesignsAccess: data.paidDesignsAccess === true,
        createdAt: timestampToIso(data.createdAt),
      };
    }
    const payload: Record<string, unknown> = {
      uid: user.uid,
      fullName: (user.displayName || user.email || 'User').slice(0, 120),
      email: (user.email || '').slice(0, 160),
      calendarAccess: false,
      paidDesignsAccess: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (user.photoURL) {
      payload.photoURL = user.photoURL.slice(0, 500);
    }
    await setDoc(ref, payload);
    return {
      uid: user.uid,
      fullName: String(payload.fullName),
      email: String(payload.email),
      photoURL: user.photoURL || undefined,
      calendarAccess: false,
      paidDesignsAccess: false,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchCloudUserProfile(uid: string): Promise<CloudUserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data() as Record<string, unknown>;
    return {
      uid,
      fullName: String(data.fullName || ''),
      email: String(data.email || ''),
      photoURL: typeof data.photoURL === 'string' ? data.photoURL : undefined,
      calendarAccess: data.calendarAccess === true,
      paidDesignsAccess: data.paidDesignsAccess === true,
      createdAt: timestampToIso(data.createdAt),
    };
  } catch (error) {
    console.warn('Could not read cloud user profile:', error);
    return null;
  }
}

export async function listCloudUsers(): Promise<CloudUserProfile[]> {
  if (!isFirebaseAdminUser(auth.currentUser)) return [];
  const path = 'users';
  try {
    const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        uid: d.id,
        fullName: String(data.fullName || ''),
        email: String(data.email || ''),
        photoURL: typeof data.photoURL === 'string' ? data.photoURL : undefined,
        calendarAccess: data.calendarAccess === true,
        paidDesignsAccess: data.paidDesignsAccess === true,
        createdAt: timestampToIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function toggleCloudUserAccess(
  uid: string,
  field: 'calendarAccess' | 'paidDesignsAccess',
  nextValue: boolean
): Promise<void> {
  if (!isFirebaseAdminUser(auth.currentUser)) return;
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      [field]: nextValue,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudUserProfile(uid: string): Promise<void> {
  if (!isFirebaseAdminUser(auth.currentUser)) return;
  const path = `users/${uid}`;
  try {
    await deleteDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
