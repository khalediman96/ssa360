"use client";

import { DirhamPrice } from "dirham/react";
import { cn } from "@/lib/utils/cn";

export function DirhamAmount({
  amount,
  className,
  decimals,
  locale = "en-AE",
  symbolSize = "0.85em",
}: {
  amount: number;
  className?: string;
  decimals?: boolean;
  locale?: string;
  symbolSize?: string;
}) {
  return (
    <DirhamPrice
      amount={amount}
      locale={locale}
      decimals={decimals ? 2 : 0}
      useCode={false}
      weight="regular"
      symbolSize={symbolSize}
      className={cn("ssa-dirham tabular-nums", className)}
      dir="ltr"
    />
  );
}