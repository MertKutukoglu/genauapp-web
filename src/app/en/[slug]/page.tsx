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
 * /en/[slug], the EN -> DE reverse-lookup page.
 *
 * Catches queries like "divorced deutsch", "house in german",
 * "change in german". The slug is the user's English term,
 * normalized the same way `dict_slugify` normalizes in Postgres
 * (lowercase, diacritics folded, non-alphanumeric → hyphen).
 *
 * Shape by match count:
 *   0  -> 404 (hard, so Google drops the URL).
 *   1  -> full word page under a reverse-direction intro. Same
 *         WordCard + GrammarInfoDisclosure the canonical German
 *         page shows, because someone who searched "divorced in
 *         German" wants the conjugation / declension / examples
 *         in front of them, not another click. Framing (title,
 *         intro) is reverse-specific so the page reads as its
 *         own answer and Google can rank both pages.
 *   N  -> list page, one card per German sense with its own
 *         context. Disambiguation is the answer here.
 *
 * Canonical: self. This page is NOT an alternate of
 * /dictionary/<de-slug>; it answers a different query intent, and
 * pointing canonical back would de-index it and lose the exact
 * traffic it was built for.
 */

export const revalidate = 86400;

const TYPE_ARTICLE_EN: Record<string, string> = {
  verb: "a verb",
  noun: "a noun",
  adjective: "an adjective",
  adverb: "an adverb",
  preposition: "a preposition",
  conjunction: "a conjunction",
  pronoun: "a pronoun",
  interjection: "an interjection",
  phrase: "a phrase",
};

function typeArticle(type: string): string {
  return TYPE_ARTICLE_EN[type] ?? "a word";
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const matches = await getReverseLookup("en", slug);
  if (matches.length === 0) {
    return { title: "Not found | GenauApp Dictionary" };
  }
  const { title, description } = buildReverseMeta(slug, "en", matches);
  // Phase 1 indexing gate: only slugs whose best match clears the
  // rank ceiling go into Google's index. Lower-signal slugs still
  // render, just `noindex, follow` so direct links work and the
  // link to the full German entry still passes signal.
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
      // Self canonical: each reverse page answers its own query
      // intent and must keep its own index slot. Do NOT point back
      // to /dictionary/<de-slug>.
      canonical: `/en/${slug}`,
    },
    openGraph: {
      title,
      description,
      type: "article",
    },
  };
}

export default async function EnReversePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const matches = await getReverseLookup("en", slug);
  if (matches.length === 0) notFound();

  const term = slug.replace(/-/g, " ");

  // Single match: fetch the full entry so we can render the real
  // WordCard + grammar disclosure under a reverse-direction intro.
  // Nobody wants a one-tap detour to see the conjugation they came
  // for. Framing stays reverse-specific so Google reads this page
  // as a distinct answer, not a duplicate.
  if (matches.length === 1) {
    const match = matches[0];
    const [entry, relations] = await Promise.all([
      getEntryBySlug(match.slug),
      getRelations(match.german, match.type, "en"),
    ]);
    if (!entry) notFound();

    return (
      <>
        <DictWordViewTracker
          slug={entry.slug}
          type={entry.type}
          level={entry.level}
          locale="en"
        />
        <main className="min-h-screen pb-24">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 flex-wrap font-sans text-[12px] text-fg-faint mb-3"
              style={{ letterSpacing: "0.4px" }}
            >
              <Link
                href="/dictionary"
                className="uppercase no-underline hover:text-fg transition-colors"
              >
                Dictionary
              </Link>
              <span aria-hidden>·</span>
              <span className="uppercase">English → German</span>
              <span aria-hidden>·</span>
              <span className="uppercase text-fg-muted">{term}</span>
            </nav>

            {/* Reverse-direction headline: keeps the user's query
                literal and names the German answer. Google reads
                this instead of the canonical page's title. */}
            <h1 className="font-sans font-bold text-[26px] sm:text-[32px] text-fg m-0 leading-tight">
              {term} in German: {entry.german}
            </h1>
            <p className="font-sans text-[15px] text-fg-muted mt-3 mb-6 leading-relaxed">
              <strong className="text-fg">{term}</strong> translates to German
              as <strong className="text-fg">{entry.german}</strong>,{" "}
              {typeArticle(entry.type)} at level {entry.level}. Full forms,
              examples and grammar notes below.
            </p>

            {/* Same word card + grammar disclosure the canonical
                German page renders: the person who searched
                "<term> in German" gets the real answer in one
                shot, no detour click. */}
            <div className="mt-2 flex flex-col gap-5">
              <WordCard entry={entry} locale="en" />
              <GrammarInfoDisclosure
                entry={entry}
                locale="en"
                relations={relations}
                hrefPrefix="/dictionary"
              />
            </div>

            <div className="mt-6">
              <DictAppBanner locale="en" surface="word-page" />
            </div>

            {/* Link to the canonical German-first page as a quiet
                "see also", for readers who want the entry in its
                native form. Not a redirect, not a canonical: the
                page above already is the full answer. */}
            <section className="mt-8">
              <Link
                href={`/dictionary/${entry.slug}`}
                className="font-sans text-[13px] text-fg-muted no-underline hover:text-fg transition-colors"
              >
                See {entry.german} in the German dictionary →
              </Link>
            </section>
          </div>
        </main>
      </>
    );
  }

  // Multiple matches: list view. "<term> in German" is genuinely
  // ambiguous ("change" → ändern, verändern, wechseln, Änderung...),
  // and the disambiguation IS the useful content. Each card carries
  // its own gloss context and links through to the full entry.
  const { h1 } = buildReverseMeta(slug, "en", matches);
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
            href="/dictionary"
            className="uppercase no-underline hover:text-fg transition-colors"
          >
            Dictionary
          </Link>
          <span aria-hidden>·</span>
          <span className="uppercase">English → German</span>
          <span aria-hidden>·</span>
          <span className="uppercase text-fg-muted">{term}</span>
        </nav>

        <h1 className="font-sans font-bold text-[26px] sm:text-[32px] text-fg m-0 leading-tight">
          {h1}
        </h1>
        <p className="font-sans text-[15px] text-fg-muted mt-3 mb-6 leading-relaxed">
          <strong className="text-fg">{term}</strong> has {count} German
          translations depending on context. Pick the sense that matches
          what you want to say; each card below links to the full entry
          with conjugation, declension and examples.
        </p>

        <section className="flex flex-col gap-2.5">
          {matches.map((m) => (
            <Link
              key={m.slug}
              href={`/dictionary/${m.slug}`}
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
                Open full entry →
              </span>
            </Link>
          ))}
        </section>

        <div className="mt-6">
          <DictAppBanner locale="en" surface="word-page" />
        </div>
      </div>
    </main>
  );
}
