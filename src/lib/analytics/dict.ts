/**
 * Dictionary analytics: typed wrapper around `window.__track` for
 * the dictionary surface's events.
 *
 * Why its own file (next to track.ts's DemoEvent helper): the demo
 * and the dictionary are different funnels and their dashboards are
 * going to be sliced separately. Keeping the event name unions
 * apart stops a typo from `/try` leaking into dict queries.
 *
 * Event names are the source of truth for the PostHog dashboards,
 * do NOT rename without updating the dashboards.
 */

export type DictEvent =
  /** User typed a query and the debounced fetch returned.
   *  `results_count` is the row count returned by /api/dict/search
   *  BEFORE any client-side filter; 0 means the backend had nothing
   *  (same signal as dict_search_empty below). */
  | "dict_search_submitted"
  /** Convenience split of dict_search_submitted when results_count
   *  is 0. Fires in addition to dict_search_submitted so a single
   *  PostHog funnel can show 'searched' vs 'searched and found
   *  nothing' without doing math on properties. */
  | "dict_search_empty"
  /** User clicked a result row in the live result list (not a
   *  link from Popular/WOTD). `position` is 0-indexed. */
  | "dict_result_clicked"
  /** The word page mounted. The one event that best captures
   *  'engaged with a word', regardless of how they got there. */
  | "dict_word_viewed"
  /** The disclosure `<details>` on the word page was opened
   *  (closed is not tracked; the signal is engagement, not scrubbing). */
  | "dict_word_anatomy_opened"
  /** User switched the TR/EN translation toggle next to the
   *  search bar. */
  | "dict_translation_lang_toggled"
  /** Any click that leaves the dictionary toward the main
   *  waitlist, from any surface. `source` names the surface so we
   *  can tell which hook converts. */
  | "dict_waitlist_click"
  /** User clicked the Word of the Day card on the landing surface. */
  | "dict_wotd_clicked"
  /** User clicked a card in the Popular carousel on the landing
   *  surface. `position` is 0-indexed within the full list. */
  | "dict_popular_clicked"
  /** iOS app banner (DictAppBanner) click. Tracks surface
   *  (word-page / hub / exam-hub / landing) so we can see which
   *  dictionary surface converts best to an App Store visit. */
  | "dict_app_banner_clicked"
  /** A hub page mounted. Fires once per visit regardless of how the
   *  user got there (organic, HubExplorer card, cross-link rail).
   *  `hub_kind` is "cefr" for the A1/A2 type+level hubs and "exam"
   *  for DTZ / telc / Goethe. `hub_slug` is the stable slug used in
   *  the URL ("verbs-a1", "dtz", ...), so a single PostHog breakdown
   *  shows every hub as one bar. */
  | "dict_hub_viewed"
  /** The client-side filter rail on a hub was clicked. `filter_key`
   *  is the chip key (e.g. "aux-sein", "der", "irregular"), not the
   *  translated label. `visible_count` is the count AFTER the
   *  filter is applied, so the funnel can see 'opened hub, filtered
   *  to irregulars, saw 23 cards, clicked one'. */
  | "dict_hub_filter_changed"
  /** A word card inside a hub grid was clicked. `position` is
   *  0-indexed within the CURRENTLY VISIBLE list (post-filter), so
   *  'everybody clicks position 0' and 'nobody scrolls past 5' are
   *  clean signals. `filter_active` is false only when the "all"
   *  chip is selected. */
  | "dict_hub_word_clicked"
  /** A card in the HubExplorer on the dictionary landing was
   *  clicked. `section` is "cefr" for the By-level section and
   *  "exam" for the Exam-prep section; `hub_slug` matches
   *  dict_hub_viewed. */
  | "dict_hub_explorer_card_clicked";

export function trackDict(
  event: DictEvent,
  props: Record<string, unknown> = {},
) {
  if (typeof window === "undefined") return;
  try {
    window.__track?.(event, props);
  } catch {
    /* swallow, analytics must never break the UI */
  }
}
