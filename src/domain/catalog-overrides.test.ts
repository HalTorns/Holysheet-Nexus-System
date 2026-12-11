import { describe, expect, it } from "vitest";
import { overridesFromDraft, sanitizeOverrides } from "./catalog-overrides";

describe("sanitizeOverrides", () => {
  it("garde les identifiants connus et retire les champs vides", () => {
    expect(
      sanitizeOverrides({
        armorer: { name: "  Forgeron ", description: "" },
        gunner: { description: "Tire fort." },
        inconnu: { name: "X" },
        marksman: { name: "   " },
        mercenary: "texte"
      })
    ).toEqual({ armorer: { name: "Forgeron" }, gunner: { description: "Tire fort." } });
  });

  it("coupe les textes trop longs", () => {
    const result = sanitizeOverrides({ armorer: { name: "x".repeat(100) } });
    expect(result.armorer?.name).toHaveLength(60);
  });

  it("ignore une valeur qui n'est pas un objet", () => {
    expect(sanitizeOverrides(null)).toEqual({});
    expect(sanitizeOverrides("x")).toEqual({});
  });
});

describe("overridesFromDraft", () => {
  const defaults = () => ({ name: "Armurier", description: "Origine." });

  it("ne garde que ce qui diffère du texte par défaut", () => {
    expect(
      overridesFromDraft(
        {
          armorer: { name: "Armurier", description: "Nouvelle description" },
          gunner: { name: "Armurier", description: "Origine." }
        },
        defaults
      )
    ).toEqual({ armorer: { description: "Nouvelle description" } });
  });
});
