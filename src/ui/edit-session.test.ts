import { describe, expect, it } from "vitest";
import { moveAttribute } from "../domain/attributes";
import { diffDraft, session } from "./edit-session";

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

describe("session d'édition", () => {
  const s1 = session.start(1, base);

  it("ignore une image choisie par le sélecteur d'une session close ou remplacée", () => {
    expect(session.pickImage(null, 1, "b.webp")).toBeNull();
    const s2 = session.start(2, base);
    expect(session.pickImage(s2, 1, "b.webp")).toBe(s2);
    expect(session.pickImage(s2, 2, "b.webp")?.draft.img).toBe("b.webp");
  });

  it("gèle le brouillon pendant l'enregistrement (pas de modification ni d'annulation)", () => {
    const saving = session.beginSave(s1, 1);
    expect(saving?.saving).toBe(true);
    expect(session.change(saving, { ...base, origin: "Mars" })).toBe(saving);
    expect(session.cancel(saving)).toBe(saving);
    expect(session.beginSave(saving, 1)).toBe(saving);
  });

  it("ne ferme que la session enregistrée", () => {
    const saving = session.beginSave(s1, 1);
    expect(session.endSave(saving, 1, true)).toBeNull();
    expect(session.endSave(saving, 1, false)?.saving).toBe(false);
    const other = session.start(2, base);
    expect(session.endSave(other, 1, true)).toBe(other);
  });
});
