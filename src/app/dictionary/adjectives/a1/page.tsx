import type { Metadata } from "next";
import Link from "next/link";
import { AdjectiveHub, DictHubViewTracker } from "@/components/molecules/DictionaryHub";
import { DictAppBanner } from "@/components/molecules/Dictionary";
import { getEntriesByTypeAndLevel } from "@/lib/dictionary/data";
import { buildDictHubJsonLd } from "@/lib/seo/dictHubJsonLd";

/** EN hub page for A1 adjectives. */
export const revalidate = 86400;

const PATH = "/dictionary/adjectives/a1";
const WORD_PREFIX = "/dictionary";
const TITLE = "A1 German adjectives: Komparativ, Superlativ, declension";
const DESCRIPTION =
  "Full list of A1-level German adjectives. Each with its Komparativ, Superlativ, weak declension table and English translation. Irregular comparison adjectives filtered.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: PATH,
    languages: {
      en: PATH,
      tr: "/tr/sozluk/sifatlar/a1",
      "x-default": PATH,
    },
  },
  openGraph: { title: TITLE, description: DESCRIPTION, type: "article" },
};

export default async function A1AdjectivesHubPage() {
  const entries = await getEntriesByTypeAndLevel("adjective", "A1");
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
        item: "https://www.genauapp.io/dictionary/adjectives/a1",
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
            <span className="uppercase">Adjectives</span>
            <span aria-hidden>·</span>
            <span className="uppercase text-fg-muted">A1</span>
          </nav>

          <div className="mb-5">
            <DictAppBanner locale="en" surface="hub" />
          </div>

          <h1 className="font-sans font-bold text-[26px] sm:text-[32px] text-fg m-0 leading-tight">
            A1 German adjectives
          </h1>
          <p className="font-sans text-[13px] text-fg-muted mt-2 mb-5">
            {entries.length} adjectives · A1 level · Komparativ, Superlativ, weak declension
          </p>

          <section
            className="rounded-2xl p-4 sm:p-5 mb-6"
            style={{
              background: "var(--surface-card)",
              border: "1px solid var(--border)",
            }}
          >
            <p className="font-sans text-[15px] text-fg m-0 leading-relaxed">
              The {entries.length} most common A1 German adjectives a learner meets in
              Goethe A1 or telc A1 preparation. Each adjective shows its comparison
              forms (Komparativ, Superlativ), weak declension table (after der/die/das)
              and example sentences. Irregular comparers (gut, viel, hoch, nah) carry
              an explicit tag.
            </p>
          </section>

          <DictHubViewTracker hubKind="cefr" hubSlug="adjectives-a1" locale="en" entriesCount={entries.length} level="A1" wordType="adjective" />
          <AdjectiveHub entries={entries} locale="en" hrefPrefix={WORD_PREFIX} hubSlug="adjectives-a1" />

          <section
            className="rounded-2xl p-4 sm:p-5 mt-8"
            style={{
              background: "var(--surface-sunk)",
              border: "1px solid var(--border)",
            }}
          >
            <h2 className="font-sans font-bold text-[16px] text-fg m-0 mb-2">
              Comparison and declension in A1 adjectives
            </h2>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              German adjectives have three comparison stages: Positiv (groß), Komparativ
              (größer), Superlativ (am größten). Regular adjectives add -er in Komparativ
              and -(e)st in Superlativ. Many short adjectives also take Umlaut: alt →
              älter, groß → größer, jung → jünger.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              A handful of A1 adjectives compare irregularly: gut → besser → am besten,
              viel → mehr → am meisten, hoch → höher → am höchsten, nah → näher → am
              nächsten. These four are memorised as a block and carry the Irregular tag
              in the list.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0">
              An adjective before a noun takes case endings. The weak declension (open
              on every card in the list) applies after a definite article: der große
              Mann, die große Frau, das große Haus. The strong and mixed declension
              variants land later as the data arrives.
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
