"use client";

import { useMemo, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { wrapAedDisplay } from "@/components/ui/AedDisplay";

export type KvItem = { label: string; value: ReactNode };

export function KvList({
  items,
  className,
  layout = "grid",
}: {
  items: KvItem[];
  className?: string;
  /** `rows`: label and value stay on one line inside field cards. */
  layout?: "grid" | "rows";
}) {
  if (layout === "rows") {
    return (
      <dl className={cn("executive-detail-kv", "executive-detail-kv--rows", className)}>
        {items.map((item) => (
          <div key={item.label} className="executive-detail-kv__row">
            <dt>{item.label}</dt>
            <dd>{wrapAedDisplay(item.value)}</dd>
          </div>
        ))}
      </dl>
    );
  }

  return (
    <dl className={cn("executive-detail-kv", className)}>
      {items.map((item) => (
        <div key={item.label} className="contents">
          <dt>{item.label}</dt>
          <dd>{wrapAedDisplay(item.value)}</dd>
        </div>
      ))}
    </dl>
  );
}

function chunkItemsEvenly(items: KvItem[], columnCount: number): KvItem[][] {
  const columns = Math.max(1, columnCount);
  const perCol = Math.ceil(items.length / columns);
  const chunks: KvItem[][] = [];
  for (let c = 0; c < columns; c += 1) {
    chunks.push(items.slice(c * perCol, (c + 1) * perCol));
  }
  return chunks.filter((chunk) => chunk.length > 0);
}

/** Side-by-side columns of label/value rows (used in financial detail accordions). */
export function KvListColumns({
  items,
  columns = 2,
  className,
}: {
  items: KvItem[];
  columns?: number;
  className?: string;
}) {
  const chunks = useMemo(
    () => chunkItemsEvenly(items, columns),
    [items, columns],
  );

  if (chunks.length <= 1) {
    return <KvList items={items} className={className} />;
  }

  return (
    <div className={cn("executive-detail-kv-grid", className)}>
      {chunks.map((chunk) => (
        <KvList key={chunk.map((i) => i.label).join("|")} items={chunk} />
      ))}
    </div>
  );
}