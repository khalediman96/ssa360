import type { Individual360Record } from '@/types/360.types';
import { DEMO_FATIMA_WEALTH_ASSETS } from '@/data/360-demo-erd-seed';
import {
  DEMO_MINOR_JOB_OFFERS,
  DEMO_SPOUSE_JOB_OFFERS,
  empowermentOffersSummary,
} from '@/data/360-demo-empowerment-seed';
import {
  DEMO_EMPOWERMENT_SLA_AMBER,
  DEMO_EMPOWERMENT_SLA_RED,
} from '@/data/360-demo-empowerment-sla-seed';

const householdLevel = {
  totalBenefitAmount: 8500,
  supportLine: { en: 'AED 13,500 Support Line', ar: 'خط الدعم 13,500 درهم' },
  totalHouseholdIncome: 5000,
  totalDeductions: 500,
  netPayableBenefit: 8000,
  effectiveFrom: '01/02/2026',
  effectiveTo: '31/01/2027',
  paymentStatus: 'Paid' as const,
};

const eligibility = {
  status: 'Eligible' as const,
  assessmentDate: '01/11/2026',
  assessmentVersion: 'ELG-v3.2',
  effectiveDate: '01/11/2026',
  supportLine: { en: 'Family Support Line (4 Members)', ar: 'خط دعم الأسرة (4 أفراد)' },
  totalCalculatedIncome: 5000,
  householdSize: 4,
  eligibilityThreshold: 13500,
  outcome: { en: 'Eligible — household member', ar: 'مؤهل — فرد من الأسرة' },
};

const sspMembership = {
  applicationNumber: 'SSP-2026-884120',
  applicationType: { en: 'Standard Social Support', ar: 'الدعم الاجتماعي الأساسي' },
  applicationStatus: 'Approved' as const,
  isCurrentActive: true,
  individualRole: 'Family Member' as const,
  relationshipToHoh: { en: 'Spouse', ar: 'زوجة' },
  hohName: { en: 'Mansoor Saeed Al-Ketbi', ar: 'منصور سعيد الكتبي' },
  hohEid: '784-1978-4512903-1',
  creationDate: '10/01/2026',
  submissionDate: '12/01/2026',
  approvalDate: '28/01/2026',
  releaseDate: '01/02/2026',
  currentVersion: 'v3.2',
  benefitStatus: 'Active' as const,
  householdMemberCount: 4,
  supportLine: { en: 'AED 13,500 / month', ar: '13,500 درهم / شهرياً' },
};

const baseEmpowerment = {
  activatableStatus: 'Non-Activatable' as const,
  activationStatus: { en: 'Not applicable', ar: 'غير منطبق' },
  currentEmpowermentStatus: { en: 'Caregiver / spouse', ar: 'معيلة / زوجة' },
  contractDeclaration: {
    contractRequired: false,
    contractStatus: { en: 'Not Required', ar: 'غير مطلوب' },
    declarationStatus: 'Signed' as const,
    signingDate: '12/01/2026',
  },
  pep: { exists: false, status: 'Not Completed' as const },
  nafis: {
    registered: false,
    registrationStatus: { en: 'Not registered', ar: 'غير مسجل' },
    employmentStatus: { en: 'Not in labour force', ar: 'خارج قوة العمل' },
    employer: { en: 'Not applicable', ar: 'لا ينطبق' },
    employmentStartDate: '—',
    employmentIncome: 0,
    provenance: { sourceSystem: 'Nafis', lastVerifiedAt: '01/11/2026', lastUpdatedAt: '01/11/2026' },
  },
  mawaheb: {
    registered: false,
    registrationStatus: { en: 'Not registered', ar: 'غير مسجل' },
    lastStatusUpdate: '01/11/2026',
    currentProgram: { en: 'Not enrolled', ar: 'غير مسجل في برنامج' },
    provenance: { sourceSystem: 'Mawaheb', lastVerifiedAt: '01/11/2026', lastUpdatedAt: '01/11/2026' },
  },
  activatableDaysWithoutRegistration: { days: 0, zone: 'GREEN' as const, ruleThresholdDays: 30 },
  offersSummary: empowermentOffersSummary(DEMO_SPOUSE_JOB_OFFERS),
  employmentProfile: {
    status: { en: 'Homemaker', ar: 'ربة منزل' },
    employer: { en: 'Self-employed (home catering)', ar: 'عمل حر (تقديم طعام منزلي)' },
    jobTitle: { en: 'Licensed home catering permit', ar: 'رخصة تقديم طعام منزلي' },
    startDate: '01/03/2024',
    declaredMonthlySalary: 850,
    verifiedMonthlySalary: 850,
    otherEmploymentIncome: 0,
    hasDiscrepancy: false,
    provenance: { sourceSystem: 'SSP / DED', lastVerifiedAt: '01/11/2026', lastUpdatedAt: '01/11/2026' },
  },
  educationAndSkills: {
    highestEducationLevel: { en: 'Diploma', ar: 'دبلوم' },
    qualification: { en: 'Business Administration', ar: 'إدارة أعمال' },
    specialization: { en: 'Administration', ar: 'إدارة' },
    institution: { en: 'Abu Dhabi Secondary School for Girls', ar: 'مدرسة أبوظبي الثانوية للبنات' },
    graduationYear: '2002',
    skills: [
      { en: 'Household management', ar: 'إدارة الأسرة' },
      { en: 'Home-based catering', ar: 'تقديم طعام منزلي' },
    ],
    experienceYears: 0,
    certifications: [
      { en: 'Municipality food safety permit', ar: 'تصريح سلامة غذائية — البلدية' },
    ],
  },
};

function memberStub(
  overrides: Partial<Individual360Record> & Pick<Individual360Record, 'profile' | 'benefits'>,
): Individual360Record {
  return {
    lastDataRefresh: '15/12/2026 11:45 AM',
    applications: [{ ...sspMembership, ...overrides.applications?.[0] }],
    cocHistory: [],
    eligibility,
    income: {
      totalMonthlyIncome: 0,
      declaredTotal: 0,
      verifiedTotal: 0,
      eligibilityUsedTotal: 0,
      sources: [],
    },
    empowerment: baseEmpowerment,
    complianceCases: [],
    rejectCases: [],
    deductions: [],
    alerts: [],
    timeline: [],
    ...overrides,
  };
}

export const FATIMA_AL_DHAHERI_STUB: Individual360Record = memberStub({
  profile: {
    eid: '784-1982-6631094-8',
    fullName: { en: 'Fatima Khalifa Al-Dhaheri', ar: 'فاطمة خليفة الظاهري' },
    dob: '15/03/1982',
    age: 44,
    gender: { en: 'Female', ar: 'أنثى' },
    nationality: { en: 'United Arab Emirates', ar: 'الإمارات العربية المتحدة' },
    maritalStatus: { en: 'Married', ar: 'متزوجة' },
    primaryMobile: '+971 50 881 3340',
    email: 'fatima.aldhaheri82@uaepass.ae',
    currentAddress: {
      en: 'Villa 14, Street 9, Al Mushrif District',
      ar: 'فيلا 14، شارع 9، منطقة المشرف',
    },
    emirate: { en: 'Abu Dhabi', ar: 'أبوظبي' },
    region: { en: 'Abu Dhabi Island', ar: 'جزيرة أبوظبي' },
    housingType: { en: 'Government Grant Villa (Family)', ar: 'فيلا منحة حكومية (عائلية)' },
    preferredContactMethod: { en: 'SMS', ar: 'رسالة نصية' },
    deceased: { isDeceased: false },
    incapacitated: { isIncapacitated: false },
    disabilityHealth: {
      hasDisability: false,
      documentationStatus: { en: 'Verified Clear', ar: 'موثق سليم' },
      effectiveDate: '01/01/2026',
    },
    provenance: {
      sourceSystem: 'ICP / UAE Pass',
      lastVerifiedAt: '15/12/2026 08:00',
      lastUpdatedAt: '12/01/2026',
    },
  },
  benefits: {
    individualLevel: {
      attributedAmount: 1200,
      component: { en: 'Spouse allowance', ar: 'علاوة الزوجة' },
      entitlement: 1200,
      deduction: 0,
      netBenefit: 1200,
    },
    householdLevel,
  },
  applications: [
    {
      ...sspMembership,
      relationshipToHoh: { en: 'Spouse', ar: 'زوجة' },
    },
  ],
  wealth: {
    totalProperties: {
      count: 0,
      details: [
        {
          en: 'No individually registered property (family villa under HOH)',
          ar: 'لا عقار باسمها (فيلا العائلة باسم رب الأسرة)',
        },
      ],
    },
    totalBusinessLicenses: {
      count: 1,
      details: [
        {
          en: 'Home-based catering permit (seasonal)',
          ar: 'رخصة تقديم طعام منزلية (موسمية)',
        },
      ],
    },
    totalVehicles: {
      count: 1,
      details: [
        { en: '2023 Hyundai Tucson (Plate: AUH-90218)', ar: 'هيونداي توسان 2023 (لوحة: أبوظبي 90218)' },
      ],
    },
    totalSavings: 8000,
    totalStocksInvestments: 2500,
    totalWealthValue: 26200,
    wealthThreshold: 250000,
    thresholdExceeded: false,
    assessmentStatus: {
      en: 'Within permitted wealth limit',
      ar: 'ضمن حد الثروة المسموح',
    },
    lastAssessmentDate: '01/11/2026',
    provenance: {
      sourceSystem: 'DED / Central Bank / ADX',
      lastVerifiedAt: '01/11/2026 09:00',
      lastUpdatedAt: '01/11/2026 09:00',
    },
  },
  wealthAssets: DEMO_FATIMA_WEALTH_ASSETS,
});

export const MARIAM_AL_KETBI_STUB: Individual360Record = memberStub({
  profile: {
    eid: '784-2011-3910482-2',
    fullName: { en: 'Mariam Mansoor Al-Ketbi', ar: 'مريم منصور الكتبي' },
    dob: '08/11/2011',
    age: 15,
    gender: { en: 'Female', ar: 'أنثى' },
    nationality: { en: 'United Arab Emirates', ar: 'الإمارات العربية المتحدة' },
    maritalStatus: { en: 'Single', ar: 'أعزب' },
    primaryMobile: '+971 56 712 0098',
    email: 'mariam.alketbi11@uaepass.ae',
    currentAddress: {
      en: 'Villa 14, Street 9, Al Mushrif District',
      ar: 'فيلا 14، شارع 9، منطقة المشرف',
    },
    emirate: { en: 'Abu Dhabi', ar: 'أبوظبي' },
    region: { en: 'Abu Dhabi Island', ar: 'جزيرة أبوظبي' },
    preferredContactMethod: { en: 'UAE Pass / SMS', ar: 'الهوية الرقمية / رسالة نصية' },
    deceased: { isDeceased: false },
    incapacitated: { isIncapacitated: false },
    disabilityHealth: {
      hasDisability: false,
      documentationStatus: { en: 'Minor — verified', ar: 'قاصر — موثق' },
      effectiveDate: '01/01/2026',
    },
    provenance: {
      sourceSystem: 'ICP / UAE Pass',
      lastVerifiedAt: '15/12/2026 08:00',
      lastUpdatedAt: '12/01/2026',
    },
  },
  benefits: {
    individualLevel: {
      attributedAmount: 800,
      component: { en: 'Minor dependent allowance', ar: 'علاوة تابع قاصر' },
      entitlement: 800,
      deduction: 0,
      netBenefit: 800,
    },
    householdLevel,
  },
  empowerment: {
    ...baseEmpowerment,
    activatableStatus: 'Non-Activatable',
    currentEmpowermentStatus: { en: 'Minor — school age', ar: 'قاصر — سن دراسي' },
    offersSummary: empowermentOffersSummary(DEMO_MINOR_JOB_OFFERS),
    employmentProfile: {
      status: { en: 'Student (minor)', ar: 'طالب (قاصر)' },
      employer: { en: 'Not applicable', ar: 'لا ينطبق' },
      jobTitle: { en: 'Not applicable', ar: 'لا ينطبق' },
      startDate: '—',
      declaredMonthlySalary: 0,
      verifiedMonthlySalary: 0,
      otherEmploymentIncome: 0,
      hasDiscrepancy: false,
      provenance: {
        sourceSystem: 'SSP',
        lastVerifiedAt: '01/11/2026',
        lastUpdatedAt: '01/11/2026',
      },
    },
    educationAndSkills: {
      highestEducationLevel: { en: 'In secondary education', ar: 'في التعليم الثانوي' },
      qualification: { en: 'Grade 10 — in progress', ar: 'الصف 10 — مستمر' },
      specialization: { en: 'General stream', ar: 'المسار العام' },
      institution: { en: 'Al Mushrif Secondary School', ar: 'مدرسة المشرف الثانوية' },
      graduationYear: '2027 (expected)',
      skills: [{ en: 'Arabic & English (school level)', ar: 'العربية والإنجليزية (مستوى مدرسي)' }],
      experienceYears: 0,
      certifications: [{ en: 'School enrolment verified', ar: 'تحقق من التسجيل المدرسي' }],
    },
  },
  applications: [
    {
      ...sspMembership,
      relationshipToHoh: { en: 'Daughter (Minor)', ar: 'ابنة (قاصر)' },
    },
  ],
});

/** Activation tab — amber RAG demo (search EID 784-2003-5517283-4). */
export const KHALID_SLA_AMBER_DEMO_STUB: Individual360Record = memberStub({
  profile: {
    eid: '784-2003-5517283-4',
    fullName: { en: 'Khalid Mansoor Al-Ketbi', ar: 'خالد منصور الكتبي' },
    dob: '14/06/2003',
    age: 23,
    gender: { en: 'Male', ar: 'ذكر' },
    nationality: { en: 'United Arab Emirates', ar: 'الإمارات العربية المتحدة' },
    maritalStatus: { en: 'Single', ar: 'أعزب' },
    primaryMobile: '+971 56 901 2244',
    email: 'khalid.alketbi03@uaepass.ae',
    currentAddress: { en: 'Villa 18, Al Reef, Abu Dhabi', ar: 'فيلا 18، الريف، أبوظبي' },
    emirate: { en: 'Abu Dhabi', ar: 'أبوظبي' },
    region: { en: 'Al Reef', ar: 'الريف' },
    housingType: { en: 'Government grant villa', ar: 'فيلا منحة حكومية' },
    preferredContactMethod: { en: 'Mobile', ar: 'الجوال' },
    deceased: { isDeceased: false },
    incapacitated: { isIncapacitated: false },
    provenance: {
      sourceSystem: 'ICP / UAE Pass',
      lastVerifiedAt: '15/12/2026 08:00',
      lastUpdatedAt: '12/01/2026',
    },
  },
  benefits: {
    individualLevel: {
      attributedAmount: 1900,
      component: { en: 'Adult dependent allowance', ar: 'علاوة تابع بالغ' },
      entitlement: 1900,
      deduction: 0,
      netBenefit: 1900,
    },
    householdLevel,
  },
  empowerment: {
    ...baseEmpowerment,
    activatableStatus: 'Activatable',
    activationStatus: {
      en: 'Activatable — registration pending',
      ar: 'قابل للتمكين — التسجيل معلق',
    },
    currentEmpowermentStatus: {
      en: 'Seeking placement (Nafis)',
      ar: 'باحث عن توظيف (نافس)',
    },
    activatableDaysWithoutRegistration: DEMO_EMPOWERMENT_SLA_AMBER,
    employmentProfile: {
      status: { en: 'Unemployed — seeking work', ar: 'عاطل — يبحث عن عمل' },
      employer: { en: 'Not applicable', ar: 'لا ينطبق' },
      jobTitle: { en: 'Not applicable', ar: 'لا ينطبق' },
      startDate: '—',
      declaredMonthlySalary: 0,
      verifiedMonthlySalary: 0,
      otherEmploymentIncome: 0,
      hasDiscrepancy: false,
      provenance: {
        sourceSystem: 'Nafis',
        lastVerifiedAt: '01/11/2026',
        lastUpdatedAt: '01/11/2026',
      },
    },
    educationAndSkills: {
      ...baseEmpowerment.educationAndSkills,
      highestEducationLevel: { en: 'Higher Diploma', ar: 'دبلوم عالي' },
      qualification: { en: 'Business Administration', ar: 'إدارة أعمال' },
      institution: { en: 'Abu Dhabi Polytechnic', ar: 'بوليتكنك أبوظبي' },
      graduationYear: '2024',
    },
  },
  applications: [
    {
      ...sspMembership,
      individualRole: 'Family Member',
      relationshipToHoh: { en: 'Son', ar: 'ابن' },
    },
  ],
});

/** Activation tab — red RAG breach demo (search EID 784-1988-4412098-2). */
export const OMAR_SLA_RED_DEMO_STUB: Individual360Record = memberStub({
  profile: {
    eid: '784-1988-4412098-2',
    fullName: { en: 'Omar Saeed Al-Ketbi', ar: 'عمر سعيد الكتبي' },
    dob: '03/03/1988',
    age: 38,
    gender: { en: 'Male', ar: 'ذكر' },
    nationality: { en: 'United Arab Emirates', ar: 'الإمارات العربية المتحدة' },
    maritalStatus: { en: 'Married', ar: 'متزوج' },
    primaryMobile: '+971 50 771 8890',
    email: 'omar.alketbi88@uaepass.ae',
    currentAddress: { en: 'Villa 18, Al Reef, Abu Dhabi', ar: 'فيلا 18، الريف، أبوظبي' },
    emirate: { en: 'Abu Dhabi', ar: 'أبوظبي' },
    region: { en: 'Al Reef', ar: 'الريف' },
    housingType: { en: 'Government grant villa', ar: 'فيلا منحة حكومية' },
    preferredContactMethod: { en: 'Mobile', ar: 'الجوال' },
    deceased: { isDeceased: false },
    incapacitated: { isIncapacitated: false },
    provenance: {
      sourceSystem: 'ICP / UAE Pass',
      lastVerifiedAt: '15/12/2026 08:00',
      lastUpdatedAt: '12/01/2026',
    },
  },
  benefits: {
    individualLevel: {
      attributedAmount: 750,
      component: { en: 'Extended family allowance', ar: 'علاوة عائلة ممتدة' },
      entitlement: 750,
      deduction: 0,
      netBenefit: 750,
    },
    householdLevel,
  },
  empowerment: {
    ...baseEmpowerment,
    activatableStatus: 'Activatable',
    activationStatus: {
      en: 'Overdue — escalation to compliance',
      ar: 'متأخر — تصعيد للامتثال',
    },
    currentEmpowermentStatus: {
      en: 'Non-compliant (SLA breach)',
      ar: 'غير ملتزم (تجاوز اتفاقية مستوى الخدمة)',
    },
    activatableDaysWithoutRegistration: DEMO_EMPOWERMENT_SLA_RED,
    employmentProfile: {
      status: { en: 'Unemployed', ar: 'عاطل' },
      employer: { en: 'Not applicable', ar: 'لا ينطبق' },
      jobTitle: { en: 'Not applicable', ar: 'لا ينطبق' },
      startDate: '—',
      declaredMonthlySalary: 600,
      verifiedMonthlySalary: 0,
      otherEmploymentIncome: 0,
      hasDiscrepancy: true,
      provenance: {
        sourceSystem: 'SSP / Nafis',
        lastVerifiedAt: '01/11/2026',
        lastUpdatedAt: '01/11/2026',
      },
    },
  },
  applications: [
    {
      ...sspMembership,
      individualRole: 'Family Member',
      relationshipToHoh: { en: 'Brother', ar: 'أخ' },
    },
  ],
});