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

/** Chenillard circulaire après réception du résultat (décision HalTorns 2026-12-03 : ~3 s). */
export const CHASE_MS = 3000;
/** Verrouillage d'une cellule, sens horaire, après le chenillard. */
export const LOCK_STEP_MS = 150;
/** Durée totale de la révélation (spec §9) ; le chat attend la fin. */
export const REVEAL_MS = CHASE_MS + 5 * LOCK_STEP_MS;

/** Réglage monde « Durée de l'animation NEXUS » (HalTorns 2026-12-09) : courte, normale (3 s), longue. */
export const CHASE_DURATIONS = { short: 1500, normal: 3000, long: 5000 } as const;
export type ChaseDuration = keyof typeof CHASE_DURATIONS;
export const chaseMsFor = (choice: unknown): number =>
  CHASE_DURATIONS[
    (choice as ChaseDuration) in CHASE_DURATIONS ? (choice as ChaseDuration) : "normal"
  ];
export const revealMsFor = (chaseMs: number) => chaseMs + 5 * LOCK_STEP_MS;

/** Pas du chenillard : rapide au début, ralentit vers la fin ; somme ≤ total. Purement visuel. */
export function chaseDelays(totalMs: number, fastMs = 70, slowMs = 260): number[] {
  const delays: number[] = [];
  if (!(totalMs > 0)) return delays;
  let sum = 0;
  for (;;) {
    const d = fastMs + (slowMs - fastMs) * (sum / totalMs) ** 2;
    if (sum + d > totalMs) return delays;
    delays.push(d);
    sum += d;
  }
}

export interface NexusCheck {
  mastery: Mastery;
  archetypeApplicable: boolean;
  specializationApplicable: boolean;
}

/** Maîtrise × 10, +10 archétype, +10 spécialisation, bonus indépendants (décision HalTorns 2026-12-03). 10 à 70. */
export function calculateThreshold(check: NexusCheck): number {
  if (!Number.isInteger(check.mastery) || check.mastery < 1 || check.mastery > 5) {
    throw new Error("Maîtrise invalide");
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
