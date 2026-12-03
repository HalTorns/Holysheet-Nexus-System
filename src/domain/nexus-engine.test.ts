import { describe, expect, it } from "vitest";
import type { Mastery } from "./attributes";
import {
  OUTCOMES,
  OUTCOME_INFO,
  CHASE_MS,
  calculateThreshold,
  chaseDelays,
  outcomeDistribution,
  resolveOutcome,
  type NexusOutcome
} from "./nexus-engine";

const THRESHOLDS = [10, 20, 30, 40, 50, 60, 70];

describe("calculateThreshold", () => {
  it("donne maîtrise × 10 sans bonus, et cumule archétype puis spécialisation", () => {
    for (const mastery of [1, 2, 3, 4, 5] as Mastery[]) {
      const base = { mastery, archetypeApplicable: false, specializationApplicable: false };
      expect(calculateThreshold(base)).toBe(mastery * 10);
      expect(calculateThreshold({ ...base, archetypeApplicable: true })).toBe(mastery * 10 + 10);
      expect(
        calculateThreshold({ mastery, archetypeApplicable: true, specializationApplicable: true })
      ).toBe(mastery * 10 + 20);
    }
  });

  it("couvre les sept seuils de 10 à 70 (exemple Techno / Architecte : 50, 60, 70)", () => {
    const all = new Set<number>();
    for (const mastery of [1, 2, 3, 4, 5] as Mastery[])
      for (const [a, s] of [
        [false, false],
        [true, false],
        [true, true]
      ] as const)
        all.add(
          calculateThreshold({ mastery, archetypeApplicable: a, specializationApplicable: s })
        );
    expect([...all].sort((x, y) => x - y)).toEqual(THRESHOLDS);
    const int5 = {
      mastery: 5 as Mastery,
      archetypeApplicable: false,
      specializationApplicable: false
    };
    expect(calculateThreshold(int5)).toBe(50);
    expect(calculateThreshold({ ...int5, archetypeApplicable: true })).toBe(60);
    expect(
      calculateThreshold({ ...int5, archetypeApplicable: true, specializationApplicable: true })
    ).toBe(70);
  });

  it("accepte la spécialisation sans l'archétype (bonus indépendants) et refuse une maîtrise invalide", () => {
    expect(
      calculateThreshold({ mastery: 3, archetypeApplicable: false, specializationApplicable: true })
    ).toBe(40);
    for (const mastery of [0, 6, 2.5, NaN])
      expect(() =>
        calculateThreshold({
          mastery: mastery as Mastery,
          archetypeApplicable: false,
          specializationApplicable: false
        })
      ).toThrow();
  });
});

describe("resolveOutcome", () => {
  it("700 cas : chaque D100 pour chaque seuil suit les plages de la spec", () => {
    let cases = 0;
    for (const threshold of THRESHOLDS)
      for (let roll = 1; roll <= 100; roll++) {
        const expected: NexusOutcome =
          roll <= 10
            ? "critical_success"
            : roll >= 91
              ? "critical_failure"
              : roll <= threshold
                ? "success"
                : roll <= threshold + 10
                  ? "compromise"
                  : "failure";
        expect(resolveOutcome(roll, threshold)).toBe(expected);
        cases++;
      }
    expect(cases).toBe(700);
  });

  it("bornes : 1, 10, 11, 90, 91, 100 et limites réussite/compromis", () => {
    expect(resolveOutcome(1, 70)).toBe("critical_success");
    expect(resolveOutcome(10, 10)).toBe("critical_success");
    expect(resolveOutcome(11, 10)).toBe("compromise");
    expect(resolveOutcome(11, 20)).toBe("success");
    expect(resolveOutcome(90, 70)).toBe("failure");
    expect(resolveOutcome(80, 70)).toBe("compromise");
    expect(resolveOutcome(81, 70)).toBe("failure");
    expect(resolveOutcome(70, 70)).toBe("success");
    expect(resolveOutcome(91, 70)).toBe("critical_failure");
    expect(resolveOutcome(100, 10)).toBe("critical_failure");
    expect(resolveOutcome(50, 40)).toBe("compromise");
    expect(resolveOutcome(51, 40)).toBe("failure");
  });

  it("refuse tirages et seuils invalides", () => {
    for (const [roll, threshold] of [
      [0, 50],
      [101, 50],
      [5.5, 50],
      [50, 0],
      [50, 80],
      [50, 45],
      [50, NaN]
    ])
      expect(() => resolveOutcome(roll!, threshold!)).toThrow();
  });
});

describe("outcomeDistribution", () => {
  it("reproduit le tableau de la spec pour les sept seuils", () => {
    for (const threshold of THRESHOLDS) {
      const success = threshold === 10 ? 0 : threshold - 10;
      expect(outcomeDistribution(threshold)).toEqual({
        critical_failure: 10,
        failure: 80 - threshold,
        compromise: 10,
        success,
        critical_success: 10
      });
    }
  });
});

describe("OUTCOME_INFO", () => {
  it("associe 1 à 5 cellules et la couleur de la charte à chaque résultat", () => {
    expect(OUTCOMES.map((o) => OUTCOME_INFO[o].cells)).toEqual([1, 2, 3, 4, 5]);
    expect(OUTCOMES.map((o) => OUTCOME_INFO[o].color)).toEqual([
      "#FF5E76",
      "#F0A06A",
      "#E8C66C",
      "#66E4B7",
      "#70DDFF"
    ]);
  });
});

describe("chaseDelays", () => {
  it("tient dans la durée, ralentit et fait plusieurs tours", () => {
    const d = chaseDelays(CHASE_MS);
    const sum = d.reduce((a, b) => a + b, 0);
    expect(sum).toBeLessThanOrEqual(CHASE_MS);
    expect(sum).toBeGreaterThan(CHASE_MS - 300);
    expect(d.every((x, i) => i === 0 || x >= d[i - 1]!)).toBe(true);
    expect(d.length).toBeGreaterThanOrEqual(10);
  });
});
