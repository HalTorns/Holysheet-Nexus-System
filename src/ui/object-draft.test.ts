import { describe, expect, it } from "vitest";
import { conflicts, objectUpdate, toQuantity, type ObjectDraft } from "./object-draft";

const base: ObjectDraft = { name: "Médikit", img: "a.svg", quantity: 1, description: "" };

describe("objet", () => {
  it("quantité entière et positive", () => {
    expect(toQuantity("3.7")).toBe(3);
    expect(toQuantity("-2")).toBe(0);
    expect(toQuantity("")).toBe(0);
    expect(toQuantity("1e999")).toBe(0);
  });

  it("n'envoie que les champs modifiés", () => {
    expect(objectUpdate(base, base)).toBeNull();
    expect(objectUpdate(base, { ...base, quantity: 4 })).toEqual({ system: { quantity: 4 } });
    expect(objectUpdate(base, { ...base, name: "  Kit  ", description: "x" })).toEqual({
      name: "Kit",
      system: { description: "x" }
    });
  });

  it("signale un champ modifié aussi par un autre", () => {
    const mine = { ...base, quantity: 2 };
    expect(conflicts(base, mine, { ...base, quantity: 3 })).toEqual(["quantity"]);
    expect(conflicts(base, mine, { ...base, description: "MJ" })).toEqual([]);
  });

  it("ignore un nom vide", () => {
    expect(objectUpdate(base, { ...base, name: "   " })).toBeNull();
  });
});
