"use client";

import type { DetailAttentionTone } from "@/lib/360/detail-attention";
import { cn } from "@/lib/utils/cn";

export type ExecutiveNoteBannerTone = DetailAttentionTone | "note";

function NoteBulbIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M9 18H15"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 21H14"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.00082 15C9.00098 13 8.50098 12.5 7.50082 11.5C6.50067 10.5 6.02422 9.48689 6.00082 8C5.95284 4.95029 8.00067 3 12.0008 3C16.001 3 18.0488 4.95029 18.0008 8C17.9774 9.48689 17.5007 10.5 16.5008 11.5C15.501 12.5 15.001 13 15.0008 15"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const toneClass: Record<ExecutiveNoteBannerTone, string> = {
  note: "executive-note-banner--note",
  action: "executive-note-banner--action",
  attention: "executive-note-banner--attention",
};

export function ExecutiveNoteBanner({
  title,
  body,
  className,
  tone = "note",
}: {
  title: string;
  body: string;
  className?: string;
  /** `action` / `attention` align with orbit status dots (danger / warning). */
  tone?: ExecutiveNoteBannerTone;
}) {
  return (
    <div
      className={cn("executive-note-banner", toneClass[tone], className)}
      role="status"
    >
      <div className="executive-note-banner__row">
        <span className="executive-note-banner__icon-wrap" aria-hidden>
          <NoteBulbIcon className="executive-note-banner__icon" />
        </span>
        <div className="executive-note-banner__content">
          <p className="executive-note-banner__title">{title}</p>
          <p className="executive-note-banner__body">{body}</p>
        </div>
      </div>
    </div>
  );
}