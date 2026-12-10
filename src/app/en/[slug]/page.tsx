import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getReverseLookup } from "@/lib/dictionary/data";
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
 *   1  -> single-word page, lands the reader on one German word
 *         with a link to its canonical entry.
 *   N  -> list page, shows every German sense with its own
 *         context, because "change in German" is genuinely
 *         ambiguous and the ambiguity is the answer.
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
  return {
    title,
    description,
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

  const { h1 } = buildReverseMeta(slug, "en", matches);
  const term = slug.replace(/-/g, " ");
  const count = matches.length;

  return (
    <main className="min-h-screen pb-24">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        {/* Breadcrumb */}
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

        {/* H1: keeps the user's exact query literal, carries one
            German answer (single) or just the query (list); the
            list's cards do the work. */}
        <h1 className="font-sans font-bold text-[26px] sm:text-[32px] text-fg m-0 leading-tight">
          {h1}
        </h1>

        {/* Intro paragraph: original prose, not a copy of the
            canonical word page. For list pages, name the ambiguity
            up front so the reader knows why they see more than one
            card. */}
        <p className="font-sans text-[15px] text-fg-muted mt-3 mb-6 leading-relaxed">
          {count === 1 ? (
            <>
              <strong className="text-fg">{term}</strong> translates to German
              as <strong className="text-fg">{matches[0].german}</strong>, {typeArticle(matches[0].type)} at level {matches[0].level}.
              The full entry below has conjugation or declension, examples and
              grammar notes.
            </>
          ) : (
            <>
              <strong className="text-fg">{term}</strong> has {count} German
              translations depending on context. Pick the sense that matches
              what you want to say; each card below links to the full entry
              with conjugation, declension and examples.
            </>
          )}
        </p>

        {/* Match cards */}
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

        {/* Back-link */}
        <section className="mt-8">
          <Link
            href="/dictionary"
            className="font-sans text-[13px] text-fg-muted no-underline hover:text-fg transition-colors"
          >
            ← Back to GenauApp Dictionary
          </Link>
        </section>
      </div>
    </main>
  );
}
