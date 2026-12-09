"use client";

import * as React from "react";
import { clsx } from "@/lib/utils/clsx";
import { Icon } from "@/components/atoms/Icon/Icon";
import type { DictionaryEntry, DictLocale } from "./types";
import { STR, TYPE_LABEL, pick } from "./strings";
import { useTranslationLang } from "./TranslationLangContext";

/**
 * WordCard, the lean primary card of a dictionary page.
 *
 * Mirrors the iOS SearchWordDetailView: article + word in one
 * article-colored unit for nouns, neutral for other types, a small
 * translation line, an optional rule pill (web addition), the
 * sample sentence block, and a toolbar row with speaker + bookmark
 * icons that open an "in the app" affordance (we do not play audio
 * on the web).
 *
 * The brief's extras (plural suffix, tag pills, collocations) do
 * not live here. They live in GrammarInfoModule below. This card
 * is the "quick answer" surface; the module is the "everything
 * else."
 */

const ARTICLE_COLOR = {
  der: "var(--article-der)",
  die: "var(--article-die)",
  das: "var(--article-das)",
} as const;

export interface WordCardProps {
  entry: DictionaryEntry;
  locale: DictLocale;
  className?: string;
}

export function WordCard({ entry, locale, className }: WordCardProps) {
  const isNoun = entry.type === "noun" && !!entry.noun;
  const articleColor = isNoun
    ? ARTICLE_COLOR[entry.noun!.article]
    : undefined;
  const heroColor = articleColor ?? "var(--fg)";
  // Translation shown uses the user's chosen translation language
  // (the dictionary toggle), falling back to the other translation
  // if the chosen one is missing.
  const tLang = useTranslationLang();
  const translation =
    tLang === "tr"
      ? entry.translations.turkish ?? entry.translations.english
      : entry.translations.english ?? entry.translations.turkish;
  const ruleText =
    locale === "tr"
      ? entry.rule?.turkish ?? entry.rule?.english
      : entry.rule?.english ?? entry.rule?.turkish;

  // All leveled examples, lowest level first so a new learner
  // lands on the easiest one. The in-card level switcher lets them
  // jump to A2, B1, ... without leaving the hero.
  const sortedSamples = React.useMemo(
    () =>
      [...entry.leveledExamples].sort((a, b) =>
        a.level.localeCompare(b.level),
      ),
    [entry.leveledExamples],
  );
  const [activeLevel, setActiveLevel] = React.useState<string | null>(
    sortedSamples[0]?.level ?? null,
  );
  // Reset when the user navigates to another entry: the previous
  // level key may not exist on the new word.
  React.useEffect(() => {
    setActiveLevel(sortedSamples[0]?.level ?? null);
  }, [sortedSamples]);
  const activeSample =
    sortedSamples.find((s) => s.level === activeLevel) ?? sortedSamples[0];

  // Verb's grammar tag on the main card (iOS pattern: Regular /
  // Separable / Irregular shows prominently next to the headword).
  // Grammar tags for the hero chip row, right under the translation.
  // Nouns already show their gender via the article color on the
  // headword, so masculine/feminine/neuter pills would duplicate that
  // signal; drop them. Everything else (irregular, separable,
  // accusative, +sein, reflexive, modal, etc.) stays.
  const heroTags = entry.tags.filter(
    (t) => !["masculine", "feminine", "neuter"].includes(t.key),
  );

  return (
    <article
      className={clsx(
        "rounded-[24px] flex flex-col gap-5",
        "p-5 sm:p-6",
        className,
      )}
      style={{
        background: "var(--surface-card)",
        border: "1px solid var(--border)",
        boxShadow: "0 4px 12px color-mix(in srgb, var(--fg) 4%, transparent)",
      }}
    >
      {/* Toolbar: speaker + bookmark (left) and type · level badge
          (right). Both action buttons are stubs that open the in-app
          CTA popover; the hooks point at the parent page via
          data-dict-action. */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            data-dict-action="speak"
            aria-label={pick(STR.listenInApp, locale)}
            title={pick(STR.listenInApp, locale)}
            className="inline-flex items-center justify-center text-fg-faint hover:text-fg transition-colors"
            style={{ width: 28, height: 28 }}
          >
            <Icon name="genau-voice-on" className="w-6 h-6" />
          </button>
          <button
            type="button"
            data-dict-action="bookmark"
            aria-label={pick(STR.saveInApp, locale)}
            title={pick(STR.saveInApp, locale)}
            className="inline-flex items-center justify-center text-fg-faint hover:text-fg transition-colors"
            style={{ width: 28, height: 28 }}
          >
            <Icon name="genau-bookmark-add" className="w-6 h-6" />
          </button>
        </div>
        <div
          className="font-sans text-[11px] uppercase text-fg-faint"
          style={{ letterSpacing: "0.6px" }}
        >
          {pick(TYPE_LABEL[entry.type], locale)} · {entry.level}
        </div>
      </div>

      {/* Hero block: article + word (whole unit tinted for nouns),
          translation line under, optional rule pill. Centered like
          the app. */}
      <div className="flex flex-col items-center gap-3 py-6 sm:py-8">
        {isNoun ? (
          <h1
            className="font-sans font-bold leading-[1.05] text-[30px] sm:text-[40px] text-center m-0"
            style={{ color: heroColor }}
          >
            <span>{entry.noun!.article}</span>{" "}
            <span>{entry.german}</span>
          </h1>
        ) : (
          <h1
            className="font-sans font-bold leading-[1.05] text-[30px] sm:text-[40px] text-center text-fg m-0"
          >
            {entry.german}
          </h1>
        )}

        {translation ? (
          <p className="font-sans text-[16px] sm:text-[18px] text-fg-muted text-center m-0">
            {translation}
          </p>
        ) : null}

        {heroTags.length > 0 ? (
          <div className="flex flex-wrap justify-center gap-2 mt-1">
            {heroTags.map((t) => (
              <GrammarTagPill key={t.key} tag={t} locale={locale} />
            ))}
          </div>
        ) : null}

        {ruleText ? (
          <div
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full mt-1"
            style={{
              color: heroColor,
              background: `color-mix(in srgb, ${heroColor} 10%, transparent)`,
              border: `1px solid color-mix(in srgb, ${heroColor} 30%, transparent)`,
            }}
          >
            <Icon
              name="genau-hint"
              className="w-4 h-4"
              style={{ color: heroColor }}
              aria-hidden
            />
            <span
              className="font-sans font-semibold text-[11px] uppercase"
              style={{
                color: `color-mix(in srgb, ${heroColor} 70%, var(--fg-muted))`,
                letterSpacing: "0.4px",
              }}
            >
              {pick(STR.rule, locale)}
            </span>
            <span className="font-sans font-semibold text-[14px]">
              {ruleText}
            </span>
          </div>
        ) : null}
      </div>

      {/* Sample sentence block. Header eyebrow on the left, level
          pill switcher on the right. The example translation follows
          the user's chosen translation language (the toggle), not
          the UI locale, so a Turkish visitor on /dictionary sees
          the TR gloss under the German sentence. */}
      {activeSample ? (
        <div
          className="rounded-2xl p-4"
          style={{ background: "var(--surface-sunk)" }}
        >
          <div className="flex items-center justify-between gap-3 mb-2">
            <div
              className="font-sans text-[12px] uppercase text-fg-faint"
              style={{ letterSpacing: "0.4px" }}
            >
              {pick(STR.sampleSentence, locale)}
            </div>
            {sortedSamples.length > 1 ? (
              <div
                role="tablist"
                aria-label={pick(STR.sampleSentence, locale)}
                className="flex items-center gap-1"
              >
                {sortedSamples.map((s) => {
                  const selected = s.level === activeSample.level;
                  return (
                    <button
                      key={s.level}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveLevel(s.level)}
                      className={clsx(
                        "font-sans font-semibold text-[11px] px-2 py-0.5 rounded-full transition-colors",
                        selected
                          ? "text-white"
                          : "text-fg-muted hover:text-fg",
                      )}
                      style={{
                        letterSpacing: "0.4px",
                        background: selected
                          ? "var(--accent)"
                          : "transparent",
                        border: selected
                          ? "1px solid var(--accent)"
                          : "1px solid var(--border)",
                      }}
                    >
                      {s.level}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
          <p className="font-sans font-semibold text-[16px] text-fg m-0 leading-snug">
            {activeSample.de}
          </p>
          {(() => {
            const exGloss =
              tLang === "tr"
                ? activeSample.tr ?? activeSample.en
                : activeSample.en ?? activeSample.tr;
            return exGloss ? (
              <p className="font-sans text-[14px] text-fg-muted mt-1 m-0 leading-snug">
                {exGloss}
              </p>
            ) : null;
          })()}
        </div>
      ) : null}

    </article>
  );
}

/* ------------------------------------------------------------------ *
 *  GrammarTagPill, exported here so WordCard + GrammarInfoModule     *
 *  share the same pill shape.                                        *
 * ------------------------------------------------------------------ */

const TAG_COLOR: Record<string, string> = {
  ok: "var(--ok, #22C55E)",
  warn: "#E8A838",
  danger: "var(--accent)",
  info: "#7C3AED",
  neutral: "var(--fg-muted)",
};

export function GrammarTagPill({
  tag,
  locale,
}: {
  tag: {
    label: { en: string; tr: string };
    tone: keyof typeof TAG_COLOR;
  };
  locale: DictLocale;
}) {
  const color = TAG_COLOR[tag.tone] ?? TAG_COLOR.neutral;
  const text = locale === "tr" ? tag.label.tr : tag.label.en;
  return (
    <span
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-sans font-semibold text-[12px]"
      style={{
        color,
        background: `color-mix(in srgb, ${color} 10%, transparent)`,
        border: `1px solid color-mix(in srgb, ${color} 30%, transparent)`,
      }}
    >
      <span
        aria-hidden
        className="inline-block"
        style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: color,
        }}
      />
      {text}
    </span>
  );
}
