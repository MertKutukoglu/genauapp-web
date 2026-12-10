import type { Metadata } from "next";
import Link from "next/link";
import { AdjectiveHub, DictHubViewTracker } from "@/components/molecules/DictionaryHub";
import { DictAppBanner } from "@/components/molecules/Dictionary";
import { getEntriesByTypeAndLevel } from "@/lib/dictionary/data";
import { buildDictHubJsonLd } from "@/lib/seo/dictHubJsonLd";

/** EN hub page for A2 adjectives. */
export const revalidate = 86400;

const PATH = "/dictionary/adjectives/a2";
const WORD_PREFIX = "/dictionary";
const TITLE = "A2 German adjectives: Komparativ, Superlativ, declension";
const DESCRIPTION =
  "Full list of A2-level German adjectives. Each with its Komparativ, Superlativ, weak declension table and English translation. Irregular comparison adjectives filtered.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: PATH,
    languages: {
      en: PATH,
      tr: "/tr/sozluk/sifatlar/a2",
      "x-default": PATH,
    },
  },
  openGraph: { title: TITLE, description: DESCRIPTION, type: "article" },
};

export default async function A2AdjectivesHubPage() {
  const entries = await getEntriesByTypeAndLevel("adjective", "A2");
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
        name: "Adjectives",
        item: "https://www.genauapp.io/dictionary/adjectives/a2",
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
            <span className="uppercase">Adjectives</span>
            <span aria-hidden>·</span>
            <span className="uppercase text-fg-muted">A2</span>
          </nav>

          <div className="mb-5">
            <DictAppBanner locale="en" surface="hub" />
          </div>

          <h1 className="font-sans font-bold text-[26px] sm:text-[32px] text-fg m-0 leading-tight">
            A2 German adjectives
          </h1>
          <p className="font-sans text-[13px] text-fg-muted mt-2 mb-5">
            {entries.length} adjectives · A2 level · Komparativ, Superlativ, weak declension
          </p>

          <section
            className="rounded-2xl p-4 sm:p-5 mb-6"
            style={{
              background: "var(--surface-card)",
              border: "1px solid var(--border)",
            }}
          >
            <p className="font-sans text-[15px] text-fg m-0 leading-relaxed">
              The {entries.length} German adjectives added at A2. Emotional descriptors
              (glücklich, traurig, zufrieden), quality adjectives (bequem, praktisch)
              and abstract attributes (wichtig, möglich) lead the growth here. Each one
              shows its comparison forms, weak declension table and example sentences.
            </p>
          </section>

          <DictHubViewTracker hubKind="cefr" hubSlug="adjectives-a2" locale="en" entriesCount={entries.length} level="A2" wordType="adjective" />
          <AdjectiveHub entries={entries} locale="en" hrefPrefix={WORD_PREFIX} hubSlug="adjectives-a2" />

          <section
            className="rounded-2xl p-4 sm:p-5 mt-8"
            style={{
              background: "var(--surface-sunk)",
              border: "1px solid var(--border)",
            }}
          >
            <h2 className="font-sans font-bold text-[16px] text-fg m-0 mb-2">
              Comparing longer adjectives at A2
            </h2>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              Most A2 adjectives are polysyllabic (glücklich, interessant, wichtig). On
              these, Umlaut mostly disappears from Komparativ; the ending stays plain
              -er / -(e)st: wichtig → wichtiger → am wichtigsten. When the adjective
              ends in -e, -el, -er or -en, Komparativ drops a middle vowel: teuer →
              teurer, dunkel → dunkler.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              Superlative on adjectives ending in -t, -s, -z, -ß takes an extra -e:
              kurz → am kürzesten, heiß → am heißesten, süß → am süßesten. The rule
              applies often at A2 because many of the new adjectives end in those
              sounds.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0">
              Predicate adjectives take no case endings: Der Mann ist groß. Before a
              noun, the four-case weak declension kicks in; every card expands that
              table in full.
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
                href="/dictionary/adjectives/a1"
                className="inline-flex items-center gap-1.5 font-sans font-semibold text-[13px] px-3 py-1.5 rounded-full no-underline text-fg"
                style={{
                  background: "var(--surface-card)",
                  border: "1px solid var(--border)",
                }}
              >
                A1 adjectives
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
                href="/dictionary/nouns/a2"
                className="inline-flex items-center gap-1.5 font-sans font-semibold text-[13px] px-3 py-1.5 rounded-full no-underline text-fg"
                style={{
                  background: "var(--surface-card)",
                  border: "1px solid var(--border)",
                }}
              >
                A2 nouns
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
