import type { Metadata } from "next";
import Link from "next/link";
import { ExamHub, DictHubViewTracker } from "@/components/molecules/DictionaryHub";
import { DictAppBanner } from "@/components/molecules/Dictionary";
import { getEntriesByLevels } from "@/lib/dictionary/data";
import { buildDictHubJsonLd } from "@/lib/seo/dictHubJsonLd";

/** TR hub page for DTZ exam vocabulary (A2 + B1 mixed). */
export const revalidate = 86400;

const PATH = "/tr/sozluk/sinavlar/dtz";
const WORD_PREFIX = "/tr/sozluk";
const TITLE = "DTZ kelime listesi: Deutsch-Test für Zuwanderer A2-B1";
const DESCRIPTION =
  "DTZ (Deutsch-Test für Zuwanderer) sınavı için Almanca kelime listesi. A2 ile B1 arası fiil, isim, sıfat karışık. Hören, Lesen, Schreiben, Sprechen bölümlerinde en sık geçen kelimeler, Türkçe çeviri ve gramer bilgisi.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: PATH,
    languages: {
      en: "/dictionary/exams/dtz",
      tr: PATH,
      "x-default": "/dictionary/exams/dtz",
    },
  },
  openGraph: { title: TITLE, description: DESCRIPTION, type: "article" },
};

export default async function DTZHubPage() {
  const entries = await getEntriesByLevels(["A2", "B1"]);
  const jsonLd = buildDictHubJsonLd({
    entries,
    locale: "tr",
    path: PATH,
    title: TITLE,
    description: DESCRIPTION,
    breadcrumb: [
      { name: "Anasayfa", item: "https://www.genauapp.io/tr" },
      { name: "Sözlük", item: "https://www.genauapp.io/tr/sozluk" },
      { name: "Sınavlar", item: "https://www.genauapp.io/tr/sozluk/sinavlar/dtz" },
      { name: "DTZ" },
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
            <span className="uppercase text-fg-muted">DTZ</span>
          </nav>

          <div className="mb-5">
            <DictAppBanner locale="tr" surface="exam-hub" />
          </div>

          <h1 className="font-sans font-bold text-[26px] sm:text-[32px] text-fg m-0 leading-tight">
            DTZ kelime listesi
          </h1>
          <p className="font-sans text-[13px] text-fg-muted mt-2 mb-5">
            Deutsch-Test für Zuwanderer · A2-B1 · {entries.length} kelime
          </p>

          <section
            className="rounded-2xl p-4 sm:p-5 mb-6"
            style={{
              background: "var(--surface-card)",
              border: "1px solid var(--border)",
            }}
          >
            <p className="font-sans text-[15px] text-fg m-0 leading-relaxed">
              DTZ (Deutsch-Test für Zuwanderer), Almanya'da entegrasyon kursunu
              tamamlayan göçmenlerin girdiği, A2 ve B1 arası bir sınavdır. BAMF
              tarafından düzenlenir ve Einbürgerung (vatandaşlık) başvurusu için B1
              seviyesinde geçmek gerekir. Bu listede A2 ile B1 arası fiil, isim ve
              sıfatlar karışık halde burada: fiil kartları Perfekt formunu, isim
              kartları artikel ve çoğulu, sıfat kartları Komparativ ve Superlativ'i
              gösterir.
            </p>
          </section>

          <DictHubViewTracker hubKind="exam" hubSlug="dtz" locale="tr" entriesCount={entries.length} />
          <ExamHub entries={entries} locale="tr" hrefPrefix={WORD_PREFIX} hubSlug="dtz" />

          <section
            className="rounded-2xl p-4 sm:p-5 mt-8"
            style={{
              background: "var(--surface-sunk)",
              border: "1px solid var(--border)",
            }}
          >
            <h2 className="font-sans font-bold text-[16px] text-fg m-0 mb-2">
              DTZ sınavının yapısı ve hazırlık odakları
            </h2>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              DTZ dört bölümden oluşur: Hören (dinleme, 20 dakika, dört alt kısım),
              Lesen (okuma, 45 dakika, beş alt kısım), Schriftlicher Ausdruck (yazılı
              ifade, 30 dakika, bir mektup) ve Mündliche Prüfung (konuşma, 15 dakika,
              üç bölüm). Her bölüm ayrı ayrı A2 veya B1 seviyesinde değerlendirilir ve
              toplam sertifikada hangi bölümün hangi seviyede geçtiği görünür. B1 tam
              geçiş için dört bölümün de B1 olması gerekir.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              Sınavın kelime hazinesi günlük hayat odaklıdır: iş başvurusu, kira
              kontratı, doktor randevusu, çocuk okulu, Ausländerbehörde yazışmaları,
              Jobcenter süreçleri. Bu listede yer alan fiiller arasında anmelden,
              beantragen, kündigen, unterschreiben gibi resmî süreç fiilleri; isimler
              arasında Antrag, Bescheinigung, Rechnung, Vertrag gibi evrak isimleri;
              sıfatlar arasında schriftlich, verfügbar, zuständig gibi süreç tanımları
              öne çıkar.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0">
              Yazılı bölümde mektup formatı net beklenir: Anrede (Sehr geehrte Damen
              und Herren), giriş cümlesi, konunun açıklanması, talep ya da cevap,
              Grußformel (Mit freundlichen Grüßen). Konuşma bölümünde üç alt görev
              vardır: kendini tanıtma, resim üzerinden konuşma, bir şey planlama. Günde
              30-40 yeni kelime çalışıp Perfekt formlarıyla cümle kurmak sınav
              performansını en çok artıran rutindir.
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
                href="/tr/sozluk/sinavlar/telc-b1"
                className="inline-flex items-center gap-1.5 font-sans font-semibold text-[13px] px-3 py-1.5 rounded-full no-underline text-fg"
                style={{
                  background: "var(--surface-card)",
                  border: "1px solid var(--border)",
                }}
              >
                telc B1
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
