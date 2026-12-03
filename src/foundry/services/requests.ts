import type { Attribute, Mastery } from "../../domain/attributes";
import type { NexusOutcome } from "../../domain/nexus-engine";

export type RequestStatus = "pending" | "resolving" | "resolved" | "cancelled";

/** Enregistrement complet, côté MJ (seuil et D100 inclus). Spec §10 « État et persistance ». */
export interface NexusRequest {
  id: string;
  actorUuid: string;
  actorName: string;
  recipientId: string;
  gmId: string;
  action: string;
  attribute: Attribute;
  mastery: Mastery;
  archetypeId: string;
  specializationId: string;
  archetypeApplicable: boolean;
  specializationApplicable: boolean;
  threshold: number;
  status: RequestStatus;
  createdAt: number;
  updatedAt: number;
  roll?: number;
  outcome?: NexusOutcome;
  /** Message de chat posté (livraison idempotente). */
  chatPosted?: boolean;
}

/** Vue publique minimale, écrite par le MJ dans les flags de l'utilisateur destinataire. */
export interface PublicRequest {
  id: string;
  actorName: string;
  action: string;
  attribute: Attribute;
  archetypeName: string | null;
  specializationName: string | null;
  gmId: string;
  status: RequestStatus;
  outcome: NexusOutcome | null;
  createdAt: number;
}

export function toPublic(
  request: NexusRequest,
  names: { archetype: string; specialization: string }
): PublicRequest {
  return {
    id: request.id,
    actorName: request.actorName,
    action: request.action,
    attribute: request.attribute,
    archetypeName: request.archetypeApplicable ? names.archetype : null,
    specializationName: request.specializationApplicable ? names.specialization : null,
    gmId: request.gmId,
    status: request.status,
    // Le D100 et le seuil ne quittent jamais l'enregistrement MJ.
    outcome: request.status === "resolved" ? (request.outcome ?? null) : null,
    createdAt: request.createdAt
  };
}

/** Une activation n'est recevable que si son auteur (attribué par le serveur) est le destinataire. */
export function activationError(
  request: NexusRequest | undefined,
  authorId: string,
  authorOwnsActor: boolean
): string | null {
  if (!request) return "Demande inconnue";
  if (request.recipientId !== authorId) return "Auteur différent du destinataire";
  if (!authorOwnsActor) return "Le destinataire ne possède pas ce personnage";
  return null;
}
