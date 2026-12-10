import type { Metadata } from "next";
import Link from "next/link";
import { ExamHub, DictHubViewTracker } from "@/components/molecules/DictionaryHub";
import { DictAppBanner } from "@/components/molecules/Dictionary";
import { getEntriesByLevels } from "@/lib/dictionary/data";
import { buildDictHubJsonLd } from "@/lib/seo/dictHubJsonLd";

/** EN hub page for telc Deutsch B1 exam vocabulary. */
export const revalidate = 86400;

const PATH = "/dictionary/exams/telc-b1";
const WORD_PREFIX = "/dictionary";
const TITLE = "telc B1 vocabulary list: telc Deutsch B1 exam words";
const DESCRIPTION =
  "telc Deutsch B1 German vocabulary list. B1-level verbs, nouns and adjectives mixed. Words most common across Leseverstehen, Hörverstehen, Schreiben and Sprechen with English translation and grammar.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: PATH,
    languages: {
      en: PATH,
      tr: "/tr/sozluk/sinavlar/telc-b1",
      "x-default": PATH,
    },
  },
  openGraph: { title: TITLE, description: DESCRIPTION, type: "article" },
};

export default async function TelcB1HubPage() {
  const entries = await getEntriesByLevels(["B1"]);
  const jsonLd = buildDictHubJsonLd({
    entries,
    locale: "en",
    path: PATH,
    title: TITLE,
    description: DESCRIPTION,
    breadcrumb: [
      { name: "Home", item: "https://www.genauapp.io/" },
      { name: "Dictionary", item: "https://www.genauapp.io/dictionary" },
      { name: "Exams", item: "https://www.genauapp.io/dictionary/exams/telc-b1" },
      { name: "telc B1" },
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
            <span className="uppercase text-fg-muted">telc B1</span>
          </nav>

          <div className="mb-5">
            <DictAppBanner locale="en" surface="exam-hub" />
          </div>

          <h1 className="font-sans font-bold text-[26px] sm:text-[32px] text-fg m-0 leading-tight">
            telc Deutsch B1 vocabulary list
          </h1>
          <p className="font-sans text-[13px] text-fg-muted mt-2 mb-5">
            telc gGmbH · CEFR B1 · {entries.length} words
          </p>

          <section
            className="rounded-2xl p-4 sm:p-5 mb-6"
            style={{
              background: "var(--surface-card)",
              border: "1px solid var(--border)",
            }}
          >
            <p className="font-sans text-[15px] text-fg m-0 leading-relaxed">
              telc Deutsch B1 is a CEFR-aligned German certificate run by telc gGmbH
              out of Frankfurt, widely accepted across Europe including universities in
              Germany, Austria and Switzerland. This list collects {entries.length}
              B1-level verbs, nouns and adjectives in one mixed grid. Verb cards show
              Perfekt, noun cards show article and plural, adjective cards show
              Komparativ and Superlativ. Use the filter tabs to drill into one type at
              a time.
            </p>
          </section>

          <DictHubViewTracker hubKind="exam" hubSlug="telc-b1" locale="en" entriesCount={entries.length} />
          <ExamHub entries={entries} locale="en" hrefPrefix={WORD_PREFIX} hubSlug="telc-b1" />

          <section
            className="rounded-2xl p-4 sm:p-5 mt-8"
            style={{
              background: "var(--surface-sunk)",
              border: "1px solid var(--border)",
            }}
          >
            <h2 className="font-sans font-bold text-[16px] text-fg m-0 mb-2">
              Exam format and scoring
            </h2>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              telc B1 has two parts. Written exam, 150 minutes: Leseverstehen (reading,
              90 minutes, three subtasks plus the Sprachbausteine grammar section),
              Hörverstehen (listening, 30 minutes, three subtasks) and Schreiben
              (writing, 30 minutes, one semi-formal letter). Oral exam, 15 minutes,
              usually in pairs: introduction, discussion of a topic, planning
              something together.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              Max score 300, pass threshold 180. Written and oral are scored
              separately; both must reach about 60%. If one part fails,
              Wiederholerregelung lets you resit only that part, not both.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0">
              Sprachbausteine is where most candidates lose points: 20 questions on
              conjunctions, prepositions, reflexive pronouns, modal verb conjugation.
              Learning each verb with its preposition (warten auf, sich kümmern um,
              denken an) is the single biggest lever on this section. The written
              letter follows a strict format: three-paragraph structure (intro, body,
              close) and "Mit freundlichen Grüßen" sign-off.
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
