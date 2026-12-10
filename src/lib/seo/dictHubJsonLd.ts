/**
 * JSON-LD builders for a dictionary HUB page (e.g. /verbs/a1).
 *
 * CollectionPage + ItemList tells Google the page is a curated
 * list of a specific subset (A1 verbs here). Each item references
 * the verb's own slug page by @id so the authority flows through
 * the graph. BreadcrumbList rounds out the Home > Dictionary >
 * Verbs > A1 trail.
 */

import type { DictionaryEntry } from "@/components/molecules/Dictionary/types";

const SITE = "https://www.genauapp.io";

type Locale = "tr" | "en";

interface BuildArgs {
  entries: DictionaryEntry[];
  locale: Locale;
  path: string; // e.g. "/tr/sozluk/fiiller/a1" or "/dictionary/verbs/a1"
  title: string;
  description: string;
  breadcrumb: Array<{ name: string; item?: string }>;
  wordHrefPrefix: string; // "/tr/sozluk" or "/dictionary"
}

export function buildDictHubJsonLd({
  entries,
  locale,
  path,
  title,
  description,
  breadcrumb,
  wordHrefPrefix,
}: BuildArgs): Record<string, unknown> {
  const pageUrl = `${SITE}${path}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#page`,
        name: title,
        description,
        url: pageUrl,
        inLanguage: locale,
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: entries.length,
          itemListElement: entries.map((entry, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: `${SITE}${wordHrefPrefix}/${entry.slug}`,
            name: entry.german,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: breadcrumb.map((b, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: b.name,
          ...(b.item ? { item: b.item } : {}),
        })),
      },
    ],
  };
}
