const AR_ICP =
  "الهيئة الاتحادية للهوية والجنسية والجمارك وأمن المنافذ";
const AR_DOH_MEDICAL_BOARD = "اللجنة الطبية في دائرة الصحة";
const AR_ADPF = "صندوق أبوظبي للتقاعد";

/** Exact English labels → Arabic (checked before pattern rules). */
const AR_PROVENANCE_SOURCE_EXACT: Record<string, string> = {
  ADPF: AR_ADPF,
  "ADPF Direct Integration": AR_ADPF,
  "Abu Dhabi Pension Fund (ADPF)": AR_ADPF,
  "DOH Medical Board": AR_DOH_MEDICAL_BOARD,
  "ICP / DOH Medical Board": `${AR_ICP} / ${AR_DOH_MEDICAL_BOARD}`,
  ICP: AR_ICP,
  "ICP / UAE Pass": `${AR_ICP} / الهوية الرقمية`,
};

/**
 * Localizes data-source system names shown in provenance strips and tags.
 */
export function localizeProvenanceSourceSystem(
  sourceSystem: string,
  locale: string,
): string {
  const raw = sourceSystem.trim();
  if (!raw || locale !== "ar") return sourceSystem;

  const exact = AR_PROVENANCE_SOURCE_EXACT[raw];
  if (exact) return exact;

  let out = raw;
  out = out.replace(
    /ICP\s*\/\s*DOH Medical Board/gi,
    `${AR_ICP} / ${AR_DOH_MEDICAL_BOARD}`,
  );
  out = out.replace(/DOH Medical Board/gi, AR_DOH_MEDICAL_BOARD);
  out = out.replace(/\bADPF\b/g, AR_ADPF);
  out = out.replace(/\bICP\b/g, AR_ICP);

  return out;
}