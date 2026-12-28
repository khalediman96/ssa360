import type { CocRecord, Household360Record, Individual360Record } from '@/types/360.types';

/** Must match {@link DEMO_HOUSEHOLD_APP_NUMBER} in 360-detail-mock (not imported — avoids circular deps). */
const DEMO_HOUSEHOLD_APP = 'SSP-2026-884120';

export const DEMO_HOUSEHOLD_COC_HISTORY: CocRecord[] = [
  {
    cocNumber: 'COC-31877',
    relatedAppNumber: DEMO_HOUSEHOLD_APP,
    cocType: { en: 'Household', ar: 'الأسرة' },
    cocSubType: { en: 'Add member', ar: 'إضافة فرد' },
    affectedMembers: [
      { en: 'Newborn (pending EID)', ar: 'مولود (هوية قيد الإصدار)' },
    ],
    requestedChange: {
      en: 'Add newborn dependent to household file (daughter of HOH)',
      ar: 'إضافة مولود معال إلى ملف الأسرة (ابنة رب الأسرة)',
    },
    createdDate: '20/10/2026',
    submittedDate: '28/10/2026',
    currentStatus: 'Open',
    impactOnIndividual: {
      en: 'Support line recalculation pending after EID registration',
      ar: 'إعادة حساب خط الدعم بانتظار إصدار الهوية',
    },
    impactOnBenefit: {
      en: 'Pending reassessment — benefit after unknown until eligibility run',
      ar: 'إعادة تقييم قيد الانتظار — المخصص بعد التغيير غير معروف حتى تشغيل الأهلية',
    },
    benefitBefore: 16390,
  },
  {
    cocNumber: 'RFCOC-12-03-26',
    relatedAppNumber: DEMO_HOUSEHOLD_APP,
    cocType: { en: 'Income', ar: 'الدخل' },
    cocSubType: { en: 'Employment', ar: 'التوظيف' },
    affectedMembers: [{ en: 'Ahmed (Son)', ar: 'أحمد (ابن)' }],
    affectedMemberEids: ['784-1999-8392014-5'],
    requestedChange: {
      en: 'Update monthly salary from AED 1,800 to AED 3,200 following Nafis placement',
      ar: 'تحديث الراتب الشهري من 1,800 إلى 3,200 درهم بعد التعيين عبر نافس',
    },
    createdDate: '02/12/2026',
    submittedDate: '03/12/2026',
    currentStatus: 'Open',
    impactOnIndividual: {
      en: 'Transitions Activation phase to Post-Placement Monitoring',
      ar: 'ينقل مرحلة التمكين إلى متابعة ما بعد التوظيف',
    },
    impactOnBenefit: {
      en: 'Projected household benefit adjustment: -AED 1,200/month upon reassessment',
      ar: 'التعديل المتوقع لمخصص الأسرة: -1,200 درهم شهرياً عند إعادة التقييم',
    },
    benefitBefore: 16390,
  },
  {
    cocNumber: 'COC-30412',
    relatedAppNumber: DEMO_HOUSEHOLD_APP,
    cocType: { en: 'Income', ar: 'الدخل' },
    cocSubType: { en: 'Employment', ar: 'التوظيف' },
    affectedMembers: [{ en: 'Ahmed (Son)', ar: 'أحمد (ابن)' }],
    affectedMemberEids: ['784-1999-8392014-5'],
    requestedChange: {
      en: 'Declare son’s employment income and update household roll-up',
      ar: 'إقرار دخل توظيف الابن وتحديث إجمالي الأسرة',
    },
    createdDate: '10/06/2026',
    submittedDate: '12/06/2026',
    currentStatus: 'Approved',
    decisionDate: '24/06/2026',
    finalDecision: { en: 'Approved by QC & Eligibility Engine', ar: 'معتمد من الجودة ومحرك الأهلية' },
    impactOnIndividual: {
      en: 'Member remains eligible — attributed benefit reduced',
      ar: 'يبقى العضو مؤهلاً — خفض المخصص المنسوب',
    },
    impactOnBenefit: {
      en: 'Household net benefit reduced by AED 1,200/month',
      ar: 'خفض صافي مخصص الأسرة بمقدار 1,200 درهم شهرياً',
    },
    benefitBefore: 17590,
    benefitAfter: 16390,
    effectiveDate: '01/07/2026',
  },
  {
    cocNumber: 'COC-28840',
    relatedAppNumber: DEMO_HOUSEHOLD_APP,
    cocType: { en: 'Household', ar: 'الأسرة' },
    cocSubType: { en: 'Marriage', ar: 'زواج' },
    affectedMembers: [{ en: 'Hamad (Son)', ar: 'حمد (ابن)' }],
    requestedChange: {
      en: 'Register marriage — son moved out of household file',
      ar: 'تسجيل زواج — خروج الابن من ملف الأسرة',
    },
    createdDate: '12/01/2026',
    submittedDate: '15/01/2026',
    currentStatus: 'Approved',
    decisionDate: '24/01/2026',
    finalDecision: { en: 'Approved — household size & support line updated', ar: 'معتمد — تحديث حجم الأسرة وخط الدعم' },
    impactOnIndividual: {
      en: 'Remains eligible outside household attribution',
      ar: 'يبقى مؤهلاً خارج نسبة الأسرة',
    },
    impactOnBenefit: {
      en: 'Household benefit reduced by AED 1,360/month',
      ar: 'خفض مخصص الأسرة بمقدار 1,360 درهم شهرياً',
    },
    benefitBefore: 18950,
    benefitAfter: 17590,
    effectiveDate: '01/02/2026',
  },
  {
    cocNumber: 'RFCOC-06-16-26',
    relatedAppNumber: DEMO_HOUSEHOLD_APP,
    cocType: { en: 'Education Status Change', ar: 'تغيير الحالة التعليمية' },
    cocSubType: { en: 'University Graduation', ar: 'التخرج الجامعي' },
    affectedMembers: [{ en: 'Ahmed Mansoor Al-Ketbi', ar: 'أحمد منصور الكتبي' }],
    affectedMemberEids: ['784-1999-8392014-5'],
    requestedChange: {
      en: 'Updated status from Full-Time Student to Job Seeker',
      ar: 'تحديث الحالة من طالب متفرغ إلى باحث عن عمل',
    },
    createdDate: '15/06/2026',
    submittedDate: '16/06/2026',
    currentStatus: 'Approved',
    decisionDate: '21/06/2026',
    finalDecision: { en: 'Approved by QC & Eligibility Engine', ar: 'معتمد من الجودة ومحرك الأهلية' },
    impactOnIndividual: {
      en: 'Marked Activatable for activation & Nafis registration',
      ar: 'تم تصنيفه ممّكناً والتسجيل في نافس',
    },
    impactOnBenefit: { en: 'No direct monetary change', ar: 'لا يوجد تغيير مالي مباشر' },
    benefitBefore: 17590,
    benefitAfter: 17590,
    effectiveDate: '01/07/2026',
  },
  {
    cocNumber: 'RFCOC-09-14-26',
    relatedAppNumber: DEMO_HOUSEHOLD_APP,
    cocType: { en: 'Banking details', ar: 'البيانات البنكية' },
    cocSubType: { en: 'IBAN update', ar: 'تحديث الآيبان' },
    affectedMembers: [{ en: 'Mansoor Saeed Al-Ketbi (HOH)', ar: 'منصور سعيد الكتبي (رب الأسرة)' }],
    requestedChange: {
      en: 'Switch disbursement account to ADCB family joint account',
      ar: 'تحويل صرف المستحقات إلى حساب عائلي في بنك أبوظبي التجاري',
    },
    createdDate: '10/09/2026',
    submittedDate: '14/09/2026',
    currentStatus: 'Approved',
    decisionDate: '18/09/2026',
    impactOnIndividual: { en: 'Payment routing only', ar: 'توجيه الدفع فقط' },
    impactOnBenefit: { en: 'No monetary impact', ar: 'لا أثر مالي' },
    benefitBefore: 16390,
    benefitAfter: 16390,
  },
  {
    cocNumber: 'RFCOC-04-22-26',
    relatedAppNumber: DEMO_HOUSEHOLD_APP,
    cocType: { en: 'Housing', ar: 'السكن' },
    cocSubType: { en: 'Tenancy renewal', ar: 'تجديد إيجار' },
    affectedMembers: [{ en: 'Household — all members', ar: 'الأسرة — جميع الأفراد' }],
    requestedChange: {
      en: 'Update Tawtheeq lease end date and rent amount',
      ar: 'تحديث تاريخ انتهاء عقد توثيق ومبلغ الإيجار',
    },
    createdDate: '18/04/2026',
    submittedDate: '22/04/2026',
    currentStatus: 'Approved',
    impactOnIndividual: { en: 'Address attestation refreshed', ar: 'تحديث إثبات العنوان' },
    impactOnBenefit: { en: 'No change', ar: 'لا تغيير' },
    benefitBefore: 16390,
    benefitAfter: 16390,
  },
  {
    cocNumber: 'RFCOC-02-08-26',
    relatedAppNumber: DEMO_HOUSEHOLD_APP,
    cocType: { en: 'Marital status', ar: 'الحالة الاجتماعية' },
    cocSubType: { en: 'Marriage registration', ar: 'تسجيل زواج' },
    affectedMembers: [{ en: 'Sara Ahmed Al-Ketbi', ar: 'سارة أحمد الكتبي' }],
    affectedMemberEids: ['784-2008-7721059-1'],
    requestedChange: {
      en: 'Register daughter-in-law as household member',
      ar: 'تسجيل زوجة الابن كعضو في الأسرة',
    },
    createdDate: '01/02/2026',
    submittedDate: '08/02/2026',
    currentStatus: 'Approved',
    impactOnIndividual: { en: 'Spouse of son added to household', ar: 'إضافة زوجة الابن للأسرة' },
    impactOnBenefit: { en: '+AED 300 household support split', ar: '+300 درهم تقسيم دعم الأسرة' },
    benefitBefore: 17590,
    benefitAfter: 17890,
  },
  {
    cocNumber: 'RFCOC-11-05-25',
    relatedAppNumber: DEMO_HOUSEHOLD_APP,
    cocType: { en: 'Employment cessation', ar: 'انتهاء التوظيف' },
    cocSubType: { en: 'Brother temporary contract end', ar: 'انتهاء عقد مؤقت للأخ' },
    affectedMembers: [{ en: 'Omar Saeed Al-Ketbi', ar: 'عمر سعيد الكتبي' }],
    affectedMemberEids: ['784-1988-4412098-2'],
    requestedChange: {
      en: 'Report contract end — seeking new placement',
      ar: 'الإبلاغ عن انتهاء العقد — بحث عن تعيين جديد',
    },
    createdDate: '28/10/2025',
    submittedDate: '05/11/2025',
    currentStatus: 'Approved',
    decisionDate: '12/11/2025',
    impactOnIndividual: { en: 'Re-entered Nafis job seeker pool', ar: 'إعادة الدخول لقائمة الباحثين في نافس' },
    impactOnBenefit: { en: 'No change', ar: 'لا تغيير' },
    benefitBefore: 16390,
    benefitAfter: 16390,
  },
];

export function demoCocHistoryForMember(
  record: Individual360Record,
  household: Household360Record,
): CocRecord[] {
  if (record.cocHistory.length) return record.cocHistory;
  const history = household.householdCocHistory;
  if (!history.length) return DEMO_HOUSEHOLD_COC_HISTORY;
  if (record.profile.eid === household.hohEid) return [...history];
  return history.filter((c) => c.affectedMemberEids?.includes(record.profile.eid));
}