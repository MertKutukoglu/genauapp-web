import type { Metadata } from "next";
import Link from "next/link";
import { AdjectiveHub, DictHubViewTracker } from "@/components/molecules/DictionaryHub";
import { DictAppBanner } from "@/components/molecules/Dictionary";
import { getEntriesByTypeAndLevel } from "@/lib/dictionary/data";
import { buildDictHubJsonLd } from "@/lib/seo/dictHubJsonLd";

/** TR hub page for A1 adjectives. */
export const revalidate = 86400;

const PATH = "/tr/sozluk/sifatlar/a1";
const WORD_PREFIX = "/tr/sozluk";
const TITLE = "A1 Almanca sıfatlar: Komparativ, Superlativ, deklinasyon";
const DESCRIPTION =
  "A1 seviyesindeki Almanca sıfatların tam listesi. Her sıfat için Komparativ, Superlativ, zayıf çekim tablosu ve Türkçe çeviri. Kuralsız karşılaştırma yapan sıfatlar filtreli.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: PATH,
    languages: {
      en: "/dictionary/adjectives/a1",
      tr: PATH,
      "x-default": "/dictionary/adjectives/a1",
    },
  },
  openGraph: { title: TITLE, description: DESCRIPTION, type: "article" },
};

export default async function A1AdjectivesHubPage() {
  const entries = await getEntriesByTypeAndLevel("adjective", "A1");
  const jsonLd = buildDictHubJsonLd({
    entries,
    locale: "tr",
    path: PATH,
    title: TITLE,
    description: DESCRIPTION,
    breadcrumb: [
      { name: "Anasayfa", item: "https://www.genauapp.io/tr" },
      { name: "Sözlük", item: "https://www.genauapp.io/tr/sozluk" },
      { name: "Sıfatlar", item: "https://www.genauapp.io/tr/sozluk/sifatlar/a1" },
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
              href="/tr/sozluk"
              className="uppercase no-underline hover:text-fg transition-colors"
            >
              Sözlük
            </Link>
            <span aria-hidden>·</span>
            <span className="uppercase">Sıfatlar</span>
            <span aria-hidden>·</span>
            <span className="uppercase text-fg-muted">A1</span>
          </nav>

          <div className="mb-5">
            <DictAppBanner locale="tr" surface="hub" />
          </div>

          <h1 className="font-sans font-bold text-[26px] sm:text-[32px] text-fg m-0 leading-tight">
            A1 Almanca sıfatlar
          </h1>
          <p className="font-sans text-[13px] text-fg-muted mt-2 mb-5">
            {entries.length} sıfat · A1 seviyesi · Komparativ, Superlativ, zayıf çekim
          </p>

          <section
            className="rounded-2xl p-4 sm:p-5 mb-6"
            style={{
              background: "var(--surface-card)",
              border: "1px solid var(--border)",
            }}
          >
            <p className="font-sans text-[15px] text-fg m-0 leading-relaxed">
              A1 sınavına hazırlanırken karşına çıkacak en sık kullanılan {entries.length}
              Almanca sıfat. Her sıfat için karşılaştırma formları (Komparativ, Superlativ),
              zayıf çekim tablosu (der/die/das artikelinden sonra) ve örnek cümle burada.
              Kuralsız karşılaştırma yapan sıfatlar (gut, viel, hoch, nah) ayrıca etiketli.
            </p>
          </section>

          <DictHubViewTracker hubKind="cefr" hubSlug="adjectives-a1" locale="tr" entriesCount={entries.length} level="A1" wordType="adjective" />
          <AdjectiveHub entries={entries} locale="tr" hrefPrefix={WORD_PREFIX} hubSlug="adjectives-a1" />

          <section
            className="rounded-2xl p-4 sm:p-5 mt-8"
            style={{
              background: "var(--surface-sunk)",
              border: "1px solid var(--border)",
            }}
          >
            <h2 className="font-sans font-bold text-[16px] text-fg m-0 mb-2">
              A1 sıfatlarda karşılaştırma ve çekim
            </h2>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              Almanca sıfat karşılaştırması üç basamaklıdır: Positiv (groß), Komparativ
              (größer), Superlativ (am größten). Kurallı sıfatlar Komparativ'da -er,
              Superlativ'da -(e)st eki alır. Tek heceli sıfatların çoğu aynı zamanda
              Umlaut alır: alt → älter, groß → größer, jung → jünger.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              Birkaç A1 sıfatı tamamen kuralsız karşılaştırır: gut → besser → am besten,
              viel → mehr → am meisten, hoch → höher → am höchsten, nah → näher → am
              nächsten. Bu dört kelime ezbere bilinmeli, listede Kuralsız etiketiyle
              işaretli.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0">
              Sıfat bir isimden önce geldiğinde çekim alır. Zayıf çekim (listede her
              kartta tablosu açık) belirli artikelden sonra uygulanır: der große Mann,
              die große Frau, das große Haus. Belirli artikelsiz (ein büyük Mann) veya
              artikelsiz (großer Mann) kullanımlar ileriki seviyede güçlü ve karışık
              çekim olarak eklenecek.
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
                href="/tr/sozluk/fiiller/a1"
                className="inline-flex items-center gap-1.5 font-sans font-semibold text-[13px] px-3 py-1.5 rounded-full no-underline text-fg"
                style={{
                  background: "var(--surface-card)",
                  border: "1px solid var(--border)",
                }}
              >
                A1 fiiller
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
