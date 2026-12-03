import type { Attribute, Mastery } from "../../domain/attributes";
import type { NexusOutcome } from "../../domain/nexus-engine";

export type RequestStatus = "resolving" | "resolved";

/** Enregistrement privé d'un jet, côté MJ (seuil et D100 inclus). `id` = armement ; `recipientId` = lanceur. */
export interface NexusRequest {
  id: string;
  actorUuid: string;
  actorName: string;
  recipientId: string;
  gmId: string;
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
