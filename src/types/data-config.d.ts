import type { CharacterData } from "../foundry/models/character.model";
import type { ObjectData } from "../foundry/models/object.model";
import type { NexusOutcome } from "../domain/nexus-engine";
import type { HudState } from "../foundry/services/hud-state";
import type { NexusRequest } from "../foundry/services/requests";

declare module "fvtt-types/configuration" {
  interface DataModelConfig {
    Actor: { character: typeof CharacterData };
    Item: { object: typeof ObjectData };
  }

  interface FlagConfig {
    JournalEntry: { nexus: { store?: boolean; requests?: Record<string, NexusRequest> } };
    User: { nexus: { launch?: { armId: string; at: number } } };
    ChatMessage: { nexus: { requestId?: string; outcome?: NexusOutcome } };
  }

  interface SettingConfig {
    "nexus.hud": HudState;
    "nexus.hudCollapsed": boolean;
    "nexus.inventoryCollapsed": boolean;
    "nexus.deviceAnimation": "always" | "auto" | "never";
  }
}
