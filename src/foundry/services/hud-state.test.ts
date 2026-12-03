import { describe, expect, it } from "vitest";
import {
  INITIAL_HUD,
  arm,
  disarm,
  editSetup,
  finishRoll,
  launchError,
  startRoll
} from "./hud-state";

describe("HUD NEXUS", () => {
  const armed = arm(editSetup(INITIAL_HUD, { attribute: "DEX", specialization: true }), "A1", "gm");

  it("arme avec un identifiant et efface le jet précédent", () => {
    expect(armed).toMatchObject({
      armed: true,
      armId: "A1",
      gmId: "gm",
      rolling: null,
      result: null
    });
    expect(armed.specialization).toBe(true);
    expect(armed.archetype).toBe(false); // bonus indépendants
  });

  it("le premier lancement gagne, les suivants sont refusés", () => {
    expect(launchError(armed, "A1")).toBeNull();
    const rolling = startRoll(armed, "A1", { userId: "p1", actorName: "Lyra" });
    expect(rolling.armed).toBe(false);
    expect(rolling.rolling).toEqual({ armId: "A1", userId: "p1", actorName: "Lyra" });
    expect(launchError(rolling, "A1")).toBe("Le jet n'est pas armé");
    expect(() => startRoll(rolling, "A1", { userId: "p2", actorName: "Kai" })).toThrow();
    // réarmé entre-temps : l'ancien lancement ne peut pas prendre le nouvel armement
    expect(() =>
      startRoll(arm(armed, "A2", "gm"), "A1", { userId: "p1", actorName: "Lyra" })
    ).toThrow("Armement périmé");
  });

  it("refuse un armement périmé et un jet désarmé", () => {
    expect(launchError(armed, "ancien")).toBe("Armement périmé");
    expect(launchError(disarm(armed), "A1")).not.toBeNull();
  });

  it("modifier le réglage ne réarme pas", () => {
    const done = startRoll(armed, "A1", { userId: "p1", actorName: "Lyra" });
    expect(editSetup(done, { attribute: "INT" }).armed).toBe(false);
  });

  it("publie le résultat de l'armement courant seulement", () => {
    const rolling = startRoll(armed, "A1", { userId: "p1", actorName: "Lyra" });
    const result = { armId: "A1", userId: "p1", actorName: "Lyra", outcome: "success" as const };
    expect(finishRoll(rolling, result)).toMatchObject({ rolling: null, result });
    const rearmed = arm(rolling, "A2", "gm");
    expect(finishRoll(rearmed, result)).toBe(rearmed);
  });
});
