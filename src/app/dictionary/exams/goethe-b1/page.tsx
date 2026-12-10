import type { Metadata } from "next";
import Link from "next/link";
import { ExamHub, DictHubViewTracker } from "@/components/molecules/DictionaryHub";
import { DictAppBanner } from "@/components/molecules/Dictionary";
import { getEntriesByLevels } from "@/lib/dictionary/data";
import { buildDictHubJsonLd } from "@/lib/seo/dictHubJsonLd";

/** EN hub page for Goethe-Zertifikat B1 vocabulary. */
export const revalidate = 86400;

const PATH = "/dictionary/exams/goethe-b1";
const WORD_PREFIX = "/dictionary";
const TITLE = "Goethe B1 vocabulary list: Zertifikat B1 exam words";
const DESCRIPTION =
  "Goethe-Zertifikat B1 German vocabulary list. B1-level verbs, nouns and adjectives mixed. Words most common across the modular Lesen, Hören, Schreiben, Sprechen sections with English translation and grammar.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: PATH,
    languages: {
      en: PATH,
      tr: "/tr/sozluk/sinavlar/goethe-b1",
      "x-default": PATH,
    },
  },
  openGraph: { title: TITLE, description: DESCRIPTION, type: "article" },
};

export default async function GoetheB1HubPage() {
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
      { name: "Exams", item: "https://www.genauapp.io/dictionary/exams/goethe-b1" },
      { name: "Goethe B1" },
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
            <span className="uppercase text-fg-muted">Goethe B1</span>
          </nav>

          <div className="mb-5">
            <DictAppBanner locale="en" surface="exam-hub" />
          </div>

          <h1 className="font-sans font-bold text-[26px] sm:text-[32px] text-fg m-0 leading-tight">
            Goethe-Zertifikat B1 vocabulary list
          </h1>
          <p className="font-sans text-[13px] text-fg-muted mt-2 mb-5">
            Goethe-Institut · CEFR B1 · modular exam · {entries.length} words
          </p>

          <section
            className="rounded-2xl p-4 sm:p-5 mb-6"
            style={{
              background: "var(--surface-card)",
              border: "1px solid var(--border)",
            }}
          >
            <p className="font-sans text-[15px] text-fg m-0 leading-relaxed">
              Goethe-Zertifikat B1 certifies the independent-user level of German.
              Its biggest draw is its modular structure: Lesen, Hören, Schreiben and
              Sprechen can each be taken and passed on separate dates. This list holds
              {entries.length} B1-level verbs, nouns and adjectives in one mixed grid.
              Verb cards show Perfekt, noun cards show article and plural, adjective
              cards show Komparativ and Superlativ.
            </p>
          </section>

          <DictHubViewTracker hubKind="exam" hubSlug="goethe-b1" locale="en" entriesCount={entries.length} />
          <ExamHub entries={entries} locale="en" hrefPrefix={WORD_PREFIX} hubSlug="goethe-b1" />

          <section
            className="rounded-2xl p-4 sm:p-5 mt-8"
            style={{
              background: "var(--surface-sunk)",
              border: "1px solid var(--border)",
            }}
          >
            <h2 className="font-sans font-bold text-[16px] text-fg m-0 mb-2">
              Modular format, scoring and prep tips
            </h2>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              Goethe B1 has four modules, each with its own registration, exam day
              and certificate: Lesen (reading, 65 min, five subtasks), Hören
              (listening, 40 min, four subtasks), Schreiben (writing, 60 min, three
              tasks: forum reply, semi-formal email, formal complaint) and Sprechen
              (speaking, 15 min, three tasks, in pairs). Each module is scored out of
              100; 60 points is a pass. Take all four on the same day or spread them
              across months.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              German universities, Berufsanerkennung for regulated professions and
              most German employers look for a B1 certificate. Goethe B1 is also
              accepted in lieu of DTZ for German citizenship. Certificates don't
              expire.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0">
              Schreiben asks for three distinct voices: the forum reply is
              conversational (Hallo, ich denke...), the semi-formal email is warm
              (Liebe Frau...), the formal complaint is tight and structured (Sehr
              geehrte Damen und Herren). Memorising the opening and closing templates
              for each one lifts the writing score quickly. For the Sprechen
              Kurzvortrag (short talk), a three-paragraph frame works for most
              prompts: what I do, how it's done in my country, pros and cons.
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
                href="/dictionary/exams/telc-b1"
                className="inline-flex items-center gap-1.5 font-sans font-semibold text-[13px] px-3 py-1.5 rounded-full no-underline text-fg"
                style={{
                  background: "var(--surface-card)",
                  border: "1px solid var(--border)",
                }}
              >
                telc B1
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
                href="/dictionary/exams/goethe-a1"
                className="inline-flex items-center gap-1.5 font-sans font-semibold text-[13px] px-3 py-1.5 rounded-full no-underline text-fg"
                style={{
                  background: "var(--surface-card)",
                  border: "1px solid var(--border)",
                }}
              >
                Goethe A1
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
