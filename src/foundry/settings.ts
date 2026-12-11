import { chaseMsFor, revealMsFor } from "../domain/nexus-engine";

/** Clé de traduction : résolue au hook i18nInit (voir initLanguage). */
const S = (key: string) => `NEXUS.Settings.${key}`;

/**
 * Réglages visibles (HalTorns 2026-12-09). La langue est enregistrée en premier : les libellés
 * des réglages suivants sont déjà traduits dans la langue choisie.
 */
export function registerSettings(onHudChange: () => void, onPositionChange: () => void) {
  game.settings?.register("nexus", "language", {
    name: "Langue / Language (Nexus)",
    hint: S("Language.Hint"),
    scope: "client",
    config: true,
    type: String,
    choices: { auto: S("Language.Auto"), fr: S("Language.Fr"), en: S("Language.En") },
    default: "auto",
    requiresReload: true
  });
  game.settings?.register("nexus", "enabled", {
    name: S("Enabled.Name"),
    hint: S("Enabled.Hint"),
    scope: "world",
    config: true,
    type: Boolean,
    default: true,
    onChange: onHudChange
  });
  game.settings?.register("nexus", "hudPlayers", {
    name: S("HudPlayers.Name"),
    hint: S("HudPlayers.Hint"),
    scope: "world",
    config: true,
    type: String,
    choices: { always: S("HudPlayers.Always"), armed: S("HudPlayers.Armed") },
    default: "always",
    onChange: onHudChange
  });
  game.settings?.register("nexus", "animationDuration", {
    name: S("Duration.Name"),
    hint: S("Duration.Hint"),
    scope: "world",
    config: true,
    type: String,
    choices: { short: S("Duration.Short"), normal: S("Duration.Normal"), long: S("Duration.Long") },
    default: "normal"
  });
  game.settings?.register("nexus", "chatMode", {
    name: S("Chat.Name"),
    hint: S("Chat.Hint"),
    scope: "world",
    config: true,
    type: String,
    choices: { public: S("Chat.Public"), private: S("Chat.Private"), none: S("Chat.None") },
    default: "public"
  });
  game.settings?.register("nexus", "hudPosition", {
    name: S("HudPosition.Name"),
    hint: S("HudPosition.Hint"),
    scope: "client",
    config: true,
    type: String,
    choices: { left: S("HudPosition.Left"), right: S("HudPosition.Right") },
    default: "left",
    onChange: onPositionChange
  });
  game.settings?.register("nexus", "deviceAnimation", {
    name: S("Animation.Name"),
    hint: S("Animation.Hint"),
    scope: "client",
    config: true,
    type: String,
    choices: {
      always: S("Animation.Always"),
      auto: S("Animation.Auto"),
      never: S("Animation.Never")
    },
    default: "always"
  });
}

function read<T>(key: string, fallback: T): T {
  try {
    return (game.settings?.get("nexus", key as never) as T | undefined) ?? fallback;
  } catch {
    return fallback;
  }
}

export const nexusEnabled = () => read("enabled", true);
export const hudPlayersMode = () => read<"always" | "armed">("hudPlayers", "always");
export const hudPosition = () => read<"left" | "right">("hudPosition", "left");
export const chatMode = () => read<"public" | "private" | "none">("chatMode", "public");
export const chaseMs = () => chaseMsFor(read("animationDuration", "normal"));
export const revealMs = () => revealMsFor(chaseMs());

/** Textes du catalogue modifiés par le MJ (réglage de monde caché, édité depuis le catalogue). */
export function registerCatalogSetting(onChange: (value: unknown) => void) {
  game.settings?.register("nexus", "catalogOverrides", {
    scope: "world",
    config: false,
    type: Object,
    default: {},
    onChange
  });
}
