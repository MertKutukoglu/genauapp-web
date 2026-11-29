import type { Meta, StoryObj } from "@storybook/react";
import { WordCard } from "./WordCard";
import { GrammarInfoModule } from "./GrammarInfoModule";
import { GrammarInfoDisclosure } from "./GrammarInfoDisclosure";
import { DICT_ENTRIES } from "@/content/dictionary/entries";

/**
 * Stories for the Dictionary molecules. Each story renders a real
 * entry from the prototype entries file so the preview matches what
 * ships on the live route.
 */

const meta: Meta<typeof WordCard> = {
  title: "Molecules/Dictionary",
  component: WordCard,
  parameters: {
    layout: "centered",
  },
};

export default meta;

type Story = StoryObj<typeof WordCard>;

function page(slug: string, locale: "en" | "tr" = "en") {
  const entry = DICT_ENTRIES.find((e) => e.slug === slug)!;
  return (
    <div style={{ width: 420, display: "flex", flexDirection: "column", gap: 20 }}>
      <WordCard entry={entry} locale={locale} />
      <GrammarInfoDisclosure entry={entry} locale={locale} />
    </div>
  );
}

function pageOpen(slug: string, locale: "en" | "tr" = "en") {
  const entry = DICT_ENTRIES.find((e) => e.slug === slug)!;
  return (
    <div style={{ width: 420, display: "flex", flexDirection: "column", gap: 20 }}>
      <WordCard entry={entry} locale={locale} />
      <GrammarInfoDisclosure entry={entry} locale={locale} defaultOpen />
    </div>
  );
}

export const NounWithRule_EN: Story = {
  name: "Noun · die Erfahrung (EN)",
  render: () => page("erfahrung", "en"),
};

export const NounWithRule_TR: Story = {
  name: "Noun · die Erfahrung (TR)",
  render: () => page("erfahrung", "tr"),
};

export const NounNoRule_EN: Story = {
  name: "Noun · das Buch (EN)",
  render: () => page("buch", "en"),
};

export const Verb_EN: Story = {
  name: "Verb · buchstabieren (EN)",
  render: () => page("buchstabieren", "en"),
};

export const Verb_TR: Story = {
  name: "Verb · buchstabieren (TR)",
  render: () => page("buchstabieren", "tr"),
};

export const Adjective_EN: Story = {
  name: "Adjective · gut (EN)",
  render: () => page("gut", "en"),
};

export const NounOpen_EN: Story = {
  name: "Noun open · die Erfahrung (EN)",
  render: () => pageOpen("erfahrung", "en"),
};

export const VerbOpen_EN: Story = {
  name: "Verb open · buchstabieren (EN)",
  render: () => pageOpen("buchstabieren", "en"),
};

export const RawModule: Story = {
  name: "Raw GrammarInfoModule (no disclosure)",
  render: () => (
    <div style={{ width: 420 }}>
      <GrammarInfoModule entry={DICT_ENTRIES[0]} locale="en" />
    </div>
  ),
};

export const CardOnly_Noun: Story = {
  name: "WordCard alone · die Erfahrung",
  render: () => (
    <div style={{ width: 420 }}>
      <WordCard entry={DICT_ENTRIES[0]} locale="en" />
    </div>
  ),
};

export const CardOnly_Verb: Story = {
  name: "WordCard alone · buchstabieren",
  render: () => (
    <div style={{ width: 420 }}>
      <WordCard
        entry={DICT_ENTRIES.find((e) => e.slug === "buchstabieren")!}
        locale="en"
      />
    </div>
  ),
};

/* -----------------------------------------------------------------
 *  Verb Grammar v2.1 fixtures
 *
 *  Six verbs seeded from live dict_entries with the full v2.1 details
 *  payload (partizip1/2, perfekt / plusquamperfekt / futur1 / konjunktiv1 /
 *  konjunktiv2 / konjunktiv2_wuerde tables, imperativ, auxiliary_alt,
 *  ersatzinfinitiv). The current GrammarInfoDisclosure does not yet read
 *  the new fields, so these stories render the same way as the
 *  hand-authored verbs for now. They start to diverge in Faz 1.
 * ----------------------------------------------------------------- */

export const VerbV2_Anrufen: Story = {
  name: "Verb v2.1 · anrufen (separable, EN, open)",
  render: () => pageOpen("anrufen", "en"),
};

export const VerbV2_SichAnmelden: Story = {
  name: "Verb v2.1 · sich anmelden (reflexive, TR, open)",
  render: () => pageOpen("anmelden-verb", "tr"),
};

export const VerbV2_Fahren: Story = {
  name: "Verb v2.1 · fahren (auxiliary_alt haben/sein, EN, open)",
  render: () => pageOpen("fahren", "en"),
};

export const VerbV2_Koennen: Story = {
  name: "Verb v2.1 · können (modal, ersatzinfinitiv, EN, open)",
  render: () => pageOpen("koennen", "en"),
};

export const VerbV2_Regnen: Story = {
  name: "Verb v2.1 · regnen (impersonal, er/sie/es only, EN, open)",
  render: () => pageOpen("regnen", "en"),
};

export const VerbV2_Haben: Story = {
  name: "Verb v2.1 · haben (konjunktiv2 synthetic-preferred, EN, open)",
  render: () => pageOpen("haben", "en"),
};
