import type { Metadata } from "next";
import Link from "next/link";
import { VerbHub, DictHubViewTracker } from "@/components/molecules/DictionaryHub";
import { DictAppBanner } from "@/components/molecules/Dictionary";
import { getEntriesByTypeAndLevel } from "@/lib/dictionary/data";
import { buildDictHubJsonLd } from "@/lib/seo/dictHubJsonLd";

/**
 * EN hub page for A1 verbs. Mirror of /tr/sozluk/fiiller/a1.
 */

export const revalidate = 86400;

const PATH = "/dictionary/verbs/a1";
const WORD_PREFIX = "/dictionary";
const TITLE = "A1 German verbs: Perfekt, Partizip II, auxiliary";
const DESCRIPTION =
  "Full list of A1-level German verbs. Each with its Perfekt form, auxiliary (haben or sein), Partizip II and English translation. Irregular, separable and modal verbs filtered.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: PATH,
    languages: {
      en: PATH,
      tr: "/tr/sozluk/fiiller/a1",
      "x-default": PATH,
    },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "article",
  },
};

export default async function A1VerbsHubPage() {
  const entries = await getEntriesByTypeAndLevel("verb", "A1");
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
        item: "https://www.genauapp.io/dictionary/verbs/a1",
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
            <span className="uppercase">Verbs</span>
            <span aria-hidden>·</span>
            <span className="uppercase text-fg-muted">A1</span>
          </nav>

          <div className="mb-5">
            <DictAppBanner locale="en" surface="hub" />
          </div>

          <h1 className="font-sans font-bold text-[26px] sm:text-[32px] text-fg m-0 leading-tight">
            A1 German verbs
          </h1>
          <p className="font-sans text-[13px] text-fg-muted mt-2 mb-5">
            {entries.length} verbs · A1 level · Perfekt, Partizip II, auxiliary
          </p>

          <section
            className="rounded-2xl p-4 sm:p-5 mb-6"
            style={{
              background: "var(--surface-card)",
              border: "1px solid var(--border)",
            }}
          >
            <p className="font-sans text-[15px] text-fg m-0 leading-relaxed">
              The {entries.length} most common A1 German verbs a learner meets in Goethe A1
              or telc A1 preparation. Each one carries its Präsens and Präteritum
              conjugation, Perfekt form, Partizip II and an example sentence. Tap a verb
              to open its full card.
            </p>
          </section>

          <DictHubViewTracker hubKind="cefr" hubSlug="verbs-a1" locale="en" entriesCount={entries.length} level="A1" wordType="verb" />
          <VerbHub entries={entries} locale="en" hrefPrefix={WORD_PREFIX} hubSlug="verbs-a1" />

          <section
            className="rounded-2xl p-4 sm:p-5 mt-8"
            style={{
              background: "var(--surface-sunk)",
              border: "1px solid var(--border)",
            }}
          >
            <h2 className="font-sans font-bold text-[16px] text-fg m-0 mb-2">
              How to pick the auxiliary in A1 verbs
            </h2>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              Most A1 German verbs form Perfekt with haben. Verbs of motion (fahren, gehen,
              kommen, laufen, fliegen) and verbs of change of state (aufstehen, einschlafen,
              aufwachen) use sein. A handful take either, and the auxiliary changes the
              meaning: ich bin gefahren (I went by vehicle), ich habe das Auto gefahren
              (I drove the car).
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              Separable verbs (anrufen, aufstehen, einkaufen) send their prefix to the end of
              the sentence in the present: Ich rufe meine Mutter an. In Perfekt the prefix
              glues back to the participle: hat angerufen.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0">
              Modal verbs (können, müssen, wollen, sollen, dürfen, mögen) always pair with
              another verb in the infinitive: Ich kann Deutsch sprechen. Speakers usually
              prefer Präteritum over Perfekt with modals: Ich konnte nicht kommen.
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
