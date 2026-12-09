import { createElement } from "react";
import { NexusHud } from "../ui/NexusHud";
import { ReactHost } from "./react-host";
import type { HudState } from "./services/hud-state";
import { hudPlayersMode, hudPosition, nexusEnabled } from "./settings";
import {
  armHud,
  disarmHud,
  canEditHud,
  isInterrupted,
  launch,
  privateResult,
  readHud,
  rollerActor,
  thresholdsFor,
  updateSetup
} from "./services/nexus.service";

const host = new ReactHost();
let container: HTMLElement | null = null;

export function registerHudClientSetting() {
  game.settings?.register("nexus", "hudCollapsed", {
    scope: "client",
    config: false,
    type: Boolean,
    default: false
  });
}

/** HUD NEXUS toujours affiché, au-dessus de la liste des joueurs (repliable). */
export function mountHud() {
  if (!container) {
    container = document.createElement("div");
    container.id = "nexus-hud";
  }
  placeHud();
  renderHud();
}

/** Réglage client « Position du module NEXUS » : au-dessus des joueurs (gauche) ou en bas à droite. */
export function placeHud() {
  if (!container) return;
  const right = hudPosition() === "right";
  container.classList.toggle("nexus-hud--right", right);
  if (right) {
    document.body.append(container);
    alignRight();
  } else {
    container.style.right = "";
    const players = document.getElementById("players");
    if (players?.parentElement) players.before(container);
    else document.body.append(container);
  }
}

/** À droite : juste à gauche de la barre latérale (repliée ou non). */
export function alignRight() {
  if (!container?.classList.contains("nexus-hud--right")) return;
  const sidebar = document.getElementById("sidebar");
  const left = sidebar?.getBoundingClientRect().left;
  const offset = left && left > 0 ? window.innerWidth - left : 0;
  container.style.right = `${Math.round(offset + 12)}px`;
}

/** Joueur : masqué si NEXUS est désactivé, ou en mode « seulement quand armé » sans jet en cours. */
export function hudVisible(hud: HudState, isGM: boolean): boolean {
  if (!nexusEnabled()) return false;
  if (isGM || hudPlayersMode() === "always") return true;
  return hud.armed || !!hud.rolling || (!!hud.result && hud.result.armId === hud.armId);
}

export function renderHud() {
  if (!container || !game.user) return;
  const hud = readHud();
  const isGM = game.user.isGM;
  const owner = isGM && hud.gmId === game.user.id;
  const visible = hudVisible(hud, isGM);
  container.hidden = !visible;
  if (!visible) return;
  const collapsed = game.settings!.get("nexus", "hudCollapsed") as boolean;
  host.render(
    container,
    createElement(NexusHud, {
      hud,
      isGM,
      authority: canEditHud(),
      isArmingGM: owner,
      gmOnline: !hud.armed || !!game.users?.get(hud.gmId)?.active,
      myActorName: rollerActor(game.user)?.name ?? null,
      userName: (id) => game.users?.get(id)?.name ?? "?",
      thresholds: isGM ? thresholdsFor(hud) : [],
      lastPrivate: isGM ? privateResult(hud) : null,
      interrupted: owner && isInterrupted(hud),
      collapsed,
      onToggle: () => void game.settings!.set("nexus", "hudCollapsed", !collapsed).then(renderHud),
      onSetup: updateSetup,
      onArm: armHud,
      onDisarm: disarmHud,
      onLaunch: launch
    })
  );
}
