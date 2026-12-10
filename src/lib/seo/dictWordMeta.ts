/**
 * Title + description builders for a single dictionary word page.
 *
 * Previous versions emitted a short, generic "word · translation ·
 * type" title that read fine as UI but matched no search intent.
 * A learner lands on Google with "fahren konjugation", "haus
 * deklination", "groß komparativ"; the title bar needs those
 * exact tokens to be considered relevant and to win the click.
 *
 * Per word type we emit:
 *   - a keyword-dense title listing the grammatical features Google
 *     users actually search for (Konjugation, Perfekt, Partizip II,
 *     Deklination, Plural, Komparativ, ...), plus level + type
 *   - a description that reads as a direct answer to those queries,
 *     naming the specific forms the DB carries so it reads as
 *     "yes, this page has exactly that" at a glance in SERPs
 *
 * Grammar terms (Konjugation, Präsens, Präteritum, Perfekt,
 * Partizip II, Deklination, Nominativ ...) stay in German in both
 * the EN and TR surfaces, same reason the UI pills do: that is
 * how every textbook and every search query spells them.
 */

import type { DictionaryEntry } from "@/components/molecules/Dictionary/types";

type Locale = "tr" | "en";

interface BuildArgs {
  entry: DictionaryEntry;
  locale: Locale;
}

export interface DictWordMeta {
  title: string;
  description: string;
}

export function buildDictWordMeta({
  entry,
  locale,
}: BuildArgs): DictWordMeta {
  const german = entry.german;
  const level = entry.level;
  const translation =
    locale === "tr"
      ? entry.translations.turkish ?? entry.translations.english
      : entry.translations.english ?? entry.translations.turkish;
  const safeTranslation = translation ?? german;

  if (entry.type === "verb" && entry.verb) {
    return buildVerb(entry, locale, german, level, safeTranslation);
  }
  if (entry.type === "noun" && entry.noun) {
    return buildNoun(entry, locale, german, level, safeTranslation);
  }
  if (entry.type === "adjective" && entry.adjective) {
    return buildAdjective(entry, locale, german, level, safeTranslation);
  }
  return buildOther(entry, locale, german, level, safeTranslation);
}

/* ---------- Verb ---------- */

function buildVerb(
  entry: DictionaryEntry,
  locale: Locale,
  german: string,
  level: string,
  translation: string,
): DictWordMeta {
  const v = entry.verb!;
  const partizip2 = v.partizip2;
  const auxiliary = v.auxiliary;
  const perfektForm = v.perfektForm;
  // Build the Präsens 1sg/3sg quick reference ("fahre, fährt") off
  // the mapped conjugation. Both are high-intent search triggers.
  const ich = v.present?.find((r) => r.pronoun === "ich")?.form;
  const er = v.present?.find((r) => r.pronoun === "er/sie/es")?.form;
  const praetIch = v.praeteritum?.find((r) => r.pronoun === "ich")?.form;

  if (locale === "tr") {
    const title = `${german} ne demek: ${translation} · Almanca ${level} fiil çekimi (Präsens, Präteritum, Perfekt)`;
    const parts = [
      `${german}: Almanca fiilin tam çekimi.`,
      ich && er ? `Präsens: ich ${ich}, er/sie/es ${er}.` : "",
      praetIch ? `Präteritum: ich ${praetIch}.` : "",
      perfektForm
        ? `Perfekt: ${perfektForm}.`
        : auxiliary && partizip2
          ? `Perfekt: ${auxiliary === "sein" ? "ist" : "hat"} ${partizip2}.`
          : "",
      partizip2 ? `Partizip II: ${partizip2}.` : "",
      `Türkçesi: ${translation}.`,
      `Örnek cümleler, Konjunktiv II, Imperativ, seviye ${level}.`,
    ]
      .filter(Boolean)
      .join(" ");
    return { title, description: parts };
  }

  const title = `${german} meaning: ${translation} · German ${level} verb conjugation (Präsens, Präteritum, Perfekt)`;
  const parts = [
    `${german}: full German verb conjugation.`,
    ich && er ? `Präsens: ich ${ich}, er/sie/es ${er}.` : "",
    praetIch ? `Präteritum: ich ${praetIch}.` : "",
    perfektForm
      ? `Perfekt: ${perfektForm}.`
      : auxiliary && partizip2
        ? `Perfekt: ${auxiliary === "sein" ? "ist" : "hat"} ${partizip2}.`
        : "",
    partizip2 ? `Partizip II: ${partizip2}.` : "",
    `Means: ${translation}.`,
    `Examples, Konjunktiv II, Imperativ, level ${level}.`,
  ]
    .filter(Boolean)
    .join(" ");
  return { title, description: parts };
}

/* ---------- Noun ---------- */

function buildNoun(
  entry: DictionaryEntry,
  locale: Locale,
  german: string,
  level: string,
  translation: string,
): DictWordMeta {
  const n = entry.noun!;
  const article = n.article;
  const plural = n.plural;
  const headword = `${article} ${german}`;

  if (locale === "tr") {
    const title = `${headword} ne demek: ${translation} · Almanca ${level} isim (deklinasyon, çoğul, artikel)`;
    const parts = [
      `${german} (${article}) Almanca isminin tam deklinasyonu.`,
      `Nominativ, Akkusativ, Dativ, Genitiv tablosu.`,
      plural ? `Çoğulu: die ${plural}.` : `Çoğulu yok.`,
      n.nDeclension ? `n-Deklination.` : "",
      `Türkçesi: ${translation}.`,
      `Örnek cümleler, kelime öbekleri, seviye ${level}.`,
    ]
      .filter(Boolean)
      .join(" ");
    return { title, description: parts };
  }

  const title = `${headword} meaning: ${translation} · German ${level} noun (declension, plural, article)`;
  const parts = [
    `${german} (${article}): full German noun declension.`,
    `Nominativ, Akkusativ, Dativ, Genitiv table.`,
    plural ? `Plural: die ${plural}.` : `No plural form.`,
    n.nDeclension ? `n-Deklination.` : "",
    `Means: ${translation}.`,
    `Examples, collocations, level ${level}.`,
  ]
    .filter(Boolean)
    .join(" ");
  return { title, description: parts };
}

/* ---------- Adjective ---------- */

function buildAdjective(
  entry: DictionaryEntry,
  locale: Locale,
  german: string,
  level: string,
  translation: string,
): DictWordMeta {
  const a = entry.adjective!;
  const komparativ = a.komparativ;
  const superlativ = a.superlativ;

  if (locale === "tr") {
    const title = `${german} ne demek: ${translation} · Almanca ${level} sıfat (Komparativ, Superlativ, deklinasyon)`;
    const parts = [
      `${german} Almanca sıfatının karşılaştırma formları.`,
      komparativ ? `Komparativ: ${komparativ}.` : "",
      superlativ ? `Superlativ: ${superlativ}.` : "",
      a.declensionWeak ? `Zayıf çekim tablosu (der/die/das).` : "",
      `Türkçesi: ${translation}.`,
      `Örnek cümleler, seviye ${level}.`,
    ]
      .filter(Boolean)
      .join(" ");
    return { title, description: parts };
  }

  const title = `${german} meaning: ${translation} · German ${level} adjective (comparative, superlative, declension)`;
  const parts = [
    `${german}: German adjective comparison.`,
    komparativ ? `Komparativ: ${komparativ}.` : "",
    superlativ ? `Superlativ: ${superlativ}.` : "",
    a.declensionWeak ? `Weak declension table (der/die/das).` : "",
    `Means: ${translation}.`,
    `Examples, level ${level}.`,
  ]
    .filter(Boolean)
    .join(" ");
  return { title, description: parts };
}

/* ---------- Other ---------- */

function buildOther(
  entry: DictionaryEntry,
  locale: Locale,
  german: string,
  level: string,
  translation: string,
): DictWordMeta {
  if (locale === "tr") {
    return {
      title: `${german} anlamı, çeviri, örnek cümleler · Almanca ${level}`,
      description: `${german} Almanca kelimesinin Türkçe anlamı: ${translation}. Örnek cümleler, gramer bilgisi, seviye ${level}.`,
    };
  }
  return {
    title: `${german} meaning, translation, examples · German ${level}`,
    description: `${german}: German word meaning in English: ${translation}. Example sentences, grammar notes, level ${level}.`,
  };
}
