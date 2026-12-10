import type { Metadata } from "next";
import Link from "next/link";
import { ExamHub, DictHubViewTracker } from "@/components/molecules/DictionaryHub";
import { DictAppBanner } from "@/components/molecules/Dictionary";
import { getEntriesByLevels } from "@/lib/dictionary/data";
import { buildDictHubJsonLd } from "@/lib/seo/dictHubJsonLd";

/** TR hub page for telc Deutsch B1 exam vocabulary. */
export const revalidate = 86400;

const PATH = "/tr/sozluk/sinavlar/telc-b1";
const WORD_PREFIX = "/tr/sozluk";
const TITLE = "telc B1 kelime listesi: telc Deutsch B1 sınav sözlüğü";
const DESCRIPTION =
  "telc Deutsch B1 sınavı için Almanca kelime listesi. B1 seviyesindeki fiil, isim, sıfat karışık. Leseverstehen, Hörverstehen, Schreiben ve Sprechen bölümlerinde en sık geçen kelimeler, Türkçe çeviri ve gramer bilgisi.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: PATH,
    languages: {
      en: "/dictionary/exams/telc-b1",
      tr: PATH,
      "x-default": "/dictionary/exams/telc-b1",
    },
  },
  openGraph: { title: TITLE, description: DESCRIPTION, type: "article" },
};

export default async function TelcB1HubPage() {
  const entries = await getEntriesByLevels(["B1"]);
  const jsonLd = buildDictHubJsonLd({
    entries,
    locale: "tr",
    path: PATH,
    title: TITLE,
    description: DESCRIPTION,
    breadcrumb: [
      { name: "Anasayfa", item: "https://www.genauapp.io/tr" },
      { name: "Sözlük", item: "https://www.genauapp.io/tr/sozluk" },
      { name: "Sınavlar", item: "https://www.genauapp.io/tr/sozluk/sinavlar/telc-b1" },
      { name: "telc B1" },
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
            <span className="uppercase">Sınavlar</span>
            <span aria-hidden>·</span>
            <span className="uppercase text-fg-muted">telc B1</span>
          </nav>

          <div className="mb-5">
            <DictAppBanner locale="tr" surface="exam-hub" />
          </div>

          <h1 className="font-sans font-bold text-[26px] sm:text-[32px] text-fg m-0 leading-tight">
            telc Deutsch B1 kelime listesi
          </h1>
          <p className="font-sans text-[13px] text-fg-muted mt-2 mb-5">
            telc gGmbH · CEFR B1 · {entries.length} kelime
          </p>

          <section
            className="rounded-2xl p-4 sm:p-5 mb-6"
            style={{
              background: "var(--surface-card)",
              border: "1px solid var(--border)",
            }}
          >
            <p className="font-sans text-[15px] text-fg m-0 leading-relaxed">
              telc Deutsch B1, telc gGmbH tarafından düzenlenen ve Türkiye dahil birçok
              ülkede geçerli olan bir Almanca yeterlik sınavıdır. Avrupa Dil
              Çerçevesi'nde B1 seviyesini belgeler. Bu listedeki {entries.length}
              kelime B1 seviyesindeki fiil, isim ve sıfatları karışık halde içerir.
              Fiil kartları Perfekt formunu, isim kartları artikel ve çoğulu, sıfat
              kartları Komparativ ve Superlativ'i gösterir. Sınava hazırlanıyorsan
              filter sekmesinden her türü ayrı çalışabilirsin.
            </p>
          </section>

          <DictHubViewTracker hubKind="exam" hubSlug="telc-b1" locale="tr" entriesCount={entries.length} />
          <ExamHub entries={entries} locale="tr" hrefPrefix={WORD_PREFIX} hubSlug="telc-b1" />

          <section
            className="rounded-2xl p-4 sm:p-5 mt-8"
            style={{
              background: "var(--surface-sunk)",
              border: "1px solid var(--border)",
            }}
          >
            <h2 className="font-sans font-bold text-[16px] text-fg m-0 mb-2">
              telc B1 sınavının yapısı ve puanlama
            </h2>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              telc B1 iki bölümden oluşur. Yazılı bölüm 150 dakikadır: Leseverstehen
              (okuma, 90 dakika, üç alt kısım ve Sprachbausteine dilbilgisi yapıları),
              Hörverstehen (dinleme, 30 dakika, üç alt kısım) ve Schreiben (yazma, 30
              dakika, bir yarı-resmî mektup). Sözlü bölüm ayrı yapılır, 15 dakikadır
              ve genelde iki aday birlikte girer: tanışma, bir konu üzerinde konuşma,
              bir şey planlama.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              Toplam puan 300, geçme sınırı 180. Yazılı ve sözlü bölüm ayrı ayrı
              değerlendirilir; her ikisini de en az %60 düzeyinde geçmek gerekir. Bir
              bölüm başarısız olursa diğerini yeniden girmeye gerek kalmaz, sadece
              eksik olan tekrarlanır (Wiederholerregelung).
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0">
              Sprachbausteine bölümü B1'in en çok kaybedilen kısmıdır: 20 soruda
              bağlaç, edat, dönüşlü zamir, modal fiil çekimi gibi gramer yapıları
              test edilir. Kelime çalışırken her fiili bir preposition ile birlikte
              çalışmak (warten auf, sich kümmern um, denken an) bu bölümdeki puanı
              doğrudan artırır. Yazılı mektupta "Mit freundlichen Grüßen" formatı ve
              üç paragraflık yapı (giriş, konu, kapanış) beklenir.
            </p>
          </section>

          <section className="mt-6">
            <div
              className="font-sans font-bold text-[11px] uppercase text-fg-muted mb-2"
              style={{ letterSpacing: "0.5px" }}
            >
              Diğer sınav listeleri
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/tr/sozluk/sinavlar/dtz"
                className="inline-flex items-center gap-1.5 font-sans font-semibold text-[13px] px-3 py-1.5 rounded-full no-underline text-fg"
                style={{
                  background: "var(--surface-card)",
                  border: "1px solid var(--border)",
                }}
              >
                DTZ
              </Link>
              <Link
                href="/tr/sozluk/sinavlar/goethe-b1"
                className="inline-flex items-center gap-1.5 font-sans font-semibold text-[13px] px-3 py-1.5 rounded-full no-underline text-fg"
                style={{
                  background: "var(--surface-card)",
                  border: "1px solid var(--border)",
                }}
              >
                Goethe B1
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
