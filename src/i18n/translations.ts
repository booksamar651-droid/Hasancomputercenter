export type AppLanguage = 'en' | 'bn' | 'ur' | 'ar';

export const APP_LANGUAGE_STORAGE_KEY = 'hcc_ui_language_v1';

export interface LanguageOption {
  id: AppLanguage;
  shortLabel: string;
  nativeLabel: string;
  englishLabel: string;
  dir: 'ltr' | 'rtl';
  fontClass: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    id: 'en',
    shortLabel: 'EN',
    nativeLabel: 'English',
    englishLabel: 'English',
    dir: 'ltr',
    fontClass: 'font-sans',
  },
  {
    id: 'bn',
    shortLabel: 'BN',
    nativeLabel: 'বাংলা',
    englishLabel: 'Bengali',
    dir: 'ltr',
    fontClass: 'font-bengali',
  },
  {
    id: 'ur',
    shortLabel: 'UR',
    nativeLabel: 'اردو',
    englishLabel: 'Urdu',
    dir: 'rtl',
    fontClass: 'font-urdu',
  },
  {
    id: 'ar',
    shortLabel: 'AR',
    nativeLabel: 'العربية',
    englishLabel: 'Arabic',
    dir: 'rtl',
    fontClass: 'font-arabic',
  },
];

export function isAppLanguage(value: unknown): value is AppLanguage {
  return value === 'en' || value === 'bn' || value === 'ur' || value === 'ar';
}

export function getLanguageDir(lang: AppLanguage): 'ltr' | 'rtl' {
  return lang === 'ur' || lang === 'ar' ? 'rtl' : 'ltr';
}

export function getLanguageFontClass(lang: AppLanguage): string {
  if (lang === 'bn') return 'font-bengali';
  if (lang === 'ur') return 'font-urdu';
  if (lang === 'ar') return 'font-arabic';
  return '';
}

export interface TranslationPack {
  nav: {
    home: string;
    designs: string;
    website: string;
    courses: string;
    calendar: string;
    cart: string;
    owner: string;
  };
  common: {
    backToHome: string;
    goHomeReset: string;
    home: string;
    whatsapp: string;
    mob: string;
    or: string;
    free: string;
    paid: string;
    all: string;
    open: string;
    close: string;
    copy: string;
    copied: string;
    share: string;
    print: string;
    export: string;
    unlock: string;
    save: string;
    edit: string;
    delete: string;
    cancel: string;
    details: string;
    language: string;
    addToCart: string;
    inCart: string;
    downloadFree: string;
    buyAdd: string;
    tryFreeDemo: string;
    buyFullAccess: string;
    enterAccessCode: string;
  };
  accessGate: {
    proStudio: string;
    leftSubtitle: string;
    features: string[];
    privateTitle: string;
    calendarLockedTitle: string;
    privateDesc: string;
    calendarLockedDesc: string;
    suspendedTitle: string;
    suspendedAlert: string; // uses {phone}
    useAnotherCode: string;
    inputLabel: string;
    unlockBtn: string;
    buyOnWhatsApp: string; // uses {phone}
    tryFreeDemo: string;
    savedNote: string;
    errEmpty: string;
    errInvalid: string;
    errSuspended: string; // uses {phone}
  };
  demo: {
    bannerText: string;
    modalTitle: string;
    blockedPrefix: string;
    modalMain: string;
    modalDetail: string;
    buyBtn: string; // uses {phone}
    continueDemo: string;
  };
  ownerLogin: {
    title: string;
    subtitle: string;
    desc: string;
    codeLabel: string;
    codePlaceholder: string;
    openBtn: string;
    backBtn: string;
    errEmpty: string;
    errInvalid: string;
  };
  ownerPanel: {
    eyebrow: string;
    title: string;
    subtitle: string;
    vipOn: string;
    vipPreview: string;
    backupJson: string;
    restore: string;
    logout: string;
    tabLicense: string;
    tabDesigns: string;
    tabWebsite: string;
    tabCourses: string;
    tabProfile: string;
    demoCardTitle: string;
    demoCardDesc: string;
    copyDemoLink: string;
    shareDemoWhatsApp: string;
    masterCodeTitle: string;
    thisBrowserUnlocked: string;
    thisBrowserLocked: string;
    unlockForMe: string;
    testLockScreen: string;
    securityTitle: string;
    securityDesc: string;
    showCodes: string;
    hideCodes: string;
    currentMasterLabel: string;
    newMasterLabel: string;
    confirmMasterLabel: string;
    updateMasterBtn: string;
    resetDefaultCode: string;
    addNewDesign: string;
    websitePkgTitle: string;
    websiteAddonsTitle: string;
    addNewCourse: string;
    centerNameLabel: string;
    directorNameLabel: string;
    secretOwnerLink: string;
    publicAccessTitle: string;
    publicAccessDesc: string;
    copyPublicShareLink: string;
    generateKeyTitle: string;
    disableAllUsers: string;
    enableAllUsers: string;
  };
  calendar: {
    subMonthly: string;
    subAnnual: string;
    subRamadan: string;
    subConverter: string;
    subEvents: string;
    modeAll: string;
    modeEnglish: string;
    modeBengali: string;
    modeArabic: string;
    lockChangeCode: string;
    exportBtn: string;
    locationLabel: string;
    detecting: string;
    myLocation: string;
    customOffsetActive: string;
    today: string;
    settings: string;
    bengaliSystem: string;
    bengaliOffset: string;
    hijriSystem: string;
    hijriOffset: string;
    weekendStart: string;
    designControls: string;
    pageLayout: string;
    portrait: string;
    landscape: string;
    dayNamePos: string;
    top: string;
    side: string;
    langDir: string;
    auto: string;
    manual: string;
    sideAlign: string;
    left: string;
    right: string;
    dateKey: string;
    islamicHoliday: string;
    nonIslamicHoliday: string;
    otherHolidayWeekend: string;
    addEvent: string;
    addHoliday: string;
    gregorian: string;
    bengali: string;
    hijri: string;
    scheduledEvents: string;
    noEventsDate: string;
    holidaysTitle: string;
    holidaysSubtitle: string;
    noHolidaysMonth: string;
    colDateDay: string;
    colHolidayName: string;
    colEdit: string;
    publicHoliday: string;
    observancesIndex: string;
    searchHolidays: string;
    catAll: string;
    catIslamic: string;
    catBengali: string;
    catNational: string;
    catPersonal: string;
    noMatchingObservances: string;
    colCalendarDate: string;
    colIsoDate: string;
    colEvent: string;
    colType: string;
    copyBn: string;
    copyEn: string;
    copyAr: string;
    copiedBn: string;
    copiedEn: string;
    copiedAr: string;
    ramadanBannerTag: string;
    ramadanPlaceLabel: string;
    ramadanSelectCity: string;
    ramadanMyGps: string;
    ramadanAdjustBtn: string;
    ramadanRoza: string;
    ramadanGregDate: string;
    ramadanBnDate: string;
    ramadanDay: string;
    ramadanSehri: string;
    ramadanSunrise: string;
    ramadanIftar: string;
    ramadanDuration: string;
    converterTitle: string;
    converterReset: string;
    converterFromGreg: string;
    converterFromBn: string;
    converterFromHijri: string;
    converterOpenMonthly: string;
    converterObservances: string;
    converterNoEvents: string;
    converterSeason: string;
  };
  store: {
    heroTitle: string;
    exploreDesigns: string;
    buyThisWebsite: string;
    openCalendarTool: string;
    statDesigns: string;
    statCourses: string;
    statFreeDesigns: string;
    featuredEyebrow: string;
    featuredTitle: string;
    viewAllDesigns: string; // uses {count}
    vipBannerEyebrow: string;
    vipBannerNote: string;
    completeSetup: string;
    allDesignsFreeBadge: string;
    customizeOrderBtn: string;
    coursesEyebrow: string;
    coursesTitle: string;
    viewFullCoursesBtn: string;
    designsTitle: string;
    designsSubtitle: string;
    searchDesigns: string;
    noDesignsMatch: string;
    vipActiveTitle: string;
    vipActiveDesc: string;
    vipPromoBtn: string;
    editableFormats: string;
    printSpecs: string;
    websitePkgHeroEyebrow: string;
    websitePriceLabel: string;
    websiteVipTitle: string;
    websiteCustomizeTitle: string;
    websiteOrderTitle: string;
    websiteOrderBtn: string; // uses {phone}
    yourName: string;
    yourCenter: string;
    mobileWhatsApp: string;
    customNotes: string;
    websiteBase: string;
    selectedCustomizations: string;
    totalEstimate: string;
    coursesHeroTitle: string;
    coursesHeroDesc: string;
    enrollBtn: string;
    whatYouWillLearn: string;
    softwareTools: string;
    careerOutcomes: string;
    cartTitle: string;
    cartEmpty: string;
    cartEmptySub: string;
    totalPayable: string;
    orderViaWhatsApp: string; // uses {phone}
  };
  ownerExtra: {
    activeKeysLabel: string; // uses {active}, {total}
    freeModeOn: string;
    lockedModeOn: string;
    demoModeOn: string;
    demoModeOff: string;
    demoLocksNote: string;
    buyerNamePlaceholder: string;
    buyerPhonePlaceholder: string;
    notePlaceholder: string;
    generateCodeBtn: string;
    generatedKeysTitle: string; // uses {count}
    generatedKeysDesc: string;
    searchPlaceholder: string;
    emptyNoKeys: string;
    emptyNoMatch: string;
    emptyHint: string;
    colCode: string;
    colBuyerPhone: string;
    colStatus: string;
    colActions: string;
    statusOn: string;
    statusOff: string;
    toggleOffTitle: string;
    toggleOnTitle: string;
    noPhoneAdded: string;
    shareLinkBtn: string;
    sendWhatsAppBtn: string;
    statusCustomMaster: string;
    statusDefaultMaster: string;
    confirmResetMasterPrompt: string; // uses {code}
    confirmResetMasterYes: string;
    staticNotePrefix: string;
    staticNoteBody: string;
    toastCopiedCode: string; // uses {code}
    toastCopiedShareLink: string;
    toastCopiedDemoLink: string;
    toastCopiedBuyerLink: string; // uses {name}
    toastCopiedMaster: string; // uses {code}
    toastCopyFailed: string;
    toastEnterBuyerName: string;
    toastGeneratedCode: string; // uses {code}
    toastKeyOff: string; // uses {name}, {code}
    toastKeyOn: string; // uses {name}, {code}
    toastAllOn: string; // uses {count}
    toastAllOff: string; // uses {count}
    toastMasterError: string;
    toastMasterUpdated: string;
    toastMasterReset: string; // uses {code}
    toastDeletedCode: string; // uses {code}
    toastFreeOn: string;
    toastLockOn: string;
    toastDemoOn: string;
    toastDemoOff: string;
    toastDeviceUnlocked: string;
    toastDeviceLockedPreview: string;
    designTitleEnPh: string;
    designTitleBnPh: string;
    designDescPh: string;
    designUrlPh: string;
    addDesignBtn: string;
    addonTitleEnPh: string;
    addonTitleBnPh: string;
    addOptionBtn: string;
    courseTitleEnPh: string;
    courseTitleBnPh: string;
    courseDurationPh: string;
    courseToolsPh: string;
    courseTopicsPh: string;
    addCourseBtn: string;
    colDesign: string;
    colFreePaid: string;
    colPrice: string;
    colVipFree: string;
    colAction: string;
    freeInVip: string;
    paidSeparately: string;
    websiteStatusLabel: string;
    websitePriceLabel: string;
    vipCodeLabel: string;
    allDesignsFreeLabel: string;
    directorSubtitleLabel: string;
    mobileWhatsAppLabel: string;
    centerTaglineLabel: string;
    autoSaveNote: string;
    resetCatalogBtn: string;
    toastResetCatalog: string;
    colFileCdr: string;
    changeImageBtn: string;
    changeFileBtn: string;
    uploadImageBtn: string;
    uploadSourceFileBtn: string;
    imageModalTitle: string;
    fileModalTitle: string;
    imageUrlPlaceholder: string;
    driveLinkPlaceholder: string;
    driveLinkNote: string;
    choosePresetLabel: string;
    orPasteImageUrl: string;
    currentFileLabel: string;
    noFileAttached: string;
    driveLinkAttached: string;
    removeFileBtn: string;
    saveChangesBtn: string;
    cancelBtn: string;
    cdrAvailableBadge: string;
    ownerOnlyNote: string;
    toastImageUpdated: string;
    toastFileUpdated: string;
    toastFileRemoved: string;
    toastImageInvalid: string;
    toastFileTooLarge: string;
    toastFileInvalidType: string;
    toastStorageFull: string;
    toastUrlInvalid: string;
    toastOwnerOnlyBlocked: string;
    toastDesignRemoved: string;
    toastDesignAdded: string; // uses {title}
    formatsPlaceholder: string;
    dimsPlaceholder: string;
    pricePlaceholder: string;
    brandingCardTitle: string;
    brandingCardDesc: string;
    websiteNameLabel: string;
    websiteTitleLabel: string;
    websiteTitleHint: string;
    saveBrandBtn: string;
    toastBrandSaved: string;
    toastBrandEmpty: string;
    brandingOwnerOnlyNote: string;
  };
  banners: {
    tabBanners: string;
    sliderTitle: string;
    sliderSubtitle: string;
    sliderStatusLabel: string;
    intervalLabel: string;
    prevSlide: string;
    nextSlide: string;
    goToSlide: string;
    addNewSlideTitle: string;
    addSlideBtn: string;
    slideTitleLabel: string;
    slideSubtitleLabel: string;
    slideBtnTextLabel: string;
    slideLinkTypeLabel: string;
    slideExternalUrlLabel: string;
    slideImageLabel: string;
    overlayOpacityLabel: string;
    uploadImageBtn: string;
    imageUrlPlaceholder: string;
    presetLabel: string;
    editSlideBtn: string;
    saveSlideBtn: string;
    deleteSlideBtn: string;
    moveUpBtn: string;
    moveDownBtn: string;
    noSlidesHint: string;
    resetSlidesBtn: string;
    linkNone: string;
    linkDesigns: string;
    linkWebsite: string;
    linkCourses: string;
    linkCalendar: string;
    linkWhatsapp: string;
    linkExternal: string;
    pageBannersTitle: string;
    pageBannersSubtitle: string;
    bannerHomeHero: string;
    bannerDesigns: string;
    bannerWebsite: string;
    bannerCourses: string;
    bannerCalendar: string;
    bannerAccessGate: string;
    headingLabel: string;
    subtitleLabel: string;
    buttonTextLabel: string;
    defaultFallbackHint: string;
    saveBannerBtn: string;
    resetBannerBtn: string;
    visibleBadge: string;
    hiddenBadge: string;
    ownerOnlyBannerNote: string;
    toastSlideAdded: string;
    toastSlideUpdated: string;
    toastSlideDeleted: string;
    toastSlidesReset: string;
    toastBannerSaved: string;
    toastBannerReset: string;
    toastImageError: string;
    toastExternalUrlInvalid: string;
    toastTitleRequired: string;
  };
  paidDesignGate: {
    modalTitle: string;
    modalDesc: string;
    codeInputLabel: string;
    unlockBtn: string;
    buyOnWhatsAppBtn: string;
    addToCartBtn: string;
    downloadUnlockedBtn: string;
    cdrLockedBtn: string;
    unlockedBadge: string;
  };
  userAuth: {
    loginSignupBtn: string;
    myAccountBtn: string;
    logoutBtn: string;
    modalLoginTitle: string;
    modalSignupTitle: string;
    tabLogin: string;
    tabSignup: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    contactLabel: string;
    contactPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    loginSubmitBtn: string;
    signupSubmitBtn: string;
    switchToSignup: string;
    switchToLogin: string;
    pendingApprovalNotice: string;
    errNameRequired: string;
    errInvalidContact: string;
    errPasswordShort: string;
    errDuplicateContact: string;
    errUserNotFound: string;
    errWrongPassword: string;
    errStorageFailed: string;
    errCryptoUnavailable: string;
    accountTitle: string;
    memberSince: string;
    accessStatusTitle: string;
    calendarAccessLabel: string;
    paidDesignsAccessLabel: string;
    statusApproved: string;
    statusLocked: string;
    accessCodeLabel: string;
    applyCodeBtn: string;
    requestWhatsAppBtn: string; // uses {phone}
    activeCodeBadge: string; // uses {code}
    codeAppliedToast: string;
    loginPromptLink: string;
    ownerTabUsers: string;
    ownerUsersTitle: string;
    ownerUsersDesc: string;
    ownerUsersSearchPh: string;
    ownerUsersEmpty: string;
    ownerUsersEmptyMatch: string;
    ownerColUser: string;
    ownerColJoined: string;
    ownerColCalendar: string;
    ownerColDesigns: string;
    ownerColAction: string;
    ownerDeleteUserBtn: string;
    ownerDeleteConfirm: string; // uses {name}
    ownerCalendarToggleToast: string; // uses {name}, {status}
    ownerDesignsToggleToast: string; // uses {name}, {status}
    ownerUserDeletedToast: string; // uses {name}
    ownerUsersLocalNote: string;
    toastSignedUp: string; // uses {name}
    toastLoggedIn: string; // uses {name}
    toastLoggedOut: string;
  };
  uiExtra: {
    // App toasts
    toastOwnerUnlocked: string;
    toastOwnerLoggedOut: string;
    toastMasterUnlocked: string;
    toastSiteUnlocked: string;
    toastCalendarLocked: string;
    toastTestLockScreen: string;
    toastShareCopied: string;
    toastDemoStarted: string;
    toastEnterNewCode: string;
    toastLocationSet: string; // uses {name}, {rule}
    toastGpsDetected: string;
    toastAutoTimezone: string;
    // DesignCustomizationPanel
    fontSizeControlTitle: string;
    resetFontsBtn: string;
    fontGregorian: string;
    fontBengali: string;
    fontHijri: string;
    fontWeekday: string;
    fontHoliday: string;
    templateMatchTitle: string;
    resetDefaultBtn: string;
    uploadTemplateBtn: string;
    analyzingBtn: string;
    templateUploadHint: string;
    templateEmptyHint: string;
    templateAnalyzedPrefix: string;
    templateAnalyzeError: string;
    bgOpacityLabel: string;
    headerStyleSolid: string;
    headerStyleTinted: string;
    headerStyleMinimal: string;
    borderStyleSharp: string;
    borderStyleRounded: string;
    borderStyleCard: string;
    fontStyleSans: string;
    fontStyleSerif: string;
    fontStyleDisplay: string;
    colorHeader: string;
    colorAccent: string;
    colorBorder: string;
    colorBg: string;
    paletteLabel: string;
    alignPrefix: string;
    // ExportModal
    exportModalTitle: string;
    exportModalDesc: string;
    calendarStyleLabel: string;
    exportRangeLabel: string;
    exportRangeMonthly: string; // uses {month}
    exportRangeAnnual: string; // uses {year}
    // EventAdminView & EventFormModal
    holidaysAdminTitle: string; // uses {year}
    holidaysAdminDesc: string;
    yearLabel: string;
    hijriOffsetLabel: string;
    addHolidayBtn: string;
    backupJsonBtn: string;
    importJsonBtn: string;
    resetDefaultsBtn: string;
    islamicCountLabel: string;
    nonIslamicCountLabel: string;
    titleSecondaryLabel: string;
    titleSecondaryPh: string;
    publicHolidayToggleDesc: string;
    // MonthlyView category labels
    catLabelIslamic: string;
    catLabelBengali: string;
    catLabelNational: string;
    catLabelHoliday: string;
    catLabelPersonal: string;
    badgeIslamic: string;
    badgeNonIslamic: string;
    // DateConverter labels
    bnDayLabel: string;
    bnMonthLabel: string;
    bnYearLabel: string;
    hijriEraSuffix: string;
    // RamadanView strings
    ramadanTitleFallback: string;
    ramadanTotalDays: string;
    ramadanDaysUnit: string;
    ramadanFirstSehri: string;
    ramadanFirstIftar: string;
    ramadanLastSehri: string;
    ramadanLastIftar: string;
    ramadanCalcMethod: string;
    ramadanSehriBuffer: string;
    ramadanIftarBuffer: string;
    ramadanStartAdjust: string;
    ramadanCopyBnBtn: string;
    ramadanCopiedBnBtn: string;
    ramadanCopyEnBtn: string;
    ramadanCopiedEnBtn: string;
    ramadanCopyArBtn: string;
    ramadanCopiedArBtn: string;
    ramadanCopyWaBtn: string;
    ramadanCopiedWaBtn: string;
    ramadanCopyAshraBtn: string;
    ramadanCopiedShort: string;
    ramadanShabeQadr: string;
    ramadanWarningNote: string;
    ramadanToastCopiedBn: string;
    ramadanToastCopiedEn: string;
    ramadanToastCopiedAr: string;
    ramadanToastCopiedWa: string;
    ramadanToastGps: string; // uses {coords}
    ramadanGpsLabel: string; // uses {coords}
    ramadanGroupWb: string;
    ramadanGroupBd: string;
    ramadanGroupSa: string;
    ramadanGroupGulf: string;
    ramadanGroupPk: string;
    // Store extra strings
    coursesSeparatePc: string;
    coursesCertificate: string;
    websiteFreeDesignsUnlocked: string; // uses {count}
    websiteAllDesignsNote: string;
    websiteSelectedDesignsNote: string;
    websiteVipActiveDesc: string;
    websiteVipPromptPrefix: string;
    websiteDemoCodeLabel: string;
    // Share / validation messages
    errMasterFillAll: string;
    errMasterWrongCurrent: string;
    errMasterMinLen: string;
    errMasterMismatch: string;
    errMasterSame: string;
  };
}

export const TRANSLATIONS: Record<AppLanguage, TranslationPack> = {
  en: {
    nav: {
      home: 'Home',
      designs: 'Designs',
      website: 'Buy Website',
      courses: 'Courses',
      calendar: 'Calendar',
      cart: 'Cart',
      owner: 'Owner Panel',
    },
    common: {
      backToHome: 'Back to Home',
      goHomeReset: 'Go to Home / Reset',
      home: 'Home',
      whatsapp: 'WhatsApp',
      mob: 'Mob',
      or: 'OR',
      free: 'FREE',
      paid: 'Paid',
      all: 'All',
      open: 'Open',
      close: 'Close',
      copy: 'Copy',
      copied: 'Copied',
      share: 'Share',
      print: 'Print',
      export: 'Export',
      unlock: 'Unlock',
      save: 'Save',
      edit: 'Edit',
      delete: 'Delete',
      cancel: 'Cancel',
      details: 'Details',
      language: 'Language',
      addToCart: 'Add to Cart',
      inCart: 'In Cart',
      downloadFree: 'Download Free',
      buyAdd: 'Buy / Add',
      tryFreeDemo: 'Try Free Demo',
      buyFullAccess: 'Buy Full Access',
      enterAccessCode: 'Enter Access Code',
    },
    accessGate: {
      proStudio: 'Pro Calendar Studio',
      leftSubtitle: 'Islamic, Bengali & English print-ready calendar generator.',
      features: [
        'Accurate English, Bengali & Hijri calendars by location',
        'Complete date-mapped Islamic & public holiday database',
        'Ramadan Sehri & Iftar timetable with copy & Excel export',
        'Custom font size controls & template image color matching',
        'PDF, PNG, SVG (CorelDRAW), Print & Excel export support',
      ],
      privateTitle: '{center} — Private Website',
      calendarLockedTitle: 'Calendar Tool is Locked',
      privateDesc: '{center} — This website is private. Enter your Access Code to continue.',
      calendarLockedDesc:
        'Enter your Access Code to use this calendar tool, or purchase the calendar package.',
      suspendedTitle: 'Access Temporarily Suspended',
      suspendedAlert:
        'Your calendar access has been temporarily suspended. Contact {phone} (WhatsApp) to reactivate.',
      useAnotherCode: 'Use another code',
      inputLabel: 'Enter Access Code',
      unlockBtn: 'Unlock Calendar',
      buyOnWhatsApp: 'Buy on WhatsApp ({phone})',
      tryFreeDemo: 'Try Free Demo',
      savedNote: 'Once unlocked, your code stays saved in this browser automatically.',
      errEmpty: 'Please enter your Access Code.',
      errInvalid: 'Invalid Access Code! Please check your code or get one on WhatsApp.',
      errSuspended:
        'Your calendar access has been temporarily suspended. Contact {phone} (WhatsApp) to reactivate.',
    },
    demo: {
      bannerText: 'Demo Mode Active — Get an Access Code for full exports without watermark',
      modalTitle: 'Full Version Required',
      blockedPrefix: 'Blocked in Demo:',
      modalMain: 'To buy the full version, WhatsApp: 9153308908',
      modalDetail:
        'In Demo Mode you can test month/year switching, language switching, font sizes, templates, and holidays. Get a full Access Code to unlock watermark-free Excel, PDF, PNG, SVG, Print & Copy.',
      buyBtn: 'Buy Full Version (WhatsApp: {phone})',
      continueDemo: 'Continue Demo Preview',
    },
    ownerLogin: {
      title: 'Owner Panel Login',
      subtitle: '{center} · Private Owner Portal',
      desc: 'Owner access only. Enter your Master Code to open the Owner Panel.',
      codeLabel: 'Master Owner Code',
      codePlaceholder: 'Enter Master Code',
      openBtn: 'Open Owner Panel',
      backBtn: 'Go Back',
      errEmpty: 'Please enter your Owner Master Code.',
      errInvalid: 'Incorrect Master Code! Only the owner can access this panel.',
    },
    ownerPanel: {
      eyebrow: 'Owner Customization Studio',
      title: 'Designs, Website & Courses Control Panel (Free / Paid)',
      subtitle:
        'Switch any design, website add-on, or course between Free and Paid, manage license keys, and add new items in one click.',
      vipOn: 'VIP Buyer Mode: ON',
      vipPreview: 'Preview VIP Buyer Mode',
      backupJson: 'Backup JSON',
      restore: 'Restore',
      logout: 'Lock / Logout Owner',
      tabLicense: 'Calendar Access / License Keys',
      tabDesigns: 'Designs',
      tabWebsite: 'Website Package & VIP Rules',
      tabCourses: 'Courses',
      tabProfile: 'Center Name & Phone',
      demoCardTitle: 'Enable Demo Mode (Free Preview)',
      demoCardDesc: 'Allow visitors to preview the calendar with watermark; exports stay locked.',
      copyDemoLink: 'Copy Demo Link',
      shareDemoWhatsApp: 'Share Demo on WhatsApp',
      masterCodeTitle: 'Owner Master Code',
      thisBrowserUnlocked: 'This browser: Unlocked',
      thisBrowserLocked: 'This browser: Locked',
      unlockForMe: 'Unlock for Me',
      testLockScreen: 'Test Lock Screen',
      securityTitle: 'Security & Master Code (Change Owner Master Code)',
      securityDesc:
        'Once changed, the old code stops working immediately; only the new code unlocks the Owner Panel.',
      showCodes: 'Show Codes',
      hideCodes: 'Hide Codes',
      currentMasterLabel: 'Current Master Code',
      newMasterLabel: 'New Master Code',
      confirmMasterLabel: 'Confirm New Code',
      updateMasterBtn: 'Update Master Code',
      resetDefaultCode: 'Reset to Default Code',
      addNewDesign: 'Add New Design to Store',
      websitePkgTitle: 'Main Website Package Pricing & VIP Rule',
      websiteAddonsTitle: 'Website Customization Add-ons (Free / Paid)',
      addNewCourse: 'Add New Computer Course',
      centerNameLabel: 'Center / Website Name',
      directorNameLabel: 'Director / Owner Name',
      secretOwnerLink: 'Secret Owner Link:',
      publicAccessTitle: 'Public Access (Free / Locked)',
      publicAccessDesc: 'Toggle between private locked access and free public access.',
      copyPublicShareLink: 'Copy Public Share Link',
      generateKeyTitle: 'Generate New Buyer License Key',
      disableAllUsers: 'Disable All Users',
      enableAllUsers: 'Enable All Users',
    },
    calendar: {
      subMonthly: 'Monthly',
      subAnnual: '12-Month',
      subRamadan: 'Ramadan',
      subConverter: 'Converter',
      subEvents: 'Events',
      modeAll: 'All 3',
      modeEnglish: 'English',
      modeBengali: 'বাংলা',
      modeArabic: 'العربية',
      lockChangeCode: 'Lock / Change Code',
      exportBtn: 'Export Excel / PDF / SVG',
      locationLabel: 'Location for Bengali & Hijri dates:',
      detecting: 'Detecting...',
      myLocation: 'My Location',
      customOffsetActive: '(Custom offset active)',
      today: 'Today',
      settings: 'Settings',
      bengaliSystem: 'Bengali Calendar System',
      bengaliOffset: 'Bengali Date Offset',
      hijriSystem: 'Hijri Calculation Method',
      hijriOffset: 'Hijri Crescent Offset',
      weekendStart: 'Weekend & Week Start',
      designControls: 'Calendar Design Controls',
      pageLayout: 'Page Layout',
      portrait: 'Portrait',
      landscape: 'Landscape',
      dayNamePos: 'Day Name Position',
      top: 'Top',
      side: 'Side',
      langDir: 'Language Direction',
      auto: 'Auto',
      manual: 'Manual',
      sideAlign: 'Side Alignment',
      left: 'Left',
      right: 'Right',
      dateKey: 'Date key:',
      islamicHoliday: 'Islamic Holiday (Green)',
      nonIslamicHoliday: 'Other Holiday (Red)',
      otherHolidayWeekend: 'Other Holiday / Weekend (Red)',
      addEvent: 'Add Event',
      addHoliday: '+ Add Holiday',
      gregorian: 'Gregorian',
      bengali: 'Bengali',
      hijri: 'Hijri',
      scheduledEvents: 'Scheduled Events',
      noEventsDate: 'No observances or custom events on this date.',
      holidaysTitle: 'Holidays',
      holidaysSubtitle: 'Monthly holidays (Date, Day & Category)',
      noHolidaysMonth: 'No scheduled holidays in this month.',
      colDateDay: 'Date & Day',
      colHolidayName: 'Holiday Name & Category',
      colEdit: 'Edit',
      publicHoliday: 'Public Holiday',
      observancesIndex: 'Observances & Holidays Index',
      searchHolidays: 'Search holidays...',
      catAll: 'All',
      catIslamic: 'Islamic',
      catBengali: 'Bengali',
      catNational: 'National',
      catPersonal: 'Personal',
      noMatchingObservances: 'No matching observances found.',
      colCalendarDate: 'Calendar Date',
      colIsoDate: 'ISO Date',
      colEvent: 'Event / Observance',
      colType: 'Type',
      copyBn: 'Copy Bengali Dates',
      copyEn: 'Copy English Dates',
      copyAr: 'Copy Arabic Dates',
      copiedBn: 'Bengali Copied',
      copiedEn: 'English Copied',
      copiedAr: 'Arabic Copied',
      ramadanBannerTag: 'Ramadan Sehri & Iftar Timetable',
      ramadanPlaceLabel: 'Location:',
      ramadanSelectCity: 'Select District / City:',
      ramadanMyGps: 'My GPS Location',
      ramadanAdjustBtn: 'Minutes & Moon Adjust',
      ramadanRoza: 'Roza',
      ramadanGregDate: 'Date',
      ramadanBnDate: 'Bengali Date',
      ramadanDay: 'Day',
      ramadanSehri: 'Sehri Ends',
      ramadanSunrise: 'Sunrise',
      ramadanIftar: 'Iftar',
      ramadanDuration: 'Duration',
      converterTitle: 'Triple-Calendar Date Converter',
      converterReset: 'Reset to Today',
      converterFromGreg: 'From Gregorian',
      converterFromBn: 'From Bengali',
      converterFromHijri: 'From Hijri',
      converterOpenMonthly: 'Open in Monthly View',
      converterObservances: 'Observances on this date',
      converterNoEvents: 'No holidays or scheduled events fall on this date.',
      converterSeason: 'Season',
    },
    store: {
      heroTitle: 'Print-Ready Designs, Calendar Website & Computer Training',
      exploreDesigns: 'Explore Design Store',
      buyThisWebsite: 'Buy This Website',
      openCalendarTool: 'Open Calendar Tool',
      statDesigns: 'Ready Design Packs',
      statCourses: 'Practical Courses',
      statFreeDesigns: 'Designs for Website Buyers',
      featuredEyebrow: 'Design Store',
      featuredTitle: 'Print-Ready Calendar, Poster & Card Designs',
      viewAllDesigns: 'View All {count} Designs',
      vipBannerEyebrow: 'Own This Complete Website',
      vipBannerNote:
        'Customized with your name, center name, phone & WhatsApp — control Free or Paid options anytime.',
      completeSetup: 'Complete Setup',
      allDesignsFreeBadge: 'All Designs Included Free',
      customizeOrderBtn: 'Customize & Order Website',
      coursesEyebrow: 'Courses & Admission',
      coursesTitle: 'Hands-on Practical Computer & Design Training',
      viewFullCoursesBtn: 'View Full Course Details & Syllabus',
      designsTitle: 'All Print-Ready Design Collections',
      designsSubtitle: 'Buy any design directly — or get every design FREE with the website package.',
      searchDesigns: 'Search CDR, calendar, poster...',
      noDesignsMatch: 'No designs match your current filter.',
      vipActiveTitle: 'Website Buyer VIP Pass Active',
      vipActiveDesc: 'Download all included designs for free.',
      vipPromoBtn: 'All Designs Free with Website — View Details',
      editableFormats: 'Editable Formats',
      printSpecs: 'Print Specifications',
      websitePkgHeroEyebrow: 'Website Package + VIP Design Access',
      websitePriceLabel: 'Website Price',
      websiteVipTitle: 'Website Buyer VIP Pass',
      websiteCustomizeTitle: 'Customization Options (Free & Paid Setup)',
      websiteOrderTitle: 'Order Website in Your Name',
      websiteOrderBtn: 'Order Website on WhatsApp ({phone})',
      yourName: 'Your Name *',
      yourCenter: 'Your Center / Press / Shop Name',
      mobileWhatsApp: 'Mobile / WhatsApp Number *',
      customNotes: 'Custom Requirements (Optional)',
      websiteBase: 'Website Base',
      selectedCustomizations: 'Selected Customizations',
      totalEstimate: 'Total Estimate',
      coursesHeroTitle: 'Complete Computer & Graphic Design Syllabus',
      coursesHeroDesc:
        'Practical 1-student-1-computer lab training covering Bengali, Arabic & English typing, graphic design, office automation & accounting.',
      enrollBtn: 'Enroll / Admission',
      whatYouWillLearn: 'What You Will Learn',
      softwareTools: 'Software & Tools Covered',
      careerOutcomes: 'Career & Skill Outcomes',
      cartTitle: 'Design Cart',
      cartEmpty: 'Your design cart is empty',
      cartEmptySub: 'Pick your favorite templates from the Design Store.',
      totalPayable: 'Total Payable',
      orderViaWhatsApp: 'Order via WhatsApp ({phone})',
    },
    ownerExtra: {
      activeKeysLabel: 'Active Keys: {active} / {total}',
      freeModeOn: 'FREE MODE: ON',
      lockedModeOn: 'LOCKED MODE: ON',
      demoModeOn: 'DEMO MODE: ON',
      demoModeOff: 'DEMO MODE: OFF',
      demoLocksNote: 'Export / Print / Copy stay locked',
      buyerNamePlaceholder: 'Buyer Name *',
      buyerPhonePlaceholder: 'WhatsApp / Phone (e.g. 9876543210)',
      notePlaceholder: 'Note (e.g. 1 Year / Paid ₹299)',
      generateCodeBtn: 'Generate Access Code',
      generatedKeysTitle: 'Generated License Keys ({count})',
      generatedKeysDesc: 'Copy, send on WhatsApp, or toggle ON/OFF/delete any key in one click.',
      searchPlaceholder: 'Search name, phone, code...',
      emptyNoKeys: 'No buyer Access Codes have been generated yet.',
      emptyNoMatch: 'No license keys match your search.',
      emptyHint: 'Use the form above with the buyer name and phone number to generate a new code.',
      colCode: 'Access Code',
      colBuyerPhone: 'Buyer / Phone',
      colStatus: 'Status',
      colActions: 'Actions',
      statusOn: 'ON · Active',
      statusOff: 'OFF · Blocked',
      toggleOffTitle: 'Click to turn OFF (Block)',
      toggleOnTitle: 'Click to turn ON (Activate)',
      noPhoneAdded: 'No phone added',
      shareLinkBtn: 'Share Link',
      sendWhatsAppBtn: 'Send via WhatsApp',
      statusCustomMaster: 'Status: Custom Master Code is active (default code is disabled).',
      statusDefaultMaster: 'Status: Initial default Master Code is active.',
      confirmResetMasterPrompt: 'Reset Master Code to default ({code})?',
      confirmResetMasterYes: 'Yes, Reset',
      staticNotePrefix: 'Note:',
      staticNoteBody:
        'This License Key system works directly in browser localStorage on static hosting without a server or database. Use Backup JSON regularly to keep a safe copy of your keys.',
      toastCopiedCode: 'Copied code: {code}',
      toastCopiedShareLink: 'Copied locked calendar Share Link & message!',
      toastCopiedDemoLink: 'Copied Free Demo link & message!',
      toastCopiedBuyerLink: 'Copied link & Access Code for {name}!',
      toastCopiedMaster: 'Copied Master Code: {code}',
      toastCopyFailed: 'Could not copy automatically. Please copy manually.',
      toastEnterBuyerName: 'Please enter the buyer name.',
      toastGeneratedCode: 'New Access Code created: {code}',
      toastKeyOff: 'Disabled calendar access for {name} ({code}).',
      toastKeyOn: 'Enabled calendar access for {name} ({code}).',
      toastAllOn: 'Enabled calendar access for all {count} buyers.',
      toastAllOff: 'Disabled calendar access for all {count} buyers. Your Master Code stays active.',
      toastMasterError: 'Could not update Master Code.',
      toastMasterUpdated: 'Owner Master Code updated successfully.',
      toastMasterReset: 'Master Code reset to default ({code}).',
      toastDeletedCode: 'Deleted {code}.',
      toastFreeOn: 'Calendar is now free & unlocked for everyone.',
      toastLockOn: 'Calendar lock (Access Code Required) is now active.',
      toastDemoOn: 'Demo Mode (Try Free Demo) enabled.',
      toastDemoOff: 'Demo Mode disabled.',
      toastDeviceUnlocked: 'Calendar unlocked on this browser.',
      toastDeviceLockedPreview: 'Browser session locked to preview the lock screen.',
      designTitleEnPh: 'Design Title (English) *',
      designTitleBnPh: 'Design Title (Secondary / Local)',
      designDescPh: 'Short description of this design pack...',
      designUrlPh: 'Google Drive / File Link (Optional)',
      addDesignBtn: 'Add Design',
      addonTitleEnPh: 'New Customization (EN) *',
      addonTitleBnPh: 'Secondary Name (Optional)',
      addOptionBtn: 'Add Option',
      courseTitleEnPh: 'Course Name (EN) *',
      courseTitleBnPh: 'Secondary Name (Optional)',
      courseDurationPh: 'Duration (e.g. 6 Months)',
      courseToolsPh: 'Software tools (comma separated)',
      courseTopicsPh: 'Topics taught (comma separated)',
      addCourseBtn: 'Add Course',
      colDesign: 'Design',
      colFreePaid: 'Free / Paid',
      colPrice: 'Price (₹)',
      colVipFree: 'Free for Website Buyers?',
      colAction: 'Action',
      freeInVip: 'Free in VIP Pass',
      paidSeparately: 'Paid separately',
      websiteStatusLabel: 'Website Status',
      websitePriceLabel: 'Website Price (₹)',
      vipCodeLabel: 'VIP Unlock Code for Website Buyers',
      allDesignsFreeLabel: 'All Designs FREE for Website Buyers',
      directorSubtitleLabel: 'Director Subtitle',
      mobileWhatsAppLabel: 'Mobile & WhatsApp Number',
      centerTaglineLabel: 'Center Tagline (Secondary / Local)',
      autoSaveNote: 'All changes save automatically in your browser.',
      resetCatalogBtn: 'Reset to Default Catalog',
      toastResetCatalog: 'Reset website data back to defaults.',
      colFileCdr: 'Source File / CDR',
      changeImageBtn: 'Change Image',
      changeFileBtn: 'Change File / CDR Link',
      uploadImageBtn: 'Upload Image',
      uploadSourceFileBtn: 'Upload CDR / File',
      imageModalTitle: 'Update Design Preview Image',
      fileModalTitle: 'Update CDR / Source File or Drive Link',
      imageUrlPlaceholder: 'https://example.com/design-preview.jpg',
      driveLinkPlaceholder: 'https://drive.google.com/... (Google Drive or direct link)',
      driveLinkNote: 'Tip: For large files (> 2 MB), please upload to Google Drive and paste the share link here.',
      choosePresetLabel: 'Or choose a studio preset',
      orPasteImageUrl: 'Or paste an image URL',
      currentFileLabel: 'Attached file',
      noFileAttached: 'No file attached',
      driveLinkAttached: 'Drive / Link attached',
      removeFileBtn: 'Remove File',
      saveChangesBtn: 'Save Changes',
      cancelBtn: 'Cancel',
      cdrAvailableBadge: 'CDR Format Available',
      ownerOnlyNote: 'Only the logged-in Owner can change design images, prices, or CDR source files.',
      toastImageUpdated: 'Design preview image updated.',
      toastFileUpdated: 'Design source file / CDR link updated.',
      toastFileRemoved: 'Attached file and link removed.',
      toastImageInvalid: 'Please select a valid JPG, PNG, or WEBP image.',
      toastFileTooLarge: 'File is larger than 2 MB. Please upload it to Google Drive and paste the link instead.',
      toastFileInvalidType: 'Allowed formats: .cdr, .psd, .pdf, .zip, .ai, .eps',
      toastStorageFull: 'Browser storage is full! Please use a Google Drive link or a smaller image.',
      toastUrlInvalid: 'Please enter a valid link starting with https:// or http://',
      toastOwnerOnlyBlocked: 'Owner login required to modify designs.',
      toastDesignRemoved: 'Design removed from store.',
      toastDesignAdded: 'Added "{title}" to Design Store.',
      formatsPlaceholder: 'Formats (CDR, PSD, PDF)',
      dimsPlaceholder: 'Size / Spec',
      pricePlaceholder: 'Price (₹)',
      brandingCardTitle: 'Website Name & Branding',
      brandingCardDesc: 'Changes here update the header, browser tab title, lock screen, demo watermark, footer copyright, WhatsApp/share messages, and calendar exports automatically.',
      websiteNameLabel: 'Website Name / Brand Name',
      websiteTitleLabel: 'Website Name / Browser Title',
      websiteTitleHint: 'Leave Browser Title blank to match the Website Name automatically. Saved securely in this browser.',
      saveBrandBtn: 'Save Website Name',
      toastBrandSaved: 'Website name updated across the entire site!',
      toastBrandEmpty: 'Website name cannot be empty.',
      brandingOwnerOnlyNote: 'Only the logged-in Owner can change the Website Name and branding.',
    },
    banners: {
      tabBanners: 'All Banners & Ad Slider',
      sliderTitle: 'Home Ad Banner Slider',
      sliderSubtitle: 'Auto-sliding promotional banner shown at the top of the Home page. Visitors can only view and click.',
      sliderStatusLabel: 'Ad Slider',
      intervalLabel: 'Slide Speed',
      prevSlide: 'Previous slide',
      nextSlide: 'Next slide',
      goToSlide: 'Go to slide {num}',
      addNewSlideTitle: 'Add New Ad Slide',
      addSlideBtn: 'Add Ad Slide',
      slideTitleLabel: 'Ad Title',
      slideSubtitleLabel: 'Ad Subtitle / Offer Details',
      slideBtnTextLabel: 'Button Text (e.g. View Offer)',
      slideLinkTypeLabel: 'Button Link Target',
      slideExternalUrlLabel: 'Custom URL (https://...)',
      slideImageLabel: 'Slide Image (JPG/PNG/WEBP)',
      overlayOpacityLabel: 'Overlay Opacity',
      uploadImageBtn: 'Upload Image',
      imageUrlPlaceholder: 'https://example.com/banner.jpg',
      presetLabel: 'Studio Preset',
      editSlideBtn: 'Edit',
      saveSlideBtn: 'Save Slide',
      deleteSlideBtn: 'Delete',
      moveUpBtn: 'Move Up',
      moveDownBtn: 'Move Down',
      noSlidesHint: 'No ad slides yet. Add a slide above or reset to defaults.',
      resetSlidesBtn: 'Reset Default Slides',
      linkNone: 'No Link',
      linkDesigns: 'Designs Store',
      linkWebsite: 'Buy Website',
      linkCourses: 'Courses',
      linkCalendar: 'Calendar Tool',
      linkWhatsapp: 'WhatsApp Direct',
      linkExternal: 'Custom External URL',
      pageBannersTitle: 'All Page Banners (Owner-Only)',
      pageBannersSubtitle: 'Customize image, heading, subtitle, button text, overlay opacity, and visibility for every page banner.',
      bannerHomeHero: 'Home Hero Banner',
      bannerDesigns: 'Designs Store Banner',
      bannerWebsite: 'Buy Website Banner',
      bannerCourses: 'Courses Banner',
      bannerCalendar: 'Calendar Top Banner',
      bannerAccessGate: 'Lock Screen (Access Gate) Banner',
      headingLabel: 'Banner Heading',
      subtitleLabel: 'Banner Subtitle',
      buttonTextLabel: 'Button Text',
      defaultFallbackHint: 'Leave text blank to use the default 4-language text automatically.',
      saveBannerBtn: 'Save Banner',
      resetBannerBtn: 'Reset to Default Banner',
      visibleBadge: 'ON (Shown)',
      hiddenBadge: 'OFF (Hidden)',
      ownerOnlyBannerNote: 'Only the logged-in Owner can upload, edit, toggle, or delete banners.',
      toastSlideAdded: 'New ad slide added to Home slider.',
      toastSlideUpdated: 'Ad slide updated live.',
      toastSlideDeleted: 'Ad slide deleted.',
      toastSlidesReset: 'Default ad slides restored.',
      toastBannerSaved: 'Banner updated live across the site.',
      toastBannerReset: 'Banner reset to default.',
      toastImageError: 'Please upload a valid JPG, PNG, or WEBP image.',
      toastExternalUrlInvalid: 'Please enter a valid link starting with https:// or http://',
      toastTitleRequired: 'Please enter a slide title.',
    },
    paidDesignGate: {
      modalTitle: 'Paid Design & CDR File Locked',
      modalDesc: 'Enter an active Access Code to unlock Calendar & all paid design/CDR downloads, or buy this design directly on WhatsApp.',
      codeInputLabel: 'Already have an Access Code?',
      unlockBtn: 'Unlock & Access',
      buyOnWhatsAppBtn: 'Buy Now on WhatsApp',
      addToCartBtn: 'Add to Cart',
      downloadUnlockedBtn: 'Download / CDR',
      cdrLockedBtn: 'Download / CDR',
      unlockedBadge: 'Unlocked (Access Code)',
    },
    userAuth: {
      loginSignupBtn: 'Login / Sign Up',
      myAccountBtn: 'My Account',
      logoutBtn: 'Logout',
      modalLoginTitle: 'Account Login',
      modalSignupTitle: 'Create Your Account',
      tabLogin: 'Login',
      tabSignup: 'Sign Up',
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'Enter your full name',
      contactLabel: 'Phone Number or Email',
      contactPlaceholder: 'e.g. 9876543210 or name@email.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Minimum 6 characters',
      loginSubmitBtn: 'Login',
      signupSubmitBtn: 'Sign Up',
      switchToSignup: 'New here? Create an account',
      switchToLogin: 'Already have an account? Login',
      pendingApprovalNotice: 'Calendar and Paid Designs (CDR) stay locked until the Owner approves your account or you enter an active Access Code.',
      errNameRequired: 'Please enter your full name (at least 2 characters).',
      errInvalidContact: 'Please enter a valid mobile number or email address.',
      errPasswordShort: 'Password must be at least 6 characters long.',
      errDuplicateContact: 'An account with this phone or email already exists. Please log in.',
      errUserNotFound: 'No account found with this phone or email.',
      errWrongPassword: 'Incorrect password. Please try again.',
      errStorageFailed: 'Unable to save account data in this browser.',
      errCryptoUnavailable: 'Secure password hashing is unavailable in this browser.',
      accountTitle: 'My Account',
      memberSince: 'Joined',
      accessStatusTitle: 'Your Access Status',
      calendarAccessLabel: 'Calendar Studio Access',
      paidDesignsAccessLabel: 'Paid Designs & CDR Access',
      statusApproved: 'ON (Unlocked)',
      statusLocked: 'OFF (Locked)',
      accessCodeLabel: 'Enter Access Code',
      applyCodeBtn: 'Activate Code',
      requestWhatsAppBtn: 'Request Access on WhatsApp ({phone})',
      activeCodeBadge: 'Active Code: {code}',
      codeAppliedToast: 'Access Code activated! Calendar & Paid Designs unlocked.',
      loginPromptLink: 'Have an account? Login / Sign Up',
      ownerTabUsers: 'Registered Users',
      ownerUsersTitle: 'Registered Users & Approval',
      ownerUsersDesc: 'Approve or revoke Calendar Studio and Paid Designs (CDR) access individually for each registered user.',
      ownerUsersSearchPh: 'Search by name, phone, or email...',
      ownerUsersEmpty: 'No registered users yet.',
      ownerUsersEmptyMatch: 'No users match your search.',
      ownerColUser: 'User Details',
      ownerColJoined: 'Joined Date',
      ownerColCalendar: 'Calendar Access',
      ownerColDesigns: 'Paid Designs Access',
      ownerColAction: 'Action',
      ownerDeleteUserBtn: 'Delete User',
      ownerDeleteConfirm: 'Delete account for "{name}"?',
      ownerCalendarToggleToast: 'Calendar Access for {name}: {status}',
      ownerDesignsToggleToast: 'Paid Designs Access for {name}: {status}',
      ownerUserDeletedToast: 'Deleted user "{name}".',
      ownerUsersLocalNote: 'User accounts and approvals are stored in this browser (localStorage). Passwords are stored securely as salted hashes.',
      toastSignedUp: 'Account created! Welcome, {name}.',
      toastLoggedIn: 'Welcome back, {name}!',
      toastLoggedOut: 'Logged out successfully.',
    },
    uiExtra: {
      toastOwnerUnlocked: 'Owner Panel unlocked successfully!',
      toastOwnerLoggedOut: 'Owner Panel locked & logged out.',
      toastMasterUnlocked: 'Full website & Owner Panel unlocked with Master Code!',
      toastSiteUnlocked: 'Website unlocked successfully!',
      toastCalendarLocked: 'Calendar locked. Enter an Access Code to unlock again.',
      toastTestLockScreen:
        'Session locked to preview the Lock Screen. Use your Master Code or /?owner=true to return to Owner Panel.',
      toastShareCopied: 'Calendar Share Link & message copied!',
      toastDemoStarted: 'Free Demo Mode active — Export, Print & Copy are locked.',
      toastEnterNewCode: 'Enter a new Access Code or contact us on WhatsApp.',
      toastLocationSet: 'Location updated: {name} ({rule})',
      toastGpsDetected: 'GPS location detected',
      toastAutoTimezone: 'Auto timezone location',
      fontSizeControlTitle: 'Font Size Control',
      resetFontsBtn: 'Reset Fonts',
      fontGregorian: 'Gregorian Date',
      fontBengali: 'Bengali Date',
      fontHijri: 'Hijri Date',
      fontWeekday: 'Day Names',
      fontHoliday: 'Holiday Text',
      templateMatchTitle: 'Template Match Design',
      resetDefaultBtn: 'Reset to Default',
      uploadTemplateBtn: 'Upload Template Image',
      analyzingBtn: 'Analyzing...',
      templateUploadHint: 'Auto-match colors & style from a JPG/PNG reference calendar',
      templateEmptyHint:
        'Upload any calendar image to automatically match header, border, background, and text colors.',
      templateAnalyzedPrefix: 'Template matched:',
      templateAnalyzeError: 'Could not analyze the uploaded template image.',
      bgOpacityLabel: 'Background Opacity',
      headerStyleSolid: 'Solid',
      headerStyleTinted: 'Tinted',
      headerStyleMinimal: 'Minimal',
      borderStyleSharp: 'Sharp',
      borderStyleRounded: 'Rounded',
      borderStyleCard: 'Card',
      fontStyleSans: 'Sans',
      fontStyleSerif: 'Serif',
      fontStyleDisplay: 'Display',
      colorHeader: 'Header',
      colorAccent: 'Accent',
      colorBorder: 'Border',
      colorBg: 'BG',
      paletteLabel: 'Palette',
      alignPrefix: 'Align:',
      exportModalTitle: 'Export & Print Wall Calendar',
      exportModalDesc:
        'Customize Portrait/Landscape layout, Day Name Position, and Alignment with live preview for PDF, PNG, SVG, Print & Excel.',
      calendarStyleLabel: 'Calendar Style',
      exportRangeLabel: 'Export Range',
      exportRangeMonthly: '1 Month ({month})',
      exportRangeAnnual: '12 Months ({year})',
      holidaysAdminTitle: 'Holidays & Events ({year})',
      holidaysAdminDesc:
        'Accurate Gregorian & Hijri dates for Islamic (green) and public (red) holidays. Changing Hijri Offset updates all Islamic dates automatically.',
      yearLabel: 'Year:',
      hijriOffsetLabel: 'Moon Sighting Offset:',
      addHolidayBtn: 'Add Holiday / Event',
      backupJsonBtn: 'Backup JSON',
      importJsonBtn: 'Import JSON',
      resetDefaultsBtn: 'Reset Defaults',
      islamicCountLabel: 'Islamic',
      nonIslamicCountLabel: 'Non-Islamic Holidays',
      titleSecondaryLabel: 'Secondary Title (Optional)',
      titleSecondaryPh: 'e.g. Iftar Mahfil',
      publicHolidayToggleDesc:
        'Mark as Public Holiday (Islamic holidays highlight green, others highlight red)',
      catLabelIslamic: 'Islamic',
      catLabelBengali: 'Bengali Festival',
      catLabelNational: 'National',
      catLabelHoliday: 'Public Holiday',
      catLabelPersonal: 'Custom',
      badgeIslamic: 'Islamic Holiday',
      badgeNonIslamic: 'Public Holiday',
      bnDayLabel: 'Bengali Day',
      bnMonthLabel: 'Bengali Month',
      bnYearLabel: 'Bengali Year (BS)',
      hijriEraSuffix: 'AH',
      ramadanTitleFallback: 'Ramadan Sehri & Iftar Timetable',
      ramadanTotalDays: 'Total',
      ramadanDaysUnit: 'days',
      ramadanFirstSehri: '1st Roza Sehri',
      ramadanFirstIftar: '1st Roza Iftar',
      ramadanLastSehri: 'Last Roza Sehri',
      ramadanLastIftar: 'Last Roza Iftar',
      ramadanCalcMethod: 'Calculation Method',
      ramadanSehriBuffer: 'Sehri Safety Buffer (min)',
      ramadanIftarBuffer: 'Iftar Safety Buffer (min)',
      ramadanStartAdjust: 'Moon Sighting Start Adjust',
      ramadanCopyBnBtn: 'Copy Bengali Schedule',
      ramadanCopiedBnBtn: 'Bengali Copied',
      ramadanCopyEnBtn: 'Copy English Table',
      ramadanCopiedEnBtn: 'English Copied',
      ramadanCopyArBtn: 'Copy Arabic Table',
      ramadanCopiedArBtn: 'Arabic Copied',
      ramadanCopyWaBtn: 'Copy WhatsApp Text',
      ramadanCopiedWaBtn: 'WhatsApp Copied',
      ramadanCopyAshraBtn: 'Copy 10 Days',
      ramadanCopiedShort: 'Copied',
      ramadanShabeQadr: 'Shab-e-Qadr',
      ramadanWarningNote:
        'Note: Local mosque or moon-sighting announcements may differ by 1–2 minutes or 1 day. Use the Adjust Minutes & Moon Sighting controls above to match your local timetable.',
      ramadanToastCopiedBn: 'Ramadan Bengali timetable copied (paste into Excel / Word / CorelDRAW).',
      ramadanToastCopiedEn: 'Ramadan timetable copied in English (tab-separated).',
      ramadanToastCopiedAr: 'Ramadan timetable copied in Arabic.',
      ramadanToastCopiedWa: 'WhatsApp-ready Ramadan timetable copied!',
      ramadanToastGps: 'Updated Sehri & Iftar times for your GPS location ({coords}).',
      ramadanGpsLabel: 'Your GPS Location ({coords})',
      ramadanGroupWb: 'West Bengal & India',
      ramadanGroupBd: 'Bangladesh',
      ramadanGroupSa: 'Saudi Arabia',
      ramadanGroupGulf: 'UAE & Gulf',
      ramadanGroupPk: 'Pakistan',
      coursesSeparatePc: 'Dedicated PC for every student',
      coursesCertificate: 'Certificate upon completion',
      websiteFreeDesignsUnlocked: '{count} designs unlocked FREE',
      websiteAllDesignsNote:
        'Buying this website unlocks all store designs for free with full Free/Paid customization.',
      websiteSelectedDesignsNote:
        'Selected design packs are included free with flexible Free/Paid customization.',
      websiteVipActiveDesc:
        'Your Website Buyer VIP Pass is active. Go to Design Store to download all included designs for free.',
      websiteVipPromptPrefix:
        'Website buyers can enter their VIP code to unlock all designs free',
      websiteDemoCodeLabel: 'Demo code:',
      errMasterFillAll: 'Please fill in all three fields.',
      errMasterWrongCurrent: 'The current Master Code is incorrect.',
      errMasterMinLen: 'The new Master Code must be at least 4 characters.',
      errMasterMismatch: 'The new code and confirm code do not match.',
      errMasterSame: 'The new code must be different from the current code.',
    },
  },
  bn: {
    nav: {
      home: 'হোম',
      designs: 'ডিজাইন',
      website: 'ওয়েবসাইট কিনুন',
      courses: 'কোর্সসমূহ',
      calendar: 'ক্যালেন্ডার',
      cart: 'কার্ট',
      owner: 'ওনার প্যানেল',
    },
    common: {
      backToHome: 'হোমে ফিরে যান',
      goHomeReset: 'হোমে যান / রিসেট',
      home: 'হোম',
      whatsapp: 'হোয়াটসঅ্যাপ',
      mob: 'মোবাইল',
      or: 'অথবা',
      free: 'ফ্রি',
      paid: 'পেইড',
      all: 'সব',
      open: 'খুলুন',
      close: 'বন্ধ করুন',
      copy: 'কপি',
      copied: 'কপি হয়েছে',
      share: 'শেয়ার',
      print: 'প্রিন্ট',
      export: 'এক্সপোর্ট',
      unlock: 'আনলক',
      save: 'সেভ',
      edit: 'এডিট',
      delete: 'ডিলিট',
      cancel: 'বাতিল',
      details: 'বিস্তারিত',
      language: 'ভাষা',
      addToCart: 'কার্টে যোগ করুন',
      inCart: 'কার্টে আছে',
      downloadFree: 'ফ্রি ডাউনলোড',
      buyAdd: 'কিনুন / যোগ করুন',
      tryFreeDemo: 'ফ্রি ডেমো দেখুন',
      buyFullAccess: 'ফুল অ্যাক্সেস কিনুন',
      enterAccessCode: 'Access Code দিন',
    },
    accessGate: {
      proStudio: 'প্রো ক্যালেন্ডার স্টুডিও',
      leftSubtitle: 'ইসলামিক, বাংলা ও ইংরেজি প্রিন্ট-রেডি ক্যালেন্ডার জেনারেটর।',
      features: [
        'লোকেশন অনুযায়ী সঠিক ইংরেজি, বাংলা ও আরবি (হিজরি) ক্যালেন্ডার',
        'ইসলামিক ও সরকারি ছুটির সম্পূর্ণ তারিখভিত্তিক ডেটাবেস',
        'রমজানের সেহেরী ও ইফতারের টাইম টেবিল (কপি ও এক্সপোর্টসহ)',
        'কাস্টম ফন্ট সাইজ কন্ট্রোল ও টেমপ্লেট ইমেজ ম্যাচিং ডিজাইন',
        'PDF, PNG, SVG (CorelDRAW), Print ও Excel এক্সপোর্ট সাপোর্ট',
      ],
      privateTitle: '{center} — প্রাইভেট ওয়েবসাইট',
      calendarLockedTitle: 'ক্যালেন্ডার টুলটি লক করা আছে',
      privateDesc: '{center} — এই ওয়েবসাইটটি প্রাইভেট। প্রবেশ করতে আপনার Access Code দিন।',
      calendarLockedDesc:
        'এই ক্যালেন্ডার টুলটি ব্যবহার করতে আপনার Access Code দিন অথবা ক্যালেন্ডার প্যাকেজটি কিনুন।',
      suspendedTitle: 'অ্যাক্সেস সাময়িকভাবে বন্ধ (Suspended)',
      suspendedAlert:
        'আপনার ক্যালেন্ডার অ্যাক্সেসটি সাময়িকভাবে বন্ধ (Suspended) করা হয়েছে। পুনরায় চালু করতে যোগাযোগ করুন: {phone} (WhatsApp)।',
      useAnotherCode: 'অন্য কোড দিন',
      inputLabel: 'Access Code লিখুন',
      unlockBtn: 'ক্যালেন্ডার আনলক করুন',
      buyOnWhatsApp: 'WhatsApp-এ কিনুন ({phone})',
      tryFreeDemo: 'ফ্রি ডেমো দেখুন (Try Free Demo)',
      savedNote: 'একবার সঠিক কোড দিলে এই ব্রাউজারে সেভ থাকবে, বারবার দিতে হবে না।',
      errEmpty: 'অনুগ্রহ করে আপনার Access Code লিখুন।',
      errInvalid: 'ভুল Access Code! অনুগ্রহ করে সঠিক কোড দিন অথবা WhatsApp-এ নতুন কোড সংগ্রহ করুন।',
      errSuspended:
        'আপনার ক্যালেন্ডার অ্যাক্সেসটি সাময়িকভাবে বন্ধ (Suspended) করা হয়েছে। পুনরায় চালু করতে যোগাযোগ করুন: {phone} (WhatsApp)।',
    },
    demo: {
      bannerText: 'ডেমো মোড চালু আছে — ফুল এক্সপোর্ট ও ওয়াটারমার্ক ছাড়া ব্যবহার করতে Access Code নিন',
      modalTitle: 'ফুল ভার্সন প্রয়োজন',
      blockedPrefix: 'ডেমো মোডে বন্ধ:',
      modalMain: 'ফুল ভার্সন কিনতে WhatsApp করুন: 9153308908',
      modalDetail:
        'ডেমো মোডে আপনি মাস/বছর পরিবর্তন, ভাষা বদল, ফন্ট সাইজ, টেমপ্লেট ও ছুটির তালিকা পরীক্ষা করতে পারবেন। ওয়াটারমার্ক ছাড়া Excel, PDF, PNG, SVG, Print ও Copy ব্যবহার করতে ফুল Access Code নিন।',
      buyBtn: 'ফুল ভার্সন কিনতে WhatsApp করুন: {phone}',
      continueDemo: 'ডেমো দেখা চালিয়ে যান',
    },
    ownerLogin: {
      title: 'ওনার প্যানেল লগইন',
      subtitle: '{center} · গোপন মালিকানা প্রবেশদ্বার',
      desc: 'শুধুমাত্র মালিকের প্রবেশাধিকার। Owner Panel খুলতে আপনার মাস্টার কোড দিন।',
      codeLabel: 'মাস্টার ওনার কোড',
      codePlaceholder: 'মাস্টার কোড লিখুন',
      openBtn: 'ওনার প্যানেল খুলুন',
      backBtn: 'ফিরে যান',
      errEmpty: 'অনুগ্রহ করে আপনার Owner মাস্টার কোড লিখুন।',
      errInvalid: 'ভুল মাস্টার কোড! শুধুমাত্র মালিক এই প্যানেলে প্রবেশ করতে পারবেন।',
    },
    ownerPanel: {
      eyebrow: 'ওনার কাস্টমাইজেশন স্টুডিও',
      title: 'ডিজাইন, ওয়েবসাইট ও কোর্স কন্ট্রোল প্যানেল (Free / Paid)',
      subtitle:
        'এখান থেকে আপনি যেকোনো ডিজাইন, ওয়েবসাইট কাস্টমাইজেশন এবং কোর্সকে এক ক্লিকে Free অথবা Paid করতে পারবেন, লাইসেন্স কী তৈরি ও নিয়ন্ত্রণ করতে পারবেন।',
      vipOn: 'VIP ক্রেতা মোড: চালু',
      vipPreview: 'VIP ক্রেতা মোড দেখুন',
      backupJson: 'ব্যাকআপ JSON',
      restore: 'রিস্টোর',
      logout: 'লক / ওনার লগআউট',
      tabLicense: 'ক্যালেন্ডার অ্যাক্সেস / লাইসেন্স কী',
      tabDesigns: 'ডিজাইনসমূহ',
      tabWebsite: 'ওয়েবসাইট প্যাকেজ ও VIP নিয়ম',
      tabCourses: 'কোর্সসমূহ',
      tabProfile: 'সেন্টারের নাম ও ফোন',
      demoCardTitle: 'ডেমো মোড চালু করুন (ফ্রি প্রিভিউ)',
      demoCardDesc: 'ভিজিটররা ওয়াটারমার্কসহ ক্যালেন্ডার দেখতে পারবে; Export/Print/Copy লক থাকবে।',
      copyDemoLink: 'ডেমো লিংক কপি করুন',
      shareDemoWhatsApp: 'WhatsApp-এ ডেমো শেয়ার',
      masterCodeTitle: 'ওনার মাস্টার কোড (আপনার নিজের কোড)',
      thisBrowserUnlocked: 'এই ব্রাউজার: আনলকড',
      thisBrowserLocked: 'এই ব্রাউজার: লকড',
      unlockForMe: 'আমার জন্য আনলক',
      testLockScreen: 'লক স্ক্রিন টেস্ট',
      securityTitle: 'সিকিউরিটি ও মাস্টার কোড পরিবর্তন',
      securityDesc:
        'পাসওয়ার্ড পরিবর্তন করলে পুরনো কোডটি আর কাজ করবে না; শুধু নতুন কোড দিয়েই গোপন Owner Panel ও Access Gate-এ ঢোকা যাবে।',
      showCodes: 'কোড দেখান',
      hideCodes: 'কোড লুকান',
      currentMasterLabel: 'বর্তমান মাস্টার কোড',
      newMasterLabel: 'নতুন মাস্টার কোড',
      confirmMasterLabel: 'নতুন কোডটি আবার লিখুন',
      updateMasterBtn: 'মাস্টার কোড আপডেট করুন',
      resetDefaultCode: 'ডিফল্ট কোডে রিসেট',
      addNewDesign: 'স্টোরে নতুন ডিজাইন যোগ করুন',
      websitePkgTitle: 'মূল ওয়েবসাইট প্যাকেজের মূল্য ও VIP নিয়ম',
      websiteAddonsTitle: 'ওয়েবসাইট কাস্টমাইজেশন অপশন (Free / Paid)',
      addNewCourse: 'নতুন কম্পিউটার কোর্স যোগ করুন',
      centerNameLabel: 'সেন্টার / ওয়েবসাইটের নাম',
      directorNameLabel: 'পরিচালক / মালিকের নাম',
      secretOwnerLink: 'গোপন Owner লিংক:',
      publicAccessTitle: 'পাবলিক অ্যাক্সেস (Free / Locked)',
      publicAccessDesc: 'প্রাইভেট লক অথবা সবার জন্য ফ্রি অ্যাক্সেস চালু/বন্ধ করুন।',
      copyPublicShareLink: 'পাবলিক শেয়ার লিংক কপি',
      generateKeyTitle: 'নতুন ক্রেতার লাইসেন্স কী তৈরি করুন',
      disableAllUsers: 'সবার অ্যাক্সেস বন্ধ করুন',
      enableAllUsers: 'সবার অ্যাক্সেস চালু করুন',
    },
    calendar: {
      subMonthly: 'মাসিক',
      subAnnual: '১২ মাস',
      subRamadan: 'রমজান',
      subConverter: 'কনভার্টার',
      subEvents: 'ছুটি ও ইভেন্ট',
      modeAll: '৩টি একসাথে',
      modeEnglish: 'English',
      modeBengali: 'বাংলা',
      modeArabic: 'العربية',
      lockChangeCode: 'লক / কোড বদলান',
      exportBtn: 'এক্সপোর্ট Excel / PDF / SVG',
      locationLabel: 'লোকেশন অনুযায়ী বাংলা ও আরবি তারিখ:',
      detecting: 'খোঁজা হচ্ছে...',
      myLocation: 'আমার লোকেশন দিন',
      customOffsetActive: '(কাস্টম অফসেট চালু)',
      today: 'আজ',
      settings: 'সেটিংস',
      bengaliSystem: 'বাংলা ক্যালেন্ডার পদ্ধতি',
      bengaliOffset: 'বাংলা তারিখ অফসেট',
      hijriSystem: 'হিজরি গণনা পদ্ধতি',
      hijriOffset: 'হিজরি চাঁদ অফসেট',
      weekendStart: 'সাপ্তাহিক ছুটি ও সপ্তাহ শুরু',
      designControls: 'ক্যালেন্ডার ডিজাইন ও লেআউট কন্ট্রোল',
      pageLayout: 'পৃষ্ঠার মাপ',
      portrait: 'পোর্ট্রেট',
      landscape: 'ল্যান্ডস্কেপ',
      dayNamePos: 'বারের নাম',
      top: 'উপরে',
      side: 'পাশে',
      langDir: 'ভাষার দিক',
      auto: 'স্বয়ংক্রিয়',
      manual: 'নিজস্ব',
      sideAlign: 'ডান / বাঁ পাশ',
      left: 'বাঁ পাশে',
      right: 'ডান পাশে',
      dateKey: 'তারিখ নির্দেশিকা:',
      islamicHoliday: 'ইসলামিক ছুটি (সবুজ)',
      nonIslamicHoliday: 'অন্যান্য ছুটি (লাল)',
      otherHolidayWeekend: 'অন্যান্য ছুটি / সাপ্তাহিক (লাল)',
      addEvent: 'ইভেন্ট যোগ',
      addHoliday: '+ ছুটি যোগ',
      gregorian: 'ইংরেজি',
      bengali: 'বাংলা',
      hijri: 'হিজরি',
      scheduledEvents: 'নির্ধারিত ইভেন্ট',
      noEventsDate: 'এই তারিখে কোনো ছুটি বা ইভেন্ট নেই।',
      holidaysTitle: 'ছুটির তালিকা',
      holidaysSubtitle: 'মাসিক ছুটির তালিকা (তারিখ, বার ও ক্যাটাগরি)',
      noHolidaysMonth: 'এই মাসে কোনো নির্ধারিত ছুটি নেই।',
      colDateDay: 'তারিখ ও বার',
      colHolidayName: 'ছুটির নাম ও ক্যাটাগরি',
      colEdit: 'এডিট',
      publicHoliday: 'সরকারি ছুটি',
      observancesIndex: 'বার্ষিক ছুটি ও দিবস তালিকা',
      searchHolidays: 'ছুটি খুঁজুন...',
      catAll: 'সব',
      catIslamic: 'ইসলামিক',
      catBengali: 'বাংলা',
      catNational: 'জাতীয়',
      catPersonal: 'নিজস্ব',
      noMatchingObservances: 'কোনো মিল পাওয়া যায়নি।',
      colCalendarDate: 'তারিখ',
      colIsoDate: 'ISO তারিখ',
      colEvent: 'ছুটি / দিবস',
      colType: 'ধরন',
      copyBn: 'বাংলা তারিখ কপি করুন',
      copyEn: 'English Date কপি করুন',
      copyAr: 'আরবি তারিখ কপি করুন',
      copiedBn: 'বাংলা কপি হয়েছে',
      copiedEn: 'English কপি হয়েছে',
      copiedAr: 'আরবি কপি হয়েছে',
      ramadanBannerTag: 'রমজানের সাহরি ও ইফতারের সময়সূচী',
      ramadanPlaceLabel: 'স্থান:',
      ramadanSelectCity: 'জেলা / শহর নির্বাচন করুন:',
      ramadanMyGps: 'আমার GPS লোকেশন',
      ramadanAdjustBtn: 'মিনিট ও চাঁদ সমন্বয়',
      ramadanRoza: 'রোজা',
      ramadanGregDate: 'ইংরেজি তারিখ',
      ramadanBnDate: 'বাংলা তারিখ',
      ramadanDay: 'বার',
      ramadanSehri: 'সাহরি শেষ',
      ramadanSunrise: 'সূর্যোদয়',
      ramadanIftar: 'ইফতার',
      ramadanDuration: 'রোজার সময়',
      converterTitle: 'ত্রি-ক্যালেন্ডার তারিখ কনভার্টার',
      converterReset: 'আজকের তারিখে রিসেট',
      converterFromGreg: 'ইংরেজি থেকে',
      converterFromBn: 'বাংলা থেকে',
      converterFromHijri: 'হিজরি থেকে',
      converterOpenMonthly: 'মাসিক ক্যালেন্ডারে দেখুন',
      converterObservances: 'এই তারিখের ছুটি ও দিবস',
      converterNoEvents: 'এই তারিখে কোনো ছুটি বা ইভেন্ট নেই।',
      converterSeason: 'ঋতু',
    },
    store: {
      heroTitle: 'প্রিন্ট-রেডি ডিজাইন, ক্যালেন্ডার ওয়েবসাইট ও কম্পিউটার প্রশিক্ষণ',
      exploreDesigns: 'ডিজাইন স্টোর দেখুন',
      buyThisWebsite: 'এই ওয়েবসাইট কিনুন',
      openCalendarTool: 'ক্যালেন্ডার টুল খুলুন',
      statDesigns: 'রেডিমেড ডিজাইন প্যাক',
      statCourses: 'প্রফেশনাল কম্পিউটার কোর্স',
      statFreeDesigns: 'ওয়েবসাইট ক্রেতাদের জন্য ডিজাইন',
      featuredEyebrow: 'ডিজাইন স্টোর',
      featuredTitle: 'প্রিন্ট-রেডি ক্যালেন্ডার, পোস্টার ও কার্ড ডিজাইন',
      viewAllDesigns: 'সব {count}টি ডিজাইন দেখুন',
      vipBannerEyebrow: 'সম্পূর্ণ ওয়েবসাইটটি আপনার করুন',
      vipBannerNote:
        'আপনার নিজের নাম, কম্পিউটার সেন্টারের নাম, মোবাইল ও হোয়াটসঅ্যাপ নম্বর দিয়ে কাস্টমাইজ করে দেওয়া হবে — Free ও Paid সব অপশন আপনি নিজেই কন্ট্রোল করতে পারবেন।',
      completeSetup: 'সম্পূর্ণ সেটআপ',
      allDesignsFreeBadge: 'সব ডিজাইন একদম ফ্রি',
      customizeOrderBtn: 'কাস্টমাইজ ও অর্ডার করুন',
      coursesEyebrow: 'কোর্স ও ভর্তি',
      coursesTitle: 'হাতে-কলমে প্র্যাকটিক্যাল কম্পিউটার ও ডিজাইন শিক্ষা',
      viewFullCoursesBtn: 'কোর্সের বিস্তারিত ও সিলেবাস দেখুন',
      designsTitle: 'সকল প্রিন্ট-রেডি ডিজাইন কালেকশন',
      designsSubtitle: 'পছন্দের ডিজাইন সরাসরি কিনুন — অথবা আমাদের ওয়েবসাইট নিলে সব ডিজাইন একদম ফ্রি পাবেন।',
      searchDesigns: 'CDR, ক্যালেন্ডার, পোস্টার খুঁজুন...',
      noDesignsMatch: 'কোনো ডিজাইন পাওয়া যায়নি।',
      vipActiveTitle: 'Website Buyer VIP Pass চালু আছে',
      vipActiveDesc: 'অন্তর্ভুক্ত সব ডিজাইন এখন ফ্রি ডাউনলোড করতে পারবেন',
      vipPromoBtn: 'ওয়েবসাইট কিনলে সব ডিজাইন ফ্রি — বিস্তারিত দেখুন',
      editableFormats: 'এডিটেবল ফরম্যাট',
      printSpecs: 'প্রিন্ট স্পেসিফিকেশন',
      websitePkgHeroEyebrow: 'ওয়েবসাইট প্যাকেজ + VIP ডিজাইন অ্যাক্সেস',
      websitePriceLabel: 'ওয়েবসাইটের মূল্য',
      websiteVipTitle: 'Website Buyer VIP Pass',
      websiteCustomizeTitle: 'কাস্টমাইজেশন অপশন (Free ও Paid সেটআপ)',
      websiteOrderTitle: 'আপনার নামে ওয়েবসাইট অর্ডার করুন',
      websiteOrderBtn: 'WhatsApp-এ ওয়েবসাইট অর্ডার করুন ({phone})',
      yourName: 'আপনার নাম *',
      yourCenter: 'সেন্টার / প্রেস / দোকানের নাম',
      mobileWhatsApp: 'মোবাইল / হোয়াটসঅ্যাপ নম্বর *',
      customNotes: 'বিশেষ চাহিদা (ঐচ্ছিক)',
      websiteBase: 'ওয়েবসাইট বেস প্যাকেজ',
      selectedCustomizations: 'নির্বাচিত কাস্টমাইজেশন',
      totalEstimate: 'মোট আনুমানিক মূল্য',
      coursesHeroTitle: 'কম্পিউটার ও গ্রাফিক ডিজাইন কোর্সের সম্পূর্ণ সিলেবাস',
      coursesHeroDesc:
        'এখানে প্রতিটি শিক্ষার্থীকে আলাদা কম্পিউটারে হাতে-কলমে প্র্যাকটিক্যাল ক্লাস করানো হয় — বাংলা, আরবি ও ইংরেজি টাইপিং থেকে শুরু করে গ্রাফিক ডিজাইন ও অফিস ম্যানেজমেন্ট পর্যন্ত।',
      enrollBtn: 'ভর্তি / বিস্তারিত',
      whatYouWillLearn: 'কী কী পড়ানো ও শেখানো হবে',
      softwareTools: 'সফটওয়্যার ও টুলস',
      careerOutcomes: 'ক্যারিয়ার ও দক্ষতা',
      cartTitle: 'ডিজাইন কার্ট',
      cartEmpty: 'আপনার ডিজাইন কার্ট খালি',
      cartEmptySub: 'ডিজাইন স্টোর থেকে পছন্দের ফাইল বেছে নিন।',
      totalPayable: 'মোট প্রদেয়',
      orderViaWhatsApp: 'WhatsApp-এ অর্ডার করুন ({phone})',
    },
    ownerExtra: {
      activeKeysLabel: 'সক্রিয় কোড: {active} / {total}',
      freeModeOn: 'ফ্রি মোড: চালু',
      lockedModeOn: 'লক মোড: চালু',
      demoModeOn: 'ডেমো মোড: চালু',
      demoModeOff: 'ডেমো মোড: বন্ধ',
      demoLocksNote: 'Export / Print / Copy লক থাকে',
      buyerNamePlaceholder: 'ক্রেতার নাম (Buyer Name) *',
      buyerPhonePlaceholder: 'WhatsApp / ফোন (যেমন: 9876543210)',
      notePlaceholder: 'নোট (যেমন: 1 Year / Paid ₹299)',
      generateCodeBtn: 'নতুন Access Code তৈরি করুন',
      generatedKeysTitle: 'তৈরিকৃত License Keys ({count})',
      generatedKeysDesc: 'এখান থেকে এক ক্লিকে কপি করুন, WhatsApp-এ পাঠান, অথবা চালু/বন্ধ/ডিলিট করুন।',
      searchPlaceholder: 'নাম, ফোন বা কোড খুঁজুন...',
      emptyNoKeys: 'এখনো কোনো ক্রেতার Access Code তৈরি করা হয়নি।',
      emptyNoMatch: 'এই সার্চে কোনো কোড পাওয়া যায়নি।',
      emptyHint: 'উপরের ফর্মে ক্রেতার নাম ও ফোন নম্বর দিয়ে নতুন কোড Generate করুন।',
      colCode: 'Access Code',
      colBuyerPhone: 'ক্রেতা / ফোন',
      colStatus: 'স্ট্যাটাস',
      colActions: 'অ্যাকশন',
      statusOn: 'ON · চালু',
      statusOff: 'OFF · বন্ধ',
      toggleOffTitle: 'ক্লিক করে বন্ধ (OFF) করুন',
      toggleOnTitle: 'ক্লিক করে চালু (ON) করুন',
      noPhoneAdded: 'ফোন নম্বর দেওয়া হয়নি',
      shareLinkBtn: 'লিংক শেয়ার',
      sendWhatsAppBtn: 'WhatsApp-এ পাঠান',
      statusCustomMaster: 'স্ট্যাটাস: কাস্টম মাস্টার কোড চালু আছে (ডিফল্ট কোড নিষ্ক্রিয়)।',
      statusDefaultMaster: 'স্ট্যাটাস: প্রাথমিক ডিফল্ট মাস্টার কোড চালু আছে।',
      confirmResetMasterPrompt: 'ডিফল্ট কোডে ({code}) রিসেট করবেন?',
      confirmResetMasterYes: 'হ্যাঁ, রিসেট করুন',
      staticNotePrefix: 'নোট:',
      staticNoteBody:
        'এই License Key সিস্টেমটি আপনার স্ট্যাটিক ওয়েবসাইটে কোনো সার্ভার বা ডেটাবেস ছাড়াই ব্রাউজারের localStorage-এ কাজ করে। তাই নিয়মিত Backup JSON বাটনে ক্লিক করে আপনার তৈরিকৃত কোডের ব্যাকআপ রেখে দিন।',
      toastCopiedCode: 'কোড কপি হয়েছে: {code}',
      toastCopiedShareLink: 'লক করা ক্যালেন্ডারের Share লিংক ও মেসেজ কপি হয়েছে!',
      toastCopiedDemoLink: 'ফ্রি ডেমো লিংক ও মেসেজ কপি হয়েছে!',
      toastCopiedBuyerLink: '{name}-এর জন্য লিংক ও কোড কপি হয়েছে!',
      toastCopiedMaster: 'Master Code কপি হয়েছে: {code}',
      toastCopyFailed: 'কপি করা যায়নি, অনুগ্রহ করে ম্যানুয়ালি কপি করুন।',
      toastEnterBuyerName: 'অনুগ্রহ করে ক্রেতার নাম লিখুন।',
      toastGeneratedCode: 'নতুন Access Code তৈরি হয়েছে: {code}',
      toastKeyOff: '{name} ({code})-এর ক্যালেন্ডার অ্যাক্সেস বন্ধ (OFF) করা হয়েছে।',
      toastKeyOn: '{name} ({code})-এর ক্যালেন্ডার অ্যাক্সেস চালু (ON) করা হয়েছে।',
      toastAllOn: 'সকল ক্রেতার ({count} জন) ক্যালেন্ডার অ্যাক্সেস চালু (ON) করা হয়েছে।',
      toastAllOff:
        'সকল ক্রেতার ({count} জন) ক্যালেন্ডার অ্যাক্সেস বন্ধ (OFF) করা হয়েছে। আপনার মাস্টার কোড চালু থাকবে।',
      toastMasterError: 'মাস্টার কোড পরিবর্তন করা যায়নি।',
      toastMasterUpdated: 'মালিকের মাস্টার কোড সফলভাবে পরিবর্তন হয়েছে।',
      toastMasterReset: 'মাস্টার কোড ডিফল্ট কোডে ({code}) রিসেট হয়েছে।',
      toastDeletedCode: '{code} ডিলিট করা হয়েছে।',
      toastFreeOn: 'ক্যালেন্ডার সবার জন্য ফ্রি (Unlocked) করা হয়েছে।',
      toastLockOn: 'ক্যালেন্ডার লক (Access Code Required) চালু করা হয়েছে।',
      toastDemoOn: 'ডেমো মোড (Try Free Demo) চালু করা হয়েছে।',
      toastDemoOff: 'ডেমো মোড বন্ধ করা হয়েছে।',
      toastDeviceUnlocked: 'এই ব্রাউজারে আপনার ক্যালেন্ডার Unlock করা হয়েছে।',
      toastDeviceLockedPreview: 'লক স্ক্রিন প্রিভিউ করতে এই ব্রাউজারের কোড রিসেট করা হয়েছে।',
      designTitleEnPh: 'ডিজাইনের নাম (ইংরেজি) *',
      designTitleBnPh: 'ডিজাইনের নাম (বাংলা)',
      designDescPh: 'এই ডিজাইন প্যাকের সংক্ষিপ্ত বিবরণ...',
      designUrlPh: 'Google Drive / ফাইল লিংক (ঐচ্ছিক)',
      addDesignBtn: 'ডিজাইন যোগ করুন',
      addonTitleEnPh: 'নতুন কাস্টমাইজেশন (ইংরেজি) *',
      addonTitleBnPh: 'বাংলা নাম',
      addOptionBtn: 'অপশন যোগ করুন',
      courseTitleEnPh: 'কোর্সের নাম (ইংরেজি) *',
      courseTitleBnPh: 'কোর্সের নাম (বাংলা)',
      courseDurationPh: 'সময়কাল (যেমন: ৬ মাস)',
      courseToolsPh: 'সফটওয়্যার টুলস (কমা দিয়ে)',
      courseTopicsPh: 'যেসব বিষয় শেখানো হবে (কমা দিয়ে)',
      addCourseBtn: 'কোর্স যোগ করুন',
      colDesign: 'ডিজাইন',
      colFreePaid: 'ফ্রি / পেইড',
      colPrice: 'মূল্য (₹)',
      colVipFree: 'ওয়েবসাইট ক্রেতাদের জন্য ফ্রি?',
      colAction: 'অ্যাকশন',
      freeInVip: 'VIP পাসে ফ্রি',
      paidSeparately: 'আলাদা পেইড',
      websiteStatusLabel: 'ওয়েবসাইট স্ট্যাটাস',
      websitePriceLabel: 'ওয়েবসাইট মূল্য (₹)',
      vipCodeLabel: 'ওয়েবসাইট ক্রেতাদের VIP আনলক কোড',
      allDesignsFreeLabel: 'ওয়েবসাইট ক্রেতাদের জন্য সব ডিজাইন ফ্রি',
      directorSubtitleLabel: 'ডিরেক্টর পদবি',
      mobileWhatsAppLabel: 'মোবাইল ও WhatsApp নম্বর',
      centerTaglineLabel: 'সেন্টারের ট্যাগলাইন (বাংলা)',
      autoSaveNote: 'সব পরিবর্তন ব্রাউজারে স্বয়ংক্রিয়ভাবে সেভ হয়।',
      resetCatalogBtn: 'ডিফল্ট ক্যাটালগে রিসেট করুন',
      toastResetCatalog: 'ওয়েবসাইটের ডেটা ডিফল্ট অবস্থায় রিসেট করা হয়েছে।',
      colFileCdr: 'সোর্স ফাইল / CDR',
      changeImageBtn: 'ছবি পরিবর্তন',
      changeFileBtn: 'ফাইল / CDR লিংক পরিবর্তন',
      uploadImageBtn: 'ছবি আপলোড',
      uploadSourceFileBtn: 'CDR / ফাইল আপলোড',
      imageModalTitle: 'ডিজাইনের প্রিভিউ ছবি পরিবর্তন করুন',
      fileModalTitle: 'CDR / সোর্স ফাইল বা Drive লিংক আপডেট করুন',
      imageUrlPlaceholder: 'https://example.com/design-preview.jpg',
      driveLinkPlaceholder: 'https://drive.google.com/... (Google Drive বা সরাসরি ডাউনলোড লিংক)',
      driveLinkNote: 'পরামর্শ: বড় ফাইল (২ MB-এর বেশি) হলে Google Drive-এ আপলোড করে নিচে শেয়ার লিংক বসান।',
      choosePresetLabel: 'অথবা স্টুডিও প্রিসেট বেছে নিন',
      orPasteImageUrl: 'অথবা ছবির লিংক বসান',
      currentFileLabel: 'সংযুক্ত ফাইল',
      noFileAttached: 'কোনো ফাইল নেই',
      driveLinkAttached: 'Drive / লিংক যুক্ত আছে',
      removeFileBtn: 'ফাইল সরান',
      saveChangesBtn: 'সেভ করুন',
      cancelBtn: 'বাতিল',
      cdrAvailableBadge: 'CDR ফরম্যাট উপলব্ধ',
      ownerOnlyNote: 'শুধুমাত্র লগইন করা মালিক (Owner) ডিজাইনের ছবি, দাম ও CDR ফাইল পরিবর্তন করতে পারবেন।',
      toastImageUpdated: 'ডিজাইনের প্রিভিউ ছবি আপডেট হয়েছে।',
      toastFileUpdated: 'ডিজাইনের সোর্স ফাইল / CDR লিংক আপডেট হয়েছে।',
      toastFileRemoved: 'সংযুক্ত ফাইল ও লিংক সরানো হয়েছে।',
      toastImageInvalid: 'অনুগ্রহ করে সঠিক JPG, PNG বা WEBP ছবি সিলেক্ট করুন।',
      toastFileTooLarge: 'ফাইলটি ২ MB-এর বড়। অনুগ্রহ করে এটি Google Drive-এ আপলোড করে লিংক বসান।',
      toastFileInvalidType: 'অনুমোদিত ফরম্যাট: .cdr, .psd, .pdf, .zip, .ai, .eps',
      toastStorageFull: 'ব্রাউজারের স্টোরেজ পূর্ণ! অনুগ্রহ করে Google Drive লিংক বা ছোট ছবি ব্যবহার করুন।',
      toastUrlInvalid: 'অনুগ্রহ করে https:// বা http:// দিয়ে শুরু হওয়া সঠিক লিংক দিন।',
      toastOwnerOnlyBlocked: 'ডিজাইন পরিবর্তন করতে মালিকের (Owner) লগইন প্রয়োজন।',
      toastDesignRemoved: 'ডিজাইনটি স্টোর থেকে মুছে ফেলা হয়েছে।',
      toastDesignAdded: '"{title}" ডিজাইন স্টোরে যোগ হয়েছে।',
      formatsPlaceholder: 'ফরম্যাট (CDR, PSD, PDF)',
      dimsPlaceholder: 'সাইজ / স্পেক',
      pricePlaceholder: 'দাম (₹)',
      brandingCardTitle: 'ওয়েবসাইটের নাম ও ব্র্যান্ডিং',
      brandingCardDesc: 'এখানে নাম পরিবর্তন করলে হেডার, ব্রাউজার ট্যাব টাইটেল, লক স্ক্রিন, ডেমো ওয়াটারমার্ক, ফুটার কপিরাইট, WhatsApp/শেয়ার মেসেজ এবং ক্যালেন্ডার এক্সপোর্ট—সব জায়গায় একসাথে আপডেট হবে।',
      websiteNameLabel: 'ওয়েবসাইটের নাম / ব্র্যান্ড নেম',
      websiteTitleLabel: 'ওয়েবসাইটের নাম / ব্রাউজার টাইটেল',
      websiteTitleHint: 'ব্রাউজার টাইটেল খালি রাখলে স্বয়ংক্রিয়ভাবে ওয়েবসাইটের নামই দেখানো হবে। এটি ব্রাউজারে সেভ থাকে।',
      saveBrandBtn: 'ওয়েবসাইটের নাম সেভ করুন',
      toastBrandSaved: 'পুরো ওয়েবসাইটে নতুন নাম সফলভাবে আপডেট হয়েছে!',
      toastBrandEmpty: 'ওয়েবসাইটের নাম খালি রাখা যাবে না।',
      brandingOwnerOnlyNote: 'শুধুমাত্র লগইন করা মালিক (Owner) ওয়েবসাইটের নাম ও ব্র্যান্ডিং পরিবর্তন করতে পারবেন।',
    },
    banners: {
      tabBanners: 'সব ব্যানার ও অ্যাড স্লাইডার',
      sliderTitle: 'Home অটো-স্লাইডিং অ্যাড ব্যানার',
      sliderSubtitle: 'হোম পেজের উপরের দিকে স্বয়ংক্রিয়ভাবে স্লাইড হওয়া বিজ্ঞাপন ব্যানার। ভিজিটররা শুধু দেখতে ও ক্লিক করতে পারবে।',
      sliderStatusLabel: 'অ্যাড স্লাইডার',
      intervalLabel: 'স্লাইড স্পিড',
      prevSlide: 'আগের স্লাইড',
      nextSlide: 'পরের স্লাইড',
      goToSlide: 'স্লাইড {num}-এ যান',
      addNewSlideTitle: 'নতুন বিজ্ঞাপন স্লাইড যোগ করুন',
      addSlideBtn: 'অ্যাড স্লাইড যোগ করুন',
      slideTitleLabel: 'বিজ্ঞাপনের শিরোনাম',
      slideSubtitleLabel: 'সাব-টাইটেল / অফারের বিবরণ',
      slideBtnTextLabel: 'বাটনের লেখা (যেমন: View Offer)',
      slideLinkTypeLabel: 'বাটন লিংকের ধরন',
      slideExternalUrlLabel: 'কাস্টম লিংক (https://...)',
      slideImageLabel: 'ব্যানারের ছবি (JPG/PNG/WEBP)',
      overlayOpacityLabel: 'ওভারলে অপাসিটি',
      uploadImageBtn: 'ছবি আপলোড',
      imageUrlPlaceholder: 'https://example.com/banner.jpg',
      presetLabel: 'স্টুডিও প্রিসেট',
      editSlideBtn: 'এডিট',
      saveSlideBtn: 'স্লাইড সেভ করুন',
      deleteSlideBtn: 'ডিলিট',
      moveUpBtn: 'উপরে নিন',
      moveDownBtn: 'নিচে নিন',
      noSlidesHint: 'কোনো অ্যাড স্লাইড নেই। উপরে নতুন স্লাইড যোগ করুন অথবা ডিফল্ট রিসেট করুন।',
      resetSlidesBtn: 'ডিফল্ট স্লাইড রিসেট করুন',
      linkNone: 'কোনো লিংক নেই',
      linkDesigns: 'Designs স্টোর',
      linkWebsite: 'Buy Website',
      linkCourses: 'Courses',
      linkCalendar: 'Calendar টুল',
      linkWhatsapp: 'WhatsApp সরাসরি',
      linkExternal: 'কাস্টম বাইরের লিংক',
      pageBannersTitle: 'ওয়েবসাইটের যাবতীয় ব্যানার (মালিক-নিয়ন্ত্রিত)',
      pageBannersSubtitle: 'প্রতিটি পেজের ব্যানার ছবি, শিরোনাম, সাব-টাইটেল, বাটন লেখা, ওভারলে অপাসিটি ও ON/OFF আলাদাভাবে পরিবর্তন করুন।',
      bannerHomeHero: 'Home পেজের প্রধান Hero ব্যানার',
      bannerDesigns: 'Designs স্টোর ব্যানার',
      bannerWebsite: 'Buy Website ব্যানার',
      bannerCourses: 'Courses ব্যানার',
      bannerCalendar: 'Calendar টপ ব্যানার',
      bannerAccessGate: 'লক স্ক্রিন (Access Gate) ব্যানার',
      headingLabel: 'ব্যানার শিরোনাম',
      subtitleLabel: 'ব্যানার সাব-টাইটেল',
      buttonTextLabel: 'বাটনের লেখা',
      defaultFallbackHint: 'লেখাগুলো খালি রাখলে ৪ ভাষার ডিফল্ট লেখা স্বয়ংক্রিয়ভাবে দেখাবে।',
      saveBannerBtn: 'ব্যানার সেভ করুন',
      resetBannerBtn: 'Reset to Default Banner',
      visibleBadge: 'ON (দৃশ্যমান)',
      hiddenBadge: 'OFF (লুকানো)',
      ownerOnlyBannerNote: 'শুধুমাত্র লগইন করা মালিক (Owner) ব্যানার আপলোড, এডিট, ON/OFF বা ডিলিট করতে পারবেন।',
      toastSlideAdded: 'নতুন অ্যাড স্লাইড সফলভাবে যোগ হয়েছে।',
      toastSlideUpdated: 'অ্যাড স্লাইড লাইভ আপডেট হয়েছে।',
      toastSlideDeleted: 'অ্যাড স্লাইড ডিলিট করা হয়েছে।',
      toastSlidesReset: 'ডিফল্ট অ্যাড স্লাইডগুলো ফিরিয়ে আনা হয়েছে।',
      toastBannerSaved: 'ব্যানার সফলভাবে লাইভ আপডেট হয়েছে।',
      toastBannerReset: 'ব্যানার ডিফল্ট অবস্থায় রিসেট হয়েছে।',
      toastImageError: 'অনুগ্রহ করে সঠিক JPG, PNG বা WEBP ছবি আপলোড করুন।',
      toastExternalUrlInvalid: 'অনুগ্রহ করে https:// বা http:// দিয়ে শুরু হওয়া সঠিক লিংক দিন।',
      toastTitleRequired: 'অনুগ্রহ করে বিজ্ঞাপনের শিরোনাম লিখুন।',
    },
    paidDesignGate: {
      modalTitle: 'পেইড ডিজাইন ও CDR ফাইল লক করা আছে',
      modalDesc: 'ক্যালেন্ডার ও সব পেইড ডিজাইন/CDR ফাইল আনলক করতে একটি Active Access Code দিন অথবা সরাসরি WhatsApp-এ কিনুন।',
      codeInputLabel: 'আপনার কি Access Code আছে?',
      unlockBtn: 'আনলক করুন',
      buyOnWhatsAppBtn: 'Buy Now on WhatsApp',
      addToCartBtn: 'কার্টে যোগ করুন',
      downloadUnlockedBtn: 'ডাউনলোড / CDR',
      cdrLockedBtn: 'ডাউনলোড / CDR',
      unlockedBadge: 'আনলকড (Access Code)',
    },
    userAuth: {
      loginSignupBtn: 'Login / Sign Up',
      myAccountBtn: 'My Account',
      logoutBtn: 'Logout',
      modalLoginTitle: 'অ্যাকাউন্ট লগইন',
      modalSignupTitle: 'নতুন অ্যাকাউন্ট তৈরি করুন',
      tabLogin: 'Login',
      tabSignup: 'Sign Up',
      fullNameLabel: 'পুরো নাম (Full Name)',
      fullNamePlaceholder: 'আপনার পুরো নাম লিখুন',
      contactLabel: 'মোবাইল নম্বর বা ইমেইল (Phone / Email)',
      contactPlaceholder: 'যেমন: 9876543210 বা name@email.com',
      passwordLabel: 'পাসওয়ার্ড (Password)',
      passwordPlaceholder: 'কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড',
      loginSubmitBtn: 'লগইন করুন',
      signupSubmitBtn: 'অ্যাকাউন্ট খুলুন',
      switchToSignup: 'নতুন ইউজার? এখানে Sign Up করুন',
      switchToLogin: 'আগে থেকেই অ্যাকাউন্ট আছে? Login করুন',
      pendingApprovalNotice: 'অ্যাকাউন্ট খোলার পরেও Calendar বা Paid Designs (CDR) অটোমেটিক খুলবে না—মালিক অ্যাপ্রুভ (ON) করলে অথবা Active Access Code দিলে আনলক হবে।',
      errNameRequired: 'অনুগ্রহ করে আপনার পুরো নাম লিখুন (কমপক্ষে ২ অক্ষর)।',
      errInvalidContact: 'সঠিক মোবাইল নম্বর বা ইমেইল অ্যাড্রেস দিন।',
      errPasswordShort: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।',
      errDuplicateContact: 'এই ফোন বা ইমেইল দিয়ে আগেই অ্যাকাউন্ট খোলা আছে। লগইন করুন।',
      errUserNotFound: 'এই ফোন বা ইমেইল দিয়ে কোনো অ্যাকাউন্ট পাওয়া যায়নি।',
      errWrongPassword: 'পাসওয়ার্ডটি সঠিক নয়। আবার চেষ্টা করুন।',
      errStorageFailed: 'এই ব্রাউজারে অ্যাকাউন্ট তথ্য সেভ করা যায়নি।',
      errCryptoUnavailable: 'এই ব্রাউজারে নিরাপদ পাসওয়ার্ড প্রসেসিং চালু নেই।',
      accountTitle: 'My Account (আমার অ্যাকাউন্ট)',
      memberSince: 'অ্যাকাউন্ট খোলার তারিখ',
      accessStatusTitle: 'আপনার অ্যাক্সেস স্ট্যাটাস',
      calendarAccessLabel: 'Calendar Access',
      paidDesignsAccessLabel: 'Paid Designs & CDR Access',
      statusApproved: 'চালু (ON)',
      statusLocked: 'বন্ধ (OFF)',
      accessCodeLabel: 'Enter Access Code',
      applyCodeBtn: 'কোড চালু করুন',
      requestWhatsAppBtn: 'Request Access on WhatsApp ({phone})',
      activeCodeBadge: 'চালু কোড: {code}',
      codeAppliedToast: 'Access Code চালু হয়েছে! Calendar ও Paid Designs আনলক হয়েছে।',
      loginPromptLink: 'অ্যাকাউন্ট আছে? Login / Sign Up করুন',
      ownerTabUsers: 'Registered Users',
      ownerUsersTitle: 'রেজিস্টার্ড ইউজারদের তালিকা ও অ্যাপ্রুভাল',
      ownerUsersDesc: 'প্রতিটি ইউজারের জন্য আলাদাভাবে Calendar Access ও Paid Designs (CDR) Access চালু (ON) বা বন্ধ (OFF) করুন।',
      ownerUsersSearchPh: 'নাম, ফোন বা ইমেইল দিয়ে খুঁজুন...',
      ownerUsersEmpty: 'এখনো কোনো ইউজার রেজিস্টার করেনি।',
      ownerUsersEmptyMatch: 'খোঁজার সাথে কোনো ইউজার মেলেনি।',
      ownerColUser: 'ইউজার ও যোগাযোগ',
      ownerColJoined: 'যোগদানের তারিখ',
      ownerColCalendar: 'Calendar Access',
      ownerColDesigns: 'Paid Designs Access',
      ownerColAction: 'অ্যাকশন',
      ownerDeleteUserBtn: 'Delete User',
      ownerDeleteConfirm: '"{name}"-এর অ্যাকাউন্টটি কি ডিলিট করতে চান?',
      ownerCalendarToggleToast: '{name}-এর Calendar Access: {status}',
      ownerDesignsToggleToast: '{name}-এর Paid Designs Access: {status}',
      ownerUserDeletedToast: '"{name}" ইউজারটি ডিলিট করা হয়েছে।',
      ownerUsersLocalNote: 'নোট: ইউজার অ্যাকাউন্ট ও অ্যাপ্রুভাল এই ব্রাউজারে (localStorage) সংরক্ষিত থাকে। পাসওয়ার্ড নিরাপদ হ্যাশ আকারে রাখা হয়।',
      toastSignedUp: 'অ্যাকাউন্ট তৈরি হয়েছে! স্বাগতম, {name}।',
      toastLoggedIn: 'লগইন সফল হয়েছে! স্বাগতম, {name}।',
      toastLoggedOut: 'সফলভাবে লগআউট হয়েছেন।',
    },
    uiExtra: {
      toastOwnerUnlocked: 'Owner Panel সফলভাবে আনলক হয়েছে!',
      toastOwnerLoggedOut: 'Owner Panel লক ও লগআউট করা হয়েছে।',
      toastMasterUnlocked: 'মাস্টার কোড দিয়ে পুরো ওয়েবসাইট ও Owner Panel আনলক হয়েছে!',
      toastSiteUnlocked: 'ওয়েবসাইট সফলভাবে আনলক হয়েছে!',
      toastCalendarLocked: 'ক্যালেন্ডার লক করা হয়েছে। আবার ঢুকতে Access Code দিন।',
      toastTestLockScreen:
        'লক স্ক্রিন দেখার জন্য সেশন লক করা হয়েছে। আবার Owner Panel-এ ঢুকতে Master Code বা /?owner=true ব্যবহার করুন।',
      toastShareCopied: 'ক্যালেন্ডারের Share লিংক ও মেসেজ কপি হয়েছে!',
      toastDemoStarted: 'ফ্রি ডেমো মোড চালু হয়েছে — Export, Print ও Copy লক করা আছে।',
      toastEnterNewCode: 'নতুন Access Code দিন অথবা WhatsApp-এ যোগাযোগ করুন।',
      toastLocationSet: 'লোকেশন সেট হয়েছে: {name} ({rule})',
      toastGpsDetected: 'GPS লোকেশন পাওয়া গেছে',
      toastAutoTimezone: 'অটো টাইমজোন লোকেশন',
      fontSizeControlTitle: 'ফন্ট সাইজ কন্ট্রোল',
      resetFontsBtn: 'ফন্ট রিসেট',
      fontGregorian: 'ইংরেজি তারিখ',
      fontBengali: 'বাংলা তারিখ',
      fontHijri: 'আরবি/হিজরি তারিখ',
      fontWeekday: 'বারের নাম',
      fontHoliday: 'ছুটির নাম',
      templateMatchTitle: 'টেমপ্লেট ডিজাইন ম্যাচ',
      resetDefaultBtn: 'ডিফল্ট রিসেট',
      uploadTemplateBtn: 'টেমপ্লেট ছবি আপলোড',
      analyzingBtn: 'বিশ্লেষণ হচ্ছে...',
      templateUploadHint: 'JPG/PNG রেফারেন্স ক্যালেন্ডার থেকে কালার ও স্টাইল ম্যাচ হবে',
      templateEmptyHint:
        'যেকোনো ক্যালেন্ডারের ছবি আপলোড করলে স্বয়ংক্রিয়ভাবে হেডার, বর্ডার, ব্যাকগ্রাউন্ড ও টেক্সট কালার ম্যাচ করে ক্যালেন্ডারে প্রয়োগ হবে।',
      templateAnalyzedPrefix: 'টেমপ্লেট বিশ্লেষণ সম্পন্ন:',
      templateAnalyzeError: 'টেমপ্লেট ছবি বিশ্লেষণ করতে সমস্যা হয়েছে।',
      bgOpacityLabel: 'ব্যাকগ্রাউন্ড অপাসিটি',
      headerStyleSolid: 'সলিড',
      headerStyleTinted: 'টিন্টেড',
      headerStyleMinimal: 'মিনিমাল',
      borderStyleSharp: 'শার্প',
      borderStyleRounded: 'রাউন্ডেড',
      borderStyleCard: 'কার্ড',
      fontStyleSans: 'সান্স',
      fontStyleSerif: 'সেরিফ',
      fontStyleDisplay: 'ডিসপ্লে',
      colorHeader: 'হেডার',
      colorAccent: 'অ্যাকসেন্ট',
      colorBorder: 'বর্ডার',
      colorBg: 'ব্যাকগ্রাউন্ড',
      paletteLabel: 'প্যালেট',
      alignPrefix: 'অ্যালাইন:',
      exportModalTitle: 'ওয়াল ক্যালেন্ডার এক্সপোর্ট ও প্রিন্ট',
      exportModalDesc:
        'PDF, PNG, SVG, Print ও Excel-এর জন্য লম্বালম্বি/আড়াআড়ি লেআউট, বারের নামের অবস্থান ও অ্যালাইনমেন্ট লাইভ প্রিভিউসহ সাজান।',
      calendarStyleLabel: 'ক্যালেন্ডার স্টাইল',
      exportRangeLabel: 'এক্সপোর্ট পরিসীমা',
      exportRangeMonthly: '১ মাস ({month})',
      exportRangeAnnual: '১২ মাস ({year})',
      holidaysAdminTitle: 'ছুটির দিন ও ইভেন্ট ({year})',
      holidaysAdminDesc:
        'ইসলামিক (সবুজ) ও সরকারি ছুটির (লাল) সঠিক ইংরেজি ও হিজরি তারিখ। হিজরি অফসেট পরিবর্তন করলে সব ইসলামিক ছুটির তারিখ স্বয়ংক্রিয়ভাবে আপডেট হবে।',
      yearLabel: 'বছর:',
      hijriOffsetLabel: 'হিজরি অফসেট (চাঁদ দেখা):',
      addHolidayBtn: 'ছুটি / ইভেন্ট যোগ করুন',
      backupJsonBtn: 'ব্যাকআপ JSON',
      importJsonBtn: 'ইমপোর্ট JSON',
      resetDefaultsBtn: 'ডিফল্ট রিসেট',
      islamicCountLabel: 'ইসলামিক',
      nonIslamicCountLabel: 'অন্যান্য সরকারি ছুটি',
      titleSecondaryLabel: 'বাংলা শিরোনাম',
      titleSecondaryPh: 'যেমন: ইফতার মাহফিল',
      publicHolidayToggleDesc:
        'সরকারি ছুটি হিসেবে চিহ্নিত করুন (ইসলামিক ছুটি সবুজ, অন্যান্য ছুটি লাল রঙে হাইলাইট হবে)',
      catLabelIslamic: 'ইসলামিক',
      catLabelBengali: 'বাংলা উৎসব',
      catLabelNational: 'জাতীয়',
      catLabelHoliday: 'সাধারণ ছুটি',
      catLabelPersonal: 'নিজস্ব',
      badgeIslamic: 'ইসলামিক ছুটি',
      badgeNonIslamic: 'সরকারি ছুটি',
      bnDayLabel: 'বাংলা তারিখ',
      bnMonthLabel: 'বাংলা মাস',
      bnYearLabel: 'বাংলা বছর (বঙ্গাব্দ)',
      hijriEraSuffix: 'হিজরি',
      ramadanTitleFallback: 'পবিত্র রমজানের সময়সূচী',
      ramadanTotalDays: 'মোট',
      ramadanDaysUnit: 'দিন',
      ramadanFirstSehri: '১ম রোজার সাহরি',
      ramadanFirstIftar: '১ম রোজার ইফতার',
      ramadanLastSehri: 'শেষ রোজার সাহরি',
      ramadanLastIftar: 'শেষ রোজার ইফতার',
      ramadanCalcMethod: 'হিসাব পদ্ধতি',
      ramadanSehriBuffer: 'সাহরি সতর্কতা (মিনিট)',
      ramadanIftarBuffer: 'ইফতার সতর্কতা (মিনিট)',
      ramadanStartAdjust: 'রমজান শুরুর তারিখ (চাঁদ দেখা)',
      ramadanCopyBnBtn: 'বাংলা সময়সূচী কপি করুন',
      ramadanCopiedBnBtn: 'বাংলা কপি হয়েছে',
      ramadanCopyEnBtn: 'English টেবিল কপি',
      ramadanCopiedEnBtn: 'English কপি হয়েছে',
      ramadanCopyArBtn: 'আরবি টেবিল কপি',
      ramadanCopiedArBtn: 'আরবি কপি হয়েছে',
      ramadanCopyWaBtn: 'WhatsApp টেক্সট কপি',
      ramadanCopiedWaBtn: 'WhatsApp কপি হয়েছে',
      ramadanCopyAshraBtn: 'এই ১০ দিন কপি',
      ramadanCopiedShort: 'কপি হয়েছে',
      ramadanShabeQadr: 'শবে কদর',
      ramadanWarningNote:
        'সতর্কতা: স্থানীয় মসজিদ/চাঁদ দেখার ঘোষণা অনুযায়ী ১–২ মিনিট বা ১ দিন পার্থক্য হতে পারে। উপরের “মিনিট ও চাঁদ সমন্বয়” থেকে তা সহজেই ঠিক করে নিন।',
      ramadanToastCopiedBn: 'রমজানের বাংলা সময়সূচী কপি হয়েছে (Excel / Word / CorelDRAW-এ পেস্ট করুন)।',
      ramadanToastCopiedEn: 'রমজানের ইংরেজি সময়সূচী কপি হয়েছে।',
      ramadanToastCopiedAr: 'রমজানের আরবি সময়সূচী কপি হয়েছে।',
      ramadanToastCopiedWa: 'WhatsApp-এর জন্য রমজানের সময়সূচী কপি হয়েছে!',
      ramadanToastGps: 'GPS লোকেশন অনুযায়ী সাহরি ও ইফতারের সময় আপডেট হয়েছে ({coords})।',
      ramadanGpsLabel: 'আপনার GPS লোকেশন ({coords})',
      ramadanGroupWb: 'পশ্চিমবঙ্গ ও ভারত',
      ramadanGroupBd: 'বাংলাদেশ',
      ramadanGroupSa: 'সৌদি আরব',
      ramadanGroupGulf: 'উপসাগরীয় দেশ',
      ramadanGroupPk: 'পাকিস্তান',
      coursesSeparatePc: 'প্রতিজনের জন্য আলাদা কম্পিউটার',
      coursesCertificate: 'কোর্স শেষে সার্টিফিকেট প্রদান',
      websiteFreeDesignsUnlocked: '{count}টি ডিজাইন ফ্রি আনলক',
      websiteAllDesignsNote:
        'এই ওয়েবসাইট কিনলে স্টোরের সব ডিজাইন সম্পূর্ণ ফ্রি পাবেন এবং নিজের মতো Free বা Paid কাস্টমাইজ করতে পারবেন।',
      websiteSelectedDesignsNote:
        'নির্বাচিত ডিজাইন প্যাকগুলো ফ্রি পাবেন এবং সব ডিজাইন Free বা Paid কাস্টমাইজ করা যাবে।',
      websiteVipActiveDesc:
        'আপনার Website Buyer VIP Pass চালু আছে। এখন Design Store-এ গিয়ে সব অন্তর্ভুক্ত ডিজাইন ফ্রি ডাউনলোড করুন।',
      websiteVipPromptPrefix: 'ওয়েবসাইট ক্রেতা হলে VIP কোড দিয়ে সব ডিজাইন ফ্রি আনলক করুন',
      websiteDemoCodeLabel: 'ডেমো কোড:',
      errMasterFillAll: 'অনুগ্রহ করে তিনটি বক্সই পূরণ করুন।',
      errMasterWrongCurrent: 'বর্তমান মাস্টার কোডটি সঠিক নয়।',
      errMasterMinLen: 'নতুন মাস্টার কোড কমপক্ষে ৪ অক্ষরের হতে হবে।',
      errMasterMismatch: 'নতুন কোড এবং কনফার্ম কোড মেলেনি।',
      errMasterSame: 'নতুন কোডটি বর্তমান কোডের চেয়ে আলাদা হতে হবে।',
    },
  },
  ur: {
    nav: {
      home: 'ہوم',
      designs: 'ڈیزائنز',
      website: 'ویب سائٹ خریدیں',
      courses: 'کورسز',
      calendar: 'کیلنڈر',
      cart: 'کارٹ',
      owner: 'اونر پینل',
    },
    common: {
      backToHome: 'ہوم پر واپس جائیں',
      goHomeReset: 'ہوم / ری سیٹ',
      home: 'ہوم',
      whatsapp: 'واٹس ایپ',
      mob: 'موبائل',
      or: 'یا',
      free: 'مفت',
      paid: 'پِیڈ',
      all: 'تمام',
      open: 'کھولیں',
      close: 'بند کریں',
      copy: 'کاپی',
      copied: 'کاپی ہو گیا',
      share: 'شیئر',
      print: 'پرنٹ',
      export: 'ایکسپورٹ',
      unlock: 'ان لاک',
      save: 'محفوظ کریں',
      edit: 'ترمیم',
      delete: 'حذف کریں',
      cancel: 'منسوخ',
      details: 'تفصیلات',
      language: 'زبان',
      addToCart: 'کارٹ میں شامل کریں',
      inCart: 'کارٹ میں موجود',
      downloadFree: 'مفت ڈاؤن لوڈ',
      buyAdd: 'خریدیں / شامل کریں',
      tryFreeDemo: 'مفت ڈیمو دیکھیں',
      buyFullAccess: 'مکمل رسائی خریدیں',
      enterAccessCode: 'رسائی کوڈ درج کریں',
    },
    accessGate: {
      proStudio: 'پرو کیلنڈر اسٹوڈیو',
      leftSubtitle: 'اسلامی، بنگالی اور انگریزی پرنٹ ریڈی کیلنڈر جنریٹر۔',
      features: [
        'مقام کے مطابق درست انگریزی، بنگالی اور ہجری کیلنڈر',
        'اسلامی اور سرکاری تعطیلات کا مکمل تاریخ وار ڈیٹا بیس',
        'رمضان سحری و افطار ٹائم ٹیبل (کاپی اور ایکسل ایکسپورٹ سمیت)',
        'کسٹم فونٹ سائز کنٹرول اور ٹیمپلیٹ کلر میچنگ',
        'PDF، PNG، SVG (CorelDRAW)، پرنٹ اور Excel ایکسپورٹ سپورٹ',
      ],
      privateTitle: '{center} — پرائیویٹ ویب سائٹ',
      calendarLockedTitle: 'کیلنڈر ٹول مقفل ہے',
      privateDesc: '{center} — یہ ویب سائٹ نجی ہے۔ داخل ہونے کے لیے اپنا Access Code درج کریں۔',
      calendarLockedDesc:
        'اس کیلنڈر ٹول کو استعمال کرنے کے لیے اپنا Access Code درج کریں یا پیکج خریدیں۔',
      suspendedTitle: 'رسائی عارضی طور پر معطل ہے',
      suspendedAlert:
        'آپ کی کیلنڈر رسائی عارضی طور پر معطل (Suspended) کر دی گئی ہے۔ دوبارہ فعال کرنے کے لیے رابطہ کریں: {phone} (WhatsApp)۔',
      useAnotherCode: 'دوسرا کوڈ درج کریں',
      inputLabel: 'Access Code درج کریں',
      unlockBtn: 'کیلنڈر ان لاک کریں',
      buyOnWhatsApp: 'واٹس ایپ پر خریدیں ({phone})',
      tryFreeDemo: 'مفت ڈیمو دیکھیں',
      savedNote: 'ایک بار درست کوڈ دینے کے بعد یہ براؤزر میں محفوظ رہے گا۔',
      errEmpty: 'برائے مہربانی اپنا Access Code درج کریں۔',
      errInvalid: 'غلط Access Code! درست کوڈ درج کریں یا واٹس ایپ پر حاصل کریں۔',
      errSuspended:
        'آپ کی کیلنڈر رسائی عارضی طور پر معطل کر دی گئی ہے۔ دوبارہ فعال کرنے کے لیے رابطہ کریں: {phone} (WhatsApp)۔',
    },
    demo: {
      bannerText: 'ڈیمو موڈ فعال ہے — واٹر مارک کے بغیر مکمل ایکسپورٹ کے لیے Access Code لیں',
      modalTitle: 'مکمل ورژن درکار ہے',
      blockedPrefix: 'ڈیمو میں بند:',
      modalMain: 'مکمل ورژن خریدنے کے لیے واٹس ایپ کریں: 9153308908',
      modalDetail:
        'ڈیمو موڈ میں آپ مہینہ/سال تبدیل کر کے، زبان، فونٹ سائز، ٹیمپلیٹ اور تعطیلات چیک کر سکتے ہیں۔ مکمل ایکسپورٹ، پرنٹ اور کاپی کے لیے Access Code حاصل کریں۔',
      buyBtn: 'مکمل ورژن خریدیں (WhatsApp: {phone})',
      continueDemo: 'ڈیمو دیکھنا جاری رکھیں',
    },
    ownerLogin: {
      title: 'اونر پینل لاگ اِن',
      subtitle: '{center} · خفیہ مالکانہ دروازہ',
      desc: 'صرف مالک کے لیے۔ Owner Panel کھولنے کے لیے اپنا ماسٹر کوڈ درج کریں۔',
      codeLabel: 'ماسٹر اونر کوڈ',
      codePlaceholder: 'ماسٹر کوڈ درج کریں',
      openBtn: 'اونر پینل کھولیں',
      backBtn: 'واپس جائیں',
      errEmpty: 'برائے مہربانی اپنا ماسٹر کوڈ درج کریں۔',
      errInvalid: 'غلط ماسٹر کوڈ! صرف مالک اس پینل میں داخل ہو سکتا ہے۔',
    },
    ownerPanel: {
      eyebrow: 'اونر کسٹمائزیشن اسٹوڈیو',
      title: 'ڈیزائن، ویب سائٹ اور کورسز کنٹرول پینل (مفت / پیڈ)',
      subtitle:
        'یہاں سے آپ کسی بھی ڈیزائن، ویب سائٹ فیچر یا کورس کو مفت یا پیڈ کر سکتے ہیں اور لائسنس کیز کو کنٹرول کر سکتے ہیں۔',
      vipOn: 'VIP خریدار موڈ: آن',
      vipPreview: 'VIP خریدار موڈ دیکھیں',
      backupJson: 'بیک اپ JSON',
      restore: 'ری اسٹور',
      logout: 'لاک / لاگ آؤٹ',
      tabLicense: 'کیلنڈر رسائی / لائسنس کیز',
      tabDesigns: 'ڈیزائنز',
      tabWebsite: 'ویب سائٹ پیکج اور VIP اصول',
      tabCourses: 'کورسز',
      tabProfile: 'سینٹر کا نام اور فون',
      demoCardTitle: 'ڈیمو موڈ آن کریں (مفت جھلک)',
      demoCardDesc: 'وزیٹر واٹر مارک کے ساتھ کیلنڈر دیکھ سکتے ہیں؛ ایکسپورٹ بند رہے گا۔',
      copyDemoLink: 'ڈیمو لنک کاپی کریں',
      shareDemoWhatsApp: 'واٹس ایپ پر ڈیمو شیئر کریں',
      masterCodeTitle: 'اونر ماسٹر کوڈ',
      thisBrowserUnlocked: 'یہ براؤزر: ان لاک',
      thisBrowserLocked: 'یہ براؤزر: لاک',
      unlockForMe: 'میرے لیے ان لاک کریں',
      testLockScreen: 'لاک اسکرین ٹیسٹ',
      securityTitle: 'سکیورٹی اور ماسٹر کوڈ تبدیل کریں',
      securityDesc: 'کوڈ تبدیل کرنے کے بعد پرانا کوڈ کام نہیں کرے گا۔',
      showCodes: 'کوڈ دکھائیں',
      hideCodes: 'کوڈ چھپائیں',
      currentMasterLabel: 'موجودہ ماسٹر کوڈ',
      newMasterLabel: 'نیا ماسٹر کوڈ',
      confirmMasterLabel: 'نئے کوڈ کی تصدیق کریں',
      updateMasterBtn: 'ماسٹر کوڈ اپ ڈیٹ کریں',
      resetDefaultCode: 'ڈیفالٹ کوڈ پر ری سیٹ',
      addNewDesign: 'اسٹور میں نیا ڈیزائن شامل کریں',
      websitePkgTitle: 'ویب سائٹ پیکج قیمت اور VIP اصول',
      websiteAddonsTitle: 'ویب سائٹ کسٹمائزیشن آپشنز (مفت / پیڈ)',
      addNewCourse: 'نیا کمپیوٹر کورس شامل کریں',
      centerNameLabel: 'سینٹر / ویب سائٹ کا نام',
      directorNameLabel: 'ڈائریکٹر / مالک کا نام',
      secretOwnerLink: 'خفیہ اونر لنک:',
      publicAccessTitle: 'عوامی رسائی (مفت / مقفل)',
      publicAccessDesc: 'نجی لاک یا سب کے لیے مفت رسائی تبدیل کریں۔',
      copyPublicShareLink: 'پبلک شیئر لنک کاپی کریں',
      generateKeyTitle: 'خریدار کے لیے نیا لائسنس کوڈ بنائیں',
      disableAllUsers: 'سب کو بند کریں',
      enableAllUsers: 'سب کو آن کریں',
    },
    calendar: {
      subMonthly: 'ماہانہ',
      subAnnual: '۱۲ مہینے',
      subRamadan: 'رمضان',
      subConverter: 'تاریخ کنورٹر',
      subEvents: 'تعطیلات',
      modeAll: 'تینوں ایک ساتھ',
      modeEnglish: 'English',
      modeBengali: 'বাংলা',
      modeArabic: 'العربية',
      lockChangeCode: 'لاک / کوڈ تبدیل کریں',
      exportBtn: 'ایکسپورٹ Excel / PDF / SVG',
      locationLabel: 'مقام کے مطابق بنگالی اور ہجری تاریخ:',
      detecting: 'تلاش جاری...',
      myLocation: 'میرا مقام',
      customOffsetActive: '(کسٹم ایڈجسٹمنٹ فعال)',
      today: 'آج',
      settings: 'ترتیبات',
      bengaliSystem: 'بنگالی کیلنڈر نظام',
      bengaliOffset: 'بنگالی تاریخ فرق',
      hijriSystem: 'ہجری حساب کا طریقہ',
      hijriOffset: 'ہجری چاند کا فرق',
      weekendStart: 'ہفتہ وار تعطیل اور آغاز',
      designControls: 'کیلنڈر ڈیزائن اور لے آؤٹ کنٹرولز',
      pageLayout: 'صفحہ لے آؤٹ',
      portrait: 'عمودی (Portrait)',
      landscape: 'افقی (Landscape)',
      dayNamePos: 'دنوں کے نام',
      top: 'اوپر',
      side: 'پہلو میں',
      langDir: 'زبان کی سمت',
      auto: 'خودکار',
      manual: 'دستی',
      sideAlign: 'دائیں / بائیں رخ',
      left: 'بائیں',
      right: 'دائیں',
      dateKey: 'تاریخ اشارے:',
      islamicHoliday: 'اسلامی تعطیل (سبز)',
      nonIslamicHoliday: 'دیگر تعطیلات (سرخ)',
      otherHolidayWeekend: 'دیگر تعطیل / ہفتہ وار چھٹی (سرخ)',
      addEvent: 'ایونٹ شامل کریں',
      addHoliday: '+ تعطیل شامل کریں',
      gregorian: 'عیسوی',
      bengali: 'بنگالی',
      hijri: 'ہجری',
      scheduledEvents: 'مقررہ تقریبات',
      noEventsDate: 'اس تاریخ پر کوئی تعطیل یا تقریب نہیں ہے۔',
      holidaysTitle: 'تعطیلات',
      holidaysSubtitle: 'ماہانہ تعطیلات کی فہرست (تاریخ، دن اور قسم)',
      noHolidaysMonth: 'اس مہینے میں کوئی مقررہ تعطیل نہیں ہے۔',
      colDateDay: 'تاریخ اور دن',
      colHolidayName: 'تعطیل کا نام اور قسم',
      colEdit: 'ترمیم',
      publicHoliday: 'سرکاری تعطیل',
      observancesIndex: 'سالانہ تعطیلات کی فہرست',
      searchHolidays: 'تعطیلات تلاش کریں...',
      catAll: 'تمام',
      catIslamic: 'اسلامی',
      catBengali: 'بنگالی',
      catNational: 'قومی',
      catPersonal: 'ذاتی',
      noMatchingObservances: 'کوئی نتیجہ نہیں ملا۔',
      colCalendarDate: 'تاریخ',
      colIsoDate: 'ISO تاریخ',
      colEvent: 'تعطیل / موقع',
      colType: 'قسم',
      copyBn: 'بنگالی تاریخیں کاپی کریں',
      copyEn: 'انگریزی تاریخیں کاپی کریں',
      copyAr: 'عربی تاریخیں کاپی کریں',
      copiedBn: 'بنگالی کاپی ہو گئی',
      copiedEn: 'انگریزی کاپی ہو گئی',
      copiedAr: 'عربی کاپی ہو گئی',
      ramadanBannerTag: 'رمضان سحری و افطار ٹائم ٹیبل',
      ramadanPlaceLabel: 'مقام:',
      ramadanSelectCity: 'ضلع / شہر منتخب کریں:',
      ramadanMyGps: 'میری GPS لوکیشن',
      ramadanAdjustBtn: 'منٹ اور چاند کی ترتیب',
      ramadanRoza: 'روزہ',
      ramadanGregDate: 'عیسوی تاریخ',
      ramadanBnDate: 'بنگالی تاریخ',
      ramadanDay: 'دن',
      ramadanSehri: 'اختتام سحری',
      ramadanSunrise: 'طلوع آفتاب',
      ramadanIftar: 'افطار',
      ramadanDuration: 'دورانیہ',
      converterTitle: 'سہ کیلنڈر تاریخ کنورٹر',
      converterReset: 'آج کی تاریخ پر واپس',
      converterFromGreg: 'عیسوی سے',
      converterFromBn: 'بنگالی سے',
      converterFromHijri: 'ہجری سے',
      converterOpenMonthly: 'ماہانہ کیلنڈر میں کھولیں',
      converterObservances: 'اس تاریخ کی تعطیلات',
      converterNoEvents: 'اس تاریخ پر کوئی تعطیل یا تقریب نہیں ہے۔',
      converterSeason: 'موسم',
    },
    store: {
      heroTitle: 'پرنٹ ریڈی ڈیزائنز، کیلنڈر ویب سائٹ اور کمپیوٹر تربیت',
      exploreDesigns: 'ڈیزائن اسٹور دیکھیں',
      buyThisWebsite: 'یہ ویب سائٹ خریدیں',
      openCalendarTool: 'کیلنڈر ٹول کھولیں',
      statDesigns: 'تیار ڈیزائن پیک',
      statCourses: 'پروفیشنل کورسز',
      statFreeDesigns: 'ویب سائٹ خریداروں کے لیے ڈیزائن',
      featuredEyebrow: 'ڈیزائن اسٹور',
      featuredTitle: 'پرنٹ ریڈی کیلنڈر، پوسٹر اور کارڈ ڈیزائنز',
      viewAllDesigns: 'تمام {count} ڈیزائن دیکھیں',
      vipBannerEyebrow: 'مکمل ویب سائٹ اپنی بنائیں',
      vipBannerNote:
        'آپ کے نام، سینٹر، فون اور واٹس ایپ نمبر کے ساتھ مکمل سیٹ اپ — فری یا پیڈ آپشن خود کنٹرول کریں۔',
      completeSetup: 'مکمل سیٹ اپ',
      allDesignsFreeBadge: 'تمام ڈیزائنز بالکل مفت',
      customizeOrderBtn: 'کسٹمائز اور آرڈر کریں',
      coursesEyebrow: 'کورسز اور داخلہ',
      coursesTitle: 'عملی کمپیوٹر اور گرافک ڈیزائن کی تربیت',
      viewFullCoursesBtn: 'مکمل کورس تفصیلات اور نصاب دیکھیں',
      designsTitle: 'تمام پرنٹ ریڈی ڈیزائن کلیکشن',
      designsSubtitle: 'کوئی بھی ڈیزائن براہ راست خریدیں — یا ویب سائٹ کے ساتھ تمام ڈیزائن مفت حاصل کریں۔',
      searchDesigns: 'CDR، کیلنڈر، پوسٹر تلاش کریں...',
      noDesignsMatch: 'کوئی ڈیزائن نہیں ملا۔',
      vipActiveTitle: 'VIP پاس فعال ہے',
      vipActiveDesc: 'تمام شامل ڈیزائنز اب مفت ڈاؤن لوڈ کریں۔',
      vipPromoBtn: 'ویب سائٹ کے ساتھ تمام ڈیزائن مفت — تفصیلات دیکھیں',
      editableFormats: 'ایڈیٹ ایبل فارمیٹس',
      printSpecs: 'پرنٹ تفصیلات',
      websitePkgHeroEyebrow: 'ویب سائٹ پیکج + VIP ڈیزائن رسائی',
      websitePriceLabel: 'ویب سائٹ کی قیمت',
      websiteVipTitle: 'ویب سائٹ خریدار VIP پاس',
      websiteCustomizeTitle: 'کسٹمائزیشن آپشنز (مفت / پیڈ)',
      websiteOrderTitle: 'اپنے نام پر ویب سائٹ آرڈر کریں',
      websiteOrderBtn: 'واٹس ایپ پر آرڈر کریں ({phone})',
      yourName: 'آپ کا نام *',
      yourCenter: 'سینٹر / پریس / دکان کا نام',
      mobileWhatsApp: 'موبائل / واٹس ایپ نمبر *',
      customNotes: 'اضافی ضروریات (اختیاری)',
      websiteBase: 'ویب سائٹ بیس پیکج',
      selectedCustomizations: 'منتخب کسٹمائزیشنز',
      totalEstimate: 'کل اندازاً قیمت',
      coursesHeroTitle: 'کمپیوٹر اور گرافک ڈیزائن کورسز کا مکمل نصاب',
      coursesHeroDesc: 'ہر طالب علم کے لیے الگ کمپیوٹر پر عملی تربیت۔',
      enrollBtn: 'داخلہ / معلومات',
      whatYouWillLearn: 'آپ کیا سیکھیں گے',
      softwareTools: 'سافٹ ویئر اور ٹولز',
      careerOutcomes: 'مہارت اور کیریئر',
      cartTitle: 'ڈیزائن کارٹ',
      cartEmpty: 'آپ کا کارٹ خالی ہے',
      cartEmptySub: 'ڈیزائن اسٹور سے اپنی پسند کے ڈیزائن منتخب کریں۔',
      totalPayable: 'کل قابل ادا رقم',
      orderViaWhatsApp: 'واٹس ایپ پر آرڈر کریں ({phone})',
    },
    ownerExtra: {
      activeKeysLabel: 'فعال کوڈز: {active} / {total}',
      freeModeOn: 'فری موڈ: آن',
      lockedModeOn: 'لاک موڈ: آن',
      demoModeOn: 'ڈیمو موڈ: آن',
      demoModeOff: 'ڈیمو موڈ: آف',
      demoLocksNote: 'Export / Print / Copy بند رہتا ہے',
      buyerNamePlaceholder: 'خریدار کا نام *',
      buyerPhonePlaceholder: 'واٹس ایپ / فون (مثلاً 9876543210)',
      notePlaceholder: 'نوٹ (مثلاً 1 Year / Paid ₹299)',
      generateCodeBtn: 'نیا Access Code بنائیں',
      generatedKeysTitle: 'بنائے گئے License Keys ({count})',
      generatedKeysDesc: 'ایک کلک میں کاپی کریں، واٹس ایپ پر بھیجیں، یا آن/آف/ڈیلیٹ کریں۔',
      searchPlaceholder: 'نام، فون یا کوڈ تلاش کریں...',
      emptyNoKeys: 'ابھی تک کوئی Access Code نہیں بنایا گیا۔',
      emptyNoMatch: 'تلاش کے مطابق کوئی کوڈ نہیں ملا۔',
      emptyHint: 'اوپر کے فارم میں خریدار کا نام اور فون نمبر درج کر کے نیا کوڈ بنائیں۔',
      colCode: 'Access Code',
      colBuyerPhone: 'خریدار / فون',
      colStatus: 'حالت',
      colActions: 'اعمال',
      statusOn: 'ON · فعال',
      statusOff: 'OFF · معطل',
      toggleOffTitle: 'بند (OFF) کرنے کے لیے کلک کریں',
      toggleOnTitle: 'چالو (ON) کرنے کے لیے کلک کریں',
      noPhoneAdded: 'فون نمبر درج نہیں',
      shareLinkBtn: 'لنک شیئر کریں',
      sendWhatsAppBtn: 'واٹس ایپ پر بھیجیں',
      statusCustomMaster: 'حالت: کسٹم ماسٹر کوڈ فعال ہے (ڈیفالٹ کوڈ بند ہے)۔',
      statusDefaultMaster: 'حالت: ابتدائی ڈیفالٹ ماسٹر کوڈ فعال ہے۔',
      confirmResetMasterPrompt: 'ڈیفالٹ کوڈ ({code}) پر ری سیٹ کریں؟',
      confirmResetMasterYes: 'ہاں، ری سیٹ کریں',
      staticNotePrefix: 'نوٹ:',
      staticNoteBody:
        'یہ License Key سسٹم بغیر کسی سرور یا ڈیٹا بیس کے براؤزر کے localStorage میں کام کرتا ہے۔ محفوظ بیک اپ کے لیے باقاعدگی سے Backup JSON پر کلک کریں۔',
      toastCopiedCode: 'کوڈ کاپی ہو گیا: {code}',
      toastCopiedShareLink: 'لاک کیلنڈر شیئر لنک اور پیغام کاپی ہو گیا!',
      toastCopiedDemoLink: 'فری ڈیمو لنک اور پیغام کاپی ہو گیا!',
      toastCopiedBuyerLink: '{name} کے لیے لنک اور کوڈ کاپی ہو گیا!',
      toastCopiedMaster: 'ماسٹر کوڈ کاپی ہو گیا: {code}',
      toastCopyFailed: 'کاپی نہیں ہو سکا، براہ کرم دستی طور پر کاپی کریں۔',
      toastEnterBuyerName: 'براہ کرم خریدار کا نام لکھیں۔',
      toastGeneratedCode: 'نیا Access Code بن گیا: {code}',
      toastKeyOff: '{name} ({code}) کی کیلنڈر رسائی بند (OFF) کر دی گئی۔',
      toastKeyOn: '{name} ({code}) کی کیلنڈر رسائی چالو (ON) کر دی گئی۔',
      toastAllOn: 'تمام {count} خریداروں کی کیلنڈر رسائی چالو کر دی گئی۔',
      toastAllOff: 'تمام {count} خریداروں کی کیلنڈر رسائی بند کر دی گئی۔ آپ کا ماسٹر کوڈ فعال رہے گا۔',
      toastMasterError: 'ماسٹر کوڈ تبدیل نہیں ہو سکا۔',
      toastMasterUpdated: 'مالک کا ماسٹر کوڈ کامیابی سے تبدیل ہو گیا۔',
      toastMasterReset: 'ماسٹر کوڈ ڈیفالٹ ({code}) پر ری سیٹ ہو گیا۔',
      toastDeletedCode: '{code} ڈیلیٹ کر دیا گیا۔',
      toastFreeOn: 'کیلنڈر سب کے لیے مفت اور غیر مقفل کر دیا گیا۔',
      toastLockOn: 'کیلنڈر لاک (Access Code درکار) فعال کر دیا گیا۔',
      toastDemoOn: 'ڈیمو موڈ چالو کر دیا گیا۔',
      toastDemoOff: 'ڈیمو موڈ بند کر دیا گیا۔',
      toastDeviceUnlocked: 'اس براؤزر پر کیلنڈر ان لاک کر دیا گیا۔',
      toastDeviceLockedPreview: 'لاک اسکرین دیکھنے کے لیے اس براؤزر کا کوڈ ری سیٹ کر دیا گیا۔',
      designTitleEnPh: 'ڈیزائن کا نام (انگریزی) *',
      designTitleBnPh: 'متبادل نام (اختیاری)',
      designDescPh: 'اس ڈیزائن پیک کی مختصر تفصیل...',
      designUrlPh: 'گوگل ڈرائیو / فائل لنک (اختیاری)',
      addDesignBtn: 'ڈیزائن شامل کریں',
      addonTitleEnPh: 'نیا کسٹمائزیشن آپشن (انگریزی) *',
      addonTitleBnPh: 'متبادل نام (اختیاری)',
      addOptionBtn: 'آپشن شامل کریں',
      courseTitleEnPh: 'کورس کا نام (انگریزی) *',
      courseTitleBnPh: 'متبادل نام (اختیاری)',
      courseDurationPh: 'مدت (مثلاً 6 ماہ)',
      courseToolsPh: 'سافٹ ویئر ٹولز (کوما سے الگ)',
      courseTopicsPh: 'مضامین (کوما سے الگ)',
      addCourseBtn: 'کورس شامل کریں',
      colDesign: 'ڈیزائن',
      colFreePaid: 'فری / پیڈ',
      colPrice: 'قیمت (₹)',
      colVipFree: 'ویب سائٹ خریداروں کے لیے فری؟',
      colAction: 'عمل',
      freeInVip: 'VIP پاس میں فری',
      paidSeparately: 'علیحدہ قیمت',
      websiteStatusLabel: 'ویب سائٹ اسٹیٹس',
      websitePriceLabel: 'ویب سائٹ قیمت (₹)',
      vipCodeLabel: 'ویب سائٹ خریداروں کا VIP کوڈ',
      allDesignsFreeLabel: 'ویب سائٹ خریداروں کے لیے تمام ڈیزائن فری',
      directorSubtitleLabel: 'ڈائریکٹر کا عہدہ',
      mobileWhatsAppLabel: 'موبائل اور واٹس ایپ نمبر',
      centerTaglineLabel: 'سینٹر ٹیگ لائن (مقامی زبان)',
      autoSaveNote: 'تمام تبدیلیاں خود بخود آپ کے براؤزر میں محفوظ ہوتی ہیں۔',
      resetCatalogBtn: 'ڈیفالٹ کیٹلاگ پر ری سیٹ کریں',
      toastResetCatalog: 'ویب سائٹ کا ڈیٹا ڈیفالٹ پر ری سیٹ کر دیا گیا۔',
      colFileCdr: 'سورس فائل / CDR',
      changeImageBtn: 'تصویر بدلیں',
      changeFileBtn: 'فائل / CDR لنک بدلیں',
      uploadImageBtn: 'تصویر اپ لوڈ کریں',
      uploadSourceFileBtn: 'CDR / فائل اپ لوڈ',
      imageModalTitle: 'ڈیزائن کی پیش نظارہ تصویر بدلیں',
      fileModalTitle: 'CDR / سورس فائل یا Drive لنک اپ ڈیٹ کریں',
      imageUrlPlaceholder: 'https://example.com/design-preview.jpg',
      driveLinkPlaceholder: 'https://drive.google.com/... (گوگل ڈرائیو یا ڈاؤن لوڈ لنک)',
      driveLinkNote: 'مشورہ: بڑی فائلوں (2 MB سے زیادہ) کے لیے گوگل ڈرائیو پر اپ لوڈ کر کے لنک پیسٹ کریں۔',
      choosePresetLabel: 'یا اسٹوڈیو پری سیٹ منتخب کریں',
      orPasteImageUrl: 'یا تصویر کا لنک پیسٹ کریں',
      currentFileLabel: 'منسلک فائل',
      noFileAttached: 'کوئی فائل منسلک نہیں',
      driveLinkAttached: 'Drive / لنک منسلک ہے',
      removeFileBtn: 'فائل ہٹائیں',
      saveChangesBtn: 'تبدیلیاں محفوظ کریں',
      cancelBtn: 'منسوخ کریں',
      cdrAvailableBadge: 'CDR فارمیٹ دستیاب',
      ownerOnlyNote: 'صرف لاگ ان مالک (Owner) ہی ڈیزائن کی تصویر، قیمت اور CDR فائل تبدیل کر سکتا ہے۔',
      toastImageUpdated: 'ڈیزائن کی تصویر اپ ڈیٹ ہو گئی۔',
      toastFileUpdated: 'ڈیزائن کی سورس فائل / CDR لنک اپ ڈیٹ ہو گیا۔',
      toastFileRemoved: 'منسلک فائل اور لنک ہٹا دیا گیا۔',
      toastImageInvalid: 'براہ کرم درست JPG، PNG یا WEBP تصویر منتخب کریں۔',
      toastFileTooLarge: 'فائل 2 MB سے بڑی ہے۔ براہ کرم اسے گوگل ڈرائیو پر اپ لوڈ کر کے لنک پیسٹ کریں۔',
      toastFileInvalidType: 'اجازت یافتہ فارمیٹس: .cdr, .psd, .pdf, .zip, .ai, .eps',
      toastStorageFull: 'براؤزر اسٹوریج بھر چکی ہے! براہ کرم گوگل ڈرائیو لنک یا چھوٹی تصویر استعمال کریں۔',
      toastUrlInvalid: 'براہ کرم https:// یا http:// سے شروع ہونے والا درست لنک درج کریں۔',
      toastOwnerOnlyBlocked: 'ڈیزائن تبدیل کرنے کے لیے مالک کا لاگ ان ضروری ہے۔',
      toastDesignRemoved: 'ڈیزائن اسٹور سے ہٹا دیا گیا۔',
      toastDesignAdded: '"{title}" ڈیزائن اسٹور میں شامل کر دیا گیا۔',
      formatsPlaceholder: 'فارمیٹس (CDR, PSD, PDF)',
      dimsPlaceholder: 'سائز / تفصیل',
      pricePlaceholder: 'قیمت (₹)',
      brandingCardTitle: 'ویب سائٹ کا نام اور برانڈنگ',
      brandingCardDesc: 'یہاں کی گئی تبدیلی ہیڈر، براؤزر ٹیب ٹائٹل، لاک اسکرین، ڈیمو واٹر مارک، فوٹر کاپی رائٹ، واٹس ایپ/شیئر پیغامات اور کیلنڈر ایکسپورٹ میں خود بخود اپ ڈیٹ ہو جائے گی۔',
      websiteNameLabel: 'ویب سائٹ کا نام / برانڈ نام',
      websiteTitleLabel: 'ویب سائٹ کا نام / براؤزر ٹائٹل',
      websiteTitleHint: 'اگر براؤزر ٹائٹل خالی چھوڑ دیں تو خود بخود ویب سائٹ کا نام ہی استعمال ہوگا۔',
      saveBrandBtn: 'ویب سائٹ کا نام محفوظ کریں',
      toastBrandSaved: 'پوری ویب سائٹ پر نیا نام کامیابی سے اپ ڈیٹ ہو گیا!',
      toastBrandEmpty: 'ویب سائٹ کا نام خالی نہیں رکھا جا سکتا۔',
      brandingOwnerOnlyNote: 'صرف لاگ ان مالک (Owner) ہی ویب سائٹ کا نام اور برانڈنگ تبدیل کر سکتا ہے۔',
    },
    banners: {
      tabBanners: 'تمام بینرز اور ایڈ سلائیڈر',
      sliderTitle: 'ہوم آٹو سلائیڈنگ ایڈ بینر',
      sliderSubtitle: 'ہوم پیج کے اوپر خودکار چلنے والا اشتہاری بینر۔ وزیٹرز صرف دیکھ اور کلک کر سکتے ہیں۔',
      sliderStatusLabel: 'ایڈ سلائیڈر',
      intervalLabel: 'سلائیڈ کی رفتار',
      prevSlide: 'پچھلی سلائیڈ',
      nextSlide: 'اگلی سلائیڈ',
      goToSlide: 'سلائیڈ {num} پر جائیں',
      addNewSlideTitle: 'نئی اشتہاری سلائیڈ شامل کریں',
      addSlideBtn: 'ایڈ سلائیڈ شامل کریں',
      slideTitleLabel: 'اشتہار کا عنوان',
      slideSubtitleLabel: 'ذیلی عنوان / آفر کی تفصیل',
      slideBtnTextLabel: 'بٹن کا متن (مثلاً View Offer)',
      slideLinkTypeLabel: 'بٹن لنک کی قسم',
      slideExternalUrlLabel: 'کسٹم لنک (https://...)',
      slideImageLabel: 'سلائیڈ تصویر (JPG/PNG/WEBP)',
      overlayOpacityLabel: 'اوورلے شفافیت',
      uploadImageBtn: 'تصویر اپ لوڈ کریں',
      imageUrlPlaceholder: 'https://example.com/banner.jpg',
      presetLabel: 'اسٹوڈیو پری سیٹ',
      editSlideBtn: 'ترمیم',
      saveSlideBtn: 'سلائیڈ محفوظ کریں',
      deleteSlideBtn: 'حذف کریں',
      moveUpBtn: 'اوپر لے جائیں',
      moveDownBtn: 'نیچے لے جائیں',
      noSlidesHint: 'ابھی کوئی ایڈ سلائیڈ نہیں ہے۔ اوپر سے شامل کریں یا ڈیفالٹ ری سیٹ کریں۔',
      resetSlidesBtn: 'ڈیفالٹ سلائیڈز بحال کریں',
      linkNone: 'کوئی لنک نہیں',
      linkDesigns: 'ڈیزائن اسٹور',
      linkWebsite: 'ویب سائٹ خریدیں',
      linkCourses: 'کورسز',
      linkCalendar: 'کیلنڈر ٹول',
      linkWhatsapp: 'واٹس ایپ براہ راست',
      linkExternal: 'بیرونی لنک',
      pageBannersTitle: 'تمام صفحات کے بینرز (صرف مالک)',
      pageBannersSubtitle: 'ہر صفحے کے بینر کی تصویر، عنوان، ذیلی عنوان، بٹن کا متن، اوورلے اور ON/OFF الگ سے تبدیل کریں۔',
      bannerHomeHero: 'ہوم ہیرو بینر',
      bannerDesigns: 'ڈیزائن اسٹور بینر',
      bannerWebsite: 'ویب سائٹ پیکج بینر',
      bannerCourses: 'کورسز بینر',
      bannerCalendar: 'کیلنڈر ٹاپ بینر',
      bannerAccessGate: 'لاک اسکرین (Access Gate) بینر',
      headingLabel: 'بینر کا عنوان',
      subtitleLabel: 'بینر ذیلی عنوان',
      buttonTextLabel: 'بٹن کا متن',
      defaultFallbackHint: 'خالی چھوڑنے پر خود بخود 4 زبانوں والا ڈیفالٹ متن نظر آئے گا۔',
      saveBannerBtn: 'بینر محفوظ کریں',
      resetBannerBtn: 'ڈیفالٹ بینر پر ری سیٹ کریں',
      visibleBadge: 'ON (ظاہر)',
      hiddenBadge: 'OFF (پوشیدہ)',
      ownerOnlyBannerNote: 'صرف لاگ ان مالک (Owner) ہی بینرز اپ لوڈ، ترمیم، آن/آف یا حذف کر سکتا ہے۔',
      toastSlideAdded: 'نئی ایڈ سلائیڈ ہوم سلائیڈر میں شامل ہو گئی۔',
      toastSlideUpdated: 'ایڈ سلائیڈ لائیو اپ ڈیٹ ہو گئی۔',
      toastSlideDeleted: 'ایڈ سلائیڈ حذف کر دی گئی۔',
      toastSlidesReset: 'ڈیفالٹ ایڈ سلائیڈز بحال ہو گئیں۔',
      toastBannerSaved: 'بینر پوری سائٹ پر لائیو اپ ڈیٹ ہو گیا۔',
      toastBannerReset: 'بینر ڈیفالٹ حالت پر ری سیٹ ہو گیا۔',
      toastImageError: 'براہ کرم درست JPG، PNG یا WEBP تصویر اپ لوڈ کریں۔',
      toastExternalUrlInvalid: 'براہ کرم https:// یا http:// سے شروع ہونے والا درست لنک درج کریں۔',
      toastTitleRequired: 'براہ کرم سلائیڈ کا عنوان درج کریں۔',
    },
    paidDesignGate: {
      modalTitle: 'پیڈ ڈیزائن اور CDR فائل مقفل ہے',
      modalDesc: 'کیلنڈر اور تمام پیڈ ڈیزائن/CDR ڈاؤن لوڈز ان لاک کرنے کے لیے ایکٹیو Access Code درج کریں یا واٹس ایپ پر خریدیں۔',
      codeInputLabel: 'کیا آپ کے پاس Access Code ہے؟',
      unlockBtn: 'ان لاک کریں',
      buyOnWhatsAppBtn: 'واٹس ایپ پر خریدیں',
      addToCartBtn: 'کارٹ میں شامل کریں',
      downloadUnlockedBtn: 'ڈاؤن لوڈ / CDR',
      cdrLockedBtn: 'ڈاؤن لوڈ / CDR',
      unlockedBadge: 'ان لاک شدہ (Access Code)',
    },
    userAuth: {
      loginSignupBtn: 'لاگ ان / سائن اپ',
      myAccountBtn: 'میرا اکاؤنٹ',
      logoutBtn: 'لاگ آؤٹ',
      modalLoginTitle: 'اکاؤنٹ لاگ ان',
      modalSignupTitle: 'نیا اکاؤنٹ بنائیں',
      tabLogin: 'لاگ ان',
      tabSignup: 'سائن اپ',
      fullNameLabel: 'پورا نام',
      fullNamePlaceholder: 'اپنا پورا نام درج کریں',
      contactLabel: 'موبائل نمبر یا ای میل',
      contactPlaceholder: 'مثلاً 9876543210 یا name@email.com',
      passwordLabel: 'پاس ورڈ',
      passwordPlaceholder: 'کم از کم 6 حروف',
      loginSubmitBtn: 'لاگ ان کریں',
      signupSubmitBtn: 'سائن اپ کریں',
      switchToSignup: 'نئے صارف ہیں؟ اکاؤنٹ بنائیں',
      switchToLogin: 'پہلے سے اکاؤنٹ ہے؟ لاگ ان کریں',
      pendingApprovalNotice: 'اکاؤنٹ بنانے کے بعد بھی کیلنڈر اور پیڈ ڈیزائنز (CDR) مقفل رہیں گے جب تک مالک منظوری (ON) نہ دے یا آپ ایکٹیو Access Code درج نہ کریں۔',
      errNameRequired: 'براہ کرم اپنا پورا نام درج کریں (کم از کم 2 حروف)۔',
      errInvalidContact: 'براہ کرم درست موبائل نمبر یا ای میل درج کریں۔',
      errPasswordShort: 'پاس ورڈ کم از کم 6 حروف کا ہونا چاہیے۔',
      errDuplicateContact: 'اس فون یا ای میل سے پہلے ہی اکاؤنٹ موجود ہے۔ لاگ ان کریں۔',
      errUserNotFound: 'اس فون یا ای میل سے کوئی اکاؤنٹ نہیں ملا۔',
      errWrongPassword: 'پاس ورڈ غلط ہے۔ دوبارہ کوشش کریں۔',
      errStorageFailed: 'اس براؤزر میں اکاؤنٹ محفوظ نہیں ہو سکا۔',
      errCryptoUnavailable: 'اس براؤزر میں محفوظ پاس ورڈ سروس دستیاب نہیں۔',
      accountTitle: 'میرا اکاؤنٹ',
      memberSince: 'شمولیت کی تاریخ',
      accessStatusTitle: 'آپ کی رسائی کی حیثیت',
      calendarAccessLabel: 'کیلنڈر رسائی',
      paidDesignsAccessLabel: 'پیڈ ڈیزائنز اور CDR رسائی',
      statusApproved: 'آن (کھلا ہوا)',
      statusLocked: 'آف (مقفل)',
      accessCodeLabel: 'Access Code درج کریں',
      applyCodeBtn: 'کوڈ فعال کریں',
      requestWhatsAppBtn: 'واٹس ایپ پر رسائی مانگیں ({phone})',
      activeCodeBadge: 'فعال کوڈ: {code}',
      codeAppliedToast: 'Access Code فعال ہو گیا! کیلنڈر اور پیڈ ڈیزائنز ان لاک ہو گئے۔',
      loginPromptLink: 'اکاؤنٹ ہے؟ لاگ ان / سائن اپ کریں',
      ownerTabUsers: 'رجسٹرڈ صارفین',
      ownerUsersTitle: 'رجسٹرڈ صارفین اور منظوری',
      ownerUsersDesc: 'ہر رجسٹرڈ صارف کے لیے کیلنڈر اور پیڈ ڈیزائنز (CDR) کی رسائی الگ الگ آن یا آف کریں۔',
      ownerUsersSearchPh: 'نام، فون یا ای میل سے تلاش کریں...',
      ownerUsersEmpty: 'ابھی تک کوئی صارف رجسٹر نہیں ہوا۔',
      ownerUsersEmptyMatch: 'تلاش سے کوئی صارف نہیں ملا۔',
      ownerColUser: 'صارف اور رابطہ',
      ownerColJoined: 'تاریخ شمولیت',
      ownerColCalendar: 'کیلنڈر رسائی',
      ownerColDesigns: 'پیڈ ڈیزائنز رسائی',
      ownerColAction: 'کارروائی',
      ownerDeleteUserBtn: 'صارف حذف کریں',
      ownerDeleteConfirm: 'کیا "{name}" کا اکاؤنٹ حذف کرنا چاہتے ہیں؟',
      ownerCalendarToggleToast: '{name} کی کیلنڈر رسائی: {status}',
      ownerDesignsToggleToast: '{name} کی پیڈ ڈیزائنز رسائی: {status}',
      ownerUserDeletedToast: 'صارف "{name}" کو حذف کر دیا گیا۔',
      ownerUsersLocalNote: 'نوٹ: صارف اکاؤنٹس اور منظوریاں اس براؤزر (localStorage) میں محفوظ رہتی ہیں۔ پاس ورڈ محفوظ ہیش کی صورت میں رکھے جاتے ہیں۔',
      toastSignedUp: 'اکاؤنٹ بن گیا! خوش آمدید، {name}۔',
      toastLoggedIn: 'دوبارہ خوش آمدید، {name}!',
      toastLoggedOut: 'کامیابی سے لاگ آؤٹ ہو گئے۔',
    },
    uiExtra: {
      toastOwnerUnlocked: 'اونر پینل کامیابی سے کھل گیا!',
      toastOwnerLoggedOut: 'اونر پینل لاک اور لاگ آؤٹ کر دیا گیا۔',
      toastMasterUnlocked: 'ماسٹر کوڈ سے پوری ویب سائٹ اور اونر پینل ان لاک ہو گیا!',
      toastSiteUnlocked: 'ویب سائٹ کامیابی سے ان لاک ہو گئی!',
      toastCalendarLocked: 'کیلنڈر لاک کر دیا گیا۔ دوبارہ کھولنے کے لیے Access Code درج کریں۔',
      toastTestLockScreen:
        'لاک اسکرین دیکھنے کے لیے سیشن لاک کر دیا گیا۔ اونر پینل کے لیے ماسٹر کوڈ یا /?owner=true استعمال کریں۔',
      toastShareCopied: 'کیلنڈر شیئر لنک اور پیغام کاپی ہو گیا!',
      toastDemoStarted: 'فری ڈیمو موڈ فعال ہے — Export، Print اور Copy بند ہیں۔',
      toastEnterNewCode: 'نیا Access Code درج کریں یا واٹس ایپ پر رابطہ کریں۔',
      toastLocationSet: 'مقام سیٹ ہو گیا: {name} ({rule})',
      toastGpsDetected: 'GPS مقام مل گیا',
      toastAutoTimezone: 'خودکار ٹائم زون مقام',
      fontSizeControlTitle: 'فونٹ سائز کنٹرول',
      resetFontsBtn: 'فونٹ ری سیٹ',
      fontGregorian: 'انگریزی تاریخ',
      fontBengali: 'بنگالی تاریخ',
      fontHijri: 'ہجری تاریخ',
      fontWeekday: 'دنوں کے نام',
      fontHoliday: 'تعطیل کا نام',
      templateMatchTitle: 'ٹیمپلیٹ ڈیزائن میچ',
      resetDefaultBtn: 'ڈیفالٹ پر ری سیٹ',
      uploadTemplateBtn: 'ٹیمپلیٹ تصویر اپ لوڈ',
      analyzingBtn: 'تجزیہ جاری ہے...',
      templateUploadHint: 'JPG/PNG ریفرنس کیلنڈر سے رنگ اور اسٹائل میچ کریں',
      templateEmptyHint:
        'کسی بھی کیلنڈر کی تصویر اپ لوڈ کریں تاکہ ہیڈر، بارڈر، بیک گراؤنڈ اور ٹیکسٹ رنگ خود بخود میچ ہو جائیں۔',
      templateAnalyzedPrefix: 'ٹیمپلیٹ میچ ہو گیا:',
      templateAnalyzeError: 'ٹیمپلیٹ تصویر کا تجزیہ نہیں ہو سکا۔',
      bgOpacityLabel: 'بیک گراؤنڈ شفافیت',
      headerStyleSolid: 'سالڈ',
      headerStyleTinted: 'ہلکا رنگ',
      headerStyleMinimal: 'سادہ',
      borderStyleSharp: 'تیز کنارے',
      borderStyleRounded: 'گول کنارے',
      borderStyleCard: 'کارڈ',
      fontStyleSans: 'سانس',
      fontStyleSerif: 'سیرف',
      fontStyleDisplay: 'ڈسپلے',
      colorHeader: 'ہیڈر',
      colorAccent: 'نمایاں رنگ',
      colorBorder: 'بارڈر',
      colorBg: 'پس منظر',
      paletteLabel: 'پیلٹ',
      alignPrefix: 'سمت:',
      exportModalTitle: 'وال کیلنڈر ایکسپورٹ اور پرنٹ',
      exportModalDesc:
        'PDF، PNG، SVG، Print اور Excel کے لیے لے آؤٹ، دنوں کے نام کی جگہ اور سمت کا لائیو پری ویو۔',
      calendarStyleLabel: 'کیلنڈر اسٹائل',
      exportRangeLabel: 'ایکسپورٹ رینج',
      exportRangeMonthly: '1 مہینہ ({month})',
      exportRangeAnnual: '12 مہینے ({year})',
      holidaysAdminTitle: 'تعطیلات اور تقریبات ({year})',
      holidaysAdminDesc:
        'اسلامی (سبز) اور سرکاری تعطیلات (سرخ) کی درست انگریزی و ہجری تاریخیں۔ ہجری آفسیٹ بدلنے سے تمام اسلامی تاریخیں خود بخود اپڈیٹ ہو جاتی ہیں۔',
      yearLabel: 'سال:',
      hijriOffsetLabel: 'چاند رویت آفسیٹ:',
      addHolidayBtn: 'تعطیل / تقریب شامل کریں',
      backupJsonBtn: 'بیک اپ JSON',
      importJsonBtn: 'امپورٹ JSON',
      resetDefaultsBtn: 'ڈیفالٹ ری سیٹ',
      islamicCountLabel: 'اسلامی',
      nonIslamicCountLabel: 'دیگر سرکاری تعطیلات',
      titleSecondaryLabel: 'ثانوی عنوان (اختیاری)',
      titleSecondaryPh: 'مثلاً افطار محفل',
      publicHolidayToggleDesc: 'سرکاری تعطیل کے طور پر نشان زد کریں (اسلامی سبز، دیگر سرخ)',
      catLabelIslamic: 'اسلامی',
      catLabelBengali: 'بنگالی تہوار',
      catLabelNational: 'قومی',
      catLabelHoliday: 'سرکاری تعطیل',
      catLabelPersonal: 'ذاتی',
      badgeIslamic: 'اسلامی تعطیل',
      badgeNonIslamic: 'سرکاری تعطیل',
      bnDayLabel: 'بنگالی دن',
      bnMonthLabel: 'بنگالی مہینہ',
      bnYearLabel: 'بنگالی سال',
      hijriEraSuffix: 'ھ',
      ramadanTitleFallback: 'رمضان سحر و افطار ٹائم ٹیبل',
      ramadanTotalDays: 'کل',
      ramadanDaysUnit: 'دن',
      ramadanFirstSehri: 'پہلا روزہ سحری',
      ramadanFirstIftar: 'پہلا روزہ افطار',
      ramadanLastSehri: 'آخری روزہ سحری',
      ramadanLastIftar: 'آخری روزہ افطار',
      ramadanCalcMethod: 'طریقۂ حساب',
      ramadanSehriBuffer: 'سحری احتیاط (منٹ)',
      ramadanIftarBuffer: 'افطار احتیاط (منٹ)',
      ramadanStartAdjust: 'رمضان آغاز (رویت ہلال)',
      ramadanCopyBnBtn: 'بنگالی شیڈول کاپی کریں',
      ramadanCopiedBnBtn: 'بنگالی کاپی ہو گیا',
      ramadanCopyEnBtn: 'انگریزی ٹیبل کاپی کریں',
      ramadanCopiedEnBtn: 'انگریزی کاپی ہو گیا',
      ramadanCopyArBtn: 'عربی ٹیبل کاپی کریں',
      ramadanCopiedArBtn: 'عربی کاپی ہو گیا',
      ramadanCopyWaBtn: 'واٹس ایپ ٹیکسٹ کاپی',
      ramadanCopiedWaBtn: 'واٹس ایپ کاپی ہو گیا',
      ramadanCopyAshraBtn: 'یہ 10 دن کاپی کریں',
      ramadanCopiedShort: 'کاپی ہو گیا',
      ramadanShabeQadr: 'شب قدر',
      ramadanWarningNote:
        'تنبیہ: مقامی مسجد یا چاند رویت کے اعلان کے مطابق 1–2 منٹ یا 1 دن کا فرق ممکن ہے۔ اوپر کی سیٹنگز سے اسے درست کر سکتے ہیں۔',
      ramadanToastCopiedBn: 'رمضان بنگالی شیڈول کاپی ہو گیا۔',
      ramadanToastCopiedEn: 'رمضان انگریزی ٹیبل کاپی ہو گیا۔',
      ramadanToastCopiedAr: 'رمضان عربی ٹیبل کاپی ہو گیا۔',
      ramadanToastCopiedWa: 'واٹس ایپ کے لیے رمضان شیڈول کاپی ہو گیا!',
      ramadanToastGps: 'GPS مقام کے مطابق سحر و افطار کے اوقات اپڈیٹ ہو گئے ({coords})۔',
      ramadanGpsLabel: 'آپ کا GPS مقام ({coords})',
      ramadanGroupWb: 'مغربی بنگال اور بھارت',
      ramadanGroupBd: 'بنگلہ دیش',
      ramadanGroupSa: 'سعودی عرب',
      ramadanGroupGulf: 'متحدہ عرب امارات و خلیج',
      ramadanGroupPk: 'پاکستان',
      coursesSeparatePc: 'ہر طالب علم کے لیے علیحدہ کمپیوٹر',
      coursesCertificate: 'کورس کی تکمیل پر سرٹیفکیٹ',
      websiteFreeDesignsUnlocked: '{count} ڈیزائن مفت ان لاک',
      websiteAllDesignsNote:
        'اس ویب سائٹ کی خریداری کے ساتھ تمام ڈیزائن مفت ملتے ہیں اور اپنی مرضی سے فری یا پیڈ سیٹ کر سکتے ہیں۔',
      websiteSelectedDesignsNote:
        'منتخب ڈیزائن پیک مفت شامل ہیں اور فری/پیڈ کنٹرول دستیاب ہے۔',
      websiteVipActiveDesc:
        'آپ کا Website Buyer VIP Pass فعال ہے۔ ڈیزائن اسٹور سے تمام شامل ڈیزائن مفت ڈاؤن لوڈ کریں۔',
      websiteVipPromptPrefix: 'ویب سائٹ خریدار VIP کوڈ سے تمام ڈیزائن مفت ان لاک کریں',
      websiteDemoCodeLabel: 'ڈیمو کوڈ:',
      errMasterFillAll: 'براہ کرم تینوں خانے پُر کریں۔',
      errMasterWrongCurrent: 'موجودہ ماسٹر کوڈ درست نہیں ہے۔',
      errMasterMinLen: 'نیا ماسٹر کوڈ کم از کم 4 حروف کا ہونا چاہیے۔',
      errMasterMismatch: 'نیا کوڈ اور کنفرم کوڈ میل نہیں کھاتے۔',
      errMasterSame: 'نیا کوڈ موجودہ کوڈ سے مختلف ہونا چاہیے۔',
    },
  },
  ar: {
    nav: {
      home: 'الرئيسية',
      designs: 'التصاميم',
      website: 'شراء الموقع',
      courses: 'الدورات',
      calendar: 'التقويم',
      cart: 'السلة',
      owner: 'لوحة المالك',
    },
    common: {
      backToHome: 'العودة للرئيسية',
      goHomeReset: 'الرئيسية / إعادة تعيين',
      home: 'الرئيسية',
      whatsapp: 'واتساب',
      mob: 'جوال',
      or: 'أو',
      free: 'مجاني',
      paid: 'مدفوع',
      all: 'الكل',
      open: 'فتح',
      close: 'إغلاق',
      copy: 'نسخ',
      copied: 'تم النسخ',
      share: 'مشاركة',
      print: 'طباعة',
      export: 'تصدير',
      unlock: 'فتح القفل',
      save: 'حفظ',
      edit: 'تعديل',
      delete: 'حذف',
      cancel: 'إلغاء',
      details: 'التفاصيل',
      language: 'اللغة',
      addToCart: 'أضف إلى السلة',
      inCart: 'في السلة',
      downloadFree: 'تحميل مجاني',
      buyAdd: 'شراء / إضافة',
      tryFreeDemo: 'تجربة العرض المجاني',
      buyFullAccess: 'شراء الوصول الكامل',
      enterAccessCode: 'إدخال رمز الوصول',
    },
    accessGate: {
      proStudio: 'استوديو التقويم الاحترافي',
      leftSubtitle: 'مولد تقويم إسلامي وبنغالي وإنجليزي جاهز للطباعة.',
      features: [
        'تقويم إنجليزي وبنغالي وهجري دقيق حسب الموقع الجغرافي',
        'قاعدة بيانات كاملة للعطلات الإسلامية والرسمية بالتواريخ',
        'جدول إمساكية رمضان للسحور والإفطار مع النسخ والتصدير لإكسل',
        'التحكم في أحجام الخطوط ومطابقة ألوان القوالب الجاهزة',
        'دعم التصدير إلى PDF و PNG و SVG (CorelDRAW) والطباعة و Excel',
      ],
      privateTitle: '{center} — موقع خاص',
      calendarLockedTitle: 'أداة التقويم مقفلة',
      privateDesc: '{center} — هذا الموقع خاص. أدخل رمز الوصول للدخول.',
      calendarLockedDesc: 'أدخل رمز الوصول لاستخدام أداة التقويم أو قم بشراء الباقة.',
      suspendedTitle: 'تم إيقاف الوصول مؤقتاً',
      suspendedAlert:
        'تم تعليق وصولك إلى التقويم مؤقتاً. لإعادة التفعيل يرجى التواصل عبر واتساب: {phone}.',
      useAnotherCode: 'استخدام رمز آخر',
      inputLabel: 'أدخل رمز الوصول',
      unlockBtn: 'فتح التقويم',
      buyOnWhatsApp: 'الشراء عبر واتساب ({phone})',
      tryFreeDemo: 'تجربة العرض المجاني',
      savedNote: 'بعد إدخال الرمز الصحيح سيتم حفظه تلقائياً في هذا المتصفح.',
      errEmpty: 'يرجى إدخال رمز الوصول الخاص بك.',
      errInvalid: 'رمز وصول غير صحيح! يرجى التحقق من الرمز أو طلبه عبر واتساب.',
      errSuspended:
        'تم تعليق وصولك إلى التقويم مؤقتاً. لإعادة التفعيل يرجى التواصل عبر واتساب: {phone}.',
    },
    demo: {
      bannerText: 'وضع العرض التجريبي نشط — احصل على رمز الوصول للتصدير الكامل بدون علامة مائية',
      modalTitle: 'النسخة الكاملة مطلوبة',
      blockedPrefix: 'مغلق في الوضع التجريبي:',
      modalMain: 'لشراء النسخة الكاملة تواصل عبر واتساب: 9153308908',
      modalDetail:
        'يمكنك في الوضع التجريبي تجربة تغيير الشهر والسنة واللغة وحجم الخطوط والقوالب والعطلات. احصل على رمز وصول كامل لفتح التصدير والطباعة والنسخ بدون علامة مائية.',
      buyBtn: 'شراء النسخة الكاملة (واتساب: {phone})',
      continueDemo: 'متابعة العرض التجريبي',
    },
    ownerLogin: {
      title: 'دخول لوحة المالك',
      subtitle: '{center} · بوابة المالك السرية',
      desc: 'للمالك فقط. أدخل الرمز الرئيسي لفتح لوحة المالك.',
      codeLabel: 'رمز المالك الرئيسي',
      codePlaceholder: 'أدخل الرمز الرئيسي',
      openBtn: 'فتح لوحة المالك',
      backBtn: 'رجوع',
      errEmpty: 'يرجى إدخال رمز المالك الرئيسي.',
      errInvalid: 'رمز رئيسي غير صحيح! المالك فقط يمكنه الدخول.',
    },
    ownerPanel: {
      eyebrow: 'استوديو تخصيص المالك',
      title: 'لوحة التحكم في التصاميم والموقع والدورات (مجاني / مدفوع)',
      subtitle:
        'يمكنك تحويل أي تصميم أو ميزة أو دورة بين مجاني ومدفوع وإدارة مفاتيح الترخيص بسهولة.',
      vipOn: 'وضع VIP: مفعّل',
      vipPreview: 'معاينة وضع VIP',
      backupJson: 'نسخ احتياطي JSON',
      restore: 'استعادة',
      logout: 'قفل / خروج المالك',
      tabLicense: 'وصول التقويم / مفاتيح الترخيص',
      tabDesigns: 'التصاميم',
      tabWebsite: 'باقة الموقع وقواعد VIP',
      tabCourses: 'الدورات',
      tabProfile: 'اسم المركز والهاتف',
      demoCardTitle: 'تفعيل الوضع التجريبي (معاينة مجانية)',
      demoCardDesc: 'السماح للزوار بمعاينة التقويم بعلامة مائية مع إغلاق التصدير والنسخ.',
      copyDemoLink: 'نسخ رابط التجربة',
      shareDemoWhatsApp: 'مشاركة التجربة عبر واتساب',
      masterCodeTitle: 'رمز المالك الرئيسي',
      thisBrowserUnlocked: 'هذا المتصفح: مفتوح',
      thisBrowserLocked: 'هذا المتصفح: مقفل',
      unlockForMe: 'فتح لي',
      testLockScreen: 'اختبار شاشة القفل',
      securityTitle: 'الأمان والرمز الرئيسي (تغيير رمز المالك)',
      securityDesc: 'بعد تغيير الرمز يتوقف الرمز القديم فوراً عن العمل.',
      showCodes: 'إظهار الرموز',
      hideCodes: 'إخفاء الرموز',
      currentMasterLabel: 'الرمز الرئيسي الحالي',
      newMasterLabel: 'الرمز الرئيسي الجديد',
      confirmMasterLabel: 'تأكيد الرمز الجديد',
      updateMasterBtn: 'تحديث الرمز الرئيسي',
      resetDefaultCode: 'إعادة للرمز الافتراضي',
      addNewDesign: 'إضافة تصميم جديد للمتجر',
      websitePkgTitle: 'سعر باقة الموقع الرئيسية وقواعد VIP',
      websiteAddonsTitle: 'خيارات تخصيص الموقع (مجاني / مدفوع)',
      addNewCourse: 'إضافة دورة حاسوب جديدة',
      centerNameLabel: 'اسم المركز / الموقع',
      directorNameLabel: 'اسم المدير / المالك',
      secretOwnerLink: 'رابط المالك السري:',
      publicAccessTitle: 'الوصول العام (مجاني / مقفل)',
      publicAccessDesc: 'التبديل بين القفل الخاص والوصول المجاني للجميع.',
      copyPublicShareLink: 'نسخ رابط المشاركة العام',
      generateKeyTitle: 'إنشاء مفتاح ترخيص جديد للمشتري',
      disableAllUsers: 'تعطيل الجميع',
      enableAllUsers: 'تفعيل الجميع',
    },
    calendar: {
      subMonthly: 'شهري',
      subAnnual: '١٢ شهراً',
      subRamadan: 'رمضان',
      subConverter: 'محول التاريخ',
      subEvents: 'المناسبات',
      modeAll: 'الثلاثة معاً',
      modeEnglish: 'English',
      modeBengali: 'বাংলা',
      modeArabic: 'العربية',
      lockChangeCode: 'قفل / تغيير الرمز',
      exportBtn: 'تصدير Excel / PDF / SVG',
      locationLabel: 'الموقع للتاريخ البنغالي والهجري:',
      detecting: 'جاري البحث...',
      myLocation: 'موقعي الحالي',
      customOffsetActive: '(إزاحة مخصصة مفعلة)',
      today: 'اليوم',
      settings: 'الإعدادات',
      bengaliSystem: 'نظام التقويم البنغالي',
      bengaliOffset: 'تعديل التاريخ البنغالي',
      hijriSystem: 'طريقة حساب الهجري',
      hijriOffset: 'تعديل رؤية الهلال',
      weekendStart: 'عطلة الأسبوع وبدايته',
      designControls: 'عناصر تصميم وتخطيط التقويم',
      pageLayout: 'اتجاه الصفحة',
      portrait: 'عمودي',
      landscape: 'أفقي',
      dayNamePos: 'موضع أسماء الأيام',
      top: 'أعلى',
      side: 'جانبي',
      langDir: 'اتجاه اللغة',
      auto: 'تلقائي',
      manual: 'يدوي',
      sideAlign: 'محاذاة الجانب',
      left: 'يسار',
      right: 'يمين',
      dateKey: 'دليل الألوان:',
      islamicHoliday: 'عطلة إسلامية (أخضر)',
      nonIslamicHoliday: 'عطلات أخرى (أحمر)',
      otherHolidayWeekend: 'عطلات أخرى / نهاية الأسبوع (أحمر)',
      addEvent: 'إضافة مناسبة',
      addHoliday: '+ إضافة عطلة',
      gregorian: 'ميلادي',
      bengali: 'بنغالي',
      hijri: 'هجري',
      scheduledEvents: 'المناسبات المجدولة',
      noEventsDate: 'لا توجد مناسبات أو عطلات في هذا التاريخ.',
      holidaysTitle: 'العطلات',
      holidaysSubtitle: 'قائمة عطلات الشهر (التاريخ، اليوم والتصنيف)',
      noHolidaysMonth: 'لا توجد عطلات مجدولة في هذا الشهر.',
      colDateDay: 'التاريخ واليوم',
      colHolidayName: 'اسم العطلة والتصنيف',
      colEdit: 'تعديل',
      publicHoliday: 'عطلة رسمية',
      observancesIndex: 'فهرس العطلات والمناسبات السنوية',
      searchHolidays: 'ابحث عن عطلة...',
      catAll: 'الكل',
      catIslamic: 'إسلامي',
      catBengali: 'بنغالي',
      catNational: 'وطني',
      catPersonal: 'خاص',
      noMatchingObservances: 'لم يتم العثور على نتائج مطابقة.',
      colCalendarDate: 'التاريخ',
      colIsoDate: 'تاريخ ISO',
      colEvent: 'العطلة / المناسبة',
      colType: 'النوع',
      copyBn: 'نسخ التواريخ البنغالية',
      copyEn: 'نسخ التواريخ الإنجليزية',
      copyAr: 'نسخ التواريخ العربية',
      copiedBn: 'تم نسخ البنغالية',
      copiedEn: 'تم نسخ الإنجليزية',
      copiedAr: 'تم نسخ العربية',
      ramadanBannerTag: 'إمساكية رمضان ومواقيت السحور والإفطار',
      ramadanPlaceLabel: 'الموقع:',
      ramadanSelectCity: 'اختر المدينة / المنطقة:',
      ramadanMyGps: 'موقعي عبر GPS',
      ramadanAdjustBtn: 'تعديل الدقائق والهلال',
      ramadanRoza: 'رمضان',
      ramadanGregDate: 'التاريخ الميلادي',
      ramadanBnDate: 'التاريخ البنغالي',
      ramadanDay: 'اليوم',
      ramadanSehri: 'الإمساك / السحور',
      ramadanSunrise: 'الشروق',
      ramadanIftar: 'الإفطار',
      ramadanDuration: 'مدة الصيام',
      converterTitle: 'محول التاريخ الثلاثي',
      converterReset: 'إعادة لليوم',
      converterFromGreg: 'من الميلادي',
      converterFromBn: 'من البنغالي',
      converterFromHijri: 'من الهجري',
      converterOpenMonthly: 'فتح في العرض الشهري',
      converterObservances: 'المناسبات في هذا التاريخ',
      converterNoEvents: 'لا توجد عطلات أو مناسبات في هذا التاريخ.',
      converterSeason: 'الفصل',
    },
    store: {
      heroTitle: 'تصاميم جاهزة للطباعة، موقع تقويم وتدريب حاسوب',
      exploreDesigns: 'استكشف متجر التصاميم',
      buyThisWebsite: 'اشترِ هذا الموقع',
      openCalendarTool: 'فتح أداة التقويم',
      statDesigns: 'حزمة تصميم جاهزة',
      statCourses: 'دورات حاسوب احترافية',
      statFreeDesigns: 'تصاميم لمشتري الموقع',
      featuredEyebrow: 'متجر التصاميم',
      featuredTitle: 'تصاميم تقويم وملصقات وبطاقات جاهزة للطباعة',
      viewAllDesigns: 'عرض جميع التصاميم ({count})',
      vipBannerEyebrow: 'امتلك هذا الموقع الكامل',
      vipBannerNote:
        'مخصص باسمك واسم مركزك ورقم هاتفك وواتساب مع تحكم كامل في خيارات المجاني والمدفوع.',
      completeSetup: 'إعداد كامل',
      allDesignsFreeBadge: 'جميع التصاميم مجانية',
      customizeOrderBtn: 'تخصيص وطلب الموقع',
      coursesEyebrow: 'الدورات والتسجيل',
      coursesTitle: 'تدريب عملي تطبيقي في الحاسوب والتصميم',
      viewFullCoursesBtn: 'عرض تفاصيل الدورات والمنهج الكامل',
      designsTitle: 'جميع مجموعات التصاميم الجاهزة للطباعة',
      designsSubtitle: 'اشترِ أي تصميم مباشرة أو احصل على جميع التصاميم مجاناً مع باقة الموقع.',
      searchDesigns: 'ابحث عن CDR، تقويم، ملصق...',
      noDesignsMatch: 'لا توجد تصاميم مطابقة لبحثك.',
      vipActiveTitle: 'تصريح VIP مفعل',
      vipActiveDesc: 'يمكنك الآن تحميل جميع التصاميم المشمولة مجاناً.',
      vipPromoBtn: 'جميع التصاميم مجانية مع الموقع — عرض التفاصيل',
      editableFormats: 'الصيغ القابلة للتعديل',
      printSpecs: 'مواصفات الطباعة',
      websitePkgHeroEyebrow: 'باقة الموقع + وصول VIP للتصاميم',
      websitePriceLabel: 'سعر الموقع',
      websiteVipTitle: 'تصريح VIP لمشتري الموقع',
      websiteCustomizeTitle: 'خيارات التخصيص (مجاني ومدفوع)',
      websiteOrderTitle: 'اطلب الموقع باسمك',
      websiteOrderBtn: 'اطلب الموقع عبر واتساب ({phone})',
      yourName: 'الاسم الكامل *',
      yourCenter: 'اسم المركز / المطبعة / المتجر',
      mobileWhatsApp: 'رقم الجوال / واتساب *',
      customNotes: 'متطلبات إضافية (اختياري)',
      websiteBase: 'الباقة الأساسية للموقع',
      selectedCustomizations: 'التخصيصات المختارة',
      totalEstimate: 'الإجمالي التقديري',
      coursesHeroTitle: 'المنهج الكامل لدورات الحاسوب والتصميم الجرافيكي',
      coursesHeroDesc: 'تدريب عملي بجهاز مستقل لكل طالب.',
      enrollBtn: 'التسجيل / استفسار',
      whatYouWillLearn: 'ماذا ستتعلم',
      softwareTools: 'البرامج والأدوات',
      careerOutcomes: 'المهارات والمستقبل المهني',
      cartTitle: 'سلة التصاميم',
      cartEmpty: 'سلة التصاميم فارغة',
      cartEmptySub: 'اختر التصاميم التي تعجبك من متجر التصاميم.',
      totalPayable: 'الإجمالي المستحق',
      orderViaWhatsApp: 'الطلب عبر واتساب ({phone})',
    },
    ownerExtra: {
      activeKeysLabel: 'الرموز النشطة: {active} / {total}',
      freeModeOn: 'الوضع المجاني: نشط',
      lockedModeOn: 'وضع القفل: نشط',
      demoModeOn: 'الوضع التجريبي: نشط',
      demoModeOff: 'الوضع التجريبي: متوقف',
      demoLocksNote: 'التصدير والطباعة والنسخ مغلقة',
      buyerNamePlaceholder: 'اسم المشتري *',
      buyerPhonePlaceholder: 'واتساب / الهاتف (مثال 9876543210)',
      notePlaceholder: 'ملاحظة (مثال: سنة واحدة / مدفوع ₹299)',
      generateCodeBtn: 'إنشاء رمز وصول جديد',
      generatedKeysTitle: 'مفاتيح الترخيص المنشأة ({count})',
      generatedKeysDesc: 'انسخ أو أرسل عبر واتساب أو فعّل/عطّل أو احذف أي رمز بنقرة واحدة.',
      searchPlaceholder: 'ابحث بالاسم أو الهاتف أو الرمز...',
      emptyNoKeys: 'لم يتم إنشاء أي رموز وصول للمشترين بعد.',
      emptyNoMatch: 'لا توجد رموز مطابقة للبحث.',
      emptyHint: 'استخدم النموذج أعلاه لإدخال اسم المشتري ورقم هاتفه وإنشاء رمز جديد.',
      colCode: 'رمز الوصول',
      colBuyerPhone: 'المشتري / الهاتف',
      colStatus: 'الحالة',
      colActions: 'الإجراءات',
      statusOn: 'ON · نشط',
      statusOff: 'OFF · محظور',
      toggleOffTitle: 'انقر للإيقاف (حظر)',
      toggleOnTitle: 'انقر للتفعيل',
      noPhoneAdded: 'لم يتم إضافة هاتف',
      shareLinkBtn: 'مشاركة الرابط',
      sendWhatsAppBtn: 'إرسال عبر واتساب',
      statusCustomMaster: 'الحالة: الرمز الرئيسي المخصص نشط (تم تعطيل الرمز الافتراضي).',
      statusDefaultMaster: 'الحالة: الرمز الرئيسي الافتراضي نشط.',
      confirmResetMasterPrompt: 'إعادة ضبط الرمز الرئيسي إلى الافتراضي ({code})؟',
      confirmResetMasterYes: 'نعم، إعادة ضبط',
      staticNotePrefix: 'ملاحظة:',
      staticNoteBody:
        'يعمل نظام مفاتيح الترخيص داخل localStorage في المتصفح دون الحاجة لخادم أو قاعدة بيانات. استخدم زر Backup JSON بانتظام لحفظ نسخة احتياطية.',
      toastCopiedCode: 'تم نسخ الرمز: {code}',
      toastCopiedShareLink: 'تم نسخ رابط مشاركة التقويم المغلق والرسالة!',
      toastCopiedDemoLink: 'تم نسخ رابط العرض التجريبي والرسالة!',
      toastCopiedBuyerLink: 'تم نسخ الرابط ورمز الوصول لـ {name}!',
      toastCopiedMaster: 'تم نسخ الرمز الرئيسي: {code}',
      toastCopyFailed: 'تعذر النسخ تلقائياً، يرجى النسخ يدوياً.',
      toastEnterBuyerName: 'يرجى إدخال اسم المشتري.',
      toastGeneratedCode: 'تم إنشاء رمز وصول جديد: {code}',
      toastKeyOff: 'تم إيقاف وصول التقويم لـ {name} ({code}).',
      toastKeyOn: 'تم تفعيل وصول التقويم لـ {name} ({code}).',
      toastAllOn: 'تم تفعيل وصول التقويم لجميع المشترين ({count}).',
      toastAllOff: 'تم إيقاف وصول جميع المشترين ({count}). يبقى رمزك الرئيسي نشطاً.',
      toastMasterError: 'تعذر تحديث الرمز الرئيسي.',
      toastMasterUpdated: 'تم تحديث الرمز الرئيسي للمالك بنجاح.',
      toastMasterReset: 'تمت إعادة ضبط الرمز الرئيسي إلى الافتراضي ({code}).',
      toastDeletedCode: 'تم حذف {code}.',
      toastFreeOn: 'التقويم الآن مجاني ومفتوح للجميع.',
      toastLockOn: 'تم تفعيل قفل التقويم (يتطلب رمز وصول).',
      toastDemoOn: 'تم تفعيل الوضع التجريبي.',
      toastDemoOff: 'تم إيقاف الوضع التجريبي.',
      toastDeviceUnlocked: 'تم فتح التقويم على هذا المتصفح.',
      toastDeviceLockedPreview: 'تم إعادة ضبط جلسة المتصفح لمعاينة شاشة القفل.',
      designTitleEnPh: 'عنوان التصميم (بالإنجليزية) *',
      designTitleBnPh: 'عنوان ثانوي (اختياري)',
      designDescPh: 'وصف مختصر لحزمة التصميم...',
      designUrlPh: 'رابط Google Drive / الملف (اختياري)',
      addDesignBtn: 'إضافة تصميم',
      addonTitleEnPh: 'خيار تخصيص جديد (بالإنجليزية) *',
      addonTitleBnPh: 'اسم ثانوي (اختياري)',
      addOptionBtn: 'إضافة خيار',
      courseTitleEnPh: 'اسم الدورة (بالإنجليزية) *',
      courseTitleBnPh: 'اسم ثانوي (اختياري)',
      courseDurationPh: 'المدة (مثال: 6 أشهر)',
      courseToolsPh: 'البرامج (مفصولة بفاصلة)',
      courseTopicsPh: 'المواضيع (مفصولة بفاصلة)',
      addCourseBtn: 'إضافة دورة',
      colDesign: 'التصميم',
      colFreePaid: 'مجاني / مدفوع',
      colPrice: 'السعر (₹)',
      colVipFree: 'مجاني لمشتري الموقع؟',
      colAction: 'الإجراء',
      freeInVip: 'مجاني في VIP',
      paidSeparately: 'مدفوع منفصلاً',
      websiteStatusLabel: 'حالة الموقع',
      websitePriceLabel: 'سعر الموقع (₹)',
      vipCodeLabel: 'رمز VIP لمشتري الموقع',
      allDesignsFreeLabel: 'جميع التصاميم مجانية لمشتري الموقع',
      directorSubtitleLabel: 'المسمى الوظيفي للمدير',
      mobileWhatsAppLabel: 'رقم الجوال والواتساب',
      centerTaglineLabel: 'وصف المركز (لغة محلية)',
      autoSaveNote: 'يتم حفظ جميع التغييرات تلقائياً في متصفحك.',
      resetCatalogBtn: 'إعادة ضبط إلى القائمة الافتراضية',
      toastResetCatalog: 'تمت إعادة ضبط بيانات الموقع إلى الافتراضي.',
      colFileCdr: 'الملف المصدري / CDR',
      changeImageBtn: 'تغيير الصورة',
      changeFileBtn: 'تغيير الملف / رابط CDR',
      uploadImageBtn: 'رفع صورة',
      uploadSourceFileBtn: 'رفع CDR / ملف',
      imageModalTitle: 'تحديث صورة معاينة التصميم',
      fileModalTitle: 'تحديث ملف CDR / المصدر أو رابط Drive',
      imageUrlPlaceholder: 'https://example.com/design-preview.jpg',
      driveLinkPlaceholder: 'https://drive.google.com/... (رابط Google Drive أو رابط مباشر)',
      driveLinkNote: 'ملاحظة: للملفات الكبيرة (أكبر من 2 ميجابايت)، يرجى الرفع إلى Google Drive ولصق الرابط هنا.',
      choosePresetLabel: 'أو اختر قالباً جاهزاً',
      orPasteImageUrl: 'أو الصق رابط صورة',
      currentFileLabel: 'الملف المرفق',
      noFileAttached: 'لا يوجد ملف مرفق',
      driveLinkAttached: 'رابط Drive مرفق',
      removeFileBtn: 'إزالة الملف',
      saveChangesBtn: 'حفظ التغييرات',
      cancelBtn: 'إلغاء',
      cdrAvailableBadge: 'صيغة CDR متوفرة',
      ownerOnlyNote: 'المالك المسجل دخوله فقط يمكنه تعديل صور التصاميم أو أسعارها أو ملفات CDR.',
      toastImageUpdated: 'تم تحديث صورة التصميم بنجاح.',
      toastFileUpdated: 'تم تحديث ملف المصدر / رابط CDR بنجاح.',
      toastFileRemoved: 'تمت إزالة الملف والرابط المرفق.',
      toastImageInvalid: 'يرجى اختيار صورة صالحة بصيغة JPG أو PNG أو WEBP.',
      toastFileTooLarge: 'حجم الملف أكبر من 2 ميجابايت. يرجى رفعه إلى Google Drive ولصق الرابط بدلاً من ذلك.',
      toastFileInvalidType: 'الصيغ المسموح بها: .cdr, .psd, .pdf, .zip, .ai, .eps',
      toastStorageFull: 'مساحة تخزين المتصفح ممتلئة! يرجى استخدام رابط Google Drive أو صورة أصغر.',
      toastUrlInvalid: 'يرجى إدخال رابط صالح يبدأ بـ https:// أو http://',
      toastOwnerOnlyBlocked: 'يلزم تسجيل دخول المالك لتعديل التصاميم.',
      toastDesignRemoved: 'تمت إزالة التصميم من المتجر.',
      toastDesignAdded: 'تمت إضافة "{title}" إلى متجر التصاميم.',
      formatsPlaceholder: 'الصيغ (CDR, PSD, PDF)',
      dimsPlaceholder: 'المقاس / المواصفات',
      pricePlaceholder: 'السعر (₹)',
      brandingCardTitle: 'اسم الموقع والعلامة التجارية',
      brandingCardDesc: 'أي تغيير هنا يُحدّث الشعار العلوي، عنوان تبويب المتصفح، شاشة القفل، العلامة المائية للتجربة، حقوق التذييل، رسائل الواتساب والمشاركة، وتصديرات التقويم تلقائياً.',
      websiteNameLabel: 'اسم الموقع / العلامة التجارية',
      websiteTitleLabel: 'اسم الموقع / عنوان المتصفح',
      websiteTitleHint: 'اترك عنوان المتصفح فارغاً لاستخدام اسم الموقع تلقائياً. يُحفظ في المتصفح.',
      saveBrandBtn: 'حفظ اسم الموقع',
      toastBrandSaved: 'تم تحديث اسم الموقع في جميع أنحاء الموقع بنجاح!',
      toastBrandEmpty: 'لا يمكن ترك اسم الموقع فارغاً.',
      brandingOwnerOnlyNote: 'المالك المسجل دخوله فقط يمكنه تغيير اسم الموقع والعلامة التجارية.',
    },
    banners: {
      tabBanners: 'كل البنرات وسلايدر الإعلانات',
      sliderTitle: 'سلايدر الإعلانات التلقائي للرئيسية',
      sliderSubtitle: 'بنر إعلاني متحرك تلقائياً أعلى الصفحة الرئيسية. يمكن للزوار المشاهدة والنقر فقط.',
      sliderStatusLabel: 'سلايدر الإعلانات',
      intervalLabel: 'سرعة التبديل',
      prevSlide: 'الشريحة السابقة',
      nextSlide: 'الشريحة التالية',
      goToSlide: 'الانتقال إلى الشريحة {num}',
      addNewSlideTitle: 'إضافة شريحة إعلان جديدة',
      addSlideBtn: 'إضافة شريحة إعلان',
      slideTitleLabel: 'عنوان الإعلان',
      slideSubtitleLabel: 'الوصف الفرعي / تفاصيل العرض',
      slideBtnTextLabel: 'نص الزر (مثل View Offer)',
      slideLinkTypeLabel: 'وجهة رابط الزر',
      slideExternalUrlLabel: 'رابط مخصص (https://...)',
      slideImageLabel: 'صورة الشريحة (JPG/PNG/WEBP)',
      overlayOpacityLabel: 'شفافية الطبقة العلوية',
      uploadImageBtn: 'رفع صورة',
      imageUrlPlaceholder: 'https://example.com/banner.jpg',
      presetLabel: 'قالب جاهز',
      editSlideBtn: 'تعديل',
      saveSlideBtn: 'حفظ الشريحة',
      deleteSlideBtn: 'حذف',
      moveUpBtn: 'تحريك للأعلى',
      moveDownBtn: 'تحريك للأسفل',
      noSlidesHint: 'لا توجد شرائح إعلانات بعد. أضف شريحة أعلاه أو أعد الضبط الافتراضي.',
      resetSlidesBtn: 'استعادة الشرائح الافتراضية',
      linkNone: 'بدون رابط',
      linkDesigns: 'متجر التصاميم',
      linkWebsite: 'شراء الموقع',
      linkCourses: 'الدورات',
      linkCalendar: 'أداة التقويم',
      linkWhatsapp: 'واتساب مباشر',
      linkExternal: 'رابط خارجي مخصص',
      pageBannersTitle: 'جميع بنرات الصفحات (للمالك فقط)',
      pageBannersSubtitle: 'تحكم بصورة كل بنر، العنوان، الوصف، نص الزر، شفافية الطبقة العلوية وحالة التشغيل بشكل منفصل.',
      bannerHomeHero: 'بنر الواجهة الرئيسية (Hero)',
      bannerDesigns: 'بنر متجر التصاميم',
      bannerWebsite: 'بنر باقة الموقع',
      bannerCourses: 'بنر الدورات',
      bannerCalendar: 'البنر العلوي للتقويم',
      bannerAccessGate: 'بنر شاشة القفل (Access Gate)',
      headingLabel: 'عنوان البنر',
      subtitleLabel: 'الوصف الفرعي للبنر',
      buttonTextLabel: 'نص الزر',
      defaultFallbackHint: 'اترك النص فارغاً لاستخدام النص الافتراضي باللغات الأربع تلقائياً.',
      saveBannerBtn: 'حفظ البنر',
      resetBannerBtn: 'إعادة ضبط البنر للافتراضي',
      visibleBadge: 'ON (ظاهر)',
      hiddenBadge: 'OFF (مخفي)',
      ownerOnlyBannerNote: 'المالك المسجل دخوله فقط يمكنه رفع البنرات أو تعديلها أو تشغيلها/إيقافها أو حذفها.',
      toastSlideAdded: 'تمت إضافة شريحة الإعلان الجديدة بنجاح.',
      toastSlideUpdated: 'تم تحديث شريحة الإعلان مباشرة.',
      toastSlideDeleted: 'تم حذف شريحة الإعلان.',
      toastSlidesReset: 'تمت استعادة الشرائح الافتراضية.',
      toastBannerSaved: 'تم تحديث البنر مباشرة في الموقع.',
      toastBannerReset: 'تمت إعادة ضبط البنر للافتراضي.',
      toastImageError: 'يرجى رفع صورة صالحة بصيغة JPG أو PNG أو WEBP.',
      toastExternalUrlInvalid: 'يرجى إدخال رابط صالح يبدأ بـ https:// أو http://',
      toastTitleRequired: 'يرجى إدخال عنوان الشريحة.',
    },
    paidDesignGate: {
      modalTitle: 'التصميم المدفوع وملف CDR مقفل',
      modalDesc: 'أدخل رمز وصول نشط لفتح التقويم وجميع تنزيلات التصاميم وملفات CDR المدفوعة، أو اشترِ التصميم عبر واتساب.',
      codeInputLabel: 'هل لديك رمز وصول (Access Code)؟',
      unlockBtn: 'فتح الوصول',
      buyOnWhatsAppBtn: 'اشترِ الآن عبر واتساب',
      addToCartBtn: 'أضف إلى السلة',
      downloadUnlockedBtn: 'تنزيل / CDR',
      cdrLockedBtn: 'تنزيل / CDR',
      unlockedBadge: 'مفتوح (Access Code)',
    },
    userAuth: {
      loginSignupBtn: 'تسجيل الدخول / حساب جديد',
      myAccountBtn: 'حسابي',
      logoutBtn: 'تسجيل الخروج',
      modalLoginTitle: 'تسجيل الدخول للحساب',
      modalSignupTitle: 'إنشاء حساب جديد',
      tabLogin: 'دخول',
      tabSignup: 'تسجيل',
      fullNameLabel: 'الاسم الكامل',
      fullNamePlaceholder: 'أدخل اسمك الكامل',
      contactLabel: 'رقم الهاتف أو البريد الإلكتروني',
      contactPlaceholder: 'مثال: 9876543210 أو name@email.com',
      passwordLabel: 'كلمة المرور',
      passwordPlaceholder: '6 أحرف على الأقل',
      loginSubmitBtn: 'تسجيل الدخول',
      signupSubmitBtn: 'إنشاء الحساب',
      switchToSignup: 'مستخدم جديد؟ أنشئ حساباً',
      switchToLogin: 'لديك حساب بالفعل؟ سجل الدخول',
      pendingApprovalNotice: 'يبقى التقويم والتصاميم المدفوعة (CDR) مقفلة بعد التسجيل حتى يوافق المالك (ON) أو تدخل رمز وصول نشطاً.',
      errNameRequired: 'يرجى إدخال اسمك الكامل (حرفان على الأقل).',
      errInvalidContact: 'يرجى إدخال رقم هاتف أو بريد إلكتروني صحيح.',
      errPasswordShort: 'يجب أن تكون كلمة المرور 6 أحرف على الأقل.',
      errDuplicateContact: 'يوجد حساب مسجل بهذا الهاتف أو البريد. يرجى تسجيل الدخول.',
      errUserNotFound: 'لم يتم العثور على حساب بهذا الهاتف أو البريد.',
      errWrongPassword: 'كلمة المرور غير صحيحة. حاول مرة أخرى.',
      errStorageFailed: 'تعذر حفظ بيانات الحساب في هذا المتصفح.',
      errCryptoUnavailable: 'تشفير كلمة المرور غير متاح في هذا المتصفح.',
      accountTitle: 'حسابي',
      memberSince: 'تاريخ الانضمام',
      accessStatusTitle: 'حالة الوصول الخاصة بك',
      calendarAccessLabel: 'الوصول إلى التقويم',
      paidDesignsAccessLabel: 'الوصول إلى التصاميم المدفوعة و CDR',
      statusApproved: 'مفعّل (ON)',
      statusLocked: 'مغلق (OFF)',
      accessCodeLabel: 'أدخل رمز الوصول (Access Code)',
      applyCodeBtn: 'تفعيل الرمز',
      requestWhatsAppBtn: 'طلب الوصول عبر واتساب ({phone})',
      activeCodeBadge: 'الرمز النشط: {code}',
      codeAppliedToast: 'تم تفعيل رمز الوصول! تم فتح التقويم والتصاميم المدفوعة.',
      loginPromptLink: 'لديك حساب؟ تسجيل الدخول / حساب جديد',
      ownerTabUsers: 'المستخدمون المسجلون',
      ownerUsersTitle: 'إدارة المستخدمين المسجلين والموافقات',
      ownerUsersDesc: 'تحكم بشكل مستقل في تفعيل أو إيقاف الوصول إلى التقويم والتصاميم المدفوعة (CDR) لكل مستخدم.',
      ownerUsersSearchPh: 'ابحث بالاسم أو الهاتف أو البريد...',
      ownerUsersEmpty: 'لا يوجد مستخدمون مسجلون بعد.',
      ownerUsersEmptyMatch: 'لا يوجد مستخدمون يطابقون البحث.',
      ownerColUser: 'المستخدم والتواصل',
      ownerColJoined: 'تاريخ التسجيل',
      ownerColCalendar: 'وصول التقويم',
      ownerColDesigns: 'وصول التصاميم المدفوعة',
      ownerColAction: 'إجراء',
      ownerDeleteUserBtn: 'حذف المستخدم',
      ownerDeleteConfirm: 'هل تريد حذف حساب "{name}"؟',
      ownerCalendarToggleToast: 'وصول التقويم للمستخدم {name}: {status}',
      ownerDesignsToggleToast: 'وصول التصاميم للمستخدم {name}: {status}',
      ownerUserDeletedToast: 'تم حذف المستخدم "{name}".',
      ownerUsersLocalNote: 'ملاحظة: تُحفظ حسابات المستخدمين والموافقات في هذا المتصفح (localStorage). وتُخزن كلمات المرور كرموز تجزئة مشفرة.',
      toastSignedUp: 'تم إنشاء الحساب! أهلاً بك، {name}.',
      toastLoggedIn: 'أهلاً بعودتك، {name}!',
      toastLoggedOut: 'تم تسجيل الخروج بنجاح.',
    },
    uiExtra: {
      toastOwnerUnlocked: 'تم فتح لوحة المالك بنجاح!',
      toastOwnerLoggedOut: 'تم قفل لوحة المالك وتسجيل الخروج.',
      toastMasterUnlocked: 'تم فتح الموقع ولوحة المالك بالرمز الرئيسي!',
      toastSiteUnlocked: 'تم فتح الموقع بنجاح!',
      toastCalendarLocked: 'تم قفل التقويم. أدخل رمز الوصول للفتح مجدداً.',
      toastTestLockScreen:
        'تم قفل الجلسة لمعاينة شاشة القفل. استخدم الرمز الرئيسي أو /?owner=true للعودة إلى لوحة المالك.',
      toastShareCopied: 'تم نسخ رابط مشاركة التقويم والرسالة!',
      toastDemoStarted: 'الوضع التجريبي نشط — التصدير والطباعة والنسخ مغلقة.',
      toastEnterNewCode: 'أدخل رمز وصول جديد أو تواصل عبر واتساب.',
      toastLocationSet: 'تم ضبط الموقع: {name} ({rule})',
      toastGpsDetected: 'تم تحديد موقع GPS',
      toastAutoTimezone: 'الموقع التلقائي حسب المنطقة الزمنية',
      fontSizeControlTitle: 'التحكم في حجم الخط',
      resetFontsBtn: 'إعادة ضبط الخطوط',
      fontGregorian: 'التاريخ الميلادي',
      fontBengali: 'التاريخ البنغالي',
      fontHijri: 'التاريخ الهجري',
      fontWeekday: 'أسماء الأيام',
      fontHoliday: 'نص العطلة',
      templateMatchTitle: 'مطابقة تصميم القالب',
      resetDefaultBtn: 'إعادة الافتراضي',
      uploadTemplateBtn: 'رفع صورة القالب',
      analyzingBtn: 'جاري التحليل...',
      templateUploadHint: 'مطابقة الألوان والنمط تلقائياً من صورة تقويم JPG/PNG',
      templateEmptyHint:
        'ارفع أي صورة تقويم لمطابقة ألوان الرأس والإطار والخلفية والنصوص تلقائياً.',
      templateAnalyzedPrefix: 'تمت مطابقة القالب:',
      templateAnalyzeError: 'تعذر تحليل صورة القالب المرفوعة.',
      bgOpacityLabel: 'شفافية الخلفية',
      headerStyleSolid: 'مصمت',
      headerStyleTinted: 'مظلل',
      headerStyleMinimal: 'بسيط',
      borderStyleSharp: 'حاد',
      borderStyleRounded: 'دائري',
      borderStyleCard: 'بطاقة',
      fontStyleSans: 'سانس',
      fontStyleSerif: 'سيريف',
      fontStyleDisplay: 'عريض',
      colorHeader: 'الرأس',
      colorAccent: 'مميز',
      colorBorder: 'الإطار',
      colorBg: 'الخلفية',
      paletteLabel: 'الألوان',
      alignPrefix: 'المحاذاة:',
      exportModalTitle: 'تصدير وطباعة تقويم الحائط',
      exportModalDesc:
        'خصص التصميم العمودي/الأفقي ومكان أسماء الأيام والمحاذاة مع معاينة مباشرة لـ PDF وPNG وSVG والطباعة وExcel.',
      calendarStyleLabel: 'نمط التقويم',
      exportRangeLabel: 'نطاق التصدير',
      exportRangeMonthly: 'شهر واحد ({month})',
      exportRangeAnnual: '12 شهراً ({year})',
      holidaysAdminTitle: 'العطلات والمناسبات ({year})',
      holidaysAdminDesc:
        'التواريخ الميلادية والهجرية الدقيقة للعطلات الإسلامية (أخضر) والرسمية (أحمر). تغيير تعديل الهجري يحدث جميع التواريخ تلقائياً.',
      yearLabel: 'السنة:',
      hijriOffsetLabel: 'تعديل رؤية الهلال:',
      addHolidayBtn: 'إضافة عطلة / مناسبة',
      backupJsonBtn: 'نسخ احتياطي JSON',
      importJsonBtn: 'استيراد JSON',
      resetDefaultsBtn: 'استعادة الافتراضي',
      islamicCountLabel: 'إسلامية',
      nonIslamicCountLabel: 'عطلات رسمية أخرى',
      titleSecondaryLabel: 'عنوان ثانوي (اختياري)',
      titleSecondaryPh: 'مثال: حفل إفطار',
      publicHolidayToggleDesc: 'تحديد كعطلة رسمية (الإسلامية بالأخضر والأخرى بالأحمر)',
      catLabelIslamic: 'إسلامي',
      catLabelBengali: 'مهرجان بنغالي',
      catLabelNational: 'وطني',
      catLabelHoliday: 'عطلة رسمية',
      catLabelPersonal: 'مخصص',
      badgeIslamic: 'عطلة إسلامية',
      badgeNonIslamic: 'عطلة رسمية',
      bnDayLabel: 'اليوم البنغالي',
      bnMonthLabel: 'الشهر البنغالي',
      bnYearLabel: 'السنة البنغالية',
      hijriEraSuffix: 'هـ',
      ramadanTitleFallback: 'جدول السحور والإفطار لشهر رمضان',
      ramadanTotalDays: 'الإجمالي',
      ramadanDaysUnit: 'يوماً',
      ramadanFirstSehri: 'سحور اليوم الأول',
      ramadanFirstIftar: 'إفطار اليوم الأول',
      ramadanLastSehri: 'سحور اليوم الأخير',
      ramadanLastIftar: 'إفطار اليوم الأخير',
      ramadanCalcMethod: 'طريقة الحساب',
      ramadanSehriBuffer: 'احتياط السحور (دقيقة)',
      ramadanIftarBuffer: 'احتياط الإفطار (دقيقة)',
      ramadanStartAdjust: 'تعديل بداية رمضان (الهلال)',
      ramadanCopyBnBtn: 'نسخ الجدول البنغالي',
      ramadanCopiedBnBtn: 'تم نسخ البنغالي',
      ramadanCopyEnBtn: 'نسخ الجدول الإنجليزي',
      ramadanCopiedEnBtn: 'تم نسخ الإنجليزي',
      ramadanCopyArBtn: 'نسخ بالعربية',
      ramadanCopiedArBtn: 'تم النسخ',
      ramadanCopyWaBtn: 'نسخ نص واتساب',
      ramadanCopiedWaBtn: 'تم النسخ',
      ramadanCopyAshraBtn: 'نسخ هذه 10 أيام',
      ramadanCopiedShort: 'تم النسخ',
      ramadanShabeQadr: 'ليلة القدر',
      ramadanWarningNote:
        'ملاحظة: قد يختلف التوقيت بمقدار 1–2 دقيقة أو يوم واحد حسب إعلان المسجد المحلي أو رؤية الهلال. استخدم أدوات التعديل أعلاه للضبط.',
      ramadanToastCopiedBn: 'تم نسخ جدول رمضان البنغالي.',
      ramadanToastCopiedEn: 'تم نسخ جدول رمضان بالإنجليزية.',
      ramadanToastCopiedAr: 'تم نسخ جدول رمضان بالعربية.',
      ramadanToastCopiedWa: 'تم نسخ جدول رمضان الجاهز لواتساب!',
      ramadanToastGps: 'تم تحديث مواقيت السحور والإفطار لموقعك ({coords}).',
      ramadanGpsLabel: 'موقع GPS الخاص بك ({coords})',
      ramadanGroupWb: 'البنغال الغربية والهند',
      ramadanGroupBd: 'بنغلاديش',
      ramadanGroupSa: 'المملكة العربية السعودية',
      ramadanGroupGulf: 'الإمارات والخليج',
      ramadanGroupPk: 'باكستان',
      coursesSeparatePc: 'جهاز حاسوب مستقل لكل طالب',
      coursesCertificate: 'شهادة معتمدة عند إتمام الدورة',
      websiteFreeDesignsUnlocked: 'تم فتح {count} تصاميم مجاناً',
      websiteAllDesignsNote:
        'شراء هذا الموقع يفتح جميع التصاميم مجاناً مع تحكم كامل بين المجاني والمدفوع.',
      websiteSelectedDesignsNote:
        'حزم التصاميم المحددة مشمولة مجاناً مع إمكانية التبديل بين المجاني والمدفوع.',
      websiteVipActiveDesc:
        'تصريح VIP لمشتري الموقع نشط. توجه إلى متجر التصاميم لتحميل جميع التصاميم مجاناً.',
      websiteVipPromptPrefix: 'يمكن لمشتري الموقع إدخال رمز VIP لفتح جميع التصاميم مجاناً',
      websiteDemoCodeLabel: 'رمز تجريبي:',
      errMasterFillAll: 'يرجى ملء الحقول الثلاثة.',
      errMasterWrongCurrent: 'الرمز الرئيسي الحالي غير صحيح.',
      errMasterMinLen: 'يجب أن يتكون الرمز الجديد من 4 أحرف على الأقل.',
      errMasterMismatch: 'الرمز الجديد وتأكيد الرمز غير متطابقين.',
      errMasterSame: 'يجب أن يختلف الرمز الجديد عن الرمز الحالي.',
    },
  },
};

export function interpolate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ''));
}
