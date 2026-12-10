"use client";

import * as React from "react";
import Link from "next/link";
import { clsx } from "@/lib/utils/clsx";
import { trackDict } from "@/lib/analytics/dict";
import type {
  DictionaryEntry,
  DictLocale,
} from "@/components/molecules/Dictionary/types";

/**
 * AdjectiveHub, the client surface of a /adjectives/<level> hub
 * page. Mirrors VerbHub + NounHub shape: horizontal filter rail +
 * responsive card grid. Adjective filters focus on the questions
 * a learner actually asks about an adjective at A1-A2: does it
 * have a Komparativ / Superlativ at all? is the comparison regular
 * (groß / größer / am größten) or irregular (gut / besser / am
 * besten)? The DB flags irregular comparison with a tag; regulars
 * are the complement of that flag.
 */

type FilterKey = "all" | "regular" | "irregular" | "no-comparison";

interface FilterSpec {
  key: FilterKey;
  label: { tr: string; en: string };
  color: string | null;
}

const TAG_OK = "#22C55E";
const TAG_DANGER = "var(--accent)";

const FILTERS: FilterSpec[] = [
  { key: "all", label: { tr: "Tümü", en: "All" }, color: null },
  {
    key: "regular",
    label: { tr: "Kurallı karşılaştırma", en: "Regular comparison" },
    color: TAG_OK,
  },
  {
    key: "irregular",
    label: { tr: "Kuralsız karşılaştırma", en: "Irregular comparison" },
    color: TAG_DANGER,
  },
  {
    key: "no-comparison",
    label: { tr: "Karşılaştırmasız", en: "No comparison" },
    color: null,
  },
];

function isIrregularComparison(entry: DictionaryEntry): boolean {
  return entry.tags.some(
    (t) => t.key === "irregular" || t.key === "irregular-comparison",
  );
}

function entryMatches(entry: DictionaryEntry, filter: FilterKey): boolean {
  const a = entry.adjective;
  if (filter === "all") return true;
  if (filter === "no-comparison") return !a?.komparativ && !a?.superlativ;
  if (filter === "irregular") return isIrregularComparison(entry);
  if (filter === "regular") {
    return !!(a?.komparativ || a?.superlativ) && !isIrregularComparison(entry);
  }
  return true;
}

export interface AdjectiveHubProps {
  entries: DictionaryEntry[];
  locale: DictLocale;
  hrefPrefix: string;
  /** Hub slug for analytics, e.g. "adjectives-a1". */
  hubSlug: string;
}

export function AdjectiveHub({
  entries,
  locale,
  hrefPrefix,
  hubSlug,
}: AdjectiveHubProps) {
  const [active, setActive] = React.useState<FilterKey>("all");
  const visible = React.useMemo(
    () => entries.filter((e) => entryMatches(e, active)),
    [entries, active],
  );

  return (
    <div className="flex flex-col gap-4">
      <div
        role="tablist"
        aria-label={
          locale === "tr"
            ? "Karşılaştırma türüne göre filtrele"
            : "Filter by comparison kind"
        }
        className="flex items-center gap-1 overflow-x-auto"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {FILTERS.map((f) => {
          const selected = f.key === active;
          const color = f.color;
          const style: React.CSSProperties = color
            ? selected
              ? {
                  color: "var(--surface-card)",
                  background: color,
                  border: `1px solid ${color}`,
                  letterSpacing: "0.3px",
                }
              : {
                  color,
                  background: `color-mix(in srgb, ${color} 10%, transparent)`,
                  border: `1px solid color-mix(in srgb, ${color} 30%, transparent)`,
                  letterSpacing: "0.3px",
                }
            : selected
              ? {
                  color: "var(--surface-card)",
                  background: "var(--fg)",
                  border: "1px solid var(--fg)",
                  letterSpacing: "0.3px",
                }
              : {
                  color: "var(--fg-muted)",
                  background: "transparent",
                  border: "1px solid var(--border)",
                  letterSpacing: "0.3px",
                };
          return (
            <button
              key={f.key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => {
                setActive(f.key);
                if (f.key !== active) {
                  const nextVisible = entries.filter((e) =>
                    entryMatches(e, f.key),
                  ).length;
                  trackDict("dict_hub_filter_changed", {
                    hub_slug: hubSlug,
                    filter_key: f.key,
                    visible_count: nextVisible,
                    locale,
                  });
                }
              }}
              className="shrink-0 inline-flex items-center justify-center px-3 py-1 rounded-full font-sans font-semibold text-[12px] transition-colors"
              style={style}
            >
              {locale === "tr" ? f.label.tr : f.label.en}
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <div className="font-sans text-[14px] text-fg-muted text-center py-6">
          {locale === "tr"
            ? "Bu filtreye uyan sıfat yok."
            : "No adjectives match this filter."}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {visible.map((entry, i) => (
            <AdjectiveHubCard
              key={entry.slug}
              entry={entry}
              locale={locale}
              hrefPrefix={hrefPrefix}
              onClick={() =>
                trackDict("dict_hub_word_clicked", {
                  hub_slug: hubSlug,
                  slug: entry.slug,
                  position: i,
                  filter_active: active !== "all",
                  filter_key: active,
                  locale,
                })
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

function AdjectiveHubCard({
  entry,
  locale,
  hrefPrefix,
  onClick,
}: {
  entry: DictionaryEntry;
  locale: DictLocale;
  hrefPrefix: string;
  onClick?: () => void;
}) {
  const a = entry.adjective;
  const translation =
    locale === "tr"
      ? entry.translations.turkish ?? entry.translations.english
      : entry.translations.english ?? entry.translations.turkish;
  const irregular = isIrregularComparison(entry);

  return (
    <Link
      href={`${hrefPrefix}/${entry.slug}`}
      onClick={onClick}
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

      {irregular ? (
        <div className="mt-0.5">
          <span
            className="font-sans font-semibold text-[11px] px-2 py-0.5 rounded-full"
            style={{
              color: TAG_DANGER,
              background: `color-mix(in srgb, ${TAG_DANGER} 10%, transparent)`,
              border: `1px solid color-mix(in srgb, ${TAG_DANGER} 30%, transparent)`,
              letterSpacing: "0.3px",
            }}
          >
            {locale === "tr" ? "Kuralsız" : "Irregular"}
          </span>
        </div>
      ) : null}

      {a?.komparativ || a?.superlativ ? (
        <div
          className="flex items-baseline gap-2 flex-wrap mt-1 pt-1.5 border-t"
          style={{ borderColor: "var(--border)" }}
        >
          <span
            className="font-sans font-semibold text-[11px] uppercase text-fg-faint shrink-0"
            style={{ letterSpacing: "0.4px" }}
          >
            {locale === "tr" ? "Karşılaştırma" : "Comparison"}
          </span>
          <span className="font-sans font-semibold text-[14px] text-fg">
            {a?.komparativ ?? "—"}
            <span className="text-fg-faint mx-1">/</span>
            {a?.superlativ ?? "—"}
          </span>
        </div>
      ) : null}
    </Link>
  );
}
