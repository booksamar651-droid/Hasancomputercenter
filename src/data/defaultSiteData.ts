import { BannersConfig, DesignCategory, SiteData } from '../types/site';

export const STUDIO_IMAGES = {
  hero: '/src/assets/images/studio_hero_banner_1796610045072.jpg',
  calendarPack: '/src/assets/images/design_calendar_pack_1796610047221.jpg',
  islamicPoster: '/src/assets/images/design_islamic_poster_1796610047356.jpg',
  computerLab: '/src/assets/images/computer_center_lab_1796610047144.jpg',
  flexBanner: '/src/assets/images/design_flex_banner_1796610068793.jpg',
  bookMadrasa: '/src/assets/images/design_book_madrasa_1796610069750.jpg',
} as const;

export const DESIGN_CATEGORY_META: Record<
  DesignCategory,
  { en: string; bn: string }
> = {
  calendar: { en: 'Wall & Desk Calendars', bn: 'ক্যালেন্ডার ডিজাইন' },
  islamic: { en: 'Islamic Posters & Ramadan', bn: 'ইসলামিক পোস্টার ও রমজান' },
  invitation: { en: 'Wedding & Walima Cards', bn: 'বিয়ে ও ওয়ালিমা কার্ড' },
  banner: { en: 'Flex & Shop Banners', bn: 'ফ্লেক্স ও ব্যানার' },
  madrasa: { en: 'Madrasa & Academic', bn: 'মাদ্রাসা ও একাডেমিক' },
  business: { en: 'Business Stationery', bn: 'বিজনেস ও ভিজিটিং কার্ড' },
};

export const DEFAULT_BANNERS_CONFIG: BannersConfig = {
  adSliderEnabled: true,
  adSliderIntervalSec: 5,
  adSlides: [
    {
      id: 'ad-calendar-pack-2026',
      enabled: true,
      imageUrl: STUDIO_IMAGES.calendarPack,
      title: '2026–2027 Royal Calendar Pack — CDR Available',
      subtitle:
        'Editable Bengali, Hijri & English 12-month press-ready calendar layouts with instant download.',
      buttonText: 'View Offer',
      linkTarget: 'designs',
      overlayOpacity: 55,
    },
    {
      id: 'ad-website-vip-offer',
      enabled: true,
      imageUrl: STUDIO_IMAGES.islamicPoster,
      title: 'Launch Your Own Calendar & Design Website',
      subtitle:
        'Complete branded website setup — includes ALL studio CDR/PSD/PDF designs 100% FREE.',
      buttonText: 'Explore Package',
      linkTarget: 'website',
      overlayOpacity: 58,
    },
    {
      id: 'ad-dtp-courses',
      enabled: true,
      imageUrl: STUDIO_IMAGES.computerLab,
      title: 'Practical DTP, CorelDRAW & Computer Courses',
      subtitle:
        'Dedicated lab PC, Bengali/Arabic/English typing, and verified completion certificate.',
      buttonText: 'View Courses',
      linkTarget: 'courses',
      overlayOpacity: 55,
    },
  ],
  pageBanners: {
    homeHero: {
      enabled: true,
      imageUrl: STUDIO_IMAGES.hero,
      heading: '',
      subtitle: '',
      buttonText: '',
      overlayOpacity: 20,
    },
    designs: {
      enabled: true,
      imageUrl: STUDIO_IMAGES.flexBanner,
      heading: '',
      subtitle: '',
      buttonText: '',
      overlayOpacity: 72,
    },
    website: {
      enabled: true,
      imageUrl: STUDIO_IMAGES.islamicPoster,
      heading: '',
      subtitle: '',
      buttonText: '',
      overlayOpacity: 82,
    },
    courses: {
      enabled: true,
      imageUrl: STUDIO_IMAGES.computerLab,
      heading: '',
      subtitle: '',
      buttonText: '',
      overlayOpacity: 25,
    },
    calendar: {
      enabled: true,
      imageUrl: STUDIO_IMAGES.calendarPack,
      heading: '',
      subtitle: '',
      buttonText: '',
      overlayOpacity: 72,
    },
    accessGate: {
      enabled: true,
      imageUrl: STUDIO_IMAGES.bookMadrasa,
      heading: '',
      subtitle: '',
      buttonText: '',
      overlayOpacity: 84,
    },
  },
};

export const DEFAULT_SITE_DATA: SiteData = {
  profile: {
    centerName: 'Hasan Computer Center',
    directorName: 'Mufti Abdulla Hasan',
    directorTitle: 'Director: Hasan Computer Center',
    phone: '9153308908',
    whatsappCountryCode: '91',
    address: 'Computer Training, DTP Publishing & Print Design Studio',
    taglineEn:
      'Print-ready Bengali, Arabic & English graphic designs, custom calendar websites, and career-focused computer training.',
    taglineBn:
      'বাংলা, আরবি ও ইংরেজি প্রিন্ট-রেডি ডিজাইন, কাস্টম ক্যালেন্ডার ওয়েবসাইট এবং প্রফেশনাল কম্পিউটার ও গ্রাফিক ডিজাইন প্রশিক্ষণ কেন্দ্র।',
    hours: 'Sat – Thu · 8:00 AM – 8:00 PM',
  },

  designs: [
    {
      id: 'des-wall-cal-2026',
      titleEn: '2026–2027 Royal Islamic & Bengali Wall Calendar Pack',
      titleBn: 'রয়েল ইসলামিক ও বাংলা দেয়াল ক্যালেন্ডার প্যাক (১২ পাতা)',
      category: 'calendar',
      description:
        'Complete 12-month & 6-sheet CMYK press-ready wall calendar layouts with accurate English, Bengali (Bangla Academy / West Bengal), and Hijri dates. Fully editable vector layers for press shops.',
      formats: ['CDR', 'AI', 'PSD', 'PDF'],
      dimensions: '18 × 24 in · CMYK 300 DPI',
      price: 299,
      pricingMode: 'paid',
      includedInWebsitePass: true,
      imageUrl: STUDIO_IMAGES.calendarPack,
      featured: true,
    },
    {
      id: 'des-ramadan-chart',
      titleEn: 'Ramadan Sehri & Iftar Timetable Ornamental Set',
      titleBn: 'রমজান সাহরি ও ইফতারের সময়সূচী প্রিমিয়াম ডিজাইন',
      category: 'islamic',
      description:
        'Gold-arch ornamental Sehri & Iftar calendar layouts with dedicated sponsor footer space for mosques, madrasas, and local businesses. Editable Bengali, Arabic, and English typography.',
      formats: ['CDR', 'PSD', 'PDF'],
      dimensions: '12 × 18 in & A3 · CMYK',
      price: 199,
      pricingMode: 'paid',
      includedInWebsitePass: true,
      imageUrl: STUDIO_IMAGES.islamicPoster,
      featured: true,
    },
    {
      id: 'des-walima-card',
      titleEn: 'Emerald & Gold Nikah / Walima Invitation Suite',
      titleBn: 'বিয়ে ও ওয়ালিমা দাওয়াত কার্ড কালেকশন (১০টি ডিজাইন)',
      category: 'invitation',
      description:
        'Ten refined Islamic geometric border invitation cards for Nikah, Walima, and Aqiqah ceremonies in Bengali, Urdu/Arabic, and English with matching envelope templates.',
      formats: ['CDR', 'PSD', 'SVG'],
      dimensions: '5 × 7 in · Print & WhatsApp',
      price: 149,
      pricingMode: 'paid',
      includedInWebsitePass: true,
      imageUrl: STUDIO_IMAGES.islamicPoster,
      featured: true,
    },
    {
      id: 'des-madrasa-pack',
      titleEn: 'Madrasa Admission, Certificate & Student ID Bundle',
      titleBn: 'মাদ্রাসা ভর্তি ব্যানার, সার্টিফিকেট ও আইডি কার্ড বান্ডেল',
      category: 'madrasa',
      description:
        'All-in-one institutional kit: admission flex banner, annual result sheet, hifz/alim completion certificate, receipt book, and PVC student ID card templates.',
      formats: ['CDR', 'PSD', 'XLSX'],
      dimensions: 'Multi-size · Press Ready',
      price: 249,
      pricingMode: 'paid',
      includedInWebsitePass: true,
      imageUrl: STUDIO_IMAGES.bookMadrasa,
      featured: true,
    },
    {
      id: 'des-jalsa-poster',
      titleEn: 'Jalsa & Waz Mahfil Poster + Flex Mega Pack',
      titleBn: 'জলসা ও ওয়াজ মাহফিল পোস্টার এবং ফ্লেক্স মেগা প্যাক',
      category: 'banner',
      description:
        'High-impact stage backdrop, street banner, and handbill poster layouts designed for easy speaker photo placement and crisp Bengali headline styling.',
      formats: ['CDR', 'PSD'],
      dimensions: '10 × 6 ft Flex & 18 × 23 in Poster',
      price: 199,
      pricingMode: 'paid',
      includedInWebsitePass: true,
      imageUrl: STUDIO_IMAGES.flexBanner,
    },
    {
      id: 'des-business-kit',
      titleEn: 'Shop & Corporate Branding Stationery Pack',
      titleBn: 'দোকান ও অফিসের ভিজিটিং কার্ড, প্যাড ও বিল বুক প্যাক',
      category: 'business',
      description:
        'Clean modern visiting cards, doctor/office letterheads, cash memo bill books, and tri-fold brochure templates ready for instant client customization.',
      formats: ['CDR', 'AI', 'PDF'],
      dimensions: 'A4 / 3.5 × 2 in · CMYK',
      price: 149,
      pricingMode: 'free',
      includedInWebsitePass: true,
      imageUrl: STUDIO_IMAGES.flexBanner,
    },
    {
      id: 'des-book-cover',
      titleEn: 'Islamic Book Cover & Page Layout Templates',
      titleBn: 'ইসলামিক বইয়ের কভার ও ভেতরের পেজ সেটিং টেমপ্লেট',
      category: 'madrasa',
      description:
        'Ornamental spine-ready book cover frames and clean Bengali-Arabic bilingual inner page grids for publishing houses and authors.',
      formats: ['CDR', 'AI', 'PDF'],
      dimensions: 'Demy & Crown Size · 300 DPI',
      price: 249,
      pricingMode: 'paid',
      includedInWebsitePass: true,
      imageUrl: STUDIO_IMAGES.bookMadrasa,
    },
    {
      id: 'des-desk-calendar',
      titleEn: 'Table / Desk Spiral Calendar 2026–2027 Pack',
      titleBn: 'টেবিল / ডেস্ক স্পাইরাল ক্যালেন্ডার প্রফেশনাল প্যাক',
      category: 'calendar',
      description:
        'Compact 12-card horizontal desk calendar templates with Bengali, Hijri, and English monthly grids plus custom business logo placement area.',
      formats: ['CDR', 'PSD', 'SVG'],
      dimensions: '8.5 × 5.5 in · CMYK',
      price: 179,
      pricingMode: 'paid',
      includedInWebsitePass: true,
      imageUrl: STUDIO_IMAGES.calendarPack,
    },
  ],

  websitePackage: {
    titleEn: 'Complete Calendar & Design Studio Website Package',
    titleBn: 'সম্পূর্ণ ক্যালেন্ডার ও ডিজাইন স্টুডিও ওয়েবসাইট প্যাকেজ',
    tagline:
      'Launch your own branded Islamic & Bengali Calendar + Design Shop + Course Portal website — and get all studio designs included for FREE.',
    pricingMode: 'paid',
    price: 2999,
    originalPrice: 4999,
    allDesignsFreeForBuyers: true,
    vipAccessCode: 'HASAN-VIP',
    includedFeatures: [
      'Your own Brand Name, Director Name, Phone & WhatsApp Contact at top & footer',
      'Full Triple Calendar Studio (English, Bengali & Hijri) with -2 to +2 day offset',
      '1-Click Copy Bengali, English & Arabic Month Dates for CorelDRAW / Photoshop / Excel',
      'Styled Calendar Export in Excel (.xlsx), Print PDF (.pdf) & Vector SVG (.svg)',
      'Your Own Design Store with Cart, WhatsApp Checkout & Free/Paid Toggle per design',
      'Full Computer Course Showcase & Student Admission Inquiry via WhatsApp',
      'Owner Admin Panel to add/edit designs, courses, prices & Free/Paid status anytime',
      'Lifetime Access to Hasan Computer Center Design Library (Free for Website Buyers)',
    ],
    customizationOptions: [
      {
        id: 'cust-branding',
        titleEn: 'Custom Name, Logo & WhatsApp Setup',
        titleBn: 'আপনার নাম, সেন্টারের নাম ও হোয়াটসঅ্যাপ সেটআপ',
        description:
          'Complete personal branding on header, footer, exported PDF/Excel headers, and WhatsApp order buttons.',
        pricingMode: 'free',
        price: 0,
      },
      {
        id: 'cust-all-designs',
        titleEn: 'Full Design Library Unlock (All CDR/PSD/PDF Packs)',
        titleBn: 'সব প্রিমিয়াম ডিজাইন ফাইল সম্পূর্ণ ফ্রি আনলক',
        description:
          'Every calendar, Ramadan, Walima, Madrasa, and Flex template unlocked at zero extra cost for website buyers.',
        pricingMode: 'free',
        price: 0,
      },
      {
        id: 'cust-domain',
        titleEn: 'Custom .com / .in Domain & Hosting Connection',
        titleBn: 'নিজস্ব ডোমেইন (.com / .in) ও হোস্টিং সেটআপ',
        description:
          'Connect your own custom website address with SSL security and mobile-ready deployment.',
        pricingMode: 'paid',
        price: 999,
      },
      {
        id: 'cust-extra-designs',
        titleEn: '10 Bespoke Custom-Made Designs for Your Shop',
        titleBn: 'আপনার দোকানের নামে ১০টি নতুন কাস্টম ডিজাইন তৈরি',
        description:
          'Custom-crafted banners, visiting cards, and calendar headers tailored exclusively for your local area.',
        pricingMode: 'paid',
        price: 799,
      },
    ],
  },

  courses: [
    {
      id: 'crs-dtp-graphic',
      titleEn: 'DTP & Graphic Design Masterclass (Bengali, Arabic & English)',
      titleBn: 'ডিটিপি ও গ্রাফিক ডিজাইন মাস্টারক্লাস (বাংলা, আরবি ও ইংরেজি)',
      level: 'Job & Print-Shop Ready',
      duration: '6 Months',
      schedule: '3 Days / Week · 1.5 Hours Practical Lab',
      pricingMode: 'paid',
      fee: 4500,
      monthlyFee: 800,
      certificate: true,
      softwareTools: [
        'CorelDRAW',
        'Adobe Photoshop',
        'Adobe Illustrator',
        'Bijoy / Avro Bengali',
        'Arabic InPage & Calligraphy',
      ],
      syllabusModules: [
        {
          heading: 'Module 1: Multilingual Typing & Page Setting',
          topics: [
            'High-speed English, Bengali (Bijoy & Unicode/Avro) & Arabic typing',
            'Font installation, Unicode conversion & ligature correction',
            'Book, question paper & Madrasa syllabus page composition',
          ],
        },
        {
          heading: 'Module 2: CorelDRAW Vector & Press Design',
          topics: [
            'Wall & desk calendars (Bengali, Hijri & English grids)',
            'Wedding/Walima cards, Jalsa posters, Cash Memo & Visiting cards',
            'Flex banner sizing, CMYK color separation & offset print export',
          ],
        },
        {
          heading: 'Module 3: Adobe Photoshop & Visual Retouching',
          topics: [
            'Passport photo, studio retouching & background replacement',
            'Islamic Mahfil poster effects, Arabic calligraphy styling & social media graphics',
            'Mockup presentation & client-ready PDF/JPG/PNG delivery',
          ],
        },
      ],
      careerOutcomes: [
        'Start your own DTP, Press & Flex Design Center',
        'Work as a professional Graphic Designer in printing presses & publishing houses',
        'Sell ready-made calendar & poster templates online',
      ],
      imageUrl: STUDIO_IMAGES.hero,
    },
    {
      id: 'crs-dca-adca',
      titleEn: 'DCA / ADCA — Diploma in Computer Applications',
      titleBn: 'ডিসিএ / এডিসিএ — ডিপ্লোমা ইন কম্পিউটার অ্যাপ্লিকেশন',
      level: 'Beginner to Office Professional',
      duration: '6 / 12 Months',
      schedule: 'Daily or Alternate Batch · Morning & Evening',
      pricingMode: 'paid',
      fee: 3600,
      monthlyFee: 650,
      certificate: true,
      softwareTools: [
        'Windows OS',
        'MS Word',
        'MS Excel',
        'MS PowerPoint',
        'Internet & E-Services',
      ],
      syllabusModules: [
        {
          heading: 'Module 1: Computer Fundamentals & Typing',
          topics: [
            'Hardware, software, file management, printing & scanning workflow',
            'Touch typing accuracy in English and Bengali',
          ],
        },
        {
          heading: 'Module 2: Microsoft Office Suite (Word, Excel, PowerPoint)',
          topics: [
            'Official letters, biodata, agreements, tables & mail merge in MS Word',
            'Formulas, salary sheets, Madrasa/school mark sheets & charts in MS Excel',
            'Professional seminar & classroom slides in MS PowerPoint',
          ],
        },
        {
          heading: 'Module 3: Internet, Email & Online Citizen Services',
          topics: [
            'Online form fill-up, PDF compression, document scanning & portal submissions',
            'Email etiquette, Google Drive cloud storage & cyber safety',
          ],
        },
      ],
      careerOutcomes: [
        'Office Assistant, Computer Operator & Data Entry Executive',
        'School / Madrasa Clerk & Online Cyber Cafe Operator',
      ],
      imageUrl: STUDIO_IMAGES.computerLab,
    },
    {
      id: 'crs-tally-gst',
      titleEn: 'Tally Prime with GST & Business Accounting',
      titleBn: 'ট্যালি প্রাইম (GST) ও বিজনেস অ্যাকাউন্টিং কোর্স',
      level: 'Commerce & Accounts Career',
      duration: '4 Months',
      schedule: '3 Days / Week · Hands-on Case Studies',
      pricingMode: 'paid',
      fee: 3200,
      monthlyFee: 850,
      certificate: true,
      softwareTools: ['Tally Prime', 'GST Portal Basics', 'MS Excel Accounting'],
      syllabusModules: [
        {
          heading: 'Module 1: Accounting Foundations & Company Setup',
          topics: [
            'Golden rules of accounting, ledgers, groups & voucher entries',
            'Purchase, sales, receipt, payment & contra transactions',
          ],
        },
        {
          heading: 'Module 2: Inventory, GST Billing & Reports',
          topics: [
            'Stock management, batch/godown tracking & automated GST tax invoices',
            'GSTR-1, GSTR-3B reconciliation, E-Way Bill & Balance Sheet finalization',
          ],
        },
      ],
      careerOutcomes: [
        'Accounts Executive & Billing Operator for shops and wholesalers',
        'Manage complete business inventory & GST accounts independently',
      ],
      imageUrl: STUDIO_IMAGES.flexBanner,
    },
    {
      id: 'crs-calendar-publishing',
      titleEn: 'Special Workshop: Islamic Calendar & Madrasa Publishing',
      titleBn: 'স্পেশাল ব্যাচ: ইসলামিক ক্যালেন্ডার ও মাদ্রাসা পাবলিশিং',
      level: 'Short-Term Practical Workshop',
      duration: '1 Month',
      schedule: 'Weekend & Evening Fast-Track Batch',
      pricingMode: 'free',
      fee: 0,
      certificate: true,
      softwareTools: ['Calendar Studio Tool', 'CorelDRAW', 'Excel & SVG Workflow'],
      syllabusModules: [
        {
          heading: 'Module 1: Accurate Bengali & Hijri Calendar Production',
          topics: [
            'Setting Bangla Academy & West Bengal Panjika dates with regional offset',
            'Exporting instant Excel, PDF & SVG grids into CorelDRAW & Illustrator',
          ],
        },
        {
          heading: 'Module 2: Madrasa & Institutional Print Workflow',
          topics: [
            'Ramadan Sehri-Iftar chart creation & sponsor layout formatting',
            'Bulk ID cards, certificates & press-ready color proofing',
          ],
        },
      ],
      careerOutcomes: [
        'Produce error-free annual calendars in hours instead of weeks',
        'Ideal for Madrasa teachers, DTP learners & local print entrepreneurs',
      ],
      imageUrl: STUDIO_IMAGES.calendarPack,
    },
  ],

  calendarAccess: {
    freeForEveryone: false,
    demoModeEnabled: true,
    masterOwnerCode: 'HCC-OWNER-9153',
    licenseKeys: [],
  },

  banners: DEFAULT_BANNERS_CONFIG,
};
