import { createElement } from "react";
import { NexusHud } from "../ui/NexusHud";
import { ReactHost } from "./react-host";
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
  game.settings?.register("nexus", "deviceAnimation", {
    name: "NEXUS.Settings.Animation.Name",
    hint: "NEXUS.Settings.Animation.Hint",
    scope: "client",
    config: true,
    type: String,
    choices: {
      always: "NEXUS.Settings.Animation.Always",
      auto: "NEXUS.Settings.Animation.Auto",
      never: "NEXUS.Settings.Animation.Never"
    },
    default: "always"
  });
}

/** HUD NEXUS toujours affiché, au-dessus de la liste des joueurs (repliable). */
export function mountHud() {
  if (!container) {
    container = document.createElement("div");
    container.id = "nexus-hud";
    const players = document.getElementById("players");
    if (players?.parentElement) players.before(container);
    else document.body.append(container);
  }
  renderHud();
}

export function renderHud() {
  if (!container || !game.user) return;
  const hud = readHud();
  const isGM = game.user.isGM;
  const owner = isGM && hud.gmId === game.user.id;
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
