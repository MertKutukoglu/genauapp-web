"use client";

import * as React from "react";
import { trackDict } from "@/lib/analytics/dict";
import type { DictLocale } from "@/components/molecules/Dictionary/types";

/**
 * Client-side view tracker for hub pages.
 *
 * Hub pages are server components (ISR'd at revalidate = 86400), so
 * they cannot call `trackDict` themselves. Dropping this component
 * near the top of each hub page fires `dict_hub_viewed` exactly
 * once per mount via an effect. Zero render output, zero layout
 * effect.
 *
 * Why not a middleware: the event carries page-shape data
 * (entries_count, hub_slug) that lives in the page's own props, not
 * in the URL.
 */

export interface DictHubViewTrackerProps {
  hubKind: "cefr" | "exam";
  hubSlug: string;
  locale: DictLocale;
  entriesCount: number;
  /** Optional, CEFR hubs only. */
  level?: "A1" | "A2" | "B1";
  /** Optional, CEFR hubs only. */
  wordType?: "verb" | "noun" | "adjective";
}

export function DictHubViewTracker({
  hubKind,
  hubSlug,
  locale,
  entriesCount,
  level,
  wordType,
}: DictHubViewTrackerProps) {
  const fired = React.useRef(false);
  React.useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    trackDict("dict_hub_viewed", {
      hub_kind: hubKind,
      hub_slug: hubSlug,
      locale,
      entries_count: entriesCount,
      level,
      word_type: wordType,
    });
  }, [hubKind, hubSlug, locale, entriesCount, level, wordType]);
  return null;
}
