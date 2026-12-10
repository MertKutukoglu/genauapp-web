import type { Metadata } from "next";
import Link from "next/link";
import { ExamHub, DictHubViewTracker } from "@/components/molecules/DictionaryHub";
import { DictAppBanner } from "@/components/molecules/Dictionary";
import { getEntriesByLevels } from "@/lib/dictionary/data";
import { buildDictHubJsonLd } from "@/lib/seo/dictHubJsonLd";

/** TR hub page for Goethe-Zertifikat A1 exam vocabulary. */
export const revalidate = 86400;

const PATH = "/tr/sozluk/sinavlar/goethe-a1";
const WORD_PREFIX = "/tr/sozluk";
const TITLE = "Goethe A1 kelime listesi: Start Deutsch 1 sınav sözlüğü";
const DESCRIPTION =
  "Goethe-Zertifikat A1 (Start Deutsch 1) için Almanca kelime listesi. A1 seviyesindeki fiil, isim, sıfat karışık. Hören, Lesen, Schreiben, Sprechen bölümlerinde en sık geçen kelimeler, Türkçe çeviri ve gramer bilgisi.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: PATH,
    languages: {
      en: "/dictionary/exams/goethe-a1",
      tr: PATH,
      "x-default": "/dictionary/exams/goethe-a1",
    },
  },
  openGraph: { title: TITLE, description: DESCRIPTION, type: "article" },
};

export default async function GoetheA1HubPage() {
  const entries = await getEntriesByLevels(["A1"]);
  const jsonLd = buildDictHubJsonLd({
    entries,
    locale: "tr",
    path: PATH,
    title: TITLE,
    description: DESCRIPTION,
    breadcrumb: [
      { name: "Anasayfa", item: "https://www.genauapp.io/tr" },
      { name: "Sözlük", item: "https://www.genauapp.io/tr/sozluk" },
      { name: "Sınavlar", item: "https://www.genauapp.io/tr/sozluk/sinavlar/goethe-a1" },
      { name: "Goethe A1" },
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
            <span className="uppercase text-fg-muted">Goethe A1</span>
          </nav>

          <div className="mb-5">
            <DictAppBanner locale="tr" surface="exam-hub" />
          </div>

          <h1 className="font-sans font-bold text-[26px] sm:text-[32px] text-fg m-0 leading-tight">
            Goethe-Zertifikat A1 kelime listesi
          </h1>
          <p className="font-sans text-[13px] text-fg-muted mt-2 mb-5">
            Goethe-Institut · Start Deutsch 1 · CEFR A1 · {entries.length} kelime
          </p>

          <section
            className="rounded-2xl p-4 sm:p-5 mb-6"
            style={{
              background: "var(--surface-card)",
              border: "1px solid var(--border)",
            }}
          >
            <p className="font-sans text-[15px] text-fg m-0 leading-relaxed">
              Goethe-Zertifikat A1 (eski adıyla Start Deutsch 1), Goethe-Institut
              tarafından düzenlenen temel düzey Almanca sınavıdır. Almanya'ya aile
              birleşimi, Au Pair, dil kursu başvurusunda sık istenir. Bu listedeki
              {entries.length} kelime A1 seviyesindeki fiil, isim ve sıfatları karışık
              halde içerir. Fiil kartları Perfekt formunu, isim kartları artikel ve
              çoğulu, sıfat kartları Komparativ ve Superlativ'i gösterir. Filter
              sekmelerinden sadece fiilleri ya da sadece isimleri çalışabilirsin.
            </p>
          </section>

          <DictHubViewTracker hubKind="exam" hubSlug="goethe-a1" locale="tr" entriesCount={entries.length} />
          <ExamHub entries={entries} locale="tr" hrefPrefix={WORD_PREFIX} hubSlug="goethe-a1" />

          <section
            className="rounded-2xl p-4 sm:p-5 mt-8"
            style={{
              background: "var(--surface-sunk)",
              border: "1px solid var(--border)",
            }}
          >
            <h2 className="font-sans font-bold text-[16px] text-fg m-0 mb-2">
              Goethe A1 sınavının yapısı ve odak alanlar
            </h2>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              Goethe A1 dört bölümden oluşur: Hören (dinleme, 20 dakika, üç kısa alt
              kısım), Lesen (okuma, 25 dakika, üç alt kısım), Schreiben (yazma, 20
              dakika, bir form doldurma ve iki kısa mesaj) ve Sprechen (konuşma, 15
              dakika, üç bölüm). Toplam süre yaklaşık 80 dakika. Pass sınırı 60 puan,
              her bölüm ayrı değerlendirilir ama tek toplam puanla belgelenir.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              Kelime hazinesi günlük durumlarla sınırlıdır: tanışma (Wie heißen Sie,
              Woher kommen Sie), aile (Vater, Mutter, Kind), meslek, alışveriş
              (Supermarkt, Bäckerei, Euro), zaman (Uhrzeit, Wochentag), mekân (Bahnhof,
              Flughafen), yiyecek-içecek. Konuşma bölümünde üç görev vardır: kendini
              tanıtma (yedi anahtar soru), bilgi alma ve verme, ricada bulunma ve
              cevap verme.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0">
              Yazılı bölüm iki ana parçadır: bir doldurulması gereken resmî form
              (Anmeldeformular, Reiseanmeldung gibi) ve ortak bir arkadaşa ya da aile
              üyesine yazılan iki kısa not. Not formatı Hallo/Liebe ile başlar, imza
              ile biter. Her gün 20-25 yeni kelime ve her kelimeyi bir Präsens
              cümlesinde kullanmak A1 için yeterli hazırlıktır.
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
