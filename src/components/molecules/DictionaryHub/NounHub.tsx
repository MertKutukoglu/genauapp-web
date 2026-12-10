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
 * NounHub, the client surface of a /nouns/<level> hub page.
 *
 * Shares VerbHub's shape: horizontal filter rail + responsive card
 * grid. Filters here are article-driven (der / die / das) plus
 * n-Deklination, which is the piece of grammar most A1-A2 noun
 * pages carry extra weight on. Each card leans on the article
 * color tokens (--article-der / die / das) the same way the hero
 * WordCard does, so a reader finds the colour-to-gender mapping
 * they already learned on an individual noun page.
 */

type FilterKey = "all" | "der" | "die" | "das" | "n-decl";

interface FilterSpec {
  key: FilterKey;
  label: { tr: string; en: string };
  /** Chip tint. Article chips follow the article-* tokens; null
   *  for the neutral "All" chip. */
  color: string | null;
}

const ART_DER = "var(--article-der)";
const ART_DIE = "var(--article-die)";
const ART_DAS = "var(--article-das)";
const TAG_WARN = "#E8A838"; // n-Deklination echoes the WordCard warn tone

const FILTERS: FilterSpec[] = [
  { key: "all", label: { tr: "Tümü", en: "All" }, color: null },
  { key: "der", label: { tr: "der", en: "der" }, color: ART_DER },
  { key: "die", label: { tr: "die", en: "die" }, color: ART_DIE },
  { key: "das", label: { tr: "das", en: "das" }, color: ART_DAS },
  {
    key: "n-decl",
    label: { tr: "n-Deklination", en: "n-Deklination" },
    color: TAG_WARN,
  },
];

function entryMatches(entry: DictionaryEntry, filter: FilterKey): boolean {
  if (filter === "all") return true;
  if (filter === "n-decl") return !!entry.noun?.nDeclension;
  return entry.noun?.article === filter;
}

export interface NounHubProps {
  entries: DictionaryEntry[];
  locale: DictLocale;
  hrefPrefix: string;
  /** Hub slug for analytics, e.g. "nouns-a1". */
  hubSlug: string;
}

export function NounHub({ entries, locale, hrefPrefix, hubSlug }: NounHubProps) {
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
          locale === "tr" ? "Artikele göre filtrele" : "Filter by article"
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
            ? "Bu filtreye uyan isim yok."
            : "No nouns match this filter."}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {visible.map((entry, i) => (
            <NounHubCard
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

/* ---------------------------------------------------------------- *
 *  Per-noun card                                                   *
 * ---------------------------------------------------------------- */

const ARTICLE_COLOR = {
  der: ART_DER,
  die: ART_DIE,
  das: ART_DAS,
} as const;

function NounHubCard({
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
  const n = entry.noun;
  const articleColor = n ? ARTICLE_COLOR[n.article] : "var(--fg)";
  const translation =
    locale === "tr"
      ? entry.translations.turkish ?? entry.translations.english
      : entry.translations.english ?? entry.translations.turkish;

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
        <div className="flex items-baseline gap-1.5 min-w-0">
          {n ? (
            <span
              className="font-sans font-bold text-[18px] leading-tight"
              style={{ color: articleColor }}
            >
              {n.article}
            </span>
          ) : null}
          <span
            className="font-sans font-bold text-[18px] leading-tight truncate"
            style={{ color: n ? articleColor : "var(--fg)" }}
          >
            {entry.german}
          </span>
        </div>
        <span
          className="font-sans text-[11px] uppercase text-fg-faint shrink-0"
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

      {n?.nDeclension ? (
        <div className="mt-0.5">
          <span
            className="font-sans font-semibold text-[11px] px-2 py-0.5 rounded-full"
            style={{
              color: TAG_WARN,
              background: `color-mix(in srgb, ${TAG_WARN} 10%, transparent)`,
              border: `1px solid color-mix(in srgb, ${TAG_WARN} 30%, transparent)`,
              letterSpacing: "0.3px",
            }}
          >
            n-Deklination
          </span>
        </div>
      ) : null}

      {n ? (
        <div
          className="flex items-baseline gap-2 mt-1 pt-1.5 border-t"
          style={{ borderColor: "var(--border)" }}
        >
          <span
            className="font-sans font-semibold text-[11px] uppercase text-fg-faint"
            style={{ letterSpacing: "0.4px" }}
          >
            {locale === "tr" ? "Çoğul" : "Plural"}
          </span>
          <span
            className="font-sans font-semibold text-[14px]"
            style={{ color: n.plural ? "var(--fg)" : "var(--fg-faint)" }}
          >
            {n.plural
              ? `die ${n.plural}`
              : locale === "tr"
                ? "yok"
                : "none"}
          </span>
        </div>
      ) : null}
    </Link>
  );
}
