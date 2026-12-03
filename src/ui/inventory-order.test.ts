import { describe, expect, it } from "vitest";
import { byInventoryOrder, stepQuantity } from "./inventory-order";

describe("inventaire", () => {
  it("trie par ordre manuel puis par nom", () => {
    const items = [
      { sort: 0, name: "Zéphyr" },
      { sort: 0, name: "écran" },
      { sort: -5, name: "Médikit" }
    ];
    expect(byInventoryOrder(items).map((i) => i.name)).toEqual(["Médikit", "écran", "Zéphyr"]);
  });

  it("la quantité ne descend pas sous 0", () => {
    expect(stepQuantity(1, -1)).toBe(0);
    expect(stepQuantity(0, -1)).toBe(0);
    expect(stepQuantity(2, 1)).toBe(3);
  });
});
