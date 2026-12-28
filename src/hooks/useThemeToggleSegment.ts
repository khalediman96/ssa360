"use client";

import { useSyncExternalStore } from "react";
import { readResolvedFromDocument } from "@/lib/theme/storage";

const THEME_SEGMENT_EVENT = "ssp360-theme-change";

function subscribe(onStoreChange: () => void) {
  window.addEventListener(THEME_SEGMENT_EVENT, onStoreChange);
  return () => window.removeEventListener(THEME_SEGMENT_EVENT, onStoreChange);
}

function getSegmentSnapshot(): "light" | "dark" {
  return readResolvedFromDocument();
}

/** Active footer theme segment — tracks painted `html` theme (re-renders on theme changes). */
export function useThemeToggleSegment(): "light" | "dark" | null {
  return useSyncExternalStore(
    subscribe,
    getSegmentSnapshot,
    () => null,
  );
}