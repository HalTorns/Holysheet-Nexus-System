export const ATTRIBUTES = ["FOR", "DEX", "INT", "CHA", "END"] as const;
export type Attribute = (typeof ATTRIBUTES)[number];
export type Mastery = 1 | 2 | 3 | 4 | 5;
export type Attributes = Record<Attribute, Mastery>;

export const ATTRIBUTE_INFO: Record<Attribute, { name: string; description: string }> = {
  FOR: { name: "Force", description: "Puissance physique et manipulation de charges." },
  DEX: { name: "Dextérité", description: "Précision, agilité et réflexes." },
  INT: { name: "Intelligence", description: "Raisonnement, sciences et technologies." },
  CHA: { name: "Charisme", description: "Influence, négociation et commandement." },
  END: { name: "Endurance", description: "Résistance, concentration et persévérance." }
};

export const MASTERY_LABELS: Record<Mastery, string> = {
  1: "Faible",
  2: "Fragile",
  3: "Compétent",
  4: "Fort",
  5: "Dominant"
};

/** Permutation par défaut d'un nouveau personnage (modifiable à la création). */
export const DEFAULT_ATTRIBUTES: Attributes = { FOR: 5, DEX: 4, INT: 3, CHA: 2, END: 1 };

const isAttribute = (key: string): key is Attribute =>
  (ATTRIBUTES as readonly string[]).includes(key);

/** Lève une erreur si `values` n'est pas exactement une permutation de 1 à 5 sur les cinq attributs. */
export function validateAttributes(values: unknown): asserts values is Attributes {
  if (typeof values !== "object" || values === null) throw new Error(ATTRIBUTES_ERROR);
  const keys = Object.keys(values);
  const record = values as Record<string, unknown>;
  const ranks = ATTRIBUTES.map((key) => record[key]);
  if (
    keys.length !== ATTRIBUTES.length ||
    !keys.every(isAttribute) ||
    ranks.some((rank) => !Number.isInteger(rank) || (rank as number) < 1 || (rank as number) > 5) ||
    new Set(ranks).size !== ATTRIBUTES.length
  ) {
    throw new Error(ATTRIBUTES_ERROR);
  }
}

export const ATTRIBUTES_ERROR = "Les attributs doivent former une permutation de 1 à 5.";

/** Attributs du plus fort (5) au plus faible (1). */
export function rankAttributes(values: Attributes): Attribute[] {
  return [...ATTRIBUTES].sort((a, b) => values[b] - values[a]);
}

/** Reconstruit les valeurs à partir d'un classement (index 0 = maîtrise 5). */
export function attributesFromRanking(ranking: readonly Attribute[]): Attributes {
  const values = Object.fromEntries(ranking.map((key, index) => [key, 5 - index])) as Attributes;
  validateAttributes(values);
  return values;
}

/** Échange un attribut avec son voisin dans le classement ; renvoie le nouveau jeu complet. */
export function moveAttribute(
  values: Attributes,
  key: Attribute,
  direction: "up" | "down"
): Attributes {
  const ranking = rankAttributes(values);
  const from = ranking.indexOf(key);
  const to = direction === "up" ? from - 1 : from + 1;
  if (to < 0 || to >= ranking.length) return values;
  [ranking[from], ranking[to]] = [ranking[to]!, ranking[from]!];
  return attributesFromRanking(ranking);
}
