import type {
  ComplianceCase,
  DeductionItem,
  RejectCase,
} from '@/types/360.types';
import { DEMO_HOUSEHOLD_APP_NUMBER } from '@/data/360-detail-mock';

const APP = DEMO_HOUSEHOLD_APP_NUMBER;

export const DEMO_AHMED_COMPLIANCE_CASES: ComplianceCase[] = [
  {
    caseNumber: 'CMP-2026-3041',
    caseType: { en: 'Non-disclosure of income', ar: 'عدم الإفصاح عن دخل' },
    relatedApplication: APP,
    violationType: {
      en: 'Delayed reporting of Nafis salary start',
      ar: 'تأخر الإبلاغ عن بدء راتب نافس',
    },
    creationDate: '04/12/2026',
    currentStatus: 'ActionRequired',
    actionRequired: {
      en: 'Awaiting RFCOC-12-03-26 reassessment & recovery schedule confirmation',
      ar: 'بانتظار إعادة تقييم تغيير الظروف المعيشية واعتماد جدول الاسترداد',
    },
    financialImpact: 1400,
    deductionApplied: 500,
  },
  {
    caseNumber: 'CMP-2026-2811',
    caseType: { en: 'Employment verification', ar: 'التحقق من التوظيف' },
    relatedApplication: APP,
    violationType: {
      en: 'Nafis employer mismatch vs declared employer',
      ar: 'عدم تطابق جهة العمل في نافس مع الإقرار',
    },
    creationDate: '22/09/2026',
    currentStatus: 'Closed',
    decision: { en: 'Resolved — employers aligned after COC', ar: 'تم الحل — توحيد جهات العمل بعد تغيير الظروف المعيشية' },
    decisionDate: '05/10/2026',
    closureDate: '05/10/2026',
    financialImpact: 0,
  },
  {
    caseNumber: 'CMP-2026-2755',
    caseType: { en: 'Address verification', ar: 'التحقق من العنوان' },
    relatedApplication: APP,
    violationType: { en: 'Tawtheeq expiry not updated', ar: 'انتهاء عقد توثيق دون تحديث' },
    creationDate: '14/08/2026',
    currentStatus: 'Closed',
    decision: { en: 'Updated via TAMM', ar: 'تم التحديث عبر تم' },
    decisionDate: '20/08/2026',
    financialImpact: 0,
  },
  {
    caseNumber: 'CMP-2026-2601',
    caseType: { en: 'Benefit split audit', ar: 'تدقيق تقسيم المخصص' },
    relatedApplication: APP,
    violationType: { en: 'Minor member share calculation variance', ar: 'فرق في حساب حصة قاصر' },
    creationDate: '02/07/2026',
    currentStatus: 'Closed',
    financialImpact: 120,
    deductionApplied: 0,
  },
  {
    caseNumber: 'CMP-2026-2440',
    caseType: { en: 'Activation compliance', ar: 'امتثال التمكين' },
    relatedApplication: APP,
    violationType: { en: 'Missed PEP milestone 2 check-in', ar: 'تغيب عن متابعة المرحلة 2 من خطة التمكين' },
    creationDate: '18/06/2026',
    currentStatus: 'Closed',
    decision: { en: 'Warning — rescheduled session completed', ar: 'إنذار — إتمام الجلسة المعاد جدولتها' },
    decisionDate: '25/06/2026',
    financialImpact: 0,
  },
  {
    caseNumber: 'CMP-2026-2318',
    caseType: { en: 'Data quality', ar: 'جودة البيانات' },
    relatedApplication: APP,
    violationType: { en: 'Duplicate mobile number on dependent record', ar: 'رقم جوال مكرر لسجل معال' },
    creationDate: '09/05/2026',
    currentStatus: 'Closed',
    financialImpact: 0,
  },
  {
    caseNumber: 'CMP-2026-2199',
    caseType: { en: 'Cross-benefit check', ar: 'فحص منافع متقاطعة' },
    relatedApplication: APP,
    violationType: { en: 'Housing allowance overlap (resolved)', ar: 'تداخل بدل سكن (تم الحل)' },
    creationDate: '27/04/2026',
    currentStatus: 'Closed',
    financialImpact: 350,
    deductionApplied: 350,
  },
];

export const DEMO_AHMED_REJECT_CASES: RejectCase[] = [
  {
    caseNumber: 'RJ-2026-119',
    caseType: { en: 'Opportunity rejection review', ar: 'مراجعة رفض فرصة عمل' },
    relatedApplication: APP,
    createdDate: '06/10/2026',
    reason: {
      en: 'Rejected 1st private-sector opportunity without prior waiver',
      ar: 'رفض فرصة العمل الأولى في القطاع الخاص دون إعفاء مسبق',
    },
    currentStatus: 'Closed',
    decision: {
      en: 'Warning issued — no benefit suspension',
      ar: 'تم توجيه إنذار — دون إيقاف المخصص',
    },
    decisionDate: '12/10/2026',
    impactOnBenefit: { en: 'AED 0 (1st strike warning)', ar: '0 درهم (إنذار أول)' },
  },
  {
    caseNumber: 'RJ-2026-104',
    caseType: { en: 'Training placement decline', ar: 'رفض تعيين تدريبي' },
    relatedApplication: APP,
    createdDate: '08/08/2026',
    reason: { en: 'Declined Mawaheb retail cohort without waiver', ar: 'رفض دورة مواهب للتجزئة دون إعفاء' },
    currentStatus: 'Closed',
    decision: { en: 'Coaching session completed', ar: 'إتمام جلسة إرشاد' },
    decisionDate: '15/08/2026',
    impactOnBenefit: { en: 'No suspension', ar: 'دون إيقاف' },
  },
  {
    caseNumber: 'RJ-2026-097',
    caseType: { en: 'Opportunity suitability appeal', ar: 'تظلم ملاءمة فرصة' },
    relatedApplication: APP,
    createdDate: '19/07/2026',
    reason: { en: 'Marked unsuitable — commute > 60km', ar: 'غير مناسب — تنقل أكثر من 60 كم' },
    currentStatus: 'Closed',
    decision: { en: 'Upheld — alternative opportunity assigned', ar: 'تأييد — إسناد فرصة بديلة' },
    decisionDate: '26/07/2026',
    impactOnBenefit: { en: 'No change', ar: 'لا تغيير' },
  },
  {
    caseNumber: 'RJ-2026-081',
    caseType: { en: 'No-response review', ar: 'مراجعة عدم الرد' },
    relatedApplication: APP,
    createdDate: '03/06/2026',
    reason: { en: 'Three consecutive opportunity reminders unanswered', ar: 'ثلاث تذكيرات فرص دون رد' },
    currentStatus: 'Closed',
    decision: { en: 'Escalated to case manager', ar: 'تصعيد لمدير الحالة' },
    decisionDate: '10/06/2026',
    impactOnBenefit: { en: 'Monitored', ar: 'تحت المتابعة' },
  },
  {
    caseNumber: 'RJ-2026-064',
    caseType: { en: 'Sector preference waiver', ar: 'إعفاء تفضيل قطاع' },
    relatedApplication: APP,
    createdDate: '21/05/2026',
    reason: { en: 'Requested hospitality-only roles', ar: 'طلب وظائف ضيافة فقط' },
    currentStatus: 'Closed',
    impactOnBenefit: { en: 'Waiver granted', ar: 'منح إعفاء' },
  },
  {
    caseNumber: 'RJ-2026-051',
    caseType: { en: 'Probation exit review', ar: 'مراجعة خروج من فترة تجربة' },
    relatedApplication: APP,
    createdDate: '11/04/2026',
    reason: { en: 'Employer ended probation early', ar: 'إنهاء جهة العمل فترة التجربة مبكراً' },
    currentStatus: 'Closed',
    impactOnBenefit: { en: 'Benefit continues', ar: 'استمرار المخصص' },
  },
];

export const DEMO_AHMED_DEDUCTIONS: DeductionItem[] = [
  {
    deductionId: 'DED-2026-771',
    deductionType: { en: 'Overpayment recovery', ar: 'استرداد مبالغ مصروفة بالزيادة' },
    deductionReason: {
      en: 'Prior quarter income adjustment (CMP-2026-3041)',
      ar: 'تسوية دخل الربع السابق',
    },
    relatedReference: 'CMP-2026-3041',
    originalAmount: 2000,
    remainingAmount: 1500,
    monthlyDeduction: 500,
    startDate: '01/12/2026',
    expectedEndDate: '01/03/2027',
    isActive: true,
  },
  {
    deductionId: 'DED-2026-552',
    deductionType: { en: 'Benefit advance recovery', ar: 'استرداد سلفة مخصص' },
    deductionReason: {
      en: 'Emergency advance (May 2026) — repayment plan',
      ar: 'سلفة طارئة (مايو 2026) — خطة سداد',
    },
    relatedReference: 'ADV-2026-044',
    originalAmount: 4200,
    remainingAmount: 2800,
    monthlyDeduction: 350,
    startDate: '01/06/2026',
    expectedEndDate: '01/02/2027',
    isActive: true,
  },
  {
    deductionId: 'DED-2026-331',
    deductionType: { en: 'Activation stipend offset', ar: 'مقاصة بدل تمكين' },
    deductionReason: {
      en: 'Nafis training allowance overlap (Jun–Aug 2026)',
      ar: 'تداخل بدل تدريب نافس (يونيو–أغسطس 2026)',
    },
    relatedReference: 'NAF-TRN-8821',
    originalAmount: 900,
    remainingAmount: 0,
    monthlyDeduction: 300,
    startDate: '01/06/2026',
    expectedEndDate: '01/09/2026',
    isActive: false,
  },
  {
    deductionId: 'DED-2025-902',
    deductionType: { en: 'Housing allowance adjustment', ar: 'تسوية بدل سكن' },
    deductionReason: {
      en: 'Utility subsidy recalculation after COC address change',
      ar: 'إعادة حساب دعم المرافق بعد تغيير عنوان تغيير الظروف المعيشية',
    },
    relatedReference: 'COC-31877',
    originalAmount: 1100,
    remainingAmount: 550,
    monthlyDeduction: 275,
    startDate: '01/11/2026',
    expectedEndDate: '01/01/2027',
    isActive: true,
  },
  {
    deductionId: 'DED-2025-441',
    deductionType: {
      en: 'Administrative recovery (member share)',
      ar: 'استرداد إداري (حصة العضو)',
    },
    deductionReason: {
      en: 'Household duplicate payment — allocated member portion',
      ar: 'دفعة مكررة للأسرة — الحصة المخصصة للعضو',
    },
    relatedReference: 'CMP-2025-1182',
    originalAmount: 4250,
    remainingAmount: 0,
    monthlyDeduction: 425,
    startDate: '01/08/2026',
    expectedEndDate: '01/11/2026',
    isActive: false,
  },
  {
    deductionId: 'DED-2025-218',
    deductionType: { en: 'Co-pay recovery', ar: 'استرداد حصة مشاركة' },
    deductionReason: {
      en: 'Medical co-pay not reimbursed (Q3 2025)',
      ar: 'حصة مشاركة طبية غير مستردة (الربع الثالث 2025)',
    },
    relatedReference: 'MED-2025-7712',
    originalAmount: 480,
    remainingAmount: 0,
    monthlyDeduction: 120,
    startDate: '01/10/2025',
    expectedEndDate: '01/02/2026',
    isActive: false,
  },
];

/** Household roll-up (all members / application-level cases for Tab 5). */
export const DEMO_HOUSEHOLD_COMPLIANCE_CASES: ComplianceCase[] = [
  ...DEMO_AHMED_COMPLIANCE_CASES,
  {
    caseNumber: 'CMP-2025-1182',
    caseType: { en: 'Duplicate benefit payment', ar: 'دفعة مخصص مكررة' },
    relatedApplication: APP,
    violationType: {
      en: 'February 2026 cycle paid twice after bank switch',
      ar: 'صرف دورة فبراير 2026 مرتين بعد تغيير الحساب البنكي',
    },
    creationDate: '03/08/2026',
    currentStatus: 'Closed',
    decision: {
      en: 'Full recovery completed — REC-2025-1182',
      ar: 'اكتمل الاسترداد — REC-2025-1182',
    },
    decisionDate: '01/11/2026',
    closureDate: '01/11/2026',
    financialImpact: 8500,
    deductionApplied: 8500,
  },
  {
    caseNumber: 'CMP-2026-2902',
    caseType: { en: 'Documentation review', ar: 'مراجعة مستندات' },
    relatedApplication: APP,
    violationType: {
      en: 'Outdated tenancy attestation on file',
      ar: 'إثبات إيجار غير محدث في الملف',
    },
    creationDate: '02/09/2026',
    currentStatus: 'Closed',
    decision: {
      en: 'Updated via UAE Pass — no financial impact',
      ar: 'تم التحديث عبر الهوية الرقمية — بلا أثر مالي',
    },
    decisionDate: '18/09/2026',
    closureDate: '18/09/2026',
    financialImpact: 0,
  },
  {
    caseNumber: 'CMP-2026-3188',
    caseType: { en: 'Member addition review', ar: 'مراجعة إضافة عضو' },
    relatedApplication: APP,
    violationType: { en: 'Newborn registration documents pending', ar: 'مستندات تسجيل مولود معلقة' },
    creationDate: '30/10/2026',
    currentStatus: 'UnderReview',
    financialImpact: 0,
  },
  {
    caseNumber: 'CMP-2026-3277',
    caseType: { en: 'Payment integrity', ar: 'سلامة الدفع' },
    relatedApplication: APP,
    violationType: { en: 'Split payment routing test anomaly', ar: 'شذوذ اختبار توجيه دفع مقسم' },
    creationDate: '12/11/2026',
    currentStatus: 'Closed',
    financialImpact: 0,
  },
  {
    caseNumber: 'CMP-2025-9912',
    caseType: { en: 'Legacy file merge', ar: 'دمج ملف قديم' },
    relatedApplication: APP,
    violationType: { en: 'SSP-2023 file consolidation variance', ar: 'فرق دمج ملف SSP-2023' },
    creationDate: '15/01/2026',
    currentStatus: 'Closed',
    financialImpact: 0,
  },
];

export const DEMO_HOUSEHOLD_REJECT_CASES: RejectCase[] = [
  ...DEMO_AHMED_REJECT_CASES,
  {
    caseNumber: 'RJ-2025-088',
    caseType: { en: 'Activation waiver review', ar: 'مراجعة إعفاء التمكين' },
    relatedApplication: APP,
    createdDate: '14/06/2026',
    reason: {
      en: 'Missed mandatory Mawaheb orientation for spouse member',
      ar: 'تغيب عن جلسة توجيه مواهب الإلزامية لعضوة زوجة',
    },
    currentStatus: 'Closed',
    decision: {
      en: 'Recorded — activation remains non-activatable',
      ar: 'مسجّل — يبقى غير ممّكن',
    },
    decisionDate: '22/06/2026',
    impactOnBenefit: { en: 'No change to benefit', ar: 'لا تغيير على المخصص' },
  },
  {
    caseNumber: 'RJ-2025-076',
    caseType: { en: 'Childcare conflict review', ar: 'مراجعة تعارض رعاية أطفال' },
    relatedApplication: APP,
    createdDate: '09/03/2026',
    reason: { en: 'Spouse declined evening shift opportunity', ar: 'رفض الزوجة فرصة وردية مسائية' },
    currentStatus: 'Closed',
    impactOnBenefit: { en: 'Documented', ar: 'موثّق' },
  },
  {
    caseNumber: 'RJ-2025-061',
    caseType: { en: 'Internship rejection', ar: 'رفض تدريب عملي' },
    relatedApplication: APP,
    createdDate: '22/02/2026',
    reason: { en: 'University exam clash', ar: 'تعارض مع امتحانات جامعية' },
    currentStatus: 'Closed',
    impactOnBenefit: { en: 'No penalty', ar: 'دون جزاء' },
  },
  {
    caseNumber: 'RJ-2025-044',
    caseType: { en: 'Public sector deferral', ar: 'تأجيل قطاع حكومي' },
    relatedApplication: APP,
    createdDate: '17/01/2026',
    reason: { en: 'Awaiting security clearance', ar: 'بانتظار تصريح أمني' },
    currentStatus: 'Closed',
    impactOnBenefit: { en: 'Deferred placement', ar: 'تأجيل تعيين' },
  },
  {
    caseNumber: 'RJ-2025-033',
    caseType: { en: 'Language requirement waiver', ar: 'إعفاء شرط لغة' },
    relatedApplication: APP,
    createdDate: '05/12/2025',
    reason: { en: 'Technical role — English-only client', ar: 'دور تقني — عميل إنجليزي فقط' },
    currentStatus: 'Closed',
    impactOnBenefit: { en: 'Approved waiver', ar: 'إعفاء معتمد' },
  },
];

export const DEMO_HOUSEHOLD_DEDUCTIONS: DeductionItem[] = [
  ...DEMO_AHMED_DEDUCTIONS,
  {
    deductionId: 'DED-2025-441-HH',
    deductionType: {
      en: 'Administrative recovery (closed)',
      ar: 'استرداد إداري (مغلق)',
    },
    deductionReason: {
      en: 'Duplicate February 2026 payment (CMP-2025-1182)',
      ar: 'دفعة فبراير 2026 المكررة (CMP-2025-1182)',
    },
    relatedReference: 'CMP-2025-1182',
    originalAmount: 8500,
    remainingAmount: 0,
    monthlyDeduction: 500,
    startDate: '01/08/2026',
    expectedEndDate: '01/11/2026',
    isActive: false,
  },
  {
    deductionId: 'DED-2026-118',
    deductionType: { en: 'Spouse training offset', ar: 'مقاصة تدريب الزوجة' },
    deductionReason: {
      en: 'Mawaheb stipend overlap — Fatima (Jul 2026)',
      ar: 'تداخل بدل مواهب — فاطمة (يوليو 2026)',
    },
    relatedReference: 'MAW-2026-331',
    originalAmount: 600,
    remainingAmount: 300,
    monthlyDeduction: 150,
    startDate: '01/07/2026',
    expectedEndDate: '01/09/2026',
    isActive: true,
  },
];

const MEMBER_COMPLIANCE_OVERRIDES: Record<string, ComplianceCase[]> = {
  '784-1999-8392014-5': DEMO_AHMED_COMPLIANCE_CASES,
};

const MEMBER_REJECT_OVERRIDES: Record<string, RejectCase[]> = {
  '784-1999-8392014-5': DEMO_AHMED_REJECT_CASES,
};

const MEMBER_DEDUCTION_OVERRIDES: Record<string, DeductionItem[]> = {
  '784-1999-8392014-5': DEMO_AHMED_DEDUCTIONS,
  '784-1978-4512903-1': DEMO_HOUSEHOLD_DEDUCTIONS,
};

export function demoComplianceBundleForEid(eid: string): {
  complianceCases: ComplianceCase[];
  rejectCases: RejectCase[];
  deductions: DeductionItem[];
} {
  return {
    complianceCases:
      MEMBER_COMPLIANCE_OVERRIDES[eid] ?? DEMO_HOUSEHOLD_COMPLIANCE_CASES,
    rejectCases: MEMBER_REJECT_OVERRIDES[eid] ?? DEMO_HOUSEHOLD_REJECT_CASES,
    deductions: MEMBER_DEDUCTION_OVERRIDES[eid] ?? DEMO_HOUSEHOLD_DEDUCTIONS,
  };
}