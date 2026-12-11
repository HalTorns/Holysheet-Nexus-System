import type { Mastery } from "../../domain/attributes";
import { ATTRIBUTES, type Attribute } from "../../domain/attributes";
import {
  OUTCOME_INFO,
  OUTCOMES,
  calculateThreshold,
  type NexusOutcome,
  resolveOutcome
} from "../../domain/nexus-engine";
import {
  INITIAL_HUD,
  arm,
  disarm,
  editSetup,
  finishRoll,
  launchError,
  startRoll,
  type HudState,
  type SetupPatch
} from "./hud-state";
import type { NexusRequest } from "./requests";
import { attributeName, localize, outcomeEffect, outcomeLabel } from "../../i18n";
import { chatMode, nexusEnabled, revealMs } from "../settings";

const STORE_NAME = "NEXUS — jets (MJ)";

// ---------- État public du HUD (réglage monde : seul le MJ l'écrit, tout le monde le lit) ----------
export function registerHudSetting(onChange: () => void) {
  game.settings?.register("nexus", "hud", {
    scope: "world",
    config: false,
    type: Object,
    default: INITIAL_HUD,
    onChange
  });
}

export const readHud = (): HudState => ({
  ...INITIAL_HUD,
  ...(game.settings?.get("nexus", "hud") as Partial<HudState> | undefined)
});

let hudQueue: Promise<unknown> = Promise.resolve();

/**
 * Écritures du HUD sérialisées sur ce client : chacune relit l'état après la précédente
 * (sinon deux réglages rapprochés, attribut puis case, s'écrasent).
 */
const mutateHud = (change: (state: HudState) => HudState) => {
  const next = hudQueue.then(() => game.settings!.set("nexus", "hud", change(readHud())));
  hudQueue = next.catch(() => undefined);
  return next;
};

// ---------- Stockage MJ ----------
// Limite acceptée par HalTorns (2026-12-03) : JournalEntry sans droits joueurs, mais lisible en console
// par un joueur (aucun stockage natif n'est privé sur 14.371). Seuil et D100 ne vont jamais ailleurs.
export const getStore = () => game.journal?.find((j) => j.getFlag("nexus", "store") === true);

export async function ensureStore() {
  if (!isActiveGM() || getStore()) return; // un seul MJ crée le stockage
  await JournalEntry.create({
    name: STORE_NAME,
    ownership: { default: CONST.DOCUMENT_OWNERSHIP_LEVELS.NONE },
    flags: { nexus: { store: true, requests: {} } }
  });
}

export const readRequests = (): Record<string, NexusRequest> =>
  (getStore()?.getFlag("nexus", "requests") as Record<string, NexusRequest> | undefined) ?? {};

async function writeRequest(request: NexusRequest) {
  const store = getStore();
  if (!store) throw new Error(localize("NEXUS.Errors.NoStore"));
  await store.update({ flags: { nexus: { requests: { [request.id]: request } } } });
}

// ---------- MJ : réglage et armement ----------
export const isActiveGM = () => !!game.user?.isGM && game.users?.activeGM?.id === game.user.id;

/**
 * Un seul écrivain du HUD : le MJ qui a armé tant qu'il est connecté, sinon le MJ actif.
 * (Deux MJ qui écrivent l'objet entier s'écraseraient, et pourraient réarmer un jet en cours.)
 */
export function canEditHud() {
  if (!game.user?.isGM) return false;
  const { gmId } = readHud();
  return gmId && game.users?.get(gmId)?.active ? gmId === game.user.id : isActiveGM();
}

function requireActiveGM() {
  if (!canEditHud()) throw new Error(localize("NEXUS.Errors.OtherGM"));
}

export async function updateSetup(patch: SetupPatch) {
  requireActiveGM();
  await mutateHud((state) => editSetup(state, patch));
}

export async function armHud() {
  requireActiveGM();
  if (!getStore()) throw new Error(localize("NEXUS.Errors.NoStore"));
  const armId = foundry.utils.randomID();
  const gmId = game.user!.id!;
  await mutateHud((state) => arm(state, armId, gmId));
}

export async function disarmHud() {
  requireActiveGM();
  await mutateHud(disarm);
}

// ---------- Lancement : le premier qui clique ----------
/** Personnage utilisé quand cet utilisateur lance : joueur → personnage assigné ; MJ → jeton contrôlé. */
export function rollerActor(user: User.Implementation | null | undefined): Actor.Stored | null {
  if (!user) return null;
  const actor = user.isGM
    ? (canvas?.tokens?.controlled[0]?.actor ?? user.character)
    : user.character;
  return actor?.type === "character" ? (actor as Actor.Stored) : null;
}

/** Joueur : demande de lancement écrite sur son propre User (le serveur en garantit l'auteur). */
export async function launch() {
  const hud = readHud();
  const user = game.user;
  if (!user || launchError(hud, hud.armId)) return;
  if (!rollerActor(user)) throw new Error(localize("NEXUS.Errors.NoCharacter"));
  if (user.isGM) {
    if (hud.gmId !== user.id) throw new Error(localize("NEXUS.Errors.OnlyArmingGM"));
    return onLaunch(hud.armId, user.id!); // le MJ lance localement
  }
  if (!game.users?.get(hud.gmId)?.active) throw new Error(localize("NEXUS.Errors.GMOffline"));
  await user.update({ flags: { nexus: { launch: { armId: hud.armId, at: Date.now() } } } });
}

const inFlight = new Set<string>(); // sérialisation par armement sur le MJ autoritaire

let refreshHud = () => {};
/** Le HUD s'abonne ici (évite une dépendance circulaire service ↔ HUD). */
export const setHudRefresh = (fn: () => void) => void (refreshHud = fn);

/**
 * Traite un lancement. `authorId` vient du serveur (hook updateUser) ou du MJ lui-même, jamais d'un payload.
 * Le premier lancement accepté désarme : les suivants sont refusés.
 */
async function handleLaunch(armId: string, authorId: string) {
  const hud = readHud();
  if (!game.user?.isGM || hud.gmId !== game.user.id || inFlight.has(armId)) return;
  inFlight.add(armId);
  try {
    const author = game.users?.get(authorId);
    const actor = rollerActor(author);
    if (!author || !actor || !actor.testUserPermission(author, "OWNER")) {
      console.warn(`NEXUS | lancement refusé (${authorId}) : aucun personnage possédé`);
      refused.add(`${armId}:${authorId}`);
      return void queueMicrotask(() => void nextLaunch()); // le suivant en attente peut lancer
    }
    let setup!: HudState;
    try {
      // Vérification et désarmement atomiques sur l'état frais (le premier gagne).
      await mutateHud((state) => {
        setup = state;
        return startRoll(state, armId, { userId: authorId, actorName: actor.name });
      });
    } catch (error) {
      return console.info(`NEXUS | lancement refusé (${authorId}) : ${String(error)}`);
    }
    const mastery = actor.system.attributes[setup.attribute] as Mastery;
    const { profile } = actor.system;
    const now = Date.now();
    // Instantané privé : le jet utilise ces valeurs, même si la fiche ou le réglage changent ensuite.
    const request: NexusRequest = {
      id: armId,
      actorUuid: actor.uuid,
      actorName: actor.name,
      recipientId: authorId,
      gmId: game.user.id!,
      attribute: setup.attribute,
      mastery,
      archetypeId: profile.archetype.id,
      specializationId: profile.specialization.id,
      archetypeApplicable: setup.archetype,
      specializationApplicable: setup.specialization,
      threshold: calculateThreshold({
        mastery,
        archetypeApplicable: setup.archetype,
        specializationApplicable: setup.specialization
      }),
      status: "resolving",
      createdAt: now,
      updatedAt: now
    };
    await writeRequest(request);
    const roll = await new foundry.dice.Roll("1d100").evaluate({ allowInteractive: false });
    const total = roll.total;
    if (!Number.isInteger(total) || total! < 1 || total! > 100) {
      throw new Error(`D100 invalide : ${total}`);
    }
    const resolved: NexusRequest = {
      ...request,
      status: "resolved",
      roll: total!,
      outcome: resolveOutcome(total!, request.threshold),
      updatedAt: Date.now()
    };
    await writeRequest(resolved); // persister avant de publier
    await deliver(resolved, revealMs());
  } finally {
    inFlight.delete(armId);
    refreshHud(); // ex. afficher « Jet interrompu » sans attendre un autre rendu
  }
}

const refused = new Set<string>(); // `${armId}:${userId}` refusés (pas de personnage possédé)

/** Traite le plus ancien lancement en attente pour l'armement courant (reprise, ou après un refus). */
async function nextLaunch() {
  const hud = readHud();
  if (!hud.armed || hud.gmId !== game.user?.id) return;
  const pending = (game.users?.contents ?? [])
    .map((u) => ({ id: u.id!, launch: u.getFlag("nexus", "launch") }))
    .filter((l) => l.launch?.armId === hud.armId && !refused.has(`${hud.armId}:${l.id}`))
    .sort((a, b) => a.launch!.at - b.launch!.at);
  if (pending[0]) await onLaunch(hud.armId, pending[0].id);
}

/** Publie le résultat public, puis poste le chat (après la révélation) s'il ne l'a pas encore été. */
async function deliver(request: NexusRequest, delay = 0) {
  await mutateHud((state) =>
    finishRoll(state, {
      armId: request.id,
      userId: request.recipientId,
      actorName: request.actorName,
      outcome: request.outcome!
    })
  );
  if (request.chatPosted) return;
  if (delay) await new Promise((resolve) => window.setTimeout(resolve, delay));
  await postChat(request);
  await writeRequest({ ...request, chatPosted: true }); // marqueur persisté : pas de doublon au rechargement
}

const report = (error: unknown) => {
  console.error("NEXUS |", error);
  ui.notifications?.error(`NEXUS : ${error instanceof Error ? error.message : String(error)}`);
};

/** Lancement reçu : erreurs signalées au MJ, jamais avalées. */
export const onLaunch = (armId: string, authorId: string) =>
  // NEXUS désactivé (réglage monde) : aucun jet, même en reprise.
  nexusEnabled() ? handleLaunch(armId, authorId).catch(report) : Promise.resolve();

/**
 * Au démarrage du MJ qui a armé :
 * - un jet déjà tiré mais non publié (coupure) est publié sans relancer le dé ; chat posté s'il manque ;
 * - sinon, si le jet est encore armé, le plus ancien lancement en attente est traité.
 * Un jet resté « en cours » sans D100 est signalé dans le HUD : le MJ réarme (spec §10).
 * Hypothèse (groupe de confiance) : le flag `launch` d'un User a été écrit par ce User.
 */
export async function resumeLaunches() {
  if (!game.user?.isGM) return;
  for (const id of Object.keys(readRequests())) {
    const request = readRequests()[id]; // relu à chaque tour
    if (!request || request.gmId !== game.user.id || request.status !== "resolved") continue;
    const published = readHud().result?.armId === id || readHud().armId !== id;
    if (published && request.chatPosted) continue;
    if (inFlight.has(id)) continue;
    inFlight.add(id);
    try {
      if (published) {
        await postChat(request);
        await writeRequest({ ...request, chatPosted: true });
      } else await deliver(request);
    } catch (error) {
      report(error);
    } finally {
      inFlight.delete(id);
    }
  }
  await nextLaunch();
}

/** Seuil privé du personnage de chaque joueur pour le réglage courant (affiché au MJ seulement). */
export function thresholdsFor(hud: HudState) {
  return (game.users?.contents ?? [])
    .filter((u) => !u.isGM && u.character?.type === "character")
    .map((u) => {
      const actor = u.character as Actor.Stored;
      return {
        userId: u.id!,
        actorName: actor.name,
        threshold: calculateThreshold({
          mastery: actor.system.attributes[hud.attribute] as Mastery,
          archetypeApplicable: hud.archetype,
          specializationApplicable: hud.specialization
        })
      };
    });
}

/** MJ seulement : D100 et seuil du jet affiché, une fois tiré. */
export function privateResult(hud: HudState) {
  const record = hud.result ? readRequests()[hud.result.armId] : undefined;
  return record?.roll !== undefined ? { roll: record.roll, threshold: record.threshold } : null;
}

/** Jet lancé mais jamais tiré (coupure du MJ) : le MJ qui a armé doit réarmer (spec §10). */
export const isInterrupted = (hud: HudState) =>
  !!hud.rolling &&
  hud.gmId === game.user?.id &&
  !inFlight.has(hud.rolling.armId) &&
  readRequests()[hud.rolling.armId]?.status !== "resolved";

const escape = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!
  );

/** Contenu du message NEXUS, dans la langue de chaque lecteur (réécrit au rendu). */
export function chatHtml(attribute: Attribute, outcome: NexusOutcome): string {
  const info = OUTCOME_INFO[outcome];
  const cells = [0, 1, 2, 3, 4]
    .map(
      (i) =>
        `<span class="nexus-chat__cell"${i < info.cells ? ` style="background:${info.color}"` : ""}></span>`
    )
    .join("");
  return `<header class="nexus-mono">NEXUS · ${escape(attributeName(attribute))}</header>
  <div class="nexus-chat__cells">${cells}</div>
  <p><strong style="color:${info.color}">${escape(outcomeLabel(outcome))}</strong> — ${escape(outcomeEffect(outcome))}</p>`;
}

/** Hook renderChatMessageHTML : traduit le message NEXUS pour ce client. */
export function localizeChat(message: ChatMessage.Implementation, html: HTMLElement) {
  const attribute = message.getFlag("nexus", "attribute") as Attribute | undefined;
  const outcome = message.getFlag("nexus", "outcome") as NexusOutcome | undefined;
  const box = html.querySelector(".nexus-chat");
  // Drapeaux contrôlés (un joueur peut créer un message) : seulement un auteur MJ et des valeurs connues.
  if (
    box &&
    message.author?.isGM &&
    (ATTRIBUTES as readonly unknown[]).includes(attribute) &&
    (OUTCOMES as readonly unknown[]).includes(outcome)
  )
    box.innerHTML = chatHtml(attribute!, outcome!);
}

async function postChat(request: NexusRequest) {
  const mode = chatMode();
  if (mode === "none") return;
  // Coupure entre le message et son marqueur : ne pas reposter un message déjà présent.
  if (game.messages?.some((m) => m.getFlag("nexus", "requestId") === request.id)) return;
  const actor = (await fromUuid(request.actorUuid)) as Actor.Stored | null;
  const whisper =
    mode === "private"
      ? [
          ...new Set([
            ...(game.users?.filter((u) => u.isGM).map((u) => u.id!) ?? []),
            request.recipientId
          ])
        ]
      : [];
  // Message NEXUS dédié (pas Roll.toMessage) : ni D100 ni seuil.
  await ChatMessage.create({
    speaker: actor ? ChatMessage.getSpeaker({ actor }) : { alias: request.actorName },
    content: `<div class="nexus nexus-chat">${chatHtml(request.attribute, request.outcome!)}</div>`,
    whisper,
    flags: {
      nexus: { requestId: request.id, outcome: request.outcome, attribute: request.attribute }
    }
  });
}
