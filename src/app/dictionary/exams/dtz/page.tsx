import type { Metadata } from "next";
import Link from "next/link";
import { ExamHub, DictHubViewTracker } from "@/components/molecules/DictionaryHub";
import { DictAppBanner } from "@/components/molecules/Dictionary";
import { getEntriesByLevels } from "@/lib/dictionary/data";
import { buildDictHubJsonLd } from "@/lib/seo/dictHubJsonLd";

/** EN hub page for DTZ exam vocabulary. */
export const revalidate = 86400;

const PATH = "/dictionary/exams/dtz";
const WORD_PREFIX = "/dictionary";
const TITLE = "DTZ vocabulary list: Deutsch-Test für Zuwanderer A2-B1";
const DESCRIPTION =
  "DTZ (Deutsch-Test für Zuwanderer) German vocabulary list. A2 to B1 verbs, nouns and adjectives mixed. Words most common across Hören, Lesen, Schreiben and Sprechen with English translation and grammar.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: PATH,
    languages: {
      en: PATH,
      tr: "/tr/sozluk/sinavlar/dtz",
      "x-default": PATH,
    },
  },
  openGraph: { title: TITLE, description: DESCRIPTION, type: "article" },
};

export default async function DTZHubPage() {
  const entries = await getEntriesByLevels(["A2", "B1"]);
  const jsonLd = buildDictHubJsonLd({
    entries,
    locale: "en",
    path: PATH,
    title: TITLE,
    description: DESCRIPTION,
    breadcrumb: [
      { name: "Home", item: "https://www.genauapp.io/" },
      { name: "Dictionary", item: "https://www.genauapp.io/dictionary" },
      { name: "Exams", item: "https://www.genauapp.io/dictionary/exams/dtz" },
      { name: "DTZ" },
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
            <span className="uppercase text-fg-muted">DTZ</span>
          </nav>

          <div className="mb-5">
            <DictAppBanner locale="en" surface="exam-hub" />
          </div>

          <h1 className="font-sans font-bold text-[26px] sm:text-[32px] text-fg m-0 leading-tight">
            DTZ vocabulary list
          </h1>
          <p className="font-sans text-[13px] text-fg-muted mt-2 mb-5">
            Deutsch-Test für Zuwanderer · A2-B1 · {entries.length} words
          </p>

          <section
            className="rounded-2xl p-4 sm:p-5 mb-6"
            style={{
              background: "var(--surface-card)",
              border: "1px solid var(--border)",
            }}
          >
            <p className="font-sans text-[15px] text-fg m-0 leading-relaxed">
              DTZ (Deutsch-Test für Zuwanderer) is the final exam of Germany's
              integration course, taken by immigrants after their government-funded
              German lessons. Administered by BAMF, it certifies A2 or B1 per skill.
              B1 across all four skills is the threshold for Einbürgerung
              (naturalisation). This list mixes verbs, nouns and adjectives from A2
              and B1: verb cards show Perfekt, noun cards show article and plural,
              adjective cards show Komparativ and Superlativ.
            </p>
          </section>

          <DictHubViewTracker hubKind="exam" hubSlug="dtz" locale="en" entriesCount={entries.length} />
          <ExamHub entries={entries} locale="en" hrefPrefix={WORD_PREFIX} hubSlug="dtz" />

          <section
            className="rounded-2xl p-4 sm:p-5 mt-8"
            style={{
              background: "var(--surface-sunk)",
              border: "1px solid var(--border)",
            }}
          >
            <h2 className="font-sans font-bold text-[16px] text-fg m-0 mb-2">
              Exam format and what to prepare
            </h2>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              DTZ has four parts: Hören (listening, 20 min, four subtasks), Lesen
              (reading, 45 min, five subtasks), Schriftlicher Ausdruck (writing, 30
              min, one letter) and Mündliche Prüfung (speaking, 15 min, three tasks).
              Each part is scored separately as A2 or B1; the certificate lists which
              level you reached in each. Full B1 requires B1 in all four parts.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              Vocabulary is built around daily life: job applications, rental
              contracts, doctor's appointments, your child's school, Ausländerbehörde
              paperwork, Jobcenter processes. Expect verbs like anmelden, beantragen,
              kündigen, unterschreiben; nouns like Antrag, Bescheinigung, Rechnung,
              Vertrag; adjectives like schriftlich, verfügbar, zuständig.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0">
              The writing task is a letter with a strict format: Anrede (Sehr geehrte
              Damen und Herren), opening sentence, situation, request or reply,
              Grußformel (Mit freundlichen Grüßen). Speaking has three tasks:
              introduce yourself, describe a picture, plan something with your
              partner. Thirty to forty new words a day, each drilled with its Perfekt
              form in a sample sentence, is the routine that moves scores fastest.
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
