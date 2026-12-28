import {
  DEMO_HOUSEHOLD_APP_NUMBER,
  householdDetailFields,
  individualDetailFieldsFromHousehold,
} from '@/data/360-detail-mock';
import {
  DEMO_AHMED_COMPLIANCE_CASES,
  DEMO_AHMED_DEDUCTIONS,
  DEMO_AHMED_REJECT_CASES,
  DEMO_HOUSEHOLD_COMPLIANCE_CASES,
  DEMO_HOUSEHOLD_DEDUCTIONS,
  DEMO_HOUSEHOLD_REJECT_CASES,
  demoComplianceBundleForEid,
} from '@/data/360-demo-compliance-seed';
import {
  DEMO_HOUSEHOLD_COC_HISTORY,
  demoCocHistoryForMember,
} from '@/data/360-demo-coc-seed';
import {
  DEMO_EXEMPT_JOB_OFFERS,
  empowermentOffersSummary,
} from '@/data/360-demo-empowerment-seed';
import { DEMO_EMPOWERMENT_SLA_GREEN } from '@/data/360-demo-empowerment-sla-seed';
import {
  FATIMA_AL_DHAHERI_STUB,
  KHALID_SLA_AMBER_DEMO_STUB,
  MARIAM_AL_KETBI_STUB,
  OMAR_SLA_RED_DEMO_STUB,
} from '@/data/360-demo-member-stubs';
import {
  DEMO_AHMED_ADDRESS_HISTORY,
  DEMO_AHMED_ELIGIBILITY_HISTORY,
  DEMO_AHMED_WEALTH_ASSETS,
  DEMO_HOUSEHOLD_ELIGIBILITY_HISTORY,
  DEMO_MANSOOR_HOH_WEALTH_ASSETS,
} from '@/data/360-demo-erd-seed';
import {
  padHouseholdRecordForTables,
  padIndividualRecordForTables,
} from '@/lib/table/demo-table-padding';
import {
  Household360Record,
  HouseholdMemberRow,
  Individual360Record,
  LocalizedText,
} from '@/types/360.types';

const DEMO_UAE_NATIONALITY: LocalizedText = {
  en: 'United Arab Emirates',
  ar: 'الإمارات العربية المتحدة',
};
const DEMO_GENDER_MALE: LocalizedText = { en: 'Male', ar: 'ذكر' };
const DEMO_GENDER_FEMALE: LocalizedText = { en: 'Female', ar: 'أنثى' };

type HouseholdMemberSeed = Omit<
  HouseholdMemberRow,
  'age' | 'gender' | 'nationality' | 'educationLevel'
> &
  Partial<
    Pick<HouseholdMemberRow, 'age' | 'gender' | 'nationality' | 'educationLevel'>
  >;

const DEMO_MEMBER_DEMOGRAPHICS: Partial<
  Record<string, Pick<HouseholdMemberRow, 'age' | 'gender' | 'nationality'>>
> = {
  '784-2003-5517283-4': {
    age: 23,
    gender: DEMO_GENDER_MALE,
    nationality: DEMO_UAE_NATIONALITY,
  },
  '784-1975-8802146-7': {
    age: 51,
    gender: DEMO_GENDER_MALE,
    nationality: DEMO_UAE_NATIONALITY,
  },
  '784-1958-1109384-3': {
    age: 68,
    gender: DEMO_GENDER_FEMALE,
    nationality: DEMO_UAE_NATIONALITY,
  },
  '784-2008-7721059-1': {
    age: 34,
    gender: DEMO_GENDER_FEMALE,
    nationality: { en: 'Philippines', ar: 'الفلبين' },
  },
  '784-2018-0043812-6': {
    age: 8,
    gender: DEMO_GENDER_MALE,
    nationality: DEMO_UAE_NATIONALITY,
  },
  '784-1988-4412098-2': {
    age: 38,
    gender: DEMO_GENDER_MALE,
    nationality: DEMO_UAE_NATIONALITY,
  },
  '784-2015-8810346-9': {
    age: 11,
    gender: DEMO_GENDER_FEMALE,
    nationality: DEMO_UAE_NATIONALITY,
  },
  '784-2010-2291847-3': {
    age: 16,
    gender: DEMO_GENDER_MALE,
    nationality: DEMO_UAE_NATIONALITY,
  },
  '784-1985-6672103-5': {
    age: 41,
    gender: DEMO_GENDER_FEMALE,
    nationality: DEMO_UAE_NATIONALITY,
  },
};

const DEMO_MEMBER_EDUCATION: Record<string, LocalizedText> = {
  '784-1978-4512903-1': {
    en: 'Secondary School Certificate',
    ar: 'شهادة الثانوية العامة',
  },
  '784-1982-6631094-8': { en: 'Diploma', ar: 'دبلوم' },
  '784-1999-8392014-5': {
    en: "Bachelor's Degree",
    ar: 'درجة البكالوريوس',
  },
  '784-2011-3910482-2': {
    en: 'In secondary education',
    ar: 'في التعليم الثانوي',
  },
  '784-2003-5517283-4': {
    en: "Higher Diploma",
    ar: 'دبلوم عالي',
  },
  '784-1975-8802146-7': {
    en: 'Secondary School Certificate',
    ar: 'شهادة الثانوية العامة',
  },
  '784-1958-1109384-3': {
    en: 'Primary education',
    ar: 'تعليم ابتدائي',
  },
  '784-2008-7721059-1': {
    en: "Bachelor's Degree",
    ar: 'درجة البكالوريوس',
  },
  '784-2018-0043812-6': {
    en: 'Primary education',
    ar: 'تعليم ابتدائي',
  },
  '784-1988-4412098-2': { en: 'Diploma', ar: 'دبلوم' },
  '784-2015-8810346-9': {
    en: 'In secondary education',
    ar: 'في التعليم الثانوي',
  },
  '784-2010-2291847-3': {
    en: 'In secondary education',
    ar: 'في التعليم الثانوي',
  },
  '784-1985-6672103-5': {
    en: 'Diploma',
    ar: 'دبلوم',
  },
};

function defaultEducationByAge(age: number): LocalizedText {
  if (age < 7) {
    return {
      en: 'Early childhood education',
      ar: 'تعليم الطفولة المبكرة',
    };
  }
  if (age < 13) {
    return { en: 'Primary education', ar: 'تعليم ابتدائي' };
  }
  if (age < 18) {
    return {
      en: 'In secondary education',
      ar: 'في التعليم الثانوي',
    };
  }
  return {
    en: 'Secondary School Certificate',
    ar: 'شهادة الثانوية العامة',
  };
}

function resolveHouseholdMemberEducation(
  eid: string,
  seed: Pick<HouseholdMemberSeed, 'educationLevel' | 'age'>,
  age: number,
): LocalizedText {
  if (seed.educationLevel?.en?.trim() && seed.educationLevel.ar?.trim()) {
    return seed.educationLevel;
  }
  const individual = INDIVIDUAL_360_DATA[eid];
  const from360 =
    individual?.empowerment.educationAndSkills.highestEducationLevel;
  if (from360?.en?.trim()) return from360;
  if (DEMO_MEMBER_EDUCATION[eid]) return DEMO_MEMBER_EDUCATION[eid]!;
  return defaultEducationByAge(age);
}

function enrichHouseholdMember(seed: HouseholdMemberSeed): HouseholdMemberRow {
  const individual = INDIVIDUAL_360_DATA[seed.eid];
  const profile = individual?.profile;
  const demo = DEMO_MEMBER_DEMOGRAPHICS[seed.eid];
  const age = seed.age ?? profile?.age ?? demo?.age ?? 30;
  return {
    ...seed,
    age,
    gender: seed.gender ?? profile?.gender ?? demo?.gender ?? DEMO_GENDER_MALE,
    nationality:
      seed.nationality ??
      profile?.nationality ??
      demo?.nationality ??
      DEMO_UAE_NATIONALITY,
    educationLevel: resolveHouseholdMemberEducation(seed.eid, seed, age),
  };
}

function ensureHouseholdMembersEducation(
  members: HouseholdMemberRow[],
): HouseholdMemberRow[] {
  return members.map((m) => {
    const label = m.educationLevel?.en?.trim();
    if (label && label !== 'Not recorded') return m;
    return {
      ...m,
      educationLevel: resolveHouseholdMemberEducation(m.eid, m, m.age),
    };
  });
}

function enrichHouseholdMembers(
  members: HouseholdMemberSeed[],
): HouseholdMemberRow[] {
  return members.map(enrichHouseholdMember);
}

export const INDIVIDUAL_360_DATA: Record<string, Individual360Record> = {
  '784-1999-8392014-5': {
    lastDataRefresh: '15/12/2026 11:45 AM',
    profile: {
      eid: '784-1999-8392014-5',
      fullName: { en: 'Ahmed Mansoor Saeed Al-Ketbi', ar: 'أحمد منصور سعيد الكتبي' },
      dob: '14/05/1999',
      age: 27,
      gender: { en: 'Male', ar: 'ذكر' },
      nationality: { en: 'United Arab Emirates', ar: 'الإمارات العربية المتحدة' },
      maritalStatus: { en: 'Single', ar: 'أعزب' },
      primaryMobile: '+971 50 482 9104',
      secondaryMobile: '+971 56 310 4492',
      email: 'ahmed.alketbi99@uaepass.ae',
      currentAddress: {
        en: 'Villa 14, Street 9, Al Mushrif District',
        ar: 'فيلا 14، شارع 9، منطقة المشرف',
      },
      emirate: { en: 'Abu Dhabi', ar: 'أبوظبي' },
      region: { en: 'Abu Dhabi Island', ar: 'جزيرة أبوظبي' },
      housingType: { en: 'Government Grant Villa (Family)', ar: 'فيلا منحة حكومية (عائلية)' },
      preferredContactMethod: { en: 'UAE Pass / SMS', ar: 'الهوية الرقمية / رسالة نصية' },
      deceased: { isDeceased: false },
      incapacitated: { isIncapacitated: false },
      disabilityHealth: {
        hasDisability: false,
        healthCondition: { en: 'None Reported', ar: 'لا يوجد' },
        documentationStatus: { en: 'Verified Clear (DOH)', ar: 'موثق سليم (دائرة الصحة)' },
        effectiveDate: '01/01/2026',
      },
      provenance: {
        sourceSystem: 'ICP / UAE Pass',
        lastVerifiedAt: '15/12/2026 08:00',
        lastUpdatedAt: '12/12/2026 14:20',
      },
      addressHistory: DEMO_AHMED_ADDRESS_HISTORY,
    },
    applications: [
      {
        applicationNumber: 'SSP-2026-884120',
        applicationType: { en: 'Standard Social Support', ar: 'الدعم الاجتماعي الأساسي' },
        applicationStatus: 'Approved',
        isCurrentActive: true,
        individualRole: 'Family Member',
        relationshipToHoh: { en: 'Son', ar: 'ابن' },
        hohName: { en: 'Mansoor Saeed Al-Ketbi', ar: 'منصور سعيد الكتبي' },
        hohEid: '784-1978-4512903-1',
        creationDate: '10/01/2026',
        submissionDate: '12/01/2026',
        approvalDate: '28/01/2026',
        releaseDate: '01/02/2026',
        currentVersion: 'v4',
        benefitStatus: 'Active',
        householdMemberCount: 4,
        supportLine: { en: 'AED 13,500 / month', ar: '13,500 درهم / شهرياً' },
      },
      {
        applicationNumber: 'SSP-2023-410982',
        applicationType: { en: 'Emergency Housing Supplement', ar: 'بدل السكن الطارئ' },
        applicationStatus: 'Closed',
        isCurrentActive: false,
        individualRole: 'Family Member',
        relationshipToHoh: { en: 'Son', ar: 'ابن' },
        hohName: { en: 'Mansoor Saeed Al-Ketbi', ar: 'منصور سعيد الكتبي' },
        hohEid: '784-1978-4512903-1',
        creationDate: '05/03/2023',
        submissionDate: '06/03/2023',
        approvalDate: '19/03/2023',
        releaseDate: '25/03/2023',
        closureDate: '31/12/2025',
        closureReason: {
          en: 'Consolidated into unified SSP-2026 family file',
          ar: 'تم الدمج في ملف الأسرة الموحد SSP-2026',
        },
        currentVersion: 'v1.0',
        benefitStatus: 'Stopped',
        householdMemberCount: 4,
        supportLine: { en: 'AED 4,000 / month', ar: '4,000 درهم / شهرياً' },
      },
      {
        applicationNumber: 'SSP-2024-771204',
        applicationType: { en: 'Education Support Add-on', ar: 'ملحق دعم تعليمي' },
        applicationStatus: 'Closed',
        isCurrentActive: false,
        individualRole: 'Family Member',
        relationshipToHoh: { en: 'Son', ar: 'ابن' },
        hohName: { en: 'Mansoor Saeed Al-Ketbi', ar: 'منصور سعيد الكتبي' },
        hohEid: '784-1978-4512903-1',
        creationDate: '01/09/2024',
        submissionDate: '03/09/2024',
        approvalDate: '15/09/2024',
        releaseDate: '01/10/2024',
        closureDate: '30/06/2025',
        currentVersion: 'v2.1',
        benefitStatus: 'Stopped',
        householdMemberCount: 4,
        supportLine: { en: 'AED 1,200 / month', ar: '1,200 درهم / شهرياً' },
      },
      {
        applicationNumber: 'SSP-2022-556018',
        applicationType: { en: 'Winter utility relief', ar: 'إعفاء مرافق شتوي' },
        applicationStatus: 'Closed',
        isCurrentActive: false,
        individualRole: 'Family Member',
        relationshipToHoh: { en: 'Son', ar: 'ابن' },
        hohName: { en: 'Mansoor Saeed Al-Ketbi', ar: 'منصور سعيد الكتبي' },
        hohEid: '784-1978-4512903-1',
        creationDate: '12/11/2022',
        submissionDate: '14/11/2022',
        approvalDate: '28/11/2022',
        releaseDate: '01/12/2022',
        closureDate: '31/03/2023',
        currentVersion: 'v1.0',
        benefitStatus: 'Stopped',
        householdMemberCount: 3,
        supportLine: { en: 'AED 800 / month', ar: '800 درهم / شهرياً' },
      },
      {
        applicationNumber: 'SSP-2021-339447',
        applicationType: { en: 'COVID recovery grant', ar: 'منحة تعافي كوفيد' },
        applicationStatus: 'Closed',
        isCurrentActive: false,
        individualRole: 'Family Member',
        relationshipToHoh: { en: 'Son', ar: 'ابن' },
        hohName: { en: 'Mansoor Saeed Al-Ketbi', ar: 'منصور سعيد الكتبي' },
        hohEid: '784-1978-4512903-1',
        creationDate: '05/06/2021',
        submissionDate: '06/06/2021',
        approvalDate: '18/06/2021',
        releaseDate: '01/07/2021',
        closureDate: '31/12/2021',
        currentVersion: 'v1.0',
        benefitStatus: 'Stopped',
        householdMemberCount: 3,
        supportLine: { en: 'AED 2,000 / month', ar: '2,000 درهم / شهرياً' },
      },
      {
        applicationNumber: 'SSP-2020-218903',
        applicationType: { en: 'Job seeker bridging', ar: 'دعم انتقالي للباحثين' },
        applicationStatus: 'Closed',
        isCurrentActive: false,
        individualRole: 'Family Member',
        relationshipToHoh: { en: 'Son', ar: 'ابن' },
        hohName: { en: 'Mansoor Saeed Al-Ketbi', ar: 'منصور سعيد الكتبي' },
        hohEid: '784-1978-4512903-1',
        creationDate: '20/03/2020',
        submissionDate: '22/03/2020',
        approvalDate: '10/04/2020',
        releaseDate: '01/05/2020',
        closureDate: '30/09/2020',
        currentVersion: 'v1.0',
        benefitStatus: 'Stopped',
        householdMemberCount: 3,
        supportLine: { en: 'AED 1,500 / month', ar: '1,500 درهم / شهرياً' },
      },
    ],
    cocHistory: DEMO_HOUSEHOLD_COC_HISTORY,
    eligibility: {
      status: 'Eligible',
      assessmentDate: '01/11/2026',
      assessmentVersion: 'ELG-v3.2',
      effectiveDate: '01/11/2026',
      supportLine: { en: 'Family Support Line (4 Members)', ar: 'خط دعم الأسرة (4 أفراد)' },
      totalCalculatedIncome: 5000,
      householdSize: 4,
      eligibilityThreshold: 13500,
      outcome: {
        en: 'Eligible — Household income below support line threshold',
        ar: 'مؤهل — دخل الأسرة أقل من عتبة خط الدعم',
      },
    },
    benefits: {
      individualLevel: {
        attributedAmount: 2200,
        component: { en: 'Adult Dependent Allowance', ar: 'علاوة معال بالغ' },
        entitlement: 2200,
        deduction: 500,
        netBenefit: 1700,
      },
      householdLevel: {
        totalBenefitAmount: 8500,
        supportLine: { en: 'AED 13,500 Support Line', ar: 'خط الدعم 13,500 درهم' },
        totalHouseholdIncome: 5000,
        totalDeductions: 500,
        netPayableBenefit: 8000,
        effectiveFrom: '01/02/2026',
        effectiveTo: '31/01/2027',
        paymentStatus: 'Paid',
      },
    },
    income: {
      totalMonthlyIncome: 3320,
      declaredTotal: 1920,
      verifiedTotal: 3320,
      eligibilityUsedTotal: 1800,
      sources: [
        {
          id: 'INC-01',
          incomeType: { en: 'Employment Income', ar: 'دخل التوظيف' },
          source: { en: 'Al-Futtaim Retail Group (Nafis)', ar: 'مجموعة الفطيم للتجزئة (نافس)' },
          monthlyAmount: 3200,
          annualAmount: 38400,
          declaredMonthly: 3200,
          verifiedMonthly: 3200,
          eligibilityUsedMonthly: 0,
          verificationType: 'Verified',
          usedInLatestEligibility: false,
          provenance: {
            sourceSystem: 'Nafis / GPSSA',
            lastVerifiedAt: '10/12/2026 09:30',
            lastUpdatedAt: '10/12/2026 09:30',
          },
        },
        {
          id: 'INC-02',
          incomeType: { en: 'Other Income (Declared)', ar: 'دخل آخر (مُصرّح به)' },
          source: { en: 'Freelance Design Stipend', ar: 'مكافأة تصميم حر' },
          monthlyAmount: 1800,
          annualAmount: 21600,
          declaredMonthly: 1800,
          verifiedMonthly: 0,
          eligibilityUsedMonthly: 1800,
          verificationType: 'Declared',
          usedInLatestEligibility: true,
          provenance: {
            sourceSystem: 'SSP Applicant Declaration',
            lastVerifiedAt: '01/11/2026 11:00',
            lastUpdatedAt: '01/11/2026 11:00',
          },
        },
        {
          id: 'INC-03',
          incomeType: { en: 'Investment Income', ar: 'دخل الاستثمار' },
          source: { en: 'ADX retail dividend — FAB securities', ar: 'توزيعات أسواق أبوظبي' },
          monthlyAmount: 120,
          annualAmount: 1440,
          declaredMonthly: 120,
          verifiedMonthly: 120,
          eligibilityUsedMonthly: 0,
          verificationType: 'Verified',
          usedInLatestEligibility: false,
          provenance: {
            sourceSystem: 'ADX / Broker feed',
            lastVerifiedAt: '01/11/2026 08:30',
            lastUpdatedAt: '01/11/2026 08:30',
          },
        },
        {
          id: 'INC-04',
          incomeType: { en: 'Social Benefits', ar: 'منافع اجتماعية' },
          source: { en: 'Education allowance (prior year)', ar: 'بدل تعليم (السنة السابقة)' },
          monthlyAmount: 0,
          annualAmount: 0,
          declaredMonthly: 0,
          verifiedMonthly: 0,
          eligibilityUsedMonthly: 0,
          verificationType: 'Verified',
          usedInLatestEligibility: false,
          provenance: {
            sourceSystem: 'SSP',
            lastVerifiedAt: '01/06/2026 10:00',
            lastUpdatedAt: '01/06/2026 10:00',
          },
        },
      ],
    },
    wealth: {
      totalProperties: {
        count: 5,
        estimatedValue: 97450,
        details: [
          {
            en: 'Government grant villa — Al Mushrif (occupant, exempt from wealth count)',
            ar: 'فيلا منحة حكومية — المشرف (مقيم، معفاة من احتساب الثروة)',
          },
          {
            en: 'Inherited agricultural plot share — Al Ain (25%)',
            ar: 'حصة قطعة زراعية موروثة — العين (25%)',
          },
          {
            en: 'Vacant residential plot — Al Shamkha',
            ar: 'قطعة سكنية شاغرة — الشامخة',
          },
          {
            en: 'Studio apartment — Al Reem Island (leased)',
            ar: 'شقة استوديو — جزيرة الريم (مؤجرة)',
          },
          {
            en: 'Townhouse share — Khalifa City (40% co-owned)',
            ar: 'حصة تاون هاوس — مدينة خليفة (40% ملكية مشتركة)',
          },
        ],
      },
      totalBusinessLicenses: {
        count: 2,
        details: [
          {
            en: 'Commercial license #CN-449102 — freelance graphic design (inactive)',
            ar: 'رخصة تجارية #CN-449102 — تصميم جرافيك حر (غير نشطة)',
          },
          {
            en: 'Home business license #HB-228410 — digital print services',
            ar: 'رخصة عمل منزلي #HB-228410 — خدمات طباعة رقمية',
          },
        ],
      },
      totalVehicles: {
        count: 5,
        estimatedValue: 118400,
        details: [
          { en: '2021 Nissan Altima (Plate: AUH-55219)', ar: 'نيسان ألتيما 2021 (لوحة: أبوظبي 55219)' },
          { en: '2018 Honda Civic (Plate: AUH-88341)', ar: 'هوندا سيفيك 2018 (لوحة: أبوظبي 88341)' },
          { en: '2019 Yamaha MT-07 (Plate: AUH-M-2901)', ar: 'دراجة ياماها MT-07 2019 (أبوظبي M-2901)' },
          { en: '2016 Toyota Hilux (Plate: AUH-77102)', ar: 'تويوتا هايلكس 2016 (لوحة: أبوظبي 77102)' },
          { en: '2023 Hyundai Tucson (Plate: AUH-90218)', ar: 'هيونداي توسان 2023 (لوحة: أبوظبي 90218)' },
        ],
      },
      totalSavings: 18500,
      totalStocksInvestments: 15650,
      totalWealthValue: 249400,
      wealthThreshold: 250000,
      thresholdExceeded: false,
      assessmentStatus: { en: 'Within Permitted Wealth Limit', ar: 'ضمن حد الثروة المسموح به' },
      lastAssessmentDate: '01/11/2026',
      provenance: {
        sourceSystem: 'DMT / ADX / ITC / Central Bank Sync',
        lastVerifiedAt: '01/11/2026 07:15',
        lastUpdatedAt: '01/11/2026 07:15',
      },
    },
    empowerment: {
      activatableStatus: 'Activatable',
      activationStatus: { en: 'Activated — Mandatory Track', ar: 'مُفعّل — مسار إلزامي' },
      activationDate: '01/07/2026',
      currentEmpowermentStatus: { en: 'Placed in Employment (Probation)', ar: 'تم التوظيف (فترة تجربة)' },
      contractDeclaration: {
        contractRequired: true,
        contractStatus: { en: 'Active activation agreement', ar: 'اتفاقية تمكين سارية' },
        declarationStatus: 'Signed',
        signingDate: '04/07/2026',
        expiryDate: '04/07/2027',
      },
      pep: {
        exists: true,
        status: 'Completed',
        creationDate: '06/07/2026',
        completionDate: '18/07/2026',
        currentStage: { en: 'Stage 4: Job Placement & Retention', ar: 'المرحلة 4: التوظيف والاستدامة' },
      },
      nafis: {
        registered: true,
        registrationDate: '05/07/2026',
        registrationStatus: { en: 'Active — Subsidized Role', ar: 'نشط — وظيفة مدعومة' },
        employmentStatus: { en: 'Employed (Full-Time)', ar: 'موظف (دوام كامل)' },
        employer: { en: 'Al-Futtaim Retail Group', ar: 'مجموعة الفطيم للتجزئة' },
        employmentStartDate: '01/12/2026',
        employmentIncome: 3200,
        provenance: {
          sourceSystem: 'Nafis Integration Gateway',
          lastVerifiedAt: '10/12/2026 09:30',
          lastUpdatedAt: '10/12/2026 09:30',
        },
      },
      mawaheb: {
        registered: false,
        registrationStatus: { en: 'Not Registered', ar: 'غير مسجل' },
        lastStatusUpdate: '10/12/2026',
        currentProgram: { en: 'N/A — Routed via Nafis', ar: 'لا ينطبق — موجه عبر نافس' },
        provenance: {
          sourceSystem: 'Mawaheb Talent Hub',
          lastVerifiedAt: '10/12/2026 09:30',
          lastUpdatedAt: '10/12/2026 09:30',
        },
      },
      activatableDaysWithoutRegistration: DEMO_EMPOWERMENT_SLA_GREEN,
      offersSummary: {
        assigned: 8,
        accepted: 2,
        rejected: 1,
        unsuitable: 2,
        noResponse: 3,
        items: [
          {
            offerId: 'OFR-9081',
            offerTitle: { en: 'Customer Experience Associate', ar: 'مسؤول تجربة العملاء' },
            offerType: { en: 'Private Sector (Nafis)', ar: 'قطاع خاص (نافس)' },
            organization: { en: 'Al-Futtaim Retail Group', ar: 'مجموعة الفطيم للتجزئة' },
            assignedDate: '12/11/2026',
            response: 'Accepted',
            responseDate: '15/11/2026',
            currentStatus: { en: 'Hired — Started 01/12/2026', ar: 'تم التعيين — باشر 01/12/2026' },
          },
          {
            offerId: 'OFR-8840',
            offerTitle: { en: 'Logistics Coordinator', ar: 'منسق لوجستي' },
            offerType: { en: 'Private Sector', ar: 'قطاع خاص' },
            organization: { en: 'KEZAD Logistics LLC', ar: 'كيزاد للخدمات اللوجستية' },
            assignedDate: '02/10/2026',
            response: 'Rejected',
            responseDate: '05/10/2026',
            reason: { en: 'Shift hours conflicted with evening certification', ar: 'تعارض ساعات العمل مع دورة مسائية' },
            currentStatus: { en: 'Closed — Reviewed by Case Manager', ar: 'مغلق — تمت المراجعة' },
          },
          {
            offerId: 'OFR-8722',
            offerTitle: { en: 'Retail Associate (Mall)', ar: 'مندوب تجزئة (مول)' },
            offerType: { en: 'Private Sector (Nafis)', ar: 'قطاع خاص (نافس)' },
            organization: { en: 'Majid Al Futtaim', ar: 'ماجد الفطيم' },
            assignedDate: '28/09/2026',
            response: 'No Response',
            currentStatus: { en: 'Expired', ar: 'منتهي' },
          },
          {
            offerId: 'OFR-8610',
            offerTitle: { en: 'Warehouse Assistant', ar: 'مساعد مستودع' },
            offerType: { en: 'Private Sector', ar: 'قطاع خاص' },
            organization: { en: 'AD Ports Logistics', ar: 'لوجستيات موانئ أبوظبي' },
            assignedDate: '15/09/2026',
            response: 'Unsuitable',
            responseDate: '18/09/2026',
            currentStatus: { en: 'Closed', ar: 'مغلق' },
          },
          {
            offerId: 'OFR-8503',
            offerTitle: { en: 'Customer Support Agent', ar: 'وكيل دعم عملاء' },
            offerType: { en: 'Private Sector', ar: 'قطاع خاص' },
            organization: { en: 'Etisalat Digital', ar: 'اتصالات الرقمية' },
            assignedDate: '01/09/2026',
            response: 'No Response',
            currentStatus: { en: 'Reminder sent', ar: 'تم إرسال تذكير' },
          },
          {
            offerId: 'OFR-8420',
            offerTitle: { en: 'Junior Data Entry Clerk', ar: 'كاتب إدخال بيانات مبتدئ' },
            offerType: { en: 'Private Sector', ar: 'قطاع خاص' },
            organization: { en: 'Aldar Properties', ar: 'الدار' },
            assignedDate: '20/08/2026',
            response: 'Accepted',
            responseDate: '22/08/2026',
            currentStatus: { en: 'Withdrawn — accepted other role', ar: 'سُحب — قبول دور آخر' },
          },
          {
            offerId: 'OFR-8315',
            offerTitle: { en: 'Hospitality Trainee', ar: 'متدرب ضيافة' },
            offerType: { en: 'Private Sector (Nafis)', ar: 'قطاع خاص (نافس)' },
            organization: { en: 'Rotana Hotels', ar: 'روتانا' },
            assignedDate: '05/08/2026',
            response: 'Rejected',
            responseDate: '07/08/2026',
            currentStatus: { en: 'Closed', ar: 'مغلق' },
          },
          {
            offerId: 'OFR-8201',
            offerTitle: { en: 'Administrative Assistant', ar: 'مساعد إداري' },
            offerType: { en: 'Public Sector', ar: 'قطاع حكومي' },
            organization: { en: 'ADSSA HQ', ar: 'الهيئة — العامة' },
            assignedDate: '22/07/2026',
            response: 'No Response',
            currentStatus: { en: 'Escalated', ar: 'مُصعّد' },
          },
        ],
      },
      employmentProfile: {
        status: { en: 'Employed (Verified)', ar: 'موظف (موثق)' },
        employer: { en: 'Al-Futtaim Retail Group', ar: 'مجموعة الفطيم للتجزئة' },
        jobTitle: { en: 'Customer Experience Associate', ar: 'مسؤول تجربة العملاء' },
        startDate: '01/12/2026',
        declaredMonthlySalary: 1800,
        verifiedMonthlySalary: 3200,
        otherEmploymentIncome: 0,
        hasDiscrepancy: true,
        discrepancyNote: {
          en: 'Verified Nafis salary (AED 3,200) exceeds declared income (AED 1,800) by AED 1,400.',
          ar: 'الراتب الموثق في نافس (3,200 درهم) يتجاوز الدخل المُصرّح به (1,800 درهم) بمقدار 1,400 درهم.',
        },
        provenance: {
          sourceSystem: 'Nafis / MOHRE',
          lastVerifiedAt: '10/12/2026 09:30',
          lastUpdatedAt: '10/12/2026 09:30',
        },
      },
      educationAndSkills: {
        highestEducationLevel: { en: "Bachelor's Degree", ar: 'درجة البكالوريوس' },
        qualification: { en: 'B.Sc. in Business Administration', ar: 'بكالوريوس في إدارة الأعمال' },
        specialization: { en: 'Supply Chain & Operations', ar: 'سلاسل الإمداد والعمليات' },
        institution: { en: 'Higher Colleges of Technology (HCT)', ar: 'كليات التقنية العليا' },
        graduationYear: '2026',
        skills: [
          { en: 'Customer Relations', ar: 'علاقات العملاء' },
          { en: 'ERP Inventory Systems', ar: 'أنظمة تخطيط الموارد' },
          { en: 'Bilingual Communication (AR/EN)', ar: 'التواصل ثنائي اللغة' },
        ],
        experienceYears: 1,
        certifications: [{ en: 'ICDL & Digital Workplace Certificate', ar: 'شهادة الرخصة الدولية لقيادة الحاسوب' }],
      },
    },
    complianceCases: DEMO_AHMED_COMPLIANCE_CASES,
    rejectCases: DEMO_AHMED_REJECT_CASES,
    deductions: DEMO_AHMED_DEDUCTIONS,
    eligibilityHistory: DEMO_AHMED_ELIGIBILITY_HISTORY,
    wealthAssets: DEMO_AHMED_WEALTH_ASSETS,
    alerts: [
      {
        id: 'ALT-01',
        severity: 'CRITICAL',
        title: {
          en: 'Conflicting Employment/Income Data (Verified AED 3,200 vs Declared AED 1,800)',
          ar: 'تعارض بيانات الدخل والتوظيف (الموثق 3,200 درهم مقابل المُصرّح 1,800 درهم)',
        },
        personName: { en: 'Ahmed Mansoor Al-Ketbi', ar: 'أحمد منصور الكتبي' },
        personEid: '784-1999-8392014-5',
        applicationNumber: 'SSP-2026-884120',
        date: '10/12/2026',
        status: { en: 'Action Required', ar: 'يتطلب إجراء' },
      },
      {
        id: 'ALT-02',
        severity: 'CRITICAL',
        title: { en: 'Active Compliance Case (CMP-2026-3041)', ar: 'حالة امتثال نشطة (CMP-2026-3041)' },
        personName: { en: 'Ahmed Mansoor Al-Ketbi', ar: 'أحمد منصور الكتبي' },
        personEid: '784-1999-8392014-5',
        applicationNumber: 'SSP-2026-884120',
        date: '04/12/2026',
        status: { en: 'Active', ar: 'نشط' },
      },
      {
        id: 'ALT-03',
        severity: 'WARNING',
        title: { en: 'Open COC Application Pending Reassessment (RFCOC-12-03-26)', ar: 'طلب تغيير الظروف المعيشية مفتوح بانتظار إعادة التقييم' },
        personName: { en: 'Ahmed Mansoor Al-Ketbi', ar: 'أحمد منصور الكتبي' },
        personEid: '784-1999-8392014-5',
        applicationNumber: 'SSP-2026-884120',
        date: '03/12/2026',
        status: { en: 'Open', ar: 'مفتوح' },
      },
      {
        id: 'ALT-04',
        severity: 'WARNING',
        title: { en: 'Active Monthly Deduction (AED 500 / month)', ar: 'استقطاع شهري نشط (500 درهم / شهرياً)' },
        personName: { en: 'Ahmed Mansoor Al-Ketbi', ar: 'أحمد منصور الكتبي' },
        personEid: '784-1999-8392014-5',
        applicationNumber: 'SSP-2026-884120',
        date: '01/12/2026',
        status: { en: 'Active', ar: 'نشط' },
      },
      {
        id: 'ALT-05',
        severity: 'INFO',
        title: { en: 'Mawaheb Registration Missing (Routed via Nafis)', ar: 'عدم التسجيل في مواهب (موجه عبر نافس)' },
        personName: { en: 'Ahmed Mansoor Al-Ketbi', ar: 'أحمد منصور الكتبي' },
        personEid: '784-1999-8392014-5',
        applicationNumber: 'SSP-2026-884120',
        date: '10/12/2026',
        status: { en: 'Monitored', ar: 'تحت المتابعة' },
      },
      {
        id: 'ALT-06',
        severity: 'INFO',
        title: { en: 'PEP on track — stage 4', ar: 'خطة التمكين على المسار — المرحلة 4' },
        personName: { en: 'Ahmed Mansoor Al-Ketbi', ar: 'أحمد منصور الكتبي' },
        personEid: '784-1999-8392014-5',
        applicationNumber: 'SSP-2026-884120',
        date: '18/07/2026',
        status: { en: 'Info', ar: 'معلومة' },
      },
    ],
    timeline: [
      {
        id: 'TL-01',
        date: '10/12/2026',
        timestamp: '09:15',
        category: 'EMPOWERMENT',
        eventTitle: { en: 'Nafis Employment & Salary Synced (AED 3,200/mo)', ar: 'مزامنة توظيف وراتب نافس (3,200 درهم)' },
        summary: {
          en: 'Monthly salary and employer details verified against Nafis records.',
          ar: 'التحقق من الراتب الشهري وبيانات جهة العمل مقابل سجلات نافس.',
        },
        applicationVersion: 'v4',
        oldStatus: 'Activatable',
        newStatus: 'Employed (Verified)',
        reason: { en: 'Automated Nafis Gateway Sync', ar: 'مزامنة تلقائية من بوابة نافس' },
        sourceSystem: 'Nafis Gateway',
        performedBy: { en: 'System integration', ar: 'تكامل النظام' },
        financialBefore: 1800,
        financialAfter: 3200,
      },
      {
        id: 'TL-02',
        date: '04/12/2026',
        timestamp: '14:02',
        category: 'COMPLIANCE',
        eventTitle: { en: 'Compliance Case CMP-2026-3041 Opened', ar: 'فتح حالة امتثال CMP-2026-3041' },
        summary: {
          en: 'Investigation opened for declared income variance on member Ahmed.',
          ar: 'فتح تحقيق بسبب فرق في الدخل المُقرَّر للعضو أحمد.',
        },
        applicationVersion: 'v4',
        newStatus: 'Active',
        reason: { en: 'Income variance detected between Nafis and SSP declaration', ar: 'رصد فرق دخل بين نافس وإقرار الدعم' },
        referenceId: 'CMP-2026-3041',
        referenceKind: 'CASE',
        sourceSystem: 'Compliance & Enforcement',
        performedBy: { en: 'S. Al Mansoori', ar: 'س. المنصوري' },
      },
      {
        id: 'TL-03',
        date: '03/12/2026',
        timestamp: '11:48',
        category: 'COC',
        eventTitle: { en: 'RFCOC-12-03-26 Submitted', ar: 'تقديم طلب تغيير الظروف المعيشية RFCOC-12-03-26' },
        summary: {
          en: 'Change of circumstances for employment income increase submitted via TAMM.',
          ar: 'تقديم تغيير الظروف المعيشية لزيادة دخل التوظيف عبر تم.',
        },
        applicationVersion: 'v4',
        newStatus: 'Open',
        reason: { en: 'Employment income update', ar: 'تحديث دخل التوظيف' },
        referenceId: 'RFCOC-12-03-26',
        referenceKind: 'COC',
        sourceSystem: 'TAMM / SSP Portal',
        performedBy: { en: 'Ahmed Al-Ketbi (self-service)', ar: 'أحمد الكتبي (خدمة ذاتية)' },
      },
      {
        id: 'TL-04',
        date: '01/07/2026',
        category: 'EMPOWERMENT',
        eventTitle: { en: 'Activated in Activation track', ar: 'التسجيل في مسار التمكين' },
        summary: {
          en: 'Member marked activatable after graduation COC approval.',
          ar: 'تصنيف العضو ممّكناً بعد اعتماد تغيير الظروف المعيشية للتخرج.',
        },
        applicationVersion: 'v3 → v4',
        oldStatus: 'Student',
        newStatus: 'Activatable',
        reason: { en: 'University graduation COC approved', ar: 'اعتماد تغيير الظروف المعيشية للتخرج الجامعي' },
        referenceId: 'RFCOC-06-12-26',
        referenceKind: 'COC',
        sourceSystem: 'Activation (PEP)',
        performedBy: { en: 'M. Al Nuaimi', ar: 'م. النعيمي' },
      },
      {
        id: 'TL-05',
        date: '01/02/2026',
        category: 'BENEFIT',
        eventTitle: { en: 'SSP-2026-884120 Benefit Released', ar: 'صرف مخصصات الطلب SSP-2026-884120' },
        summary: {
          en: 'First household benefit payment released to member share.',
          ar: 'صرف أول دفعة مخصص أسري لحصة العضو.',
        },
        applicationVersion: 'v1',
        oldStatus: 'Approved',
        newStatus: 'Released',
        referenceId: 'SSP-2026-884120',
        referenceKind: 'PAYMENT',
        sourceSystem: 'Financial Disbursement',
        financialBefore: 0,
        financialAfter: 2200,
      },
      {
        id: 'TL-05B',
        date: '01/11/2026',
        timestamp: '08:00',
        category: 'ELIGIBILITY',
        eventTitle: {
          en: 'Eligibility reassessment completed',
          ar: 'اكتمال إعادة تقييم الأهلية',
        },
        summary: {
          en: 'Periodic reassessment confirmed eligible under assessment ELG-v3.2.',
          ar: 'أكد التقييم الدوري الأهلية بموجب ELG-v3.2.',
        },
        applicationVersion: 'v3 → v4',
        oldStatus: 'Eligible (v3)',
        newStatus: 'Eligible (v4)',
        referenceId: 'ELG-v3.2',
        referenceKind: 'APPLICATION',
        sourceSystem: 'Eligibility Engine',
        performedBy: { en: 'System batch', ar: 'دفعة نظام' },
      },
      {
        id: 'TL-06',
        date: '30/11/2026',
        category: 'VISIT',
        eventTitle: {
          en: 'Upcoming home visit scheduled',
          ar: 'زيارة منزلية قادمة مجدولة',
        },
        summary: {
          en: 'Field visit queued to verify employment COC declaration.',
          ar: 'جدولة زيارة ميدانية للتحقق من إقرار تغيير الظروف المعيشية للتوظيف.',
        },
        applicationVersion: 'v4',
        newStatus: 'Scheduled',
        reason: { en: 'Beneficiary Affairs · verify COC-99104', ar: 'شؤون المستفيدين · التحقق من COC-99104' },
        referenceId: 'HV-SSP-99104',
        referenceKind: 'VISIT',
        sourceSystem: 'Home Visits',
        performedBy: { en: 'Visit scheduling', ar: 'جدولة الزيارات' },
      },
      {
        id: 'TL-07',
        date: '18/06/2026',
        timestamp: '16:30',
        category: 'VISIT',
        eventTitle: {
          en: 'Home visit completed',
          ar: 'اكتملت الزيارة المنزلية',
        },
        summary: {
          en: 'Inspector confirmed household circumstances; medium risk outcome logged.',
          ar: 'أكد المفتش ظروف الأسرة؛ تسجيل نتيجة مخاطر متوسطة.',
        },
        applicationVersion: 'v3',
        newStatus: 'Completed',
        reason: { en: 'COC verification · risk Medium', ar: 'التحقق من تغيير الظروف المعيشية · مخاطر متوسطة' },
        referenceId: 'HV-SSP-88241',
        referenceKind: 'VISIT',
        sourceSystem: 'Home Visits',
        performedBy: { en: 'F. Al Ketbi', ar: 'ف. الكتبي' },
      },
      {
        id: 'TL-08',
        date: '10/02/2025',
        category: 'VISIT',
        eventTitle: {
          en: 'Application home visit completed',
          ar: 'اكتملت زيارة منزلية للطلب',
        },
        summary: {
          en: 'Initial application visit completed as part of assessment.',
          ar: 'اكتمال زيارة الطلب الأولية ضمن التقييم.',
        },
        applicationVersion: 'v1',
        newStatus: 'Completed',
        referenceId: 'HV-SSP-77001',
        referenceKind: 'VISIT',
        sourceSystem: 'Home Visits',
        performedBy: { en: 'K. Al Shamsi', ar: 'ك. الشامسي' },
      },
    ],
  },

  '784-1978-4512903-1': {
    lastDataRefresh: '15/12/2026 11:45 AM',
    profile: {
      eid: '784-1978-4512903-1',
      fullName: { en: 'Mansoor Saeed Obaid Al-Ketbi', ar: 'منصور سعيد عبيد الكتبي' },
      dob: '22/08/1978',
      age: 48,
      gender: { en: 'Male', ar: 'ذكر' },
      nationality: { en: 'United Arab Emirates', ar: 'الإمارات العربية المتحدة' },
      maritalStatus: { en: 'Married', ar: 'متزوج' },
      primaryMobile: '+971 50 612 7780',
      email: 'mansoor.alketbi78@uaepass.ae',
      currentAddress: {
        en: 'Villa 14, Street 9, Al Mushrif District',
        ar: 'فيلا 14، شارع 9، منطقة المشرف',
      },
      emirate: { en: 'Abu Dhabi', ar: 'أبوظبي' },
      region: { en: 'Abu Dhabi Island', ar: 'جزيرة أبوظبي' },
      housingType: { en: 'Government Grant Villa (Owner)', ar: 'فيلا منحة حكومية (مالك)' },
      preferredContactMethod: { en: 'Phone Call / SMS', ar: 'مكالمة هاتفية / رسالة نصية' },
      deceased: { isDeceased: false },
      incapacitated: { isIncapacitated: false },
      disabilityHealth: {
        hasDisability: true,
        disabilityType: { en: 'Physical / Mobility Impairment', ar: 'إعاقة حركية' },
        classification: { en: 'Category B — Partial Mobility Limitation', ar: 'الفئة ب — محدودية حركة جزئية' },
        healthCondition: { en: 'Chronic Lumbar Discopathy (Exempt from activation)', ar: 'انزلاق غضروفي مزمن (معفى من التمكين)' },
        healthImpact: { en: 'Exempts HOH from mandatory labor activation', ar: 'يعفي رب الأسرة من التمكين المهني الإلزامي' },
        documentationStatus: { en: 'Approved Medical Committee Report', ar: 'تقرير لجنة طبية معتمد' },
        effectiveDate: '10/01/2026',
        expiryDate: '10/01/2028',
      },
      provenance: {
        sourceSystem: 'ICP / DOH Medical Board',
        lastVerifiedAt: '15/12/2026 08:00',
        lastUpdatedAt: '10/01/2026 10:00',
      },
    },
    applications: [
      {
        applicationNumber: 'SSP-2026-884120',
        applicationType: { en: 'Standard Social Support', ar: 'الدعم الاجتماعي الأساسي' },
        applicationStatus: 'Approved',
        isCurrentActive: true,
        individualRole: 'Head of Household',
        relationshipToHoh: { en: 'Head of Household (Self)', ar: 'رب الأسرة (نفسه)' },
        hohName: { en: 'Mansoor Saeed Al-Ketbi', ar: 'منصور سعيد الكتبي' },
        hohEid: '784-1978-4512903-1',
        creationDate: '10/01/2026',
        submissionDate: '12/01/2026',
        approvalDate: '28/01/2026',
        releaseDate: '01/02/2026',
        currentVersion: 'v4',
        benefitStatus: 'Active',
        householdMemberCount: 4,
        supportLine: { en: 'AED 13,500 / month', ar: '13,500 درهم / شهرياً' },
      },
    ],
    cocHistory: DEMO_HOUSEHOLD_COC_HISTORY,
    eligibility: {
      status: 'Eligible',
      assessmentDate: '01/11/2026',
      assessmentVersion: 'ELG-v3.2',
      effectiveDate: '01/11/2026',
      supportLine: { en: 'Family Support Line (4 Members)', ar: 'خط دعم الأسرة (4 أفراد)' },
      totalCalculatedIncome: 5000,
      householdSize: 4,
      eligibilityThreshold: 13500,
      outcome: { en: 'Eligible — Active Beneficiary HOH', ar: 'مؤهل — رب أسرة مستفيد نشط' },
    },
    benefits: {
      individualLevel: {
        attributedAmount: 4300,
        component: { en: 'Head of Household Base Support', ar: 'الدعم الأساسي لرب الأسرة' },
        entitlement: 4300,
        deduction: 0,
        netBenefit: 4300,
      },
      householdLevel: {
        totalBenefitAmount: 8500,
        supportLine: { en: 'AED 13,500 Support Line', ar: 'خط الدعم 13,500 درهم' },
        totalHouseholdIncome: 5000,
        totalDeductions: 500,
        netPayableBenefit: 8000,
        effectiveFrom: '01/02/2026',
        effectiveTo: '31/01/2027',
        paymentStatus: 'Paid',
      },
    },
    income: {
      totalMonthlyIncome: 3200,
      declaredTotal: 3200,
      verifiedTotal: 3200,
      eligibilityUsedTotal: 3200,
      sources: [
        {
          id: 'INC-HOH-01',
          incomeType: { en: 'Retirement Pension', ar: 'معاش تقاعدي' },
          source: { en: 'Abu Dhabi Pension Fund (ADPF)', ar: 'صندوق أبوظبي للتقاعد' },
          monthlyAmount: 3200,
          annualAmount: 38400,
          verificationType: 'Verified',
          usedInLatestEligibility: true,
          provenance: {
            sourceSystem: 'ADPF Direct Integration',
            lastVerifiedAt: '14/12/2026 06:00',
            lastUpdatedAt: '14/12/2026 06:00',
          },
        },
        {
          id: 'INC-HOH-02',
          incomeType: { en: 'Rental income (declared)', ar: 'دخل إيجار (مُصرّح)' },
          source: { en: 'Al Ain agricultural plot — seasonal', ar: 'قطعة زراعية بالعين — موسمي' },
          monthlyAmount: 450,
          annualAmount: 5400,
          verificationType: 'Declared',
          usedInLatestEligibility: false,
          provenance: {
            sourceSystem: 'Applicant declaration',
            lastVerifiedAt: '01/11/2026 10:00',
            lastUpdatedAt: '01/11/2026 10:00',
          },
        },
        {
          id: 'INC-HOH-03',
          incomeType: { en: 'Investment dividends', ar: 'توزيعات استثمارية' },
          source: { en: 'ADX portfolio — ADSSA verified', ar: 'محفظة سوق أبوظبي' },
          monthlyAmount: 180,
          annualAmount: 2160,
          verificationType: 'Verified',
          usedInLatestEligibility: false,
          provenance: {
            sourceSystem: 'ADX',
            lastVerifiedAt: '14/12/2026 06:00',
            lastUpdatedAt: '14/12/2026 06:00',
          },
        },
        {
          id: 'INC-HOH-04',
          incomeType: { en: 'Spouse stipend', ar: 'بدل زوجة' },
          source: { en: 'Mawaheb micro-enterprise (Fatima)', ar: 'مشروع منزلي صغير — فاطمة' },
          monthlyAmount: 600,
          annualAmount: 7200,
          verificationType: 'Verified',
          usedInLatestEligibility: true,
          provenance: {
            sourceSystem: 'Mawaheb',
            lastVerifiedAt: '10/12/2026 09:00',
            lastUpdatedAt: '10/12/2026 09:00',
          },
        },
        {
          id: 'INC-HOH-05',
          incomeType: { en: 'Dependent contribution', ar: 'مساهمة معال' },
          source: { en: 'Khalid — part-time employment', ar: 'خالد — عمل جزئي' },
          monthlyAmount: 1200,
          annualAmount: 14400,
          verificationType: 'Verified',
          usedInLatestEligibility: true,
          provenance: {
            sourceSystem: 'Nafis',
            lastVerifiedAt: '10/12/2026 09:30',
            lastUpdatedAt: '10/12/2026 09:30',
          },
        },
        {
          id: 'INC-HOH-06',
          incomeType: { en: 'Other (Ahmed declared)', ar: 'أخرى (إقرار أحمد)' },
          source: { en: 'Freelance design — household roll-up', ar: 'تصميم حر — إجمالي الأسرة' },
          monthlyAmount: 350,
          annualAmount: 4200,
          verificationType: 'Declared',
          usedInLatestEligibility: true,
          provenance: {
            sourceSystem: 'SSP roll-up',
            lastVerifiedAt: '01/12/2026 11:00',
            lastUpdatedAt: '01/12/2026 11:00',
          },
        },
      ],
    },
    wealth: {
      totalProperties: {
        count: 1,
        estimatedValue: 0,
        details: [{ en: 'Primary Residence — Government Grant Villa (Exempt)', ar: 'سكن رئيسي — فيلا منحة حكومية (معفى)' }],
      },
      totalBusinessLicenses: { count: 0, details: [] },
      totalVehicles: {
        count: 1,
        estimatedValue: 65000,
        details: [{ en: '2019 Toyota Land Cruiser Prado', ar: 'تويوتا لاندكروزر برادو 2019' }],
      },
      totalSavings: 28000,
      totalStocksInvestments: 12000,
      totalWealthValue: 105000,
      wealthThreshold: 250000,
      thresholdExceeded: false,
      assessmentStatus: { en: 'Within Permitted Wealth Limit', ar: 'ضمن حد الثروة المسموح به' },
      lastAssessmentDate: '01/11/2026',
      provenance: {
        sourceSystem: 'DMT / ADX / Central Bank Sync',
        lastVerifiedAt: '01/11/2026 07:15',
        lastUpdatedAt: '01/11/2026 07:15',
      },
    },
    wealthAssets: DEMO_MANSOOR_HOH_WEALTH_ASSETS,
    empowerment: {
      activatableStatus: 'Non-Activatable',
      activationStatus: { en: 'Exempt — Medical Board Approval', ar: 'معفى — اعتماد اللجنة الطبية' },
      currentEmpowermentStatus: { en: 'Exempt (Health Condition)', ar: 'معفى (حالة صحية)' },
      nonActivationReason: {
        en: 'Approved Medical Committee Exemption (Valid until 10/01/2028)',
        ar: 'إعفاء معتمد من اللجنة الطبية (ساري حتى 10/01/2028)',
      },
      contractDeclaration: {
        contractRequired: false,
        contractStatus: { en: 'Not Required', ar: 'غير مطلوب' },
        declarationStatus: 'Signed',
        signingDate: '12/01/2026',
      },
      pep: { exists: false, status: 'Not Completed' },
      nafis: {
        registered: false,
        registrationStatus: { en: 'Exempt', ar: 'معفى' },
        employmentStatus: { en: 'Retired (Medical)', ar: 'متقاعد (طبي)' },
        employer: { en: 'Not applicable — exempt', ar: 'لا ينطبق — معفى' },
        employmentStartDate: '—',
        employmentIncome: 0,
        provenance: { sourceSystem: 'Nafis', lastVerifiedAt: '10/12/2026', lastUpdatedAt: '10/12/2026' },
      },
      mawaheb: {
        registered: false,
        registrationStatus: { en: 'Exempt', ar: 'معفى' },
        lastStatusUpdate: '10/12/2026',
        currentProgram: { en: 'Exempt — medical board', ar: 'معفى — اللجنة الطبية' },
        provenance: { sourceSystem: 'Mawaheb', lastVerifiedAt: '10/12/2026', lastUpdatedAt: '10/12/2026' },
      },
      activatableDaysWithoutRegistration: { days: 0, zone: 'GREEN', ruleThresholdDays: 30 },
      offersSummary: empowermentOffersSummary(DEMO_EXEMPT_JOB_OFFERS),
      employmentProfile: {
        status: { en: 'Retired', ar: 'متقاعد' },
        employer: { en: 'Former — Abu Dhabi Government', ar: 'سابق — حكومة أبوظبي' },
        jobTitle: { en: 'Administrative Officer (retired 2018)', ar: 'موظف إداري (تقاعد 2018)' },
        startDate: '01/09/1998',
        declaredMonthlySalary: 0,
        verifiedMonthlySalary: 0,
        otherEmploymentIncome: 4200,
        hasDiscrepancy: false,
        provenance: { sourceSystem: 'ADPF', lastVerifiedAt: '14/12/2026', lastUpdatedAt: '14/12/2026' },
      },
      educationAndSkills: {
        highestEducationLevel: { en: 'Secondary School Certificate', ar: 'شهادة الثانوية العامة' },
        qualification: { en: 'General Secondary', ar: 'الثانوية العامة' },
        specialization: { en: 'General', ar: 'عام' },
        institution: { en: 'Al Ain Secondary School', ar: 'مدرسة العين الثانوية' },
        graduationYear: '1996',
        skills: [{ en: 'Public Administration', ar: 'الإدارة العامة' }],
        experienceYears: 22,
        certifications: [
          { en: 'Government service record (22 years)', ar: 'سجل خدمة حكومية (22 سنة)' },
        ],
      },
    },
    complianceCases: DEMO_HOUSEHOLD_COMPLIANCE_CASES,
    rejectCases: DEMO_HOUSEHOLD_REJECT_CASES,
    deductions: DEMO_HOUSEHOLD_DEDUCTIONS,
    eligibilityHistory: DEMO_HOUSEHOLD_ELIGIBILITY_HISTORY,
    alerts: [
      {
        id: 'ALT-HOH-01',
        severity: 'WARNING',
        title: { en: 'Household-Level Monthly Deduction Active (AED 500/mo)', ar: 'استقطاع شهري نشط على مستوى الأسرة (500 درهم)' },
        personName: { en: 'Mansoor Saeed Al-Ketbi', ar: 'منصور سعيد الكتبي' },
        personEid: '784-1978-4512903-1',
        applicationNumber: 'SSP-2026-884120',
        date: '01/12/2026',
        status: { en: 'Active', ar: 'نشط' },
      },
      {
        id: 'ALT-HOH-02',
        severity: 'CRITICAL',
        title: { en: 'Active payment hold (HLD-1042)', ar: 'إيقاف دفع نشط (HLD-1042)' },
        personName: { en: 'Mansoor Saeed Al-Ketbi', ar: 'منصور سعيد الكتبي' },
        personEid: '784-1978-4512903-1',
        applicationNumber: 'SSP-2026-884120',
        date: '15/12/2026',
        status: { en: 'Active', ar: 'نشط' },
      },
      {
        id: 'ALT-HOH-03',
        severity: 'WARNING',
        title: { en: 'Open COC RFCOC-12-03-26', ar: 'تغيير ظروف مفتوح RFCOC-12-03-26' },
        personName: { en: 'Ahmed Mansoor Al-Ketbi', ar: 'أحمد منصور الكتبي' },
        personEid: '784-1999-8392014-5',
        applicationNumber: 'SSP-2026-884120',
        date: '03/12/2026',
        status: { en: 'Open', ar: 'مفتوح' },
      },
      {
        id: 'ALT-HOH-04',
        severity: 'INFO',
        title: { en: 'Scheduled home visit 30/11/2026', ar: 'زيارة منزلية مجدولة 30/11/2026' },
        personName: { en: 'Mansoor Saeed Al-Ketbi', ar: 'منصور سعيد الكتبي' },
        personEid: '784-1978-4512903-1',
        applicationNumber: 'SSP-2026-884120',
        date: '25/11/2026',
        status: { en: 'Scheduled', ar: 'مجدول' },
      },
      {
        id: 'ALT-HOH-05',
        severity: 'WARNING',
        title: { en: 'Fund recovery schedule active (CMP-2026-3041)', ar: 'جدول استرداد نشط' },
        personName: { en: 'Ahmed Mansoor Al-Ketbi', ar: 'أحمد منصور الكتبي' },
        personEid: '784-1999-8392014-5',
        applicationNumber: 'SSP-2026-884120',
        date: '04/12/2026',
        status: { en: 'Active', ar: 'نشط' },
      },
      {
        id: 'ALT-HOH-06',
        severity: 'INFO',
        title: { en: '12 household members on file', ar: '12 أفراد مسجلون في الملف' },
        personName: { en: 'Mansoor Saeed Al-Ketbi', ar: 'منصور سعيد الكتبي' },
        personEid: '784-1978-4512903-1',
        applicationNumber: 'SSP-2026-884120',
        date: '10/01/2026',
        status: { en: 'Info', ar: 'معلومة' },
      },
      {
        id: 'ALT-HOH-07',
        severity: 'WARNING',
        title: { en: 'Eligibility reassessment due Q1 2027', ar: 'إعادة تقييم أهلية مستحقة الربع الأول 2027' },
        personName: { en: 'Mansoor Saeed Al-Ketbi', ar: 'منصور سعيد الكتبي' },
        personEid: '784-1978-4512903-1',
        applicationNumber: 'SSP-2026-884120',
        date: '01/12/2026',
        status: { en: 'Planned', ar: 'مخطط' },
      },
      {
        id: 'ALT-HOH-08',
        severity: 'INFO',
        title: { en: 'Wealth sync completed (Nov 2026)', ar: 'اكتمال مزامنة الثروة (نوفمبر 2026)' },
        personName: { en: 'Mansoor Saeed Al-Ketbi', ar: 'منصور سعيد الكتبي' },
        personEid: '784-1978-4512903-1',
        applicationNumber: 'SSP-2026-884120',
        date: '01/11/2026',
        status: { en: 'Closed', ar: 'مغلق' },
      },
      {
        id: 'ALT-HOH-09',
        severity: 'CRITICAL',
        title: { en: 'Member compliance flag — Ahmed', ar: 'علم امتثال — أحمد' },
        personName: { en: 'Ahmed Mansoor Al-Ketbi', ar: 'أحمد منصور الكتبي' },
        personEid: '784-1999-8392014-5',
        applicationNumber: 'SSP-2026-884120',
        date: '04/12/2026',
        status: { en: 'Active case', ar: 'قضية نشطة' },
      },
    ],
    timeline: [
      {
        id: 'TL-HOH-01',
        date: '01/02/2026',
        category: 'BENEFIT',
        eventTitle: { en: 'Initial Benefit Released (AED 8,500/mo)', ar: 'بدء صرف المخصص الأسري (8,500 درهم)' },
        applicationVersion: 'v1',
        newStatus: 'Released',
      },
    ],
  },

  '784-1982-6631094-8': FATIMA_AL_DHAHERI_STUB,
  '784-2011-3910482-2': MARIAM_AL_KETBI_STUB,
  '784-2003-5517283-4': KHALID_SLA_AMBER_DEMO_STUB,
  '784-1988-4412098-2': OMAR_SLA_RED_DEMO_STUB,
};

export const HOUSEHOLD_360_DATA: Record<string, Household360Record> = {
  'SSP-2026-884120': {
    applicationNumber: 'SSP-2026-884120',
    applicationType: { en: 'Standard Social Support', ar: 'الدعم الاجتماعي الأساسي' },
    currentStatus: 'Approved',
    hohName: { en: 'Mansoor Saeed Obaid Al-Ketbi', ar: 'منصور سعيد عبيد الكتبي' },
    hohEid: '784-1978-4512903-1',
    creationDate: '10/01/2026',
    submissionDate: '12/01/2026',
    approvalDate: '28/01/2026',
    releaseDate: '01/02/2026',
    benefitStartDate: '01/02/2026',
    payoutEffectiveTo: '31/01/2027',
    applicationVersion: 'v4',
    supportLine: { en: 'AED 19,500 / month (12-Member Household)', ar: '19,500 درهم / شهرياً (أسرة من 12 أفراد)' },
    lastDataRefresh: '15/12/2026 11:45 AM',
    eligibility: {
      status: 'Eligible',
      assessmentDate: '01/11/2026',
      assessmentVersion: 'ELG-v3.2',
      effectiveDate: '01/11/2026',
      supportLine: { en: 'Family Support Line (12 Members)', ar: 'خط دعم الأسرة (12 أفراد)' },
      totalCalculatedIncome: 9950,
      householdSize: 12,
      eligibilityThreshold: 19500,
      outcome: { en: 'Eligible — Net Gap AED 9,550 covered', ar: 'مؤهل — تغطية فجوة الدخل بمقدار 9,550 درهم' },
    },
    financials: {
      totalHouseholdIncome: 9950,
      totalBenefitAmount: 12600,
      totalDeductions: 500,
      netPayableBenefit: 12100,
      incomeToSupportLineRatio: 51,
    },
    householdWealth: {
      totalProperties: 3,
      totalVehicles: 4,
      totalBusinessLicenses: 2,
      totalSavings: 42500,
      totalStocks: 19500,
      totalCombinedWealth: 211900,
      wealthThreshold: 250000,
      thresholdExceeded: false,
      assessmentStatus: {
        en: 'Within permitted household wealth limit',
        ar: 'ضمن حد الثروة المسموح للأسرة',
      },
    },
    members: enrichHouseholdMembers([
      {
        eid: '784-1978-4512903-1',
        name: { en: 'Mansoor Saeed Al-Ketbi', ar: 'منصور سعيد الكتبي' },
        relationshipToHoh: { en: 'Head of Household', ar: 'رب الأسرة' },
        status: 'Active',
        monthlyIncome: 3200,
        attributedBenefit: 4300,
        empowermentStatus: 'Non-Activatable',
        complianceFlag: 'Clear',
      },
      {
        eid: '784-1982-6631094-8',
        name: { en: 'Fatima Khalifa Al-Dhaheri', ar: 'فاطمة خليفة الظاهري' },
        relationshipToHoh: { en: 'Spouse', ar: 'زوجة' },
        status: 'Active',
        monthlyIncome: 0,
        attributedBenefit: 1200,
        empowermentStatus: 'Non-Activatable',
        complianceFlag: 'Clear',
      },
      {
        eid: '784-1999-8392014-5',
        name: { en: 'Ahmed Mansoor Al-Ketbi', ar: 'أحمد منصور الكتبي' },
        relationshipToHoh: { en: 'Son', ar: 'ابن' },
        status: 'Active',
        monthlyIncome: 1800,
        attributedBenefit: 2200,
        empowermentStatus: 'Activatable',
        complianceFlag: 'Active Case',
        complianceCaseStatus: 'ActionRequired',
      },
      {
        eid: '784-2011-3910482-2',
        name: { en: 'Mariam Mansoor Al-Ketbi', ar: 'مريم منصور الكتبي' },
        relationshipToHoh: { en: 'Daughter (Minor)', ar: 'ابنة (قاصر)' },
        status: 'Active',
        monthlyIncome: 0,
        attributedBenefit: 800,
        empowermentStatus: 'N/A',
        complianceFlag: 'Clear',
      },
      {
        eid: '784-2003-5517283-4',
        name: { en: 'Khalid Mansoor Al-Ketbi', ar: 'خالد منصور الكتبي' },
        relationshipToHoh: { en: 'Son', ar: 'ابن' },
        status: 'Active',
        monthlyIncome: 2100,
        attributedBenefit: 1900,
        empowermentStatus: 'Activatable',
        complianceFlag: 'Clear',
      },
      {
        eid: '784-1975-8802146-7',
        name: { en: 'Saeed Obaid Al-Ketbi', ar: 'سعيد عبيد الكتبي' },
        relationshipToHoh: { en: 'Father', ar: 'الأب' },
        status: 'Active',
        monthlyIncome: 0,
        attributedBenefit: 0,
        empowermentStatus: 'Non-Activatable',
        complianceFlag: 'Clear',
      },
      {
        eid: '784-1958-1109384-3',
        name: { en: 'Latifa Obaid Al-Ketbi', ar: 'لطيفة عبيد الكتبي' },
        relationshipToHoh: { en: 'Mother', ar: 'الأم' },
        status: 'Active',
        monthlyIncome: 0,
        attributedBenefit: 0,
        empowermentStatus: 'N/A',
        complianceFlag: 'Clear',
      },
      {
        eid: '784-2008-7721059-1',
        name: { en: 'Sara Ahmed Al-Ketbi', ar: 'سارة أحمد الكتبي' },
        relationshipToHoh: { en: 'Daughter-in-law', ar: 'زوجة الابن' },
        status: 'Active',
        monthlyIncome: 950,
        attributedBenefit: 400,
        empowermentStatus: 'Activatable',
        complianceFlag: 'Clear',
      },
      {
        eid: '784-2018-0043812-6',
        name: { en: 'Hamdan Khalid Al-Ketbi', ar: 'حمدان خالد الكتبي' },
        relationshipToHoh: { en: 'Grandson (Minor)', ar: 'حفيد (قاصر)' },
        status: 'Active',
        monthlyIncome: 0,
        attributedBenefit: 600,
        empowermentStatus: 'N/A',
        complianceFlag: 'Clear',
      },
      {
        eid: '784-1988-4412098-2',
        name: { en: 'Omar Saeed Al-Ketbi', ar: 'عمر سعيد الكتبي' },
        relationshipToHoh: { en: 'Brother', ar: 'أخ' },
        status: 'Active',
        monthlyIncome: 1400,
        attributedBenefit: 750,
        empowermentStatus: 'Activatable',
        complianceFlag: 'Clear',
      },
      {
        eid: '784-2015-8810346-9',
        name: { en: 'Noora Ahmed Al-Ketbi', ar: 'نورة أحمد الكتبي' },
        relationshipToHoh: { en: 'Niece', ar: 'ابنة الأخ' },
        status: 'Active',
        monthlyIncome: 0,
        attributedBenefit: 0,
        empowermentStatus: 'N/A',
        complianceFlag: 'Clear',
      },
      {
        eid: '784-2010-2291847-3',
        name: { en: 'Youssef Omar Al-Ketbi', ar: 'يوسف عمر الكتبي' },
        relationshipToHoh: { en: 'Nephew', ar: 'ابن الأخ' },
        status: 'Active',
        monthlyIncome: 600,
        attributedBenefit: 550,
        empowermentStatus: 'Activatable',
        complianceFlag: 'Clear',
      },
      {
        eid: '784-1985-6672103-5',
        name: { en: 'Aisha Mansoor Al-Ketbi', ar: 'عائشة منصور الكتبي' },
        relationshipToHoh: { en: 'Sister', ar: 'أخت' },
        status: 'Active',
        monthlyIncome: 850,
        attributedBenefit: 900,
        empowermentStatus: 'Activatable',
        complianceFlag: 'Clear',
      },
    ]),
    applicationHistory: [
      {
        id: 'AH-01',
        date: '10/01/2026',
        category: 'APPLICATION',
        eventTitle: { en: 'Application Created via TAMM Portal', ar: 'إنشاء الطلب عبر منصة تم' },
        applicationVersion: 'v1.0',
        newStatus: 'Draft',
      },
      {
        id: 'AH-02',
        date: '12/01/2026',
        category: 'APPLICATION',
        eventTitle: { en: 'Submitted & Assigned to Assessor', ar: 'تقديم الطلب وإحالته للمقيّم' },
        applicationVersion: 'v1.0',
        oldStatus: 'Draft',
        newStatus: 'Submitted',
      },
      {
        id: 'AH-03',
        date: '22/01/2026',
        category: 'APPLICATION',
        eventTitle: { en: 'QC Review Passed', ar: 'اجتياز مراجعة ضبط الجودة' },
        applicationVersion: 'v1.0',
        oldStatus: 'Assessed',
        newStatus: 'QC Approved',
      },
      {
        id: 'AH-04',
        date: '28/01/2026',
        category: 'APPLICATION',
        eventTitle: { en: 'Committee Approved', ar: 'اعتماد اللجنة المختصة' },
        applicationVersion: 'v1.0',
        oldStatus: 'QC Approved',
        newStatus: 'Approved',
      },
      {
        id: 'AH-05',
        date: '01/02/2026',
        category: 'BENEFIT',
        eventTitle: { en: 'Financial Release Activated', ar: 'تفعيل الصرف المالي' },
        applicationVersion: 'v1.0',
        oldStatus: 'Approved',
        newStatus: 'Released',
      },
      {
        id: 'AH-06',
        date: '01/11/2026',
        category: 'ELIGIBILITY',
        eventTitle: { en: 'Periodic Eligibility Reassessment', ar: 'إعادة تقييم الأهلية الدورية' },
        applicationVersion: 'v3 → v4',
        oldStatus: 'v3',
        newStatus: 'Eligible (v4)',
      },
    ],
    householdCocHistory: DEMO_HOUSEHOLD_COC_HISTORY,
    complianceCases: DEMO_HOUSEHOLD_COMPLIANCE_CASES,
    rejectCases: DEMO_HOUSEHOLD_REJECT_CASES,
    deductions: DEMO_HOUSEHOLD_DEDUCTIONS,
    eligibilityHistory: DEMO_HOUSEHOLD_ELIGIBILITY_HISTORY,
    alerts: INDIVIDUAL_360_DATA['784-1999-8392014-5'].alerts,
    fullTimeline: [
      ...INDIVIDUAL_360_DATA['784-1999-8392014-5'].timeline,
      {
        id: 'HLD-1042',
        date: '15/11/2026',
        timestamp: '10:22',
        category: 'PAYMENT',
        eventTitle: {
          en: 'Household payment placed on hold',
          ar: 'حجز دفعة الأسرة',
        },
        summary: {
          en: 'December cycle hold pending compliance clearance on member case.',
          ar: 'إيقاف دورة ديسمبر بانتظار إغلاق قضية امتثال للعضو.',
        },
        applicationVersion: 'v4',
        oldStatus: 'Approved – paying',
        newStatus: 'On Hold',
        referenceId: 'HLD-1042',
        referenceKind: 'HOLD',
        sourceSystem: 'Payment Holds',
        performedBy: { en: 'Payment control', ar: 'ضبط المدفوعات' },
        financialBefore: 12100,
        financialAfter: 0,
      },
      {
        id: 'AH-04-FULL',
        date: '28/01/2026',
        category: 'APPLICATION',
        eventTitle: { en: 'Application SSP-2026-884120 Approved', ar: 'اعتماد طلب الدعم SSP-2026-884120' },
        summary: {
          en: 'Committee approval recorded for 12-member household application.',
          ar: 'تسجيل اعتماد اللجنة لطلب أسرة من 12 فرداً.',
        },
        applicationVersion: 'v1',
        oldStatus: 'QC Approved',
        newStatus: 'Approved',
        referenceId: 'SSP-2026-884120',
        referenceKind: 'APPLICATION',
        sourceSystem: 'SSP Case Management',
        performedBy: { en: 'Approval committee', ar: 'لجنة الاعتماد' },
      },
      {
        id: 'TL-HH-CMP',
        date: '04/12/2026',
        timestamp: '14:02',
        category: 'COMPLIANCE',
        eventTitle: {
          en: 'Household compliance case SC-603 escalated',
          ar: 'تصعيد قضية امتثال الأسرة SC-603',
        },
        summary: {
          en: 'Cross-member variance linked to Ahmed employment sync.',
          ar: 'ربط فرق الأعضاء بمزامنة توظيف أحمد.',
        },
        applicationVersion: 'v4',
        newStatus: 'Active',
        referenceId: 'SC-603',
        referenceKind: 'CASE',
        sourceSystem: 'Compliance & Enforcement',
        performedBy: { en: 'S. Al Mansoori', ar: 'س. المنصوري' },
      },
    ],
  },
};

let cachedHouseholdDetailFields: ReturnType<typeof householdDetailFields> | undefined;

function sharedDetailForDemoHousehold() {
  cachedHouseholdDetailFields ??= householdDetailFields();
  return cachedHouseholdDetailFields;
}

function attachDemoHouseholdDetails(
  record: Household360Record,
): Household360Record {
  const withEducation = {
    ...record,
    members: ensureHouseholdMembersEducation(record.members),
  };
  if (record.applicationNumber !== DEMO_HOUSEHOLD_APP_NUMBER) {
    return withEducation;
  }
  return padHouseholdRecordForTables({
    ...withEducation,
    ...sharedDetailForDemoHousehold(),
  });
}

function attachDemoIndividualDetails(
  record: Individual360Record,
): Individual360Record {
  const activeApp = record.applications.find((a) => a.isCurrentActive)
    ?.applicationNumber;
  if (activeApp !== DEMO_HOUSEHOLD_APP_NUMBER) {
    return record;
  }
  const household = HOUSEHOLD_360_DATA[DEMO_HOUSEHOLD_APP_NUMBER];
  let alerts = record.alerts;
  if (household && record.profile.eid === household.hohEid) {
    const byId = new Map(record.alerts.map((a) => [a.id, a]));
    for (const a of household.alerts) {
      byId.set(a.id, a);
    }
    alerts = [...byId.values()];
  }
  const compliance = demoComplianceBundleForEid(record.profile.eid);
  const cocHistory = household
    ? demoCocHistoryForMember(record, household)
    : record.cocHistory;
  const merged: Individual360Record = {
    ...record,
    ...individualDetailFieldsFromHousehold(),
    cocHistory,
    alerts,
    complianceCases: record.complianceCases?.length
      ? record.complianceCases
      : compliance.complianceCases,
    rejectCases: record.rejectCases.length
      ? record.rejectCases
      : compliance.rejectCases,
    deductions: record.deductions?.length
      ? record.deductions
      : compliance.deductions,
  };
  return padIndividualRecordForTables(merged);
}

export function getIndividualByEid(
  eid: string,
): Individual360Record | null {
  const record = INDIVIDUAL_360_DATA[eid];
  if (!record) return null;
  return attachDemoIndividualDetails(record);
}

export function getHouseholdByAppNumber(
  appNumber: string,
): Household360Record | null {
  const normalized = appNumber.trim().toUpperCase();
  const record = HOUSEHOLD_360_DATA[normalized];
  if (!record) return null;
  return attachDemoHouseholdDetails(record);
}