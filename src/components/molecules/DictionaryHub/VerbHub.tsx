"use client";

import * as React from "react";
import Link from "next/link";
import { clsx } from "@/lib/utils/clsx";
import type { DictionaryEntry } from "@/components/molecules/Dictionary/types";
import type { DictLocale } from "@/components/molecules/Dictionary/types";

/**
 * VerbHub, the client surface of a /verbs/<level> hub page.
 *
 * Receives the already-fetched list of verbs from the server page
 * and renders:
 *   - a filter rail (All / Regular / Irregular / Separable / Modal
 *     / +haben / +sein), client-side only
 *   - a responsive grid of VerbHubCards, each a real link to the
 *     verb's own page
 *
 * The hero (breadcrumb + h1 + lead paragraph) and the pedagogical
 * note sit outside this component in the page file, because they
 * are server-rendered static and don't need any client JS.
 */

type FilterKey =
  | "all"
  | "regular"
  | "irregular"
  | "separable"
  | "modal"
  | "aux-haben"
  | "aux-sein";

interface FilterSpec {
  key: FilterKey;
  label: { tr: string; en: string };
}

const FILTERS: FilterSpec[] = [
  { key: "all", label: { tr: "Tümü", en: "All" } },
  { key: "regular", label: { tr: "Kurallı", en: "Regular" } },
  { key: "irregular", label: { tr: "Kuralsız", en: "Irregular" } },
  { key: "separable", label: { tr: "Ayrılabilir", en: "Separable" } },
  { key: "modal", label: { tr: "Modal", en: "Modal" } },
  { key: "aux-haben", label: { tr: "+ haben", en: "+ haben" } },
  { key: "aux-sein", label: { tr: "+ sein", en: "+ sein" } },
];

function entryMatches(entry: DictionaryEntry, filter: FilterKey): boolean {
  if (filter === "all") return true;
  const tagKeys = new Set(entry.tags.map((t) => t.key));
  if (filter === "aux-sein") {
    return entry.verb?.auxiliary === "sein" || tagKeys.has("aux-sein");
  }
  if (filter === "aux-haben") {
    // Modal and most transitive A1/A2 verbs default to haben; the
    // DB only stores sein explicitly, so haben is the complement.
    return (
      !!entry.verb && entry.verb.auxiliary !== "sein" && !tagKeys.has("aux-sein")
    );
  }
  return tagKeys.has(filter);
}

export interface VerbHubProps {
  entries: DictionaryEntry[];
  locale: DictLocale;
  hrefPrefix: string;
}

export function VerbHub({ entries, locale, hrefPrefix }: VerbHubProps) {
  const [active, setActive] = React.useState<FilterKey>("all");
  const visible = React.useMemo(
    () => entries.filter((e) => entryMatches(e, active)),
    [entries, active],
  );

  return (
    <div className="flex flex-col gap-4">
      <div
        role="tablist"
        aria-label={locale === "tr" ? "Fiil türüne göre filtrele" : "Filter by verb type"}
        className="flex items-center gap-1 overflow-x-auto"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {FILTERS.map((f) => {
          const selected = f.key === active;
          return (
            <button
              key={f.key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActive(f.key)}
              className="shrink-0 inline-flex items-center justify-center px-3 py-1 rounded-full font-sans font-semibold text-[12px] transition-colors"
              style={{
                color: selected
                  ? "var(--surface-card)"
                  : "var(--fg-muted)",
                background: selected ? "var(--fg)" : "transparent",
                border: selected
                  ? "1px solid var(--fg)"
                  : "1px solid var(--border)",
                letterSpacing: "0.3px",
              }}
            >
              {locale === "tr" ? f.label.tr : f.label.en}
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <div className="font-sans text-[14px] text-fg-muted text-center py-6">
          {locale === "tr"
            ? "Bu filtreye uyan fiil yok."
            : "No verbs match this filter."}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {visible.map((entry) => (
            <VerbHubCard
              key={entry.slug}
              entry={entry}
              locale={locale}
              hrefPrefix={hrefPrefix}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- *
 *  Per-verb card                                                   *
 * ---------------------------------------------------------------- */

const HILFSVERB_COLOR = {
  haben: "#14B8A6",
  sein: "#E8A838",
} as const;

function VerbHubCard({
  entry,
  locale,
  hrefPrefix,
}: {
  entry: DictionaryEntry;
  locale: DictLocale;
  hrefPrefix: string;
}) {
  const v = entry.verb;
  const translation =
    locale === "tr"
      ? entry.translations.turkish ?? entry.translations.english
      : entry.translations.english ?? entry.translations.turkish;

  // Tags on the hub card are the subset useful at scan-time:
  // regularity, separability, modal-ness. Hide gender tags (nouns
  // only anyway) and the +sein pill, because the Perfekt row
  // below already colours the auxiliary.
  const shownTags = entry.tags.filter((t) =>
    ["regular", "irregular", "separable", "inseparable", "modal", "reflexive"].includes(
      t.key,
    ),
  );

  const auxiliary = v?.auxiliary;
  const perfektForm =
    v?.perfektForm ??
    (auxiliary && v?.partizip2
      ? `${auxiliary === "sein" ? "ist" : "hat"} ${v.partizip2}`
      : undefined);
  const auxColor = auxiliary ? HILFSVERB_COLOR[auxiliary] : undefined;

  return (
    <Link
      href={`${hrefPrefix}/${entry.slug}`}
      className={clsx(
        "flex flex-col gap-1.5 rounded-xl p-3.5 no-underline transition-all",
        "border border-[color:var(--border)] bg-[color:var(--surface-card)]",
        "hover:bg-[color:var(--surface-sunk)] hover:border-[color:var(--fg-muted)] hover:-translate-y-[1px]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--surface-card)]",
      )}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-sans font-bold text-[18px] text-fg leading-tight">
          {entry.german}
        </span>
        <span
          className="font-sans text-[11px] uppercase text-fg-faint"
          style={{ letterSpacing: "0.4px" }}
        >
          {entry.level}
        </span>
      </div>

      {translation ? (
        <span className="font-sans text-[13px] text-fg-muted leading-snug">
          {translation}
        </span>
      ) : null}

      {shownTags.length > 0 ? (
        <div className="flex flex-wrap gap-1 mt-0.5">
          {shownTags.map((t) => (
            <span
              key={t.key}
              className="font-sans font-semibold text-[11px] px-2 py-0.5 rounded-full"
              style={{
                color: "var(--fg-muted)",
                background: "var(--surface-sunk)",
                border: "1px solid var(--border)",
                letterSpacing: "0.3px",
              }}
            >
              {locale === "tr" ? t.label.tr : t.label.en}
            </span>
          ))}
        </div>
      ) : null}

      {perfektForm ? (
        <div
          className="flex items-baseline gap-2 mt-1 pt-1.5 border-t"
          style={{ borderColor: "var(--border)" }}
        >
          <span
            className="font-sans font-semibold text-[11px] uppercase text-fg-faint"
            style={{ letterSpacing: "0.4px" }}
          >
            Perfekt
          </span>
          <span
            className="font-sans font-semibold text-[14px]"
            style={{ color: auxColor ?? "var(--fg)" }}
          >
            {perfektForm}
          </span>
        </div>
      ) : null}
    </Link>
  );
}
