import type { Metadata } from "next";
import Link from "next/link";
import { NounHub, DictHubViewTracker } from "@/components/molecules/DictionaryHub";
import { DictAppBanner } from "@/components/molecules/Dictionary";
import { getEntriesByTypeAndLevel } from "@/lib/dictionary/data";
import { buildDictHubJsonLd } from "@/lib/seo/dictHubJsonLd";

/** TR hub page for A2 nouns. */
export const revalidate = 86400;

const PATH = "/tr/sozluk/isimler/a2";
const WORD_PREFIX = "/tr/sozluk";
const TITLE = "A2 Almanca isimler: artikel, çoğul, deklinasyon";
const DESCRIPTION =
  "A2 seviyesindeki Almanca isimlerin tam listesi. Her isim için artikel, çoğul, dört halli deklinasyon ve Türkçe çeviri. Birleşik isimler ve n-Deklination alan isimler filtreli.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: PATH,
    languages: {
      en: "/dictionary/nouns/a2",
      tr: PATH,
      "x-default": "/dictionary/nouns/a2",
    },
  },
  openGraph: { title: TITLE, description: DESCRIPTION, type: "article" },
};

export default async function A2NounsHubPage() {
  const entries = await getEntriesByTypeAndLevel("noun", "A2");
  const jsonLd = buildDictHubJsonLd({
    entries,
    locale: "tr",
    path: PATH,
    title: TITLE,
    description: DESCRIPTION,
    breadcrumb: [
      { name: "Anasayfa", item: "https://www.genauapp.io/tr" },
      { name: "Sözlük", item: "https://www.genauapp.io/tr/sozluk" },
      { name: "İsimler", item: "https://www.genauapp.io/tr/sozluk/isimler/a2" },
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
              href="/tr/sozluk"
              className="uppercase no-underline hover:text-fg transition-colors"
            >
              Sözlük
            </Link>
            <span aria-hidden>·</span>
            <span className="uppercase">İsimler</span>
            <span aria-hidden>·</span>
            <span className="uppercase text-fg-muted">A2</span>
          </nav>

          <div className="mb-5">
            <DictAppBanner locale="tr" surface="hub" />
          </div>

          <h1 className="font-sans font-bold text-[26px] sm:text-[32px] text-fg m-0 leading-tight">
            A2 Almanca isimler
          </h1>
          <p className="font-sans text-[13px] text-fg-muted mt-2 mb-5">
            {entries.length} isim · A2 seviyesi · artikel, çoğul, deklinasyon
          </p>

          <section
            className="rounded-2xl p-4 sm:p-5 mb-6"
            style={{
              background: "var(--surface-card)",
              border: "1px solid var(--border)",
            }}
          >
            <p className="font-sans text-[15px] text-fg m-0 leading-relaxed">
              A2 seviyesinde eklenen {entries.length} Almanca isim. Birleşik isimler
              (Hausaufgabe, Kindergarten), soyut kavramlar (Freundschaft, Wohnung) ve
              meslek adları bu seviyede listeyi büyütür. Her isim için artikel, çoğul,
              dört halli deklinasyon ve örnek cümle. Karta tıkla, tam kartı aç.
            </p>
          </section>

          <DictHubViewTracker hubKind="cefr" hubSlug="nouns-a2" locale="tr" entriesCount={entries.length} level="A2" wordType="noun" />
          <NounHub entries={entries} locale="tr" hrefPrefix={WORD_PREFIX} hubSlug="nouns-a2" />

          <section
            className="rounded-2xl p-4 sm:p-5 mt-8"
            style={{
              background: "var(--surface-sunk)",
              border: "1px solid var(--border)",
            }}
          >
            <h2 className="font-sans font-bold text-[16px] text-fg m-0 mb-2">
              A2 isimlerde birleşik isim mantığı ve soyut ekler
            </h2>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              Almanca birleşik isimlerde artikel her zaman son kelimenin artikelidir.
              die Hausaufgabe: die, çünkü Aufgabe die alır. der Kindergarten: der,
              çünkü Garten der alır. Bu kural pratikte çok kolaylaştırır, uzun bir
              birleşik ismi görünce son parçasına bakmak yeter.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              A2 seviyesinde soyut isim eklerinin tanınması önem kazanır. -ung, -heit,
              -keit, -schaft, -ion, -tät ile biten isimler neredeyse her zaman die alır:
              die Wohnung, die Freundschaft, die Universität, die Freiheit. -chen ve
              -lein eki küçültme yapar ve her zaman das alır: das Mädchen (kız), das
              Büchlein (kitapçık), Umlaut da getirir (Buch → Büchlein).
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0">
              Deklinasyon tablosu Nominativ, Akkusativ, Dativ, Genitiv dört hali
              kapsar. Dativ çoğul her zaman -n alır (die Häuser → den Häusern);
              Genitiv eril ve nötr tekilde -(e)s alır (das Buch → des Buches). Bu iki
              kural listede her ismi etkiler.
            </p>
          </section>

          <section className="mt-6">
            <div
              className="font-sans font-bold text-[11px] uppercase text-fg-muted mb-2"
              style={{ letterSpacing: "0.5px" }}
            >
              Diğer listeler
            </div>
            <div className="flex flex-wrap gap-2">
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
