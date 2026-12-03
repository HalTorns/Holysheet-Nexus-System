import type { CharacterData } from "../foundry/models/character.model";
import type { NexusOutcome } from "../domain/nexus-engine";
import type { NexusRequest, PublicRequest } from "../foundry/services/requests";

declare module "fvtt-types/configuration" {
  interface DataModelConfig {
    Actor: { character: typeof CharacterData };
  }

  interface FlagConfig {
    JournalEntry: { nexus: { store?: boolean; requests?: Record<string, NexusRequest> } };
    User: {
      nexus: {
        requests?: Record<string, PublicRequest>;
        activations?: Record<string, number>;
        seen?: Record<string, boolean>;
      };
    };
    ChatMessage: { nexus: { requestId?: string; outcome?: NexusOutcome } };
  }
}
