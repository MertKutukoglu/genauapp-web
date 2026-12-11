/**
 * Shared indexing policy for reverse-lookup pages
 * (`/en/<slug>`, `/tr/nedir/<slug>`).
 *
 * Phase 1 of the reverse surface deliberately gates which pages
 * Google is told to index, to stay clear of the scaled-content
 * threshold Google applies to auto-generated page sets
 * (GenauApp_Web_Reverse_Lookup_Brief.md). Every reverse page still
 * renders and returns 200, so a direct link always resolves; only
 * the sitemap and the page's robots meta are gated.
 *
 * Gate: only slugs whose BEST matching entry carries a
 * frequency_rank at or below REVERSE_INDEX_RANK_CEILING are
 * sitemap-submitted and index-allowed. Everything else is
 * reachable + crawlable but `noindex, follow` — reachable so a
 * direct visit works, follow so the internal link to the full
 * German entry still passes signal.
 *
 * Why 3000: the published corpus is ~8k entries; the top 3000
 * carry enough signal (frequency_rank is populated from
 * curriculum-level frequency). This ceiling expands over time
 * (3000 -> 5000 -> all) as GSC confirms the earlier batch
 * ranked without triggering any scaled-content penalty.
 */

export const REVERSE_INDEX_RANK_CEILING = 3000;

/**
 * Decide whether a reverse-lookup page should carry a sitemap
 * entry AND an indexable robots meta. Pass the best_rank for the
 * slug (null when no matched entry has a rank set).
 */
export function shouldIndexReverse(bestRank: number | null): boolean {
  return bestRank !== null && bestRank <= REVERSE_INDEX_RANK_CEILING;
}
