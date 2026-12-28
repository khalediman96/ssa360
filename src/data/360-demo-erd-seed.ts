import type {
  ContactAddressRecord,
  EligibilityAssessmentHistoryItem,
  WealthAssetItem,
} from "@/types/360.types";

export const DEMO_AHMED_ADDRESS_HISTORY: ContactAddressRecord[] = [
  {
    id: "ADDR-CUR",
    type: "Current",
    address: {
      en: "Villa 14, Street 9, Al Mushrif District",
      ar: "فيلا 14، شارع 9، منطقة المشرف",
    },
    emirate: { en: "Abu Dhabi", ar: "أبوظبي" },
    effectiveFrom: "01/02/2024",
  },
  {
    id: "ADDR-PREV",
    type: "Previous",
    address: {
      en: "Apartment 1204, Al Reem Island Tower B",
      ar: "شقة 1204، برج جزيرة الريم B",
    },
    emirate: { en: "Abu Dhabi", ar: "أبوظبي" },
    effectiveFrom: "15/08/2020",
    effectiveTo: "31/01/2024",
  },
  {
    id: "ADDR-2019",
    type: "Previous",
    address: {
      en: "Villa 8, Khalifa City A",
      ar: "فيلا 8، مدينة خليفة أ",
    },
    emirate: { en: "Abu Dhabi", ar: "أبوظبي" },
    effectiveFrom: "01/06/2018",
    effectiveTo: "14/08/2020",
  },
  {
    id: "ADDR-2018",
    type: "Previous",
    address: {
      en: "Staff accommodation — Al Ain zone",
      ar: "سكن موظفين — منطقة العين",
    },
    emirate: { en: "Abu Dhabi", ar: "أبوظبي" },
    effectiveFrom: "10/09/2016",
    effectiveTo: "31/05/2018",
  },
  {
    id: "ADDR-2016",
    type: "Previous",
    address: {
      en: "Family home — Al Ain (parents)",
      ar: "منزل العائلة — العين (الوالدين)",
    },
    emirate: { en: "Abu Dhabi", ar: "أبوظبي" },
    effectiveFrom: "01/01/1999",
    effectiveTo: "09/09/2016",
  },
  {
    id: "ADDR-TEMP",
    type: "Previous",
    address: {
      en: "Temporary lease — Mussafah (6 months)",
      ar: "إيجار مؤقت — مصفح (6 أشهر)",
    },
    emirate: { en: "Abu Dhabi", ar: "أبوظبي" },
    effectiveFrom: "01/09/2020",
    effectiveTo: "28/02/2021",
  },
];

export const DEMO_AHMED_ELIGIBILITY_HISTORY: EligibilityAssessmentHistoryItem[] =
  [
    {
      id: "ELG-H-01",
      assessmentDate: "28/01/2026",
      assessmentVersion: "ELG-v3.2",
      status: "Eligible",
      outcome: {
        en: "Approved — below support line",
        ar: "معتمد — دون خط الدعم",
      },
      supportLine: {
        en: "AED 13,500 Support Line",
        ar: "خط الدعم 13,500 درهم",
      },
    },
    {
      id: "ELG-H-02",
      assessmentDate: "16/06/2026",
      assessmentVersion: "ELG-v3.1",
      status: "Under Review",
      outcome: {
        en: "Graduation trigger — activation reassessment",
        ar: "محفز التخرج — إعادة تقييم التمكين",
      },
      supportLine: {
        en: "AED 13,500 Support Line",
        ar: "خط الدعم 13,500 درهم",
      },
    },
    {
      id: "ELG-H-03",
      assessmentDate: "12/01/2026",
      assessmentVersion: "ELG-v3.0",
      status: "Under Review",
      outcome: {
        en: "Initial household intake",
        ar: "تسجيل أولي للأسرة",
      },
      supportLine: {
        en: "AED 13,500 Support Line",
        ar: "خط الدعم 13,500 درهم",
      },
    },
    {
      id: "ELG-H-04",
      assessmentDate: "05/11/2026",
      assessmentVersion: "ELG-v2.9",
      status: "Eligible",
      outcome: {
        en: "COC income recheck — within support line",
        ar: "إعادة فحص دخل تغيير الظروف المعيشية — ضمن خط الدعم",
      },
      supportLine: {
        en: "AED 13,500 Support Line",
        ar: "خط الدعم 13,500 درهم",
      },
    },
    {
      id: "ELG-H-05",
      assessmentDate: "20/08/2026",
      assessmentVersion: "ELG-v2.8",
      status: "Not Eligible",
      outcome: {
        en: "Wealth threshold exceeded (temporary — pending appeal)",
        ar: "تجاوز حد الثروة (مؤقت — بانتظار التظلم)",
      },
      supportLine: {
        en: "AED 13,500 Support Line",
        ar: "خط الدعم 13,500 درهم",
      },
    },
    {
      id: "ELG-H-06",
      assessmentDate: "14/05/2026",
      assessmentVersion: "ELG-v2.7",
      status: "Eligible",
      outcome: {
        en: "Appeal upheld — threshold waiver for primary residence",
        ar: "قبول التظلم — إعفاء حد للسكن الرئيسي",
      },
      supportLine: {
        en: "AED 13,500 Support Line",
        ar: "خط الدعم 13,500 درهم",
      },
    },
    {
      id: "ELG-H-07",
      assessmentDate: "02/03/2026",
      assessmentVersion: "ELG-v2.6",
      status: "Eligible",
      outcome: {
        en: "Annual renewal — no material change",
        ar: "تجديد سنوي — دون تغيّر جوهري",
      },
      supportLine: {
        en: "AED 12,800 Support Line",
        ar: "خط الدعم 12,800 درهم",
      },
    },
  ];

export const DEMO_AHMED_WEALTH_ASSETS: WealthAssetItem[] = [
  {
    assetId: "AST-PROP-01",
    assetType: "Property",
    description: {
      en: "Government grant villa — Al Mushrif (registered occupant, exempt)",
      ar: "فيلا منحة حكومية — المشرف (مقيم مسجل، معفاة)",
    },
    estimatedValue: 0,
    thresholdExceeded: false,
    sourceSystem: "AD Police",
  },
  {
    assetId: "AST-PROP-02",
    assetType: "Property",
    description: {
      en: "Inherited agricultural plot share — Al Ain (25% undivided interest)",
      ar: "حصة قطعة زراعية موروثة — العين (25% حصة مشاعة)",
    },
    estimatedValue: 52000,
    thresholdExceeded: false,
    sourceSystem: "AD Police",
  },
  {
    assetId: "AST-PROP-03",
    assetType: "Property",
    description: {
      en: "Vacant residential plot — Al Shamkha (off-plan registration)",
      ar: "قطعة سكنية شاغرة — الشامخة (تسجيل على المخطط)",
    },
    estimatedValue: 18500,
    thresholdExceeded: false,
    sourceSystem: "AD Police",
  },
  {
    assetId: "AST-PROP-04",
    assetType: "Property",
    description: {
      en: "Studio apartment — Al Reem Island (investment unit, leased)",
      ar: "شقة استوديو — جزيرة الريم (وحدة استثمارية، مؤجرة)",
    },
    estimatedValue: 14500,
    thresholdExceeded: false,
    sourceSystem: "AD Police",
  },
  {
    assetId: "AST-PROP-05",
    assetType: "Property",
    description: {
      en: "Townhouse share — Khalifa City (co-owned with sibling, 40%)",
      ar: "حصة تاون هاوس — مدينة خليفة (ملكية مشتركة مع الأخ، 40%)",
    },
    estimatedValue: 12450,
    thresholdExceeded: false,
    sourceSystem: "AD Police",
  },
  {
    assetId: "AST-LIC-01",
    assetType: "License",
    description: {
      en: "Commercial license #CN-449102 — freelance graphic design (inactive)",
      ar: "رخصة تجارية #CN-449102 — تصميم جرافيك حر (غير نشطة)",
    },
    estimatedValue: 0,
    thresholdExceeded: false,
    sourceSystem: "Department of Municipality",
  },
  {
    assetId: "AST-LIC-02",
    assetType: "License",
    description: {
      en: "Home business license #HB-228410 — digital print services",
      ar: "رخصة عمل منزلي #HB-228410 — خدمات طباعة رقمية",
    },
    estimatedValue: 0,
    thresholdExceeded: false,
    sourceSystem: "Department of Municipality",
  },
  {
    assetId: "AST-VEH-01",
    assetType: "Vehicle",
    description: {
      en: "2021 Nissan Altima (Plate: AUH-55219)",
      ar: "نيسان ألتيما 2021 (لوحة: أبوظبي 55219)",
    },
    estimatedValue: 48000,
    thresholdExceeded: false,
    sourceSystem: "AD Police",
  },
  {
    assetId: "AST-VEH-02",
    assetType: "Vehicle",
    description: {
      en: "2018 Honda Civic (family second vehicle, Plate: AUH-88341)",
      ar: "هوندا سيفيك 2018 (المركبة العائلية الثانية، لوحة: أبوظبي 88341)",
    },
    estimatedValue: 32000,
    thresholdExceeded: false,
    sourceSystem: "AD Police",
  },
  {
    assetId: "AST-VEH-03",
    assetType: "Vehicle",
    description: {
      en: "2019 Yamaha MT-07 motorcycle (Plate: AUH-M-2901)",
      ar: "دراجة ياماها MT-07 2019 (لوحة: أبوظبي M-2901)",
    },
    estimatedValue: 8500,
    thresholdExceeded: false,
    sourceSystem: "AD Police",
  },
  {
    assetId: "AST-VEH-04",
    assetType: "Vehicle",
    description: {
      en: "2016 Toyota Hilux pickup (Plate: AUH-77102, farm use)",
      ar: "تويوتا هايلكس 2016 (لوحة: أبوظبي 77102، استخدام مزرعة)",
    },
    estimatedValue: 14200,
    thresholdExceeded: false,
    sourceSystem: "AD Police",
  },
  {
    assetId: "AST-VEH-05",
    assetType: "Vehicle",
    description: {
      en: "2023 Hyundai Tucson (Plate: AUH-90218, spouse registered)",
      ar: "هيونداي توسان 2023 (لوحة: أبوظبي 90218، باسم الزوجة)",
    },
    estimatedValue: 15700,
    thresholdExceeded: false,
    sourceSystem: "AD Police",
  },
  {
    assetId: "AST-SAV-01",
    assetType: "Savings",
    description: {
      en: "FAB — Current account (AED balance)",
      ar: "بنك أبوظبي الأول — حساب جاري",
    },
    estimatedValue: 6200,
    thresholdExceeded: false,
    sourceSystem: "Central Bank",
  },
  {
    assetId: "AST-SAV-02",
    assetType: "Savings",
    description: {
      en: "ADCB — Smart Saver (3-month average)",
      ar: "بنك أبوظبي التجاري — ادخار ذكي (متوسط 3 أشهر)",
    },
    estimatedValue: 4800,
    thresholdExceeded: false,
    sourceSystem: "Central Bank",
  },
  {
    assetId: "AST-SAV-03",
    assetType: "Savings",
    description: {
      en: "ENBD — Goal-based savings (education reserve)",
      ar: "بنك الإمارات دبي الوطني — ادخار أهداف (احتياطي تعليم)",
    },
    estimatedValue: 2100,
    thresholdExceeded: false,
    sourceSystem: "Central Bank",
  },
  {
    assetId: "AST-SAV-04",
    assetType: "Savings",
    description: {
      en: "National Bonds — Savings Sukuk (series 2024-26)",
      ar: "صكوك ادخار — سندات وطنية (سلسلة 2024-26)",
    },
    estimatedValue: 1900,
    thresholdExceeded: false,
    sourceSystem: "National Bonds",
  },
  {
    assetId: "AST-SAV-05",
    assetType: "Savings",
    description: {
      en: "ADIB — Islamic savings account (profit-bearing)",
      ar: "مصرف أبوظبي الإسلامي — حساب ادخار إسلامي",
    },
    estimatedValue: 3500,
    thresholdExceeded: false,
    sourceSystem: "Central Bank",
  },
  {
    assetId: "AST-STK-01",
    assetType: "Stock",
    description: {
      en: "FAB — 420 shares (ADX: FAB)",
      ar: "بنك أبوظبي الأول — 420 سهم (سوق أبوظبي: FAB)",
    },
    estimatedValue: 4200,
    thresholdExceeded: false,
    sourceSystem: "ADX",
  },
  {
    assetId: "AST-STK-02",
    assetType: "Stock",
    description: {
      en: "ADNOC Distribution — 1,800 shares (ADX: ADNOCDIST)",
      ar: "أدنوك للتوزيع — 1,800 سهم (ADNOCDIST)",
    },
    estimatedValue: 3800,
    thresholdExceeded: false,
    sourceSystem: "ADX",
  },
  {
    assetId: "AST-STK-03",
    assetType: "Stock",
    description: {
      en: "Alpha Dhabi Holding — 95 shares (ADX: ALPHADHABI)",
      ar: "ألفا ظبي هولدنج — 95 سهم (ALPHADHABI)",
    },
    estimatedValue: 2900,
    thresholdExceeded: false,
    sourceSystem: "ADX",
  },
  {
    assetId: "AST-STK-04",
    assetType: "Stock",
    description: {
      en: "ADXGI ETF — units held via FAB Securities",
      ar: "صندوق ADXGI — وحدات عبر أبوظبي الأول للأوراق المالية",
    },
    estimatedValue: 2100,
    thresholdExceeded: false,
    sourceSystem: "ADX",
  },
  {
    assetId: "AST-STK-05",
    assetType: "Stock",
    description: {
      en: "Emirates NBD — 600 shares (international book, CB verified)",
      ar: "بنك الإمارات دبي الوطني — 600 سهم (دفتر دولي، موثق من المركزي)",
    },
    estimatedValue: 2650,
    thresholdExceeded: false,
    sourceSystem: "ADX / Broker",
  },
];

export const DEMO_HOUSEHOLD_ELIGIBILITY_HISTORY: EligibilityAssessmentHistoryItem[] =
  DEMO_AHMED_ELIGIBILITY_HISTORY;

export const DEMO_HOUSEHOLD_WEALTH_ASSETS: WealthAssetItem[] = [
  {
    assetId: "HH-AST-PROP-01",
    assetType: "Property",
    description: {
      en: "Government grant villa — Al Mushrif (HOH)",
      ar: "فيلا منحة حكومية — المشرف (رب الأسرة)",
    },
    estimatedValue: 950000,
    thresholdExceeded: false,
    sourceSystem: "AD Police",
    ownerMember: {
      en: "Mansoor Saeed Al-Ketbi (HOH)",
      ar: "منصور سعيد الكتبي (رب الأسرة)",
    },
  },
  {
    assetId: "HH-AST-VEH-01",
    assetType: "Vehicle",
    description: {
      en: "2020 Toyota Land Cruiser (HOH household vehicle)",
      ar: "تويوتا لاند كروزر 2020 (مركبة الأسرة)",
    },
    estimatedValue: 180000,
    thresholdExceeded: false,
    sourceSystem: "AD Police",
    ownerMember: {
      en: "Mansoor Saeed Al-Ketbi (HOH)",
      ar: "منصور سعيد الكتبي (رب الأسرة)",
    },
  },
  {
    assetId: "HH-AST-VEH-02",
    assetType: "Vehicle",
    description: {
      en: "2021 Nissan Altima (Ahmed)",
      ar: "نيسان ألتيما 2021 (أحمد)",
    },
    estimatedValue: 48000,
    thresholdExceeded: false,
    sourceSystem: "AD Police",
    ownerMember: {
      en: "Ahmed Mansoor Al-Ketbi",
      ar: "أحمد منصور الكتبي",
    },
  },
  {
    assetId: "HH-AST-VEH-03",
    assetType: "Vehicle",
    description: {
      en: "2016 Toyota Hilux pickup (Ahmed — farm use)",
      ar: "تويوتا هايلكس 2016 (أحمد — استخدام مزرعة)",
    },
    estimatedValue: 14200,
    thresholdExceeded: false,
    sourceSystem: "AD Police",
    ownerMember: {
      en: "Ahmed Mansoor Al-Ketbi",
      ar: "أحمد منصور الكتبي",
    },
  },
  {
    assetId: "HH-AST-VEH-04",
    assetType: "Vehicle",
    description: {
      en: "2023 Hyundai Tucson (Fatima)",
      ar: "هيونداي توسان 2023 (فاطمة)",
    },
    estimatedValue: 15700,
    thresholdExceeded: false,
    sourceSystem: "AD Police",
    ownerMember: {
      en: "Fatima Khalifa Al-Dhaheri",
      ar: "فاطمة خليفة الظاهري",
    },
  },
  {
    assetId: "HH-AST-SAV-01",
    assetType: "Savings",
    description: {
      en: "Household savings aggregate (Central Bank)",
      ar: "إجمالي ادخار الأسرة (المصرف المركزي)",
    },
    estimatedValue: 42500,
    thresholdExceeded: false,
    sourceSystem: "Central Bank",
    ownerMember: { en: "Household combined", ar: "مجموع الأسرة" },
  },
  {
    assetId: "HH-AST-STK-01",
    assetType: "Stock",
    description: {
      en: "Household ADX investments (HOH + Ahmed)",
      ar: "استثمارات الأسرة في سوق أبوظبي (رب الأسرة + أحمد)",
    },
    estimatedValue: 17000,
    thresholdExceeded: false,
    sourceSystem: "ADX",
    ownerMember: { en: "Household combined", ar: "مجموع الأسرة" },
  },
  {
    assetId: "HH-AST-LIC-01",
    assetType: "License",
    description: {
      en: "Fatima — home-based catering permit (seasonal)",
      ar: "فاطمة — رخصة تقديم طعام منزلية (موسمية)",
    },
    estimatedValue: 0,
    thresholdExceeded: false,
    sourceSystem: "Department of Municipality",
    ownerMember: {
      en: "Fatima Khalifa Al-Dhaheri",
      ar: "فاطمة خليفة الظاهري",
    },
  },
  {
    assetId: "HH-AST-LIC-02",
    assetType: "License",
    description: {
      en: "Commercial license #CN-449102 — Ahmed (inactive freelance design)",
      ar: "رخصة تجارية #CN-449102 — أحمد (تصميم حر غير نشط)",
    },
    estimatedValue: 0,
    thresholdExceeded: false,
    sourceSystem: "Department of Municipality",
    ownerMember: {
      en: "Ahmed Mansoor Al-Ketbi",
      ar: "أحمد منصور الكتبي",
    },
  },
  {
    assetId: "HH-AST-SAV-02",
    assetType: "Savings",
    description: {
      en: "Personal savings — spouse (Central Bank verified)",
      ar: "ادخار شخصي — الزوجة (موثق من المصرف المركزي)",
    },
    estimatedValue: 8000,
    thresholdExceeded: false,
    sourceSystem: "Central Bank",
    ownerMember: {
      en: "Fatima Khalifa Al-Dhaheri",
      ar: "فاطمة خليفة الظاهري",
    },
  },
  {
    assetId: "HH-AST-STK-02",
    assetType: "Stock",
    description: {
      en: "ADX portfolio — Fatima (family brokerage account)",
      ar: "محفظة سوق أبوظبي — فاطمة (حساب وساطة عائلي)",
    },
    estimatedValue: 2500,
    thresholdExceeded: false,
    sourceSystem: "ADX",
    ownerMember: {
      en: "Fatima Khalifa Al-Dhaheri",
      ar: "فاطمة خليفة الظاهري",
    },
  },
  {
    assetId: "HH-AST-PROP-02",
    assetType: "Property",
    description: {
      en: "Inherited agricultural plot — Al Ain (non-primary)",
      ar: "قطعة زراعية موروثة — العين (غير سكن رئيسي)",
    },
    estimatedValue: 210000,
    thresholdExceeded: false,
    sourceSystem: "AD Police",
    ownerMember: {
      en: "Mansoor Saeed Al-Ketbi (HOH)",
      ar: "منصور سعيد الكتبي (رب الأسرة)",
    },
  },
  {
    assetId: "HH-AST-PROP-03",
    assetType: "Property",
    description: {
      en: "Studio apartment — Al Reem Island (Ahmed investment unit)",
      ar: "شقة استوديو — جزيرة الريم (وحدة استثمارية لأحمد)",
    },
    estimatedValue: 14500,
    thresholdExceeded: false,
    sourceSystem: "AD Police",
    ownerMember: {
      en: "Ahmed Mansoor Al-Ketbi",
      ar: "أحمد منصور الكتبي",
    },
  },
];

/** HOH individual wealth register — aligns with Mansoor summary lines in 360.data. */
export const DEMO_MANSOOR_HOH_WEALTH_ASSETS: WealthAssetItem[] = [
  {
    assetId: "HOH-AST-PROP-PRIMARY",
    assetType: "Property",
    description: {
      en: "Primary Residence — Government Grant Villa (Exempt)",
      ar: "سكن رئيسي — فيلا منحة حكومية (معفى)",
    },
    estimatedValue: 0,
    thresholdExceeded: false,
    sourceSystem: "AD Police",
  },
  {
    assetId: "HOH-AST-VEH-PRADO",
    assetType: "Vehicle",
    description: {
      en: "2019 Toyota Land Cruiser Prado",
      ar: "تويوتا لاندكروزر برادو 2019",
    },
    estimatedValue: 65000,
    thresholdExceeded: false,
    sourceSystem: "AD Police",
  },
];

/** Spouse wealth register — matches household assets owned by Fatima Khalifa Al-Dhaheri. */
export const DEMO_FATIMA_WEALTH_ASSETS: WealthAssetItem[] =
  DEMO_HOUSEHOLD_WEALTH_ASSETS.filter(
    (a) =>
      a.ownerMember?.en === "Fatima Khalifa Al-Dhaheri" ||
      a.ownerMember?.ar === "فاطمة خليفة الظاهري",
  );