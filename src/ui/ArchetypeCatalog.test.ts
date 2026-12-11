import { afterEach, describe, expect, it } from "vitest";
import { ARCHETYPES } from "../domain/archetypes";
import { archetypeDescription, archetypeName, setCatalogOverrides } from "../i18n";
import { draftFromCatalog, filterCatalog, overridesToSave } from "./ArchetypeCatalog";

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

describe("édition du catalogue par le MJ", () => {
  afterEach(() => setCatalogOverrides({}));
  const armorer = ARCHETYPES[0]!;

  it("affiche les textes modifiés à la place des textes d'origine", () => {
    setCatalogOverrides({ [armorer.id]: { name: "Forgeron" } });
    expect(archetypeName(armorer)).toBe("Forgeron");
    expect(archetypeDescription(armorer)).toBe(armorer.description);
  });

  it("la recherche trouve le nom modifié", () => {
    const spec = armorer.specializations[0]!;
    setCatalogOverrides({ [spec.id]: { name: "Canonnier lourd" } });
    expect(filterCatalog("canonnier", "", "").flatMap((g) => g.specializations)).toEqual([spec]);
  });

  it("n'enregistre que les textes changés", () => {
    const draft = draftFromCatalog();
    draft[armorer.id] = { ...draft[armorer.id]!, description: "Maîtres de la forge." };
    expect(overridesToSave(draft)).toEqual({
      [armorer.id]: { description: "Maîtres de la forge." }
    });
  });

  it("garde une modification existante et retire celle remise à l'origine", () => {
    const [a, b] = armorer.specializations;
    setCatalogOverrides({ [a!.id]: { name: "A2" }, [b!.id]: { name: "B2" } });
    const draft = draftFromCatalog();
    draft[b!.id] = { name: b!.name, description: b!.description };
    expect(overridesToSave(draft)).toEqual({ [a!.id]: { name: "A2" } });
  });
});
