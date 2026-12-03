import type { Mastery } from "./attributes";

export type NexusOutcome =
  "critical_failure" | "failure" | "compromise" | "success" | "critical_success";

export const OUTCOMES: readonly NexusOutcome[] = [
  "critical_failure",
  "failure",
  "compromise",
  "success",
  "critical_success"
];

/** Spec §8 « Interprétation et affichage » : cellules allumées, couleur, libellé, effet. */
export const OUTCOME_INFO: Record<
  NexusOutcome,
  { cells: 1 | 2 | 3 | 4 | 5; color: string; label: string; effect: string }
> = {
  critical_failure: {
    cells: 1,
    color: "#FF5E76",
    label: "Échec critique",
    effect: "Objectif non atteint et aggravation importante."
  },
  failure: { cells: 2, color: "#F0A06A", label: "Échec", effect: "Objectif non atteint." },
  compromise: {
    cells: 3,
    color: "#E8C66C",
    label: "Compromis",
    effect: "Résultat partiel ou réussite avec contrepartie."
  },
  success: {
    cells: 4,
    color: "#66E4B7",
    label: "Réussite",
    effect: "Objectif pleinement atteint."
  },
  critical_success: {
    cells: 5,
    color: "#70DDFF",
    label: "Réussite critique",
    effect: "Objectif atteint avec avantage supplémentaire."
  }
};

/** Durée de stabilisation du dispositif (spec §9 : 2 à 3 s) ; le chat attend la révélation. */
export const REVEAL_MS = 2400;

export interface NexusCheck {
  mastery: Mastery;
  archetypeApplicable: boolean;
  specializationApplicable: boolean;
}

/** Maîtrise × 10, +10 archétype, +10 spécialisation (qui exige l'archétype). 10 à 70. */
export function calculateThreshold(check: NexusCheck): number {
  if (!Number.isInteger(check.mastery) || check.mastery < 1 || check.mastery > 5) {
    throw new Error("Maîtrise invalide");
  }
  if (check.specializationApplicable && !check.archetypeApplicable) {
    throw new Error("La spécialisation exige un archétype compatible");
  }
  return (
    check.mastery * 10 +
    (check.archetypeApplicable ? 10 : 0) +
    (check.specializationApplicable ? 10 : 0)
  );
}

/** Critiques fixes et prioritaires (1-10, 91-100), réussite ≤ seuil, compromis = 10 au-dessus. */
export function resolveOutcome(roll: number, threshold: number): NexusOutcome {
  if (
    !Number.isInteger(roll) ||
    roll < 1 ||
    roll > 100 ||
    !Number.isInteger(threshold) ||
    threshold < 10 ||
    threshold > 70 ||
    threshold % 10 !== 0
  ) {
    throw new Error("Tirage ou seuil invalide");
  }
  if (roll <= 10) return "critical_success";
  if (roll >= 91) return "critical_failure";
  if (roll <= threshold) return "success";
  if (roll <= threshold + 10) return "compromise";
  return "failure";
}

/** Probabilités (%) de chaque résultat, calculées à partir de `resolveOutcome` (aucune divergence). */
export function outcomeDistribution(threshold: number): Record<NexusOutcome, number> {
  const counts = Object.fromEntries(OUTCOMES.map((o) => [o, 0])) as Record<NexusOutcome, number>;
  for (let roll = 1; roll <= 100; roll++) counts[resolveOutcome(roll, threshold)]++;
  return counts;
}
