import type {
  Household360Record,
  Individual360Record,
  LocalizedText,
  Search360Result,
} from "@/types/360.types";
import { formatAed } from "@/lib/utils/formatters";
import { pickLocalized } from "@/lib/utils/localized";
import { eligibilityStatusLabel } from "@/lib/360/eligibility-display";
import {
  householdApplicationStatusLabel,
  sspApplicationStatusLabel,
} from "@/lib/360/application-status-display";
import {
  activeApplication,
  formatApplicationVersion,
  householdBenefitStatus,
  householdSurnameFromFullName,
  individualDemographicsLine,
  individualMembershipLine,
  isUaeNationalityLabel,
  personBannerLabel,
  resolveHouseholdLocation,
  shortenApplicationType,
} from "@/lib/orbit/subject-strip";
import { memberAvatarSrcFromProfile } from "@/lib/orbit/member-avatar";

export type SubjectStripColumnRole =
  | "identity"
  | "application"
  | "state"
  | "context"
  | "refresh";

export type SubjectStripTextLine = {
  kind: "text";
  id: string;
  value: string;
  emphasis?: boolean;
  tabular?: boolean;
  muted?: boolean;
};

export type SubjectStripPill = {
  id: string;
  label: string;
  variant: "default" | "benefit" | "kind" | "activatable";
  benefitStatus?: "Active" | "Suspended" | "Stopped";
  activatableStatus?: Individual360Record["empowerment"]["activatableStatus"];
};

export type SubjectStripPillsLine = {
  kind: "pills";
  id: string;
  inline?: boolean;
  pills: SubjectStripPill[];
};

export type SubjectStripFileKindLine = {
  kind: "fileKind";
  id: string;
  scope: "individual" | "household";
};

export type SubjectStripRefreshLine = {
  kind: "refresh";
  id: string;
  dateTime: string;
};

export type SubjectStripLine =
  | SubjectStripTextLine
  | SubjectStripPillsLine
  | SubjectStripFileKindLine
  | SubjectStripRefreshLine;

export type SubjectStripColumn = {
  role: SubjectStripColumnRole;
  /** `orbit` message key for the column caption */
  labelKey: string;
  lines: SubjectStripLine[];
};

export type SubjectStripModel = {
  isIndividual: boolean;
  /** Resolved member-view illustration for individual (EID) searches */
  memberAvatarSrc: string | null;
  accessibleTitle: string;
  columns: SubjectStripColumn[];
};

export type SubjectStripCopy = {
  householdSurnameLabel: (surname: string) => string;
  memberCount: (count: number) => string;
  stripAgeYears: (age: number) => string;
  stripNationalityUae: string;
  stripHeadOfHousehold: string;
  stripFamilyMember: string;
  stripRelationshipToHohName: (relationship: string, hohName: string) => string;
  stripNoActiveApplication: string;
  stripEligibilityBenefit: (status: string, netBenefit: string) => string;
  none: string;
};

function individualStateHeadline(
  record: Individual360Record,
  locale: string,
  copy: SubjectStripCopy,
): string {
  const status = eligibilityStatusLabel(record.eligibility.status, locale);
  const net = formatAed(record.benefits.householdLevel.netPayableBenefit);
  if (record.benefits.householdLevel.netPayableBenefit > 0) {
    return copy.stripEligibilityBenefit(status, net);
  }
  const support = pickLocalized(record.eligibility.supportLine, locale).trim();
  return support ? `${status} · ${support}` : status;
}

function nationalityShort(
  nationalityFull: string,
  copy: Pick<SubjectStripCopy, "stripNationalityUae">,
): string {
  return isUaeNationalityLabel(nationalityFull)
    ? copy.stripNationalityUae
    : nationalityFull;
}

function activatableStatusPill(
  record: Individual360Record,
): SubjectStripPill {
  return {
    id: "activatable",
    label: "",
    variant: "activatable",
    activatableStatus: record.empowerment.activatableStatus,
  };
}

function buildIndividualColumns(
  record: Individual360Record,
  locale: string,
  isEidSearch: boolean,
  copy: SubjectStripCopy,
): SubjectStripColumn[] {
  const { profile } = record;
  const app = activeApplication(record);
  const fullName = pickLocalized(profile.fullName, locale);
  const location = `${pickLocalized(profile.emirate, locale)} · ${pickLocalized(profile.region, locale)}`;
  const nationalityFull = pickLocalized(profile.nationality, locale);

  const identityLines: SubjectStripLine[] = [
    {
      kind: "text",
      id: "name",
      value: personBannerLabel(fullName),
      emphasis: true,
    },
    { kind: "text", id: "eid", value: profile.eid, tabular: true },
  ];

  if (app && isEidSearch) {
    identityLines.push({
      kind: "text",
      id: "demographics",
      value: individualDemographicsLine(
        profile,
        locale,
        copy.stripAgeYears(profile.age),
        nationalityShort(nationalityFull, copy),
      ),
    });
    identityLines.push({
      kind: "text",
      id: "membership",
      value: individualMembershipLine(app, locale, {
        headOfHousehold: copy.stripHeadOfHousehold,
        familyMember: copy.stripFamilyMember,
        relationshipToHohName: copy.stripRelationshipToHohName,
      }),
    });
  } else if (app) {
    identityLines.push({
      kind: "text",
      id: "demographics",
      value: individualDemographicsLine(
        profile,
        locale,
        copy.stripAgeYears(profile.age),
        nationalityShort(nationalityFull, copy),
      ),
    });
    if (profile.primaryMobile) {
      identityLines.push({
        kind: "text",
        id: "mobile",
        value: profile.primaryMobile,
        tabular: true,
        muted: true,
      });
    }
  } else if (!app) {
    identityLines.push({
      kind: "text",
      id: "demographics",
      value: individualDemographicsLine(
        profile,
        locale,
        copy.stripAgeYears(profile.age),
        nationalityShort(nationalityFull, copy),
      ),
    });
  }

  const applicationLines: SubjectStripLine[] = app
    ? [
        { kind: "fileKind", id: "file-kind", scope: "individual" },
        {
          kind: "text",
          id: "app-no",
          value: app.applicationNumber,
          emphasis: true,
          tabular: true,
        },
        {
          kind: "text",
          id: "app-meta",
          value: `${formatApplicationVersion(app.currentVersion, locale)} · ${shortenApplicationType(
            pickLocalized(app.applicationType, locale),
          )}`,
        },
      ]
    : [
        { kind: "fileKind", id: "file-kind", scope: "individual" },
        {
          kind: "text",
          id: "no-app",
          value: copy.stripNoActiveApplication,
          muted: true,
        },
      ];

  const stateLines: SubjectStripLine[] = app
    ? [
        {
          kind: "text",
          id: "state-headline",
          value: individualStateHeadline(record, locale, copy),
          emphasis: true,
        },
        {
          kind: "pills",
          id: "status-pills",
          inline: true,
          pills: [
            {
              id: "app-status",
              label: sspApplicationStatusLabel(app.applicationStatus, locale),
              variant: "default",
            },
            {
              id: "benefit",
              label: "",
              variant: "benefit",
              benefitStatus: app.benefitStatus,
            },
            activatableStatusPill(record),
          ],
        },
      ]
    : [
        {
          kind: "text",
          id: "state-headline",
          value: individualStateHeadline(record, locale, copy),
          emphasis: true,
        },
        {
          kind: "pills",
          id: "activatable-pill",
          inline: true,
          pills: [activatableStatusPill(record)],
        },
      ];

  return [
    { role: "identity", labelKey: "stripIdentityPerson", lines: identityLines },
    {
      role: "application",
      labelKey: "stripApplication",
      lines: applicationLines,
    },
    { role: "state", labelKey: "stripCurrentState", lines: stateLines },
    {
      role: "context",
      labelKey: "stripLocationShort",
      lines: [{ kind: "text", id: "location", value: location, emphasis: true }],
    },
  ];
}

function buildHouseholdColumns(
  record: Household360Record,
  locale: string,
  copy: SubjectStripCopy,
): SubjectStripColumn[] {
  const hohName = pickLocalized(record.hohName, locale);
  const { emirate, region } = resolveHouseholdLocation(record, locale);
  const benefit = householdBenefitStatus(record);
  const appType = shortenApplicationType(
    pickLocalized(record.applicationType, locale),
  );
  const location = `${emirate} · ${region}`;
  const supportLine = pickLocalized(record.supportLine, locale).trim();

  const stateHeadline = supportLine || appType;

  return [
    {
      role: "identity",
      labelKey: "stripIdentityHousehold",
      lines: [
        {
          kind: "text",
          id: "household",
          value: copy.householdSurnameLabel(
            householdSurnameFromFullName(hohName),
          ),
          emphasis: true,
        },
        { kind: "text", id: "hoh", value: hohName },
        {
          kind: "text",
          id: "members",
          value: copy.memberCount(record.members.length),
          muted: true,
        },
      ],
    },
    {
      role: "application",
      labelKey: "stripApplication",
      lines: [
        { kind: "fileKind", id: "file-kind", scope: "household" },
        {
          kind: "text",
          id: "app-no",
          value: record.applicationNumber,
          emphasis: true,
          tabular: true,
        },
        {
          kind: "text",
          id: "app-meta",
          value: `${formatApplicationVersion(record.applicationVersion, locale)} · ${appType}`,
        },
      ],
    },
    {
      role: "state",
      labelKey: "stripCurrentState",
      lines: [
        {
          kind: "text",
          id: "state-headline",
          value: stateHeadline,
          emphasis: true,
        },
        {
          kind: "pills",
          id: "status-pills",
          inline: true,
          pills: [
            {
              id: "current-status",
              label: householdApplicationStatusLabel(record.currentStatus, locale),
              variant: "default",
            },
            {
              id: "benefit",
              label: "",
              variant: "benefit",
              benefitStatus: benefit,
            },
          ],
        },
      ],
    },
    {
      role: "context",
      labelKey: "stripLocationShort",
      lines: [{ kind: "text", id: "location", value: location, emphasis: true }],
    },
  ];
}

export function buildSubjectStripModel(
  result: Search360Result,
  locale: string,
  options: { isEidSearch: boolean },
  copy: SubjectStripCopy,
): SubjectStripModel {
  if (result.view === "individual") {
    const { profile } = result.payload;
    const app = activeApplication(result.payload);
    const fullName = pickLocalized(profile.fullName, locale);
    const accessibleTitle = app
      ? `${app.applicationNumber} · ${personBannerLabel(fullName)}`
      : `${profile.eid} · ${personBannerLabel(fullName)}`;

    const columns = buildIndividualColumns(
      result.payload,
      locale,
      options.isEidSearch,
      copy,
    );

    return {
      isIndividual: true,
      memberAvatarSrc: memberAvatarSrcFromProfile(profile),
      accessibleTitle,
      columns,
    };
  }

  const record = result.payload;
  const hohName = pickLocalized(record.hohName, locale);
  const householdLabel = copy.householdSurnameLabel(
    householdSurnameFromFullName(hohName),
  );
  const accessibleTitle = `${record.applicationNumber} · ${householdLabel}`;

  const columns = buildHouseholdColumns(record, locale, copy);

  return {
    isIndividual: false,
    memberAvatarSrc: null,
    accessibleTitle,
    columns,
  };
}