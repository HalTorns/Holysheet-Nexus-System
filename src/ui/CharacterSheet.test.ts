import { describe, expect, it } from "vitest";
import { moveAttribute } from "../domain/attributes";
import { diffDraft } from "./CharacterSheet";

const base = {
  name: "Lyra Kess",
  img: "a.webp",
  age: 27,
  origin: "Ceinture d'Orion",
  attributes: { FOR: 4, DEX: 5, INT: 1, CHA: 3, END: 2 } as const
};

describe("diffDraft", () => {
  it("ne renvoie que les champs modifiés", () => {
    expect(diffDraft(base, { ...base, origin: "Mars" }, base)).toEqual({
      changed: ["origin"],
      conflicts: []
    });
  });

  it("ignore un aller-retour de classement (ordre des clés différent)", () => {
    const back = moveAttribute(moveAttribute(base.attributes, "FOR", "up"), "FOR", "down");
    expect(diffDraft(base, { ...base, attributes: back }, base).changed).toEqual([]);
  });

  it("n'écrase pas un champ modifié ailleurs pendant l'édition", () => {
    const remote = { ...base, attributes: { ...base.attributes, INT: 2, END: 1 } as const };
    const draft = { ...base, attributes: moveAttribute(base.attributes, "FOR", "up") };
    expect(diffDraft(base, draft, remote).conflicts).toEqual(["attributes"]);
  });

  it("laisse passer un champ non touché même s'il a changé ailleurs", () => {
    const remote = { ...base, age: 30 };
    expect(diffDraft(base, { ...base, origin: "Mars" }, remote)).toEqual({
      changed: ["origin"],
      conflicts: []
    });
  });
});
