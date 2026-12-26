import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  CheckCircle2,
  Download,
  Eye,
  Home,
  KeyRound,
  LocateFixed,
  Lock,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  MessageCircle,
  Moon,
  Phone,
  Share2,
  ShoppingBag,
  SlidersHorizontal,
  Sun,
  UserCircle2,
  X,
} from 'lucide-react';
import {
  ActiveView,
  BengaliCalendarSystem,
  CalendarDisplayMode,
  CalendarEvent,
  CalendarLocationId,
  CalendarSettings,
  EnrichedDay,
  HijriCalendarSystem,
  LanguageDirection,
  PageLayout,
  SideAlignment,
  SimpleDate,
  WeekdayPosition,
  WeekendPreset,
} from './types/calendar';
import { DesignItem, RegisteredUserAccount, SiteData, SiteSection } from './types/site';
import {
  GREGORIAN_MONTHS,
  formatNum,
  getActiveMonthList,
  getActiveYearOptions,
  getDateCoordsForMode,
  getEffectiveLang,
  getTodaySimpleDate,
  gregorianToBengali,
  gregorianToHijri,
  resolveEffectiveSideAlignment,
  toArabicDigits,
  toBengaliDigits,
} from './utils/calendarEngine';
import {
  loadEvents,
  loadSettings,
  resetDefaultEvents,
  saveEvents,
  saveSettings,
} from './utils/storage';
import {
  CALENDAR_ACCESS_CODE_KEY,
  OWNER_AUTH_KEY,
  SITE_DATA_KEY,
  buildCalendarShareMessage,
  buildWhatsAppUrl,
  clearCalendarAccessCode,
  clearOwnerAuth,
  copyTextToClipboard,
  getBannersConfig,
  getSuspendedLicenseKey,
  isCalendarAccessCodeValid,
  isOwnerMasterCode,
  loadCalendarAccessCode,
  loadOwnerAuth,
  loadSiteData,
  loadVipPassActive,
  saveCalendarAccessCode,
  saveOwnerAuth,
  saveSiteData,
  saveVipPassActive,
  triggerFreeDesignDownload,
} from './utils/siteStorage';
import {
  CALENDAR_LOCATIONS,
  applyLocationToSettings,
  detectLocationFromCoordinates,
  detectLocationFromTimezone,
  getLocationPreset,
} from './utils/calendarLocations';
import { HomeView } from './components/HomeView';
import { DesignStoreView } from './components/DesignStoreView';
import { WebsitePackageView } from './components/WebsitePackageView';
import { CoursesView } from './components/CoursesView';
import { OwnerPanelView } from './components/OwnerPanelView';
import { CartDrawer } from './components/CartDrawer';
import { MonthlyView } from './components/MonthlyView';
import { AnnualView } from './components/AnnualView';
import { RamadanView } from './components/RamadanView';
import { DateConverter } from './components/DateConverter';
import { EventAdminView } from './components/EventAdminView';
import { EventFormModal } from './components/EventFormModal';
import { ExportModal } from './components/ExportModal';
import { DesignCustomizationPanel } from './components/DesignCustomizationPanel';
import { CalendarAccessGate } from './components/CalendarAccessGate';
import { PaidDesignAccessModal } from './components/PaidDesignAccessModal';
import { UserAuthModal } from './components/UserAuthModal';
import { MyAccountModal } from './components/MyAccountModal';
import { DemoRestrictedModal } from './components/DemoRestrictedModal';
import { OwnerLoginGate } from './components/OwnerLoginGate';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import {
  CURRENT_USER_ID_KEY,
  REGISTERED_USERS_KEY,
  clearCurrentUserId,
  loadCurrentUserId,
  loadRegisteredUsers,
  saveRegisteredUsers,
} from './utils/userAuth';
import { auth, testConnection } from './lib/firebase';
import {
  deleteCloudLicenseKey,
  fetchAdminLicenseRecords,
  fetchPublicSiteConfig,
  isFirebaseAdminUser,
  pushPublicSiteConfig,
  setCloudMasterCode,
  signInWithGooglePopup,
  signOutFirebase,
  syncAllLocalSiteDataToCloud,
  toggleCloudLicenseKey,
  upsertCloudLicenseKey,
  verifyAccessCodeInCloud,
} from './utils/cloudSync';
import { useLanguage } from './i18n/LanguageContext';
import { AppLanguage, LANGUAGE_OPTIONS, interpolate } from './i18n/translations';

const SITE_NAV_ORDER: SiteSection[] = [
  'home',
  'designs',
  'website',
  'courses',
  'calendar',
  'owner',
];

const CALENDAR_MODE_TABS: { id: CalendarDisplayMode; label: string }[] = [
  { id: 'all', label: 'All 3' },
  { id: 'english', label: 'English' },
  { id: 'bengali', label: 'বাংলা' },
  { id: 'arabic', label: 'العربية' },
];

const WhatsAppGlyph = () => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className="w-3.5 h-3.5 shrink-0"
  >
    <path d="M12.031 2C6.504 2 2.008 6.496 2.008 12.023c0 1.766.462 3.49 1.339 5.012L2 22l5.106-1.339a9.973 9.973 0 0 0 4.925 1.298h.004c5.526 0 10.023-4.496 10.023-10.023C22.058 6.496 17.558 2 12.031 2zm5.847 14.23c-.246.693-1.441 1.326-1.988 1.404-.508.074-1.15.105-1.855-.118-.428-.136-.977-.318-1.68-.622-2.957-1.276-4.888-4.253-5.036-4.45-.148-.197-1.202-1.6-1.202-3.052 0-1.452.762-2.166 1.032-2.461.27-.295.59-.369.787-.369.197 0 .394.002.566.01.182.009.426-.069.666.508.246.591.836 2.043.91 2.19.074.148.123.32.025.517-.098.197-.148.32-.295.492-.148.172-.31.384-.443.516-.148.148-.301.309-.13.604.172.295.765 1.262 1.643 2.044 1.129 1.006 2.081 1.318 2.376 1.466.295.148.468.123.64-.074.172-.197.738-.861.935-1.157.197-.295.394-.246.664-.148.27.098 1.723.812 2.018.96.295.148.492.221.566.344.074.123.074.713-.172 1.406z" />
  </svg>
);

export default function App() {
  const { lang: appLang, setLang: setAppLang, t, isRtl } = useLanguage();
  // Website Store, Courses & Owner Data
  const detectOwnerRoute = () => {
    try {
      const params = new URLSearchParams(window.location.search);
      const ownerParam = params.get('owner')?.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      return ownerParam === 'true' || ownerParam === '1' || hash === '#owner';
    } catch {
      return false;
    }
  };

  const [ownerAuthenticated, setOwnerAuthenticated] = useState<boolean>(() =>
    loadOwnerAuth()
  );
  const [ownerRouteRequested, setOwnerRouteRequested] = useState<boolean>(() =>
    detectOwnerRoute()
  );

  const detectDemoRoute = () => {
    try {
      const params = new URLSearchParams(window.location.search);
      const demo = params.get('demo')?.toLowerCase();
      return demo === 'true' || demo === '1';
    } catch {
      return false;
    }
  };

  const [siteSection, setSiteSection] = useState<SiteSection>(() => {
    try {
      if (detectOwnerRoute() && loadOwnerAuth()) return 'owner';
      const tab = new URLSearchParams(window.location.search).get('tab')?.toLowerCase();
      if (tab === 'calendar' || detectDemoRoute()) return 'calendar';
    } catch {
      // Ignore URL parsing errors
    }
    return 'home';
  });
  const [siteData, setSiteData] = useState<SiteData>(() => loadSiteData());

  // Keep browser tab title synced with Owner-configured Website Name / Browser Title
  useEffect(() => {
    const title =
      siteData.profile.websiteTitle?.trim() ||
      siteData.profile.centerName?.trim() ||
      'Hasan Computer Center';
    if (typeof document !== 'undefined') {
      document.title = title;
    }
  }, [siteData.profile.websiteTitle, siteData.profile.centerName]);
  const [vipPassActive, setVipPassActive] = useState<boolean>(() => loadVipPassActive());
  const [unlockedCalendarCode, setUnlockedCalendarCode] = useState<string>(() =>
    loadCalendarAccessCode()
  );
  const [cloudVerifiedCode, setCloudVerifiedCode] = useState<string>(() => {
    try {
      return (localStorage.getItem('hcc_cloud_verified_code_v1') || '').trim().toUpperCase();
    } catch {
      return '';
    }
  });
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isCloudSyncing, setIsCloudSyncing] = useState(false);
  const publicSyncTimerRef = useRef<number | null>(null);
  const isCloudAdmin = useMemo(() => isFirebaseAdminUser(firebaseUser), [firebaseUser]);
  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUserAccount[]>(() =>
    loadRegisteredUsers()
  );
  const [currentUserId, setCurrentUserId] = useState<string>(() => loadCurrentUserId());
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [demoModeActive, setDemoModeActive] = useState<boolean>(() => detectDemoRoute());
  const [demoBlockedAction, setDemoBlockedAction] = useState<string | null>(null);
  const [lockedDesignPrompt, setLockedDesignPrompt] = useState<DesignItem | null>(null);
  const [cartItemIds, setCartItemIds] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  // Cloud startup check + live public config pull + cross-device Access Code re-verification
  useEffect(() => {
    let active = true;
    void testConnection();

    void (async () => {
      const cloudConfig = await fetchPublicSiteConfig();
      if (!active || !cloudConfig) return;
      setSiteData((prev) => {
        const merged: SiteData = {
          ...prev,
          profile: cloudConfig.profile ? { ...prev.profile, ...cloudConfig.profile } : prev.profile,
          banners: cloudConfig.banners ?? prev.banners,
          designs:
            cloudConfig.designs && cloudConfig.designs.length > 0
              ? cloudConfig.designs
              : prev.designs,
          websitePackage: cloudConfig.websitePackage ?? prev.websitePackage,
          courses:
            cloudConfig.courses && cloudConfig.courses.length > 0
              ? cloudConfig.courses
              : prev.courses,
          calendarAccess: {
            ...prev.calendarAccess,
            freeForEveryone: cloudConfig.freeForEveryone,
            demoModeEnabled: cloudConfig.demoModeEnabled,
          },
        };
        saveSiteData(merged);
        return merged;
      });
    })();

    const savedCode = loadCalendarAccessCode();
    if (savedCode) {
      void (async () => {
        const status = await verifyAccessCodeInCloud(savedCode);
        if (!active) return;
        if (status === 'valid_master' || status === 'valid_license') {
          setCloudVerifiedCode(savedCode);
          try {
            localStorage.setItem('hcc_cloud_verified_code_v1', savedCode);
          } catch {
            // Ignore storage errors
          }
        } else if (status === 'suspended') {
          setCloudVerifiedCode('');
          try {
            localStorage.removeItem('hcc_cloud_verified_code_v1');
          } catch {
            // Ignore storage errors
          }
        }
      })();
    }

    const unsub = onAuthStateChanged(auth, (fbUser) => {
      if (!active) return;
      setFirebaseUser(fbUser);
      if (isFirebaseAdminUser(fbUser)) {
        void (async () => {
          try {
            const cloudKeys = await fetchAdminLicenseRecords();
            if (!active || cloudKeys.length === 0) return;
            setSiteData((prev) => {
              const seen = new Set(cloudKeys.map((k) => k.code.toUpperCase()));
              const localOnly = prev.calendarAccess.licenseKeys.filter(
                (k) => !seen.has(k.code.toUpperCase())
              );
              const next: SiteData = {
                ...prev,
                calendarAccess: {
                  ...prev.calendarAccess,
                  licenseKeys: [...cloudKeys, ...localOnly],
                },
              };
              saveSiteData(next);
              return next;
            });
          } catch {
            // Ignore initial admin list read issues
          }
        })();
      }
    });

    return () => {
      active = false;
      unsub();
      if (publicSyncTimerRef.current) {
        window.clearTimeout(publicSyncTimerRef.current);
      }
    };
  }, []);

  const currentUser = useMemo(() => {
    if (!currentUserId) return null;
    return registeredUsers.find((u) => u.id === currentUserId) ?? null;
  }, [registeredUsers, currentUserId]);

  const hasValidAccessCode = useMemo(() => {
    if (isCalendarAccessCodeValid(unlockedCalendarCode, siteData)) return true;
    const clean = unlockedCalendarCode.trim().toUpperCase();
    return Boolean(clean && cloudVerifiedCode === clean);
  }, [unlockedCalendarCode, siteData, cloudVerifiedCode]);

  // Separate access checks: logging in alone NEVER unlocks Calendar or Paid Designs.
  // Only Owner approval ON, an active Access Code, Free-for-Everyone mode, or Owner session unlocks them.
  const isCalendarUnlocked = useMemo(() => {
    if (siteData.calendarAccess?.freeForEveryone) return true;
    if (ownerAuthenticated) return true;
    if (hasValidAccessCode) return true;
    return Boolean(currentUser?.calendarAccess);
  }, [siteData.calendarAccess?.freeForEveryone, ownerAuthenticated, hasValidAccessCode, currentUser]);

  const isPaidDesignsUnlocked = useMemo(() => {
    if (siteData.calendarAccess?.freeForEveryone) return true;
    if (ownerAuthenticated) return true;
    if (hasValidAccessCode) return true;
    return Boolean(currentUser?.paidDesignsAccess);
  }, [siteData.calendarAccess?.freeForEveryone, ownerAuthenticated, hasValidAccessCode, currentUser]);

  const isSiteUnlocked = isCalendarUnlocked;

  const suspendedLicenseKey = useMemo(() => {
    if (siteData.calendarAccess?.freeForEveryone || ownerAuthenticated || currentUser?.calendarAccess) {
      return null;
    }
    return getSuspendedLicenseKey(unlockedCalendarCode, siteData);
  }, [siteData, unlockedCalendarCode, ownerAuthenticated, currentUser]);

  const isDemoAllowed = Boolean(siteData.calendarAccess?.demoModeEnabled);
  const isDemoMode = !isSiteUnlocked && isDemoAllowed && demoModeActive;
  const canViewCalendar = isSiteUnlocked || isDemoMode;
  const showOwnerLogin = ownerRouteRequested && !ownerAuthenticated;

  const siteNavItems = useMemo(
    () =>
      SITE_NAV_ORDER.map((id) => ({
        id,
        label:
          id === 'home'
            ? t.nav.home
            : id === 'designs'
              ? t.nav.designs
              : id === 'website'
                ? t.nav.website
                : id === 'courses'
                  ? t.nav.courses
                  : id === 'calendar'
                    ? t.nav.calendar
                    : t.nav.owner,
      })),
    [t]
  );

  const calendarSubTabs = useMemo<{ id: ActiveView; label: string }[]>(
    () => [
      { id: 'monthly', label: t.calendar.subMonthly },
      { id: 'annual', label: t.calendar.subAnnual },
      { id: 'ramadan', label: t.calendar.subRamadan },
      { id: 'converter', label: t.calendar.subConverter },
      { id: 'events', label: t.calendar.subEvents },
    ],
    [t]
  );

  const visibleNavItems = useMemo(() => {
    if (showOwnerLogin) return [];
    return siteNavItems.filter((item) => item.id !== 'owner' || ownerAuthenticated);
  }, [showOwnerLogin, ownerAuthenticated, siteNavItems]);

  const demoBuyWhatsAppUrl = useMemo(() => {
    const msg =
      appLang === 'bn'
        ? `আসসালামু আলাইকুম ${siteData.profile.directorName}, আমি ${siteData.profile.centerName}-এর ক্যালেন্ডার ডেমো দেখেছি। ফুল এক্সপোর্ট ও ওয়াটারমার্ক ছাড়া ব্যবহারের জন্য Access Code কিনতে চাই।`
        : appLang === 'ur'
          ? `السلام علیکم ${siteData.profile.directorName}، میں نے ${siteData.profile.centerName} کا کیلنڈر ڈیمو دیکھا ہے۔ واٹر مارک کے بغیر مکمل ایکسپورٹ کے لیے Access Code خریدنا چاہتا ہوں۔`
          : appLang === 'ar'
            ? `السلام عليكم ${siteData.profile.directorName}، لقد جربت النسخة التجريبية لتقويم ${siteData.profile.centerName} وأرغب في شراء رمز الدخول الكامل بدون علامة مائية.`
            : `Assalamu Alaikum ${siteData.profile.directorName}, I tried the calendar demo on ${siteData.profile.centerName}. I would like to buy an Access Code for full exports without watermark.`;
    return buildWhatsAppUrl(
      siteData.profile.whatsappCountryCode,
      siteData.profile.phone,
      msg
    );
  }, [siteData.profile, appLang]);

  const clearDemoQueryParam = () => {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has('demo')) {
        url.searchParams.delete('demo');
        window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
      }
    } catch {
      // Ignore history errors
    }
  };

  const clearOwnerRouteParams = () => {
    try {
      const url = new URL(window.location.href);
      let changed = false;
      if (url.searchParams.has('owner')) {
        url.searchParams.delete('owner');
        changed = true;
      }
      if (url.hash.toLowerCase() === '#owner') {
        url.hash = '';
        changed = true;
      }
      if (changed) {
        window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
      }
    } catch {
      // Ignore history errors
    }
  };

  const handleOwnerLoginSuccess = (code: string) => {
    const clean = code.trim().toUpperCase();
    saveOwnerAuth(true);
    setOwnerAuthenticated(true);
    saveCalendarAccessCode(clean);
    setUnlockedCalendarCode(clean);
    setOwnerRouteRequested(false);
    setDemoModeActive(false);
    setDemoBlockedAction(null);
    clearDemoQueryParam();
    clearOwnerRouteParams();
    setSiteSection('owner');
    showToast(t.uiExtra.toastOwnerUnlocked);
  };

  const handleLogoutOwner = () => {
    clearOwnerAuth();
    setOwnerAuthenticated(false);
    setOwnerRouteRequested(false);
    if (isCloudAdmin) {
      void signOutFirebase().catch(() => {});
    }
    if (isOwnerMasterCode(unlockedCalendarCode, siteData) || cloudVerifiedCode === unlockedCalendarCode) {
      clearCalendarAccessCode();
      setUnlockedCalendarCode('');
      setCloudVerifiedCode('');
      try {
        localStorage.removeItem('hcc_cloud_verified_code_v1');
      } catch {
        // Ignore storage errors
      }
    }
    clearOwnerRouteParams();
    clearDemoQueryParam();
    setSiteSection('home');
    showToast(t.uiExtra.toastOwnerLoggedOut);
  };

  const updateSiteData = (next: SiteData): boolean => {
    const prev = siteData;
    const saved = saveSiteData(next);
    if (!saved) return false;
    setSiteData(next);

    // Real-time cloud sync when Owner is signed in via Google
    if (isCloudAdmin) {
      const prevMaster = prev.calendarAccess.masterOwnerCode.trim().toUpperCase();
      const nextMaster = next.calendarAccess.masterOwnerCode.trim().toUpperCase();
      if (nextMaster && nextMaster !== prevMaster) {
        void setCloudMasterCode(nextMaster, prevMaster).catch(() => {});
      }

      const prevMap = new Map(prev.calendarAccess.licenseKeys.map((k) => [k.code.toUpperCase(), k]));
      const nextMap = new Map(next.calendarAccess.licenseKeys.map((k) => [k.code.toUpperCase(), k]));
      nextMap.forEach((item, code) => {
        const old = prevMap.get(code);
        if (!old) {
          void upsertCloudLicenseKey(item).catch(() => {});
        } else if (old.active !== item.active) {
          void toggleCloudLicenseKey(code, item.active).catch(() => {});
        }
      });
      prevMap.forEach((_, code) => {
        if (!nextMap.has(code)) {
          void deleteCloudLicenseKey(code).catch(() => {});
        }
      });

      if (publicSyncTimerRef.current) {
        window.clearTimeout(publicSyncTimerRef.current);
      }
      publicSyncTimerRef.current = window.setTimeout(() => {
        void pushPublicSiteConfig(next).catch(() => {});
      }, 600);
    }

    return true;
  };

  const handleConnectCloudAdmin = async () => {
    setIsCloudSyncing(true);
    try {
      const user = await signInWithGooglePopup();
      if (!isFirebaseAdminUser(user)) {
        await signOutFirebase();
        showToast('Only the owner Google account is authorized for Cloud Sync.');
        return;
      }
      await syncAllLocalSiteDataToCloud(siteData);
      showToast('Cloud Sync connected & all local codes/settings uploaded!');
    } catch {
      showToast('Could not connect Cloud Sync. Please try again.');
    } finally {
      setIsCloudSyncing(false);
    }
  };

  const handleSyncAllToCloud = async () => {
    if (!isCloudAdmin) return;
    setIsCloudSyncing(true);
    try {
      await syncAllLocalSiteDataToCloud(siteData);
      showToast('All Access Codes, Master Code & settings synced to cloud!');
    } catch {
      showToast('Cloud sync failed. Please check your connection.');
    } finally {
      setIsCloudSyncing(false);
    }
  };

  const handleUnlockCalendar = (code: string, siteDataOverride?: SiteData) => {
    const clean = code.trim().toUpperCase();
    const targetData = siteDataOverride ?? siteData;
    const isMaster = isOwnerMasterCode(clean, targetData);
    saveCalendarAccessCode(clean);
    setUnlockedCalendarCode(clean);
    setCloudVerifiedCode(clean);
    try {
      localStorage.setItem('hcc_cloud_verified_code_v1', clean);
    } catch {
      // Ignore storage errors
    }
    if (isMaster) {
      saveOwnerAuth(true);
      setOwnerAuthenticated(true);
    }
    setDemoModeActive(false);
    setDemoBlockedAction(null);
    clearDemoQueryParam();
    showToast(
      isMaster ? t.uiExtra.toastMasterUnlocked : t.uiExtra.toastSiteUnlocked
    );
  };

  const handleLockCalendar = () => {
    clearCalendarAccessCode();
    setUnlockedCalendarCode('');
    setCloudVerifiedCode('');
    try {
      localStorage.removeItem('hcc_cloud_verified_code_v1');
    } catch {
      // Ignore storage errors
    }
  };

  const handleLockCalendarFromToolbar = () => {
    clearCalendarAccessCode();
    setUnlockedCalendarCode('');
    setCloudVerifiedCode('');
    try {
      localStorage.removeItem('hcc_cloud_verified_code_v1');
    } catch {
      // Ignore storage errors
    }
    if (ownerAuthenticated) {
      clearOwnerAuth();
      setOwnerAuthenticated(false);
    }
    setDemoModeActive(false);
    setDemoBlockedAction(null);
    clearOwnerRouteParams();
    clearDemoQueryParam();
    setSiteSection('home');
    showToast(t.uiExtra.toastCalendarLocked);
  };

  const handleTestLockScreen = () => {
    clearOwnerAuth();
    setOwnerAuthenticated(false);
    setOwnerRouteRequested(false);
    clearCalendarAccessCode();
    setUnlockedCalendarCode('');
    setCloudVerifiedCode('');
    try {
      localStorage.removeItem('hcc_cloud_verified_code_v1');
    } catch {
      // Ignore storage errors
    }
    setDemoModeActive(false);
    setDemoBlockedAction(null);
    clearOwnerRouteParams();
    clearDemoQueryParam();
    setSiteSection('home');
    showToast(t.uiExtra.toastTestLockScreen);
  };

  const handleShareCalendarLink = async () => {
    const shareText = buildCalendarShareMessage(siteData, undefined, appLang);
    const ok = await copyTextToClipboard(shareText);
    if (ok) {
      showToast(t.uiExtra.toastShareCopied);
    } else {
      showToast(t.ownerExtra.toastCopyFailed);
    }
  };

  // Calendar Studio State
  const [settings, setSettings] = useState<CalendarSettings>(() => loadSettings());
  const [events, setEvents] = useState<CalendarEvent[]>(() => loadEvents());
  const [activeView, setActiveView] = useState<ActiveView>('monthly');
  const [detectingLocation, setDetectingLocation] = useState(false);

  const today = useMemo(
    () => getTodaySimpleDate(settings.timeZone),
    [settings.timeZone]
  );

  const initialCoords = getDateCoordsForMode(today, settings.calendarMode, settings);
  const [viewYear, setViewYear] = useState<number>(initialCoords.year);
  const [viewMonth, setViewMonth] = useState<number>(initialCoords.month);
  const [selectedDate, setSelectedDate] = useState<SimpleDate>(today);

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [settingsBarOpen, setSettingsBarOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);

  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [prefillIso, setPrefillIso] = useState<string | undefined>(undefined);

  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveSettings(settings);
  }, [settings]);

  // Keep Calendar display language synchronized with the global UI language selector
  useEffect(() => {
    setSettings((prev) => (prev.language === appLang ? prev : { ...prev, language: appLang }));
  }, [appLang]);

  useEffect(() => {
    saveEvents(events);
  }, [events]);

  useEffect(() => {
    saveSiteData(siteData);
  }, [siteData]);

  useEffect(() => {
    saveVipPassActive(vipPassActive);
  }, [vipPassActive]);

  useEffect(() => {
    const handleStorageSync = (e: StorageEvent) => {
      if (e.key === SITE_DATA_KEY) {
        setSiteData(loadSiteData());
      } else if (e.key === CALENDAR_ACCESS_CODE_KEY) {
        setUnlockedCalendarCode(loadCalendarAccessCode());
      } else if (e.key === OWNER_AUTH_KEY) {
        setOwnerAuthenticated(loadOwnerAuth());
      } else if (e.key === REGISTERED_USERS_KEY) {
        setRegisteredUsers(loadRegisteredUsers());
      } else if (e.key === CURRENT_USER_ID_KEY) {
        setCurrentUserId(loadCurrentUserId());
      }
    };
    const syncFromUrl = () => {
      const wantsOwner = detectOwnerRoute();
      const wantsDemo = detectDemoRoute();
      const tab = new URLSearchParams(window.location.search).get('tab')?.toLowerCase();
      const hasOwnerAuth = loadOwnerAuth();
      setOwnerRouteRequested(wantsOwner);
      if (wantsOwner && hasOwnerAuth) {
        setSiteSection('owner');
        setDemoModeActive(false);
        return;
      }
      if (wantsDemo) {
        setDemoModeActive(true);
        setSiteSection('calendar');
        return;
      }
      setDemoModeActive(false);
      if (tab === 'calendar') {
        setSiteSection('calendar');
      } else if (!wantsOwner) {
        setSiteSection('home');
      }
    };
    window.addEventListener('storage', handleStorageSync);
    window.addEventListener('hashchange', syncFromUrl);
    window.addEventListener('popstate', syncFromUrl);
    return () => {
      window.removeEventListener('storage', handleStorageSync);
      window.removeEventListener('hashchange', syncFromUrl);
      window.removeEventListener('popstate', syncFromUrl);
    };
  }, []);

  // Ensure Export modal closes and Ctrl+P / Cmd+P print is blocked whenever Demo Mode is active
  useEffect(() => {
    if (!isDemoMode) return;
    setExportModalOpen(false);
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setDemoBlockedAction('Print');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDemoMode]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (msg: string) => setToast(msg);

  const handleGoHome = () => {
    setOwnerRouteRequested(false);
    setDemoModeActive(false);
    setDemoBlockedAction(null);
    setMobileNavOpen(false);
    setSiteSection('home');
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('tab');
      url.searchParams.delete('demo');
      url.searchParams.delete('owner');
      if (url.hash.toLowerCase() === '#owner') {
        url.hash = '';
      }
      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
    } catch {
      // Ignore history errors
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showFloatingHome =
    showOwnerLogin || isDemoMode || siteSection !== 'home';

  const navigateSection = (next: SiteSection) => {
    if (next === 'home') {
      handleGoHome();
      return;
    }
    if (next !== 'calendar') {
      setDemoModeActive(false);
      setDemoBlockedAction(null);
    }
    if (next === 'calendar') {
      setSiteData(loadSiteData());
      setUnlockedCalendarCode(loadCalendarAccessCode());
    }
    setSiteSection(next);
    setMobileNavOpen(false);
    try {
      const url = new URL(window.location.href);
      if (next === 'calendar') {
        url.searchParams.set('tab', 'calendar');
      } else {
        url.searchParams.delete('tab');
        url.searchParams.delete('demo');
      }
      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
    } catch {
      // Ignore history errors
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Design Store & Cart Handlers
  const cartItems = useMemo(
    () => siteData.designs.filter((d) => cartItemIds.includes(d.id)),
    [siteData.designs, cartItemIds]
  );

  const handleAddToCart = (design: DesignItem) => {
    if (!cartItemIds.includes(design.id)) {
      setCartItemIds((prev) => [...prev, design.id]);
      showToast(`Added "${design.titleEn}" to cart.`);
    }
    setCartOpen(true);
  };

  const handleUserLogout = () => {
    clearCurrentUserId();
    setCurrentUserId('');
    setAccountModalOpen(false);
    showToast(t.userAuth.toastLoggedOut);
  };

  const handleToggleUserCalendarAccess = (userId: string, nextValue: boolean) => {
    if (!ownerAuthenticated) return;
    setRegisteredUsers((prev) => {
      const next = prev.map((u) =>
        u.id === userId ? { ...u, calendarAccess: nextValue } : u
      );
      saveRegisteredUsers(next);
      return next;
    });
  };

  const handleToggleUserPaidDesignsAccess = (userId: string, nextValue: boolean) => {
    if (!ownerAuthenticated) return;
    setRegisteredUsers((prev) => {
      const next = prev.map((u) =>
        u.id === userId ? { ...u, paidDesignsAccess: nextValue } : u
      );
      saveRegisteredUsers(next);
      return next;
    });
  };

  const handleDeleteUser = (userId: string) => {
    if (!ownerAuthenticated) return;
    setRegisteredUsers((prev) => {
      const next = prev.filter((u) => u.id !== userId);
      saveRegisteredUsers(next);
      return next;
    });
    if (currentUserId === userId) {
      clearCurrentUserId();
      setCurrentUserId('');
      setAccountModalOpen(false);
    }
  };

  const isDesignUnlocked = (design: DesignItem) =>
    design.pricingMode === 'free' ||
    isPaidDesignsUnlocked ||
    (vipPassActive &&
      (siteData.websitePackage.allDesignsFreeForBuyers ||
        design.includedInWebsitePass));

  const handleDownloadFreeDesign = (design: DesignItem) => {
    if (!isDesignUnlocked(design)) {
      setLockedDesignPrompt(design);
      return;
    }
    triggerFreeDesignDownload(
      design.titleEn,
      design.titleBn,
      design.formats,
      design.dimensions,
      siteData.profile.centerName,
      siteData.profile.directorName,
      siteData.profile.phone,
      design.downloadUrl,
      design.downloadFileData,
      design.downloadFileName
    );
    showToast(`Unlocked & downloaded "${design.titleEn}".`);
  };

  // Calendar Studio Handlers
  const updateSettings = (patch: Partial<CalendarSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleSwitchCalendarMode = (nextMode: CalendarDisplayMode) => {
    if (nextMode === settings.calendarMode) return;
    const nextSettings: CalendarSettings = { ...settings, calendarMode: nextMode };
    const coords = getDateCoordsForMode(selectedDate, nextMode, nextSettings);
    setSettings(nextSettings);
    setViewYear(coords.year);
    setViewMonth(coords.month);
  };

  const handlePrevMonth = () => {
    if (viewMonth === 1) {
      setViewYear((y) => y - 1);
      setViewMonth(12);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 12) {
      setViewYear((y) => y + 1);
      setViewMonth(1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleJumpToday = () => {
    const t = getTodaySimpleDate(settings.timeZone);
    const coords = getDateCoordsForMode(t, settings.calendarMode, settings);
    setViewYear(coords.year);
    setViewMonth(coords.month);
    setSelectedDate(t);
  };

  const applyRegionalPreset = (
    preset: ReturnType<typeof getLocationPreset>,
    sourceLabel?: string
  ) => {
    const nextSettings = applyLocationToSettings(settings, preset);
    const localToday = getTodaySimpleDate(nextSettings.timeZone);
    const coords = getDateCoordsForMode(
      localToday,
      nextSettings.calendarMode,
      nextSettings
    );
    setSettings(nextSettings);
    setSelectedDate(localToday);
    setViewYear(coords.year);
    setViewMonth(coords.month);
    const locName = appLang === 'bn' ? preset.nameBn : preset.nameEn;
    const locRule = appLang === 'bn' ? preset.ruleSummaryBn : preset.ruleSummaryEn;
    showToast(
      sourceLabel
        ? `${sourceLabel}: ${locName} (${locRule})`
        : interpolate(t.uiExtra.toastLocationSet, { name: locName, rule: locRule })
    );
  };

  const handleSelectLocation = (locationId: CalendarLocationId) => {
    const preset = getLocationPreset(locationId);
    applyRegionalPreset(preset);
  };

  const handleAutoDetectLocation = () => {
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      setDetectingLocation(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setDetectingLocation(false);
          const preset = detectLocationFromCoordinates(
            pos.coords.latitude,
            pos.coords.longitude
          );
          applyRegionalPreset(preset, t.uiExtra.toastGpsDetected);
        },
        () => {
          setDetectingLocation(false);
          const preset = detectLocationFromTimezone();
          applyRegionalPreset(preset, t.uiExtra.toastAutoTimezone);
        },
        { timeout: 6000, maximumAge: 300000 }
      );
    } else {
      const preset = detectLocationFromTimezone();
      applyRegionalPreset(preset, t.uiExtra.toastAutoTimezone);
    }
  };

  const handleSelectDate = (date: SimpleDate) => {
    setSelectedDate(date);
    const coords = getDateCoordsForMode(date, settings.calendarMode, settings);
    if (coords.year !== viewYear || coords.month !== viewMonth) {
      setViewYear(coords.year);
      setViewMonth(coords.month);
    }
  };

  const handleJumpToMonth = (year: number, month: number, gregorianDate?: SimpleDate) => {
    setViewYear(year);
    setViewMonth(month);
    if (gregorianDate) {
      setSelectedDate(gregorianDate);
    }
    setActiveView('monthly');
  };

  const handleViewFromConverter = (gregDate: SimpleDate) => {
    const coords = getDateCoordsForMode(gregDate, settings.calendarMode, settings);
    setViewYear(coords.year);
    setViewMonth(coords.month);
    setSelectedDate(gregDate);
    setActiveView('monthly');
  };

  const handleSaveEvent = (saved: CalendarEvent) => {
    setEvents((prev) => {
      const exists = prev.some((e) => e.id === saved.id);
      if (exists) {
        return prev.map((e) => (e.id === saved.id ? saved : e));
      }
      return [saved, ...prev];
    });
    showToast(`Saved "${saved.titleEn}".`);
  };

  const handleDeleteEvent = (id: string) => {
    const target = events.find((e) => e.id === id);
    setEvents((prev) => prev.filter((e) => e.id !== id));
    if (target) {
      showToast(`Deleted "${target.titleEn}".`);
    }
  };

  const handleAddEventForDate = (day: EnrichedDay) => {
    setEditingEvent(null);
    setPrefillIso(day.iso);
    setEventModalOpen(true);
  };

  const handleEditEvent = (event: CalendarEvent) => {
    setEditingEvent(event);
    setPrefillIso(undefined);
    setEventModalOpen(true);
  };

  const handleResetDefaults = () => {
    const defaults = resetDefaultEvents();
    setEvents(defaults);
    showToast('Restored default Islamic, Bengali, and National observances.');
  };

  const handleImportEvents = (imported: CalendarEvent[]) => {
    setEvents(imported);
    showToast(`Imported ${imported.length} events successfully.`);
  };

  const todayBn = gregorianToBengali(today, settings.bengaliSystem, settings.bengaliOffset);
  const todayHj = gregorianToHijri(today, settings.hijriSystem, settings.hijriOffset);
  const activeMonthList = useMemo(() => getActiveMonthList(settings), [settings]);
  const activeYearOptions = useMemo(
    () => getActiveYearOptions(settings.calendarMode),
    [settings.calendarMode]
  );
  const effectiveLang = getEffectiveLang(settings);

  const whatsappContactHref = buildWhatsAppUrl(
    siteData.profile.whatsappCountryCode,
    siteData.profile.phone,
    `Assalamu Alaikum ${siteData.profile.directorName}, I am contacting you from ${siteData.profile.centerName} website.`
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Creator & Institution Masthead */}
      <div className="bg-emerald-950 text-emerald-50 border-b-2 border-amber-500/70">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-1.5 sm:gap-4 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-2.5">
            <span className="text-sm sm:text-base font-bold tracking-tight text-white">
              {siteData.profile.directorName}
            </span>
            <span className="hidden sm:inline text-emerald-500/70" aria-hidden="true">
              |
            </span>
            <span className="text-xs sm:text-sm font-medium text-amber-300">
              {siteData.profile.directorTitle}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href={`tel:+${siteData.profile.whatsappCountryCode}${siteData.profile.phone}`}
              dir="ltr"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold tabular-nums text-emerald-100 hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
            >
              <Phone className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{t.common.mob}: {siteData.profile.phone}</span>
            </a>

            <a
              href={whatsappContactHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Contact on WhatsApp ${siteData.profile.phone}`}
              title={`WhatsApp: ${siteData.profile.phone}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-600/90 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <WhatsAppGlyph />
              <span>{t.common.whatsapp}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={handleGoHome}
            title="Go to Home"
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-md cursor-pointer"
          >
            {siteData.profile.centerName}
          </button>

          <nav
            aria-label="Primary website navigation"
            className="hidden lg:flex items-center gap-6 text-sm font-medium"
          >
            {visibleNavItems.map((item) => {
              const active = siteSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateSection(item.id)}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-emerald-700 text-slate-900 dark:border-emerald-500 dark:text-slate-50 font-semibold'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    {item.id === 'owner' && (
                      <Lock className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                    )}
                    {item.id === 'calendar' && !isCalendarUnlocked && (
                      <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    )}
                    <span>{item.label}</span>
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageSwitcher
              variant="dropdown"
              onChangeLanguage={(next: AppLanguage) => updateSettings({ language: next })}
            />

            {!showOwnerLogin && (
              currentUser ? (
                <div className="hidden sm:inline-flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setAccountModalOpen(true)}
                    title={t.userAuth.myAccountBtn}
                    className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer max-w-[160px]"
                  >
                    <UserCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    <span className="truncate">{currentUser.fullName}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleUserLogout}
                    aria-label={t.userAuth.logoutBtn}
                    title={t.userAuth.logoutBtn}
                    className="inline-flex items-center gap-1 h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 dark:hover:bg-rose-950/40 dark:hover:text-rose-300 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span className="hidden xl:inline">{t.userAuth.logoutBtn}</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{t.userAuth.loginSignupBtn}</span>
                </button>
              )
            )}

            {!showOwnerLogin && (
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                aria-label={t.nav.cart}
                className="relative inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span className="hidden sm:inline">{t.nav.cart}</span>
                {cartItems.length > 0 && (
                  <span className="inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-md bg-emerald-700 text-white text-[11px] font-bold tabular-nums">
                    {cartItems.length}
                  </span>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
              }
              aria-label="Toggle light or dark mode"
              className="h-9 w-9 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {settings.theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            {visibleNavItems.length > 0 && (
              <button
                type="button"
                onClick={() => setMobileNavOpen((v) => !v)}
                aria-label="Toggle navigation menu"
                className="lg:hidden h-9 w-9 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            )}
          </div>
        </div>

        {mobileNavOpen && visibleNavItems.length > 0 && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2 flex flex-col gap-1"
          >
            {visibleNavItems.map((item) => {
              const active = siteSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateSection(item.id)}
                  className={`w-full ${isRtl ? 'text-right' : 'text-left'} px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    {item.id === 'owner' && (
                      <Lock className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                    )}
                    {item.id === 'calendar' && !isCalendarUnlocked && (
                      <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    )}
                    <span>{item.label}</span>
                  </span>
                </button>
              );
            })}
            {!showOwnerLogin && (
              <div className="pt-2 mt-1 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-2">
                {currentUser ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileNavOpen(false);
                        setAccountModalOpen(true);
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 text-xs font-semibold cursor-pointer"
                    >
                      <UserCircle2 className="w-4 h-4 shrink-0" />
                      <span className="truncate">{currentUser.fullName} · {t.userAuth.myAccountBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileNavOpen(false);
                        handleUserLogout();
                      }}
                      className="inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-semibold cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{t.userAuth.logoutBtn}</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileNavOpen(false);
                      setAuthModalOpen(true);
                    }}
                    className="w-full inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>{t.userAuth.loginSignupBtn}</span>
                  </button>
                )}
              </div>
            )}
          </nav>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {showOwnerLogin && (
          <OwnerLoginGate
            siteData={siteData}
            onSuccess={handleOwnerLoginSuccess}
            onBack={() => {
              setOwnerRouteRequested(false);
              clearOwnerRouteParams();
            }}
          />
        )}

        {!showOwnerLogin && siteSection === 'home' && !isDemoMode && (
          <HomeView
            siteData={siteData}
            vipPassActive={vipPassActive}
            isAccessUnlocked={isPaidDesignsUnlocked}
            onNavigate={navigateSection}
            onAddToCart={handleAddToCart}
            onDownloadFree={handleDownloadFreeDesign}
            onRequestPaidAccess={(item) => setLockedDesignPrompt(item)}
          />
        )}

        {!showOwnerLogin && siteSection === 'designs' && !isDemoMode && (
          <DesignStoreView
            siteData={siteData}
            vipPassActive={vipPassActive}
            isAccessUnlocked={isPaidDesignsUnlocked}
            cartItemIds={cartItemIds}
            onAddToCart={handleAddToCart}
            onDownloadFree={handleDownloadFreeDesign}
            onRequestPaidAccess={(item) => setLockedDesignPrompt(item)}
            onNavigate={navigateSection}
          />
        )}

        {!showOwnerLogin && siteSection === 'website' && !isDemoMode && (
          <WebsitePackageView
            siteData={siteData}
            vipPassActive={vipPassActive}
            isOwner={ownerAuthenticated}
            onToggleVipPass={setVipPassActive}
            onNavigate={navigateSection}
            onToast={showToast}
          />
        )}

        {!showOwnerLogin && siteSection === 'courses' && !isDemoMode && (
          <CoursesView
            siteData={siteData}
            onNavigate={navigateSection}
            onToast={showToast}
          />
        )}

        {!showOwnerLogin && siteSection === 'owner' && ownerAuthenticated && (
          <OwnerPanelView
            siteData={siteData}
            users={registeredUsers}
            vipPassActive={vipPassActive}
            isOwner={ownerAuthenticated}
            isCloudAdmin={isCloudAdmin}
            cloudAdminEmail={firebaseUser?.email ?? null}
            isCloudSyncing={isCloudSyncing}
            isCalendarUnlockedOnDevice={isCalendarUnlocked}
            onUpdateSiteData={updateSiteData}
            onConnectCloudAdmin={handleConnectCloudAdmin}
            onSyncAllToCloud={handleSyncAllToCloud}
            onToggleUserCalendarAccess={handleToggleUserCalendarAccess}
            onToggleUserPaidDesignsAccess={handleToggleUserPaidDesignsAccess}
            onDeleteUser={handleDeleteUser}
            onToggleVipPass={setVipPassActive}
            onUnlockCalendarOnDevice={handleUnlockCalendar}
            onLockCalendarOnDevice={handleTestLockScreen}
            onGoHome={handleGoHome}
            onLogoutOwner={handleLogoutOwner}
            onToast={showToast}
          />
        )}

        {!showOwnerLogin && siteSection === 'owner' && !ownerAuthenticated && (
          <OwnerLoginGate
            siteData={siteData}
            onSuccess={handleOwnerLoginSuccess}
            onBack={() => navigateSection('home')}
          />
        )}

        {!showOwnerLogin && siteSection === 'calendar' && !isCalendarUnlocked && !isDemoMode && (
          <CalendarAccessGate
            siteData={siteData}
            suspendedKey={suspendedLicenseKey}
            fullSiteLock={false}
            onUnlock={handleUnlockCalendar}
            onClearSuspended={() => {
              handleLockCalendar();
              showToast(t.uiExtra.toastEnterNewCode);
            }}
            onStartDemo={() => {
              setDemoModeActive(true);
              setSiteSection('calendar');
              try {
                const url = new URL(window.location.href);
                url.searchParams.set('tab', 'calendar');
                url.searchParams.set('demo', 'true');
                window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
              } catch {
                // Ignore history errors
              }
              showToast(t.uiExtra.toastDemoStarted);
            }}
            onResetHome={() => {
              if (suspendedLicenseKey) {
                handleLockCalendar();
              }
              handleGoHome();
            }}
            onOpenAuth={currentUser ? () => setAccountModalOpen(true) : () => setAuthModalOpen(true)}
          />
        )}

        {!showOwnerLogin && (isDemoMode || (isSiteUnlocked && siteSection === 'calendar')) && canViewCalendar && (
          <div className="space-y-5">
            {(() => {
              const calBanner = getBannersConfig(siteData).pageBanners.calendar;
              if (!calBanner.enabled || !calBanner.imageUrl) return null;
              return (
                <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 text-white">
                  <img
                    src={calBanner.imageUrl}
                    alt={calBanner.heading.trim() || siteData.profile.centerName}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      backgroundColor: `rgba(2, 24, 17, ${Math.min(85, calBanner.overlayOpacity) / 100})`,
                    }}
                  />
                  <div className="relative z-10 px-5 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="text-base sm:text-lg font-bold tracking-tight text-white truncate">
                        {calBanner.heading.trim() || `${siteData.profile.centerName} — ${t.nav.calendar}`}
                      </h2>
                      <p className="text-xs sm:text-sm text-emerald-100/90 truncate">
                        {calBanner.subtitle.trim() || t.accessGate.leftSubtitle}
                      </p>
                    </div>
                    {calBanner.buttonText.trim() && (
                      <button
                        type="button"
                        onClick={() => navigateSection('designs')}
                        className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-emerald-950 text-xs font-bold whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
                      >
                        <span>{calBanner.buttonText.trim()}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })()}

            {isDemoMode && (
              <div
                role="region"
                aria-label="Demo Mode Notice"
                className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/35 px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="flex items-start sm:items-center gap-2.5 text-xs sm:text-sm font-semibold text-amber-950 dark:text-amber-200 font-bengali">
                  <Eye className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
                  <span>{t.demo.bannerText}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleGoHome}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-amber-400 dark:border-amber-700 bg-white dark:bg-slate-900 text-amber-900 dark:text-amber-200 hover:bg-amber-100/70 dark:hover:bg-amber-950/60 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Home className="w-3.5 h-3.5" />
                    <span>{t.common.home}</span>
                  </button>
                  <a
                    href={demoBuyWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>{t.common.buyFullAccess}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setDemoModeActive(false);
                      setDemoBlockedAction(null);
                      clearDemoQueryParam();
                    }}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-amber-400 dark:border-amber-700 bg-white dark:bg-slate-900 text-amber-900 dark:text-amber-200 hover:bg-amber-100/70 dark:hover:bg-amber-950/60 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>{t.common.enterAccessCode}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Calendar Studio Sub-Navigation & Export Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex flex-wrap p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                {calendarSubTabs.map((item) => {
                  const active = activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveView(item.id)}
                      className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-emerald-700 text-white'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleGoHome}
                  title={t.common.backToHome}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span>{t.common.home}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShareCalendarLink}
                  title="Share Calendar Link (/?tab=calendar)"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                  <span>{t.common.share}</span>
                </button>

                {!isDemoMode && !siteData.calendarAccess?.freeForEveryone && (unlockedCalendarCode || ownerAuthenticated) && (
                  <button
                    type="button"
                    onClick={() => {
                      handleLockCalendarFromToolbar();
                    }}
                    title={t.calendar.lockChangeCode}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                    <span className="hidden sm:inline">{t.calendar.lockChangeCode}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (isDemoMode) {
                      setDemoBlockedAction(t.calendar.exportBtn);
                      return;
                    }
                    setExportModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{t.calendar.exportBtn}</span>
                </button>
              </div>
            </div>

            {/* Workspace Context, Location Selector, 4-Way Calendar Mode & Calibration Toolbar */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 flex flex-col gap-3">
              {/* Location-Based Bengali & Arabic Date Bar */}
              <div className="pb-3 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    <MapPin className="w-4 h-4 shrink-0" />
                    <span>{t.calendar.locationLabel}</span>
                  </span>

                  <select
                    aria-label="Select calendar location"
                    value={settings.locationId}
                    onChange={(e) =>
                      handleSelectLocation(e.target.value as CalendarLocationId)
                    }
                    className="h-9 px-3 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/30 text-xs sm:text-sm font-semibold font-bengali text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  >
                    {CALENDAR_LOCATIONS.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {appLang === 'bn' ? `${loc.nameBn} — ${loc.nameEn}` : loc.nameEn}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={handleAutoDetectLocation}
                    disabled={detectingLocation}
                    className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <LocateFixed className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {detectingLocation ? t.calendar.detecting : t.calendar.myLocation}
                    </span>
                  </button>
                </div>

                <div className="text-xs text-slate-600 dark:text-slate-400">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {appLang === 'bn'
                      ? getLocationPreset(settings.locationId).ruleSummaryBn
                      : getLocationPreset(settings.locationId).ruleSummaryEn}
                  </span>
                  {(settings.bengaliOffset !==
                    getLocationPreset(settings.locationId).bengaliOffset ||
                    settings.hijriOffset !==
                      getLocationPreset(settings.locationId).hijriOffset) && (
                    <span className="ms-1.5 text-amber-700 dark:text-amber-400 font-medium">
                      {t.calendar.customOffsetActive}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <div
                    role="group"
                    aria-label="Choose calendar mode"
                    className="inline-flex p-1 bg-slate-100 dark:bg-slate-800 rounded-lg"
                  >
                    {CALENDAR_MODE_TABS.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => handleSwitchCalendarMode(tab.id)}
                        className={`px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          tab.id === 'arabic' ? 'font-arabic' : 'font-bengali'
                        } ${
                          settings.calendarMode === tab.id
                            ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                        }`}
                      >
                        {tab.id === 'all'
                          ? t.calendar.modeAll
                          : tab.id === 'english'
                            ? t.calendar.modeEnglish
                            : tab.id === 'bengali'
                              ? t.calendar.modeBengali
                              : t.calendar.modeArabic}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleJumpToday}
                    className={`text-xs sm:text-sm ${isRtl ? 'text-right' : 'text-left'} hover:underline text-slate-700 dark:text-slate-300 cursor-pointer`}
                  >
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      {t.calendar.today}:{' '}
                    </span>
                    {settings.calendarMode === 'bengali' ? (
                      <span className="tabular-nums">
                        {toBengaliDigits(todayBn.day)} {todayBn.monthNameBn}{' '}
                        {toBengaliDigits(todayBn.year)}
                      </span>
                    ) : settings.calendarMode === 'arabic' ? (
                      <span className="font-arabic tabular-nums">
                        {toArabicDigits(todayHj.day)} {todayHj.monthNameAr}{' '}
                        {toArabicDigits(todayHj.year)} هـ
                      </span>
                    ) : settings.calendarMode === 'english' ? (
                      <span className="tabular-nums">
                        {today.day} {GREGORIAN_MONTHS[today.month - 1].shortEn} {today.year}
                      </span>
                    ) : (
                      <span className="tabular-nums">
                        {today.day} {GREGORIAN_MONTHS[today.month - 1].shortEn} {today.year} ·{' '}
                        {todayBn.day} {todayBn.monthNameEn} · {todayHj.day} {todayHj.monthNameEn}
                      </span>
                    )}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {activeView === 'monthly' && (
                    <div className="flex items-center gap-1.5">
                      <select
                        aria-label="Jump to month"
                        value={viewMonth}
                        onChange={(e) => setViewMonth(Number(e.target.value))}
                        className={`h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 ${
                          settings.calendarMode === 'arabic' ? 'font-arabic' : 'font-bengali'
                        }`}
                      >
                        {activeMonthList.map((m) => (
                          <option key={m.month} value={m.month}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                      <select
                        aria-label="Jump to year"
                        value={viewYear}
                        onChange={(e) => setViewYear(Number(e.target.value))}
                        className={`h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm font-medium tabular-nums text-slate-800 dark:text-slate-200 ${
                          settings.calendarMode === 'arabic' ? 'font-arabic' : 'font-bengali'
                        }`}
                      >
                        {activeYearOptions.map((y) => (
                          <option key={y} value={y}>
                            {formatNum(y, effectiveLang)}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {settings.calendarMode === 'all' && (
                    <div className="inline-flex p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                      {LANGUAGE_OPTIONS.map((l) => (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => {
                            setAppLang(l.id);
                            updateSettings({ language: l.id });
                          }}
                          className={`px-2 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                            l.id === 'ur' ? 'font-urdu' : l.id === 'ar' ? 'font-arabic' : 'font-bengali'
                          } ${
                            settings.language === l.id
                              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                              : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {l.id === 'en' ? 'EN' : l.nativeLabel}
                        </button>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setSettingsBarOpen((v) => !v)}
                    aria-expanded={settingsBarOpen}
                    className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      settingsBarOpen
                        ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>{t.calendar.settings}</span>
                  </button>
                </div>
              </div>

              {settingsBarOpen && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      {t.calendar.bengaliSystem}
                    </label>
                    <select
                      value={settings.bengaliSystem}
                      onChange={(e) =>
                        updateSettings({
                          bengaliSystem: e.target.value as BengaliCalendarSystem,
                        })
                      }
                      className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                    >
                      <option value="bangladesh-revised">Bangla Academy Revised (BD)</option>
                      <option value="west-bengal-traditional">
                        West Bengal Traditional (Panjika)
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      {t.calendar.bengaliOffset}
                    </label>
                    <div className="grid grid-cols-5 gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                      {[-2, -1, 0, 1, 2].map((offset) => (
                        <button
                          key={offset}
                          type="button"
                          onClick={() => updateSettings({ bengaliOffset: offset })}
                          className={`h-8 rounded-md font-mono-tabular font-semibold transition-colors cursor-pointer ${
                            settings.bengaliOffset === offset
                              ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                          }`}
                        >
                          {offset > 0 ? `+${offset}` : offset}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      {t.calendar.hijriSystem}
                    </label>
                    <select
                      value={settings.hijriSystem}
                      onChange={(e) =>
                        updateSettings({ hijriSystem: e.target.value as HijriCalendarSystem })
                      }
                      className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                    >
                      <option value="umalqura">Umm al-Qura (Astronomical)</option>
                      <option value="tabular">Tabular Islamic (Civil)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      {t.calendar.hijriOffset}
                    </label>
                    <div className="grid grid-cols-5 gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                      {[-2, -1, 0, 1, 2].map((offset) => (
                        <button
                          key={offset}
                          type="button"
                          onClick={() => updateSettings({ hijriOffset: offset })}
                          className={`h-8 rounded-md font-mono-tabular font-semibold transition-colors cursor-pointer ${
                            settings.hijriOffset === offset
                              ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                          }`}
                        >
                          {offset > 0 ? `+${offset}` : offset}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      {t.calendar.weekendStart}
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <select
                        aria-label="Weekend days"
                        value={settings.weekendPreset}
                        onChange={(e) =>
                          updateSettings({ weekendPreset: e.target.value as WeekendPreset })
                        }
                        className="h-9 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                      >
                        <option value="fri-sat">Fri–Sat</option>
                        <option value="sat-sun">Sat–Sun</option>
                        <option value="fri">Friday only</option>
                      </select>
                      <select
                        aria-label="Week starts on"
                        value={settings.weekStartsOn}
                        onChange={(e) =>
                          updateSettings({ weekStartsOn: Number(e.target.value) as 0 | 6 })
                        }
                        className="h-9 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                      >
                        <option value={0}>Start Sun</option>
                        <option value={6}>Start Sat</option>
                      </select>
                    </div>
                  </div>

                  {/* Calendar Design Controls */}
                  <div className="sm:col-span-2 lg:col-span-5 pt-3 mt-1 border-t border-slate-200 dark:border-slate-800">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                      <span className="font-bold text-slate-800 dark:text-slate-100 text-xs">
                        {t.calendar.designControls}
                      </span>
                      <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                        {settings.pageLayout === 'portrait' ? t.calendar.portrait : t.calendar.landscape} ·{' '}
                        {settings.weekdayPosition === 'side' ? t.calendar.side : t.calendar.top} ·{' '}
                        {resolveEffectiveSideAlignment(settings) === 'right'
                          ? t.calendar.right
                          : t.calendar.left}{' '}
                        ({settings.languageDirection === 'auto' ? t.calendar.auto : t.calendar.manual})
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {/* Page Layout */}
                      <div>
                        <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                          {t.calendar.pageLayout}
                        </label>
                        <div className="grid grid-cols-2 gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                          {(
                            [
                              { id: 'portrait', label: t.calendar.portrait },
                              { id: 'landscape', label: t.calendar.landscape },
                            ] as { id: PageLayout; label: string }[]
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => updateSettings({ pageLayout: opt.id })}
                              className={`h-8 px-2 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                settings.pageLayout === opt.id
                                  ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Day Name Position (Weekday Headers) */}
                      <div>
                        <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                          {t.calendar.dayNamePos}
                        </label>
                        <div className="grid grid-cols-2 gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                          {(
                            [
                              { id: 'top', label: t.calendar.top },
                              { id: 'side', label: t.calendar.side },
                            ] as { id: WeekdayPosition; label: string }[]
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => updateSettings({ weekdayPosition: opt.id })}
                              className={`h-8 px-2 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                settings.weekdayPosition === opt.id
                                  ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Language Direction */}
                      <div>
                        <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                          {t.calendar.langDir}
                        </label>
                        <div className="grid grid-cols-2 gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                          {(
                            [
                              { id: 'auto', label: t.calendar.auto },
                              { id: 'manual', label: t.calendar.manual },
                            ] as { id: LanguageDirection; label: string }[]
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => updateSettings({ languageDirection: opt.id })}
                              className={`h-8 px-2 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                settings.languageDirection === opt.id
                                  ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Side Alignment */}
                      <div>
                        <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                          {t.calendar.sideAlign}
                        </label>
                        <div className="grid grid-cols-2 gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                          {(
                            [
                              { id: 'left', label: t.calendar.left },
                              { id: 'right', label: t.calendar.right },
                            ] as { id: SideAlignment; label: string }[]
                          ).map((opt) => {
                            const active = resolveEffectiveSideAlignment(settings) === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  updateSettings({
                                    languageDirection: 'manual',
                                    sideAlignment: opt.id,
                                  })
                                }
                                className={`h-8 px-2 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                  active
                                    ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <DesignCustomizationPanel
                      settings={settings}
                      onUpdateSettings={updateSettings}
                    />
                  </div>
                </div>
              )}
            </div>

            {activeView === 'monthly' && (
              <MonthlyView
                year={viewYear}
                month={viewMonth}
                selectedDate={selectedDate}
                settings={settings}
                events={events}
                onSelectDate={handleSelectDate}
                onPrevMonth={handlePrevMonth}
                onNextMonth={handleNextMonth}
                onAddEventForDate={handleAddEventForDate}
                onEditEvent={handleEditEvent}
                onDeleteEvent={handleDeleteEvent}
                onUpdateHijriOffset={(offset) => updateSettings({ hijriOffset: offset })}
                isDemoMode={isDemoMode}
                demoCenterName={siteData.profile.centerName}
                onDemoBlocked={setDemoBlockedAction}
              />
            )}

            {activeView === 'annual' && (
              <AnnualView
                year={viewYear}
                settings={settings}
                events={events}
                onChangeYear={(y) => setViewYear(y)}
                onJumpToMonth={handleJumpToMonth}
                isDemoMode={isDemoMode}
                demoCenterName={siteData.profile.centerName}
                onDemoBlocked={setDemoBlockedAction}
              />
            )}

            {activeView === 'ramadan' && (
              <RamadanView
                settings={settings}
                directorName={siteData.profile.directorName}
                centerName={siteData.profile.centerName}
                phone={siteData.profile.phone}
                onUpdateHijriOffset={(offset) => updateSettings({ hijriOffset: offset })}
                onToast={showToast}
                isDemoMode={isDemoMode}
                onDemoBlocked={setDemoBlockedAction}
              />
            )}

            {activeView === 'converter' && (
              <DateConverter
                settings={settings}
                events={events}
                onViewInCalendar={handleViewFromConverter}
                isDemoMode={isDemoMode}
                demoCenterName={siteData.profile.centerName}
              />
            )}

            {activeView === 'events' && (
              <EventAdminView
                events={events}
                settings={settings}
                activeYear={viewYear}
                onUpdateHijriOffset={(offset) => updateSettings({ hijriOffset: offset })}
                onCreateNew={() => {
                  setEditingEvent(null);
                  setPrefillIso(undefined);
                  setEventModalOpen(true);
                }}
                onEdit={handleEditEvent}
                onDelete={handleDeleteEvent}
                onResetDefaults={handleResetDefaults}
                onImportEvents={handleImportEvents}
                isDemoMode={isDemoMode}
                demoCenterName={siteData.profile.centerName}
                onDemoBlocked={setDemoBlockedAction}
              />
            )}
          </div>
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 mt-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>
              <strong className="font-semibold text-slate-800 dark:text-slate-100">
                © {new Date().getFullYear()} {siteData.profile.centerName}
              </strong>{' '}
              · {siteData.profile.directorName} · {siteData.profile.directorTitle} · {t.common.mob}:{' '}
              <a
                href={`tel:+${siteData.profile.whatsappCountryCode}${siteData.profile.phone}`}
                dir="ltr"
                className="font-mono-tabular hover:text-emerald-700 dark:hover:text-emerald-400 underline-offset-2 hover:underline"
              >
                {siteData.profile.phone}
              </a>
            </span>
            <a
              href={whatsappContactHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              <WhatsAppGlyph />
              <span>{t.common.whatsapp}</span>
            </a>
          </span>

          <div className="flex flex-wrap items-center gap-4">
            {visibleNavItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateSection(item.id)}
                className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </footer>

      {/* Slide-over Cart & Checkout Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        items={cartItems}
        siteData={siteData}
        vipPassActive={vipPassActive}
        onClose={() => setCartOpen(false)}
        onRemoveItem={(id) =>
          setCartItemIds((prev) => prev.filter((item) => item !== id))
        }
        onClearCart={() => setCartItemIds([])}
        onOrderComplete={showToast}
      />

      {/* Calendar Modals */}
      <EventFormModal
        isOpen={eventModalOpen}
        initialEvent={editingEvent}
        prefillIsoDate={prefillIso}
        onClose={() => setEventModalOpen(false)}
        onSave={handleSaveEvent}
      />

      <ExportModal
        isOpen={exportModalOpen && !isDemoMode}
        year={viewYear}
        month={viewMonth}
        selectedDate={selectedDate}
        defaultScope={activeView === 'annual' ? 'annual' : 'monthly'}
        settings={settings}
        events={events}
        brandName={siteData.profile.centerName}
        onUpdateSettings={updateSettings}
        onClose={() => setExportModalOpen(false)}
        onExportComplete={showToast}
      />

      <DemoRestrictedModal
        isOpen={Boolean(isDemoMode && demoBlockedAction)}
        actionLabel={demoBlockedAction}
        siteData={siteData}
        onClose={() => setDemoBlockedAction(null)}
        onEnterAccessCode={() => {
          setDemoBlockedAction(null);
          setDemoModeActive(false);
          clearDemoQueryParam();
        }}
      />

      <PaidDesignAccessModal
        design={lockedDesignPrompt}
        siteData={siteData}
        onClose={() => setLockedDesignPrompt(null)}
        onUnlockWithCode={(code, unlockedDesign) => {
          handleUnlockCalendar(code);
          setLockedDesignPrompt(null);
          triggerFreeDesignDownload(
            unlockedDesign.titleEn,
            unlockedDesign.titleBn,
            unlockedDesign.formats,
            unlockedDesign.dimensions,
            siteData.profile.centerName,
            siteData.profile.directorName,
            siteData.profile.phone,
            unlockedDesign.downloadUrl,
            unlockedDesign.downloadFileData,
            unlockedDesign.downloadFileName
          );
          showToast(`Unlocked & downloaded "${unlockedDesign.titleEn}".`);
        }}
        onAddToCart={handleAddToCart}
        onOpenAuth={currentUser ? () => setAccountModalOpen(true) : () => setAuthModalOpen(true)}
      />

      <UserAuthModal
        isOpen={authModalOpen}
        users={registeredUsers}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={(user, nextUsers, mode) => {
          setRegisteredUsers(nextUsers);
          setCurrentUserId(user.id);
          setAuthModalOpen(false);
          setAccountModalOpen(true);
          showToast(
            interpolate(
              mode === 'signup' ? t.userAuth.toastSignedUp : t.userAuth.toastLoggedIn,
              { name: user.fullName }
            )
          );
        }}
      />

      <MyAccountModal
        isOpen={accountModalOpen}
        user={currentUser}
        siteData={siteData}
        activeAccessCode={unlockedCalendarCode}
        isCalendarUnlocked={isCalendarUnlocked}
        isPaidDesignsUnlocked={isPaidDesignsUnlocked}
        onClose={() => setAccountModalOpen(false)}
        onApplyAccessCode={(code) => {
          handleUnlockCalendar(code);
          showToast(t.userAuth.codeAppliedToast);
        }}
        onLogout={handleUserLogout}
      />

      {showFloatingHome && (
        <button
          type="button"
          onClick={handleGoHome}
          aria-label={t.common.home}
          className="lg:hidden fixed bottom-5 end-4 z-40 inline-flex items-center gap-1.5 h-11 px-4 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold shadow-lg border border-emerald-600 transition-colors cursor-pointer"
        >
          <Home className="w-4 h-4" />
          <span>{t.common.home}</span>
        </button>
      )}

      {toast && (
        <div
          role="status"
          className={`fixed right-4 lg:right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-medium shadow-lg max-w-md ${
            showFloatingHome ? 'bottom-20 lg:bottom-5' : 'bottom-5'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-700 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
