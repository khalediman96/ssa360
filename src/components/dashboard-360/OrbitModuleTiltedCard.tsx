// @ts-nocheck — wraps React Bits TiltedCard (upstream JS)
"use client";

import TiltedCard from "@/components/ui/TiltedCard";
import type { OrbitSection } from "@/lib/orbit/orbit-types";
import { cn } from "@/lib/utils/cn";
import { OrbitModuleCardContent } from "@/components/dashboard-360/OrbitModuleCardContent";
export function OrbitModuleTiltedCard({
  section,
  index,
  selected,
  positionStyle,
  onActivate,
}: {
  section: OrbitSection;
  index: number;
  selected: boolean;
  positionStyle: React.CSSProperties;
  onActivate: () => void;
}) {
  const size = "var(--orbit-card-w, 228px)";
  const height = "var(--orbit-card-h, 136px)";
  const radius = "var(--orbit-card-radius, 12px)";
  return (
    <div
      className="orbit-node-slot orbit-ray-target"
      style={
        {
          ...positionStyle,
          "--ray-index": index,
        } as React.CSSProperties
      }
    >
      <TiltedCard
        className={cn("orbit-tilted-card", selected && "is-selected")}
        altText={section.title}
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
        radius={radius}
        parallax={0}
        perspective={900}
        intro={false}
        flipOnClick={false}
        gyroscope={false}
        onClick={() => onActivate()}
        style={{ width: size, height: height }}
      >
        <OrbitModuleCardContent section={section} />
      </TiltedCard>
    </div>
  );
}