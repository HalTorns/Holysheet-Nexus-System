import { createElement } from "react";
import { localize } from "../../i18n";
import { NexusGMPanel } from "../../ui/NexusGMPanel";
import { NexusPlayerDialog } from "../../ui/NexusPlayerDialog";
import {
  activate,
  canCancel,
  cancelRequest,
  createRequest,
  eligibleRecipients,
  isSeen,
  markSeen,
  publicRequests,
  readRequests
} from "../services/nexus.service";
import { ReactApplication } from "./react-application";

const isAuthority = () => !!game.user?.isGM && game.users?.activeGM?.id === game.user.id;

export class NexusGMPanelApp extends ReactApplication {
  static DEFAULT_OPTIONS = {
    id: "nexus-gm-panel",
    classes: ["nexus", "nexus-gm-window"],
    position: { width: 640, height: 720 },
    window: { title: "NEXUS.GM.Title", resizable: true }
  };

  protected content() {
    return createElement(NexusGMPanel, {
      actors: (game.actors?.filter((a) => a.type === "character") ?? []) as Actor.Stored[],
      recipientsFor: (actor) =>
        eligibleRecipients(actor).map((u) => ({ id: u.id!, name: u.name, active: u.active })),
      userName: (id) => game.users?.get(id)?.name ?? "?",
      requests: Object.values(readRequests()),
      authority: isAuthority(),
      onCreate: createRequest,
      onCancel: cancelRequest,
      canCancel
    });
  }
}

export class NexusPlayerDialogApp extends ReactApplication {
  static DEFAULT_OPTIONS = {
    classes: ["nexus", "nexus-player-window"],
    position: { width: 380, height: 600 },
    window: { title: "NEXUS.Player.Title" }
  };

  constructor(readonly requestId: string) {
    super({ id: `nexus-request-${requestId}` });
  }

  #view = () => (game.user ? publicRequests(game.user)[this.requestId] : undefined);

  protected content() {
    const view = this.#view();
    return createElement(NexusPlayerDialog, {
      view,
      gmActive: !!view && !!game.users?.get(view.gmId)?.active,
      onActivate: () => activate(this.requestId)
    });
  }

  override _onClose(...args: Parameters<ReactApplication["_onClose"]>) {
    dialogs.delete(this.requestId);
    // Une demande terminée fermée n'est plus rouverte ; une demande en attente revient au rechargement.
    const status = this.#view()?.status;
    if (status === "resolved" || status === "cancelled") void markSeen(this.requestId);
    return super._onClose(...args);
  }
}

let gmPanel: NexusGMPanelApp | null = null;
const dialogs = new Map<string, NexusPlayerDialogApp>();

export function openGMPanel() {
  if (!game.user?.isGM) return;
  gmPanel ??= new NexusGMPanelApp();
  if (gmPanel.rendered) gmPanel.bringToFront();
  else void gmPanel.render({ force: true });
}

export function openPlayerDialog(requestId: string) {
  let dialog = dialogs.get(requestId);
  if (!dialog) dialogs.set(requestId, (dialog = new NexusPlayerDialogApp(requestId)));
  if (dialog.rendered) dialog.bringToFront();
  else void dialog.render({ force: true });
}

/** Rafraîchit les fenêtres ouvertes après un changement de documents. */
export function refreshNexusWindows() {
  if (gmPanel?.rendered) void gmPanel.render();
  for (const dialog of dialogs.values()) if (dialog.rendered) void dialog.render();
}

/** Au chargement côté joueur : rouvrir les demandes non vues (en attente ou résultat non consulté). */
export function openUnseenDialogs() {
  if (!game.user || game.user.isGM) return;
  for (const view of Object.values(publicRequests(game.user))) {
    if (!isSeen(view.id)) openPlayerDialog(view.id);
  }
}

/** Bouton « Panneau NEXUS » (MJ) en pied de l'onglet Acteurs. */
export function addGMPanelButton(element: HTMLElement) {
  if (!game.user?.isGM || element.querySelector(".nexus-gm-button")) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "nexus-gm-button";
  button.innerHTML = `<i class="fa-solid fa-dice-d20" inert></i> ${localize("NEXUS.GM.Open")}`;
  button.addEventListener("click", openGMPanel);
  (element.querySelector(".directory-footer") ?? element).append(button);
}
