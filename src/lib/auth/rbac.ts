import {
    Household360Record,
    Individual360Record,
    ManagementRole,
    WealthSummary,
    CocRecord,
  } from '@/types/360.types';
  
  export interface RolePermissions {
    canViewHealth: boolean;
    canViewWealth: boolean;
    /** Category drill-down (properties, vehicles, savings, etc.). */
    canViewWealthDrillDown: boolean;
    canViewIncome: boolean;
    canViewCompliance: boolean;
    /** Full compliance / RJ case detail beyond case reference. */
    canViewComplianceCaseDetails: boolean;
    canViewDeductions: boolean;
    canExportData: boolean;
    canViewAuditLog: boolean;
    /** Full COC record detail (financial impact, requested change). */
    canViewCocDetails: boolean;
    /** Home visit field evidence (photos / attachments). */
    canViewHomeVisitEvidence: boolean;
    /** Partial EID search — blocked for all demo roles (BRD §4 default). */
    canPartialEidSearch: boolean;
  }

  export const MANAGEMENT_ROLES: readonly ManagementRole[] = [
    'EXECUTIVE_DIRECTOR',
    'DIRECTOR',
    'SECTION_HEAD',
    'AUTHORIZED_MANAGEMENT',
    'AUTHORIZED_SUPPORT',
  ] as const;

  export type RbacModuleKey =
    | 'health'
    | 'wealth'
    | 'income'
    | 'compliance'
    | 'deductions'
    | 'export'
    | 'audit';

  export const RBAC_MODULE_KEYS: readonly RbacModuleKey[] = [
    'health',
    'wealth',
    'income',
    'compliance',
    'deductions',
    'export',
    'audit',
  ] as const;

  export function roleModuleAccess(
    role: ManagementRole,
    module: RbacModuleKey,
  ): boolean {
    const perms = ROLE_PERMISSION_MATRIX[role];
    switch (module) {
      case 'health':
        return perms.canViewHealth;
      case 'wealth':
        return perms.canViewWealth;
      case 'income':
        return perms.canViewIncome;
      case 'compliance':
        return perms.canViewCompliance;
      case 'deductions':
        return perms.canViewDeductions;
      case 'export':
        return perms.canExportData;
      case 'audit':
        return perms.canViewAuditLog;
      default:
        return false;
    }
  }
  
  export const ROLE_PERMISSION_MATRIX: Record<ManagementRole, RolePermissions> = {
    EXECUTIVE_DIRECTOR: {
      canViewHealth: true,
      canViewWealth: true,
      canViewWealthDrillDown: true,
      canViewIncome: true,
      canViewCompliance: true,
      canViewComplianceCaseDetails: true,
      canViewDeductions: true,
      canExportData: true,
      canViewAuditLog: true,
      canViewCocDetails: true,
      canViewHomeVisitEvidence: true,
      canPartialEidSearch: false,
    },
    DIRECTOR: {
      canViewHealth: true,
      canViewWealth: true,
      canViewWealthDrillDown: true,
      canViewIncome: true,
      canViewCompliance: true,
      canViewComplianceCaseDetails: true,
      canViewDeductions: true,
      canExportData: true,
      canViewAuditLog: true,
      canViewCocDetails: true,
      canViewHomeVisitEvidence: true,
      canPartialEidSearch: false,
    },
    SECTION_HEAD: {
      canViewHealth: false,
      canViewWealth: true,
      canViewWealthDrillDown: true,
      canViewIncome: true,
      canViewCompliance: true,
      canViewComplianceCaseDetails: true,
      canViewDeductions: true,
      canExportData: false,
      canViewAuditLog: false,
      canViewCocDetails: true,
      canViewHomeVisitEvidence: true,
      canPartialEidSearch: false,
    },
    AUTHORIZED_MANAGEMENT: {
      canViewHealth: false,
      canViewWealth: false,
      canViewWealthDrillDown: false,
      canViewIncome: true,
      canViewCompliance: true,
      canViewComplianceCaseDetails: true,
      canViewDeductions: true,
      canExportData: false,
      canViewAuditLog: false,
      canViewCocDetails: true,
      canViewHomeVisitEvidence: true,
      canPartialEidSearch: false,
    },
    AUTHORIZED_SUPPORT: {
      canViewHealth: false,
      canViewWealth: false,
      canViewWealthDrillDown: false,
      canViewIncome: false,
      canViewCompliance: true,
      canViewComplianceCaseDetails: false,
      canViewDeductions: false,
      canExportData: false,
      canViewAuditLog: false,
      canViewCocDetails: false,
      canViewHomeVisitEvidence: false,
      canPartialEidSearch: false,
    },
  };

  export const DEMO_ROLE_COOKIE = 'ssp_demo_role';
  const DEMO_ROLE_MAX_AGE_SEC = 60 * 60 * 24 * 7;

  export function isManagementRole(value: string): value is ManagementRole {
    return (MANAGEMENT_ROLES as readonly string[]).includes(value);
  }

  export function persistDemoRoleCookie(role: ManagementRole) {
    if (typeof document === 'undefined') return;
    document.cookie = `${DEMO_ROLE_COOKIE}=${role}; path=/; max-age=${DEMO_ROLE_MAX_AGE_SEC}; samesite=lax`;
  }

  export function readDemoRoleCookie(): ManagementRole | null {
    if (typeof document === 'undefined') return null;
    const match = document.cookie.match(
      new RegExp(`(?:^|; )${DEMO_ROLE_COOKIE}=([^;]*)`),
    );
    const raw = match?.[1];
    if (!raw) return null;
    const decoded = decodeURIComponent(raw);
    return isManagementRole(decoded) ? decoded : null;
  }

  export function clearDemoRoleCookie() {
    if (typeof document === 'undefined') return;
    document.cookie = `${DEMO_ROLE_COOKIE}=; path=/; max-age=0; samesite=lax`;
  }
  
  function maskWealthForRole(
    wealth: WealthSummary | undefined,
    perms: RolePermissions,
  ): WealthSummary | undefined {
    if (!wealth) return undefined;
    if (!perms.canViewWealth) return undefined;
    if (perms.canViewWealthDrillDown) return wealth;
    return {
      ...wealth,
      totalProperties: {
        ...wealth.totalProperties,
        details: [],
        estimatedValue: undefined,
      },
      totalBusinessLicenses: { ...wealth.totalBusinessLicenses, details: [] },
      totalVehicles: {
        ...wealth.totalVehicles,
        details: [],
        estimatedValue: undefined,
      },
    };
  }

  function maskCocHistory(
    items: CocRecord[] | undefined,
    perms: RolePermissions,
  ): CocRecord[] | undefined {
    if (!items) return undefined;
    if (perms.canViewCocDetails) return items;
    return items.map((c) => ({
      ...c,
      requestedChange: { en: '—', ar: '—' },
      impactOnIndividual: { en: '—', ar: '—' },
      impactOnBenefit: { en: '—', ar: '—' },
      benefitBefore: undefined,
      benefitAfter: undefined,
      rejectionReason: undefined,
      finalDecision: undefined,
    }));
  }

  export function applyIndividualRbac(
    record: Individual360Record,
    role: ManagementRole
  ): Individual360Record {
    const perms = ROLE_PERMISSION_MATRIX[role];
    return {
      ...record,
      profile: {
        ...record.profile,
        disabilityHealth: perms.canViewHealth ? record.profile.disabilityHealth : undefined,
      },
      income: perms.canViewIncome
        ? record.income
        : {
            ...record.income,
            totalMonthlyIncome: 0,
            sources: [],
          },
      wealth: maskWealthForRole(record.wealth, perms),
      cocHistory: maskCocHistory(record.cocHistory, perms) ?? record.cocHistory,
      complianceCases: perms.canViewCompliance ? record.complianceCases : undefined,
      deductions: perms.canViewDeductions ? record.deductions : undefined,
    };
  }
  
  export function applyHouseholdRbac(
    record: Household360Record,
    role: ManagementRole
  ): Household360Record {
    const perms = ROLE_PERMISSION_MATRIX[role];
    return {
      ...record,
      financials: perms.canViewIncome
        ? record.financials
        : {
            ...record.financials,
            totalHouseholdIncome: 0,
          },
      householdWealth: perms.canViewWealth ? record.householdWealth : undefined,
      householdCocHistory:
        maskCocHistory(record.householdCocHistory, perms) ??
        record.householdCocHistory,
      complianceCases: perms.canViewCompliance ? record.complianceCases : undefined,
      deductions: perms.canViewDeductions ? record.deductions : undefined,
    };
  }