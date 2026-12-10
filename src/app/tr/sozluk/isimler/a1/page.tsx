import type { Metadata } from "next";
import Link from "next/link";
import { NounHub, DictHubViewTracker } from "@/components/molecules/DictionaryHub";
import { DictAppBanner } from "@/components/molecules/Dictionary";
import { getEntriesByTypeAndLevel } from "@/lib/dictionary/data";
import { buildDictHubJsonLd } from "@/lib/seo/dictHubJsonLd";

/** TR hub page for A1 nouns. */
export const revalidate = 86400;

const PATH = "/tr/sozluk/isimler/a1";
const WORD_PREFIX = "/tr/sozluk";
const TITLE = "A1 Almanca isimler: artikel, çoğul, deklinasyon";
const DESCRIPTION =
  "A1 seviyesindeki Almanca isimlerin tam listesi. Her isim için artikel (der, die, das), çoğul formu, deklinasyon tablosu ve Türkçe çeviri. n-Deklination alan isimler ayrı filtreli.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: PATH,
    languages: {
      en: "/dictionary/nouns/a1",
      tr: PATH,
      "x-default": "/dictionary/nouns/a1",
    },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "article",
  },
};

export default async function A1NounsHubPage() {
  const entries = await getEntriesByTypeAndLevel("noun", "A1");
  const jsonLd = buildDictHubJsonLd({
    entries,
    locale: "tr",
    path: PATH,
    title: TITLE,
    description: DESCRIPTION,
    breadcrumb: [
      { name: "Anasayfa", item: "https://www.genauapp.io/tr" },
      { name: "Sözlük", item: "https://www.genauapp.io/tr/sozluk" },
      { name: "İsimler", item: "https://www.genauapp.io/tr/sozluk/isimler/a1" },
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
            <span className="uppercase">İsimler</span>
            <span aria-hidden>·</span>
            <span className="uppercase text-fg-muted">A1</span>
          </nav>

          <div className="mb-5">
            <DictAppBanner locale="tr" surface="hub" />
          </div>

          <h1 className="font-sans font-bold text-[26px] sm:text-[32px] text-fg m-0 leading-tight">
            A1 Almanca isimler
          </h1>
          <p className="font-sans text-[13px] text-fg-muted mt-2 mb-5">
            {entries.length} isim · A1 seviyesi · artikel, çoğul, deklinasyon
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
              Almanca isim. Her birinin artikeli (der, die, das), çoğul formu, dört halli
              deklinasyonu ve örnek cümlesi burada. İsim karta tıkla, tam kartı aç.
            </p>
          </section>

          <DictHubViewTracker hubKind="cefr" hubSlug="nouns-a1" locale="tr" entriesCount={entries.length} level="A1" wordType="noun" />
          <NounHub entries={entries} locale="tr" hrefPrefix={WORD_PREFIX} hubSlug="nouns-a1" />

          <section
            className="rounded-2xl p-4 sm:p-5 mt-8"
            style={{
              background: "var(--surface-sunk)",
              border: "1px solid var(--border)",
            }}
          >
            <h2 className="font-sans font-bold text-[16px] text-fg m-0 mb-2">
              A1 isimlerde artikel ve çoğul nasıl ezberlenir?
            </h2>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              Almanca isimler üç artikelden birini alır: der (eril), die (dişil), das
              (nötr). Artikelin kuralı tam değildir, kelime kelime ezberlenir, ama bazı
              desenler yardımcı olur. -chen ve -lein ile biten isimler (Mädchen, Büchlein)
              her zaman das alır. -ung, -heit, -keit, -schaft, -ion ile bitenler die
              alır (Wohnung, Freiheit). Erkek meslek isimleri ve günler der alır (der
              Lehrer, der Montag).
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              Çoğul formu da düzensizdir, ekleri (-e, -er, -(e)n, -s, ya da eksiz)
              kelime ile birlikte öğrenilir. En sık karşına çıkan üç desen: tek heceli
              eril isimler genelde -e alır (Hund / Hunde), nötr isimler Umlaut ile -er
              alır (Buch / Bücher), dişil isimler çoğunlukla -(e)n alır (Frau / Frauen).
              Çoğulda artikel her zaman die olur: die Hunde, die Bücher, die Frauen.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0">
              Bu listede n-Deklination etiketli isimler (Journalist, Student, Herr) her
              halde Nominativ tekil dışında -(e)n eki alır: der Journalist, den
              Journalisten, dem Journalisten, des Journalisten. Erken öğrenilirse A2 ve
              B1'de çok iş görür.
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
