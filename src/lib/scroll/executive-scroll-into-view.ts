export function executiveScrollOffsetPx(): number {
  const root = document.documentElement;
  const offsetRaw = getComputedStyle(root).getPropertyValue(
    "--executive-scroll-offset",
  );
  const stickyNav = document.querySelector(".ssp-mainnav-bar.is-stuck");
  const navHeight = stickyNav?.getBoundingClientRect().height ?? 0;
  const baseOffset = Number.parseFloat(offsetRaw) || 88;
  return baseOffset + (navHeight > 0 ? navHeight : 0);
}

export function scrollElementIntoExecutiveView(
  el: HTMLElement,
  behavior: ScrollBehavior,
) {
  const offset = executiveScrollOffsetPx();
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top: Math.max(0, top), behavior });
}

export function getExecutiveOrbitScrollTarget(): HTMLElement | null {
  return (
    document.getElementById("executive-orbit-stage") ??
    document.getElementById("executive-standard-modules") ??
    document.getElementById("executive-orbit-section")
  );
}

export function scrollToExecutiveOrbitView(
  behavior: ScrollBehavior = "smooth",
) {
  const target = getExecutiveOrbitScrollTarget();
  if (target) {
    scrollElementIntoExecutiveView(target, behavior);
  }
}

export function executiveScrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
}

/** Retry after layout/mode switches (orbit stage may mount on next frame). */
export function scheduleExecutiveOrbitScroll(
  behavior: ScrollBehavior = executiveScrollBehavior(),
) {
  const run = () => scrollToExecutiveOrbitView(behavior);
  window.setTimeout(() => {
    window.requestAnimationFrame(run);
  }, 60);
  window.setTimeout(run, 280);
  window.setTimeout(run, 520);
}