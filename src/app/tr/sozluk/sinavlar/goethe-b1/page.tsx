import type { Metadata } from "next";
import Link from "next/link";
import { ExamHub, DictHubViewTracker } from "@/components/molecules/DictionaryHub";
import { DictAppBanner } from "@/components/molecules/Dictionary";
import { getEntriesByLevels } from "@/lib/dictionary/data";
import { buildDictHubJsonLd } from "@/lib/seo/dictHubJsonLd";

/** TR hub page for Goethe-Zertifikat B1 exam vocabulary. */
export const revalidate = 86400;

const PATH = "/tr/sozluk/sinavlar/goethe-b1";
const WORD_PREFIX = "/tr/sozluk";
const TITLE = "Goethe B1 kelime listesi: Zertifikat B1 sınav sözlüğü";
const DESCRIPTION =
  "Goethe-Zertifikat B1 sınavı için Almanca kelime listesi. B1 seviyesindeki fiil, isim, sıfat karışık. Modüler sınavın Lesen, Hören, Schreiben, Sprechen bölümlerinde en sık geçen kelimeler, Türkçe çeviri ve gramer.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: PATH,
    languages: {
      en: "/dictionary/exams/goethe-b1",
      tr: PATH,
      "x-default": "/dictionary/exams/goethe-b1",
    },
  },
  openGraph: { title: TITLE, description: DESCRIPTION, type: "article" },
};

export default async function GoetheB1HubPage() {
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
      { name: "Sınavlar", item: "https://www.genauapp.io/tr/sozluk/sinavlar/goethe-b1" },
      { name: "Goethe B1" },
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
            <span className="uppercase text-fg-muted">Goethe B1</span>
          </nav>

          <div className="mb-5">
            <DictAppBanner locale="tr" surface="exam-hub" />
          </div>

          <h1 className="font-sans font-bold text-[26px] sm:text-[32px] text-fg m-0 leading-tight">
            Goethe-Zertifikat B1 kelime listesi
          </h1>
          <p className="font-sans text-[13px] text-fg-muted mt-2 mb-5">
            Goethe-Institut · CEFR B1 · modüler sınav · {entries.length} kelime
          </p>

          <section
            className="rounded-2xl p-4 sm:p-5 mb-6"
            style={{
              background: "var(--surface-card)",
              border: "1px solid var(--border)",
            }}
          >
            <p className="font-sans text-[15px] text-fg m-0 leading-relaxed">
              Goethe-Zertifikat B1, Goethe-Institut tarafından düzenlenen ve bağımsız
              kullanıcı seviyesini belgeleyen sınavdır. Modüler yapısı en büyük
              avantajıdır: Lesen, Hören, Schreiben, Sprechen modülleri ayrı ayrı
              girilebilir ve geçilebilir. Bu listede B1 seviyesindeki {entries.length}
              fiil, isim ve sıfat karışık halde yer alır. Fiil kartları Perfekt
              formunu, isim kartları artikel ve çoğulu, sıfat kartları Komparativ ve
              Superlativ'i gösterir.
            </p>
          </section>

          <DictHubViewTracker hubKind="exam" hubSlug="goethe-b1" locale="tr" entriesCount={entries.length} />
          <ExamHub entries={entries} locale="tr" hrefPrefix={WORD_PREFIX} hubSlug="goethe-b1" />

          <section
            className="rounded-2xl p-4 sm:p-5 mt-8"
            style={{
              background: "var(--surface-sunk)",
              border: "1px solid var(--border)",
            }}
          >
            <h2 className="font-sans font-bold text-[16px] text-fg m-0 mb-2">
              Modüler yapı, puanlama ve hazırlık ipuçları
            </h2>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              Goethe B1 dört modülden oluşur ve her modül ayrı kayıt, ayrı sınav günü,
              ayrı sertifika anlamına gelir: Lesen (okuma, 65 dakika, beş alt kısım),
              Hören (dinleme, 40 dakika, dört alt kısım), Schreiben (yazma, 60 dakika,
              üç görev: forum yorumu, yarı-resmî e-posta, resmî şikâyet) ve Sprechen
              (konuşma, 15 dakika, üç görev, çift sınav). Her modül 100 puan
              üzerindendir ve 60 puan geçmek için yeterlidir. Dört modülü de tek günde
              girebilir ya da aylar içinde dağıtabilirsin.
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0 mb-2">
              Üniversite başvurusu, meslek kolu lisansı (Anerkennung) ve çoğu Alman
              işveren B1 belgesini arar. Almanya vatandaşlık başvurusunda DTZ yerine
              Goethe B1 de kabul edilir. Belge süresiz geçerlidir (iki yıl gibi bir
              sınır yoktur).
            </p>
            <p className="font-sans text-[14px] text-fg-muted leading-relaxed m-0">
              Schreiben modülünün üç yazısı farklı tonları ister: forum yorumu
              konuşma diline yakın (Hallo, ich denke...), yarı-resmî e-posta hafif
              samimi (Liebe Frau...), resmî şikâyet net yapılı (Sehr geehrte Damen und
              Herren). Üçünün de kalıplarını ezberlemek Schreiben puanını hızla
              yukarı taşır. Konuşma modülünde Kurzvortrag (kısa sunum) için üç
              paragraflık bir yapı (ben nasıl yapıyorum, ülkemde nasıl, avantajlar ve
              dezavantajlar) her görev için iş görür.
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
                href="/tr/sozluk/sinavlar/goethe-a1"
                className="inline-flex items-center gap-1.5 font-sans font-semibold text-[13px] px-3 py-1.5 rounded-full no-underline text-fg"
                style={{
                  background: "var(--surface-card)",
                  border: "1px solid var(--border)",
                }}
              >
                Goethe A1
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
