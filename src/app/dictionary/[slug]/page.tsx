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
 * /dictionary/[slug], the English dictionary word page.
 *
 * Static per published entry (slugs come from dict_entries at
 * build) + ISR so a late-published word doesn't need a redeploy
 * to acquire its own URL.
 */

/**
 * ISR cache lifetime, 24 hours. Word entries change slowly (new word
 * batches, not continuous edits). A 24h window keeps Vercel Fast
 * Origin Transfer in check by making each slug a cache miss at most
 * once a day. See GenauApp_Web_FastOriginTransfer_Diagnosis.md.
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
  if (!entry) return { title: "Word not found | GenauApp Dictionary" };
  const article = entry.noun?.article;
  const headline = article ? `${article} ${entry.german}` : entry.german;
  const translation = entry.translations.english;
  const typeLabel = pick(TYPE_LABEL[entry.type], "en");
  return {
    // The root layout's title template appends " · GenauApp"; keep
    // that single occurrence and drop the duplicate here.
    title: `${headline} · "${translation}" in German · ${typeLabel}`,
    description: entry.noun
      ? `${entry.german} (${article}, plural ${entry.noun.plural ?? "none"}) means "${translation}" in English. Article, declension and example sentences for every A1 to B2 level.`
      : `${entry.german} means "${translation}" in English. ${typeLabel} grammar, conjugation and leveled example sentences.`,
    alternates: {
      canonical: `/dictionary/${slug}`,
      languages: {
        en: `/dictionary/${slug}`,
        tr: `/tr/sozluk/${slug}`,
        "x-default": `/dictionary/${slug}`,
      },
    },
    openGraph: {
      title: `${headline} · ${translation}`,
      description: `German dictionary entry for ${headline}. See article, declension, example sentences.`,
      type: "article",
    },
  };
}

export default async function DictionaryWordPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = await getEntryBySlug(slug);
  if (!entry) notFound();

  // Fetched in parallel so the extra Supabase round-trip does not
  // stack onto the entry fetch latency.
  const relations = await getRelations(entry.german, entry.type, "en");
  const jsonLd = buildDictWordJsonLd({ entry, locale: "en", slug });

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
        locale="en"
      />
      <main className="min-h-screen pb-24">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
          <div className="flex items-center justify-between gap-3 mb-4">
            <Link
              href="/dictionary"
              className="font-sans font-semibold text-[12px] uppercase text-fg-faint no-underline hover:text-fg transition-colors"
              style={{ letterSpacing: "0.6px" }}
            >
              Dictionary
            </Link>
            <LocaleToggle
              currentLocale="en"
              trHref={`/tr/sozluk/${slug}`}
              enHref={`/dictionary/${slug}`}
            />
          </div>

          <DictionarySearch
            locale="en"
            hrefPrefix="/dictionary"
            initialQuery={entry.german}
          />

          <div className="mt-6 flex flex-col gap-5">
            <WordCard entry={entry} locale="en" />
            <GrammarInfoDisclosure
              entry={entry}
              locale="en"
              relations={relations}
              hrefPrefix="/dictionary"
            />
          </div>

          <footer className="mt-10 font-sans text-[12px] text-fg-faint text-center leading-relaxed">
            Some grammatical data adapted from{" "}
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
            {" under "}
            <a
              href="https://creativecommons.org/licenses/by-sa/4.0/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-fg"
            >
              CC BY-SA 4.0
            </a>
            .
          </footer>
        </div>
      </main>
    </>
  );
}
