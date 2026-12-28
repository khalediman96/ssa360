"use client";

import {
  useCallback,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import type { HomeVisitRecord } from "@/types/360.types";
import type { HomeVisitRollupContext } from "@/lib/360/detail-selectors";
import { HomeVisitSelectList } from "@/components/dashboard-360/detail/HomeVisitSelectList";
import { HomeVisitDetailPanel } from "@/components/dashboard-360/detail/HomeVisitDetailPanel";
import { formatCocDisplayDate } from "@/lib/coc/coc-display";
import { displayVisitId } from "@/lib/360/home-visit-display";
import { pickLocalized } from "@/lib/utils/localized";

export function HomeVisitWorkspace({
  visits,
  selectedId,
  onSelect,
  context,
  locale,
  canViewEvidence,
}: {
  visits: HomeVisitRecord[];
  selectedId?: string;
  onSelect: (id: string) => void;
  context: HomeVisitRollupContext;
  locale: string;
  canViewEvidence: boolean;
}) {
  const t = useTranslations("detail.homeVisits");
  const [searchDraft, setSearchDraft] = useState("");
  const [query, setQuery] = useState("");

  const applySearch = useCallback(
    (event?: FormEvent) => {
      event?.preventDefault();
      setQuery(searchDraft.trim());
    },
    [searchDraft],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return visits;
    return visits.filter((visit) => {
      const hay = [
        visit.id,
        visit.visitId,
        displayVisitId(visit),
        visit.caseId,
        visit.status,
        visit.visitDate,
        formatCocDisplayDate(visit.visitDate, locale),
        pickLocalized(visit.visitType, locale),
        pickLocalized(visit.visitors, locale),
        pickLocalized(visit.address, locale),
        pickLocalized(visit.emirate, locale),
        pickLocalized(visit.region, locale),
        pickLocalized(visit.summary, locale),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [locale, query, visits]);

  const selected = visits.find((v) => v.id === selectedId);

  return (
    <div className="executive-visit-workspace space-y-4">
      <form
        className="executive-coc-search-row executive-visit-workspace__search"
        onSubmit={applySearch}
        role="search"
      >
        <label className="executive-coc-search executive-coc-search--block">
          <Search className="executive-coc-search__icon" aria-hidden />
          <input
            type="search"
            className="executive-coc-search__input"
            placeholder={t("searchPlaceholder")}
            value={searchDraft}
            onChange={(e) => setSearchDraft(e.target.value)}
          />
        </label>
        <button type="submit" className="executive-coc-search__submit">
          {t("searchButton")}
        </button>
      </form>

      <p className="executive-visit-workspace__hint executive-detail-hint text-xs">
        {t("selectHint", { count: filtered.length })}
      </p>

      <div className="executive-payment-panel">
        <HomeVisitSelectList
          visits={filtered}
          selectedId={selectedId}
          onSelect={onSelect}
          locale={locale}
        />
      </div>
      <HomeVisitDetailPanel
        visit={selected}
        context={context}
        locale={locale}
        canViewEvidence={canViewEvidence}
      />
    </div>
  );
}