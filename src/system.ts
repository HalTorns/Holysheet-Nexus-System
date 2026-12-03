import "./styles/theme.css";
import { addCatalogButton, openCatalog } from "./foundry/applications/catalog";
import {
  addGMPanelButton,
  openGMPanel,
  openPlayerDialog,
  openUnseenDialogs,
  refreshNexusWindows
} from "./foundry/applications/nexus";
import { CharacterData } from "./foundry/models/character.model";
import {
  SOCKET,
  isSeen,
  ensureStore,
  onActivation,
  resumeActivations,
  type SocketMessage
} from "./foundry/services/nexus.service";
import { CharacterSheet } from "./foundry/sheets/character-sheet";

Hooks.once("init", () => {
  CONFIG.Actor.dataModels.character = CharacterData;

  foundry.applications.apps.DocumentSheetConfig.registerSheet(Actor, "nexus", CharacterSheet, {
    types: ["character"],
    makeDefault: true,
    label: "NEXUS.Sheet.Title"
  });

  (game as { nexus?: unknown }).nexus = { openCatalog, openGMPanel };
});

Hooks.once("ready", async () => {
  // Le socket ne transporte que des identifiants ; les données viennent des flags.
  game.socket?.on(SOCKET, (message: SocketMessage) => {
    if (
      message?.type === "open" &&
      message.userId === game.user?.id &&
      !isSeen(message.requestId)
    ) {
      openPlayerDialog(message.requestId);
    }
  });
  openUnseenDialogs();
  await ensureStore().catch(console.error);
  await resumeActivations().catch(console.error);
});

// Activation : le joueur écrit ses propres flags ; l'auteur `userId` est attribué par le serveur.
Hooks.on(
  "updateUser",
  (user: User.Implementation, changes: object, _options: unknown, userId: string) => {
    const activations = (changes as { flags?: { nexus?: { activations?: object } } }).flags?.nexus
      ?.activations;
    if (game.user?.isGM && activations && user.id === userId) {
      for (const requestId of Object.keys(activations)) void onActivation(requestId, userId);
    }
    refreshNexusWindows();
  }
);

for (const hook of [
  "updateJournalEntry",
  "createActor",
  "updateActor",
  "deleteActor",
  "userConnected"
] as const) {
  Hooks.on(hook, () => refreshNexusWindows());
}

Hooks.on("renderActorDirectory", (_app: unknown, element: HTMLElement) => {
  addCatalogButton(element);
  addGMPanelButton(element);
});
