"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils/cn";
import { useTranslations } from "next-intl";
import type { TabId } from "@/components/dashboard-360/DashboardTabsNav";
import {
  EXECUTIVE_KPI_RING_ORDER,
  computeOrbitEllipseRadii,
  getOrbitNodePositions,
  type OrbitEllipseRadii,
  type OrbitModel,
  type OrbitSection,
  type OrbitTone,
} from "@/lib/orbit/orbit-types";
import Strands from "@/components/ui/Strands";
import { OrbitModuleTiltedCard } from "@/components/dashboard-360/OrbitModuleTiltedCard";
import { ADSSA_STRAND_COLORS } from "@/lib/orbit/strands-theme";
import { useTheme } from "@/providers/ThemeProvider";
import { useDemoSession } from "@/providers/DemoSessionProvider";
import "@/styles/orbit.css";

function toneVar(tone: OrbitTone): string {
  if (tone === "action") return "var(--orbit-action)";
  if (tone === "attention") return "var(--orbit-attention)";
  return "var(--orbit-stable)";
}

function sectionById(model: OrbitModel, id: number): OrbitSection | undefined {
  return model.sections.find((s) => s.id === id);
}

const ORBIT_ENTER_LEAD_MS = 380;
const ORBIT_ENTER_STEP_MS = 108;
const ORBIT_ENTER_TAIL_MS = 560;

function orbitRingOrder(model: OrbitModel): readonly number[] {
  return model.ringOrder ?? EXECUTIVE_KPI_RING_ORDER;
}

function orbitSequenceDurationMs(ringSlots: number) {
  return (
    ORBIT_ENTER_LEAD_MS +
    ringSlots * ORBIT_ENTER_STEP_MS +
    ORBIT_ENTER_TAIL_MS
  );
}

export function ExecutiveOrbitView({
  model,
  onOpenTab,
}: {
  model: OrbitModel;
  onOpenTab: (tab: TabId, subTab?: string) => void;
}) {
  const t = useTranslations("orbit");
  const { resolved } = useTheme();
  const { role, pushAudit } = useDemoSession();
  const [selected, setSelected] = useState<number>(-1);
  const [dialAngle, setDialAngle] = useState(0);
  const [revealActive, setRevealActive] = useState(false);
  const [glowActive, setGlowActive] = useState(false);
  const [nodesInteractive, setNodesInteractive] = useState(false);

  const active = selected >= 0 ? sectionById(model, selected) : undefined;
  const ringOrder = useMemo(
    () => [...orbitRingOrder(model)],
    [model.ringOrder, model.reference],
  );
  const globeRef = useRef<HTMLDivElement>(null);
  const [ellipseRadii, setEllipseRadii] = useState<OrbitEllipseRadii | undefined>(
    undefined,
  );

  useEffect(() => {
    const globe = globeRef.current;
    if (!globe) return;

    const measure = () => {
      const root = globe.closest(".orbit-root");
      if (!root) return;
      const globeRect = globe.getBoundingClientRect();
      const rootStyle = getComputedStyle(root);
      const globeStyle = getComputedStyle(globe);
      const marginX =
        parseFloat(globeStyle.getPropertyValue("--orbit-card-margin-x")) ||
        parseFloat(globeStyle.getPropertyValue("--orbit-card-margin")) ||
        28;
      const marginY =
        parseFloat(globeStyle.getPropertyValue("--orbit-card-margin-y")) ||
        parseFloat(globeStyle.getPropertyValue("--orbit-card-margin")) ||
        marginX;
      const cardWidth =
        parseFloat(rootStyle.getPropertyValue("--orbit-card-w")) || 200;
      const cardHeight =
        parseFloat(rootStyle.getPropertyValue("--orbit-card-h")) || 118;
      const gap =
        parseFloat(rootStyle.getPropertyValue("--orbit-slot-gap")) || 14;

      const innerWidth = Math.max(320, globeRect.width - marginX * 2);
      const innerHeight = Math.max(300, globeRect.height - marginY * 2);

      setEllipseRadii(
        computeOrbitEllipseRadii({
          innerWidth,
          innerHeight,
          cardWidth,
          cardHeight,
          gap,
          count: ringOrder.length,
          edgeBuffer: 12,
        }),
      );
    };

    measure();
    const ro = new ResizeObserver(() => measure());
    ro.observe(globe);
    return () => ro.disconnect();
  }, [ringOrder.length, model.reference]);

  const nodePositions = useMemo(
    () => getOrbitNodePositions(ringOrder.length, ellipseRadii),
    [ringOrder.length, ellipseRadii],
  );
  const dialStep = 360 / Math.max(ringOrder.length, 1);

  useEffect(() => {
    setRevealActive(false);
    setGlowActive(false);
    setNodesInteractive(false);
    setSelected(-1);

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      setRevealActive(true);
      setGlowActive(true);
      setNodesInteractive(true);
      return;
    }

    let cancelled = false;
    let glowTimer = 0;

    const startReveal = () => {
      if (!cancelled) setRevealActive(true);
    };

    const revealTimer = window.setTimeout(startReveal, 0);

    glowTimer = window.setTimeout(() => {
      if (!cancelled) {
        setGlowActive(true);
        setNodesInteractive(true);
      }
    }, orbitSequenceDurationMs(ringOrder.length));

    return () => {
      cancelled = true;
      window.clearTimeout(revealTimer);
      window.clearTimeout(glowTimer);
    };
  }, [model.reference, ringOrder.length]);

  const focus = useCallback(
    (sectionId: number) => {
      setSelected(sectionId);
      const ringIdx = ringOrder.indexOf(sectionId);
      if (ringIdx >= 0) {
        const next = ringIdx * dialStep;
        setDialAngle((prev) => {
          const delta = ((next - (prev % 360)) % 360 + 540) % 360 - 180;
          return prev + delta;
        });
      }
    },
    [ringOrder, dialStep],
  );

  const activateSection = (sectionId: number) => {
    focus(sectionId);
    const sec = sectionById(model, sectionId);
    if (!sec) return;
    if (role) {
      pushAudit({
        action: "section_access",
        actorRole: role,
        detail: `Orbit module ${sectionId}: ${sec.title}`,
      });
    }
    onOpenTab(sec.relatedTab, sec.relatedSubTab);
  };

  const wirePaths = useMemo(
    () =>
      nodePositions.map(([x, y]) => {
        const sx = x * 10;
        const sy = y * 6.2;
        return `M500 310 L${sx} ${sy}`;
      }),
    [nodePositions],
  );

  return (
    <section
      className={cn(
        "orbit-root",
        "orbit-root--ring-10",
        revealActive && "orbit-root--reveal",
        glowActive && "orbit-root--glow",
        nodesInteractive && "orbit-root--interactive",
      )}
      aria-label={t("ariaLabel")}
      aria-busy={!nodesInteractive}
    >
      <div className="orbit-stack">
      <div className="orbit-viewport">
      <div className="orbit-globe" ref={globeRef}>
        <svg
          className="orbit-wires"
          viewBox="0 0 1000 620"
          preserveAspectRatio="none"
          aria-hidden
        >
          {wirePaths.map((d, i) => (
            <g
              key={i}
              className="orbit-wire-group"
              style={{ "--wire-i": i } as React.CSSProperties}
            >
              <path className="orbit-wire-base" d={d} pathLength={1} />
              <path
                className="orbit-wire-ray"
                d={d}
                pathLength={1}
                style={
                  {
                    "--ray-i": i,
                  } as React.CSSProperties
                }
              />
            </g>
          ))}
          {selected >= 0 && ringOrder.includes(selected) ? (
              <path
                className="orbit-trace"
                pathLength={1}
                d={wirePaths[ringOrder.indexOf(selected)]}
                style={{
                  stroke: active
                    ? toneVar(active.tone)
                    : "var(--ssa-primary)",
                }}
              />
            ) : null}
        </svg>

        <div
          className={cn(
            "orbit-hub",
            !model.isIndividual && "orbit-hub--family",
            model.isIndividual && model.hubAvatarSrc && "orbit-hub--individual",
          )}
          aria-label={t("hubLabel", { name: model.centerTitle })}
        >
          <span className="sr-only">{model.centerTitle}</span>
          <div className="orbit-strands" aria-hidden>
            <Strands
              colors={[...ADSSA_STRAND_COLORS]}
              count={3}
              speed={0.72}
              energy={0.68}
              amplitude={1.05}
              glass
              glassSize={1.12}
              intensity={1.05}
              glow={0.88}
              dispersion={0.32}
              rim={0.95}
              saturation={1.12}
              interactive={false}
              clickPulse={false}
              lightMode={resolved === "light"}
              opacity={resolved === "dark" ? 0.92 : 0.98}
            />
          </div>
          <div className="orbit-core">
          <div className="orbit-ring" aria-hidden />
          <div
            className="orbit-dial"
            style={{ transform: `rotate(${dialAngle}deg)` }}
            aria-hidden
          />
          <div
            className={cn(
              "orbit-content",
              !model.isIndividual && "orbit-content--family",
              model.isIndividual &&
                model.hubAvatarSrc &&
                "orbit-content--individual",
            )}
            aria-hidden
          >
            {!model.isIndividual ? (
              <>
                <span className="orbit-hub-family__degree">360°</span>
                <div className="orbit-hub-family">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    className="orbit-hub-family__art"
                    src="/assets/images/family-view.png"
                    alt=""
                    width={380}
                    height={380}
                    decoding="async"
                  />
                  <span className="orbit-hub-family__sphere-light" aria-hidden />
                </div>
              </>
            ) : model.hubAvatarSrc ? (
              <>
                <span className="orbit-hub-family__degree">360°</span>
                <div className="orbit-hub-family orbit-hub-individual">
                  <div className="orbit-hub-member__clip">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      className="orbit-hub-member__art"
                      src={model.hubAvatarSrc}
                      alt=""
                      width={128}
                      height={128}
                      decoding="async"
                    />
                  </div>
                </div>
              </>
            ) : (
              <span className="orbit-degree-mark">360°</span>
            )}
          </div>
          </div>
        </div>

        <div className="orbit-nodes">
          {ringOrder.map((sectionId, ringIdx) => {
            const sec = sectionById(model, sectionId);
            if (!sec) return null;
            const [x, y] = nodePositions[ringIdx] ?? [50, 50];
            return (
              <OrbitModuleTiltedCard
                key={sectionId}
                section={sec}
                index={ringIdx}
                selected={selected === sectionId}
                positionStyle={
                  {
                    "--x": `${x}%`,
                    "--y": `${y}%`,
                    "--enter-i": ringIdx,
                  } as React.CSSProperties
                }
                onActivate={() => activateSection(sectionId)}
              />
            );
          })}
        </div>
      </div>
      </div>
      </div>

    </section>
  );
}