import { ARCHETYPES } from "./archetypes";

/** Textes du catalogue remplacés par le MJ (réglage de monde), par identifiant d'archétype ou de spé. */
export interface CatalogText {
  name?: string;
  description?: string;
}
export type CatalogOverrides = Record<string, CatalogText>;

export const CATALOG_MAX_NAME = 60;
export const CATALOG_MAX_DESCRIPTION = 500;

/** Identifiants modifiables : les 10 archétypes et leurs 30 spécialisations. */
export const CATALOG_IDS: ReadonlySet<string> = new Set(
  ARCHETYPES.flatMap((a) => [a.id, ...a.specializations.map((s) => s.id)])
);

const clean = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

/**
 * Normalise ce qui est lu dans le réglage : identifiants connus uniquement, textes coupés à la
 * longueur maximale, champs vides retirés (le texte d'origine s'applique alors).
 */
export function sanitizeOverrides(value: unknown): CatalogOverrides {
  const result: CatalogOverrides = {};
  if (typeof value !== "object" || value === null) return result;
  for (const [id, entry] of Object.entries(value as Record<string, unknown>)) {
    if (!CATALOG_IDS.has(id) || typeof entry !== "object" || entry === null) continue;
    const { name, description } = entry as Record<string, unknown>;
    const text: CatalogText = {};
    const n = clean(name, CATALOG_MAX_NAME);
    const d = clean(description, CATALOG_MAX_DESCRIPTION);
    if (n) text.name = n;
    if (d) text.description = d;
    if (text.name || text.description) result[id] = text;
  }
  return result;
}

/**
 * Construit les remplacements à enregistrer depuis le brouillon de l'éditeur : un texte égal au
 * texte affiché par défaut (dans la langue du MJ) n'est pas un remplacement.
 */
export function overridesFromDraft(
  draft: CatalogOverrides,
  defaults: (id: string) => Required<CatalogText>
): CatalogOverrides {
  const kept: CatalogOverrides = {};
  for (const [id, entry] of Object.entries(sanitizeOverrides(draft))) {
    const base = defaults(id);
    const text: CatalogText = {};
    if (entry.name && entry.name !== base.name) text.name = entry.name;
    if (entry.description && entry.description !== base.description)
      text.description = entry.description;
    if (text.name || text.description) kept[id] = text;
  }
  return kept;
}
