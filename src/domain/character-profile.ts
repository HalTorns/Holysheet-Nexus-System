import { ARCHETYPES, type Archetype, type Specialization } from "./archetypes";
import { rankAttributes, validateAttributes, type Attribute } from "./attributes";

export interface CharacterProfile {
  dominant: Attribute;
  topThree: readonly Attribute[];
  archetype: Archetype;
  specialization: Specialization;
}

/** Trio (rangs 5, 4, 3) → archétype ; rang 5 → spécialisation. */
export function resolveCharacterProfile(values: Record<Attribute, number>): CharacterProfile {
  validateAttributes(values);
  const ranked = rankAttributes(values);
  const dominant = ranked[0]!;
  const topThree = ranked.slice(0, 3);
  const archetype = ARCHETYPES.find((entry) =>
    entry.attributes.every((attribute) => topThree.includes(attribute))
  );
  if (!archetype) throw new Error("Combinaison inconnue");
  const specialization = archetype.specializations.find((entry) => entry.dominant === dominant);
  if (!specialization) throw new Error("Spécialisation inconnue");
  return { dominant, topThree, archetype, specialization };
}
