import { describe, expect, it } from "vitest";
import { ARCHETYPES } from "./archetypes";
import {
  ATTRIBUTES,
  DEFAULT_ATTRIBUTES,
  attributesFromRanking,
  moveAttribute,
  validateAttributes,
  type Attribute,
  type Attributes
} from "./attributes";
import { resolveCharacterProfile } from "./character-profile";

function permutations<T>(items: readonly T[]): T[][] {
  if (items.length <= 1) return [[...items]];
  return items.flatMap((item, i) =>
    permutations([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [item, ...rest])
  );
}

const ALL = permutations(ATTRIBUTES).map((ranking) => attributesFromRanking(ranking));
const LYRA: Attributes = { FOR: 4, DEX: 5, INT: 1, CHA: 3, END: 2 };

describe("référentiel", () => {
  it("contient 10 archétypes et 30 spécialisations aux IDs uniques", () => {
    const specs = ARCHETYPES.flatMap((a) => a.specializations);
    expect(ARCHETYPES).toHaveLength(10);
    expect(specs).toHaveLength(30);
    const ids = [...ARCHETYPES.map((a) => a.id), ...specs.map((s) => s.id)];
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("donne à chaque archétype un trio distinct et une spécialisation par attribut du trio", () => {
    const trios = ARCHETYPES.map((a) => [...a.attributes].sort().join());
    expect(new Set(trios).size).toBe(10);
    for (const archetype of ARCHETYPES) {
      expect(new Set(archetype.attributes).size).toBe(3);
      expect(archetype.specializations.map((s) => s.dominant).sort()).toEqual(
        [...archetype.attributes].sort()
      );
    }
  });

  it("ne contient aucun talent", () => {
    expect(JSON.stringify(ARCHETYPES).toLowerCase()).not.toContain("talent");
  });
});

describe("resolveCharacterProfile", () => {
  it("couvre les 120 permutations : 12 par archétype, 4 par spécialisation", () => {
    expect(ALL).toHaveLength(120);
    const byArchetype = new Map<string, number>();
    const bySpecialization = new Map<string, number>();
    for (const values of ALL) {
      const { archetype, specialization } = resolveCharacterProfile(values);
      byArchetype.set(archetype.id, (byArchetype.get(archetype.id) ?? 0) + 1);
      bySpecialization.set(specialization.id, (bySpecialization.get(specialization.id) ?? 0) + 1);
    }
    expect(byArchetype.size).toBe(10);
    expect([...byArchetype.values()].every((n) => n === 12)).toBe(true);
    expect(bySpecialization.size).toBe(30);
    expect([...bySpecialization.values()].every((n) => n === 4)).toBe(true);
  });

  it("Lyra Kess → Mercenaire / Duelliste ; FOR↔DEX → Assaillant", () => {
    const lyra = resolveCharacterProfile(LYRA);
    expect([lyra.archetype.name, lyra.specialization.name]).toEqual(["Mercenaire", "Duelliste"]);
    const swapped = resolveCharacterProfile({ ...LYRA, FOR: 5, DEX: 4 });
    expect([swapped.archetype.name, swapped.specialization.name]).toEqual([
      "Mercenaire",
      "Assaillant"
    ]);
  });

  it("échanger les rangs 3 et 4 ne change pas le profil ; 5 et 4 change la spécialisation", () => {
    for (const values of ALL) {
      const key = (rank: number) =>
        ATTRIBUTES.find((attribute) => values[attribute] === rank) as Attribute;
      const base = resolveCharacterProfile(values);
      const swap34 = resolveCharacterProfile({ ...values, [key(3)]: 4, [key(4)]: 3 });
      expect(swap34.specialization.id).toBe(base.specialization.id);
      const swap45 = resolveCharacterProfile({ ...values, [key(4)]: 5, [key(5)]: 4 });
      expect(swap45.archetype.id).toBe(base.archetype.id);
      expect(swap45.specialization.id).not.toBe(base.specialization.id);
    }
  });
});

describe("validateAttributes", () => {
  it.each([
    ["absent", { FOR: 5, DEX: 4, INT: 3, CHA: 2 }],
    ["inconnu", { FOR: 5, DEX: 4, INT: 3, CHA: 2, END: 1, LUC: 6 }],
    ["clé inconnue à la place", { FOR: 5, DEX: 4, INT: 3, CHA: 2, XXX: 1 }],
    ["non entier", { FOR: 5, DEX: 4, INT: 3, CHA: 2, END: 1.5 }],
    ["hors limites", { FOR: 6, DEX: 4, INT: 3, CHA: 2, END: 1 }],
    ["zéro", { FOR: 5, DEX: 4, INT: 3, CHA: 2, END: 0 }],
    ["dupliqué", { FOR: 5, DEX: 5, INT: 3, CHA: 2, END: 1 }],
    ["chaîne", { FOR: "5", DEX: 4, INT: 3, CHA: 2, END: 1 }],
    ["null", null]
  ])("refuse un attribut %s", (_label, values) => {
    expect(() => validateAttributes(values)).toThrow();
  });

  it("accepte la permutation par défaut", () => {
    expect(() => validateAttributes(DEFAULT_ATTRIBUTES)).not.toThrow();
  });
});

describe("moveAttribute", () => {
  it("échange avec le voisin et reste une permutation", () => {
    expect(moveAttribute(LYRA, "FOR", "up")).toEqual({ ...LYRA, FOR: 5, DEX: 4 });
    expect(moveAttribute(LYRA, "INT", "up")).toEqual({ ...LYRA, INT: 2, END: 1 });
  });

  it("ne bouge pas au-delà des extrémités", () => {
    expect(moveAttribute(LYRA, "DEX", "up")).toEqual(LYRA);
    expect(moveAttribute(LYRA, "INT", "down")).toEqual(LYRA);
  });
});
