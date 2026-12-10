"use client";

import * as React from "react";
import { clsx } from "@/lib/utils/clsx";
import { Icon } from "@/components/atoms/Icon/Icon";
import type {
  DictionaryEntry,
  DictLocale,
  CaseRow,
  ConjugationRow,
  LeveledExample,
  Collocation,
  WordRelation,
} from "./types";
import { STR, TYPE_LABEL, CASE_LABEL_TR, pick } from "./strings";
import { WordRelations } from "./WordRelations";

/**
 * GrammarInfoModule, rebranded "Word Anatomy".
 *
 * The one long card is gone; the module composes a sequence of
 * tightly-packed sub-cards, each dedicated to a single part of the
 * word anatomy. Per type:
 *
 *   NOUN:    1. Grammar (article + plural tiles, declension table)
 *            2. Samples (level tabs, one sentence at a time)
 *            3. Phrases (collocations)
 *
 *   VERB:    1. Conjugation (Präsens / Präteritum swipe + tabs)
 *            2. Perfekt + tags (aux + perfekt form tiles, tag pills)
 *            3. Samples
 *            4. Phrases
 *
 *   ADJ:     1. Comparison (Positiv / Komparativ / Superlativ tiles,
 *               + tag pills)
 *            2. Samples
 *            3. Phrases
 *
 *   ADVERB / OTHER: Tags (if any), Samples, Phrases.
 *
 * Shared pieces up top: flag card, summary row (re-identifies the
 * word when the user scrolled deep). Each sub-card uses SubCard
 * for a consistent header + body shell; gap between sub-cards is
 * tight (8px) so the stack reads as one anatomy strip, not four
 * disconnected boxes.
 */

const ARTICLE_COLOR = {
  der: "var(--article-der)",
  die: "var(--article-die)",
  das: "var(--article-das)",
} as const;

export interface GrammarInfoModuleProps {
  entry: DictionaryEntry;
  locale: DictLocale;
  /** Related words live below Common phrases and above the Flag
   *  card, so this module now owns them too. Empty array means
   *  the Related words section is skipped. */
  relations?: WordRelation[];
  /** Base path for the related-word link slugs, e.g. "/dictionary"
   *  or "/tr/sozluk". Required when relations are non-empty. */
  hrefPrefix?: string;
  /** When wrapped in GrammarInfoDisclosure, the disclosure trigger
   *  already carries the title, so hide the inner header. */
  hideHeader?: boolean;
  className?: string;
}

export function GrammarInfoModule({
  entry,
  locale,
  relations,
  hrefPrefix,
  hideHeader = false,
  className,
}: GrammarInfoModuleProps) {
  // Translation of German content now follows the URL locale,
  // same as the chrome text. There is one language switch on the
  // page, not two.
  const tLang: DictLocale = locale;
  const isNoun = entry.type === "noun" && !!entry.noun;
  const isVerb = entry.type === "verb" && !!entry.verb;
  const isAdj = entry.type === "adjective" && !!entry.adjective;

  const hasNounGrammar =
    isNoun && (!!entry.noun!.plural || !!entry.noun!.declension);
  const hasConjugation =
    isVerb &&
    ((entry.verb!.present && entry.verb!.present.length > 0) ||
      (entry.verb!.praeteritum && entry.verb!.praeteritum.length > 0));
  const hasPerfekt =
    isVerb &&
    (!!entry.verb!.auxiliary || !!entry.verb!.perfektForm);
  const hasComparison =
    isAdj &&
    (!!entry.adjective!.komparativ || !!entry.adjective!.superlativ);
  const hasAdjDeclension = isAdj && !!entry.adjective!.declensionWeak;

  // Tags render on the WordCard hero row now, not in this module.

  // Samples now live entirely on the WordCard (level pill switcher
  // in the hero). This module skips them.
  const hasPhrases =
    !!entry.collocations && entry.collocations.length > 0;

  const hasRelations = !!relations && relations.length > 0;
  const anything =
    hasNounGrammar ||
    hasConjugation ||
    hasPerfekt ||
    hasComparison ||
    hasAdjDeclension ||
    hasPhrases ||
    hasRelations;
  if (!anything) return null;

  return (
    <section
      aria-label={pick(STR.grammarInfo, locale)}
      className={clsx(
        // Flat stack: every piece (flag, summary, grammar, samples,
        // phrases) is a sibling card at the same level. No wrapper
        // card wraps them.
        "flex flex-col gap-2",
        hideHeader ? "" : "rounded-[24px] p-5 sm:p-6",
        className,
      )}
      style={
        hideHeader
          ? undefined
          : {
              background: "var(--surface-card)",
              border: "1px solid var(--border)",
            }
      }
    >
      {hideHeader ? null : (
        <div className="flex items-baseline justify-between mb-1">
          <h2 className="font-sans font-bold text-[18px] sm:text-[20px] text-fg m-0">
            {pick(STR.grammarInfo, locale)}
          </h2>
          <span
            className="font-sans text-[11px] uppercase text-fg-faint"
            style={{ letterSpacing: "0.4px" }}
          >
            {pick(TYPE_LABEL[entry.type], locale)}
          </span>
        </div>
      )}

      {hasNounGrammar ? (
        <NounGrammarCard entry={entry} locale={locale} />
      ) : null}

      {isVerb ? (
        <VerbGrammarCard entry={entry} locale={locale} />
      ) : null}

      {hasConjugation ? (
        <ConjugationCard entry={entry} locale={locale} />
      ) : null}

      {hasComparison ? (
        <AdjectiveCard entry={entry} locale={locale} />
      ) : null}

      {isAdj && entry.adjective?.declensionWeak ? (
        <AdjectiveDeclensionCard entry={entry} locale={locale} />
      ) : null}

      {/* Grammar tags live on the WordCard hero row for every type
          now, so there is no standalone TagsOnlyCard section here. */}

      {hasPhrases ? (
        <PhrasesCard
          collocations={entry.collocations!}
          locale={locale}
          tLang={tLang}
        />
      ) : null}

      {relations && relations.length > 0 && hrefPrefix ? (
        <WordRelations
          relations={relations}
          locale={locale}
          hrefPrefix={hrefPrefix}
        />
      ) : null}

      {/* Flag card last: an escape hatch for data errors, read only
          when the user has scrolled past the real content. */}
      <FlagCard entry={entry} locale={locale} />
    </section>
  );
}

/* ================================================================ *
 *  Shared SubCard shell                                             *
 * ================================================================ */

function SubCard({
  title,
  action,
  children,
  className,
}: {
  title?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={clsx(
        "rounded-2xl p-4 flex flex-col gap-3",
        className,
      )}
      style={{
        background: "var(--surface-card)",
        border: "1px solid var(--border)",
      }}
    >
      {title || action ? (
        <div className="flex items-center justify-between gap-3">
          {title ? (
            <h3
              className="font-sans font-semibold text-[11px] uppercase text-fg-faint m-0"
              style={{ letterSpacing: "0.5px" }}
            >
              {title}
            </h3>
          ) : (
            <span />
          )}
          {action}
        </div>
      ) : null}
      {children}
    </div>
  );
}

/* ================================================================ *
 *  Flag card                                                        *
 * ================================================================ */

function FlagCard({
  entry,
  locale,
}: {
  entry: DictionaryEntry;
  locale: DictLocale;
}) {
  const subject = encodeURIComponent(
    `Dictionary: ${entry.german} (${entry.slug})`,
  );
  return (
    <a
      href={`mailto:hello@genauapp.io?subject=${subject}`}
      className="flex items-start gap-3 rounded-xl p-3 no-underline hover:opacity-80 transition-opacity"
      style={{ background: "var(--surface-sunk)" }}
    >
      <span className="text-fg-muted mt-0.5" aria-hidden>
        <Icon name="flag" className="w-5 h-5" />
      </span>
      <span className="flex flex-col">
        <span className="font-sans font-semibold text-[14px] text-fg">
          {pick(STR.flagTitle, locale)}
        </span>
        <span className="font-sans text-[13px] text-fg-muted">
          {pick(STR.flagBody, locale)}
        </span>
      </span>
    </a>
  );
}


/* ================================================================ *
 *  Noun grammar card                                                *
 * ================================================================ */

function NounGrammarCard({
  entry,
  locale,
}: {
  entry: DictionaryEntry;
  locale: DictLocale;
}) {
  const n = entry.noun!;
  const color = ARTICLE_COLOR[n.article];
  return (
    <SubCard
      title={pick(STR.nounDetails, locale)}
      action={
        n.nDeclension ? (
          <span
            className="inline-flex items-center px-2 py-0.5 rounded-full font-sans font-semibold text-[10px]"
            style={{
              color: "var(--accent)",
              background:
                "color-mix(in srgb, var(--accent) 10%, transparent)",
              border:
                "1px solid color-mix(in srgb, var(--accent) 30%, transparent)",
              letterSpacing: "0.3px",
            }}
          >
            {pick(STR.nDeclination, locale)}
          </span>
        ) : null
      }
    >
      <div className="grid grid-cols-2 gap-2">
        <Tile label={pick(STR.article, locale)} value={n.article} valueColor={color} />
        <Tile
          label={pick(STR.plural, locale)}
          value={n.plural ?? pick(STR.noPlural, locale)}
        />
      </div>

      {n.declension && n.declension.length > 0 ? (
        <div className="flex flex-col gap-2 mt-1">
          <div
            className="font-sans font-bold text-[12px] uppercase text-fg-muted"
            style={{ letterSpacing: "0.4px" }}
          >
            {pick(STR.declension, locale)}
          </div>
          <DeclensionTable
            rows={n.declension}
            articleColor={color}
            locale={locale}
          />
        </div>
      ) : null}
    </SubCard>
  );
}

/* ================================================================ *
 *  Verb grammar card                                                *
 *                                                                   *
 *  iOS parity: GenauAppDictionary/Features/WordDetail/Sections/     *
 *  VerbGrammarView.swift. Faz 1 scope is the top layer only:        *
 *                                                                   *
 *    1. Perfekt tile row    (Hilfsverb + Perfekt form)              *
 *    2. Partizip tile row   (Partizip I + Partizip II)              *
 *    3. Tags pill row       (web-only; iOS carries tags elsewhere)  *
 *                                                                   *
 *  The pill stepper and per-tense conjugation grids land in Faz 2.  *
 *  Until then the existing ConjugationCard (Präsens/Präteritum      *
 *  swipe) still renders below this card.                            *
 * ================================================================ */

/** Auxiliary chip colours, lifted from iOS GrammarTag tokens so the
 *  two platforms show the same violet/cyan split for sein/haben. */
const HILFSVERB_COLOR: Record<"haben" | "sein", string> = {
  haben: "#0891B2", // iOS hatHaben cyan
  sein: "#7C3AED",  // iOS hatSein violet
};

function VerbGrammarCard({
  entry,
  locale,
}: {
  entry: DictionaryEntry;
  locale: DictLocale;
}) {
  const v = entry.verb!;
  const hasPerfekt = !!v.auxiliary || !!v.perfektForm;
  const hasPartizip = !!v.partizip1 || !!v.partizip2;

  // Grammar tags render on the WordCard (hero chip row under the
  // translation), not here. This card is only for the tile rows.
  if (!hasPerfekt && !hasPartizip) return null;

  // One combined "Fiil bilgileri" (Verb details) card: Perfekt row
  // (auxiliary + perfektForm) on top, Partizip row (I + II) below.
  // Matches iOS Dictionary's single verb-info card.
  return (
    <SubCard title={pick(STR.verbDetails, locale)}>
      <div className="flex flex-col gap-4">
        {hasPerfekt ? (
          <div className="flex flex-col gap-2">
            <div
              className="font-sans text-[11px] uppercase text-fg-faint"
              style={{ letterSpacing: "0.4px" }}
            >
              {pick(STR.perfekt, locale)}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {v.auxiliary ? (
                <Tile
                  label={pick(STR.auxiliary, locale)}
                  value={v.auxiliary}
                  valueColor={HILFSVERB_COLOR[v.auxiliary]}
                  outlined
                />
              ) : (
                <div />
              )}
              {v.perfektForm ? (
                <Tile
                  label={pick(STR.perfektForm, locale)}
                  value={v.perfektForm}
                />
              ) : (
                <div />
              )}
            </div>

            {v.auxiliaryAlt ? (
              <AuxiliaryAltLine aux={v.auxiliaryAlt} locale={locale} />
            ) : null}
          </div>
        ) : null}

        {hasPartizip ? (
          <div className="flex flex-col gap-2">
            <div
              className="font-sans text-[11px] uppercase text-fg-faint"
              style={{ letterSpacing: "0.4px" }}
            >
              {pick(STR.partizip, locale)}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {v.partizip1 ? (
                <Tile label="Partizip I" value={v.partizip1} />
              ) : (
                <div />
              )}
              {v.partizip2 ? (
                <Tile label="Partizip II" value={v.partizip2} />
              ) : (
                <div />
              )}
            </div>
          </div>
        ) : null}
      </div>
    </SubCard>
  );
}

/* ---------------------------------------------------------------- *
 *  Alternative-auxiliary line for verbs that take both (fahren,    *
 *  stehen, sitzen, fliegen, liegen, reiten, ...). Compact note     *
 *  under the primary Hilfsverb tile row.                           *
 * ---------------------------------------------------------------- */

function AuxiliaryAltLine({
  aux,
  locale,
}: {
  aux: NonNullable<DictionaryEntry["verb"]>["auxiliaryAlt"];
  locale: DictLocale;
}) {
  if (!aux) return null;
  const when =
    locale === "tr"
      ? aux.whenTr ?? aux.whenEn ?? aux.whenDe
      : aux.whenEn ?? aux.whenTr ?? aux.whenDe;
  const color = HILFSVERB_COLOR[aux.auxiliary];
  return (
    <div
      className="flex items-start gap-2 rounded-xl px-3 py-2 mt-2"
      style={{
        background: `color-mix(in srgb, ${color} 10%, transparent)`,
        border: `1px solid color-mix(in srgb, ${color} 28%, transparent)`,
      }}
    >
      <span
        aria-hidden
        className="inline-flex items-center justify-center shrink-0 mt-[1px]"
        style={{ color }}
      >
        <Icon name="info" className="w-4 h-4" />
      </span>
      <div className="font-sans text-[13px] leading-snug text-fg">
        <span className="text-fg-muted">
          {pick(STR.alsoAuxiliary, locale)}{" "}
        </span>
        <span className="font-bold" style={{ color }}>
          {aux.auxiliary}
        </span>
        {when ? (
          <span className="text-fg-muted">
            {" "}
            · {when}
          </span>
        ) : null}
      </div>
    </div>
  );
}

/* ================================================================ *
 *  Verb conjugation card (Präsens / Präteritum swipe)               *
 * ================================================================ */

function ConjugationCard({
  entry,
  locale,
}: {
  entry: DictionaryEntry;
  locale: DictLocale;
}) {
  const v = entry.verb!;

  // One entry per tense the verb actually has, plus an Imperativ tab
  // when present. Tense names stay in German because that is how
  // every German-learning textbook, Duden and grammar app labels
  // them; translating them to "simple past" or "geçmiş zaman" in
  // a 12px pill would be both ambiguous and disorienting.
  type TenseKind = "table" | "imperativ";
  type TensePage =
    | {
        kind: "table";
        key: string;
        title: string;
        rows: ConjugationRow[];
      }
    | {
        kind: "imperativ";
        key: "imperativ";
        title: string;
        forms: NonNullable<DictionaryEntry["verb"]>["imperativ"];
      };

  const pages: TensePage[] = [];
  const pushTable = (
    key: string,
    title: { en: string; tr: string },
    rows: ConjugationRow[] | undefined | null,
  ) => {
    if (rows && rows.length > 0) {
      pages.push({ kind: "table", key, title: pick(title, locale), rows });
    }
  };

  pushTable("present", STR.praesens, v.present);
  pushTable("praeteritum", STR.praeteritum, v.praeteritum);
  pushTable("perfekt", STR.perfekt, v.perfekt);
  pushTable("plusquamperfekt", STR.plusquamperfekt, v.plusquamperfekt);
  pushTable("futur1", STR.futur1, v.futur1);
  pushTable("konjunktiv1", STR.konjunktiv1, v.konjunktiv1);
  pushTable("konjunktiv2", STR.konjunktiv2, v.konjunktiv2);
  pushTable("konjunktiv2Wuerde", STR.konjunktiv2Wuerde, v.konjunktiv2Wuerde);
  if (v.imperativ && (v.imperativ.du || v.imperativ.ihr || v.imperativ.Sie)) {
    pages.push({
      kind: "imperativ",
      key: "imperativ",
      title: pick(STR.imperativ, locale),
      forms: v.imperativ,
    });
  }

  const [active, setActive] = React.useState(0);
  React.useEffect(() => {
    // Reset to first tense when the verb changes.
    setActive(0);
  }, [entry.slug]);

  if (pages.length === 0) return null;
  const current = pages[Math.min(active, pages.length - 1)];
  const isImpersonal = !!v.impersonal;

  // Variant picker: Perfekt and Plusquamperfekt can carry an
  // alternate form. For dual-aux verbs (fahren, stehen, …) the
  // DB stores perfekt_alt / plusquamperfekt_alt with the other
  // auxiliary. For modal verbs (dürfen, können, …) it stores
  // perfekt_ersatzinfinitiv / plusquamperfekt_ersatzinfinitiv
  // with the "hat … dürfen" Ersatzinfinitiv construction. Only
  // one of the two is present at a time per verb.
  type VariantMode = "standard" | "alt" | "ersatz";
  const [variant, setVariant] = React.useState<VariantMode>("standard");
  React.useEffect(() => {
    setVariant("standard");
  }, [entry.slug, current.key]);

  let altRows: ConjugationRow[] | undefined;
  let altKind: "alt" | "ersatz" | null = null;
  if (current.kind === "table") {
    if (current.key === "perfekt") {
      if (v.perfektAlt && v.perfektAlt.length > 0) {
        altRows = v.perfektAlt;
        altKind = "alt";
      } else if (
        v.perfektErsatzinfinitiv &&
        v.perfektErsatzinfinitiv.length > 0
      ) {
        altRows = v.perfektErsatzinfinitiv;
        altKind = "ersatz";
      }
    } else if (current.key === "plusquamperfekt") {
      if (v.plusquamperfektAlt && v.plusquamperfektAlt.length > 0) {
        altRows = v.plusquamperfektAlt;
        altKind = "alt";
      } else if (
        v.plusquamperfektErsatzinfinitiv &&
        v.plusquamperfektErsatzinfinitiv.length > 0
      ) {
        altRows = v.plusquamperfektErsatzinfinitiv;
        altKind = "ersatz";
      }
    }
  }
  const showingAlt =
    altKind !== null && altRows !== undefined && variant !== "standard";
  const activeRows: ConjugationRow[] | null =
    current.kind === "table"
      ? showingAlt
        ? altRows!
        : current.rows
      : null;
  const variantHint = showingAlt
    ? altKind === "alt"
      ? pick(STR.variantAltHint, locale)
      : pick(STR.variantErsatzHint, locale)
    : null;

  // Impersonal verbs (regnen, schneien, …) only ever take an
  // er/sie/es form in each tense, and in a real sentence they
  // always appear with "es" ("es regnet", "es schneit"). Rewrite
  // the pronoun column so the table reads the way the verb is
  // actually used, and drop the "sie/Sie" plural row that the
  // transformer sometimes leaves in on these verbs.
  const projectRows = React.useCallback(
    (rows: ConjugationRow[]): ConjugationRow[] => {
      if (!isImpersonal) return rows;
      return rows
        .filter((r) => r.pronoun === "er/sie/es")
        .map((r) => ({ pronoun: "es", form: r.form }));
    },
    [isImpersonal],
  );

  return (
    <SubCard>
      {isImpersonal ? (
        <div
          className="flex items-start gap-2 rounded-xl px-3 py-2"
          style={{
            background: "color-mix(in srgb, var(--fg) 5%, transparent)",
            border: "1px solid var(--border)",
          }}
        >
          <span
            aria-hidden
            className="inline-flex items-center justify-center shrink-0 mt-[1px] text-fg-muted"
          >
            <Icon name="info" className="w-4 h-4" />
          </span>
          <div className="font-sans text-[13px] leading-snug text-fg">
            <span className="font-semibold">
              {pick(STR.impersonalLabel, locale)}
            </span>
            <span className="text-fg-muted">
              {" "}
              · {pick(STR.impersonalHint, locale)}
            </span>
          </div>
        </div>
      ) : null}

      {/* Tense picker: horizontal pill row, scrolls when it does not
          fit. Keeps all 8+ tenses reachable without stacking the UI
          into a two-row tab bar on mobile. */}
      <div
        className="flex items-center gap-1 overflow-x-auto"
        style={{
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        {pages.map((p, i) => {
          const selected = i === active;
          const isPreferred =
            (v.konjunktiv2Preferred === "synthetic" &&
              p.key === "konjunktiv2") ||
            (v.konjunktiv2Preferred === "wuerde" &&
              p.key === "konjunktiv2Wuerde");
          return (
            <button
              key={p.key}
              type="button"
              onClick={() => setActive(i)}
              aria-pressed={selected}
              title={isPreferred ? pick(STR.preferredForm, locale) : undefined}
              className="shrink-0 inline-flex items-center gap-1 justify-center px-3 py-1 rounded-full font-sans font-semibold text-[12px] transition-colors"
              style={{
                color: selected
                  ? "var(--surface-card)"
                  : isPreferred
                    ? "var(--accent)"
                    : "var(--fg-muted)",
                background: selected ? "var(--fg)" : "transparent",
                border: selected
                  ? "1px solid var(--fg)"
                  : isPreferred
                    ? "1px solid color-mix(in srgb, var(--accent) 50%, transparent)"
                    : "1px solid var(--border)",
              }}
            >
              {p.key === "present"
                ? "Präsens"
                : p.key === "praeteritum"
                  ? "Präteritum"
                  : p.key === "perfekt"
                    ? "Perfekt"
                    : p.key === "plusquamperfekt"
                      ? "Plusquamperfekt"
                      : p.key === "futur1"
                        ? "Futur I"
                        : p.key === "konjunktiv1"
                          ? "Konjunktiv I"
                          : p.key === "konjunktiv2"
                            ? "Konjunktiv II"
                            : p.key === "konjunktiv2Wuerde"
                              ? "Konj. II (würde)"
                              : p.key === "imperativ"
                                ? "Imperativ"
                                : p.title}
              {isPreferred ? (
                <span
                  aria-hidden
                  className="inline-block rounded-full"
                  style={{
                    width: 6,
                    height: 6,
                    background: selected
                      ? "var(--surface-card)"
                      : "var(--accent)",
                  }}
                />
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Variant switcher: only on Perfekt / Plusquamperfekt tabs
          and only when the DB carries a second form for this verb. */}
      {altKind && altRows && activeRows ? (
        <div className="flex flex-col gap-1.5">
          <div
            className="inline-flex p-1 rounded-full self-start"
            style={{
              background: "var(--surface-sunk)",
              border: "1px solid var(--border)",
            }}
          >
            <button
              type="button"
              onClick={() => setVariant("standard")}
              aria-pressed={!showingAlt}
              className="inline-flex items-center justify-center px-3 py-1 rounded-full font-sans font-semibold text-[12px] transition-colors"
              style={{
                color: !showingAlt
                  ? "var(--surface-card)"
                  : "var(--fg-muted)",
                background: !showingAlt ? "var(--fg)" : "transparent",
              }}
            >
              {pick(STR.variantStandard, locale)}
            </button>
            <button
              type="button"
              onClick={() =>
                setVariant(altKind === "alt" ? "alt" : "ersatz")
              }
              aria-pressed={showingAlt}
              className="inline-flex items-center justify-center px-3 py-1 rounded-full font-sans font-semibold text-[12px] transition-colors"
              style={{
                color: showingAlt
                  ? "var(--surface-card)"
                  : "var(--fg-muted)",
                background: showingAlt ? "var(--fg)" : "transparent",
              }}
            >
              {altKind === "alt"
                ? pick(STR.variantAlt, locale)
                : pick(STR.variantErsatzinfinitiv, locale)}
            </button>
          </div>
          {variantHint ? (
            <div
              className="font-sans text-[12px] text-fg-muted leading-snug"
            >
              {variantHint}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Active tense content. */}
      {current.kind === "table" && activeRows ? (
        <ConjugationTable
          rows={projectRows(activeRows)}
          locale={locale}
        />
      ) : current.kind === "imperativ" ? (
        <ImperativeTable forms={current.forms} locale={locale} />
      ) : null}
    </SubCard>
  );
}

function ImperativeTable({
  forms,
  locale,
}: {
  forms: NonNullable<DictionaryEntry["verb"]>["imperativ"];
  locale: DictLocale;
}) {
  if (!forms) return null;
  const rows: Array<{ pronoun: string; form: string }> = [];
  if (forms.du) rows.push({ pronoun: "du", form: forms.du });
  if (forms.ihr) rows.push({ pronoun: "ihr", form: forms.ihr });
  if (forms.Sie) rows.push({ pronoun: "Sie", form: forms.Sie });
  if (rows.length === 0) return null;
  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ border: "1px solid var(--border)" }}
    >
      <div
        className="grid grid-cols-[110px_1fr]"
        style={{ background: "var(--surface-sunk)" }}
      >
        <HeadCell>{pick(STR.pronoun, locale)}</HeadCell>
        <HeadCell>{pick(STR.form, locale)}</HeadCell>
      </div>
      {rows.map((r, i) => (
        <div
          key={r.pronoun}
          className="grid items-center grid-cols-[110px_1fr]"
          style={{
            borderTop:
              i === 0 ? undefined : "1px solid var(--border)",
            background:
              i % 2 === 1
                ? "color-mix(in srgb, var(--fg) 3%, transparent)"
                : undefined,
          }}
        >
          <BodyCell>
            <span className="font-sans text-fg-muted">{r.pronoun}</span>
          </BodyCell>
          <BodyCell>
            <span className="font-sans font-semibold text-fg">
              {r.form}
            </span>
          </BodyCell>
        </div>
      ))}
    </div>
  );
}

/* ================================================================ *
 *  Adjective card                                                   *
 * ================================================================ */

function AdjectiveCard({
  entry,
  locale,
}: {
  entry: DictionaryEntry;
  locale: DictLocale;
}) {
  const a = entry.adjective!;
  return (
    <SubCard title={pick(STR.comparison, locale)}>
      <div className="grid grid-cols-3 gap-2">
        <Tile label={pick(STR.positive, locale)} value={a.positive} />
        {a.komparativ ? (
          <Tile label={pick(STR.komparativ, locale)} value={a.komparativ} />
        ) : (
          <div />
        )}
        {a.superlativ ? (
          <Tile label={pick(STR.superlativ, locale)} value={a.superlativ} />
        ) : (
          <div />
        )}
      </div>
    </SubCard>
  );
}

function AdjectiveDeclensionCard({
  entry,
  locale,
}: {
  entry: DictionaryEntry;
  locale: DictLocale;
}) {
  const weak = entry.adjective?.declensionWeak;
  if (!weak) return null;
  const caseRows: Array<{
    key: "nom" | "akk" | "dat" | "gen";
    label: string;
  }> = [
    { key: "nom", label: "Nominativ" },
    { key: "akk", label: "Akkusativ" },
    { key: "dat", label: "Dativ" },
    { key: "gen", label: "Genitiv" },
  ];

  // Reusable column template. Case column wider than cell columns
  // so "Belirtme" / "Akkusativ" never truncate.
  const colTpl = "grid grid-cols-[110px_1fr_1fr_1fr_1fr] gap-3";

  return (
    <SubCard title={pick(STR.weakDeclension, locale)}>
      <div className="font-sans text-[13px] text-fg-muted leading-snug">
        {pick(STR.weakDeclensionHint, locale)}
      </div>

      <div className="overflow-x-auto">
        <div
          className="min-w-[520px] rounded-xl overflow-hidden"
          style={{ border: "1px solid var(--border)" }}
        >
          {/* Header row: gender columns tinted with article colour
              tokens so the masculine / feminine / neuter columns
              read at a glance. Case label column is a neutral
              placeholder cell. */}
          <div
            className={clsx(
              colTpl,
              "px-3 py-3 font-sans font-bold text-[13px] uppercase",
            )}
            style={{
              background: "var(--surface-sunk)",
              letterSpacing: "0.4px",
            }}
          >
            <span />
            <span style={{ color: "var(--article-der)" }}>
              {pick(STR.gMasc, locale)}
            </span>
            <span style={{ color: "var(--article-die)" }}>
              {pick(STR.gFem, locale)}
            </span>
            <span style={{ color: "var(--article-das)" }}>
              {pick(STR.gNeut, locale)}
            </span>
            <span className="text-fg-muted">
              {pick(STR.gPl, locale)}
            </span>
          </div>

          {caseRows.map((r, i) => {
            const row = weak[r.key];
            const trLabel =
              locale === "tr"
                ? CASE_LABEL_TR[r.label] ?? r.label
                : r.label;
            return (
              <div
                key={r.key}
                className={clsx(colTpl, "px-3 py-3 items-center")}
                style={{
                  borderTop:
                    i === 0 ? undefined : "1px solid var(--border)",
                  background:
                    i % 2 === 0
                      ? "transparent"
                      : "color-mix(in srgb, var(--fg) 3%, transparent)",
                }}
              >
                <span
                  className="font-sans font-semibold text-[14px] text-fg-muted"
                >
                  {trLabel}
                </span>
                <span className="font-sans text-[15px] text-fg">
                  {row.m}
                </span>
                <span className="font-sans text-[15px] text-fg">
                  {row.f}
                </span>
                <span className="font-sans text-[15px] text-fg">
                  {row.n}
                </span>
                <span className="font-sans text-[15px] text-fg">
                  {row.pl}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </SubCard>
  );
}

/* ================================================================ *
 *  Common phrases card                                              *
 * ================================================================ */

function PhrasesCard({
  collocations,
  locale,
  tLang,
}: {
  collocations: Collocation[];
  locale: DictLocale;
  tLang: DictLocale;
}) {
  return (
    <SubCard title={pick(STR.commonPhrases, locale)}>
      <ul className="flex flex-col gap-2 m-0 list-none p-0">
        {collocations.map((c, i) => {
          const gloss =
            tLang === "tr" ? c.tr ?? c.en : c.en ?? c.tr;
          return (
            <li
              key={`col-${i}`}
              className="flex flex-col gap-0.5"
              style={{
                paddingTop: i === 0 ? 0 : 8,
                borderTop: i === 0 ? undefined : "1px solid var(--border)",
              }}
            >
              <span className="font-sans font-semibold text-[16px] text-fg leading-snug">
                {c.de}
              </span>
              {gloss ? (
                <span className="font-sans text-[14px] text-fg-muted leading-snug">
                  {gloss}
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>
    </SubCard>
  );
}

/* ================================================================ *
 *  Shared primitives: Tile, DeclensionTable, ConjugationTable       *
 * ================================================================ */

function Tile({
  label,
  value,
  valueColor,
  outlined = false,
}: {
  label: string;
  value: string;
  valueColor?: string;
  outlined?: boolean;
}) {
  // Label up top, value below. Reads like a definition list and
  // matches the way every grammar textbook captions its forms
  // ("Positiv: groß", "Perfekt: ist gefahren"). Label font sized
  // to be actually legible (12px, not 10px).
  return (
    <div
      className="flex flex-col items-center justify-center rounded-xl py-3 px-3 gap-1"
      style={{
        background: "var(--surface-sunk)",
        border:
          outlined && valueColor
            ? `1px solid color-mix(in srgb, ${valueColor} 40%, transparent)`
            : "1px solid var(--border)",
      }}
    >
      <div
        className="font-sans font-semibold text-[12px] uppercase text-fg-muted"
        style={{ letterSpacing: "0.5px" }}
      >
        {label}
      </div>
      <div
        className="font-sans font-bold leading-none text-[18px] sm:text-[20px]"
        style={{ color: valueColor ?? "var(--fg)" }}
      >
        {value}
      </div>
    </div>
  );
}

function DeclensionTable({
  rows,
  articleColor,
  locale,
}: {
  rows: CaseRow[];
  articleColor: string;
  locale: DictLocale;
}) {
  const hasPluralCol = rows.some((r) => r.plural);
  const cols = hasPluralCol
    ? "grid-cols-[140px_1fr_1fr_1fr]"
    : "grid-cols-[140px_1fr_1fr]";
  // 520px floor when the plural column is present, 420px otherwise.
  // Keeps every cell legible and lets the container scroll
  // horizontally on narrow mobile viewports instead of squeezing.
  const minW = hasPluralCol ? "min-w-[520px]" : "min-w-[420px]";
  return (
    <div className="overflow-x-auto">
      <div
        className={clsx("rounded-xl overflow-hidden", minW)}
        style={{ border: "1px solid var(--border)" }}
      >
        {/* Header strip, same treatment as the weak-declension
            table. Definite column labelled in the article color
            to echo the hero WordCard tint. */}
        <div
          className={clsx("grid", cols)}
          style={{ background: "var(--surface-sunk)" }}
        >
          <HeadCell>{pick(STR.case, locale)}</HeadCell>
          <HeadCell>
            <span style={{ color: articleColor }}>
              {pick(STR.definite, locale)}
            </span>
          </HeadCell>
          <HeadCell>{pick(STR.indefinite, locale)}</HeadCell>
          {hasPluralCol ? (
            <HeadCell>{pick(STR.pluralCol, locale)}</HeadCell>
          ) : null}
        </div>

        {rows.map((r, i) => (
          <div
            key={r.label}
            className={clsx("grid items-center", cols)}
            style={{
              borderTop:
                i === 0 ? undefined : "1px solid var(--border)",
              background:
                i % 2 === 1
                  ? "color-mix(in srgb, var(--fg) 3%, transparent)"
                  : undefined,
            }}
          >
            <BodyCell>
              <div className="flex flex-col leading-tight">
                <span className="font-sans font-semibold text-[14px] text-fg">
                  {locale === "tr" && CASE_LABEL_TR[r.label]
                    ? CASE_LABEL_TR[r.label]
                    : r.label}
                </span>
                <span className="font-sans text-[12px] text-fg-faint">
                  {r.question}
                </span>
              </div>
            </BodyCell>
            <BodyCell>
              <span
                className="font-sans font-semibold"
                style={{ color: articleColor }}
              >
                {r.definite}
              </span>
            </BodyCell>
            <BodyCell>
              <span className="font-sans text-fg-muted">
                {r.indefinite}
              </span>
            </BodyCell>
            {hasPluralCol ? (
              <BodyCell>
                <span className="font-sans text-fg-muted">
                  {r.plural ?? ""}
                </span>
              </BodyCell>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

function ConjugationTable({
  rows,
  locale,
}: {
  rows: ConjugationRow[];
  locale: DictLocale;
}) {
  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ border: "1px solid var(--border)" }}
    >
      <div
        className="grid grid-cols-[1fr_2fr]"
        style={{ background: "var(--surface-sunk)" }}
      >
        <HeadCell>{pick(STR.pronoun, locale)}</HeadCell>
        <HeadCell>{pick(STR.form, locale)}</HeadCell>
      </div>
      {rows.map((r, i) => (
        <div
          key={r.pronoun}
          className="grid items-center grid-cols-[1fr_2fr]"
          style={{
            borderTop:
              i === 0 ? undefined : "1px solid var(--border)",
            background:
              i % 2 === 1
                ? "color-mix(in srgb, var(--fg) 3%, transparent)"
                : undefined,
          }}
        >
          <BodyCell>
            <span className="font-sans text-fg-muted">
              {r.pronoun}
            </span>
          </BodyCell>
          <BodyCell>
            <span className="font-sans font-semibold text-fg">
              {r.form}
            </span>
          </BodyCell>
        </div>
      ))}
    </div>
  );
}

function HeadCell({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="px-3 py-3 font-sans font-bold text-[12px] uppercase text-fg-muted"
      style={{ letterSpacing: "0.4px" }}
    >
      {children}
    </div>
  );
}

function BodyCell({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-3 py-3 flex items-center min-h-[44px] text-[15px]">
      {children}
    </div>
  );
}
