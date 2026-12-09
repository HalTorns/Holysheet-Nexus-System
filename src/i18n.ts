import en from "../public/lang/en.json";
import fr from "../public/lang/fr.json";
import { ATTRIBUTE_INFO, MASTERY_LABELS, type Attribute, type Mastery } from "./domain/attributes";
import type { Archetype, Specialization } from "./domain/archetypes";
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
export function currentLang(): Lang {
  if (cached) return cached;
  if (typeof game === "undefined") return "fr"; // tests unitaires : textes du domaine
  let choice: unknown;
  try {
    choice = game.settings?.get("nexus", "language");
  } catch {
    choice = undefined; // réglage pas encore enregistré : ne pas mémoriser
  }
  const lang = resolveLang(choice, game.i18n?.lang);
  if (choice !== undefined && game.i18n?.lang) cached = lang;
  return lang;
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
export const archetypeName = (a: Archetype | Specialization) =>
  data(`Archetype.${a.id}.Name`, a.name);
export const archetypeDescription = (a: Archetype | Specialization) =>
  data(`Archetype.${a.id}.Description`, a.description);
