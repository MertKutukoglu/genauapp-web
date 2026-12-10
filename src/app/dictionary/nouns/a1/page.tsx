import type { Metadata } from "next";
import Link from "next/link";
import { NounHub, DictHubViewTracker } from "@/components/molecules/DictionaryHub";
import { DictAppBanner } from "@/components/molecules/Dictionary";
import { getEntriesByTypeAndLevel } from "@/lib/dictionary/data";
import { buildDictHubJsonLd } from "@/lib/seo/dictHubJsonLd";

/** EN hub page for A1 nouns. */
export const revalidate = 86400;

const PATH = "/dictionary/nouns/a1";
const WORD_PREFIX = "/dictionary";
const TITLE = "A1 German nouns: article, plural, declension";
const DESCRIPTION =
  "Full list of A1-level German nouns. Each with its article (der, die, das), plural form, declension table and English translation. n-Deklination nouns filtered.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: PATH,
    languages: {
      en: PATH,
      tr: "/tr/sozluk/isimler/a1",
      "x-default": PATH,
    },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "article",
  },
};

export default async function A1NounsHubPage() {
  const entries = await getEntriesByTypeAndLevel("noun", "A1");
  const jsonLd = buildDictHubJsonLd({
    entries,
    locale: "en",
    path: PATH,
    title: TITLE,
    description: DESCRIPTION,
    breadcrumb: [
      { name: "Home", item: "https://www.genauapp.io/" },
      { name: "Dictionary", item: "https://www.genauapp.io/dictionary" },
      {
        name: "Nouns",
        item: "https://www.genauapp.io/dictionary/nouns/a1",
      },
      { name: "A1" },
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
            <span className="uppercase text-fg-muted">A1</span>
          </nav>

          <div className="mb-5">
            <DictAppBanner locale="en" surface="hub" />
          </div>

          <h1 className="font-sans font-bold text-[26px] sm:text-[32px] text-fg m-0 leading-tight">
            A1 German nouns
          </h1>
          <p className="font-sans text-[13px] text-fg-muted mt-2 mb-5">
            {entries.length} nouns · A1 level · article, plural, declension
          </p>

          <section
            className="rounded-2xl p-4 sm:p-5 mb-6"
            style={{
              background: "var(--surface-card)",
              border: "1px solid var(--border)",
            }}
          >
            <p className="font-sans text-[15px] text-fg m-0 leading-relaxed">
              The {entries.length} most common A1 German nouns a learner meets in Goethe
              A1 or telc A1 preparation. Each one carries its article (der, die, das),
              plural form, four-case declension and an example sentence. Tap a noun to
              open its full card.
            </p>
          </section>

          <DictHubViewTracker hubKind="cefr" hubSlug="nouns-a1" locale="en" entriesCount={entries.length} level="A1" wordType="noun" />
          <NounHub entries={entries} locale="en" hrefPrefix={WORD_PREFIX} hubSlug="nouns-a1" />

          <section
            className="rounded-2xl p-4 sm:p-5 mt-8"
            style={{
              background: "var(--surface-sunk)",
              border: "1px solid var(--border)",
            }}
          >
            <h2 className="font-sans font-bold text-[16px] text-fg m-0 mb-2">
              Memorising articles and plurals at A1
            </h2>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              German nouns carry one of three articles: der (masculine), die (feminine),
              das (neuter). The rule is not complete — each noun is learned with its
              article — but a few patterns help. Nouns ending in -chen or -lein
              (Mädchen, Büchlein) always take das. Nouns ending in -ung, -heit, -keit,
              -schaft, -ion take die (Wohnung, Freiheit). Male professions and days of
              the week take der (der Lehrer, der Montag).
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              Plural forms are also irregular; the plural ending (-e, -er, -(e)n, -s, or
              none) is learned with the noun. Three common patterns: short masculine
              nouns usually take -e (Hund / Hunde), neuter nouns often take Umlaut + -er
              (Buch / Bücher), feminine nouns mostly take -(e)n (Frau / Frauen). The
              article in the plural is always die: die Hunde, die Bücher, die Frauen.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0">
              Nouns on this list tagged n-Deklination (Journalist, Student, Herr) add
              -(e)n in every case except nominative singular: der Journalist, den
              Journalisten, dem Journalisten, des Journalisten. Learning them early pays
              off at A2 and B1.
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
                href="/dictionary/verbs/a1"
                className="inline-flex items-center gap-1.5 font-sans font-semibold text-[13px] px-3 py-1.5 rounded-full no-underline text-fg"
                style={{
                  background: "var(--surface-card)",
                  border: "1px solid var(--border)",
                }}
              >
                A1 verbs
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
