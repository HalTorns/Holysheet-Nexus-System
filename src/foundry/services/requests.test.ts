import { describe, expect, it } from "vitest";
import { activationError, toPublic, type NexusRequest } from "./requests";

const request: NexusRequest = {
  id: "r1",
  actorUuid: "Actor.a",
  actorName: "Lyra Kess",
  recipientId: "player",
  gmId: "gm",
  action: "Forcer le sas",
  attribute: "FOR",
  mastery: 4,
  archetypeId: "mercenary",
  specializationId: "duelist",
  archetypeApplicable: true,
  specializationApplicable: false,
  threshold: 50,
  status: "resolved",
  createdAt: 1,
  updatedAt: 2,
  roll: 37,
  outcome: "success"
};
const names = { archetype: "Mercenaire", specialization: "Duelliste" };

describe("toPublic", () => {
  it("ne transporte ni seuil, ni D100, ni maîtrise", () => {
    const view = JSON.stringify(toPublic(request, names));
    expect(view).not.toMatch(/threshold|roll|mastery|"50"|37/);
    expect(toPublic(request, names)).toMatchObject({
      archetypeName: "Mercenaire",
      specializationName: null,
      outcome: "success"
    });
  });

  it("ne révèle pas le résultat tant que la demande n'est pas résolue", () => {
    expect(toPublic({ ...request, status: "resolving" }, names).outcome).toBeNull();
  });
});

describe("activationError", () => {
  it("accepte le destinataire propriétaire, refuse tout autre auteur", () => {
    expect(activationError(request, "player", true)).toBeNull();
    expect(activationError(request, "intrus", true)).not.toBeNull();
    expect(activationError(request, "player", false)).not.toBeNull();
    expect(activationError(undefined, "player", true)).not.toBeNull();
  });
});
