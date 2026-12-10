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
 * ExamHub, the client surface of a /exams/<slug> landing page.
 *
 * Unlike VerbHub / NounHub / AdjectiveHub which each scope to one
 * type, an exam wordlist is intentionally mixed: a DTZ or telc
 * learner wants every verb, noun and adjective of their CEFR
 * level in one place. Filter rail switches between type facets
 * (All / Verbs / Nouns / Adjectives / Other) and the card itself
 * adapts per type so Perfekt rows show on verbs, Article + Plural
 * on nouns, Komparativ + Superlativ on adjectives, and a bare
 * translation line on everything else.
 *
 * No duplicate content with the CEFR hubs: the data overlaps but
 * the page framing (exam format, prep notes, link out) and this
 * mixed-type card grid are specific to exam prep.
 */

type FilterKey = "all" | "verb" | "noun" | "adjective" | "other";

interface FilterSpec {
  key: FilterKey;
  label: { tr: string; en: string };
}

const FILTERS: FilterSpec[] = [
  { key: "all", label: { tr: "Tümü", en: "All" } },
  { key: "verb", label: { tr: "Fiiller", en: "Verbs" } },
  { key: "noun", label: { tr: "İsimler", en: "Nouns" } },
  { key: "adjective", label: { tr: "Sıfatlar", en: "Adjectives" } },
  { key: "other", label: { tr: "Diğer", en: "Other" } },
];

function entryMatches(entry: DictionaryEntry, filter: FilterKey): boolean {
  if (filter === "all") return true;
  if (filter === "other") {
    return entry.type !== "verb" && entry.type !== "noun" && entry.type !== "adjective";
  }
  return entry.type === filter;
}

export interface ExamHubProps {
  entries: DictionaryEntry[];
  locale: DictLocale;
  hrefPrefix: string;
  /** Hub slug for analytics, e.g. "dtz", "telc-b1". */
  hubSlug: string;
}

export function ExamHub({ entries, locale, hrefPrefix, hubSlug }: ExamHubProps) {
  const [active, setActive] = React.useState<FilterKey>("all");

  // Pre-count per type so each filter chip can show its own tally
  // (helps a learner budget study effort).
  const counts = React.useMemo(() => {
    const c: Record<FilterKey, number> = {
      all: entries.length,
      verb: 0,
      noun: 0,
      adjective: 0,
      other: 0,
    };
    for (const e of entries) {
      if (e.type === "verb") c.verb++;
      else if (e.type === "noun") c.noun++;
      else if (e.type === "adjective") c.adjective++;
      else c.other++;
    }
    return c;
  }, [entries]);

  const visible = React.useMemo(
    () => entries.filter((e) => entryMatches(e, active)),
    [entries, active],
  );

  return (
    <div className="flex flex-col gap-4">
      <div
        role="tablist"
        aria-label={
          locale === "tr" ? "Kelime türüne göre filtrele" : "Filter by word type"
        }
        className="flex items-center gap-1 overflow-x-auto"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {FILTERS.map((f) => {
          const selected = f.key === active;
          const style: React.CSSProperties = selected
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
                  trackDict("dict_hub_filter_changed", {
                    hub_slug: hubSlug,
                    filter_key: f.key,
                    visible_count: counts[f.key],
                    locale,
                  });
                }
              }}
              className="shrink-0 inline-flex items-center gap-1.5 justify-center px-3 py-1 rounded-full font-sans font-semibold text-[12px] transition-colors"
              style={style}
            >
              <span>{locale === "tr" ? f.label.tr : f.label.en}</span>
              <span
                className="inline-block text-[11px] opacity-70"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {counts[f.key]}
              </span>
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <div className="font-sans text-[14px] text-fg-muted text-center py-6">
          {locale === "tr"
            ? "Bu filtreye uyan kelime yok."
            : "No words match this filter."}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {visible.map((entry, i) => (
            <ExamHubCard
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
                  word_type: entry.type,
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
 *  Mixed-type per-word card                                        *
 * ---------------------------------------------------------------- */

const ARTICLE_COLOR = {
  der: "var(--article-der)",
  die: "var(--article-die)",
  das: "var(--article-das)",
} as const;

const HILFSVERB_COLOR = {
  haben: "#14B8A6",
  sein: "#E8A838",
} as const;

const TYPE_LABEL: Record<string, { tr: string; en: string }> = {
  verb: { tr: "fiil", en: "verb" },
  noun: { tr: "isim", en: "noun" },
  adjective: { tr: "sıfat", en: "adjective" },
  adverb: { tr: "zarf", en: "adverb" },
  other: { tr: "kelime", en: "word" },
};

function ExamHubCard({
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
      <HeadRow entry={entry} locale={locale} />
      {translation ? (
        <span className="font-sans text-[13px] text-fg-muted leading-snug">
          {translation}
        </span>
      ) : null}
      <TypeRow entry={entry} locale={locale} />
    </Link>
  );
}

function HeadRow({
  entry,
  locale,
}: {
  entry: DictionaryEntry;
  locale: DictLocale;
}) {
  const isNoun = entry.type === "noun" && !!entry.noun;
  const articleColor =
    isNoun && entry.noun ? ARTICLE_COLOR[entry.noun.article] : undefined;
  const typeLabel =
    locale === "tr"
      ? TYPE_LABEL[entry.type]?.tr ?? TYPE_LABEL.other.tr
      : TYPE_LABEL[entry.type]?.en ?? TYPE_LABEL.other.en;
  return (
    <div className="flex items-baseline justify-between gap-2">
      <div className="flex items-baseline gap-1.5 min-w-0">
        {isNoun && entry.noun ? (
          <span
            className="font-sans font-bold text-[18px] leading-tight"
            style={{ color: articleColor }}
          >
            {entry.noun.article}
          </span>
        ) : null}
        <span
          className="font-sans font-bold text-[18px] leading-tight truncate"
          style={{ color: isNoun ? articleColor : "var(--fg)" }}
        >
          {entry.german}
        </span>
      </div>
      <span
        className="shrink-0 font-sans text-[11px] uppercase text-fg-faint"
        style={{ letterSpacing: "0.4px" }}
      >
        {typeLabel} · {entry.level}
      </span>
    </div>
  );
}

function TypeRow({
  entry,
  locale,
}: {
  entry: DictionaryEntry;
  locale: DictLocale;
}) {
  // Per-type grammatical summary row at the bottom of the card.
  // Verb: Perfekt. Noun: Plural. Adjective: Comparison. Others
  // just get the headword + translation (no extra row).
  if (entry.type === "verb" && entry.verb) {
    const v = entry.verb;
    const perfektForm =
      v.perfektForm ??
      (v.auxiliary && v.partizip2
        ? `${v.auxiliary === "sein" ? "ist" : "hat"} ${v.partizip2}`
        : undefined);
    if (!perfektForm) return null;
    const auxColor = v.auxiliary ? HILFSVERB_COLOR[v.auxiliary] : undefined;
    return (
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
    );
  }
  if (entry.type === "noun" && entry.noun) {
    return (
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
          style={{ color: entry.noun.plural ? "var(--fg)" : "var(--fg-faint)" }}
        >
          {entry.noun.plural
            ? `die ${entry.noun.plural}`
            : locale === "tr"
              ? "yok"
              : "none"}
        </span>
      </div>
    );
  }
  if (entry.type === "adjective" && entry.adjective) {
    const a = entry.adjective;
    if (!a.komparativ && !a.superlativ) return null;
    return (
      <div
        className="flex items-baseline gap-2 flex-wrap mt-1 pt-1.5 border-t"
        style={{ borderColor: "var(--border)" }}
      >
        <span
          className="shrink-0 font-sans font-semibold text-[11px] uppercase text-fg-faint"
          style={{ letterSpacing: "0.4px" }}
        >
          {locale === "tr" ? "Karşılaştırma" : "Comparison"}
        </span>
        <span className="font-sans font-semibold text-[14px] text-fg">
          {a.komparativ ?? "—"}
          <span className="text-fg-faint mx-1">/</span>
          {a.superlativ ?? "—"}
        </span>
      </div>
    );
  }
  return null;
}
