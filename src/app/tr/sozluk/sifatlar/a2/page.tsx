import type { Metadata } from "next";
import Link from "next/link";
import { AdjectiveHub, DictHubViewTracker } from "@/components/molecules/DictionaryHub";
import { DictAppBanner } from "@/components/molecules/Dictionary";
import { getEntriesByTypeAndLevel } from "@/lib/dictionary/data";
import { buildDictHubJsonLd } from "@/lib/seo/dictHubJsonLd";

/** TR hub page for A2 adjectives. */
export const revalidate = 86400;

const PATH = "/tr/sozluk/sifatlar/a2";
const WORD_PREFIX = "/tr/sozluk";
const TITLE = "A2 Almanca sıfatlar: Komparativ, Superlativ, deklinasyon";
const DESCRIPTION =
  "A2 seviyesindeki Almanca sıfatların tam listesi. Her sıfat için Komparativ, Superlativ, zayıf çekim tablosu ve Türkçe çeviri. Kuralsız karşılaştırma yapan sıfatlar filtreli.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: PATH,
    languages: {
      en: "/dictionary/adjectives/a2",
      tr: PATH,
      "x-default": "/dictionary/adjectives/a2",
    },
  },
  openGraph: { title: TITLE, description: DESCRIPTION, type: "article" },
};

export default async function A2AdjectivesHubPage() {
  const entries = await getEntriesByTypeAndLevel("adjective", "A2");
  const jsonLd = buildDictHubJsonLd({
    entries,
    locale: "tr",
    path: PATH,
    title: TITLE,
    description: DESCRIPTION,
    breadcrumb: [
      { name: "Anasayfa", item: "https://www.genauapp.io/tr" },
      { name: "Sözlük", item: "https://www.genauapp.io/tr/sozluk" },
      { name: "Sıfatlar", item: "https://www.genauapp.io/tr/sozluk/sifatlar/a2" },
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
            <span className="uppercase">Sıfatlar</span>
            <span aria-hidden>·</span>
            <span className="uppercase text-fg-muted">A2</span>
          </nav>

          <div className="mb-5">
            <DictAppBanner locale="tr" surface="hub" />
          </div>

          <h1 className="font-sans font-bold text-[26px] sm:text-[32px] text-fg m-0 leading-tight">
            A2 Almanca sıfatlar
          </h1>
          <p className="font-sans text-[13px] text-fg-muted mt-2 mb-5">
            {entries.length} sıfat · A2 seviyesi · Komparativ, Superlativ, zayıf çekim
          </p>

          <section
            className="rounded-2xl p-4 sm:p-5 mb-6"
            style={{
              background: "var(--surface-card)",
              border: "1px solid var(--border)",
            }}
          >
            <p className="font-sans text-[15px] text-fg m-0 leading-relaxed">
              A2 seviyesinde eklenen {entries.length} Almanca sıfat. Duygusal
              betimlemeler (glücklich, traurig, zufrieden), kalite sıfatları (bequem,
              praktisch) ve soyut tanımlamalar (wichtig, möglich) bu seviyede ağırlıkla
              gelir. Her sıfat için karşılaştırma formları, zayıf çekim tablosu ve örnek
              cümle burada.
            </p>
          </section>

          <DictHubViewTracker hubKind="cefr" hubSlug="adjectives-a2" locale="tr" entriesCount={entries.length} level="A2" wordType="adjective" />
          <AdjectiveHub entries={entries} locale="tr" hrefPrefix={WORD_PREFIX} hubSlug="adjectives-a2" />

          <section
            className="rounded-2xl p-4 sm:p-5 mt-8"
            style={{
              background: "var(--surface-sunk)",
              border: "1px solid var(--border)",
            }}
          >
            <h2 className="font-sans font-bold text-[16px] text-fg m-0 mb-2">
              A2 sıfatlarda uzun eklerin karşılaştırması
            </h2>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              A2'de karşına çıkan sıfatların büyük bölümü çok heceli olur (glücklich,
              interessant, wichtig). Çok heceli sıfatlarda Umlaut ağırlıklı olmaz, sadece
              düz -er ve -(e)st eki eklenir: wichtig → wichtiger → am wichtigsten.
              Sıfat -e, -el, -er veya -en ile bitiyorsa Komparativ'da bir sessiz
              harf düşer: teuer → teurer, dunkel → dunkler.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              Superlativ'da -t, -s, -z, -ß ile biten sıfatlar araya -e alır: kurz → am
              kürzesten, heiß → am heißesten, süß → am süßesten. Bu kural A2 listesinde
              sık uygulanır çünkü yeni eklenen sıfatların önemli bir kısmı bu seslerle
              biter.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0">
              Yüklem olarak kullanılan sıfatlar çekim almaz: Der Mann ist groß. Ama
              isimden önce geldiğinde dört halli zayıf çekim tablosuna girer. Her
              kelime kartında bu tablo komple açılır.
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
                href="/tr/sozluk/sifatlar/a1"
                className="inline-flex items-center gap-1.5 font-sans font-semibold text-[13px] px-3 py-1.5 rounded-full no-underline text-fg"
                style={{
                  background: "var(--surface-card)",
                  border: "1px solid var(--border)",
                }}
              >
                A1 sıfatlar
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
                href="/tr/sozluk/isimler/a2"
                className="inline-flex items-center gap-1.5 font-sans font-semibold text-[13px] px-3 py-1.5 rounded-full no-underline text-fg"
                style={{
                  background: "var(--surface-card)",
                  border: "1px solid var(--border)",
                }}
              >
                A2 isimler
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
