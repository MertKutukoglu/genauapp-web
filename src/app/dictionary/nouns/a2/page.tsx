import type { Metadata } from "next";
import Link from "next/link";
import { NounHub, DictHubViewTracker } from "@/components/molecules/DictionaryHub";
import { DictAppBanner } from "@/components/molecules/Dictionary";
import { getEntriesByTypeAndLevel } from "@/lib/dictionary/data";
import { buildDictHubJsonLd } from "@/lib/seo/dictHubJsonLd";

/** EN hub page for A2 nouns. */
export const revalidate = 86400;

const PATH = "/dictionary/nouns/a2";
const WORD_PREFIX = "/dictionary";
const TITLE = "A2 German nouns: article, plural, declension";
const DESCRIPTION =
  "Full list of A2-level German nouns. Each with its article, plural form, four-case declension and English translation. Compound nouns and n-Deklination nouns filtered.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: PATH,
    languages: {
      en: PATH,
      tr: "/tr/sozluk/isimler/a2",
      "x-default": PATH,
    },
  },
  openGraph: { title: TITLE, description: DESCRIPTION, type: "article" },
};

export default async function A2NounsHubPage() {
  const entries = await getEntriesByTypeAndLevel("noun", "A2");
  const jsonLd = buildDictHubJsonLd({
    entries,
    locale: "en",
    path: PATH,
    title: TITLE,
    description: DESCRIPTION,
    breadcrumb: [
      { name: "Home", item: "https://www.genauapp.io/" },
      { name: "Dictionary", item: "https://www.genauapp.io/dictionary" },
      { name: "Nouns", item: "https://www.genauapp.io/dictionary/nouns/a2" },
      { name: "A2" },
    ],
    wordHrefPrefix: WORD_PREFIX,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="min-h-screen pb-24">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 flex-wrap font-sans text-[12px] text-fg-faint mb-3"
            style={{ letterSpacing: "0.4px" }}
          >
            <Link
              href="/dictionary"
              className="uppercase no-underline hover:text-fg transition-colors"
            >
              Dictionary
            </Link>
            <span aria-hidden>·</span>
            <span className="uppercase">Nouns</span>
            <span aria-hidden>·</span>
            <span className="uppercase text-fg-muted">A2</span>
          </nav>

          <div className="mb-5">
            <DictAppBanner locale="en" surface="hub" />
          </div>

          <h1 className="font-sans font-bold text-[26px] sm:text-[32px] text-fg m-0 leading-tight">
            A2 German nouns
          </h1>
          <p className="font-sans text-[13px] text-fg-muted mt-2 mb-5">
            {entries.length} nouns · A2 level · article, plural, declension
          </p>

          <section
            className="rounded-2xl p-4 sm:p-5 mb-6"
            style={{
              background: "var(--surface-card)",
              border: "1px solid var(--border)",
            }}
          >
            <p className="font-sans text-[15px] text-fg m-0 leading-relaxed">
              The {entries.length} German nouns added at A2. Compound nouns
              (Hausaufgabe, Kindergarten), abstract concepts (Freundschaft, Wohnung)
              and profession names grow the list here. Each noun carries its article,
              plural form, four-case declension and an example sentence. Tap a noun to
              open its full card.
            </p>
          </section>

          <DictHubViewTracker hubKind="cefr" hubSlug="nouns-a2" locale="en" entriesCount={entries.length} level="A2" wordType="noun" />
          <NounHub entries={entries} locale="en" hrefPrefix={WORD_PREFIX} hubSlug="nouns-a2" />

          <section
            className="rounded-2xl p-4 sm:p-5 mt-8"
            style={{
              background: "var(--surface-sunk)",
              border: "1px solid var(--border)",
            }}
          >
            <h2 className="font-sans font-bold text-[16px] text-fg m-0 mb-2">
              Compound nouns and abstract suffixes at A2
            </h2>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              German compound nouns always take the article of their last element. die
              Hausaufgabe: die, because Aufgabe takes die. der Kindergarten: der,
              because Garten takes der. The rule makes long compounds easy: look at the
              final part.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              At A2, recognising abstract-noun suffixes starts to pay off. Nouns ending
              in -ung, -heit, -keit, -schaft, -ion, -tät almost always take die: die
              Wohnung, die Freundschaft, die Universität, die Freiheit. -chen and -lein
              mark a diminutive and always take das: das Mädchen (girl), das Büchlein
              (little book), often with Umlaut (Buch → Büchlein).
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0">
              The declension table covers Nominativ, Akkusativ, Dativ, Genitiv. Dativ
              plural always adds -n (die Häuser → den Häusern); Genitiv singular adds
              -(e)s on masculine and neuter nouns (das Buch → des Buches). These two
              patterns touch every noun on this list.
            </p>
          </section>

          <section className="mt-6">
            <div
              className="font-sans font-bold text-[11px] uppercase text-fg-muted mb-2"
              style={{ letterSpacing: "0.5px" }}
            >
              More lists
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/dictionary/nouns/a1"
                className="inline-flex items-center gap-1.5 font-sans font-semibold text-[13px] px-3 py-1.5 rounded-full no-underline text-fg"
                style={{
                  background: "var(--surface-card)",
                  border: "1px solid var(--border)",
                }}
              >
                A1 nouns
              </Link>
              <Link
                href="/dictionary/verbs/a2"
                className="inline-flex items-center gap-1.5 font-sans font-semibold text-[13px] px-3 py-1.5 rounded-full no-underline text-fg"
                style={{
                  background: "var(--surface-card)",
                  border: "1px solid var(--border)",
                }}
              >
                A2 verbs
              </Link>
              <Link
                href="/dictionary"
                className="inline-flex items-center gap-1.5 font-sans font-semibold text-[13px] px-3 py-1.5 rounded-full no-underline text-fg"
                style={{
                  background: "var(--surface-card)",
                  border: "1px solid var(--border)",
                }}
              >
                Full dictionary
              </Link>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
