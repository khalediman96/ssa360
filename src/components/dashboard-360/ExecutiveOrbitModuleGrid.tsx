// @ts-nocheck — wraps React Bits TiltedCard (upstream JS)
"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import type { TabId } from "@/components/dashboard-360/DashboardTabsNav";
import {
  EXECUTIVE_KPI_RING_ORDER,
  type OrbitModel,
  type OrbitSection,
} from "@/lib/orbit/orbit-types";
import { OrbitModuleCardContent } from "@/components/dashboard-360/OrbitModuleCardContent";
import TiltedCard from "@/components/ui/TiltedCard";
import { useDemoSession } from "@/providers/DemoSessionProvider";
import "@/styles/orbit.css";

function sectionById(model: OrbitModel, id: number): OrbitSection | undefined {
  return model.sections.find((s) => s.id === id);
}

export function ExecutiveOrbitModuleGrid({
  model,
  onOpenSection,
}: {
  model: OrbitModel;
  onOpenSection: (tab: TabId, subTab?: string) => void;
}) {
  const t = useTranslations("orbit");
  const { role, pushAudit } = useDemoSession();

  const ringOrder = useMemo(
    () => [...(model.ringOrder ?? EXECUTIVE_KPI_RING_ORDER)],
    [model.ringOrder],
  );

  const activateSection = (sectionId: number) => {
    const sec = sectionById(model, sectionId);
    if (!sec) return;
    if (role) {
      pushAudit({
        action: "section_access",
        actorRole: role,
        detail: `Orbit module ${sectionId}: ${sec.title}`,
      });
    }
    onOpenSection(sec.relatedTab, sec.relatedSubTab);
  };

  const size = "var(--orbit-card-w, 228px)";
  const height = "var(--orbit-card-h, 136px)";

  return (
    <section
      id="executive-standard-modules"
      className="orbit-module-grid"
      aria-label={t("ariaLabel")}
    >
      {ringOrder.map((sectionId) => {
        const sec = sectionById(model, sectionId);
        if (!sec) return null;
        return (
          <TiltedCard
            key={sectionId}
            className="orbit-tilted-card orbit-module-grid__card"
            altText={sec.title}
            showTooltip={false}
            containerWidth={size}
            containerHeight={height}
            imageWidth={size}
            imageHeight={height}
            rotateAmplitude={5}
            scaleOnHover={1.01}
            glare={0.15}
            glareColor="#f4f0e8"
            shadow={0.28}
            smoothness={0.7}
            radius={12}
            parallax={0}
            perspective={900}
            intro={false}
            flipOnClick={false}
            gyroscope={false}
            onClick={() => activateSection(sectionId)}
            style={{ width: size, height: height }}
          >
            <OrbitModuleCardContent section={sec} />
          </TiltedCard>
        );
      })}
    </section>
  );
}