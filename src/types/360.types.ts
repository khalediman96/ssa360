export type Locale = 'en' | 'ar';
export type LocalizedText = { en: string; ar: string };

export type ManagementRole =
  | 'EXECUTIVE_DIRECTOR'
  | 'DIRECTOR'
  | 'SECTION_HEAD'
  | 'AUTHORIZED_MANAGEMENT'
  | 'AUTHORIZED_SUPPORT';

export type SearchMode = 'EID' | 'APP_NUMBER';
export type AlertSeverity = 'CRITICAL' | 'WARNING' | 'INFO';
export type ThresholdZone = 'GREEN' | 'AMBER' | 'RED';

export interface DataProvenance {
  sourceSystem: string;       // e.g., "SSP Core", "Nafis", "Mawaheb", "ICP", "DMT"
  lastVerifiedAt: string;     // ISO or DD/MM/YYYY HH:mm
  lastUpdatedAt: string;
}

export interface ContactAddressRecord {
  id: string;
  type: 'Current' | 'Previous';
  address: LocalizedText;
  emirate: LocalizedText;
  effectiveFrom: string;
  effectiveTo?: string;
}

export interface IndividualProfile {
  eid: string;
  fullName: LocalizedText;
  dob: string;
  age: number;
  gender: LocalizedText;
  nationality: LocalizedText;
  maritalStatus: LocalizedText;
  primaryMobile: string;
  secondaryMobile?: string;
  email: string;
  currentAddress: LocalizedText;
  emirate: LocalizedText;
  region: LocalizedText;
  housingType?: LocalizedText;
  preferredContactMethod: LocalizedText;
  deceased: { isDeceased: boolean; dateOfDeath?: string; impactNote?: LocalizedText };
  incapacitated: { isIncapacitated: boolean; statusDate?: string; impactNote?: LocalizedText };
  disabilityHealth?: {
    hasDisability: boolean;
    disabilityType?: LocalizedText;
    classification?: LocalizedText;
    healthCondition?: LocalizedText;
    healthImpact?: LocalizedText;
    documentationStatus: LocalizedText;
    effectiveDate: string;
    expiryDate?: string;
  };
  provenance: DataProvenance;
  addressHistory?: ContactAddressRecord[];
}

export interface SspApplicationMembership {
  applicationNumber: string;
  applicationType: LocalizedText;
  applicationStatus: 'Approved' | 'Under Review' | 'Suspended' | 'Closed' | 'Rejected';
  isCurrentActive: boolean;
  individualRole: 'Head of Household' | 'Family Member';
  /** Person’s role on this application (HOH, spouse, son, daughter, parent, or other dependent). */
  relationshipToHoh: LocalizedText;
  hohName: LocalizedText;
  hohEid: string;
  creationDate: string;
  submissionDate: string;
  approvalDate?: string;
  releaseDate?: string;
  closureDate?: string;
  closureReason?: LocalizedText;
  currentVersion: string;
  benefitStatus: 'Active' | 'Suspended' | 'Stopped';
  householdMemberCount: number;
  supportLine: LocalizedText;
}

export interface CocRecord {
  cocNumber: string;
  relatedAppNumber: string;
  cocType: LocalizedText;
  cocSubType: LocalizedText;
  affectedMembers: LocalizedText[];
  /** EIDs for cross-navigation (diagram affected_eid FK). */
  affectedMemberEids?: string[];
  requestedChange: LocalizedText;
  createdDate: string;
  submittedDate: string;
  currentStatus: 'Open' | 'Approved' | 'Rejected';
  decisionDate?: string;
  finalDecision?: LocalizedText;
  rejectionReason?: LocalizedText;
  impactOnIndividual: LocalizedText;
  impactOnBenefit: LocalizedText;
  benefitBefore?: number;
  benefitAfter?: number;
  effectiveDate?: string;
}

export interface IncomeSourceItem {
  id: string;
  incomeType: LocalizedText;
  source: LocalizedText;
  monthlyAmount: number;
  annualAmount: number;
  declaredMonthly?: number;
  verifiedMonthly?: number;
  eligibilityUsedMonthly?: number;
  verificationType: 'Verified' | 'Declared';
  usedInLatestEligibility: boolean;
  provenance: DataProvenance;
}

export interface WealthSummary {
  totalProperties: { count: number; estimatedValue?: number; details: LocalizedText[] };
  totalBusinessLicenses: { count: number; details: LocalizedText[] };
  totalVehicles: { count: number; estimatedValue?: number; details: LocalizedText[] };
  totalSavings: number;
  totalStocksInvestments: number;
  totalWealthValue: number;
  wealthThreshold: number;
  thresholdExceeded: boolean;
  assessmentStatus: LocalizedText;
  lastAssessmentDate: string;
  provenance: DataProvenance;
}

export interface BenefitBreakdown {
  individualLevel?: {
    attributedAmount: number;
    component: LocalizedText;
    entitlement: number;
    deduction: number;
    netBenefit: number;
  };
  householdLevel: {
    totalBenefitAmount: number;
    supportLine: LocalizedText;
    totalHouseholdIncome: number;
    totalDeductions: number;
    netPayableBenefit: number;
    effectiveFrom: string;
    effectiveTo: string;
    paymentStatus: 'Paid' | 'Pending' | 'Suspended';
  };
}

export interface EligibilityAssessmentHistoryItem {
  id: string;
  assessmentDate: string;
  assessmentVersion: string;
  status: 'Eligible' | 'Not Eligible' | 'Under Review';
  outcome: LocalizedText;
  supportLine: LocalizedText;
}

export interface WealthAssetItem {
  assetId: string;
  assetType: 'Property' | 'Vehicle' | 'License' | 'Savings' | 'Stock';
  description: LocalizedText;
  estimatedValue: number;
  thresholdExceeded: boolean;
  sourceSystem: string;
  ownerMember?: LocalizedText;
}

export interface EligibilityAssessment {
  status: 'Eligible' | 'Not Eligible' | 'Under Review';
  assessmentDate: string;
  assessmentVersion: string;
  effectiveDate: string;
  supportLine: LocalizedText;
  totalCalculatedIncome: number;
  householdSize: number;
  eligibilityThreshold: number;
  outcome: LocalizedText;
  ineligibilityReasons?: LocalizedText[];
}

export interface EmpowermentOffer {
  offerId: string;
  offerTitle: LocalizedText;
  offerType: LocalizedText;
  organization: LocalizedText;
  assignedDate: string;
  response: 'Accepted' | 'Rejected' | 'Unsuitable' | 'No Response';
  responseDate?: string;
  reason?: LocalizedText;
  currentStatus: LocalizedText;
}

export interface EmpowermentProfile {
  activatableStatus: 'Activatable' | 'Non-Activatable';
  activationStatus: LocalizedText;
  activationDate?: string;
  currentEmpowermentStatus: LocalizedText;
  nonActivationReason?: LocalizedText;
  contractDeclaration: {
    contractRequired: boolean;
    contractStatus: LocalizedText;
    declarationStatus: 'Signed' | 'Not Signed';
    signingDate?: string;
    expiryDate?: string;
  };
  pep: {
    exists: boolean;
    status: 'Completed' | 'Not Completed' | 'In Progress';
    creationDate?: string;
    completionDate?: string;
    currentStage?: LocalizedText;
  };
  nafis: {
    registered: boolean;
    registrationDate?: string;
    registrationStatus: LocalizedText;
    employmentStatus: LocalizedText;
    employer?: LocalizedText;
    employmentStartDate?: string;
    employmentIncome?: number;
    provenance: DataProvenance;
  };
  mawaheb: {
    registered: boolean;
    registrationDate?: string;
    registrationStatus: LocalizedText;
    lastStatusUpdate?: string;
    currentProgram?: LocalizedText;
    provenance: DataProvenance;
  };
  activatableDaysWithoutRegistration: {
    days: number;
    zone: ThresholdZone;
    ruleThresholdDays: number;
  };
  offersSummary: {
    assigned: number;
    accepted: number;
    rejected: number;
    unsuitable: number;
    noResponse: number;
    items: EmpowermentOffer[];
  };
  employmentProfile: {
    status: LocalizedText;
    employer?: LocalizedText;
    jobTitle?: LocalizedText;
    startDate?: string;
    declaredMonthlySalary: number;
    verifiedMonthlySalary: number;
    otherEmploymentIncome: number;
    hasDiscrepancy: boolean;
    discrepancyNote?: LocalizedText;
    provenance: DataProvenance;
  };
  educationAndSkills: {
    highestEducationLevel: LocalizedText;
    qualification: LocalizedText;
    specialization: LocalizedText;
    institution?: LocalizedText;
    graduationYear?: string;
    skills: LocalizedText[];
    experienceYears: number;
    certifications: LocalizedText[];
  };
}

export type ComplianceCaseStatus =
  | 'OpenActive'
  | 'UnderReview'
  | 'ReturnedToCaseManager'
  | 'ActionRequired'
  | 'Closed'
  | 'Rejected'
  | 'Cancelled'
  | 'Draft';

export interface ComplianceCase {
  caseNumber: string;
  caseType: LocalizedText;
  relatedApplication: string;
  violationType: LocalizedText;
  creationDate: string;
  currentStatus: ComplianceCaseStatus;
  actionRequired?: LocalizedText;
  decision?: LocalizedText;
  decisionDate?: string;
  financialImpact: number;
  deductionApplied?: number;
  closureDate?: string;
}

export interface RejectCase {
  caseNumber: string;
  caseType: LocalizedText;
  relatedApplication: string;
  createdDate: string;
  reason: LocalizedText;
  currentStatus: 'Active' | 'Pending Director Recommendation' | 'Closed';
  decision?: LocalizedText;
  decisionDate?: string;
  impactOnBenefit: LocalizedText;
}

export interface DeductionItem {
  deductionId: string;
  deductionType: LocalizedText;
  deductionReason: LocalizedText;
  relatedReference: string;
  originalAmount: number;
  remainingAmount: number;
  monthlyDeduction: number;
  startDate: string;
  expectedEndDate: string;
  isActive: boolean;
}

export interface ManagementAlert {
  id: string;
  severity: AlertSeverity;
  title: LocalizedText;
  personName: LocalizedText;
  personEid: string;
  applicationNumber: string;
  date: string;
  status: LocalizedText;
}

export type TimelineEventCategory =
  | 'APPLICATION'
  | 'COC'
  | 'ELIGIBILITY'
  | 'BENEFIT'
  | 'EMPOWERMENT'
  | 'COMPLIANCE'
  | 'VISIT'
  | 'PAYMENT';

export type TimelineReferenceKind =
  | 'APPLICATION'
  | 'COC'
  | 'CASE'
  | 'HOLD'
  | 'VISIT'
  | 'RECOVERY'
  | 'PAYMENT';

export interface TimelineEvent {
  id: string;
  date: string;
  category: TimelineEventCategory;
  eventTitle: LocalizedText;
  applicationVersion?: string;
  oldStatus?: string;
  newStatus?: string;
  reason?: LocalizedText;
  /** Time of day when known (e.g. 09:30). */
  timestamp?: string;
  summary?: LocalizedText;
  referenceId?: string;
  referenceKind?: TimelineReferenceKind;
  sourceSystem?: string;
  performedBy?: LocalizedText;
  financialBefore?: number;
  financialAfter?: number;
}

export type PaymentCycleStatus = 'Paid' | 'OnHold' | 'Scheduled' | 'Pending';

export interface PaymentCycle {
  id: string;
  cycleLabel: string;
  scheduledDate: string;
  paymentDate?: string;
  grossBenefit: number;
  deductions: number;
  netAmount: number;
  status: PaymentCycleStatus;
  holdRef?: string;
  caseRef?: string;
  cocRef?: string;
  paymentRef?: string;
  notes?: LocalizedText;
}

export interface PaymentHoldRecord {
  holdNumber: string;
  holdType: LocalizedText;
  reason: LocalizedText;
  startDate: string;
  releaseDate?: string;
  amount: number;
  cyclesAffected: LocalizedText[];
  status: 'Active' | 'Released';
  releaseReason?: LocalizedText;
  relatedCase?: string;
  createdBy?: LocalizedText;
}

export interface FundRecoveryCase {
  caseNumber: string;
  level: 'Individual' | 'Application';
  individualName?: LocalizedText;
  eid?: string;
  relationship?: LocalizedText;
  reason: LocalizedText;
  originalAmount: number;
  recoveredAmount: number;
  remainingAmount: number;
  monthlyRecovery: number;
  periodStart: string;
  periodEnd: string;
  status: LocalizedText;
}

export type HomeVisitStatus =
  | 'Scheduled'
  | 'Completed'
  | 'Pending'
  | 'Overdue'
  | 'Cancelled';

export type VisitSlaStatus = 'OnTrack' | 'DueSoon' | 'Overdue' | 'NotApplicable';

export type HousingVerification =
  | 'Verified'
  | 'DiscrepancyFound'
  | 'FurtherReviewNeeded';

export interface HomeVisitDiscrepancy {
  description: LocalizedText;
}

export interface HomeVisitEvidenceItem {
  id: string;
  title: LocalizedText;
  previewSrc?: string;
}

export interface HomeVisitRecord {
  id: string;
  /** Display identifier (e.g. SC-603). */
  visitId: string;
  caseId?: string;
  visitDate: string;
  visitType: LocalizedText;
  status: HomeVisitStatus;
  visitors: LocalizedText;
  procedureAddedDate?: string;
  scheduledTime?: string;
  actualVisitDate?: string;
  completedOn?: string;
  slaStatus?: VisitSlaStatus;
  slaPolicyDays?: number;
  address?: LocalizedText;
  emirate?: LocalizedText;
  region?: LocalizedText;
  addressMatchesProfile?: boolean;
  housingVerification?: HousingVerification;
  discrepancies?: HomeVisitDiscrepancy[];
  recommendedAction?: LocalizedText;
  eligibilityImpact?: LocalizedText;
  evidence?: HomeVisitEvidenceItem[];
  riskLevel?: LocalizedText;
  recommendation?: LocalizedText;
  empowermentProgram?: LocalizedText;
  mandatory?: boolean;
  summary?: LocalizedText;
  followUpRequired?: boolean;
}

export interface CocImpactSnapshot {
  familyMembersBefore: number;
  familyMembersAfter: number;
  totalIncomeBefore: number;
  totalIncomeAfter: number;
  supportLineBefore: number;
  supportLineAfter: number;
  benefitBefore: number;
  benefitAfter: number;
}

export interface MemberWealthRow {
  memberName: LocalizedText;
  properties: number;
  licenses: number;
  vehicles: number;
  vehicleValue?: number;
  savings: number;
  stocks: number;
}

export interface HouseholdApplicationSummary {
  applicationProcess: LocalizedText;
  eligibleMembers: number;
  ineligibleMembers: number;
  paymentHoldSummary?: LocalizedText;
  fundRecoverySummary?: LocalizedText;
}

export interface MilestoneStep {
  id: string;
  label: LocalizedText;
  date: string;
  isCurrent?: boolean;
  description?: LocalizedText;
  stepStatus?: 'completed' | 'current' | 'upcoming';
  /** Main spine vs branch lane (application history stepper). */
  lane?: 'main' | 'branch';
  /** When `lane` is `branch`, id of the main-lane step this branch departs from. */
  branchAfterStepId?: string;
  applicationVersion?: string;
}

export interface PaymentHistorySummary {
  totalPaid: number;
  paidCycleCount: number;
  firstPaymentDate: string;
  firstPaymentAmount: number;
  lastPaidDate: string;
  lastPaidAmount: number;
}

export interface Individual360Record {
  profile: IndividualProfile;
  applications: SspApplicationMembership[];
  cocHistory: CocRecord[];
  eligibility: EligibilityAssessment;
  benefits: BenefitBreakdown;
  income: {
    totalMonthlyIncome: number;
    declaredTotal: number;
    verifiedTotal: number;
    eligibilityUsedTotal: number;
    sources: IncomeSourceItem[];
  };
  wealth?: WealthSummary;
  wealthAssets?: WealthAssetItem[];
  eligibilityHistory?: EligibilityAssessmentHistoryItem[];
  empowerment: EmpowermentProfile;
  complianceCases?: ComplianceCase[];
  rejectCases: RejectCase[];
  deductions?: DeductionItem[];
  alerts: ManagementAlert[];
  timeline: TimelineEvent[];
  lastDataRefresh: string;
  paymentHistory?: PaymentCycle[];
  paymentHistorySummary?: PaymentHistorySummary;
  paymentHolds?: PaymentHoldRecord[];
  fundRecovery?: FundRecoveryCase[];
  homeVisits?: HomeVisitRecord[];
  milestoneSteps?: MilestoneStep[];
  statusAuditLog?: TimelineEvent[];
  cocImpactByNumber?: Record<string, CocImpactSnapshot>;
}

export interface SharedHouseholdDetailBundle {
  paymentHistory: PaymentCycle[];
  paymentHistorySummary: PaymentHistorySummary;
  paymentHolds: PaymentHoldRecord[];
  fundRecovery: FundRecoveryCase[];
  homeVisits: HomeVisitRecord[];
  milestoneSteps: MilestoneStep[];
  statusAuditLog: TimelineEvent[];
  memberWealth: MemberWealthRow[];
  applicationSummary: HouseholdApplicationSummary;
  cocImpactByNumber: Record<string, CocImpactSnapshot>;
}

export interface HouseholdMemberRow {
  eid: string;
  name: LocalizedText;
  age: number;
  gender: LocalizedText;
  nationality: LocalizedText;
  relationshipToHoh: LocalizedText;
  /** Highest attained education (household members rollup). */
  educationLevel: LocalizedText;
  status: 'Active' | 'Inactive' | 'Deceased';
  monthlyIncome: number;
  attributedBenefit: number;
  empowermentStatus: 'Activatable' | 'Non-Activatable' | 'N/A';
  complianceFlag: 'Clear' | 'Active Case';
  /** Shown in household members table when `complianceFlag` is Active Case. */
  complianceCaseStatus?: ComplianceCaseStatus;
}

export interface Household360Record {
  applicationNumber: string;
  applicationType: LocalizedText;
  currentStatus: 'Approved' | 'Under Review' | 'Suspended' | 'Closed';
  hohName: LocalizedText;
  hohEid: string;
  creationDate: string;
  submissionDate: string;
  approvalDate: string;
  releaseDate: string;
  benefitStartDate: string;
  payoutEffectiveTo?: string;
  applicationVersion: string;
  supportLine: LocalizedText;
  eligibility: EligibilityAssessment;
  financials: {
    totalHouseholdIncome: number;
    totalBenefitAmount: number;
    totalDeductions: number;
    netPayableBenefit: number;
    incomeToSupportLineRatio: number;
  };
  householdWealth?: {
    totalProperties: number;
    totalVehicles: number;
    totalBusinessLicenses: number;
    totalSavings: number;
    totalStocks: number;
    totalCombinedWealth: number;
    wealthThreshold?: number;
    thresholdExceeded: boolean;
    assessmentStatus?: LocalizedText;
  };
  householdWealthAssets?: WealthAssetItem[];
  members: HouseholdMemberRow[];
  applicationHistory: TimelineEvent[];
  householdCocHistory: CocRecord[];
  complianceCases?: ComplianceCase[];
  rejectCases: RejectCase[];
  deductions?: DeductionItem[];
  alerts: ManagementAlert[];
  fullTimeline: TimelineEvent[];
  lastDataRefresh: string;
  paymentHistory?: PaymentCycle[];
  paymentHistorySummary?: PaymentHistorySummary;
  paymentHolds?: PaymentHoldRecord[];
  fundRecovery?: FundRecoveryCase[];
  homeVisits?: HomeVisitRecord[];
  milestoneSteps?: MilestoneStep[];
  statusAuditLog?: TimelineEvent[];
  memberWealth?: MemberWealthRow[];
  applicationSummary?: HouseholdApplicationSummary;
  cocImpactByNumber?: Record<string, CocImpactSnapshot>;
  eligibilityHistory?: EligibilityAssessmentHistoryItem[];
  supportLineAmount?: number;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userName: string;
  userRole: ManagementRole;
  searchType: SearchMode | 'EXPORT' | 'DRILLDOWN';
  queryValue: string;
  sectionsAccessed: string[];
  actionDetail: string;
}

/** URL query segment (lowercase) used by the app router search bar */
export type UrlSearchMode = 'eid' | 'app';

export type ClientAuditAction =
  | 'search'
  | 'export'
  | 'tab_view'
  | 'section_access'
  | 'role_login';

export interface ClientAuditEntry {
  id: string;
  timestamp: string;
  action: ClientAuditAction;
  actorRole: ManagementRole;
  detail: string;
  searchType?: 'EID' | 'APP_NUMBER';
  searchedIdentifier?: string;
  sectionsAccessed?: string[];
  exportTriggered?: boolean;
}

export type Search360Result =
  | { view: 'individual'; payload: Individual360Record }
  | { view: 'household'; payload: Household360Record };