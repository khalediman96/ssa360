"use client";

import {
  Fragment,
  useCallback,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import {
  CalendarClock,
  CalendarDays,
  ChevronRight,
  Copy,
  Search,
  Tag,
} from "lucide-react";
import type { CocImpactSnapshot, CocRecord } from "@/types/360.types";
import { DetailTableAccordion } from "@/components/dashboard-360/detail/DetailTableAccordion";
import { ExecutiveOverflowScroller } from "@/components/dashboard-360/detail/ExecutiveOverflowScroller";
import { pickLocalized } from "@/lib/utils/localized";
import { DIRHAM_SIGN, replaceAedLabel } from "@/lib/utils/formatters";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";
import { cocEffectiveDisplay } from "@/lib/coc/coc-summary-cells";
import { cocStatusLabel, cocStatusTone } from "@/lib/coc/coc-status-display";
import { CocHistorySummaryTable } from "@/components/dashboard-360/detail/CocHistorySummaryTable";
import { DetailEmptyState } from "@/components/ui/EmptyState";
import {
  formatCocDisplayDate,
  isCocPendingEffectiveLabel,
} from "@/lib/coc/coc-display";
import { DirhamAmount } from "@/components/ui/DirhamAmount";
import { APPLICATION_MEMBERSHIP_ILLUSTRATION_SRC } from "@/lib/360/executive-summary-illustrations";
import { fieldLabel } from "@/lib/utils/label-case";

type StatusFilter = "all" | CocRecord["currentStatus"];

function CocDetailAed({ amount }: { amount: number }) {
  return <DirhamAmount amount={amount} locale="en-AE" />;
}

function CocDateValue({ value, locale }: { value: string; locale: string }) {
  return (
    <span className="tabular-nums">{formatCocDisplayDate(value, locale)}</span>
  );
}

function CocEffectiveValue({
  coc,
  locale,
}: {
  coc: CocRecord;
  locale: string;
}) {
  const display = cocEffectiveDisplay(coc, locale);
  if (isCocPendingEffectiveLabel(display)) {
    return (
      <span className="executive-coc-status executive-coc-status--pending">
        {display}
      </span>
    );
  }
  if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(display.trim())) {
    return <CocDateValue value={display} locale={locale} />;
  }
  return <span>{display}</span>;
}

/** Bold the post-change amount in requested-change copy (EN demo strings). */
function CocRequestedChangeText({
  text,
  locale,
}: {
  text: string;
  locale: string;
}) {
  if (locale === "ar") {
    const arBold = /(إلى\s+)([\d،,]+)/;
    const m = text.match(arBold);
    if (m && m.index != null) {
      const start = m.index + m[1].length;
      return (
        <>
          {text.slice(0, start)}
          <strong className="executive-coc-detail__emphasis">
            {text.slice(start, start + m[2].length)}
          </strong>
          {text.slice(start + m[2].length)}
        </>
      );
    }
    return text;
  }

  const copy = replaceAedLabel(text);
  const toAmount = /\bto\s+((?:\s*[\u20C3])?\s*[\d,]+)/i;
  const m = copy.match(toAmount);
  if (m && m.index != null) {
    const boldStart = m.index + m[0].indexOf(m[1]);
    return (
      <>
        {copy.slice(0, boldStart)}
        <strong className="executive-coc-detail__emphasis">
          {renderDirhamInline(copy.slice(boldStart, boldStart + m[1].length))}
        </strong>
        {copy.slice(boldStart + m[1].length)}
      </>
    );
  }

  if (!copy.includes(DIRHAM_SIGN)) return copy;

  const parts = copy.split(DIRHAM_SIGN);
  return (
    <>
      {parts.map((part, index) => (
        <Fragment key={`${index}-${part.slice(0, 8)}`}>
          {part}
          {index < parts.length - 1 ? (
            <span className="executive-coc-detail-field__dirham-glyph">
              {DIRHAM_SIGN}
            </span>
          ) : null}
        </Fragment>
      ))}
    </>
  );
}

function renderDirhamInline(segment: string) {
  if (!segment.includes(DIRHAM_SIGN)) return segment;
  const parts = segment.split(DIRHAM_SIGN);
  return (
    <>
      {parts.map((part, index) => (
        <Fragment key={`${index}-${part}`}>
          {part}
          {index < parts.length - 1 ? (
            <span className="executive-coc-detail-field__dirham-glyph">
              {DIRHAM_SIGN}
            </span>
          ) : null}
        </Fragment>
      ))}
    </>
  );
}

function CocImpactComparison({
  before,
  after,
  locale: _locale,
  metric,
}: {
  before: number;
  after: number;
  locale: string;
  metric: "income" | "benefit" | "support";
}) {
  const delta = after - before;
  const unchanged = before === after;

  if (metric === "support" && unchanged) {
    return (
      <div className="executive-coc-impact__row">
        <span className="executive-coc-impact__after-only tabular-nums">
          <CocDetailAed amount={after} />
        </span>
      </div>
    );
  }

  const deltaClass =
    metric === "benefit"
      ? delta < 0
        ? "executive-coc-impact__delta--negative"
        : delta > 0
          ? "executive-coc-impact__delta--positive-neutral"
          : "executive-coc-impact__delta--flat"
      : delta > 0
        ? "executive-coc-impact__delta--positive-neutral"
        : delta < 0
          ? "executive-coc-impact__delta--negative"
          : "executive-coc-impact__delta--flat";

  return (
    <div className="executive-coc-impact__row">
      <span className="executive-coc-impact__before tabular-nums">
        <CocDetailAed amount={before} />
      </span>
      <span className="executive-coc-impact__arrow" aria-hidden>
        →
      </span>
      <span className="executive-coc-impact__after tabular-nums">
        <CocDetailAed amount={after} />
      </span>
      {delta !== 0 ? (
        <span
          className={cn(
            "executive-coc-impact__delta tabular-nums",
            deltaClass,
          )}
        >
          {delta > 0 ? "+" : ""}
          <CocDetailAed amount={delta} />
        </span>
      ) : null}
    </div>
  );
}

function CocImpactMetric({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="executive-coc-detail-impact-metric">
      <span className="executive-coc-detail-impact-metric__label">{label}</span>
      <div className="executive-coc-detail-impact-metric__value">{children}</div>
    </div>
  );
}

function CocDetailFact({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="executive-coc-detail-fact">
      <span className="executive-coc-detail-fact__label">{label}</span>
      <div className="executive-coc-detail-fact__value">{children}</div>
    </div>
  );
}

function CocDetailSection({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <section className="executive-coc-detail__section">
      <h4 className="executive-coc-detail__section-label">{label}</h4>
      <div className="executive-coc-detail__section-body">{children}</div>
    </section>
  );
}

function CocMemberEidLink({
  eid,
  name,
  locale,
  copyLabel,
  copiedLabel,
  openAria,
}: {
  eid: string;
  name?: string;
  locale: string;
  copyLabel: string;
  copiedLabel: string;
  openAria: string;
}) {
  const [copied, setCopied] = useState(false);

  const onCopy = useCallback(() => {
    void navigator.clipboard?.writeText(eid).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    });
  }, [eid]);

  const separator = locale === "ar" ? " · " : " · ";

  return (
    <span className="executive-coc-member-link">
      <Link
        href={`/executive-360?mode=eid&eid=${encodeURIComponent(eid)}`}
        className="executive-coc-member-link__anchor executive-coc-workspace__accent-link"
        aria-label={openAria}
      >
        {name ? (
          <>
            <span className="executive-coc-member-link__name">{name}</span>
            <span className="executive-coc-member-link__sep">{separator}</span>
          </>
        ) : null}
        <span className="executive-coc-member-link__eid tabular-nums">{eid}</span>
        <ChevronRight
          className="executive-coc-member-link__chevron size-3.5 shrink-0 rtl:rotate-180"
          strokeWidth={2}
          aria-hidden
        />
      </Link>
      <button
        type="button"
        className="executive-coc-member-link__copy"
        onClick={onCopy}
        aria-label={copied ? copiedLabel : copyLabel}
        title={copied ? copiedLabel : copyLabel}
      >
        <Copy className="size-3.5" strokeWidth={2} aria-hidden />
      </button>
    </span>
  );
}

function cocStatusClass(status: CocRecord["currentStatus"]) {
  return `executive-coc-status--${cocStatusTone(status)}`;
}

export function CocWorkspace({
  cocs,
  selectedCoc,
  onSelect,
  coc,
  impact,
  locale,
  canDetail,
  restrictedLabel,
}: {
  cocs: CocRecord[];
  selectedCoc?: string;
  onSelect: (id: string) => void;
  coc?: CocRecord;
  impact?: CocImpactSnapshot;
  locale: string;
  canDetail: boolean;
  restrictedLabel: string;
}) {
  const t = useTranslations("detail.coc");
  const tEmpty = useTranslations("detail.empty");
  const tTabs = useTranslations("tabs");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchDraft, setSearchDraft] = useState("");
  const [query, setQuery] = useState("");

  const applySearch = useCallback((event?: FormEvent) => {
    event?.preventDefault();
    setQuery(searchDraft.trim());
  }, [searchDraft]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cocs.filter((c) => {
      if (statusFilter !== "all" && c.currentStatus !== statusFilter) {
        return false;
      }
      if (!q) return true;
      const hay = [
        c.cocNumber,
        c.currentStatus,
        c.submittedDate,
        formatCocDisplayDate(c.submittedDate, locale),
        pickLocalized(c.cocType, locale),
        pickLocalized(c.requestedChange, locale),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [cocs, locale, query, statusFilter]);

  const statusFilterLabel = useCallback(
    (status: CocRecord["currentStatus"]) =>
      cocStatusLabel({ currentStatus: status } as CocRecord, locale),
    [locale],
  );

  const filters: { id: StatusFilter; label: string }[] = [
    { id: "all", label: t("filterAll") },
    { id: "Open", label: statusFilterLabel("Open") },
    { id: "Approved", label: statusFilterLabel("Approved") },
    { id: "Rejected", label: statusFilterLabel("Rejected") },
  ];

  const effectivePending =
    coc &&
    isCocPendingEffectiveLabel(cocEffectiveDisplay(coc, locale));

  return (
    <div className="executive-coc-workspace">
      <CocHistorySummaryTable
        cocs={cocs}
        locale={locale}
        onSelect={onSelect}
      />
      <DetailTableAccordion title={t("workspaceTitle")} defaultOpen>
          <div className="executive-coc-workspace__body">
            <div className="executive-coc-workspace__toolbar">
              <div
                className="executive-coc-segmented"
                role="tablist"
                aria-label={t("filterAria")}
              >
                {filters.map((f, i) => (
                  <button
                    key={f.id}
                    type="button"
                    role="tab"
                    aria-selected={statusFilter === f.id}
                    className={cn(
                      "executive-coc-segmented__btn",
                      statusFilter === f.id && "is-active",
                      i === 0 && "is-first",
                      i === filters.length - 1 && "is-last",
                    )}
                    onClick={() => setStatusFilter(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <form
                className="executive-coc-search-row"
                onSubmit={applySearch}
                role="search"
              >
                <label className="executive-coc-search executive-coc-search--block">
                  <Search
                    className="executive-coc-search__icon"
                    aria-hidden
                  />
                  <input
                    type="search"
                    className="executive-coc-search__input"
                    placeholder={t("searchPlaceholder")}
                    value={searchDraft}
                    onChange={(e) => setSearchDraft(e.target.value)}
                  />
                </label>
                <button
                  type="submit"
                  className="executive-coc-search__submit"
                >
                  {t("searchButton")}
                </button>
              </form>
            </div>

            <p className="executive-coc-workspace__hint executive-detail-hint text-xs">
              {t("selectHint", { count: filtered.length })}
            </p>

            <div className="executive-coc-split">
              <ExecutiveOverflowScroller
                key={`coc-list-${statusFilter}-${query}-${filtered.length}`}
                axes="y"
                flushContent
                className="executive-coc-master-list"
                viewportClassName="executive-coc-master-list__viewport"
                ariaLabel={t("listAria")}
                scrollStepPx={76}
                upLabel={tTabs("scrollContentUp")}
                downLabel={tTabs("scrollContentDown")}
                backLabel={tTabs("scrollTabsBack")}
                forwardLabel={tTabs("scrollTabsForward")}
              >
                <ul className="executive-coc-master-list__items">
                  {filtered.length === 0 ? (
                    <li className="executive-coc-master-list__empty">
                      <DetailEmptyState
                        message={t("selectHint", { count: 0 })}
                        icon="list"
                      />
                    </li>
                  ) : (
                    filtered.map((c, index) => {
                      const active = selectedCoc === c.cocNumber;
                      const isOpen = c.currentStatus === "Open";
                      return (
                        <li key={`${c.cocNumber}-${c.submittedDate}-${index}`}>
                          <button
                            type="button"
                            onClick={() => onSelect(c.cocNumber)}
                            className={cn(
                              "executive-coc-master-list__btn",
                              active && "is-active",
                              isOpen && "executive-coc-master-list__btn--open",
                            )}
                            aria-current={active ? "true" : undefined}
                          >
                            <span className="executive-coc-master-list__id">
                              {c.cocNumber}
                            </span>
                            <span
                              className={cn(
                                "executive-coc-status",
                                cocStatusClass(c.currentStatus),
                              )}
                            >
                              {cocStatusLabel(c, locale)}
                            </span>
                            <span className="executive-coc-master-list__meta">
                              {pickLocalized(c.cocType, locale)}
                            </span>
                            <span className="executive-coc-master-list__date tabular-nums">
                              {formatCocDisplayDate(c.submittedDate, locale)}
                            </span>
                          </button>
                        </li>
                      );
                    })
                  )}
                </ul>
              </ExecutiveOverflowScroller>

              <div className="executive-coc-detail">
                {!coc ? (
                  <DetailEmptyState
                    message={
                      filtered.length === 0
                        ? t("selectHint", { count: 0 })
                        : tEmpty("selectFromList")
                    }
                    icon="default"
                  />
                ) : !canDetail ? (
                  <p className="executive-detail-hint text-sm">
                    {restrictedLabel}
                  </p>
                ) : (
                  <>
                    <header className="executive-coc-detail__header">
                      <div className="executive-coc-detail__title-row">
                        <Image
                          src={APPLICATION_MEMBERSHIP_ILLUSTRATION_SRC}
                          alt=""
                          width={24}
                          height={24}
                          className="executive-coc-detail__doc-icon"
                          aria-hidden
                        />
                        <h3 className="executive-coc-detail__title">
                          {coc.cocNumber}
                        </h3>
                      </div>
                      <span
                        className={cn(
                          "executive-coc-status executive-coc-detail__status",
                          cocStatusClass(coc.currentStatus),
                        )}
                      >
                        {cocStatusLabel(coc, locale)}
                      </span>
                    </header>

                    <div className="executive-coc-detail__canvas">
                      <div
                        className="executive-coc-detail__fact-strip"
                        aria-label={
                          locale === "ar" ? "بيانات الطلب" : "Request facts"
                        }
                      >
                        <CocDetailFact
                          label={fieldLabel("Type", "النوع", locale)}
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <Tag
                              className="size-3.5 shrink-0 text-[var(--text-secondary)]"
                              strokeWidth={2}
                              aria-hidden
                            />
                            {pickLocalized(coc.cocType, locale)}
                          </span>
                        </CocDetailFact>
                        <CocDetailFact
                          label={fieldLabel("Submitted", "التقديم", locale)}
                        >
                          <span className="inline-flex items-center gap-1.5 tabular-nums">
                            <CalendarDays
                              className="size-3.5 shrink-0 text-[var(--text-secondary)]"
                              strokeWidth={2}
                              aria-hidden
                            />
                            <CocDateValue
                              value={coc.submittedDate}
                              locale={locale}
                            />
                          </span>
                        </CocDetailFact>
                        <CocDetailFact
                          label={fieldLabel("Effective", "السريان", locale)}
                        >
                          <span className="inline-flex items-center gap-1.5">
                            {effectivePending ? (
                              <CalendarClock
                                className="size-3.5 shrink-0 text-[var(--text-secondary)]"
                                strokeWidth={2}
                                aria-hidden
                              />
                            ) : (
                              <CalendarDays
                                className="size-3.5 shrink-0 text-[var(--text-secondary)]"
                                strokeWidth={2}
                                aria-hidden
                              />
                            )}
                            <CocEffectiveValue coc={coc} locale={locale} />
                          </span>
                        </CocDetailFact>
                      </div>

                      <CocDetailSection
                        label={fieldLabel(
                          "Requested change",
                          "التغيير",
                          locale,
                        )}
                      >
                        <CocRequestedChangeText
                          locale={locale}
                          text={pickLocalized(coc.requestedChange, locale)}
                        />
                      </CocDetailSection>

                      {coc.affectedMemberEids?.length ? (
                        <CocDetailSection
                          label={fieldLabel(
                            "Affected members (EID)",
                            "الأفراد المتأثرون (هوية)",
                            locale,
                          )}
                        >
                          <span className="flex flex-col gap-2">
                            {coc.affectedMemberEids.map((eid, idx) => {
                              const member = coc.affectedMembers[idx] ??
                                coc.affectedMembers[0];
                              const name = member
                                ? pickLocalized(member, locale)
                                : undefined;
                              return (
                                <CocMemberEidLink
                                  key={eid}
                                  eid={eid}
                                  name={name}
                                  locale={locale}
                                  copyLabel={t("copyEid")}
                                  copiedLabel={t("copyEidDone")}
                                  openAria={t("openMemberAria")}
                                />
                              );
                            })}
                          </span>
                        </CocDetailSection>
                      ) : null}
                    </div>

                    {impact ? (
                      <section
                        className="executive-coc-detail__impact-card"
                        aria-labelledby="coc-impact-heading"
                      >
                        <h4
                          id="coc-impact-heading"
                          className="executive-coc-detail__impact-title"
                        >
                          {fieldLabel(
                            "Impact breakdown",
                            "أثر التغيير",
                            locale,
                          )}
                        </h4>
                        <div className="executive-coc-detail__impact-metrics">
                          <CocImpactMetric
                            label={fieldLabel(
                              "Income (before/after)",
                              "الدخل (قبل/بعد)",
                              locale,
                            )}
                          >
                            <CocImpactComparison
                              before={impact.totalIncomeBefore}
                              after={impact.totalIncomeAfter}
                              locale={locale}
                              metric="income"
                            />
                          </CocImpactMetric>
                          <CocImpactMetric
                            label={fieldLabel(
                              "Benefit (before/after)",
                              "المخصص (قبل/بعد)",
                              locale,
                            )}
                          >
                            <CocImpactComparison
                              before={impact.benefitBefore}
                              after={impact.benefitAfter}
                              locale={locale}
                              metric="benefit"
                            />
                          </CocImpactMetric>
                          <CocImpactMetric
                            label={fieldLabel(
                              "Support line",
                              "خط الدعم",
                              locale,
                            )}
                          >
                            <CocImpactComparison
                              before={impact.supportLineBefore}
                              after={impact.supportLineAfter}
                              locale={locale}
                              metric="support"
                            />
                          </CocImpactMetric>
                        </div>
                      </section>
                    ) : null}
                  </>
                )}
              </div>
            </div>
          </div>
      </DetailTableAccordion>
    </div>
  );
}