import type { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/content/blog/posts";
import { getReverseSlugs, getTopSlugs } from "@/lib/dictionary/data";

/**
 * sitemap.xml, the public surface we want indexed.
 *
 * Static pages (landing, try, legal, blog hub) live in a hardcoded
 * list below; blog posts auto-expand from the BLOG_POSTS registry
 * so publishing a new post never requires editing this file.
 *
 * Every entry carries `alternates.languages` pointing at its EN/TR
 * sibling so Google reads the two-locale pairing straight from the
 * sitemap, not only from each page's <link rel="alternate">. The
 * domain here MUST match the canonical origin in app/layout.tsx
 * (both resolve to www.genauapp.io) or Google treats the bare and
 * www-prefixed variants as separate sites and splits authority.
 */

/**
 * Regenerate at most once a day. Every bot (Google, Bing, GPTBot,
 * Perplexity, ChatGPT-User, Ahrefs, SemRush, ...) fetches sitemap.xml
 * repeatedly; without this cap, every fetch was pulling the full
 * dict_entries slug list fresh. A 24h cache keeps the per-fetch
 * origin cost at zero for most of the day.
 */
export const revalidate = 86400;

const BASE = "https://www.genauapp.io";

interface StaticPair {
  en: string;
  tr: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
  /** YYYY-MM-DD, author-maintained review date. Omit for today. */
  lastReviewed?: string;
}

/** Non-blog surfaces. Each row groups the EN URL and its TR
 *  counterpart so we emit one sitemap entry per locale with the
 *  other side as an alternate, matching the pattern every post
 *  page's `alternates.languages` already declares. */
const STATIC_PAIRS: StaticPair[] = [
  { en: "/", tr: "/tr", changeFrequency: "weekly", priority: 1.0 },
  { en: "/try", tr: "/tr/try", changeFrequency: "monthly", priority: 0.8 },
  { en: "/blog", tr: "/tr/blog", changeFrequency: "weekly", priority: 0.9 },
  { en: "/dictionary", tr: "/tr/sozluk", changeFrequency: "weekly", priority: 0.9 },
  // Hub pages: curated subsets of dict_entries by type + CEFR level.
  // Priority slightly above individual word pages because each hub
  // concentrates authority for a dense long-tail query bundle
  // ("a1 almanca fiiller", "a1 german verbs"...).
  {
    en: "/dictionary/verbs/a1",
    tr: "/tr/sozluk/fiiller/a1",
    changeFrequency: "weekly",
    priority: 0.8,
  },
  {
    en: "/dictionary/verbs/a2",
    tr: "/tr/sozluk/fiiller/a2",
    changeFrequency: "weekly",
    priority: 0.8,
  },
  {
    en: "/dictionary/nouns/a1",
    tr: "/tr/sozluk/isimler/a1",
    changeFrequency: "weekly",
    priority: 0.8,
  },
  {
    en: "/dictionary/nouns/a2",
    tr: "/tr/sozluk/isimler/a2",
    changeFrequency: "weekly",
    priority: 0.8,
  },
  {
    en: "/dictionary/adjectives/a1",
    tr: "/tr/sozluk/sifatlar/a1",
    changeFrequency: "weekly",
    priority: 0.8,
  },
  {
    en: "/dictionary/adjectives/a2",
    tr: "/tr/sozluk/sifatlar/a2",
    changeFrequency: "weekly",
    priority: 0.8,
  },
  // Exam hubs: slightly higher priority because the search intent
  // ("telc b1 wortschatz", "goethe a1 wörter liste", "DTZ Vokabeln")
  // is both specific and commercially valuable, which is the exact
  // profile a hub page is built to capture.
  {
    en: "/dictionary/exams/dtz",
    tr: "/tr/sozluk/sinavlar/dtz",
    changeFrequency: "weekly",
    priority: 0.85,
  },
  {
    en: "/dictionary/exams/telc-b1",
    tr: "/tr/sozluk/sinavlar/telc-b1",
    changeFrequency: "weekly",
    priority: 0.85,
  },
  {
    en: "/dictionary/exams/goethe-a1",
    tr: "/tr/sozluk/sinavlar/goethe-a1",
    changeFrequency: "weekly",
    priority: 0.85,
  },
  {
    en: "/dictionary/exams/goethe-b1",
    tr: "/tr/sozluk/sinavlar/goethe-b1",
    changeFrequency: "weekly",
    priority: 0.85,
  },
  {
    en: "/impressum",
    tr: "/tr/kunye",
    changeFrequency: "yearly",
    priority: 0.2,
    lastReviewed: "2026-11-10",
  },
  {
    en: "/datenschutz",
    tr: "/tr/gizlilik",
    changeFrequency: "yearly",
    priority: 0.2,
    lastReviewed: "2026-11-10",
  },
  {
    en: "/cookie-policy",
    tr: "/tr/cerezler",
    changeFrequency: "yearly",
    priority: 0.2,
    lastReviewed: "2026-11-10",
  },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  // Static pages: one entry per locale, each carrying the alternates
  // map so Google sees both sides of the EN/TR pair.
  for (const pair of STATIC_PAIRS) {
    const lastModified = pair.lastReviewed
      ? new Date(pair.lastReviewed)
      : now;
    const alternates = {
      languages: {
        en: `${BASE}${pair.en}`,
        tr: `${BASE}${pair.tr}`,
        "x-default": `${BASE}${pair.en}`,
      },
    };
    entries.push({
      url: `${BASE}${pair.en}`,
      lastModified,
      changeFrequency: pair.changeFrequency,
      priority: pair.priority,
      alternates,
    });
    entries.push({
      url: `${BASE}${pair.tr}`,
      lastModified,
      changeFrequency: pair.changeFrequency,
      priority: pair.priority * 0.95,
      alternates,
    });
  }

  // Blog posts: auto-expanded from the central registry so new posts
  // appear in the sitemap the moment their entry lands in
  // src/content/blog/posts.ts. publishedAt doubles as lastModified
  // until a post is edited; bump the registry when that changes.
  for (const post of BLOG_POSTS) {
    if (post.hidden) continue;
    const lastModified = new Date(post.en.publishedAt);
    const alternates = {
      languages: {
        en: `${BASE}${post.en.href}`,
        tr: `${BASE}${post.tr.href}`,
        "x-default": `${BASE}${post.en.href}`,
      },
    };
    entries.push({
      url: `${BASE}${post.en.href}`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
      alternates,
    });
    entries.push({
      url: `${BASE}${post.tr.href}`,
      lastModified: new Date(post.tr.publishedAt),
      changeFrequency: "monthly",
      priority: 0.65,
      alternates,
    });
  }

  // Dictionary entries: one per locale per slug. We cap the submitted
  // set at the 1500 most frequent words (by `frequency_rank`) so
  // Google can actually crawl and index them inside a reasonable
  // window. The full ~8000 published entries are still live and
  // reachable from on-site search and direct links; they simply are
  // not in the sitemap yet. Lift this cap in stages (1500 → 3000 →
  // 5000 → all) once the first batch is indexed and ranking.
  const DICT_SITEMAP_CAP = 1500;
  const dictSlugs = await getTopSlugs(DICT_SITEMAP_CAP);
  for (const slug of dictSlugs) {
    const alternates = {
      languages: {
        en: `${BASE}/dictionary/${slug}`,
        tr: `${BASE}/tr/sozluk/${slug}`,
        "x-default": `${BASE}/dictionary/${slug}`,
      },
    };
    entries.push({
      url: `${BASE}/dictionary/${slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
      alternates,
    });
    entries.push({
      url: `${BASE}/tr/sozluk/${slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.55,
      alternates,
    });
  }

  // Reverse-lookup pages (/en/<slug>, /tr/nedir/<slug>): Phase 1
  // only submits the top N slugs by best_rank per lang, to stay
  // clear of Google's scaled-content thresholds while we prove the
  // format. Every other reverse slug stays reachable (route still
  // renders) but is left out of the sitemap until GSC shows
  // impressions on this batch. Lift REVERSE_PHASE1_CAP in stages
  // (500 -> 1500 -> all) based on GSC signal.
  //
  // Reverse pages are NOT paired with DE word pages via hreflang:
  // they answer a different query intent (/en/house and
  // /dictionary/haus are different answers for different searches)
  // and must each carry their own canonical, with no alternates
  // mapping.
  const REVERSE_PHASE1_CAP = 500;
  const [enReverse, trReverse] = await Promise.all([
    getReverseSlugs("en"),
    getReverseSlugs("tr"),
  ]);

  const topEnReverse = enReverse
    .filter((r) => r.best_rank !== null)
    .sort((a, b) => (a.best_rank ?? 1e9) - (b.best_rank ?? 1e9))
    .slice(0, REVERSE_PHASE1_CAP);
  for (const row of topEnReverse) {
    entries.push({
      url: `${BASE}/en/${row.slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.55,
    });
  }

  const topTrReverse = trReverse
    .filter((r) => r.best_rank !== null)
    .sort((a, b) => (a.best_rank ?? 1e9) - (b.best_rank ?? 1e9))
    .slice(0, REVERSE_PHASE1_CAP);
  for (const row of topTrReverse) {
    entries.push({
      url: `${BASE}/tr/nedir/${row.slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.55,
    });
  }

  return entries;
}
