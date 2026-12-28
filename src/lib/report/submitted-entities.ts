export type SubmittedEntityOption = {
  id: string;
  labelEn: string;
  labelAr: string;
};

const SUBMITTED_ENTITIES: SubmittedEntityOption[] = [
  {
    id: "cpo",
    labelEn: "Crown Prince's Office",
    labelAr: "مكتب سمو ولي العهد",
  },
  {
    id: "adssa-exec",
    labelEn: "ADSSA Executive Office",
    labelAr: "مكتب الهيئة التنفيذي",
  },
  {
    id: "competent-authority",
    labelEn: "Competent authority",
    labelAr: "الجهة المختصة",
  },
];

export function submittedEntityOptions(locale: string) {
  const L = locale === "ar";
  return SUBMITTED_ENTITIES.map((o) => ({
    id: o.id,
    value: L ? o.labelAr : o.labelEn,
    label: L ? o.labelAr : o.labelEn,
  }));
}