import type { Attributes } from "../domain/attributes";

export interface Draft {
  name: string;
  img: string;
  age: number;
  origin: string;
  attributes: Attributes;
}

/** Une session d'édition : identifiée pour ignorer les réponses tardives d'une session close. */
export interface EditSession {
  id: number;
  baseline: Draft;
  draft: Draft;
  saving: boolean;
}

export const FIELDS = ["name", "img", "age", "origin", "attributes"] as const;
export type Field = (typeof FIELDS)[number];

// Comparaison indépendante de l'ordre des clés (le reclassement reconstruit l'objet attributs).
const canon = (value: unknown) =>
  JSON.stringify(value && typeof value === "object" ? Object.entries(value).sort() : value);
const same = (a: unknown, b: unknown) => canon(a) === canon(b);

/**
 * Champs modifiés depuis l'ouverture de l'éditeur, et `conflicts` : ceux qui ont aussi changé
 * côté Actor entre-temps (mise à jour distante). On n'écrase jamais une modification d'autrui.
 */
export function diffDraft(baseline: Draft, draft: Draft, current: Draft) {
  const changed = FIELDS.filter((field) => !same(draft[field], baseline[field]));
  const conflicts = changed.filter((field) => !same(current[field], baseline[field]));
  return { changed, conflicts };
}

type S = EditSession | null;
const editable = (s: S, id?: number): s is EditSession =>
  !!s && !s.saving && (id === undefined || s.id === id);

// Transitions pures (testées) ; le composant ne fait que les appliquer via setState.
export const session = {
  start: (id: number, baseline: Draft): S => ({ id, baseline, draft: baseline, saving: false }),
  change: (s: S, draft: Draft): S => (editable(s) ? { ...s, draft } : s),
  pickImage: (s: S, id: number, img: string): S =>
    editable(s, id) ? { ...s, draft: { ...s.draft, img } } : s,
  cancel: (s: S): S => (editable(s) ? null : s),
  beginSave: (s: S, id: number): S => (editable(s, id) ? { ...s, saving: true } : s),
  endSave: (s: S, id: number, ok: boolean): S =>
    s?.id === id ? (ok ? null : { ...s, saving: false }) : s
};
