import type { Metadata } from "next";
import Link from "next/link";
import { VerbHub, DictHubViewTracker } from "@/components/molecules/DictionaryHub";
import { DictAppBanner } from "@/components/molecules/Dictionary";
import { getEntriesByTypeAndLevel } from "@/lib/dictionary/data";
import { buildDictHubJsonLd } from "@/lib/seo/dictHubJsonLd";

/**
 * EN hub page for A2 verbs. Mirror of /tr/sozluk/fiiller/a2.
 */

export const revalidate = 86400;

const PATH = "/dictionary/verbs/a2";
const WORD_PREFIX = "/dictionary";
const TITLE = "A2 German verbs: Perfekt, Partizip II, auxiliary";
const DESCRIPTION =
  "Full list of A2-level German verbs. Each with its Perfekt form, auxiliary (haben or sein), Partizip II and English translation. Irregular, separable, modal and reflexive verbs filtered.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: PATH,
    languages: {
      en: PATH,
      tr: "/tr/sozluk/fiiller/a2",
      "x-default": PATH,
    },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "article",
  },
};

export default async function A2VerbsHubPage() {
  const entries = await getEntriesByTypeAndLevel("verb", "A2");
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
        name: "Verbs",
        item: "https://www.genauapp.io/dictionary/verbs/a2",
      },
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
            <span className="uppercase">Verbs</span>
            <span aria-hidden>·</span>
            <span className="uppercase text-fg-muted">A2</span>
          </nav>

          <div className="mb-5">
            <DictAppBanner locale="en" surface="hub" />
          </div>

          <h1 className="font-sans font-bold text-[26px] sm:text-[32px] text-fg m-0 leading-tight">
            A2 German verbs
          </h1>
          <p className="font-sans text-[13px] text-fg-muted mt-2 mb-5">
            {entries.length} verbs · A2 level · Perfekt, Partizip II, auxiliary
          </p>

          <section
            className="rounded-2xl p-4 sm:p-5 mb-6"
            style={{
              background: "var(--surface-card)",
              border: "1px solid var(--border)",
            }}
          >
            <p className="font-sans text-[15px] text-fg m-0 leading-relaxed">
              The {entries.length} German verbs that join the vocabulary at A2. Reflexive
              verbs (sich erinnern, sich freuen, sich treffen), transitive separable verbs
              and more irregular stems appear here. Each one carries its full Perfekt,
              Partizip II, auxiliary and an example sentence. Tap a verb to open its full
              card.
            </p>
          </section>

          <DictHubViewTracker hubKind="cefr" hubSlug="verbs-a2" locale="en" entriesCount={entries.length} level="A2" wordType="verb" />
          <VerbHub entries={entries} locale="en" hrefPrefix={WORD_PREFIX} hubSlug="verbs-a2" />

          <section
            className="rounded-2xl p-4 sm:p-5 mt-8"
            style={{
              background: "var(--surface-sunk)",
              border: "1px solid var(--border)",
            }}
          >
            <h2 className="font-sans font-bold text-[16px] text-fg m-0 mb-2">
              Reflexive verbs and the tense shift at A2
            </h2>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              Reflexive verbs (sich erinnern, sich freuen, sich treffen) are a sizeable
              share of A2 vocabulary. They always carry a reflexive pronoun that agrees
              with the subject: ich erinnere mich, du erinnerst dich, er erinnert sich.
              Most take Akkusativ; a few take Dativ (sich etwas vorstellen).
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              Präteritum starts to pull its weight at A2. Written German tells stories
              in Präteritum: er ging, er sagte, sie machte. In speech Perfekt stays
              dominant, except that modal verbs (konnte, musste, wollte) and the
              auxiliaries (war, hatte) are usually said in Präteritum.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0">
              Separable verbs grow more specific at A2 (einladen, zurückkommen,
              mitnehmen). The prefix is stressed and lands at the end of the sentence:
              Ich lade dich zum Essen ein. In Perfekt the prefix glues back to the
              participle: hat eingeladen.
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
