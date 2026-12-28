"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils/cn";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import type { Search360Result } from "@/types/360.types";
import { HOUSEHOLD_AVATAR_SRC } from "@/lib/orbit/member-avatar";
import {
  buildSubjectStripModel,
  type SubjectStripColumn,
  type SubjectStripLine,
} from "@/lib/orbit/build-subject-strip";
import "@/styles/orbit.css";

function benefitStatusKey(
  status: "Active" | "Suspended" | "Stopped",
): "benefitActive" | "benefitSuspended" | "benefitStopped" {
  if (status === "Suspended") return "benefitSuspended";
  if (status === "Stopped") return "benefitStopped";
  return "benefitActive";
}

function StripLineView({
  line,
  tOrbit,
  tMembers,
}: {
  line: SubjectStripLine;
  tOrbit: ReturnType<typeof useTranslations<"orbit">>;
  tMembers: ReturnType<typeof useTranslations<"detail.membersTable">>;
}) {
  if (line.kind === "fileKind") {
    const label =
      line.scope === "individual"
        ? tOrbit("individualFile")
        : tOrbit("householdFile");
    return (
      <div className="orbit-subject-strip__line-node">
        <span className="orbit-subject-strip__pill orbit-subject-strip__pill--kind">
          {label}
        </span>
      </div>
    );
  }

  if (line.kind === "refresh") {
    return null;
  }

  if (line.kind === "pills") {
    return (
      <div
        className={cn(
          "orbit-subject-strip__pills",
          line.inline && "orbit-subject-strip__pills--inline",
        )}
      >
        {line.pills.map((pill) => {
          if (pill.variant === "benefit" && pill.benefitStatus) {
            return (
              <span
                key={pill.id}
                className={`orbit-subject-strip__pill orbit-subject-strip__pill--benefit orbit-subject-strip__pill--${pill.benefitStatus.toLowerCase()}`}
              >
                {tOrbit(benefitStatusKey(pill.benefitStatus))}
              </span>
            );
          }
          if (pill.variant === "kind") {
            return (
              <span
                key={pill.id}
                className="orbit-subject-strip__pill orbit-subject-strip__pill--kind"
              >
                {pill.label}
              </span>
            );
          }
          if (pill.variant === "activatable" && pill.activatableStatus) {
            const isActivatable = pill.activatableStatus === "Activatable";
            return (
              <span
                key={pill.id}
                className={cn(
                  "orbit-subject-strip__pill",
                  "orbit-subject-strip__pill--activatable",
                  isActivatable
                    ? "orbit-subject-strip__pill--activatable-yes"
                    : "orbit-subject-strip__pill--activatable-no",
                )}
              >
                {isActivatable
                  ? tMembers("activatable")
                  : tMembers("nonActivatable")}
              </span>
            );
          }
          return (
            <span key={pill.id} className="orbit-subject-strip__pill">
              {pill.label}
            </span>
          );
        })}
      </div>
    );
  }

  const className = cn(
    "orbit-subject-strip__line",
    line.emphasis && "orbit-subject-strip__line--emphasis",
    line.muted && "orbit-subject-strip__line--muted",
    line.tabular && "tabular-nums",
  );
  return (
    <p className={className}>{line.value}</p>
  );
}

function StripColumnView({
  column,
  tOrbit,
  tMembers,
}: {
  column: SubjectStripColumn;
  tOrbit: ReturnType<typeof useTranslations<"orbit">>;
  tMembers: ReturnType<typeof useTranslations<"detail.membersTable">>;
}) {
  return (
    <div
      className={cn(
        "orbit-subject-strip__col",
        `orbit-subject-strip__col--${column.role}`,
      )}
    >
      <p className="orbit-subject-strip__col-label">
        {tOrbit(column.labelKey)}
      </p>
      {column.lines.map((line) => (
        <StripLineView
          key={line.id}
          line={line}
          tOrbit={tOrbit}
          tMembers={tMembers}
        />
      ))}
    </div>
  );
}

export function OrbitSubjectStrip({ result }: { result: Search360Result }) {
  const locale = useLocale();
  const tOrbit = useTranslations("orbit");
  const tMembers = useTranslations("detail.membersTable");
  const searchParams = useSearchParams();

  const isEidSearch =
    result.view === "individual" &&
    (searchParams.get("mode") === "eid" || !searchParams.get("mode"));

  const isHouseholdSearch =
    result.view === "household" || searchParams.get("mode") === "app";

  const model = useMemo(
    () =>
      buildSubjectStripModel(
        result,
        locale,
        { isEidSearch },
        {
          householdSurnameLabel: (surname) =>
            tOrbit("householdSurnameLabel", { surname }),
          memberCount: (count) => tOrbit("memberCount", { count }),
          stripAgeYears: (age) => tOrbit("stripAgeYears", { age }),
          stripNationalityUae: tOrbit("stripNationalityUae"),
          stripHeadOfHousehold: tOrbit("stripHeadOfHousehold"),
          stripFamilyMember: tOrbit("stripFamilyMember"),
          stripRelationshipToHohName: (relationship, hohName) =>
            tOrbit("stripRelationshipToHohName", { relationship, hohName }),
          stripNoActiveApplication: tOrbit("stripNoActiveApplication"),
          stripEligibilityBenefit: (status, netBenefit) =>
            tOrbit("stripEligibilityBenefit", { status, netBenefit }),
          none: "—",
        },
      ),
    [result, locale, isEidSearch, tOrbit],
  );

  return (
    <section
      className={cn(
        "orbit-subject-strip",
        !model.isIndividual && "orbit-subject-strip--household",
      )}
      aria-label={tOrbit("subjectStrip")}
    >
      <h2 className="sr-only">{model.accessibleTitle}</h2>
      <div className="orbit-subject-strip__main">
        <div className="orbit-subject-strip__avatar-squircle" aria-hidden>
          {isHouseholdSearch ? (
            <Image
              className="orbit-subject-strip__avatar orbit-subject-strip__avatar--household"
              src={HOUSEHOLD_AVATAR_SRC}
              alt=""
              width={40}
              height={40}
              priority
            />
          ) : model.memberAvatarSrc ? (
            <Image
              className="orbit-subject-strip__avatar"
              src={model.memberAvatarSrc}
              alt=""
              width={40}
              height={40}
              priority
            />
          ) : (
            <Image
              className="orbit-subject-strip__avatar orbit-subject-strip__avatar--household"
              src={HOUSEHOLD_AVATAR_SRC}
              alt=""
              width={40}
              height={40}
            />
          )}
        </div>

        <div className="orbit-subject-strip__columns">
          {model.columns.map((column) => (
            <StripColumnView
              key={column.role}
              column={column}
              tOrbit={tOrbit}
              tMembers={tMembers}
            />
          ))}
        </div>
      </div>
    </section>
  );
}