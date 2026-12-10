import type { Metadata } from "next";
import Link from "next/link";
import { VerbHub, DictHubViewTracker } from "@/components/molecules/DictionaryHub";
import { DictAppBanner } from "@/components/molecules/Dictionary";
import { getEntriesByTypeAndLevel } from "@/lib/dictionary/data";
import { buildDictHubJsonLd } from "@/lib/seo/dictHubJsonLd";

/**
 * TR hub page for A2 verbs. Same shape as /tr/sozluk/fiiller/a1,
 * just scoped to the next CEFR level.
 */

export const revalidate = 86400;

const PATH = "/tr/sozluk/fiiller/a2";
const WORD_PREFIX = "/tr/sozluk";
const TITLE = "A2 Almanca fiiller: Perfekt, Partizip II, Hilfsverb";
const DESCRIPTION =
  "A2 seviyesindeki Almanca fiillerin tam listesi. Her fiil için Perfekt formu, Hilfsverb (haben veya sein), Partizip II ve çeviri. Düzensiz, ayrılabilir, modal ve dönüşlü fiiller filtreli.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: PATH,
    languages: {
      en: "/dictionary/verbs/a2",
      tr: PATH,
      "x-default": "/dictionary/verbs/a2",
    },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "article",
  },
};

export default async function A2VerbsHubPage() {
  const entries = await getEntriesByTypeAndLevel("verb", "A2");
  const jsonLd = buildDictHubJsonLd({
    entries,
    locale: "tr",
    path: PATH,
    title: TITLE,
    description: DESCRIPTION,
    breadcrumb: [
      { name: "Anasayfa", item: "https://www.genauapp.io/tr" },
      { name: "Sözlük", item: "https://www.genauapp.io/tr/sozluk" },
      { name: "Fiiller", item: "https://www.genauapp.io/tr/sozluk/fiiller/a2" },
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
            <span className="uppercase">Fiiller</span>
            <span aria-hidden>·</span>
            <span className="uppercase text-fg-muted">A2</span>
          </nav>

          <div className="mb-5">
            <DictAppBanner locale="tr" surface="hub" />
          </div>

          <h1 className="font-sans font-bold text-[26px] sm:text-[32px] text-fg m-0 leading-tight">
            A2 Almanca fiiller
          </h1>
          <p className="font-sans text-[13px] text-fg-muted mt-2 mb-5">
            {entries.length} fiil · A2 seviyesi · Perfekt, Partizip II, Hilfsverb ile
          </p>

          <section
            className="rounded-2xl p-4 sm:p-5 mb-6"
            style={{
              background: "var(--surface-card)",
              border: "1px solid var(--border)",
            }}
          >
            <p className="font-sans text-[15px] text-fg m-0 leading-relaxed">
              A2 seviyesinde eklenen {entries.length} Almanca fiil. Dönüşlü fiiller
              (sich erinnern, sich freuen), ayrılabilir fiiller ve geçiş gerektiren
              düzensiz fiillerin ağırlığı bu seviyede artar. Her fiil için tam Perfekt
              çekimi, Partizip II, Hilfsverb ve örnek cümle burada. Fiile tıkla, tam
              kartı aç.
            </p>
          </section>

          <DictHubViewTracker hubKind="cefr" hubSlug="verbs-a2" locale="tr" entriesCount={entries.length} level="A2" wordType="verb" />
          <VerbHub entries={entries} locale="tr" hrefPrefix={WORD_PREFIX} hubSlug="verbs-a2" />

          <section
            className="rounded-2xl p-4 sm:p-5 mt-8"
            style={{
              background: "var(--surface-sunk)",
              border: "1px solid var(--border)",
            }}
          >
            <h2 className="font-sans font-bold text-[16px] text-fg m-0 mb-2">
              A2 fiillerde dönüşlü kullanım ve zaman katmanları
            </h2>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              A2 seviyesinde dönüşlü fiiller (sich erinnern, sich freuen, sich treffen)
              listelerin ağırlıklı bir bölümünü oluşturur. Dönüşlü fiiller cümlede her
              zaman kişiye göre değişen bir dönüşlü zamir alır: ich erinnere mich, du
              erinnerst dich, er erinnert sich. Çoğunlukla Akkusativ; bazıları Dativ
              ister (sich etwas vorstellen).
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              Präteritum bu seviyede daha fazla karşına çıkar. Yazılı dilde hikâye
              anlatımı Präteritum ile olur: er ging, er sagte, sie machte. Konuşmada
              ise Perfekt baskın kalmaya devam eder, sadece modal fiiller (konnte,
              musste, wollte) ve yardımcı fiiller (war, hatte) Präteritum'da sık
              söylenir.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0">
              Ayrılabilir fiillerin listesi A2'de daha teknik hale gelir (einladen,
              zurückkommen, mitnehmen). Ön ek vurguludur ve cümlenin sonuna atılır: Ich
              lade dich zum Essen ein. Perfekt formunda ön ek partizipin başında kalır:
              hat eingeladen.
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
