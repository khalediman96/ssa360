import { useEffect, useRef } from "react";

/** Applies a one-shot sub-tab intent from orbit / deep navigation. */
export function useApplyDetailSubTab<S extends string>(
  current: S,
  setSubTab: (value: S) => void,
  intent: string | undefined,
  allowed: readonly S[],
  onHandled?: () => void,
) {
  const lastApplied = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!intent) {
      lastApplied.current = undefined;
      return;
    }
    if (intent === lastApplied.current) return;
    if (!allowed.includes(intent as S)) return;
    lastApplied.current = intent;
    setSubTab(intent as S);
    onHandled?.();
  }, [intent, allowed, setSubTab, onHandled]);
}