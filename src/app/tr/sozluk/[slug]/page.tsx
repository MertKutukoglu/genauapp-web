import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  WordCard,
  GrammarInfoDisclosure,
  DictionarySearch,
  LocaleToggle,
  DictWordViewTracker,
} from "@/components/molecules/Dictionary";
import {
  getEntryBySlug,
  getRelations,
  getTopEntries,
} from "@/lib/dictionary/data";
import { TYPE_LABEL, pick } from "@/components/molecules/Dictionary/strings";
import { buildDictWordJsonLd } from "@/lib/seo/dictJsonLd";

/**
 * ISR cache lifetime, 24 hours. See /dictionary/[slug]/page.tsx for
 * the full note, both locales share the same cache strategy.
 */
export const revalidate = 86400;

/**
 * Pre-generate only the top 50 slugs at build; the rest render
 * on-demand on first request and then cache for `revalidate`
 * seconds like any ISR page. Shrinks per-deploy ISR writes from
 * ~3,400 to 50 while keeping SEO identical: Google receives the
 * same SSR HTML, canonical, and metadata on any uncached slug it
 * crawls, and the sitemap still lists every published word.
 */
export async function generateStaticParams() {
  const top = await getTopEntries(50);
  return top.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = await getEntryBySlug(slug);
  if (!entry) return { title: "Kelime bulunamadı | GenauApp Sözlük" };
  const article = entry.noun?.article;
  const headline = article ? `${article} ${entry.german}` : entry.german;
  const translation = entry.translations.turkish;
  const typeLabel = pick(TYPE_LABEL[entry.type], "tr");
  return {
    // Root layout appends " · GenauApp"; drop the duplicate here.
    title: `${headline} · Almanca "${translation}" · ${typeLabel}`,
    description: entry.noun
      ? `${entry.german} (${article}, çoğulu ${entry.noun.plural ?? "yok"}) Türkçede "${translation}" demek. Artikel, çekim ve A1 ile B2 arası örnek cümleler.`
      : `${entry.german} Türkçede "${translation}" demek. ${typeLabel} grameri, çekim ve seviyeli örnek cümleler.`,
    alternates: {
      canonical: `/tr/sozluk/${slug}`,
      languages: {
        en: `/dictionary/${slug}`,
        tr: `/tr/sozluk/${slug}`,
        "x-default": `/dictionary/${slug}`,
      },
    },
    openGraph: {
      title: `${headline} · ${translation}`,
      description: `${headline} için Almanca sözlük girdisi. Artikel, çekim ve örnek cümleler.`,
      type: "article",
    },
  };
}

export default async function SozlukWordPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = await getEntryBySlug(slug);
  if (!entry) notFound();

  const relations = await getRelations(entry.german, entry.type, "tr");
  const jsonLd = buildDictWordJsonLd({ entry, locale: "tr", slug });

  return (
    <>
      {/* Structured data: DefinedTerm + BreadcrumbList so Google
          sees this as a dictionary entry inside a navigable set,
          not a generic article. Shipped as a single @graph. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <DictWordViewTracker
        slug={entry.slug}
        type={entry.type}
        level={entry.level}
        locale="tr"
      />
      <main className="min-h-screen pb-24">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
          <div className="flex items-center justify-between gap-3 mb-4">
            <Link
              href="/tr/sozluk"
              className="font-sans font-semibold text-[12px] uppercase text-fg-faint no-underline hover:text-fg transition-colors"
              style={{ letterSpacing: "0.6px" }}
            >
              Sözlük
            </Link>
            <LocaleToggle
              currentLocale="tr"
              trHref={`/tr/sozluk/${slug}`}
              enHref={`/dictionary/${slug}`}
            />
          </div>

          <DictionarySearch
            locale="tr"
            hrefPrefix="/tr/sozluk"
            initialQuery={entry.german}
          />

          <div className="mt-6 flex flex-col gap-5">
            <WordCard entry={entry} locale="tr" />
            <GrammarInfoDisclosure
              entry={entry}
              locale="tr"
              relations={relations}
              hrefPrefix="/tr/sozluk"
            />
          </div>

          <footer className="mt-10 font-sans text-[12px] text-fg-faint text-center leading-relaxed">
            Gramer verilerinin bir kısmı{" "}
            <a
              href="https://de.wiktionary.org"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-fg"
            >
              Wiktionary (DE)
            </a>
            {" / "}
            <a
              href="https://en.wiktionary.org"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-fg"
            >
              Wiktionary (EN)
            </a>
            {" kaynağından "}
            <a
              href="https://creativecommons.org/licenses/by-sa/4.0/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-fg"
            >
              CC BY-SA 4.0
            </a>
            {" ile uyarlandı."}
          </footer>
        </div>
      </main>
    </>
  );
}
