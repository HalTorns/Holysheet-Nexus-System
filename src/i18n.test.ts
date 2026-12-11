import { describe, expect, it } from "vitest";
import en from "../public/lang/en.json";
import fr from "../public/lang/fr.json";
import { ARCHETYPES } from "./domain/archetypes";
import { ATTRIBUTES } from "./domain/attributes";
import { OUTCOMES, chaseMsFor, revealMsFor } from "./domain/nexus-engine";
import { resolveLang } from "./i18n";

const keys = (node: unknown, prefix = ""): string[] =>
  typeof node === "object" && node !== null
    ? Object.entries(node).flatMap(([k, v]) => keys(v, prefix ? `${prefix}.${k}` : k))
    : [prefix];

describe("langue", () => {
  it("automatique : français si Foundry est en français, sinon anglais", () => {
    expect(resolveLang("auto", "fr")).toBe("fr");
    expect(resolveLang("auto", "en")).toBe("en");
    expect(resolveLang("auto", "de")).toBe("en");
    expect(resolveLang("auto", undefined)).toBe("en");
    expect(resolveLang("fr", "en")).toBe("fr");
    expect(resolveLang("en", "fr")).toBe("en");
  });

  it("en.json contient toutes les clés de fr.json", () => {
    const english = new Set(keys(en));
    expect(keys(fr).filter((k) => !english.has(k))).toEqual([]);
  });

  it("en.json traduit toutes les données du domaine", () => {
    const english = new Set(keys(en));
    const ids = ARCHETYPES.flatMap((a) => [a.id, ...a.specializations.map((s) => s.id)]);
    const expected = [
      ...ids.flatMap((id) => [
        `NEXUS.Data.Archetype.${id}.Name`,
        `NEXUS.Data.Archetype.${id}.Description`
      ]),
      ...ATTRIBUTES.map((a) => `NEXUS.Data.Attribute.${a}.Name`),
      ...OUTCOMES.map((o) => `NEXUS.Data.Outcome.${o}.Label`),
      ...[1, 2, 3, 4, 5].map((m) => `NEXUS.Data.Mastery.${m}`)
    ];
    expect(expected.filter((k) => !english.has(k))).toEqual([]);
  });
});

describe("durée de l'animation", () => {
  it("courte, normale, longue ; normale par défaut", () => {
    expect(chaseMsFor("short")).toBe(1500);
    expect(chaseMsFor("normal")).toBe(3000);
    expect(chaseMsFor("long")).toBe(5000);
    expect(chaseMsFor("inconnu")).toBe(3000);
    expect(revealMsFor(3000)).toBe(3750);
  });
});
