import type { Metadata } from "next";
import Link from "next/link";
import { ExamHub, DictHubViewTracker } from "@/components/molecules/DictionaryHub";
import { DictAppBanner } from "@/components/molecules/Dictionary";
import { getEntriesByLevels } from "@/lib/dictionary/data";
import { buildDictHubJsonLd } from "@/lib/seo/dictHubJsonLd";

/** EN hub page for Goethe-Zertifikat A1 vocabulary. */
export const revalidate = 86400;

const PATH = "/dictionary/exams/goethe-a1";
const WORD_PREFIX = "/dictionary";
const TITLE = "Goethe A1 vocabulary list: Start Deutsch 1 exam words";
const DESCRIPTION =
  "Goethe-Zertifikat A1 (Start Deutsch 1) German vocabulary list. A1-level verbs, nouns and adjectives mixed. Words most common across Hören, Lesen, Schreiben, Sprechen with English translation and grammar.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: PATH,
    languages: {
      en: PATH,
      tr: "/tr/sozluk/sinavlar/goethe-a1",
      "x-default": PATH,
    },
  },
  openGraph: { title: TITLE, description: DESCRIPTION, type: "article" },
};

export default async function GoetheA1HubPage() {
  const entries = await getEntriesByLevels(["A1"]);
  const jsonLd = buildDictHubJsonLd({
    entries,
    locale: "en",
    path: PATH,
    title: TITLE,
    description: DESCRIPTION,
    breadcrumb: [
      { name: "Home", item: "https://www.genauapp.io/" },
      { name: "Dictionary", item: "https://www.genauapp.io/dictionary" },
      { name: "Exams", item: "https://www.genauapp.io/dictionary/exams/goethe-a1" },
      { name: "Goethe A1" },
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
            <span className="uppercase">Exams</span>
            <span aria-hidden>·</span>
            <span className="uppercase text-fg-muted">Goethe A1</span>
          </nav>

          <div className="mb-5">
            <DictAppBanner locale="en" surface="exam-hub" />
          </div>

          <h1 className="font-sans font-bold text-[26px] sm:text-[32px] text-fg m-0 leading-tight">
            Goethe-Zertifikat A1 vocabulary list
          </h1>
          <p className="font-sans text-[13px] text-fg-muted mt-2 mb-5">
            Goethe-Institut · Start Deutsch 1 · CEFR A1 · {entries.length} words
          </p>

          <section
            className="rounded-2xl p-4 sm:p-5 mb-6"
            style={{
              background: "var(--surface-card)",
              border: "1px solid var(--border)",
            }}
          >
            <p className="font-sans text-[15px] text-fg m-0 leading-relaxed">
              Goethe-Zertifikat A1 (formerly Start Deutsch 1) is the Goethe-Institut's
              entry-level German exam. It is accepted for family reunification visas,
              Au Pair applications and German language course admissions. This list
              gathers {entries.length} A1-level verbs, nouns and adjectives in one
              mixed grid. Verb cards show Perfekt, noun cards show article and plural,
              adjective cards show Komparativ and Superlativ. Filter tabs let you drill
              into one type at a time.
            </p>
          </section>

          <DictHubViewTracker hubKind="exam" hubSlug="goethe-a1" locale="en" entriesCount={entries.length} />
          <ExamHub entries={entries} locale="en" hrefPrefix={WORD_PREFIX} hubSlug="goethe-a1" />

          <section
            className="rounded-2xl p-4 sm:p-5 mt-8"
            style={{
              background: "var(--surface-sunk)",
              border: "1px solid var(--border)",
            }}
          >
            <h2 className="font-sans font-bold text-[16px] text-fg m-0 mb-2">
              Exam format and focus areas
            </h2>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              Goethe A1 has four parts: Hören (listening, 20 min, three short
              subtasks), Lesen (reading, 25 min, three subtasks), Schreiben (writing,
              20 min, one form plus two short messages) and Sprechen (speaking, 15
              min, three tasks). Total about 80 minutes. Pass threshold 60 points on a
              100-point scale; each part is scored separately but a single aggregate
              score goes on the certificate.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              Vocabulary covers everyday situations: introducing yourself (Wie heißen
              Sie, Woher kommen Sie), family (Vater, Mutter, Kind), occupations,
              shopping (Supermarkt, Bäckerei, Euro), time (Uhrzeit, Wochentag),
              places (Bahnhof, Flughafen), food and drink. The speaking test has three
              tasks: introduce yourself (seven set questions), ask for and give
              information, make a request and respond.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0">
              The writing part has two sections: an official form to complete
              (Anmeldeformular, Reiseanmeldung and similar) and two short notes to a
              friend or family member. Notes open with Hallo/Liebe and close with a
              signature. Twenty to twenty-five new words a day, each used in a
              Präsens sentence, is enough preparation to pass A1.
            </p>
          </section>

          <section className="mt-6">
            <div
              className="font-sans font-bold text-[11px] uppercase text-fg-muted mb-2"
              style={{ letterSpacing: "0.5px" }}
            >
              More exam lists
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/dictionary/exams/goethe-b1"
                className="inline-flex items-center gap-1.5 font-sans font-semibold text-[13px] px-3 py-1.5 rounded-full no-underline text-fg"
                style={{
                  background: "var(--surface-card)",
                  border: "1px solid var(--border)",
                }}
              >
                Goethe B1
              </Link>
              <Link
                href="/dictionary/exams/dtz"
                className="inline-flex items-center gap-1.5 font-sans font-semibold text-[13px] px-3 py-1.5 rounded-full no-underline text-fg"
                style={{
                  background: "var(--surface-card)",
                  border: "1px solid var(--border)",
                }}
              >
                DTZ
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
