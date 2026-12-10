import { createClient } from "@supabase/supabase-js";
import type {
  AdjectiveDeclension,
  AdjectiveDeclensionCells,
  ArticleColor,
  AuxiliaryAlt,
  CaseRow,
  CefrLevel,
  ConjugationRow,
  DictLocale,
  DictionaryEntry,
  GrammarTag,
  ImperativeForms,
  RelationDirection,
  RelationKind,
  WordRelation,
  WordType,
} from "@/components/molecules/Dictionary/types";

/**
 * Supabase-backed data layer for the dictionary.
 *
 * Each exported function runs its own narrow SELECT against
 * public.dict_entries, projecting only the columns that function's
 * callers need. There is no shared in-memory cache; the Vercel ISR
 * cache around each page already fronts this data layer, so a module
 * cache here would only add a second, less observable layer with no
 * benefit and a lot of cold-boot memory cost.
 *
 * Previously this file held a loadAll() that pulled every published
 * row (slug, translation, rule, themes, frequency_rank AND the full
 * details JSONB) into memory on first use, and every exported
 * function filtered that cache in JS. On a dataset of 4500+ entries
 * with 10-15 KB details payloads, that meant ~55 MB of Supabase →
 * Vercel transfer per serverless cold start, and bot traffic alone
 * was enough to blow through Vercel Fast Origin Transfer in a month.
 * See GenauApp_Web_FastOriginTransfer_Diagnosis.md for the full
 * post-mortem.
 *
 * Runtime search (/api/dict/search) does NOT go through here; it
 * hits the dict_search RPC directly.
 *
 * Why anon key + no service role: dict_entries has an RLS policy
 * that exposes `published = true` rows to the public role. That's
 * all the web needs. Service-role credentials never ship into the
 * build or the bundle.
 */

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

interface DictEntryRow {
  slug: string;
  german: string;
  type: string;
  level: string;
  translation: { english?: string; turkish?: string } | null;
  rule_key: string | null;
  rule: { rule_eng?: string; rule_tr?: string; rule_german?: string } | null;
  themes: string[] | null;
  frequency_rank: number | null;
  details: Record<string, unknown>;
}

function makeClient() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return null;
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

/**
 * Columns to SELECT when we need a full DictionaryEntry (slug detail,
 * WordOfTheDay, Popular carousel). `details` is the heavy one (verb
 * v2.1 payloads can be 10+ KB per row), so any list query that does
 * not need the full card should project only `slug` or an even
 * slimmer shape instead of using this.
 */
const FULL_ENTRY_COLUMNS =
  "slug, german, type, level, translation, rule_key, rule, themes, frequency_rank, details";

/**
 * Top N published slugs by `frequency_rank`, slug-only.
 *
 * Used by `sitemap.ts` to tell Google which URLs matter most.
 * Shrinking the sitemap concentrates Google's crawl budget on the
 * highest-value words first: on a brand-new site with an 8000-row
 * dataset, submitting all 8000 at once leaves most pages in
 * "Discovered – currently not indexed" because the crawler budgets
 * them out before authority accrues. Capping the sitemap at ~1500
 * popular words gets those indexed in 2 to 4 weeks, then the cap can
 * be lifted in stages (1500 → 3000 → 5000 → all) as authority grows.
 *
 * This does NOT remove pages from the site: every dict word page is
 * still live at `/dictionary/<slug>` and `/tr/sozluk/<slug>`, still
 * reachable from search, direct URLs, and internal links. The cap
 * only changes which URLs Google is told to prioritise.
 */
export async function getTopSlugs(limit: number): Promise<string[]> {
  const supabase = makeClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("dict_entries")
    .select("slug")
    .eq("published", true)
    .order("frequency_rank", { ascending: true, nullsFirst: false })
    .order("slug", { ascending: true })
    .limit(limit);
  if (error) {
    throw new Error(`dict_entries top-slugs fetch failed: ${error.message}`);
  }
  return ((data ?? []) as Array<{ slug: string }>).map((r) => r.slug);
}

/**
 * Every published slug, slug-only. Kept for build-time uses that need
 * the full list (none currently; generateStaticParams on word pages
 * uses getTopEntries(50) instead). Streams in 1000-row chunks so a
 * dataset of any realistic size is covered without silent truncation
 * at the Supabase default row limit. Avoid at runtime, the slug-only
 * payload is small but still hits a few hundred KB on big datasets.
 */
export async function getAllSlugs(): Promise<string[]> {
  const supabase = makeClient();
  if (!supabase) return [];
  const CHUNK = 1000;
  let from = 0;
  const all: string[] = [];
  while (true) {
    const { data, error } = await supabase
      .from("dict_entries")
      .select("slug")
      .eq("published", true)
      .order("slug", { ascending: true })
      .range(from, from + CHUNK - 1);
    if (error) {
      throw new Error(`dict_entries slug fetch failed: ${error.message}`);
    }
    const rows = (data ?? []) as Array<{ slug: string }>;
    all.push(...rows.map((r) => r.slug));
    if (rows.length < CHUNK) break;
    from += CHUNK;
  }
  return all;
}

/**
 * One entry by slug. Backs every word page's SSR. Returns `null`
 * when the slug is absent or unpublished, which Next.js's own
 * `notFound()` turns into a 404 at the page level.
 *
 * Uses the unique index on `slug`, so each miss reads one row from
 * Postgres and pays one row's worth of egress (~12 KB). Compared to
 * the old loadAll(), this is roughly a 4500x reduction in Supabase
 * → Vercel transfer per cache miss.
 */
export async function getEntryBySlug(
  slug: string,
): Promise<DictionaryEntry | null> {
  const supabase = makeClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("dict_entries")
    .select(FULL_ENTRY_COLUMNS)
    .eq("published", true)
    .eq("slug", slug)
    .maybeSingle();
  if (error || !data) return null;
  return transformRow(data as unknown as DictEntryRow);
}

/**
 * Top N entries by frequency_rank, for the Popular carousel and
 * build-time static generation. Uses the frequency_rank index and
 * caps at the asked limit, so a 6-tile landing pulls 6 rows and a
 * 50-slug pre-generation pass pulls 50 rows.
 */
export async function getTopEntries(limit = 6): Promise<DictionaryEntry[]> {
  const supabase = makeClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("dict_entries")
    .select(FULL_ENTRY_COLUMNS)
    .eq("published", true)
    .order("frequency_rank", { ascending: true, nullsFirst: false })
    .order("slug", { ascending: true })
    .limit(limit);
  if (error) return [];
  return (data ?? []).map((r) => transformRow(r as unknown as DictEntryRow));
}

/**
 * One-shot counts of published entries by (level, type). Powers
 * the Hub Explorer on the dictionary landing: each hub card
 * advertises how many words sit behind it, and we don't want ten
 * round trips for that. Shape:
 *   { A1: { verb: n, noun: n, adjective: n }, A2: {...}, B1: {...} }
 * Missing combos default to 0.
 */
export type HubCounts = Record<
  "A1" | "A2" | "B1",
  { verb: number; noun: number; adjective: number }
>;

export async function getHubCounts(): Promise<HubCounts> {
  const empty: HubCounts = {
    A1: { verb: 0, noun: 0, adjective: 0 },
    A2: { verb: 0, noun: 0, adjective: 0 },
    B1: { verb: 0, noun: 0, adjective: 0 },
  };
  const supabase = makeClient();
  if (!supabase) return empty;
  // dict_entries is small per row; a count is a cheap scalar per
  // level+type combo. Supabase's PostgREST doesn't expose GROUP BY
  // directly, so we fire the nine counts in parallel; still one
  // network round-trip in effect and no row payload.
  const levels: Array<"A1" | "A2" | "B1"> = ["A1", "A2", "B1"];
  const types: Array<"verb" | "noun" | "adjective"> = [
    "verb",
    "noun",
    "adjective",
  ];
  const results = await Promise.all(
    levels.flatMap((level) =>
      types.map(async (type) => {
        const { count } = await supabase
          .from("dict_entries")
          .select("slug", { count: "exact", head: true })
          .eq("published", true)
          .eq("level", level)
          .eq("type", type);
        return { level, type, count: count ?? 0 };
      }),
    ),
  );
  for (const r of results) {
    empty[r.level][r.type] = r.count;
  }
  return empty;
}

/**
 * All published entries whose `level` is in the given set, ordered
 * by frequency. Powers the mixed-type exam hub pages
 * (/dictionary/exams/dtz, /exams/telc-b1, ...) where a wordlist
 * crosses verbs + nouns + adjectives at one or more CEFR levels.
 * Typical call: getEntriesByLevels(["A2", "B1"]) for DTZ,
 * getEntriesByLevels(["B1"]) for telc B1, and so on.
 */
export async function getEntriesByLevels(
  levels: Array<"A1" | "A2" | "B1" | "B2">,
  limit?: number,
): Promise<DictionaryEntry[]> {
  const supabase = makeClient();
  if (!supabase || levels.length === 0) return [];
  let query = supabase
    .from("dict_entries")
    .select(FULL_ENTRY_COLUMNS)
    .eq("published", true)
    .in("level", levels)
    .order("frequency_rank", { ascending: true, nullsFirst: false })
    .order("slug", { ascending: true });
  if (typeof limit === "number") query = query.limit(limit);
  const { data, error } = await query;
  if (error) return [];
  return (data ?? []).map((r) => transformRow(r as unknown as DictEntryRow));
}

/**
 * All published entries of a given `type` and `level`, ordered by
 * frequency. Powers the hub landing pages (/dictionary/verbs/a1,
 * /tr/sozluk/fiiller/a1, ...). Unlike getTopEntries this is not
 * capped; A1 has 166 verbs, B1 has 704, so the caller may want
 * its own limit. The full entry columns come back so each card on
 * the hub can show the per-type summary (Perfekt form for verbs,
 * article + plural for nouns, Komparativ + Superlativ for
 * adjectives) without a second round trip.
 */
export async function getEntriesByTypeAndLevel(
  type: "verb" | "noun" | "adjective" | "adverb" | "other",
  level: "A1" | "A2" | "B1" | "B2",
  limit?: number,
): Promise<DictionaryEntry[]> {
  const supabase = makeClient();
  if (!supabase) return [];
  let query = supabase
    .from("dict_entries")
    .select(FULL_ENTRY_COLUMNS)
    .eq("published", true)
    .eq("type", type)
    .eq("level", level)
    .order("frequency_rank", { ascending: true, nullsFirst: false })
    .order("slug", { ascending: true });
  if (typeof limit === "number") query = query.limit(limit);
  const { data, error } = await query;
  if (error) return [];
  return (data ?? []).map((r) => transformRow(r as unknown as DictEntryRow));
}

/** Canonical entry of a given article (der/die/das), picked as
 *  the top-ranked noun of that gender in the published set. */
export async function getCanonicalForArticle(
  article: ArticleColor,
): Promise<DictionaryEntry | null> {
  const supabase = makeClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("dict_entries")
    .select(FULL_ENTRY_COLUMNS)
    .eq("published", true)
    .eq("type", "noun")
    .eq("details->>article", article)
    .order("frequency_rank", { ascending: true, nullsFirst: false })
    .limit(1)
    .maybeSingle();
  if (error || !data) return null;
  return transformRow(data as unknown as DictEntryRow);
}

/** Stat triple shown in the landing stat chip row:
 *  word_count · example_count · rule_count. */
export interface DictionaryStats {
  wordCount: number;
  exampleCount: number;
  ruleCount: number;
}

/**
 * Two COUNT queries and a cheap estimate. Running HEAD counts on
 * Postgres is nearly free on the wire and returns no row data,
 * so the stat chip row costs well under a kilobyte per cache miss.
 *
 * `exampleCount` is derived from `wordCount × 4` because every
 * published entry carries up to 4 leveled examples (A1 to B2). The
 * stat is directional, not audited; moving to a precise aggregate
 * would need a SQL function (`SELECT sum(jsonb_array_length(...))`),
 * which is a backend add not justified by SEO value.
 */
export async function getDictionaryStats(): Promise<DictionaryStats> {
  const supabase = makeClient();
  if (!supabase) return { wordCount: 0, exampleCount: 0, ruleCount: 0 };
  const [wordsResult, rulesResult] = await Promise.all([
    supabase
      .from("dict_entries")
      .select("*", { count: "exact", head: true })
      .eq("published", true),
    supabase
      .from("grammar_rules")
      .select("*", { count: "exact", head: true }),
  ]);
  const wordCount = wordsResult.count ?? 0;
  const ruleCount = rulesResult.count ?? 0;
  const exampleCount = wordCount * 4;
  return { wordCount, exampleCount, ruleCount };
}

/**
 * Deterministic daily pick: hash YYYY-MM-DD (UTC) against the top
 * 500 slugs, then fetch that one entry. Two queries total, first a
 * slug-only pull (small, ~25 KB for 500 rows) and then one row
 * fetch for the picked slug (~12 KB). Same word for every visitor
 * on the same day, because both the slug list and the hash are
 * stable for the day.
 *
 * Pulling only from the top 500 keeps the daily rotation among
 * reasonably known words (nobody wants Word of the Day to land on
 * a C2 rarity nobody has heard of).
 */
export async function getWordOfTheDay(): Promise<DictionaryEntry | null> {
  const supabase = makeClient();
  if (!supabase) return null;
  const { data: slugRows, error } = await supabase
    .from("dict_entries")
    .select("slug")
    .eq("published", true)
    .order("frequency_rank", { ascending: true, nullsFirst: false })
    .limit(500);
  if (error || !slugRows || slugRows.length === 0) return null;
  const today = new Date().toISOString().slice(0, 10);
  let hash = 0;
  for (let i = 0; i < today.length; i++) {
    hash = ((hash << 5) - hash + today.charCodeAt(i)) | 0;
  }
  const pickedSlug = (slugRows[Math.abs(hash) % slugRows.length] as { slug: string }).slug;
  return getEntryBySlug(pickedSlug);
}

/* ================================================================ *
 *  Word relations (public.dict_relations RPC)                       *
 * ================================================================ */

/** Raw shape the RPC returns. */
interface DictRelationRow {
  relation: string;
  direction: string | null;
  german: string;
  type: string;
  slug: string;
  level: string;
  translation: { english?: string; turkish?: string } | null;
  note: { en?: string; tr?: string } | null;
  position: number | null;
}

/**
 * Related words for a dictionary entry, as the RPC emits them (already
 * sorted into UI row order). Returns [] on any error so the section
 * disappears silently rather than breaking the page.
 *
 * Why SSR and not client-side: Google needs the chips in the initial
 * HTML to count them as internal links. Chips rendered after hydration
 * wouldn't contribute to the page's authority graph.
 *
 * `uiLang` filters the false_friend rows down to the traps relevant
 * to that language's speakers. The DB is cheap for this (bounded at
 * 50 rows), so we call it once per page SSR without caching here; the
 * surrounding ISR cache (24h) already fronts it.
 */
export async function getRelations(
  german: string,
  type: string,
  uiLang: DictLocale,
): Promise<WordRelation[]> {
  const supabase = makeClient();
  if (!supabase) return [];
  const { data, error } = await supabase.rpc("dict_relations", {
    p_german: german,
    p_type: type,
    p_lang: uiLang,
  });
  if (error || !data) return [];
  const rows = data as DictRelationRow[];
  const out: WordRelation[] = [];
  for (const r of rows) {
    const rel = r.relation as RelationKind;
    if (!isKnownRelation(rel)) continue;
    out.push({
      relation: rel,
      direction: (r.direction === "forward" || r.direction === "backward"
        ? r.direction
        : null) as RelationDirection,
      german: r.german,
      type: mapType(r.type),
      slug: r.slug,
      level: r.level as CefrLevel,
      translation: {
        english: r.translation?.english,
        turkish: r.translation?.turkish,
      },
      note: r.note
        ? {
            en: typeof r.note.en === "string" ? r.note.en : undefined,
            tr: typeof r.note.tr === "string" ? r.note.tr : undefined,
          }
        : undefined,
      position: typeof r.position === "number" ? r.position : null,
    });
  }
  return out;
}

const KNOWN_RELATIONS: ReadonlySet<string> = new Set([
  "synonym",
  "regional",
  "antonym",
  "family",
  "confusable",
  "false_friend",
  "homophone",
  "homonym",
  "gender_pair",
  "abbreviation",
  "compound_part",
]);

function isKnownRelation(rel: string): rel is RelationKind {
  return KNOWN_RELATIONS.has(rel);
}

/* ================================================================ *
 *  Row transform: dict_entries row → DictionaryEntry                *
 * ================================================================ */

function transformRow(row: DictEntryRow): DictionaryEntry {
  const d = row.details ?? {};
  const type = mapType(row.type);
  const entry: DictionaryEntry = {
    slug: row.slug,
    german: row.german,
    type,
    level: row.level as DictionaryEntry["level"],
    translations: {
      english: row.translation?.english,
      turkish: row.translation?.turkish,
    },
    rule: row.rule
      ? {
          english: row.rule.rule_eng,
          turkish: row.rule.rule_tr,
          german: row.rule.rule_german,
        }
      : undefined,
    tags: buildTags(row.type, d),
    leveledExamples: mapLeveledExamples(d["leveled_examples"]),
    collocations: mapCollocations(d["collocations"]),
  };

  if (row.type === "noun") {
    const article = (d["article"] as string | null) ?? null;
    if (article === "der" || article === "die" || article === "das") {
      entry.noun = {
        article,
        plural: (d["plural"] as string | undefined) ?? undefined,
        noPluralMarker: !d["plural"],
        nDeclension: Boolean(d["n_declension"]),
        declension: mapNounDeclension(d["declension"]),
      };
    }
  } else if (row.type === "verb") {
    const conj = (d["conjugation"] as Record<string, unknown> | undefined) ?? {};
    const present = mapConjugation(conj["present"]);
    // Impersonal verbs (regnen, geschehen, passieren) carry only
    // er/sie/es forms in every tense. Detect from the present shape
    // so the UI can collapse the grid instead of rendering five "—"
    // placeholders beside the single real cell.
    const impersonal =
      !!present && present.length === 1 && present[0].pronoun === "er/sie/es";
    const konjunktiv2Wuerde = mapNullableConjugation(conj["konjunktiv2_wuerde"]);
    const imperativ = mapImperativ(conj["imperativ"]);
    const konjunktiv2PreferredRaw = d["konjunktiv2_preferred"];
    const konjunktiv2Preferred =
      konjunktiv2PreferredRaw === "synthetic" ||
      konjunktiv2PreferredRaw === "wuerde"
        ? (konjunktiv2PreferredRaw as "synthetic" | "wuerde")
        : undefined;
    entry.verb = {
      auxiliary:
        d["auxiliary"] === "haben" || d["auxiliary"] === "sein"
          ? (d["auxiliary"] as "haben" | "sein")
          : undefined,
      perfektForm: (d["perfekt_form"] as string | undefined) ?? undefined,
      separablePrefix:
        (d["separable_prefix"] as string | undefined) ?? undefined,
      partizip1: (d["partizip1"] as string | undefined) ?? undefined,
      partizip2: (d["partizip2"] as string | undefined) ?? undefined,
      konjunktiv2Preferred,
      auxiliaryAlt: mapAuxiliaryAlt(d["auxiliary_alt"]),
      impersonal: impersonal || undefined,
      // Six-person tense tables. Each one is undefined when the DB
      // does not carry it, which the UI uses as a hide signal.
      present,
      praeteritum: mapConjugation(conj["praeteritum"]),
      perfekt: mapConjugation(conj["perfekt"]),
      plusquamperfekt: mapConjugation(conj["plusquamperfekt"]),
      futur1: mapConjugation(conj["futur1"]),
      konjunktiv1: mapConjugation(conj["konjunktiv1"]),
      konjunktiv2: mapConjugation(conj["konjunktiv2"]),
      // konjunktiv2_wuerde is nullable in the DB (null for haben,
      // sein, werden, modal verbs), and the UI distinguishes "null,
      // verb does not take würde-form" from "undefined, data absent".
      konjunktiv2Wuerde,
      imperativ,
      // Verbs with a second auxiliary (fahren haben with a direct
      // object) ship these parallel tables alongside the primary ones.
      perfektAlt: mapConjugation(conj["perfekt_alt"]),
      plusquamperfektAlt: mapConjugation(conj["plusquamperfekt_alt"]),
      // Modal verbs carry an Ersatzinfinitiv table ("habe … können")
      // for Perfekt and Plusquamperfekt, rendered as a hint under
      // the main table.
      perfektErsatzinfinitiv: mapConjugation(conj["perfekt_ersatzinfinitiv"]),
      plusquamperfektErsatzinfinitiv: mapConjugation(
        conj["plusquamperfekt_ersatzinfinitiv"],
      ),
    };
  } else if (row.type === "adjective") {
    entry.adjective = {
      positive: row.german,
      komparativ: (d["komparativ"] as string | undefined) ?? undefined,
      superlativ: (d["superlativ"] as string | undefined) ?? undefined,
      declensionWeak: mapAdjectiveDeclension(d["declension_weak"]),
    };
  }

  return entry;
}

function mapType(raw: string): WordType {
  if (raw === "noun") return "noun";
  if (raw === "verb") return "verb";
  if (raw === "adjective") return "adjective";
  if (raw === "adverb") return "adverb";
  return "other";
}

function mapLeveledExamples(
  raw: unknown,
): DictionaryEntry["leveledExamples"] {
  if (!Array.isArray(raw)) return [];
  const out: DictionaryEntry["leveledExamples"] = [];
  for (const row of raw) {
    if (!row || typeof row !== "object") continue;
    const r = row as Record<string, unknown>;
    const de = r.de;
    const level = r.level;
    if (typeof de !== "string" || typeof level !== "string") continue;
    out.push({
      de,
      en: typeof r.en === "string" ? r.en : undefined,
      tr: typeof r.tr === "string" ? r.tr : undefined,
      level: level as DictionaryEntry["leveledExamples"][number]["level"],
    });
  }
  return out;
}

function mapCollocations(
  raw: unknown,
): DictionaryEntry["collocations"] {
  if (!Array.isArray(raw)) return undefined;
  const out: DictionaryEntry["collocations"] = [];
  for (const row of raw) {
    if (!row || typeof row !== "object") continue;
    const r = row as Record<string, unknown>;
    const de = r.de;
    if (typeof de !== "string") continue;
    out.push({
      de,
      en: typeof r.en === "string" ? r.en : undefined,
      tr: typeof r.tr === "string" ? r.tr : undefined,
    });
  }
  return out.length > 0 ? out : undefined;
}

const NOUN_CASE_ORDER: Array<[string, string, string]> = [
  ["nom", "Nominativ", "Wer?"],
  ["akk", "Akkusativ", "Wen?"],
  ["dat", "Dativ", "Wem?"],
  ["gen", "Genitiv", "Wessen?"],
];

function mapAdjectiveDeclension(
  raw: unknown,
): AdjectiveDeclension | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const d = raw as Record<string, unknown>;
  const takeCells = (k: string): AdjectiveDeclensionCells | null => {
    const v = d[k];
    if (!v || typeof v !== "object") return null;
    const cells = v as Record<string, unknown>;
    const m = typeof cells.m === "string" ? cells.m : "";
    const f = typeof cells.f === "string" ? cells.f : "";
    const n = typeof cells.n === "string" ? cells.n : "";
    const pl = typeof cells.pl === "string" ? cells.pl : "";
    if (!m && !f && !n && !pl) return null;
    return { m, f, n, pl };
  };
  const nom = takeCells("nom");
  const akk = takeCells("akk");
  const dat = takeCells("dat");
  const gen = takeCells("gen");
  if (!nom || !akk || !dat || !gen) return undefined;
  return { nom, akk, dat, gen };
}

function mapNounDeclension(raw: unknown): CaseRow[] | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const d = raw as Record<string, unknown>;
  const rows: CaseRow[] = [];
  for (const [key, label, question] of NOUN_CASE_ORDER) {
    const entry = d[key];
    if (!entry || typeof entry !== "object") continue;
    const e = entry as Record<string, unknown>;
    const def = typeof e.def === "string" ? e.def : "";
    const indef = typeof e.indef === "string" ? e.indef : "";
    if (!def && !indef) continue;
    rows.push({
      label,
      question,
      definite: def,
      indefinite: indef,
      plural: typeof e.pl === "string" ? e.pl : undefined,
    });
  }
  return rows.length > 0 ? rows : undefined;
}

const CONJ_PRONOUN_ORDER = [
  "ich",
  "du",
  "er/sie/es",
  "wir",
  "ihr",
  "sie/Sie",
] as const;

function mapConjugation(raw: unknown): ConjugationRow[] | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const c = raw as Record<string, unknown>;
  const rows: ConjugationRow[] = [];
  for (const p of CONJ_PRONOUN_ORDER) {
    const form = c[p];
    if (typeof form !== "string" || form.length === 0) continue;
    rows.push({ pronoun: p, form });
  }
  return rows.length > 0 ? rows : undefined;
}

/**
 * Like mapConjugation, but preserves the DB distinction between
 * `null` (verb does not take this form at all, e.g. haben has no
 * würde-form) and `undefined` (data absent). The UI uses `null` to
 * hide the sub-toggle entirely vs. undefined to fall back to the
 * synthetic variant only.
 */
function mapNullableConjugation(
  raw: unknown,
): ConjugationRow[] | null | undefined {
  if (raw === null) return null;
  return mapConjugation(raw);
}

/**
 * Imperativ carries only du/ihr/Sie and may be `null` for modal
 * verbs (which have no imperative). Preserve the DB null here too.
 */
function mapImperativ(raw: unknown): ImperativeForms | null | undefined {
  if (raw === null) return null;
  if (!raw || typeof raw !== "object") return undefined;
  const c = raw as Record<string, unknown>;
  const out: ImperativeForms = {};
  if (typeof c.du === "string" && c.du.length > 0) out.du = c.du;
  if (typeof c.ihr === "string" && c.ihr.length > 0) out.ihr = c.ihr;
  if (typeof c.Sie === "string" && c.Sie.length > 0) out.Sie = c.Sie;
  if (!out.du && !out.ihr && !out.Sie) return undefined;
  return out;
}

/**
 * `details.auxiliary_alt` describes verbs that take a second
 * auxiliary under certain conditions (fahren: haben with a direct
 * object). DB stores snake_case when_de / when_en / when_tr; the
 * UI type uses camelCase. Translate at the boundary.
 */
function mapAuxiliaryAlt(raw: unknown): AuxiliaryAlt | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const r = raw as Record<string, unknown>;
  const aux = r.auxiliary;
  if (aux !== "haben" && aux !== "sein") return undefined;
  return {
    auxiliary: aux,
    whenDe: typeof r.when_de === "string" ? r.when_de : undefined,
    whenEn: typeof r.when_en === "string" ? r.when_en : undefined,
    whenTr: typeof r.when_tr === "string" ? r.when_tr : undefined,
  };
}

/* ================================================================ *
 *  Grammar tags                                                     *
 * ================================================================ */

interface TagSpec {
  label: GrammarTag["label"];
  tone: GrammarTag["tone"];
}

/**
 * Label map for DB-sourced tag strings. Nothing on this surface
 * writes an explanation: the app/site never computes grammar,
 * and any text we invented here would be an unverified gloss on
 * a real linguistic fact. The pills stand as labels only; when a
 * rule exists for the word, it comes from public.words.rule in
 * the DB (shown as the WordCard rule pill).
 */
// German grammar terms (+ Akkusativ, + Dativ, + Genitiv, n-Deklination,
// + sein) stay in German in both locales because that is how learners
// look them up in dictionaries and textbooks. English descriptors
// (Regular, Irregular, Separable, ...) get Turkish equivalents.
const CASE_TAG_MAP: Record<string, TagSpec> = {
  regular: { label: { en: "Regular", tr: "Kurallı" }, tone: "ok" },
  irregular: { label: { en: "Irregular", tr: "Kuralsız" }, tone: "danger" },
  separable: { label: { en: "Separable", tr: "Ayrılabilir" }, tone: "warn" },
  inseparable: {
    label: { en: "Inseparable", tr: "Ayrılamaz" },
    tone: "info",
  },
  accusative: { label: { en: "+ Akkusativ", tr: "+ Akkusativ" }, tone: "info" },
  dative: { label: { en: "+ Dativ", tr: "+ Dativ" }, tone: "info" },
  genitive: { label: { en: "+ Genitiv", tr: "+ Genitiv" }, tone: "info" },
  reflexive: { label: { en: "Reflexive", tr: "Dönüşlü" }, tone: "info" },
  modal: { label: { en: "Modal", tr: "Modal" }, tone: "info" },
};

function buildTags(type: string, d: Record<string, unknown>): GrammarTag[] {
  const tags: GrammarTag[] = [];
  const seen = new Set<string>();

  // DB-sourced grammatical tag strings: details.cases
  // ("regular", "irregular", "separable", "accusative", ...).
  const rawCases = Array.isArray(d.cases) ? (d.cases as unknown[]) : [];
  for (const raw of rawCases) {
    if (typeof raw !== "string") continue;
    const key = raw.toLowerCase();
    const spec = CASE_TAG_MAP[key];
    if (!spec || seen.has(key)) continue;
    seen.add(key);
    tags.push({ key, label: spec.label, tone: spec.tone });
  }

  // Noun gender, read straight from details.article. The label
  // reports what the DB says; no commentary.
  if (type === "noun") {
    const article = d.article;
    if (article === "der" && !seen.has("masculine")) {
      tags.push({
        key: "masculine",
        label: { en: "Masculine", tr: "Eril" },
        tone: "info",
      });
      seen.add("masculine");
    } else if (article === "die" && !seen.has("feminine")) {
      tags.push({
        key: "feminine",
        label: { en: "Feminine", tr: "Dişil" },
        tone: "danger",
      });
      seen.add("feminine");
    } else if (article === "das" && !seen.has("neuter")) {
      tags.push({
        key: "neuter",
        label: { en: "Neuter", tr: "Nötr" },
        tone: "ok",
      });
      seen.add("neuter");
    }
    if (d.n_declension === true && !seen.has("n-declension")) {
      tags.push({
        key: "n-declension",
        label: { en: "n-Deklination", tr: "n-Deklination" },
        tone: "warn",
      });
      seen.add("n-declension");
    }
  }

  // Verb auxiliary signal.
  if (type === "verb") {
    const aux = d.auxiliary;
    if (aux === "sein" && !seen.has("aux-sein")) {
      tags.push({
        key: "aux-sein",
        label: { en: "+ sein", tr: "+ sein" },
        tone: "info",
      });
      seen.add("aux-sein");
    }
  }

  return tags;
}

/* ---------------------------------------------------------------- *
 *  Reverse-lookup (EN -> DE, TR -> DE)                             *
 * ---------------------------------------------------------------- */

/**
 * One match row returned by the `dict_reverse_lookup` RPC.
 *
 * The RPC's own normalization (see
 * GenauApp_Web_Reverse_Lookup_Brief.md) splits a multi-sense gloss
 * ("fee / charge") into separate slugs, so a given reverse slug
 * can match 1..N German entries. The route decides whether to
 * render a single-word page (one row) or a list page (several
 * rows). `gloss` is the raw translation string for that lang; keep
 * parenthetical context in the UI, strip nothing.
 */
export interface ReverseLookupMatch {
  slug: string;
  german: string;
  type: string;
  level: string;
  gloss: string | null;
  frequency_rank: number | null;
}

/**
 * Reverse-lookup for a single user-typed slug. Calls the
 * `dict_reverse_lookup(p_lang, p_slug)` RPC, which does the gloss
 * split + normalized match against the GIN index. Zero-row answer
 * means the slug is not in our corpus; the caller should 404.
 *
 * Why RPC, not a direct table SELECT: the normalization rule lives
 * inside `dict_slugify` in Postgres and the match uses an
 * expression GIN index. Keeping the slug rule DB-side means the
 * web and sitemap can't drift from the index.
 */
export async function getReverseLookup(
  lang: "en" | "tr",
  slug: string,
): Promise<ReverseLookupMatch[]> {
  const supabase = makeClient();
  if (!supabase) return [];
  const { data, error } = await supabase.rpc("dict_reverse_lookup", {
    p_lang: lang,
    p_slug: slug,
  });
  if (error || !data) return [];
  return data as ReverseLookupMatch[];
}

/**
 * One row of the `dict_reverse_slugs` RPC: a reverse slug, how
 * many entries it matches, and the best (lowest) frequency_rank
 * across those matches. `best_rank` is the field the sitemap uses
 * to decide what to index first (phase 1: top N by best_rank +
 * every slug with a GSC impression).
 */
export interface ReverseSlugRow {
  slug: string;
  entries: number;
  best_rank: number | null;
}

/**
 * Every reverse slug for one lang, with match count and the best
 * frequency_rank. For sitemap generation only. ~8,300 rows per
 * lang today, so hit this ONCE at build / ISR revalidate and cache
 * the result; never per request (see Fast Origin Transfer post-
 * mortem).
 */
export async function getReverseSlugs(
  lang: "en" | "tr",
): Promise<ReverseSlugRow[]> {
  const supabase = makeClient();
  if (!supabase) return [];
  const { data, error } = await supabase.rpc("dict_reverse_slugs", {
    p_lang: lang,
  });
  if (error || !data) return [];
  return data as ReverseSlugRow[];
}
