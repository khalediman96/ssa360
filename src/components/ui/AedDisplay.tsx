import type { ReactNode } from "react";
import { DIRHAM_SIGN } from "@/lib/utils/formatters";
import { cn } from "@/lib/utils/cn";

/** Wrap `formatAed` strings so the Dirham glyph uses `.ssa-dirham` styling. */
export function wrapAedDisplay(
  node: ReactNode,
  className?: string,
): ReactNode {
  if (typeof node === "string" && node.includes(DIRHAM_SIGN)) {
    return <span className={cn("ssa-dirham", className)}>{node}</span>;
  }
  return node;
}