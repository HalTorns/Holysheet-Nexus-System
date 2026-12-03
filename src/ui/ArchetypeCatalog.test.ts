import { describe, expect, it } from "vitest";
import { filterCatalog } from "./ArchetypeCatalog";

const count = (groups: ReturnType<typeof filterCatalog>) =>
  groups.reduce((n, g) => n + g.specializations.length, 0);

describe("filterCatalog", () => {
  it("affiche les 30 spécialisations sous 10 archétypes sans filtre", () => {
    const groups = filterCatalog("", "", "");
    expect(groups).toHaveLength(10);
    expect(count(groups)).toBe(30);
  });

  it("filtre par attribut dominant (une par archétype qui le contient)", () => {
    expect(count(filterCatalog("", "", "FOR"))).toBe(6);
  });

  it("filtre par archétype", () => {
    expect(filterCatalog("", "mercenary", "").map((g) => g.archetype.id)).toEqual(["mercenary"]);
  });

  it("recherche sans tenir compte des accents ni de la casse", () => {
    const groups = filterCatalog("eclaireur", "", "");
    expect(groups.flatMap((g) => g.specializations.map((s) => s.id))).toEqual(["scout"]);
  });

  it("combine les filtres et peut ne rien renvoyer", () => {
    expect(filterCatalog("duelliste", "mercenary", "FOR")).toEqual([]);
  });
});
