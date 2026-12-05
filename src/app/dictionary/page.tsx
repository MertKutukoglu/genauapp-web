import type { Metadata } from "next";
import {
  DictionarySearch,
  DictionaryStats,
  WordOfTheDay,
  PopularList,
  ComingSoonBanner,
  TranslationLangProvider,
  TranslationLangToggle,
} from "@/components/molecules/Dictionary";
import {
  getTopEntries,
  getDictionaryStats,
  getWordOfTheDay,
} from "@/lib/dictionary/data";

export const metadata: Metadata = {
  // Root layout appends " · GenauApp" via the title template.
  title: "German Dictionary · Articles, grammar, examples",
  description:
    "German dictionary for learners: articles, declension, conjugation, example sentences. Type in German, English or Turkish and get the word card.",
  alternates: {
    canonical: "/dictionary",
    languages: {
      en: "/dictionary",
      tr: "/tr/sozluk",
      "x-default": "/dictionary",
    },
  },
};

/**
 * ISR cache lifetime, 24 hours. The dict_entries dataset changes
 * slowly (new word batches, not continuous edits), so a daily
 * revalidate is enough and keeps per-cache-miss egress down to a
 * handful of small queries. See GenauApp_Web_FastOriginTransfer_Diagnosis.md.
 */
export const revalidate = 86400;

export default async function DictionaryLandingPage() {
  // Only pull what the landing actually renders: 6 Popular cards, the
  // stat chip counts, and one Word of the Day. The old getAllEntries()
  // call pulled ~4600 rows (~55 MB) for this same page.
  const [entries, stats, wotd] = await Promise.all([
    getTopEntries(6),
    getDictionaryStats(),
    getWordOfTheDay(),
  ]);
  return (
    <TranslationLangProvider initialValue="en">
      <main className="min-h-screen pb-24">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h1
              className="font-sans font-semibold text-[12px] uppercase text-fg-faint m-0"
              style={{ letterSpacing: "0.6px" }}
            >
              Dictionary
            </h1>
            <TranslationLangToggle />
          </div>

          <DictionarySearch
            locale="en"
            hrefPrefix="/dictionary"
            emptyState={
              // No negative margin on the first child: the browse
              // collapse wrapper has overflow:hidden (so the fade
              // animation works), which was clipping the top of
              // the stat chips. Stats sit at the natural start of
              // the empty state block.
              <div className="flex flex-col gap-8">
                <DictionaryStats
                  wordCount={stats.wordCount}
                  exampleCount={stats.exampleCount}
                  ruleCount={stats.ruleCount}
                  locale="en"
                />
                {wotd ? (
                  <WordOfTheDay
                    entry={wotd}
                    locale="en"
                    hrefPrefix="/dictionary"
                  />
                ) : null}
                <PopularList
                  entries={entries}
                  locale="en"
                  hrefPrefix="/dictionary"
                />
                <ComingSoonBanner locale="en" />
              </div>
            }
          />
        </div>
      </main>
    </TranslationLangProvider>
  );
}
