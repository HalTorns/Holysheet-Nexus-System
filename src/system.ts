import "./styles/theme.css";
import { addCatalogButton, openCatalog } from "./foundry/applications/catalog";
import { mountHud, registerHudClientSetting, renderHud } from "./foundry/hud";
import { CharacterData } from "./foundry/models/character.model";
import { ObjectData } from "./foundry/models/object.model";
import {
  ensureStore,
  onLaunch,
  registerHudSetting,
  resumeLaunches,
  setHudRefresh
} from "./foundry/services/nexus.service";
import { CharacterSheet } from "./foundry/sheets/character-sheet";
import { ObjectSheet } from "./foundry/sheets/object-sheet";

Hooks.once("init", () => {
  CONFIG.Actor.dataModels.character = CharacterData;

  foundry.applications.apps.DocumentSheetConfig.registerSheet(Actor, "nexus", CharacterSheet, {
    types: ["character"],
    makeDefault: true,
    label: "NEXUS.Sheet.Title"
  });

  game.settings?.register("nexus", "inventoryCollapsed", {
    scope: "client",
    config: false,
    type: Boolean,
    default: false
  });

  CONFIG.Item.dataModels.object = ObjectData;
  foundry.applications.apps.DocumentSheetConfig.registerSheet(Item, "nexus", ObjectSheet, {
    types: ["object"],
    makeDefault: true,
    label: "NEXUS.Object.Title"
  });

  // État public du HUD : réglage monde (écrit par le MJ) ; chaque changement rafraîchit tous les HUD.
  registerHudSetting(() => renderHud());
  setHudRefresh(renderHud);
  registerHudClientSetting();

  (game as { nexus?: unknown }).nexus = { openCatalog };
});

Hooks.once("ready", async () => {
  mountHud();
  await ensureStore().catch(console.error);
  await resumeLaunches().catch(console.error);
  renderHud();
});

// Lancement : le joueur écrit son propre User ; l'auteur `userId` est attribué par le serveur.
Hooks.on(
  "updateUser",
  (user: User.Implementation, changes: object, _options: unknown, userId: string) => {
    const launched = (changes as { flags?: { nexus?: { launch?: { armId?: string } } } }).flags
      ?.nexus?.launch?.armId;
    if (game.user?.isGM && launched && user.id === userId) void onLaunch(launched, userId);
    renderHud(); // personnage assigné, connexion…
  }
);

for (const hook of [
  "updateJournalEntry",
  "updateActor",
  "userConnected",
  "controlToken"
] as const) {
  Hooks.on(hook, () => renderHud());
}

Hooks.on("renderActorDirectory", (_app: unknown, element: HTMLElement) =>
  addCatalogButton(element)
);
