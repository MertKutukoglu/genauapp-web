import * as React from "react";
import Image from "next/image";
import { clsx } from "@/lib/utils/clsx";
import { HubExplorerLink } from "./HubExplorerLink";
import type { DictLocale } from "./types";
import type { HubCounts } from "@/lib/dictionary/data";

/**
 * HubExplorer, the "browse by list" surface on the dictionary
 * landing. Lifts the CEFR and exam hubs out of the sitemap-only
 * shadow and puts them in front of a learner who just finished
 * scanning Popular words.
 *
 * Two sections, same card shell:
 *   - "By level": A1-A2 × verbs / nouns / adjectives (6 cards)
 *   - "Exam prep": DTZ, telc B1, Goethe A1, Goethe B1 (4 cards)
 *
 * Server component. All hub counts come in via a `counts` prop so
 * the landing page can fetch them once (getHubCounts) and share
 * the result with other landing pieces that need them. If a hub
 * is missing counts (0), its card still renders with an empty
 * counter; the link stays live.
 */

type Level = "A1" | "A2" | "B1";
type TypeKind = "verb" | "noun" | "adjective";

interface CefrCardSpec {
  level: Level;
  type: TypeKind;
  title: { tr: string; en: string };
  tagline: { tr: string; en: string };
  tr: string;
  en: string;
  image: string;
  imageAlt: { tr: string; en: string };
}

interface ExamCardSpec {
  slug: string;
  title: { tr: string; en: string };
  tagline: { tr: string; en: string };
  tr: string;
  en: string;
  countForLocale: (counts: HubCounts) => number;
  image: string;
  imageAlt: { tr: string; en: string };
}

const CEFR_CARDS: CefrCardSpec[] = [
  {
    level: "A1",
    type: "verb",
    title: { tr: "A1 Fiiller", en: "A1 Verbs" },
    tagline: {
      tr: "Perfekt, Partizip II, Hilfsverb",
      en: "Perfekt, Partizip II, auxiliary",
    },
    tr: "/tr/sozluk/fiiller/a1",
    en: "/dictionary/verbs/a1",
    image: "/images/hubs/a1-verbs.webp",
    imageAlt: {
      tr: "Parkta günlük hayat, A1 fiiller",
      en: "Daily life in a park, A1 verbs",
    },
  },
  {
    level: "A1",
    type: "noun",
    title: { tr: "A1 İsimler", en: "A1 Nouns" },
    tagline: {
      tr: "Artikel, çoğul, deklinasyon",
      en: "Article, plural, declension",
    },
    tr: "/tr/sozluk/isimler/a1",
    en: "/dictionary/nouns/a1",
    image: "/images/hubs/a1-nouns.webp",
    imageAlt: {
      tr: "Yiyecek ve içecekler, A1 isimler",
      en: "Food and drink, A1 nouns",
    },
  },
  {
    level: "A1",
    type: "adjective",
    title: { tr: "A1 Sıfatlar", en: "A1 Adjectives" },
    tagline: {
      tr: "Komparativ, Superlativ, zayıf çekim",
      en: "Komparativ, Superlativ, weak declension",
    },
    tr: "/tr/sozluk/sifatlar/a1",
    en: "/dictionary/adjectives/a1",
    image: "/images/hubs/a1-adjectives.webp",
    imageAlt: {
      tr: "Hava ve durum sıfatları",
      en: "Weather and descriptive adjectives",
    },
  },
  {
    level: "A2",
    type: "verb",
    title: { tr: "A2 Fiiller", en: "A2 Verbs" },
    tagline: {
      tr: "Dönüşlü, modal, düzensiz",
      en: "Reflexive, modal, irregular",
    },
    tr: "/tr/sozluk/fiiller/a2",
    en: "/dictionary/verbs/a2",
    image: "/images/hubs/a2-verbs.webp",
    imageAlt: {
      tr: "Dönüşlü fiiller, A2",
      en: "Reflexive verbs, A2",
    },
  },
  {
    level: "A2",
    type: "noun",
    title: { tr: "A2 İsimler", en: "A2 Nouns" },
    tagline: {
      tr: "Birleşik isimler, soyut ekler",
      en: "Compound nouns, abstract suffixes",
    },
    tr: "/tr/sozluk/isimler/a2",
    en: "/dictionary/nouns/a2",
    image: "/images/hubs/a2-nouns.webp",
    imageAlt: {
      tr: "Meslekler, A2 isimler",
      en: "Professions, A2 nouns",
    },
  },
  {
    level: "A2",
    type: "adjective",
    title: { tr: "A2 Sıfatlar", en: "A2 Adjectives" },
    tagline: {
      tr: "Çok heceli karşılaştırma",
      en: "Polysyllabic comparison",
    },
    tr: "/tr/sozluk/sifatlar/a2",
    en: "/dictionary/adjectives/a2",
    image: "/images/hubs/a2-adjectives.webp",
    imageAlt: {
      tr: "Duyguları ifade eden sıfatlar",
      en: "Emotion-describing adjectives",
    },
  },
];

const EXAM_CARDS: ExamCardSpec[] = [
  {
    slug: "dtz",
    title: { tr: "DTZ", en: "DTZ" },
    tagline: {
      tr: "Deutsch-Test für Zuwanderer · A2-B1",
      en: "Deutsch-Test für Zuwanderer · A2-B1",
    },
    tr: "/tr/sozluk/sinavlar/dtz",
    en: "/dictionary/exams/dtz",
    countForLocale: (c) =>
      c.A2.verb +
      c.A2.noun +
      c.A2.adjective +
      c.B1.verb +
      c.B1.noun +
      c.B1.adjective,
    image: "/images/hubs/dtz.webp",
    imageAlt: {
      tr: "İş ve resmi daireler, DTZ teması",
      en: "Work and authorities, DTZ theme",
    },
  },
  {
    slug: "telc-b1",
    title: { tr: "telc B1", en: "telc B1" },
    tagline: {
      tr: "telc Deutsch B1 · CEFR B1",
      en: "telc Deutsch B1 · CEFR B1",
    },
    tr: "/tr/sozluk/sinavlar/telc-b1",
    en: "/dictionary/exams/telc-b1",
    countForLocale: (c) => c.B1.verb + c.B1.noun + c.B1.adjective,
    image: "/images/hubs/telc-b1.webp",
    imageAlt: {
      tr: "telc B1 için dinleme çalışması",
      en: "Listening practice for telc B1",
    },
  },
  {
    slug: "goethe-a1",
    title: { tr: "Goethe A1", en: "Goethe A1" },
    tagline: {
      tr: "Start Deutsch 1 · CEFR A1",
      en: "Start Deutsch 1 · CEFR A1",
    },
    tr: "/tr/sozluk/sinavlar/goethe-a1",
    en: "/dictionary/exams/goethe-a1",
    countForLocale: (c) => c.A1.verb + c.A1.noun + c.A1.adjective,
    image: "/images/hubs/goethe-a1.webp",
    imageAlt: {
      tr: "Berlin Brandenburger Tor önünde çalışma",
      en: "Studying near Brandenburger Tor in Berlin",
    },
  },
  {
    slug: "goethe-b1",
    title: { tr: "Goethe B1", en: "Goethe B1" },
    tagline: {
      tr: "Zertifikat B1 · modüler",
      en: "Zertifikat B1 · modular",
    },
    tr: "/tr/sozluk/sinavlar/goethe-b1",
    en: "/dictionary/exams/goethe-b1",
    countForLocale: (c) => c.B1.verb + c.B1.noun + c.B1.adjective,
    image: "/images/hubs/goethe-b1.webp",
    imageAlt: {
      tr: "Yaşam alanı ve çevre, B1 teması",
      en: "Living and environment, B1 theme",
    },
  },
];

const SECTION_TITLES = {
  level: { tr: "Seviyeye göre", en: "By level" },
  exam: { tr: "Sınav hazırlığı", en: "Exam prep" },
};

const COUNT_LABEL = {
  verb: { tr: "fiil", en: "verbs" },
  noun: { tr: "isim", en: "nouns" },
  adjective: { tr: "sıfat", en: "adjectives" },
  word: { tr: "kelime", en: "words" },
};

export interface HubExplorerProps {
  counts: HubCounts;
  locale: DictLocale;
  className?: string;
}

export function HubExplorer({
  counts,
  locale,
  className,
}: HubExplorerProps) {
  return (
    <section className={clsx("flex flex-col gap-6", className)}>
      <div>
        <h2
          className="font-sans font-bold text-[12px] uppercase text-fg-muted mb-3"
          style={{ letterSpacing: "0.5px" }}
        >
          {locale === "tr" ? SECTION_TITLES.level.tr : SECTION_TITLES.level.en}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {CEFR_CARDS.map((c) => {
            const count = counts[c.level]?.[c.type] ?? 0;
            const unit =
              locale === "tr"
                ? COUNT_LABEL[c.type].tr
                : COUNT_LABEL[c.type].en;
            return (
              <HubCard
                key={`${c.level}-${c.type}`}
                href={locale === "tr" ? c.tr : c.en}
                title={locale === "tr" ? c.title.tr : c.title.en}
                tagline={locale === "tr" ? c.tagline.tr : c.tagline.en}
                meta={`${count} ${unit}`}
                image={c.image}
                imageAlt={locale === "tr" ? c.imageAlt.tr : c.imageAlt.en}
                section="cefr"
                hubSlug={`${c.type}s-${c.level.toLowerCase()}`}
                locale={locale}
              />
            );
          })}
        </div>
      </div>

      <div>
        <h2
          className="font-sans font-bold text-[12px] uppercase text-fg-muted mb-3"
          style={{ letterSpacing: "0.5px" }}
        >
          {locale === "tr" ? SECTION_TITLES.exam.tr : SECTION_TITLES.exam.en}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {EXAM_CARDS.map((c) => {
            const count = c.countForLocale(counts);
            const unit =
              locale === "tr" ? COUNT_LABEL.word.tr : COUNT_LABEL.word.en;
            return (
              <HubCard
                key={c.slug}
                href={locale === "tr" ? c.tr : c.en}
                title={locale === "tr" ? c.title.tr : c.title.en}
                tagline={locale === "tr" ? c.tagline.tr : c.tagline.en}
                meta={`${count} ${unit}`}
                image={c.image}
                imageAlt={locale === "tr" ? c.imageAlt.tr : c.imageAlt.en}
                section="exam"
                hubSlug={c.slug}
                locale={locale}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- *
 *  Shared card                                                     *
 * ---------------------------------------------------------------- */

function HubCard({
  href,
  title,
  tagline,
  meta,
  image,
  imageAlt,
  section,
  hubSlug,
  locale,
}: {
  href: string;
  title: string;
  tagline: string;
  meta: string;
  image: string;
  imageAlt: string;
  section: "cefr" | "exam";
  hubSlug: string;
  locale: DictLocale;
}) {
  return (
    <HubExplorerLink
      href={href}
      section={section}
      hubSlug={hubSlug}
      locale={locale}
      className={clsx(
        "group flex items-center gap-3 rounded-xl p-3 no-underline transition-all",
        "border border-[color:var(--border)] bg-[color:var(--surface-card)]",
        "hover:bg-[color:var(--surface-sunk)] hover:border-[color:var(--fg-muted)] hover:-translate-y-[1px]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--surface-card)]",
      )}
    >
      <div
        className="shrink-0 relative w-[64px] h-[64px] rounded-lg overflow-hidden"
        style={{
          backgroundColor:
            "color-mix(in srgb, var(--fg) 4%, transparent)",
        }}
      >
        <Image
          src={image}
          alt={imageAlt}
          fill
          sizes="64px"
          className="object-cover"
        />
      </div>
      <div className="flex flex-col min-w-0 flex-1">
        <span className="font-sans font-bold text-[15px] text-fg leading-tight">
          {title}
        </span>
        <span className="font-sans text-[12px] text-fg-muted leading-snug mt-0.5">
          {tagline}
        </span>
        <span
          className="font-sans font-semibold text-[11px] uppercase text-fg-faint leading-none mt-1.5"
          style={{ letterSpacing: "0.4px" }}
        >
          {meta}
        </span>
      </div>
      <span
        aria-hidden
        className="shrink-0 text-fg-muted transition-transform group-hover:translate-x-0.5"
        style={{ fontSize: 18, lineHeight: 1 }}
      >
        →
      </span>
    </HubExplorerLink>
  );
}
