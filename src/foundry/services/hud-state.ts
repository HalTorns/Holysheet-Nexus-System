import type { Attribute } from "../../domain/attributes";
import type { NexusOutcome } from "../../domain/nexus-engine";

/** Résultat public d'un jet : jamais de seuil ni de D100. */
export interface PublicResult {
  armId: string;
  userId: string;
  actorName: string;
  outcome: NexusOutcome;
}

/**
 * État public du HUD NEXUS (réglage monde, écrit par le MJ seulement, lu par tous).
 * Le MJ règle le jet et l'arme ; le premier qui clique le lance ; le MJ réarme.
 */
// `type` (pas `interface`) : fvtt-types exige un objet indexable pour un réglage `type: Object`.
export type HudState = {
  attribute: Attribute;
  archetype: boolean;
  specialization: boolean;
  /** Identifiant de l'armement courant ; un lancement doit le citer. */
  armId: string;
  armed: boolean;
  /** MJ qui a armé : lui seul tire le D100 (autorité unique). */
  gmId: string;
  /** Lancement accepté pour cet armement, résultat pas encore publié. */
  rolling: { armId: string; userId: string; actorName: string } | null;
  result: PublicResult | null;
};

export const INITIAL_HUD: HudState = {
  attribute: "FOR",
  archetype: false,
  specialization: false,
  armId: "",
  armed: false,
  gmId: "",
  rolling: null,
  result: null
};

export type SetupPatch = Partial<Pick<HudState, "attribute" | "archetype" | "specialization">>;

/** Modifier le réglage ne réarme jamais. */
export const editSetup = (state: HudState, patch: SetupPatch): HudState => ({ ...state, ...patch });

/** Nouvel armement : efface le jet précédent. */
export const arm = (state: HudState, armId: string, gmId: string): HudState => ({
  ...state,
  armId,
  armed: true,
  gmId,
  rolling: null,
  result: null
});

export const disarm = (state: HudState): HudState => ({ ...state, armed: false });

/** Pourquoi un lancement est refusé (null : accepté). Le premier accepté désarme : les suivants sont refusés. */
export function launchError(state: HudState, armId: string): string | null {
  if (!state.armed) return "Le jet n'est pas armé";
  if (state.armId !== armId) return "Armement périmé";
  return null;
}

/** Vérification et passage « en cours » en une seule transition : un réarmement ne peut pas s'intercaler. */
export function startRoll(
  state: HudState,
  armId: string,
  rolling: { userId: string; actorName: string }
): HudState {
  const refused = launchError(state, armId);
  if (refused) throw new Error(refused);
  return { ...state, armed: false, rolling: { armId, ...rolling } };
}

export const finishRoll = (state: HudState, result: PublicResult): HudState =>
  // Un réarmement survenu entre-temps l'emporte : on ne republie pas un ancien jet par-dessus.
  state.armId === result.armId ? { ...state, rolling: null, result } : state;
