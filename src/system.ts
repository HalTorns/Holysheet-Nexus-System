import "./styles/theme.css";
import { addCatalogButton, openCatalog } from "./foundry/applications/catalog";
import { addImportButton } from "./foundry/applications/character-import";
import { alignRight, mountHud, placeHud, registerHudClientSetting, renderHud } from "./foundry/hud";
import { registerCatalogSetting, registerSettings } from "./foundry/settings";
import { initLanguage, setCatalogOverrides } from "./i18n";
import { CharacterData } from "./foundry/models/character.model";
import { ObjectData } from "./foundry/models/object.model";
import {
  ensureStore,
  localizeChat,
  onLaunch,
  registerHudSetting,
  resumeLaunches,
  setHudRefresh
} from "./foundry/services/nexus.service";
import { CharacterSheet } from "./foundry/sheets/character-sheet";
import { ObjectSheet } from "./foundry/sheets/object-sheet";

Hooks.once("i18nInit", initLanguage);

Hooks.once("init", () => {
  registerSettings(
    () => renderHud(),
    () => placeHud()
  );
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
  registerCatalogSetting((value) => {
    setCatalogOverrides(value);
    rerenderNexusWindows();
  });

  (game as { nexus?: unknown }).nexus = { openCatalog };
});

/** Catalogue, fiches et module NEXUS réaffichés après une modification des textes du catalogue. */
function rerenderNexusWindows() {
  for (const app of foundry.applications.instances.values()) {
    const classes = (app.options as { classes?: string[] }).classes ?? [];
    if (app.rendered && classes.includes("nexus")) void app.render();
  }
  renderHud();
}

Hooks.once("setup", () => {
  setCatalogOverrides(game.settings?.get("nexus", "catalogOverrides"));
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

Hooks.on("renderActorDirectory", (_app: unknown, element: HTMLElement) => {
  addCatalogButton(element);
  addImportButton(element);
});

Hooks.on("renderChatMessageHTML", (message: ChatMessage.Implementation, html: HTMLElement) =>
  localizeChat(message, html)
);

// Module NEXUS à droite : suivre la barre latérale (repli, redimensionnement).
Hooks.on("collapseSidebar", () => window.setTimeout(alignRight, 300));
window.addEventListener("resize", () => alignRight());
