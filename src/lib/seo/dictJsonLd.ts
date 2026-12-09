/**
 * JSON-LD builders for a Dictionary word page.
 *
 * Google treats structured data as a hint, not a guarantee, but
 * the page we hand it is the right shape to flag as a dictionary
 * entry: a DefinedTerm nested in a DefinedTermSet (the dictionary
 * as a whole), plus a BreadcrumbList so the search snippet shows
 * the Dictionary > word trail. Both are emitted as one @graph
 * object so a single <script> tag covers the page.
 *
 * Locale affects URL prefixes, labels and descriptions; the
 * German headword stays the subject in both cases.
 */

import type { DictionaryEntry } from "@/components/molecules/Dictionary/types";

const SITE = "https://www.genauapp.io";

type Locale = "tr" | "en";

interface BuildArgs {
  entry: DictionaryEntry;
  locale: Locale;
  slug: string;
}

function urlFor(locale: Locale, slug?: string): string {
  const base = locale === "tr" ? `${SITE}/tr/sozluk` : `${SITE}/dictionary`;
  return slug ? `${base}/${slug}` : base;
}

function homeUrl(locale: Locale): string {
  return locale === "tr" ? `${SITE}/tr` : `${SITE}/`;
}

function describeEntry(entry: DictionaryEntry, locale: Locale): string {
  const rule =
    locale === "tr"
      ? entry.rule?.turkish ?? entry.rule?.english
      : entry.rule?.english ?? entry.rule?.turkish;
  const translation =
    locale === "tr"
      ? entry.translations.turkish ?? entry.translations.english
      : entry.translations.english ?? entry.translations.turkish;
  const typeLabel = typeLabelFor(entry, locale);
  const article = entry.noun?.article;
  const head = article ? `${article} ${entry.german}` : entry.german;
  const level = entry.level;

  if (locale === "tr") {
    const base = `${head} (${typeLabel}, ${level}) Türkçede "${translation}" demek.`;
    return rule ? `${base} ${rule}` : base;
  }
  const base = `${head} (${typeLabel}, ${level}) means "${translation}" in English.`;
  return rule ? `${base} ${rule}` : base;
}

function typeLabelFor(entry: DictionaryEntry, locale: Locale): string {
  const map: Record<string, { tr: string; en: string }> = {
    noun: { tr: "isim", en: "noun" },
    verb: { tr: "fiil", en: "verb" },
    adjective: { tr: "sıfat", en: "adjective" },
    adverb: { tr: "zarf", en: "adverb" },
    other: { tr: "kelime", en: "word" },
  };
  const m = map[entry.type] ?? map.other;
  return locale === "tr" ? m.tr : m.en;
}

function breadcrumbLabels(locale: Locale): { home: string; dict: string } {
  return locale === "tr"
    ? { home: "Anasayfa", dict: "Sözlük" }
    : { home: "Home", dict: "Dictionary" };
}

function setName(locale: Locale): string {
  return locale === "tr"
    ? "GenauApp Almanca Türkçe Sözlük"
    : "GenauApp German Dictionary";
}

/**
 * Build the combined JSON-LD @graph for a dictionary word page.
 * Returned object is safe to pass through JSON.stringify and drop
 * into a <script type="application/ld+json">.
 */
export function buildDictWordJsonLd({
  entry,
  locale,
  slug,
}: BuildArgs): Record<string, unknown> {
  const pageUrl = urlFor(locale, slug);
  const setUrl = urlFor(locale);
  const labels = breadcrumbLabels(locale);
  const headword = entry.noun?.article
    ? `${entry.noun.article} ${entry.german}`
    : entry.german;

  const translations: string[] = [];
  if (entry.translations.turkish) translations.push(entry.translations.turkish);
  if (entry.translations.english) translations.push(entry.translations.english);

  const samples = entry.leveledExamples
    .slice()
    .sort((a, b) => a.level.localeCompare(b.level))
    .slice(0, 3)
    .map((ex) => ex.de);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "DefinedTerm",
        "@id": `${pageUrl}#term`,
        name: entry.german,
        alternateName: translations.length > 0 ? translations : undefined,
        description: describeEntry(entry, locale),
        termCode: entry.slug,
        inLanguage: "de",
        url: pageUrl,
        inDefinedTermSet: {
          "@type": "DefinedTermSet",
          "@id": `${setUrl}#set`,
          name: setName(locale),
          url: setUrl,
          inLanguage: ["de", locale],
        },
        // Non-standard but Google's own schema docs show related
        // tokens often get picked up as extra signal for rich
        // results. Headword with article for nouns, example
        // sentences for context.
        identifier: entry.slug,
        headline: headword,
        example: samples.length > 0 ? samples : undefined,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: labels.home,
            item: homeUrl(locale),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: labels.dict,
            item: setUrl,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: entry.german,
          },
        ],
      },
    ],
  };
}
