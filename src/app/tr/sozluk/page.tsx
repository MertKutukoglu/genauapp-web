import type { Metadata } from "next";
import {
  DictionarySearch,
  DictionaryStats,
  WordOfTheDay,
  PopularList,
  ComingSoonBanner,
  DictAppBanner,
  HubExplorer,
} from "@/components/molecules/Dictionary";
import {
  getTopEntries,
  getDictionaryStats,
  getWordOfTheDay,
  getHubCounts,
} from "@/lib/dictionary/data";

export const metadata: Metadata = {
  // Root layout appends " · GenauApp" via the title template.
  title: "Almanca Sözlük · Artikel, çekim, örnek cümle",
  description:
    "Almanca öğrenenler için sözlük: artikel, çekim, konjugasyon, örnek cümle. Almanca, Türkçe veya İngilizce yaz, kelime kartını gör.",
  alternates: {
    canonical: "/tr/sozluk",
    languages: {
      en: "/dictionary",
      tr: "/tr/sozluk",
      "x-default": "/dictionary",
    },
  },
};

/**
 * ISR cache lifetime, 24 hours. The dict_entries dataset changes
 * slowly, so a daily revalidate is enough and keeps per-cache-miss
 * egress down. See GenauApp_Web_FastOriginTransfer_Diagnosis.md.
 */
export const revalidate = 86400;

export default async function SozlukLandingPage() {
  // Only pull what the landing renders (6 Popular + stats + WOTD).
  // Previously called getAllEntries(), which pulled ~55 MB per cache
  // miss to show a 6-card carousel.
  const [entries, stats, wotd, hubCounts] = await Promise.all([
    getTopEntries(6),
    getDictionaryStats(),
    getWordOfTheDay(),
    getHubCounts(),
  ]);
  return (
    <main className="min-h-screen pb-24">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        <div className="mb-6">
          <DictAppBanner locale="tr" surface="landing" />
        </div>

        <div className="mb-4">
          <h1
            className="font-sans font-semibold text-[12px] uppercase text-fg-faint m-0"
            style={{ letterSpacing: "0.6px" }}
          >
            Sözlük
          </h1>
        </div>

        <DictionarySearch
          locale="tr"
          hrefPrefix="/tr/sozluk"
          emptyState={
            <div className="flex flex-col gap-8">
              <DictionaryStats
                wordCount={stats.wordCount}
                exampleCount={stats.exampleCount}
                ruleCount={stats.ruleCount}
                locale="tr"
              />
              {wotd ? (
                <WordOfTheDay
                  entry={wotd}
                  locale="tr"
                  hrefPrefix="/tr/sozluk"
                />
              ) : null}
              <PopularList
                entries={entries}
                locale="tr"
                hrefPrefix="/tr/sozluk"
              />
              <HubExplorer counts={hubCounts} locale="tr" />
              <ComingSoonBanner locale="tr" />
            </div>
          }
        />
      </div>
    </main>
  );
}
