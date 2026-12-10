"use client";

import * as React from "react";
import Link from "next/link";
import { clsx } from "@/lib/utils/clsx";
import { trackDict } from "@/lib/analytics/dict";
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
  /** Chip tint. `null` for the neutral "All" chip. Everything else
   *  reuses the same semantic colours the WordCard grammar pills
   *  use (CASE_TAG_MAP in data.ts + HILFSVERB_COLOR), so a reader
   *  who already learned "amber = separable, accent/red =
   *  irregular" on a verb page finds the same palette on the hub. */
  color: string | null;
}

// Semantic palette, mirrored from the WordCard TAG_COLOR map so
// the filter rail reads as the same vocabulary a reader already
// built on the individual verb pages.
const TAG_OK = "#22C55E"; // Regular (green)
const TAG_DANGER = "var(--accent)"; // Irregular (red/accent)
const TAG_WARN = "#E8A838"; // Separable (amber)
const TAG_INFO = "#7C3AED"; // Modal (purple)
const AUX_HABEN = "#14B8A6"; // Hilfsverb haben (teal)
const AUX_SEIN = "#E8A838"; // Hilfsverb sein (amber)

const FILTERS: FilterSpec[] = [
  { key: "all", label: { tr: "Tümü", en: "All" }, color: null },
  { key: "regular", label: { tr: "Kurallı", en: "Regular" }, color: TAG_OK },
  { key: "irregular", label: { tr: "Kuralsız", en: "Irregular" }, color: TAG_DANGER },
  { key: "separable", label: { tr: "Ayrılabilir", en: "Separable" }, color: TAG_WARN },
  { key: "modal", label: { tr: "Modal", en: "Modal" }, color: TAG_INFO },
  { key: "aux-haben", label: { tr: "+ haben", en: "+ haben" }, color: AUX_HABEN },
  { key: "aux-sein", label: { tr: "+ sein", en: "+ sein" }, color: AUX_SEIN },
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
  /** Hub slug for analytics, e.g. "verbs-a1". */
  hubSlug: string;
}

export function VerbHub({ entries, locale, hrefPrefix, hubSlug }: VerbHubProps) {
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
          const color = f.color;
          // Neutral "All" chip keeps the invert-on-select pattern
          // (dark fg background when active). Semantic chips tint
          // with their own colour: a soft 10% fill + 30% border +
          // coloured text when inactive, a strong coloured fill +
          // card-colour text when active. Same vocabulary the
          // WordCard grammar pills use.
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
            ? "Bu filtreye uyan fiil yok."
            : "No verbs match this filter."}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {visible.map((entry, i) => (
            <VerbHubCard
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
 *  Per-verb card                                                   *
 * ---------------------------------------------------------------- */

const HILFSVERB_COLOR = {
  haben: "#14B8A6",
  sein: "#E8A838",
} as const;

// Mirrors WordCard's TAG_COLOR so a reader who learned the
// palette on a verb page sees the same colours on the hub cards.
const TAG_TONE_COLOR: Record<string, string> = {
  ok: TAG_OK,
  warn: TAG_WARN,
  danger: TAG_DANGER,
  info: TAG_INFO,
  neutral: "var(--fg-muted)",
};

function VerbHubCard({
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

      {shownTags.length > 0 ? (
        <div className="flex flex-wrap gap-1 mt-0.5">
          {shownTags.map((t) => {
            const color = TAG_TONE_COLOR[t.tone] ?? TAG_TONE_COLOR.neutral;
            return (
              <span
                key={t.key}
                className="font-sans font-semibold text-[11px] px-2 py-0.5 rounded-full"
                style={{
                  color,
                  background: `color-mix(in srgb, ${color} 10%, transparent)`,
                  border: `1px solid color-mix(in srgb, ${color} 30%, transparent)`,
                  letterSpacing: "0.3px",
                }}
              >
                {locale === "tr" ? t.label.tr : t.label.en}
              </span>
            );
          })}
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
