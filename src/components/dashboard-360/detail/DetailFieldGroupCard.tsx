"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { KvList, type KvItem } from "@/components/dashboard-360/detail/KvList";
import { cn } from "@/lib/utils/cn";
import {
  EXECUTIVE_PROGRAM_LOGO_MAWAHIB_CLASS,
  executiveProgramLogoIllustrationClassNameForSrc,
} from "@/lib/360/executive-summary-illustrations";

export function DetailFieldGroupCard({
  title,
  items,
  trailing,
  illustrationSrc,
  illustrationClassName,
}: {
  title: string;
  items: KvItem[];
  trailing?: ReactNode;
  illustrationSrc?: string;
  illustrationClassName?: string;
}) {
  const programLogoClass = illustrationSrc
    ? executiveProgramLogoIllustrationClassNameForSrc(illustrationSrc)
    : undefined;
  const isProgramLogo = Boolean(programLogoClass);

  return (
    <section className="executive-detail-field-group" aria-label={title}>
      <div className="executive-detail-field-group__header">
        <div className="executive-detail-field-group__title-row">
          {illustrationSrc ? (
            isProgramLogo ? (
              <span
                className={cn(
                  "executive-detail-field-group__program-logo-wrap",
                  programLogoClass?.includes(EXECUTIVE_PROGRAM_LOGO_MAWAHIB_CLASS) &&
                    "executive-detail-field-group__program-logo-wrap--mawaheb",
                )}
              >
                <Image
                  src={illustrationSrc}
                  alt=""
                  width={88}
                  height={26}
                  className={cn(
                    "executive-detail-field-group__illus",
                    programLogoClass,
                    illustrationClassName,
                  )}
                />
              </span>
            ) : (
              <Image
                src={illustrationSrc}
                alt=""
                width={40}
                height={40}
                className={cn(
                  "executive-detail-field-group__illus",
                  illustrationClassName,
                )}
              />
            )
          ) : null}
          <h3 className="executive-detail-field-group__title">{title}</h3>
        </div>
        {trailing}
      </div>
      <KvList
        items={items}
        layout="rows"
        className="executive-detail-field-group__kv"
      />
    </section>
  );
}