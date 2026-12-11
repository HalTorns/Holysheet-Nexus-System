import en from "../public/lang/en.json";
import fr from "../public/lang/fr.json";
import { ATTRIBUTE_INFO, MASTERY_LABELS, type Attribute, type Mastery } from "./domain/attributes";
import type { Archetype, Specialization } from "./domain/archetypes";
import { sanitizeOverrides, type CatalogOverrides } from "./domain/catalog-overrides";
import { OUTCOME_INFO, type NexusOutcome } from "./domain/nexus-engine";

export type Lang = "fr" | "en";
export type LanguageChoice = "auto" | Lang;

const DICTS: Record<Lang, unknown> = { fr, en };

/** Langue choisie par l'utilisateur (réglage client « Langue ») ; automatique = langue de Foundry. */
export function resolveLang(choice: unknown, foundryLang: string | undefined): Lang {
  if (choice === "fr" || choice === "en") return choice;
  return foundryLang?.toLowerCase().startsWith("fr") ? "fr" : "en";
}

let cached: Lang | null = null;
/** Vrai après le hook « i18nInit » : la langue de Foundry est alors connue. */
let ready = false;
export function currentLang(): Lang {
  if (cached) return cached;
  // Avant i18nInit : français (tests, enregistrement) ; la langue n'est mémorisée qu'ensuite.
  if (typeof game === "undefined" || !ready) return "fr";
  let choice: unknown;
  try {
    choice = game.settings?.get("nexus", "language");
  } catch {
    choice = "auto";
  }
  cached = resolveLang(choice, game.i18n?.lang);
  return cached;
}

type SettingLabels = { name?: unknown; hint?: unknown; choices?: unknown };

/**
 * Hook « i18nInit » : la langue est connue. Les réglages sont enregistrés avec des clés
 * `NEXUS.*`, traduites ici dans la langue Nexus (et non celle de Foundry).
 */
export function initLanguage() {
  ready = true;
  cached = null;
  const tr = (value: unknown) =>
    typeof value === "string" && value.startsWith("NEXUS.") ? localize(value) : value;
  const settings = (game.settings as unknown as { settings?: Map<string, SettingLabels> }).settings;
  for (const [id, config] of settings ?? []) {
    if (!id.startsWith("nexus.")) continue;
    config.name = tr(config.name);
    config.hint = tr(config.hint);
    if (config.choices && typeof config.choices === "object")
      config.choices = Object.fromEntries(
        Object.entries(config.choices).map(([key, value]) => [key, tr(value)])
      );
  }
}
/** Tests uniquement. */
export const setLangForTests = (lang: Lang | null) => (cached = lang);

function lookup(dict: unknown, key: string): string | undefined {
  let node: unknown = dict;
  for (const part of key.split(".")) {
    if (typeof node !== "object" || node === null) return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === "string" ? node : undefined;
}

/** Traduit une clé dans la langue Nexus ; repli sur le français puis sur la clé. */
export const localize = (key: string): string =>
  lookup(DICTS[currentLang()], key) ?? lookup(fr, key) ?? key;

/** Données du domaine (écrites en français) : traduction EN si elle existe, sinon le texte d'origine. */
const data = (key: string, french: string) =>
  currentLang() === "fr" ? french : (lookup(DICTS[currentLang()], `NEXUS.Data.${key}`) ?? french);

export const attributeName = (a: Attribute) => data(`Attribute.${a}.Name`, ATTRIBUTE_INFO[a].name);
export const attributeDescription = (a: Attribute) =>
  data(`Attribute.${a}.Description`, ATTRIBUTE_INFO[a].description);
export const masteryLabel = (m: Mastery) => data(`Mastery.${m}`, MASTERY_LABELS[m]);
export const outcomeLabel = (o: NexusOutcome) => data(`Outcome.${o}.Label`, OUTCOME_INFO[o].label);
export const outcomeEffect = (o: NexusOutcome) =>
  data(`Outcome.${o}.Effect`, OUTCOME_INFO[o].effect);

/** Textes du catalogue modifiés par le MJ : affichés tels quels, dans toutes les langues. */
let overrides: CatalogOverrides = {};
export const setCatalogOverrides = (value: unknown) => (overrides = sanitizeOverrides(value));

/** Texte d'origine (traduit), sans les modifications du MJ. */
export const defaultArchetypeName = (a: Archetype | Specialization) =>
  data(`Archetype.${a.id}.Name`, a.name);
export const defaultArchetypeDescription = (a: Archetype | Specialization) =>
  data(`Archetype.${a.id}.Description`, a.description);

export const archetypeName = (a: Archetype | Specialization) =>
  overrides[a.id]?.name ?? defaultArchetypeName(a);
export const archetypeDescription = (a: Archetype | Specialization) =>
  overrides[a.id]?.description ?? defaultArchetypeDescription(a);
