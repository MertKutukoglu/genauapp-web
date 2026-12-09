import type {
  ConjugationRow,
  DictionaryEntry,
  ImperativeForms,
} from "@/components/molecules/Dictionary/types";

/**
 * Verb fixtures for the Verb Grammar v2.1 Storybook work. These mirror
 * the full `details` payload Supabase ships for v2.1 verbs
 * (`GenauApp_Verb_Conjugation_Schema.md`) so the new ConjugationCard
 * variants render against realistic data before the live transformer
 * extension lands.
 *
 * Six verbs, each picked to light up a specific edge case:
 *   - anrufen        separable, regular v2.1 shape across all tenses
 *   - sich anmelden  reflexive (pronoun carried through every form)
 *   - fahren         `auxiliary_alt` haben/sein with the when_* note
 *   - können         modal: `imperativ: null`, `konjunktiv2Wuerde: null`,
 *                    and `perfekt_ersatzinfinitiv` / plusquamperfekt variant
 *   - regnen         impersonal, present only in er/sie/es
 *   - haben          `konjunktiv2Preferred: synthetic`, no würde-form
 */

// Canonical persona order, matching iOS VerbGrammarView and the DB keys.
const PRONOUNS = [
  "ich",
  "du",
  "er/sie/es",
  "wir",
  "ihr",
  "sie/Sie",
] as const;

/** Build a ConjugationRow[] from a pronoun→form dict in canonical order.
 *  Missing persons are dropped (impersonal verbs collapse to one row). */
function rows(dict: Record<string, string> | undefined): ConjugationRow[] {
  if (!dict) return [];
  const out: ConjugationRow[] = [];
  for (const pronoun of PRONOUNS) {
    const form = dict[pronoun];
    if (typeof form === "string" && form.length > 0) {
      out.push({ pronoun, form });
    }
  }
  return out;
}

/** Imperativ has its own 3-row shape. */
function imperativ(
  dict: Record<string, string> | undefined,
): ImperativeForms | undefined {
  if (!dict) return undefined;
  const out: ImperativeForms = {};
  if (typeof dict.du === "string") out.du = dict.du;
  if (typeof dict.ihr === "string") out.ihr = dict.ihr;
  if (typeof dict.Sie === "string") out.Sie = dict.Sie;
  return out;
}

// -----------------------------------------------------------------
// anrufen (A1, separable, regular v2.1 shape)
// -----------------------------------------------------------------

const ANRUFEN: DictionaryEntry = {
  slug: "anrufen",
  german: "anrufen",
  type: "verb",
  level: "A1",
  translations: { english: "to call (on the phone)", turkish: "aramak" },
  tags: [
    { key: "separable", label: { en: "Separable", tr: "Ayrılabilir" }, tone: "info" },
    { key: "irregular", label: { en: "Irregular", tr: "Kuralsız" }, tone: "warn" },
    { key: "accusative", label: { en: "+ Akkusativ", tr: "+ Akkusativ" }, tone: "neutral" },
  ],
  leveledExamples: [
    { de: "Ich rufe meine Mutter jeden Sonntag an.", en: "I call my mother every Sunday.", tr: "Annemi her pazar ararım.", level: "A1" },
    { de: "Hast du schon beim Arzt angerufen?", en: "Have you called the doctor's yet?", tr: "Doktoru aradın mı?", level: "A2" },
    { de: "Ruf mich bitte an, sobald du in Berlin angekommen bist.", en: "Please call me as soon as you have arrived in Berlin.", tr: "Berlin'e varır varmaz beni ara lütfen.", level: "B1" },
    { de: "Die Kundin beschwerte sich, sie habe dreimal angerufen, ohne jemanden zu erreichen.", en: "The customer complained that she had called three times without reaching anyone.", tr: "Müşteri, kimseye ulaşamadan üç kez aradığından şikâyet etti.", level: "B2" },
  ],
  collocations: [
    { de: "beim Arzt anrufen", en: "to call the doctor's office", tr: "doktorun muayenehanesini aramak" },
  ],
  verb: {
    auxiliary: "haben",
    perfektForm: "hat angerufen",
    separablePrefix: "an",
    partizip1: "anrufend",
    partizip2: "angerufen",
    konjunktiv2Preferred: "wuerde",
    present: rows({ ich: "rufe an", du: "rufst an", "er/sie/es": "ruft an", wir: "rufen an", ihr: "ruft an", "sie/Sie": "rufen an" }),
    praeteritum: rows({ ich: "rief an", du: "riefst an", "er/sie/es": "rief an", wir: "riefen an", ihr: "rieft an", "sie/Sie": "riefen an" }),
    perfekt: rows({ ich: "habe angerufen", du: "hast angerufen", "er/sie/es": "hat angerufen", wir: "haben angerufen", ihr: "habt angerufen", "sie/Sie": "haben angerufen" }),
    plusquamperfekt: rows({ ich: "hatte angerufen", du: "hattest angerufen", "er/sie/es": "hatte angerufen", wir: "hatten angerufen", ihr: "hattet angerufen", "sie/Sie": "hatten angerufen" }),
    futur1: rows({ ich: "werde anrufen", du: "wirst anrufen", "er/sie/es": "wird anrufen", wir: "werden anrufen", ihr: "werdet anrufen", "sie/Sie": "werden anrufen" }),
    konjunktiv1: rows({ ich: "rufe an", du: "rufest an", "er/sie/es": "rufe an", wir: "rufen an", ihr: "rufet an", "sie/Sie": "rufen an" }),
    konjunktiv2: rows({ ich: "riefe an", du: "riefest an", "er/sie/es": "riefe an", wir: "riefen an", ihr: "riefet an", "sie/Sie": "riefen an" }),
    konjunktiv2Wuerde: rows({ ich: "würde anrufen", du: "würdest anrufen", "er/sie/es": "würde anrufen", wir: "würden anrufen", ihr: "würdet anrufen", "sie/Sie": "würden anrufen" }),
    imperativ: imperativ({ du: "ruf an", ihr: "ruft an", Sie: "rufen Sie an" }),
  },
};

// -----------------------------------------------------------------
// sich anmelden (B1, reflexive + separable)
// -----------------------------------------------------------------

const SICH_ANMELDEN: DictionaryEntry = {
  slug: "anmelden-verb",
  german: "sich anmelden",
  type: "verb",
  level: "B1",
  translations: { english: "to register / sign up", turkish: "kayıt olmak" },
  tags: [
    { key: "reflexive", label: { en: "Reflexive", tr: "Dönüşlü" }, tone: "info" },
    { key: "separable", label: { en: "Separable", tr: "Ayrılabilir" }, tone: "info" },
    { key: "regular", label: { en: "Regular", tr: "Kurallı" }, tone: "ok" },
  ],
  leveledExamples: [
    { de: "Ich melde mich für den Kurs an.", en: "I'm signing up for the course.", tr: "Kursa kaydoluyorum.", level: "A1" },
    { de: "Ich habe mich beim Bürgeramt angemeldet.", en: "I registered at the citizens' office.", tr: "Bürgeramt'ta adres kaydımı yaptırdım.", level: "A2" },
    { de: "Nach einem Umzug ist man verpflichtet, sich innerhalb von zwei Wochen beim Bürgeramt anzumelden.", en: "After moving, you are obliged to register at the citizens' office within two weeks.", tr: "Taşındıktan sonra iki hafta içinde Bürgeramt'a adres kaydı yaptırmak zorunludur.", level: "B1" },
    { de: "Wer sich verspätet anmeldet, dem kann ein Bußgeld von bis zu 1.000 Euro auferlegt werden.", en: "Anyone who registers late can be fined up to 1,000 euros.", tr: "Kaydını geç yaptıran kişiye 1.000 avroya kadar para cezası verilebilir.", level: "B2" },
  ],
  collocations: [
    { de: "sich für einen Kurs anmelden", en: "to sign up for a course", tr: "kursa kaydolmak" },
  ],
  verb: {
    auxiliary: "haben",
    perfektForm: "hat sich angemeldet",
    separablePrefix: "an",
    partizip1: "anmeldend",
    partizip2: "angemeldet",
    konjunktiv2Preferred: "wuerde",
    present: rows({ ich: "melde mich an", du: "meldest dich an", "er/sie/es": "meldet sich an", wir: "melden uns an", ihr: "meldet euch an", "sie/Sie": "melden sich an" }),
    praeteritum: rows({ ich: "meldete mich an", du: "meldetest dich an", "er/sie/es": "meldete sich an", wir: "meldeten uns an", ihr: "meldetet euch an", "sie/Sie": "meldeten sich an" }),
    perfekt: rows({ ich: "habe mich angemeldet", du: "hast dich angemeldet", "er/sie/es": "hat sich angemeldet", wir: "haben uns angemeldet", ihr: "habt euch angemeldet", "sie/Sie": "haben sich angemeldet" }),
    plusquamperfekt: rows({ ich: "hatte mich angemeldet", du: "hattest dich angemeldet", "er/sie/es": "hatte sich angemeldet", wir: "hatten uns angemeldet", ihr: "hattet euch angemeldet", "sie/Sie": "hatten sich angemeldet" }),
    futur1: rows({ ich: "werde mich anmelden", du: "wirst dich anmelden", "er/sie/es": "wird sich anmelden", wir: "werden uns anmelden", ihr: "werdet euch anmelden", "sie/Sie": "werden sich anmelden" }),
    konjunktiv1: rows({ ich: "melde mich an", du: "meldest dich an", "er/sie/es": "melde sich an", wir: "melden uns an", ihr: "meldet euch an", "sie/Sie": "melden sich an" }),
    konjunktiv2: rows({ ich: "meldete mich an", du: "meldetest dich an", "er/sie/es": "meldete sich an", wir: "meldeten uns an", ihr: "meldetet euch an", "sie/Sie": "meldeten sich an" }),
    konjunktiv2Wuerde: rows({ ich: "würde mich anmelden", du: "würdest dich anmelden", "er/sie/es": "würde sich anmelden", wir: "würden uns anmelden", ihr: "würdet euch anmelden", "sie/Sie": "würden sich anmelden" }),
    imperativ: imperativ({ du: "melde dich an", ihr: "meldet euch an", Sie: "melden Sie sich an" }),
  },
};

// -----------------------------------------------------------------
// fahren (A1, auxiliary_alt haben with direct object)
// -----------------------------------------------------------------

const FAHREN: DictionaryEntry = {
  slug: "fahren",
  german: "fahren",
  type: "verb",
  level: "A1",
  translations: { english: "to drive / to go (by vehicle)", turkish: "(araçla) gitmek, araba kullanmak" },
  rule: {
    german: "Verben der Fortbewegung bilden das Perfekt mit sein. fahren und fliegen bilden es mit Akkusativobjekt mit haben.",
    english: "Verbs of movement from one place to another form the Perfekt with sein. fahren and fliegen take haben when they have a direct object.",
    turkish: "Bir yerden başka bir yere hareket bildiren fiiller Perfekt'i sein ile kurar. fahren ve fliegen Akkusativ nesne aldığında haben ile kurulur.",
  },
  tags: [
    { key: "irregular", label: { en: "Irregular", tr: "Kuralsız" }, tone: "warn" },
    { key: "accusative", label: { en: "+ Akkusativ", tr: "+ Akkusativ" }, tone: "neutral" },
  ],
  leveledExamples: [
    { de: "Ich fahre jeden Tag mit dem Bus zur Arbeit.", en: "I take the bus to work every day.", tr: "Her gün otobüsle işe gidiyorum.", level: "A1" },
    { de: "Letztes Jahr sind wir mit dem Zug nach Wien gefahren.", en: "Last year we went to Vienna by train.", tr: "Geçen yıl trenle Viyana'ya gittik.", level: "A2" },
    { de: "Wenn ich mehr Zeit hätte, würde ich öfter mit dem Fahrrad fahren.", en: "If I had more time, I would cycle more often.", tr: "Daha çok vaktim olsaydı daha sık bisiklete binerdim.", level: "B1" },
    { de: "Er sagte, er fahre nur noch selten Auto, seit die Spritpreise gestiegen seien.", en: "He said he rarely drives anymore since fuel prices went up.", tr: "Benzin fiyatları arttığından beri artık nadiren araba kullandığını söyledi.", level: "B2" },
  ],
  collocations: [
    { de: "mit dem Bus fahren", en: "to go by bus", tr: "otobüsle gitmek" },
    { de: "Auto fahren", en: "to drive (a car)", tr: "araba kullanmak" },
    { de: "in den Urlaub fahren", en: "to go on holiday", tr: "tatile gitmek" },
  ],
  verb: {
    auxiliary: "sein",
    perfektForm: "ist gefahren",
    partizip1: "fahrend",
    partizip2: "gefahren",
    konjunktiv2Preferred: "wuerde",
    auxiliaryAlt: {
      auxiliary: "haben",
      whenDe: "mit Akkusativobjekt: Ich habe das Auto gefahren.",
      whenEn: "with a direct object",
      whenTr: "nesneyle kullanıldığında",
    },
    present: rows({ ich: "fahre", du: "fährst", "er/sie/es": "fährt", wir: "fahren", ihr: "fahrt", "sie/Sie": "fahren" }),
    praeteritum: rows({ ich: "fuhr", du: "fuhrst", "er/sie/es": "fuhr", wir: "fuhren", ihr: "fuhrt", "sie/Sie": "fuhren" }),
    perfekt: rows({ ich: "bin gefahren", du: "bist gefahren", "er/sie/es": "ist gefahren", wir: "sind gefahren", ihr: "seid gefahren", "sie/Sie": "sind gefahren" }),
    perfektAlt: rows({ ich: "habe gefahren", du: "hast gefahren", "er/sie/es": "hat gefahren", wir: "haben gefahren", ihr: "habt gefahren", "sie/Sie": "haben gefahren" }),
    plusquamperfekt: rows({ ich: "war gefahren", du: "warst gefahren", "er/sie/es": "war gefahren", wir: "waren gefahren", ihr: "wart gefahren", "sie/Sie": "waren gefahren" }),
    plusquamperfektAlt: rows({ ich: "hatte gefahren", du: "hattest gefahren", "er/sie/es": "hatte gefahren", wir: "hatten gefahren", ihr: "hattet gefahren", "sie/Sie": "hatten gefahren" }),
    futur1: rows({ ich: "werde fahren", du: "wirst fahren", "er/sie/es": "wird fahren", wir: "werden fahren", ihr: "werdet fahren", "sie/Sie": "werden fahren" }),
    konjunktiv1: rows({ ich: "fahre", du: "fahrest", "er/sie/es": "fahre", wir: "fahren", ihr: "fahret", "sie/Sie": "fahren" }),
    konjunktiv2: rows({ ich: "führe", du: "führest", "er/sie/es": "führe", wir: "führen", ihr: "führet", "sie/Sie": "führen" }),
    konjunktiv2Wuerde: rows({ ich: "würde fahren", du: "würdest fahren", "er/sie/es": "würde fahren", wir: "würden fahren", ihr: "würdet fahren", "sie/Sie": "würden fahren" }),
    imperativ: imperativ({ du: "fahr", ihr: "fahrt", Sie: "fahren Sie" }),
  },
};

// -----------------------------------------------------------------
// können (A1, modal: no imperativ, no würde-form, has ersatzinfinitiv)
// -----------------------------------------------------------------

const KOENNEN: DictionaryEntry = {
  slug: "koennen",
  german: "können",
  type: "verb",
  level: "A1",
  translations: { english: "can / to be able to", turkish: "-ebilmek" },
  tags: [
    { key: "modal", label: { en: "Modal", tr: "Modal" }, tone: "info" },
    { key: "irregular", label: { en: "Irregular", tr: "Kuralsız" }, tone: "warn" },
  ],
  leveledExamples: [
    { de: "Ich kann gut schwimmen.", en: "I can swim well.", tr: "İyi yüzebiliyorum.", level: "A1" },
    { de: "Gestern konnte ich nicht kommen, weil ich krank war.", en: "I couldn't come yesterday because I was ill.", tr: "Hasta olduğum için dün gelemedim.", level: "A2" },
    { de: "Könnten Sie mir bitte helfen?", en: "Could you help me, please?", tr: "Bana yardım edebilir misiniz lütfen?", level: "B1" },
    { de: "Der Antrag könne auch online gestellt werden, teilt das Amt mit.", en: "The office announces that the application can also be submitted online.", tr: "Kurum, başvurunun internetten de yapılabileceğini bildiriyor.", level: "B2" },
  ],
  collocations: [
    { de: "gut schwimmen können", en: "to be able to swim well", tr: "iyi yüzebilmek" },
  ],
  verb: {
    auxiliary: "haben",
    perfektForm: "hat gekonnt",
    partizip1: "könnend",
    partizip2: "gekonnt",
    konjunktiv2Preferred: "synthetic",
    imperativ: null,            // modal verbs have no imperative
    konjunktiv2Wuerde: null,    // modal verbs do not use the würde-form
    present: rows({ ich: "kann", du: "kannst", "er/sie/es": "kann", wir: "können", ihr: "könnt", "sie/Sie": "können" }),
    praeteritum: rows({ ich: "konnte", du: "konntest", "er/sie/es": "konnte", wir: "konnten", ihr: "konntet", "sie/Sie": "konnten" }),
    perfekt: rows({ ich: "habe gekonnt", du: "hast gekonnt", "er/sie/es": "hat gekonnt", wir: "haben gekonnt", ihr: "habt gekonnt", "sie/Sie": "haben gekonnt" }),
    plusquamperfekt: rows({ ich: "hatte gekonnt", du: "hattest gekonnt", "er/sie/es": "hatte gekonnt", wir: "hatten gekonnt", ihr: "hattet gekonnt", "sie/Sie": "hatten gekonnt" }),
    futur1: rows({ ich: "werde können", du: "wirst können", "er/sie/es": "wird können", wir: "werden können", ihr: "werdet können", "sie/Sie": "werden können" }),
    konjunktiv1: rows({ ich: "könne", du: "könnest", "er/sie/es": "könne", wir: "können", ihr: "könnet", "sie/Sie": "können" }),
    konjunktiv2: rows({ ich: "könnte", du: "könntest", "er/sie/es": "könnte", wir: "könnten", ihr: "könntet", "sie/Sie": "könnten" }),
    perfektErsatzinfinitiv: rows({ ich: "habe … können", du: "hast … können", "er/sie/es": "hat … können", wir: "haben … können", ihr: "habt … können", "sie/Sie": "haben … können" }),
    plusquamperfektErsatzinfinitiv: rows({ ich: "hatte … können", du: "hattest … können", "er/sie/es": "hatte … können", wir: "hatten … können", ihr: "hattet … können", "sie/Sie": "hatten … können" }),
  },
};

// -----------------------------------------------------------------
// regnen (A1, impersonal — only er/sie/es)
// -----------------------------------------------------------------

const REGNEN: DictionaryEntry = {
  slug: "regnen",
  german: "regnen",
  type: "verb",
  level: "A1",
  translations: { english: "to rain", turkish: "yağmur yağmak" },
  tags: [
    { key: "impersonal", label: { en: "Impersonal", tr: "Impersonal" }, tone: "info" },
    { key: "regular", label: { en: "Regular", tr: "Kurallı" }, tone: "ok" },
  ],
  leveledExamples: [
    { de: "Es regnet.", en: "It's raining.", tr: "Yağmur yağıyor.", level: "A1" },
    { de: "Gestern hat es den ganzen Tag geregnet.", en: "Yesterday it rained all day.", tr: "Dün bütün gün yağmur yağdı.", level: "A2" },
    { de: "Falls es morgen regnen sollte, bleiben wir zu Hause.", en: "If it should rain tomorrow, we'll stay at home.", tr: "Yarın yağmur yağarsa evde kalırız.", level: "B1" },
    { de: "In der Region soll es seit Wochen kaum geregnet haben, weshalb Waldbrandgefahr bestehe.", en: "It is said to have hardly rained in the region for weeks, which is why there is a risk of forest fires.", tr: "Bölgeye haftalardır neredeyse hiç yağmur yağmadığı için orman yangını tehlikesi olduğu söyleniyor.", level: "B2" },
  ],
  collocations: [
    { de: "es regnet in Strömen", en: "it's pouring with rain", tr: "bardaktan boşanırcasına yağmur yağıyor" },
    { de: "stark regnen", en: "to rain heavily", tr: "şiddetli yağmur yağmak" },
  ],
  verb: {
    auxiliary: "haben",
    perfektForm: "hat geregnet",
    partizip1: "regnend",
    partizip2: "geregnet",
    konjunktiv2Preferred: "wuerde",
    impersonal: true,
    imperativ: null,
    present: rows({ "er/sie/es": "regnet" }),
    praeteritum: rows({ "er/sie/es": "regnete" }),
    perfekt: rows({ "er/sie/es": "hat geregnet" }),
    plusquamperfekt: rows({ "er/sie/es": "hatte geregnet" }),
    futur1: rows({ "er/sie/es": "wird regnen" }),
    konjunktiv1: rows({ "er/sie/es": "regne" }),
    konjunktiv2: rows({ "er/sie/es": "regnete" }),
    konjunktiv2Wuerde: rows({ "er/sie/es": "würde regnen" }),
  },
};

// -----------------------------------------------------------------
// haben (A1, synthetic-preferred, no würde-form)
// -----------------------------------------------------------------

const HABEN: DictionaryEntry = {
  slug: "haben",
  german: "haben",
  type: "verb",
  level: "A1",
  translations: { english: "to have", turkish: "sahip olmak" },
  tags: [
    { key: "auxiliary", label: { en: "Auxiliary", tr: "Auxiliary" }, tone: "info" },
    { key: "irregular", label: { en: "Irregular", tr: "Kuralsız" }, tone: "warn" },
    { key: "accusative", label: { en: "+ Akkusativ", tr: "+ Akkusativ" }, tone: "neutral" },
  ],
  leveledExamples: [
    { de: "Ich habe heute keine Zeit.", en: "I don't have time today.", tr: "Bugün vaktim yok.", level: "A1" },
    { de: "Wir hatten gestern keine Zeit, weil wir lange arbeiten mussten.", en: "We had no time yesterday because we had to work late.", tr: "Dün geç saate kadar çalışmak zorunda olduğumuz için vaktimiz yoktu.", level: "A2" },
    { de: "Wenn ich mehr Geld hätte, würde ich eine größere Wohnung mieten.", en: "If I had more money, I would rent a bigger flat.", tr: "Daha çok param olsaydı daha büyük bir daire kiralardım.", level: "B1" },
    { de: "Der Chef behauptet, er habe von dem Problem nichts gewusst.", en: "The boss claims he knew nothing about the problem.", tr: "Patron, sorundan haberi olmadığını iddia ediyor.", level: "B2" },
  ],
  collocations: [
    { de: "Zeit haben", en: "to have time", tr: "vakti olmak" },
    { de: "Hunger haben", en: "to be hungry", tr: "aç olmak, karnı acıkmak" },
    { de: "Recht haben", en: "to be right", tr: "haklı olmak" },
  ],
  verb: {
    auxiliary: "haben",
    perfektForm: "hat gehabt",
    partizip1: "habend",
    partizip2: "gehabt",
    konjunktiv2Preferred: "synthetic",
    konjunktiv2Wuerde: null,    // haben does not take the würde-form
    present: rows({ ich: "habe", du: "hast", "er/sie/es": "hat", wir: "haben", ihr: "habt", "sie/Sie": "haben" }),
    praeteritum: rows({ ich: "hatte", du: "hattest", "er/sie/es": "hatte", wir: "hatten", ihr: "hattet", "sie/Sie": "hatten" }),
    perfekt: rows({ ich: "habe gehabt", du: "hast gehabt", "er/sie/es": "hat gehabt", wir: "haben gehabt", ihr: "habt gehabt", "sie/Sie": "haben gehabt" }),
    plusquamperfekt: rows({ ich: "hatte gehabt", du: "hattest gehabt", "er/sie/es": "hatte gehabt", wir: "hatten gehabt", ihr: "hattet gehabt", "sie/Sie": "hatten gehabt" }),
    futur1: rows({ ich: "werde haben", du: "wirst haben", "er/sie/es": "wird haben", wir: "werden haben", ihr: "werdet haben", "sie/Sie": "werden haben" }),
    konjunktiv1: rows({ ich: "habe", du: "habest", "er/sie/es": "habe", wir: "haben", ihr: "habet", "sie/Sie": "haben" }),
    konjunktiv2: rows({ ich: "hätte", du: "hättest", "er/sie/es": "hätte", wir: "hätten", ihr: "hättet", "sie/Sie": "hätten" }),
    imperativ: imperativ({ du: "hab", ihr: "habt", Sie: "haben Sie" }),
  },
};

export const VERB_V2_ENTRIES: DictionaryEntry[] = [
  ANRUFEN,
  SICH_ANMELDEN,
  FAHREN,
  KOENNEN,
  REGNEN,
  HABEN,
];
