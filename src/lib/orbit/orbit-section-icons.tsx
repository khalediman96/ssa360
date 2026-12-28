import { orbitSectionIllustrationSrc } from "@/lib/orbit/orbit-section-illustrations";

export function OrbitSectionIcon({
  sectionId,
  illustrationSrc,
  className,
}: {
  sectionId: number;
  illustrationSrc?: string;
  className?: string;
}) {
  const src = orbitSectionIllustrationSrc(sectionId, illustrationSrc);
  return (
    // eslint-disable-next-line @next/next/no-img-element -- kit SVG illustrations
    <img
      src={src}
      alt=""
      className={className}
      width={28}
      height={28}
      decoding="async"
      draggable={false}
      aria-hidden
    />
  );
}