import "./styles/theme.css";
import { CharacterData } from "./foundry/models/character.model";
import { CharacterSheet } from "./foundry/sheets/character-sheet";

Hooks.once("init", () => {
  CONFIG.Actor.dataModels.character = CharacterData;

  foundry.applications.apps.DocumentSheetConfig.registerSheet(Actor, "nexus", CharacterSheet, {
    types: ["character"],
    makeDefault: true,
    label: "NEXUS.Sheet.Title"
  });
});
