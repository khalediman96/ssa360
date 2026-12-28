import type { EmpowermentOffer } from "@/types/360.types";

export function empowermentOffersSummary(items: EmpowermentOffer[]) {
  return {
    assigned: items.length,
    accepted: items.filter((o) => o.response === "Accepted").length,
    rejected: items.filter((o) => o.response === "Rejected").length,
    unsuitable: items.filter((o) => o.response === "Unsuitable").length,
    noResponse: items.filter((o) => o.response === "No Response").length,
    items,
  };
}

/** Spouse / activatable member — limited offer history. */
export const DEMO_SPOUSE_JOB_OFFERS: EmpowermentOffer[] = [
  {
    offerId: "OFR-7102",
    offerTitle: {
      en: "Part-time Retail Associate",
      ar: "مندوب تجزئة بدوام جزئي",
    },
    offerType: { en: "Private Sector (Nafis)", ar: "قطاع خاص (نافس)" },
    organization: { en: "Lulu Hypermarket", ar: "لولو هايبرماركت" },
    assignedDate: "14/10/2026",
    response: "Rejected",
    responseDate: "17/10/2026",
    reason: {
      en: "Caregiving commitments — declined",
      ar: "التزامات رعاية — تم الرفض",
    },
    currentStatus: { en: "Closed", ar: "مغلق" },
  },
  {
    offerId: "OFR-6988",
    offerTitle: {
      en: "Administrative Support (HOH schedule)",
      ar: "دعم إداري (جدول رب الأسرة)",
    },
    offerType: { en: "Public Sector", ar: "قطاع حكومي" },
    organization: { en: "ADSSA — Community Outreach", ar: "الهيئة — مجتمع" },
    assignedDate: "02/09/2026",
    response: "No Response",
    currentStatus: { en: "Reminder sent", ar: "تم إرسال تذكير" },
  },
  {
    offerId: "OFR-6840",
    offerTitle: {
      en: "Remote Data Entry (Flexible)",
      ar: "إدخال بيانات عن بُعد (مرن)",
    },
    offerType: { en: "Private Sector", ar: "قطاع خاص" },
    organization: { en: "TechZone SMEs Hub", ar: "مركز الشركات الصغيرة" },
    assignedDate: "18/08/2026",
    response: "Unsuitable",
    responseDate: "20/08/2026",
    currentStatus: { en: "Closed — skills mismatch", ar: "مغلق — عدم توافق مهارات" },
  },
];

/** Minor dependent — routing / orientation only. */
export const DEMO_MINOR_JOB_OFFERS: EmpowermentOffer[] = [
  {
    offerId: "OFR-6201",
    offerTitle: {
      en: "School leaver orientation (16+)",
      ar: "توجيه خريجي المدارس (16+)",
    },
    offerType: { en: "Mawaheb pathway", ar: "مسار مواهب" },
    organization: { en: "ADSSA Youth Desk", ar: "مكتب الشباب" },
    assignedDate: "01/11/2026",
    response: "No Response",
    currentStatus: { en: "Pending guardian consent", ar: "بانتظار موافقة ولي الأمر" },
  },
];

/** Exempt HOH — archived offers before medical exemption. */
export const DEMO_EXEMPT_JOB_OFFERS: EmpowermentOffer[] = [
  {
    offerId: "OFR-5401",
    offerTitle: {
      en: "Light-duty Community Liaison",
      ar: "منسق مجتمع — مهام خفيفة",
    },
    offerType: { en: "Public Sector", ar: "قطاع حكومي" },
    organization: { en: "Municipal Community Affairs", ar: "شؤون المجتمع — البلدية" },
    assignedDate: "05/06/2024",
    response: "Unsuitable",
    responseDate: "08/06/2024",
    currentStatus: { en: "Closed — medical exemption filed", ar: "مغلق — تقديم إعفاء طبي" },
  },
  {
    offerId: "OFR-5310",
    offerTitle: {
      en: "Warehouse Coordinator (Modified duties)",
      ar: "منسق مستودع (مهام معدّلة)",
    },
    offerType: { en: "Private Sector", ar: "قطاع خاص" },
    organization: { en: "AD Ports Logistics", ar: "لوجستيات موانئ أبوظبي" },
    assignedDate: "12/03/2024",
    response: "Rejected",
    responseDate: "15/03/2024",
    currentStatus: { en: "Closed", ar: "مغلق" },
  },
];