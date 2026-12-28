/** Max horizontal scroll distance in pixels. */
export function maxHorizontalScroll(el: HTMLElement): number {
  return Math.max(0, el.scrollWidth - el.clientWidth);
}

export function isRtlScrollContainer(el: HTMLElement): boolean {
  return getComputedStyle(el).direction === "rtl";
}

type RtlScrollType = "negative" | "reverse";

const rtlScrollTypeCache = new WeakMap<HTMLElement, RtlScrollType>();

/**
 * WebKit uses scrollLeft ≤ 0 in RTL; Firefox uses scrollLeft from max → 0.
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollLeft
 */
function rtlScrollType(el: HTMLElement): RtlScrollType {
  const cached = rtlScrollTypeCache.get(el);
  if (cached) return cached;

  const previous = el.scrollLeft;
  el.scrollLeft = 1;
  const type: RtlScrollType = el.scrollLeft === 0 ? "negative" : "reverse";
  el.scrollLeft = previous;
  rtlScrollTypeCache.set(el, type);
  return type;
}

function scrollLeftForNormalizedOffset(
  el: HTMLElement,
  offset: number,
): number {
  const max = maxHorizontalScroll(el);
  const clamped = Math.max(0, Math.min(max, offset));

  if (!isRtlScrollContainer(el)) {
    return clamped;
  }

  return rtlScrollType(el) === "negative" ? -clamped : max - clamped;
}

/**
 * Distance from the visual inline-start edge (0) to the current scroll position.
 */
export function horizontalScrollOffset(el: HTMLElement): number {
  const max = maxHorizontalScroll(el);
  if (max <= 0) return 0;

  const { scrollLeft } = el;
  if (!isRtlScrollContainer(el)) {
    return scrollLeft;
  }

  if (rtlScrollType(el) === "negative") {
    return -scrollLeft;
  }

  return max - scrollLeft;
}

export function canScrollHorizontalTowardStart(el: HTMLElement): boolean {
  return horizontalScrollOffset(el) > 4;
}

export function canScrollHorizontalTowardEnd(el: HTMLElement): boolean {
  const max = maxHorizontalScroll(el);
  return max > 4 && horizontalScrollOffset(el) < max - 4;
}

function applyHorizontalScroll(el: HTMLElement, normalizedOffset: number): void {
  const left = scrollLeftForNormalizedOffset(el, normalizedOffset);
  if (typeof el.scrollTo === "function") {
    try {
      el.scrollTo({ left, behavior: "smooth" });
      return;
    } catch {
      /* fall through */
    }
  }
  el.scrollLeft = left;
}

export function scrollHorizontalTowardStart(
  el: HTMLElement,
  delta: number,
): void {
  const next = Math.max(0, horizontalScrollOffset(el) - delta);
  applyHorizontalScroll(el, next);
}

export function scrollHorizontalTowardEnd(el: HTMLElement, delta: number): void {
  const max = maxHorizontalScroll(el);
  const next = Math.min(max, horizontalScrollOffset(el) + delta);
  applyHorizontalScroll(el, next);
}