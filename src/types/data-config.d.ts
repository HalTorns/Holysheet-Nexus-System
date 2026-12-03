import type { CharacterData } from "../foundry/models/character.model";

declare module "fvtt-types/configuration" {
  interface DataModelConfig {
    Actor: { character: typeof CharacterData };
  }
}
