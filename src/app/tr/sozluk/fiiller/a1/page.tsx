import type { Metadata } from "next";
import Link from "next/link";
import { VerbHub, DictHubViewTracker } from "@/components/molecules/DictionaryHub";
import { DictAppBanner } from "@/components/molecules/Dictionary";
import { getEntriesByTypeAndLevel } from "@/lib/dictionary/data";
import { buildDictHubJsonLd } from "@/lib/seo/dictHubJsonLd";

/**
 * TR hub page for A1 verbs. Server-rendered list of every A1
 * verb in the DB, plus the client-side filter rail. Daily ISR so
 * new A1 verbs reach the hub without a redeploy.
 */

export const revalidate = 86400;

const PATH = "/tr/sozluk/fiiller/a1";
const WORD_PREFIX = "/tr/sozluk";
const TITLE = "A1 Almanca fiiller: Perfekt, Partizip II, Hilfsverb";
const DESCRIPTION =
  "A1 seviyesindeki Almanca fiillerin tam listesi. Her fiil için Perfekt formu, Hilfsverb (haben veya sein), Partizip II ve çeviri. Düzensiz, ayrılabilir ve modal fiiller filtreli.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: PATH,
    languages: {
      en: "/dictionary/verbs/a1",
      tr: PATH,
      "x-default": "/dictionary/verbs/a1",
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
    locale: "tr",
    path: PATH,
    title: TITLE,
    description: DESCRIPTION,
    breadcrumb: [
      { name: "Anasayfa", item: "https://www.genauapp.io/tr" },
      { name: "Sözlük", item: "https://www.genauapp.io/tr/sozluk" },
      { name: "Fiiller", item: "https://www.genauapp.io/tr/sozluk/fiiller/a1" },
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
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 flex-wrap font-sans text-[12px] text-fg-faint mb-3"
            style={{ letterSpacing: "0.4px" }}
          >
            <Link
              href="/tr/sozluk"
              className="uppercase no-underline hover:text-fg transition-colors"
            >
              Sözlük
            </Link>
            <span aria-hidden>·</span>
            <span className="uppercase">Fiiller</span>
            <span aria-hidden>·</span>
            <span className="uppercase text-fg-muted">A1</span>
          </nav>

          <div className="mb-5">
            <DictAppBanner locale="tr" surface="hub" />
          </div>

          {/* Hero */}
          <h1 className="font-sans font-bold text-[26px] sm:text-[32px] text-fg m-0 leading-tight">
            A1 Almanca fiiller
          </h1>
          <p className="font-sans text-[13px] text-fg-muted mt-2 mb-5">
            {entries.length} fiil · A1 seviyesi · Perfekt, Partizip II, Hilfsverb ile
          </p>

          <section
            className="rounded-2xl p-4 sm:p-5 mb-6"
            style={{
              background: "var(--surface-card)",
              border: "1px solid var(--border)",
            }}
          >
            <p className="font-sans text-[15px] text-fg m-0 leading-relaxed">
              A1 sınavına hazırlanırken karşına çıkacak en sık kullanılan {entries.length} Almanca
              fiil. Her birinin Präsens ve Präteritum çekimi, Perfekt formu, Partizip II ve
              örnek cümlesi burada. Fiile tıkla, tam kartı aç.
            </p>
          </section>

          {/* Filter + grid (client) */}
          <DictHubViewTracker hubKind="cefr" hubSlug="verbs-a1" locale="tr" entriesCount={entries.length} level="A1" wordType="verb" />
          <VerbHub entries={entries} locale="tr" hrefPrefix={WORD_PREFIX} hubSlug="verbs-a1" />

          {/* Pedagogical note */}
          <section
            className="rounded-2xl p-4 sm:p-5 mt-8"
            style={{
              background: "var(--surface-sunk)",
              border: "1px solid var(--border)",
            }}
          >
            <h2 className="font-sans font-bold text-[16px] text-fg m-0 mb-2">
              A1 fiillerde Hilfsverb nasıl seçilir?
            </h2>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              A1 fiillerin büyük çoğunluğu Perfekt zamanında haben yardımcı fiilini alır.
              Hareket bildiren fiiller (fahren, gehen, kommen, laufen, fliegen) ve durum
              değişikliği bildiren fiiller (aufstehen, einschlafen, aufwachen) sein kullanır.
              Bazı fiiller iki yardımcıyı da alabilir, anlam değişir: ich bin gefahren
              (araçla gittim), ich habe das Auto gefahren (arabayı sürdüm).
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              Ayrılabilir fiiller (anrufen, aufstehen, einkaufen) ön ekini cümlenin sonuna
              atar: Ich rufe meine Mutter an. Perfekt formunda ön ek partizipin başında kalır:
              hat angerufen.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0">
              Modal fiiller (können, müssen, wollen, sollen, dürfen, mögen) her zaman başka
              bir mastar fiille birlikte kullanılır: Ich kann Deutsch sprechen. Konuşmada
              Perfekt yerine Präteritum daha sık kullanılır: Ich konnte nicht kommen.
            </p>
          </section>

          {/* Cross-links */}
          <section className="mt-6">
            <div
              className="font-sans font-bold text-[11px] uppercase text-fg-muted mb-2"
              style={{ letterSpacing: "0.5px" }}
            >
              Diğer listeler
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/tr/sozluk/fiiller/a2"
                className="inline-flex items-center gap-1.5 font-sans font-semibold text-[13px] px-3 py-1.5 rounded-full no-underline text-fg"
                style={{
                  background: "var(--surface-card)",
                  border: "1px solid var(--border)",
                }}
              >
                A2 fiiller
              </Link>
              <Link
                href="/tr/sozluk/isimler/a1"
                className="inline-flex items-center gap-1.5 font-sans font-semibold text-[13px] px-3 py-1.5 rounded-full no-underline text-fg"
                style={{
                  background: "var(--surface-card)",
                  border: "1px solid var(--border)",
                }}
              >
                A1 isimler
              </Link>
              <Link
                href="/tr/sozluk"
                className="inline-flex items-center gap-1.5 font-sans font-semibold text-[13px] px-3 py-1.5 rounded-full no-underline text-fg"
                style={{
                  background: "var(--surface-card)",
                  border: "1px solid var(--border)",
                }}
              >
                Tüm sözlük
              </Link>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
