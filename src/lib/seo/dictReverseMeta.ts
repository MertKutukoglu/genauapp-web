/**
 * Title + description builders for reverse-lookup pages
 * (`/en/<slug>`, `/tr/nedir/<slug>`).
 *
 * A reverse slug can resolve to one or several German entries
 * (see getReverseLookup). The two shapes get different titles:
 *
 *   single  -> "<query> in German: <german> (<type>) | GenauApp Dictionary"
 *              "<query> Almanca ne demek: <german> (<tür>) | GenauApp Sözlük"
 *   list    -> "<query> in German: <a>, <b>, <c> and <N> more | GenauApp Dictionary"
 *              "<query> Almanca: <a>, <b>, <c> ve <N> diğer | GenauApp Sözlük"
 *
 * The query term appears literal in both title and H1 because
 * that is what Google ranks reverse-lookup pages on. Grammatical
 * terms stay in English (EN surface) or Turkish (TR surface) for
 * readability; `<type>` is already a dictionary word in both.
 */

import type { ReverseLookupMatch } from "@/lib/dictionary/data";

export interface ReverseMeta {
  title: string;
  description: string;
  h1: string;
}

type Lang = "en" | "tr";

const TYPE_LABEL: Record<string, { en: string; tr: string }> = {
  verb: { en: "verb", tr: "fiil" },
  noun: { en: "noun", tr: "isim" },
  adjective: { en: "adjective", tr: "sıfat" },
  adverb: { en: "adverb", tr: "zarf" },
  preposition: { en: "preposition", tr: "edat" },
  conjunction: { en: "conjunction", tr: "bağlaç" },
  pronoun: { en: "pronoun", tr: "zamir" },
  interjection: { en: "interjection", tr: "ünlem" },
  phrase: { en: "phrase", tr: "kalıp" },
  other: { en: "word", tr: "kelime" },
};

function typeOf(raw: string, lang: Lang): string {
  const entry = TYPE_LABEL[raw] ?? TYPE_LABEL.other;
  return lang === "en" ? entry.en : entry.tr;
}

/**
 * Pretty-print the user's URL slug as a human query term for H1 /
 * title, by replacing hyphens with spaces. We do not re-capitalize:
 * "haus" stays "haus", "change" stays "change". That matches how
 * a user typed the query in Google ("haus ne demek", "change in
 * german"), which is what the page is positioned on.
 */
function prettyTerm(slug: string): string {
  return slug.replace(/-/g, " ");
}

export function buildReverseMeta(
  query: string,
  lang: Lang,
  matches: ReverseLookupMatch[],
): ReverseMeta {
  const term = prettyTerm(query);
  const count = matches.length;

  if (count === 1) {
    const m = matches[0];
    const t = typeOf(m.type, lang);
    if (lang === "en") {
      return {
        title: `${term} in German: ${m.german} (${t}) | GenauApp Dictionary`,
        description: `${term} in German: ${m.german}. ${capitalize(t)}, level ${m.level}. Full conjugation or declension, examples, and grammar notes on GenauApp.`,
        h1: `${term} in German: ${m.german}`,
      };
    }
    return {
      title: `${term} Almanca ne demek: ${m.german} (${t}) | GenauApp Sözlük`,
      description: `${term} Almancada ${m.german}. ${capitalize(t)}, ${m.level} seviyesi. Tam çekim veya deklinasyon, örnek cümleler, dilbilgisi notları GenauApp'ta.`,
      h1: `${term} Almanca ne demek: ${m.german}`,
    };
  }

  const names = matches.slice(0, 3).map((m) => m.german);
  const remainder = Math.max(0, count - 3);

  if (lang === "en") {
    const list =
      remainder > 0
        ? `${names.join(", ")} and ${remainder} more`
        : names.join(", ");
    return {
      title: `${term} in German: ${list} | GenauApp Dictionary`,
      description: `${term} in German can be ${names.join(", ")}${remainder > 0 ? ` and ${remainder} other word${remainder === 1 ? "" : "s"}` : ""}. See when to use each, with examples and grammar notes.`,
      h1: `${term} in German`,
    };
  }
  const list =
    remainder > 0 ? `${names.join(", ")} ve ${remainder} diğer` : names.join(", ");
  return {
    title: `${term} Almanca: ${list} | GenauApp Sözlük`,
    description: `${term} Almancada ${names.join(", ")}${remainder > 0 ? ` ve ${remainder} farklı karşılık` : ""} olabilir. Her birinin ne zaman kullanıldığını örnek ve dilbilgisi ile gör.`,
    h1: `${term} Almanca`,
  };
}

function capitalize(s: string): string {
  if (!s) return s;
  return s[0].toUpperCase() + s.slice(1);
}
