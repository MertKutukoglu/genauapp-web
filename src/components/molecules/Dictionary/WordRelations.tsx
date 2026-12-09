import * as React from "react";
import Link from "next/link";
import { clsx } from "@/lib/utils/clsx";
import type {
  DictLocale,
  RelationKind,
  WordRelation,
} from "./types";

/**
 * WordRelations · "İlişkili kelimeler" section on the word page.
 *
 * Spec: GenauApp_Word_Relations_Schema.md §4 (UI proposal). Renders a
 * section below Word Anatomy with one row per relation group:
 *
 *   Eş anlamlı        synonym + regional          (symmetric)
 *   Zıt anlamlı       antonym                      (symmetric)
 *   Kelime ailesi     family                       (symmetric)
 *   Dikkat            confusable + false_friend +  (symmetric,
 *                     homophone                     subtle warning tint)
 *   Aynı yazılış      homonym                      (symmetric)
 *   Karşılığı         gender_pair                  (directional)
 *   Kısaltma          abbreviation                 (directional)
 *   Parçalar          compound_part                (directional, ordered)
 *
 * SSR: this is a server component so Google sees every chip as an
 * internal link in the initial HTML. Server rendering is critical for
 * the SEO value (each chip adds one more internal link to the dict
 * authority graph; 540+ relations means 1000+ internal links sitewide).
 *
 * Empty rows are not rendered. If every group is empty, the whole
 * section is nothing, not a header with blank body.
 */

type Direction = WordRelation["direction"];

const TITLES: Record<string, { en: string; tr: string }> = {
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
  section: { en: "Related words", tr: "İlişkili kelimeler" },
};

const SECTION_LABEL: Record<DictLocale, string> = {
  en: TITLES.section.en,
  tr: TITLES.section.tr,
};

const ARTICLE_COLOR: Record<string, string> = {
  der: "var(--article-der)",
  die: "var(--article-die)",
  das: "var(--article-das)",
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

  // Bucket relations into rendered rows. Keep RPC order within each
  // bucket (the RPC already sorts).
  const synonyms: WordRelation[] = [];
  const antonyms: WordRelation[] = [];
  const family: WordRelation[] = [];
  const watch: WordRelation[] = [];
  const homonym: WordRelation[] = [];
  const abbrevLong: WordRelation[] = []; // this entry is the short form, pointing at the full form
  const abbrevShort: WordRelation[] = []; // this entry is the full form, pointing at the abbreviations
  const compoundParts: WordRelation[] = [];
  const compoundUsedIn: WordRelation[] = [];
  const genderFemale: WordRelation[] = []; // forward: the related word is the female counterpart
  const genderMale: WordRelation[] = []; // backward: the related word is the male counterpart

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

  // Order compound parts by position for the "Hand + Schuh" render.
  compoundParts.sort((a, b) => (a.position ?? 0) - (b.position ?? 0));

  type RelationRowSpec = {
    title: string;
    items: WordRelation[];
    tone?: "watch";
  };
  const rows: RelationRowSpec[] = (
    [
      { title: pick(TITLES.synonyms, locale), items: synonyms },
      { title: pick(TITLES.antonyms, locale), items: antonyms },
      { title: pick(TITLES.family, locale), items: family },
      { title: pick(TITLES.watch, locale), items: watch, tone: "watch" as const },
      { title: pick(TITLES.homonym, locale), items: homonym },
      { title: pick(TITLES.gender_female, locale), items: genderFemale },
      { title: pick(TITLES.gender_male, locale), items: genderMale },
      { title: pick(TITLES.abbreviation_long, locale), items: abbrevLong },
      { title: pick(TITLES.abbreviation_short, locale), items: abbrevShort },
      { title: pick(TITLES.compound_parts, locale), items: compoundParts },
      { title: pick(TITLES.compound_used_in, locale), items: compoundUsedIn },
    ] as RelationRowSpec[]
  ).filter((r) => r.items.length > 0);

  if (rows.length === 0) return null;

  return (
    <section
      aria-label={SECTION_LABEL[locale]}
      className={clsx("flex flex-col gap-3", className)}
    >
      <div
        className="font-sans font-semibold text-[11px] uppercase text-fg-faint m-0"
        style={{ letterSpacing: "0.5px" }}
      >
        {SECTION_LABEL[locale]}
      </div>

      <div
        className="flex flex-col rounded-2xl overflow-hidden"
        style={{
          background: "var(--surface-card)",
          border: "1px solid var(--border)",
        }}
      >
        {rows.map((row, i) => (
          <RelationRow
            key={row.title}
            title={row.title}
            items={row.items}
            locale={locale}
            hrefPrefix={hrefPrefix}
            tone={row.tone}
            isFirst={i === 0}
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
  isFirst,
}: {
  title: string;
  items: WordRelation[];
  locale: DictLocale;
  hrefPrefix: string;
  tone?: "watch";
  isFirst: boolean;
}) {
  const watchBg =
    tone === "watch"
      ? "color-mix(in srgb, var(--article-die) 5%, transparent)"
      : undefined;
  return (
    <div
      className="flex flex-col sm:flex-row gap-2 sm:gap-4 p-4"
      style={{
        background: watchBg,
        borderTop: isFirst ? undefined : "1px solid var(--border)",
      }}
    >
      <div
        className="font-sans text-[12px] uppercase text-fg-faint shrink-0 sm:w-32 pt-1"
        style={{ letterSpacing: "0.4px" }}
      >
        {title}
      </div>
      <div className="flex flex-wrap gap-x-2 gap-y-3 min-w-0 flex-1">
        {items.map((it) => (
          <RelationChip
            key={`${it.relation}-${it.slug}`}
            item={it}
            locale={locale}
            hrefPrefix={hrefPrefix}
            tone={tone}
          />
        ))}
      </div>
    </div>
  );
}

function RelationChip({
  item,
  locale,
  hrefPrefix,
  tone,
}: {
  item: WordRelation;
  locale: DictLocale;
  hrefPrefix: string;
  tone?: "watch";
}) {
  const note = locale === "tr" ? item.note?.tr : item.note?.en;
  const href = `${hrefPrefix}/${item.slug}`;
  // Noun chips show their article in the article color, matching
  // the WordCard rule. Other types render in `fg` default.
  const article = detectArticle(item);
  const articleColor = article ? ARTICLE_COLOR[article] : null;

  return (
    <div className="flex flex-col gap-1 min-w-0">
      <Link
        href={href}
        className={clsx(
          "inline-flex items-baseline gap-1.5 px-3 py-1.5 rounded-full no-underline",
          "font-sans text-[14px] text-fg",
          "transition-colors",
        )}
        style={{
          background:
            tone === "watch"
              ? "color-mix(in srgb, var(--article-die) 10%, var(--surface-sunk))"
              : "var(--surface-sunk)",
          border:
            tone === "watch"
              ? "1px solid color-mix(in srgb, var(--article-die) 25%, transparent)"
              : "1px solid var(--border)",
        }}
      >
        {article ? (
          <span
            className="font-sans font-bold text-[13px] leading-none"
            style={{ color: articleColor ?? "var(--fg)" }}
          >
            {article}
          </span>
        ) : null}
        <span className="font-sans font-semibold text-[14px] leading-none">
          {item.german}
        </span>
        <span
          className="font-sans text-[10px] uppercase text-fg-faint leading-none"
          style={{ letterSpacing: "0.4px" }}
        >
          {item.level}
        </span>
      </Link>
      {note ? (
        <div
          className="font-sans text-[12px] text-fg-muted leading-snug pl-1 pr-2"
          style={{ maxWidth: "48ch" }}
        >
          {note}
        </div>
      ) : null}
    </div>
  );
}

/** Pick an article for noun chips when we have it in the translation
 *  string (common formatting in GenauApp). We do not have the raw
 *  `article` column on the RPC result, so this is a conservative
 *  detector; nouns without a detectable article render as plain. */
function detectArticle(item: WordRelation): "der" | "die" | "das" | null {
  if (item.type !== "noun") return null;
  // Translation strings sometimes start with "der/die/das X"; the RPC
  // itself doesn't return the article. We pull it from the DE word if
  // the entry includes it ("der Mann" style). Most entries ship bare
  // headwords, so this is a soft best-effort.
  const parts = item.german.split(/\s+/);
  if (parts.length >= 2) {
    const head = parts[0].toLowerCase();
    if (head === "der" || head === "die" || head === "das") return head;
  }
  return null;
}

function pick<T extends { en: string; tr: string }>(
  m: T,
  locale: DictLocale,
): string {
  return locale === "tr" ? m.tr : m.en;
}
