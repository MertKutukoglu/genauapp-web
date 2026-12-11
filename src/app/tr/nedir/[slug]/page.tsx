import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  WordCard,
  GrammarInfoDisclosure,
  DictAppBanner,
  DictWordViewTracker,
} from "@/components/molecules/Dictionary";
import {
  getEntryBySlug,
  getRelations,
  getReverseLookup,
} from "@/lib/dictionary/data";
import { shouldIndexReverse } from "@/lib/dictionary/reverseIndexing";
import { buildReverseMeta } from "@/lib/seo/dictReverseMeta";

/**
 * /tr/nedir/[slug], the TR -> DE reverse-lookup page.
 *
 * "nedir" in the path is deliberate: Turkish learners literally
 * type "haus nedir" or "ev almanca ne demek". The folder name
 * carries that intent signal in the URL. Slug is the Turkish
 * term, normalized through `dict_slugify` (same rule as the GIN
 * index), e.g. "boşanmış" -> "bosanmis".
 *
 * Shape by match count:
 *   0  -> 404.
 *   1  -> full word page under a reverse-direction intro. Same
 *         WordCard + GrammarInfoDisclosure the canonical German
 *         page shows, so the reader sees conjugation / declension
 *         / examples without another click.
 *   N  -> list page. Each German sense gets its own card with
 *         gloss context, linking to the full entry.
 *
 * Canonical: self. This page serves a TR query, not a translation
 * of /dictionary/<de-slug>, and must stay indexed on its own.
 */

export const revalidate = 86400;

const TYPE_ARTICLE_TR: Record<string, string> = {
  verb: "bir fiil",
  noun: "bir isim",
  adjective: "bir sıfat",
  adverb: "bir zarf",
  preposition: "bir edat",
  conjunction: "bir bağlaç",
  pronoun: "bir zamir",
  interjection: "bir ünlem",
  phrase: "bir kalıp",
};

function typeArticle(type: string): string {
  return TYPE_ARTICLE_TR[type] ?? "bir kelime";
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const matches = await getReverseLookup("tr", slug);
  if (matches.length === 0) {
    return { title: "Kelime bulunamadı | GenauApp Sözlük" };
  }
  const { title, description } = buildReverseMeta(slug, "tr", matches);
  // Phase 1 indexing gate (same policy as /en/[slug]).
  const bestRank = matches.reduce<number | null>((min, m) => {
    if (m.frequency_rank === null) return min;
    return min === null || m.frequency_rank < min ? m.frequency_rank : min;
  }, null);
  const indexable = shouldIndexReverse(bestRank);
  return {
    title,
    description,
    robots: indexable ? undefined : { index: false, follow: true },
    alternates: {
      canonical: `/tr/nedir/${slug}`,
    },
    openGraph: {
      title,
      description,
      type: "article",
    },
  };
}

export default async function TrNedirPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const matches = await getReverseLookup("tr", slug);
  if (matches.length === 0) notFound();

  const term = slug.replace(/-/g, " ");

  if (matches.length === 1) {
    const match = matches[0];
    const [entry, relations] = await Promise.all([
      getEntryBySlug(match.slug),
      getRelations(match.german, match.type, "tr"),
    ]);
    if (!entry) notFound();

    return (
      <>
        <DictWordViewTracker
          slug={entry.slug}
          type={entry.type}
          level={entry.level}
          locale="tr"
        />
        <main className="min-h-screen pb-24">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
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
              <span className="uppercase">Türkçe → Almanca</span>
              <span aria-hidden>·</span>
              <span className="uppercase text-fg-muted">{term}</span>
            </nav>

            <h1 className="font-sans font-bold text-[26px] sm:text-[32px] text-fg m-0 leading-tight">
              {term} Almanca ne demek: {entry.german}
            </h1>
            <p className="font-sans text-[15px] text-fg-muted mt-3 mb-6 leading-relaxed">
              <strong className="text-fg">{term}</strong> Almancada{" "}
              <strong className="text-fg">{entry.german}</strong> olarak
              karşılanır. {entry.level} seviyesinde {typeArticle(entry.type)}.
              Çekim, deklinasyon, örnek cümleler ve dilbilgisi notları aşağıda.
            </p>

            <div className="mt-2 flex flex-col gap-5">
              <WordCard entry={entry} locale="tr" />
              <GrammarInfoDisclosure
                entry={entry}
                locale="tr"
                relations={relations}
                hrefPrefix="/tr/sozluk"
              />
            </div>

            <div className="mt-6">
              <DictAppBanner locale="tr" surface="word-page" />
            </div>

            <section className="mt-8">
              <Link
                href={`/tr/sozluk/${entry.slug}`}
                className="font-sans text-[13px] text-fg-muted no-underline hover:text-fg transition-colors"
              >
                {entry.german} kaydını Almanca sözlükte gör →
              </Link>
            </section>
          </div>
        </main>
      </>
    );
  }

  const { h1 } = buildReverseMeta(slug, "tr", matches);
  const count = matches.length;

  return (
    <main className="min-h-screen pb-24">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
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
          <span className="uppercase">Türkçe → Almanca</span>
          <span aria-hidden>·</span>
          <span className="uppercase text-fg-muted">{term}</span>
        </nav>

        <h1 className="font-sans font-bold text-[26px] sm:text-[32px] text-fg m-0 leading-tight">
          {h1}
        </h1>
        <p className="font-sans text-[15px] text-fg-muted mt-3 mb-6 leading-relaxed">
          <strong className="text-fg">{term}</strong> kelimesinin bağlama
          göre {count} farklı Almanca karşılığı var. Ne söylemek istediğine
          uyan anlamı seç, her kart tam kayda bağlanıyor: çekim, deklinasyon
          ve örnekler.
        </p>

        <section className="flex flex-col gap-2.5">
          {matches.map((m) => (
            <Link
              key={m.slug}
              href={`/tr/sozluk/${m.slug}`}
              className="flex flex-col gap-1 rounded-xl p-4 no-underline border border-[color:var(--border)] bg-[color:var(--surface-card)] hover:bg-[color:var(--surface-sunk)] hover:border-[color:var(--fg-muted)] hover:-translate-y-[1px] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent)]"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-sans font-bold text-[20px] text-fg leading-tight">
                  {m.german}
                </span>
                <span
                  className="font-sans text-[11px] uppercase text-fg-faint shrink-0"
                  style={{ letterSpacing: "0.4px" }}
                >
                  {m.level} · {m.type}
                </span>
              </div>
              {m.gloss ? (
                <span className="font-sans text-[13px] text-fg-muted leading-snug">
                  {m.gloss}
                </span>
              ) : null}
              <span
                className="font-sans font-semibold text-[11px] uppercase text-fg-faint mt-1"
                style={{ letterSpacing: "0.5px" }}
              >
                Tam kaydı aç →
              </span>
            </Link>
          ))}
        </section>

        <div className="mt-6">
          <DictAppBanner locale="tr" surface="word-page" />
        </div>
      </div>
    </main>
  );
}
