import { describe, expect, it } from "vitest";
import { parseCharacterFile, portraitFileName } from "./character-import";

const ID = "6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b";

function file(character: Record<string, unknown> = {}, root: Record<string, unknown> = {}) {
  return JSON.stringify({
    format: "nexus-character",
    schemaVersion: 1,
    rulesVersion: "0.5.0",
    character: {
      id: ID,
      name: "  Lyra Kess ",
      age: 31,
      origin: "Station Orbitale",
      portrait: { mimeType: "image/webp", data: "UklGRg==" },
      attributes: { FOR: 2, DEX: 5, INT: 4, CHA: 1, END: 3 },
      archetype: "anything",
      specialization: "anything",
      ...character
    },
    ...root
  });
}

describe("parseCharacterFile", () => {
  it("lit un export valide du créateur", () => {
    const result = parseCharacterFile(file());
    expect(result).toEqual({
      ok: true,
      character: {
        id: ID,
        name: "Lyra Kess",
        age: 31,
        origin: "Station Orbitale",
        attributes: { FOR: 2, DEX: 5, INT: 4, CHA: 1, END: 3 },
        portrait: { mimeType: "image/webp", data: "UklGRg==" }
      }
    });
  });

  it("accepte un personnage sans portrait", () => {
    const result = parseCharacterFile(file({ portrait: null }));
    expect(result.ok && result.character.portrait).toBeNull();
  });

  it.each([
    ["pas du JSON", "{", "json"],
    ["un autre format", file({}, { format: "autre" }), "format"],
    ["une autre version", file({}, { schemaVersion: 2 }), "version"],
    ["un nom vide", file({ name: "  " }), "name"],
    ["un nom trop long", file({ name: "x".repeat(81) }), "name"],
    ["un âge décimal", file({ age: 3.5 }), "age"],
    ["un âge négatif", file({ age: -1 }), "age"],
    ["une origine absente", file({ origin: undefined }), "origin"],
    [
      "des rangs en double",
      file({ attributes: { FOR: 5, DEX: 5, INT: 3, CHA: 2, END: 1 } }),
      "attributes"
    ],
    [
      "un attribut en trop",
      file({ attributes: { FOR: 1, DEX: 2, INT: 3, CHA: 4, END: 5, X: 6 } }),
      "attributes"
    ],
    [
      "un portrait PNG",
      file({ portrait: { mimeType: "image/png", data: "UklGRg==" } }),
      "portrait"
    ],
    [
      "un portrait non base64",
      file({ portrait: { mimeType: "image/webp", data: "<svg>" } }),
      "portrait"
    ]
  ])("refuse %s", (_label, raw, error) => {
    expect(parseCharacterFile(raw)).toEqual({ ok: false, error });
  });

  it("ignore un identifiant qui n'est pas un UUID", () => {
    const result = parseCharacterFile(file({ id: "../../etc" }));
    expect(result.ok && result.character.id).toBe("");
  });
});

describe("portraitFileName", () => {
  it("utilise l'identifiant du créateur", () => {
    const result = parseCharacterFile(file());
    if (!result.ok) throw new Error("invalide");
    expect(portraitFileName(result.character, 1)).toBe(`${ID}.webp`);
  });

  it("se rabat sur le nom simplifié", () => {
    const result = parseCharacterFile(
      file({ id: "", name: "Élise O'Neil", portrait: { mimeType: "image/jpeg", data: "AAAA" } })
    );
    if (!result.ok) throw new Error("invalide");
    expect(portraitFileName(result.character, 42)).toBe("elise-o-neil-42.jpg");
  });
});
