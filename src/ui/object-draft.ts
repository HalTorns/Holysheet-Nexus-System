export interface ObjectDraft {
  name: string;
  img: string;
  quantity: number;
  description: string;
}

/** Quantité saisie → entier ≥ 0. */
export const toQuantity = (value: string) => {
  const n = Math.trunc(Number(value));
  return Number.isFinite(n) ? Math.max(0, n) : 0;
};

const KEYS = ["name", "img", "quantity", "description"] as const;

/** Champs que j'ai modifiés et qu'un autre a aussi changés depuis l'ouverture : on n'écrase pas. */
export const conflicts = (baseline: ObjectDraft, draft: ObjectDraft, current: ObjectDraft) =>
  KEYS.filter((k) => draft[k] !== baseline[k] && current[k] !== baseline[k]);

/** Mise à jour limitée aux champs modifiés depuis l'ouverture (n'écrase pas les autres) ; null si rien. */
export function objectUpdate(baseline: ObjectDraft, draft: ObjectDraft) {
  const name = draft.name.trim();
  const update = {
    ...(name && name !== baseline.name && { name }),
    ...(draft.img !== baseline.img && { img: draft.img }),
    system: {
      ...(draft.quantity !== baseline.quantity && { quantity: draft.quantity }),
      ...(draft.description !== baseline.description && { description: draft.description })
    }
  };
  return Object.keys(update).length > 1 || Object.keys(update.system).length ? update : null;
}
