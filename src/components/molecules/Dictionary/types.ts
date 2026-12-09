/**
 * Dictionary types.
 *
 * Shape of a dictionary entry as consumed by the dictionary surface
 * (WordCard, GrammarInfoModule). These match the shape of
 * `public.words.details` in Supabase (see GenauApp_Web_Dictionary_Brief
 * §4.1) at the fields the web actually renders. Everything is
 * optional because the publish gate only guarantees a subset per
 * type; missing fields collapse their sections.
 */

export type ArticleColor = "der" | "die" | "das";

export type WordType = "noun" | "verb" | "adjective" | "adverb" | "other";

export type CefrLevel = "A1" | "A2" | "B1" | "B2";

export interface LeveledExample {
  de: string;
  en?: string;
  tr?: string;
  level: CefrLevel;
}

export interface Collocation {
  de: string;
  en?: string;
  tr?: string;
}

export interface Rule {
  german?: string;
  english?: string;
  turkish?: string;
}

export interface CaseRow {
  label: string;           // "Nominativ"
  question: string;        // "Wer?"
  definite: string;        // "das Buch"
  indefinite: string;      // "ein Buch"
  plural?: string;         // desktop extra column
}

export interface ConjugationRow {
  pronoun: string;         // "ich"
  form: string;            // "buchstabiere"
}

export interface GrammarTag {
  key: string;             // "regular", "separable", "accusative"
  /** Localized label: German grammar terms ("+ Akkusativ",
   *  "n-Deklination", "+ sein") carry the same string in both
   *  locales; qualitative terms ("Regular", "Irregular",
   *  "Separable", ...) get their Turkish equivalents. The UI
   *  picks by locale at render time. */
  label: { en: string; tr: string };
  tone: "ok" | "warn" | "danger" | "info" | "neutral";
  explanation?: string;    // shown in popover (locale aware upstream)
}

export interface NounDetails {
  article: ArticleColor;
  plural?: string;         // "die Bücher"
  noPluralMarker?: boolean;
  declension?: CaseRow[];
  nDeclension?: boolean;
}

/**
 * Imperativ is a 3-row paradigm (du, ihr, Sie), not the 6-person
 * grid the other tenses use. Any of the three may be absent (impersonal
 * verbs, 3rd-person-only verbs). `null` means the verb has no
 * imperative at all (modal verbs).
 */
export interface ImperativeForms {
  du?: string;
  ihr?: string;
  Sie?: string;
}

/**
 * Alternate auxiliary for verbs that take both (fahren: sein by default,
 * haben with a direct object; similar for ziehen, stehen, …). The three
 * `when*` fields are the same explanation in DE / EN / TR; the UI picks
 * the one matching the current language.
 */
export interface AuxiliaryAlt {
  auxiliary: "haben" | "sein";
  whenDe?: string;
  whenEn?: string;
  whenTr?: string;
}

export interface VerbDetails {
  /** Präsens (ich rufe an, …). */
  present?: ConjugationRow[];
  /** Präteritum (ich rief an, …). */
  praeteritum?: ConjugationRow[];
  /** Perfekt, full 6-person table (ich habe angerufen, …). Separate from
   *  `perfektForm`, which is a single display string ("hat angerufen"). */
  perfekt?: ConjugationRow[];
  /** Plusquamperfekt (ich hatte angerufen, …). */
  plusquamperfekt?: ConjugationRow[];
  /** Futur I (ich werde anrufen, …). */
  futur1?: ConjugationRow[];
  /** Konjunktiv I (ich rufe an, er rufe an, …). Mostly relevant for
   *  3rd-person reported speech, but stored for all persons. */
  konjunktiv1?: ConjugationRow[];
  /** Konjunktiv II synthetic (ich käme, ich riefe an, …). For weak
   *  verbs this is identical to Präteritum, by design. */
  konjunktiv2?: ConjugationRow[];
  /** Konjunktiv II würde-form (ich würde anrufen, …). `null` when the
   *  verb never takes würde-form (sein, haben, werden, modal verbs);
   *  undefined when we simply don't have data. */
  konjunktiv2Wuerde?: ConjugationRow[] | null;
  /** Imperativ. `null` for modal verbs (which have no imperative). */
  imperativ?: ImperativeForms | null;
  /** Alternate Perfekt when the verb has two auxiliaries (fahren:
   *  haben with a direct object). Paired with `auxiliaryAlt`. */
  perfektAlt?: ConjugationRow[];
  /** Alternate Plusquamperfekt for the same case. */
  plusquamperfektAlt?: ConjugationRow[];
  /** Ersatzinfinitiv Perfekt for modal verbs ("habe … können"). The
   *  "…" marker is where the main verb goes. Stored under the `ich`
   *  slot in the DB, so a single row here is the norm. */
  perfektErsatzinfinitiv?: ConjugationRow[];
  /** Ersatzinfinitiv Plusquamperfekt ("hatte … können"). */
  plusquamperfektErsatzinfinitiv?: ConjugationRow[];
  /** Partizip I (present participle, "anrufend"). */
  partizip1?: string;
  /** Partizip II (past participle, "angerufen"). Same participle that
   *  appears inside `perfektForm`. */
  partizip2?: string;
  /** Primary auxiliary (sein / haben). */
  auxiliary?: "haben" | "sein";
  /** Full Perfekt display string ("hat angerufen"). Useful on its own
   *  as a header tile, distinct from the full `perfekt` table. */
  perfektForm?: string;
  separablePrefix?: string;
  /** Which Konjunktiv II variant to show by default. Verbs where the
   *  synthetic form sounds natural prefer "synthetic" (haben, sein,
   *  modal verbs); most others prefer "wuerde". */
  konjunktiv2Preferred?: "synthetic" | "wuerde";
  auxiliaryAlt?: AuxiliaryAlt;
  /** True when the verb exists only in 3rd-person singular (regnen,
   *  geschehen, …). Derived at transform time from the data shape; UI
   *  renders only the present person(s). */
  impersonal?: boolean;
}

/**
 * Adjective declension rows: 4 cases (Nom/Akk/Dat/Gen) × 4 genders
 * (masculine / feminine / neuter / plural). Fully populated per table.
 * One table per declension kind (weak today, strong and mixed will
 * join once the data is in).
 */
export interface AdjectiveDeclensionCells {
  m: string;
  f: string;
  n: string;
  pl: string;
}

export interface AdjectiveDeclension {
  nom: AdjectiveDeclensionCells;
  akk: AdjectiveDeclensionCells;
  dat: AdjectiveDeclensionCells;
  gen: AdjectiveDeclensionCells;
}

export interface AdjectiveDetails {
  positive: string;
  komparativ?: string;
  superlativ?: string;
  /** Weak declension: used after a definite article or der-word
   *  (der große Mann, die große Frau, diese großen Männer, ...). */
  declensionWeak?: AdjectiveDeclension;
}

export interface DictionaryEntry {
  slug: string;
  german: string;
  type: WordType;
  level: CefrLevel;
  translations: {
    english?: string;
    turkish?: string;
  };
  rule?: Rule;
  tags: GrammarTag[];
  leveledExamples: LeveledExample[];
  collocations?: Collocation[];
  noun?: NounDetails;
  verb?: VerbDetails;
  adjective?: AdjectiveDetails;
}

/** UI language the dictionary renders in. */
export type DictLocale = "en" | "tr";

/**
 * Word relation types as emitted by the public.dict_relations RPC.
 * Grouping into the 6 UI rows is handled in the component, not here.
 * See GenauApp_Word_Relations_Schema.md §2 for the full catalogue.
 */
export type RelationKind =
  | "synonym"
  | "regional"
  | "antonym"
  | "family"
  | "confusable"
  | "false_friend"
  | "homophone"
  | "homonym"
  | "gender_pair"
  | "abbreviation"
  | "compound_part";

/** Direction for the directional relation types. Null for symmetric
 *  relations (synonym, antonym, family, confusable, homophone,
 *  homonym). */
export type RelationDirection = "forward" | "backward" | null;

/** One row as returned by public.dict_relations. The RPC already
 *  sorts in UI order, so the component renders in the array order. */
export interface WordRelation {
  relation: RelationKind;
  direction: RelationDirection;
  german: string;
  type: WordType;
  slug: string;
  level: CefrLevel;
  translation: {
    english?: string;
    turkish?: string;
  };
  /** Per-locale note. Shown in the user's UI language, if present. */
  note?: {
    en?: string;
    tr?: string;
  };
  /** Order inside `compound_part`; null for every other relation. */
  position: number | null;
}
