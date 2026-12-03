import "./styles/theme.css";
import { addCatalogButton, openCatalog } from "./foundry/applications/catalog";
import { CharacterData } from "./foundry/models/character.model";
import { CharacterSheet } from "./foundry/sheets/character-sheet";

Hooks.once("init", () => {
  CONFIG.Actor.dataModels.character = CharacterData;

  foundry.applications.apps.DocumentSheetConfig.registerSheet(Actor, "nexus", CharacterSheet, {
    types: ["character"],
    makeDefault: true,
    label: "NEXUS.Sheet.Title"
  });

  (game as { nexus?: unknown }).nexus = { openCatalog };
});

Hooks.on("renderActorDirectory", (_app: unknown, element: HTMLElement) =>
  addCatalogButton(element)
);
