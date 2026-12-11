import type { CharacterData } from "../foundry/models/character.model";
import type { ObjectData } from "../foundry/models/object.model";
import type { Attribute } from "../domain/attributes";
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
    ChatMessage: { nexus: { requestId?: string; outcome?: NexusOutcome; attribute?: Attribute } };
  }

  interface SettingConfig {
    "nexus.hud": HudState;
    "nexus.hudCollapsed": boolean;
    "nexus.inventoryCollapsed": boolean;
    "nexus.deviceAnimation": "always" | "auto" | "never";
    "nexus.language": "auto" | "fr" | "en";
    "nexus.enabled": boolean;
    "nexus.animationDuration": "short" | "normal" | "long";
    "nexus.chatMode": "public" | "private" | "none";
    "nexus.hudPlayers": "always" | "armed";
    "nexus.hudPosition": "left" | "right";
    "nexus.catalogOverrides": Record<string, unknown>;
  }
}
