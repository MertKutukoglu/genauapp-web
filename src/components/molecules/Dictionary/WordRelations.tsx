import * as React from "react";
import Link from "next/link";
import { clsx } from "@/lib/utils/clsx";
import type { DictLocale, WordRelation } from "./types";

/**
 * WordRelations · "Related words" / "İlişkili kelimeler" section on
 * the word page.
 *
 * Mirrors the iOS Dictionary app's "Related words" card so the two
 * platforms show the same structure (see IMG_9009 reference). The
 * key moves vs. the earlier draft:
 *
 *   - Outer card chrome with a bold section title at the top, not a
 *     small uppercase label.
 *   - Each relation row stacks vertically: uppercase label on top,
 *     chips wrap below full width. Watch-out rows carry a small
 *     warning icon in the label but no background tint.
 *   - Chips show headword plus a muted level badge; no article
 *     colour, no per-chip underline note. Notes render as paragraphs
 *     at the end of the row, one per chip that has one, with the
 *     chip's own word bolded as a prefix so the reader can see
 *     which note belongs to which chip.
 *
 * SSR, server component. Every chip is a real internal <a>, visible
 * in the initial HTML, so Google counts them in the authority graph.
 * Empty rows are skipped; if every row is empty, the section
 * returns null.
 */

const TITLES: Record<string, { en: string; tr: string }> = {
  section: { en: "Related words", tr: "İlişkili kelimeler" },
  synonyms: { en: "Synonyms", tr: "Eş anlamlı" },
  antonyms: { en: "Opposites", tr: "Zıt anlamlı" },
  family: { en: "Word family", tr: "Kelime ailesi" },
  watch: { en: "Watch out", tr: "Dikkat" },
  homonym: { en: "Same spelling", tr: "Aynı yazılış" },
  abbreviation_long: { en: "Full form", tr: "Açılımı" },
  abbreviation_short: { en: "Short form", tr: "Kısaltması" },
  compound_parts: { en: "Parts", tr: "Parçalar" },
  compound_used_in: { en: "Used in", tr: "Geçtiği bileşikler" },
  gender_female: { en: "Female counterpart", tr: "Kadın karşılığı" },
  gender_male: { en: "Male counterpart", tr: "Erkek karşılığı" },
};

export interface WordRelationsProps {
  relations: WordRelation[];
  locale: DictLocale;
  hrefPrefix: string;
  className?: string;
}

export function WordRelations({
  relations,
  locale,
  hrefPrefix,
  className,
}: WordRelationsProps) {
  if (relations.length === 0) return null;

  const synonyms: WordRelation[] = [];
  const antonyms: WordRelation[] = [];
  const family: WordRelation[] = [];
  const watch: WordRelation[] = [];
  const homonym: WordRelation[] = [];
  const abbrevLong: WordRelation[] = [];
  const abbrevShort: WordRelation[] = [];
  const compoundParts: WordRelation[] = [];
  const compoundUsedIn: WordRelation[] = [];
  const genderFemale: WordRelation[] = [];
  const genderMale: WordRelation[] = [];

  for (const r of relations) {
    switch (r.relation) {
      case "synonym":
      case "regional":
        synonyms.push(r);
        break;
      case "antonym":
        antonyms.push(r);
        break;
      case "family":
        family.push(r);
        break;
      case "confusable":
      case "false_friend":
      case "homophone":
        watch.push(r);
        break;
      case "homonym":
        homonym.push(r);
        break;
      case "abbreviation":
        if (r.direction === "forward") abbrevLong.push(r);
        else abbrevShort.push(r);
        break;
      case "compound_part":
        if (r.direction === "forward") compoundParts.push(r);
        else compoundUsedIn.push(r);
        break;
      case "gender_pair":
        if (r.direction === "forward") genderFemale.push(r);
        else genderMale.push(r);
        break;
    }
  }

  compoundParts.sort((a, b) => (a.position ?? 0) - (b.position ?? 0));

  type Row = {
    key: string;
    title: string;
    items: WordRelation[];
    tone?: "watch";
  };
  const rows: Row[] = (
    [
      { key: "synonyms", title: pick(TITLES.synonyms, locale), items: synonyms },
      { key: "antonyms", title: pick(TITLES.antonyms, locale), items: antonyms },
      { key: "family", title: pick(TITLES.family, locale), items: family },
      { key: "watch", title: pick(TITLES.watch, locale), items: watch, tone: "watch" as const },
      { key: "homonym", title: pick(TITLES.homonym, locale), items: homonym },
      { key: "gender_f", title: pick(TITLES.gender_female, locale), items: genderFemale },
      { key: "gender_m", title: pick(TITLES.gender_male, locale), items: genderMale },
      { key: "abbrev_long", title: pick(TITLES.abbreviation_long, locale), items: abbrevLong },
      { key: "abbrev_short", title: pick(TITLES.abbreviation_short, locale), items: abbrevShort },
      { key: "compound_parts", title: pick(TITLES.compound_parts, locale), items: compoundParts },
      { key: "compound_used_in", title: pick(TITLES.compound_used_in, locale), items: compoundUsedIn },
    ] as Row[]
  ).filter((r) => r.items.length > 0);

  if (rows.length === 0) return null;

  return (
    <section
      aria-label={pick(TITLES.section, locale)}
      className={clsx("rounded-[20px] p-5 sm:p-6", className)}
      style={{
        background: "var(--surface-card)",
        border: "1px solid var(--border)",
      }}
    >
      <h2 className="font-sans font-bold text-[18px] sm:text-[20px] text-fg m-0">
        {pick(TITLES.section, locale)}
      </h2>

      <div className="mt-4 flex flex-col gap-5">
        {rows.map((row) => (
          <RelationRow
            key={row.key}
            title={row.title}
            items={row.items}
            locale={locale}
            hrefPrefix={hrefPrefix}
            tone={row.tone}
          />
        ))}
      </div>
    </section>
  );
}

function RelationRow({
  title,
  items,
  locale,
  hrefPrefix,
  tone,
}: {
  title: string;
  items: WordRelation[];
  locale: DictLocale;
  hrefPrefix: string;
  tone?: "watch";
}) {
  const notedItems = items.filter((it) => noteFor(it, locale));

  return (
    <div className="flex flex-col gap-2.5">
      {/* Full-width header strip: sunken background + border so the
          label reads as a proper section header, same treatment as
          the weak-declension table's column header. Watch-out rows
          carry the warning icon inside the strip. */}
      <div
        className="flex items-center gap-1.5 px-3 py-2 rounded-lg"
        style={{
          background: "var(--surface-sunk)",
          border: "1px solid var(--border)",
        }}
      >
        {tone === "watch" ? <WarningTriangle /> : null}
        <div
          className="font-sans font-bold text-[12px] uppercase text-fg-muted"
          style={{ letterSpacing: "0.5px" }}
        >
          {title}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {items.map((it) => (
          <RelationChip
            key={`${it.relation}-${it.slug}`}
            item={it}
            hrefPrefix={hrefPrefix}
          />
        ))}
      </div>

      {notedItems.length > 0 ? (
        <div className="flex flex-col gap-1.5 mt-1">
          {notedItems.map((it) => (
            <p
              key={`note-${it.relation}-${it.slug}`}
              className="font-sans text-[14px] text-fg-muted leading-snug m-0"
            >
              <span className="font-semibold text-fg">{it.german}</span>
              <span className="text-fg-faint"> — </span>
              {noteFor(it, locale)}
            </p>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function RelationChip({
  item,
  hrefPrefix,
}: {
  item: WordRelation;
  hrefPrefix: string;
}) {
  const href = `${hrefPrefix}/${item.slug}`;
  return (
    <Link
      href={href}
      className={clsx(
        "inline-flex items-baseline gap-2 px-3.5 py-1.5 rounded-full no-underline transition-all",
        "bg-[color:var(--surface-card)] text-fg",
        "border border-[color:var(--border)]",
        // Interactive affordances: shift the background to the sunk
        // token and lift the border to fg-muted on hover so a reader
        // sees the chips are real links, not static labels. Focus
        // ring uses the accent token for keyboard navigation.
        "hover:bg-[color:var(--surface-sunk)]",
        "hover:border-[color:var(--fg-muted)]",
        "hover:-translate-y-[1px]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--surface-card)]",
      )}
    >
      <span className="font-sans font-semibold text-[15px] leading-none">
        {item.german}
      </span>
      <span
        className="font-sans text-[11px] uppercase text-fg-faint leading-none"
        style={{ letterSpacing: "0.5px" }}
      >
        {item.level}
      </span>
    </Link>
  );
}

function WarningTriangle() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-3.5 h-3.5 text-fg-faint shrink-0"
      aria-hidden
    >
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

function noteFor(item: WordRelation, locale: DictLocale): string | undefined {
  const value = locale === "tr" ? item.note?.tr : item.note?.en;
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function pick<T extends { en: string; tr: string }>(
  m: T,
  locale: DictLocale,
): string {
  return locale === "tr" ? m.tr : m.en;
}
