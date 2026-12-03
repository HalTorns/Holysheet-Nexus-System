import { ARCHETYPES } from "../../domain/archetypes";
import { ATTRIBUTE_INFO, type Attribute, type Mastery } from "../../domain/attributes";
import {
  OUTCOME_INFO,
  REVEAL_MS,
  calculateThreshold,
  resolveOutcome
} from "../../domain/nexus-engine";
import { activationError, toPublic, type NexusRequest, type PublicRequest } from "./requests";

export const SOCKET = "system.nexus";
const STORE_NAME = "NEXUS — demandes (MJ)";

/** Notification minimale : uniquement des identifiants, jamais de seuil ni de D100. */
export interface SocketMessage {
  type: "open";
  userId: string;
  requestId: string;
}

// ---------- Stockage MJ ----------
// shortcut: JournalEntry sans droits joueurs. Mesuré sur 14.371 : un joueur reçoit quand même
// ses flags (console) — aucun stockage natif n'est privé (JournalEntry, Setting, compendium).
// Upgrade : chiffrer les champs privés avec une clé gardée par le MJ si l'anti-triche devient un besoin.
export const getStore = () => game.journal?.find((j) => j.getFlag("nexus", "store") === true);

export async function ensureStore() {
  if (!game.user?.isGM || getStore()) return;
  if (game.users?.activeGM?.id !== game.user.id) return; // un seul MJ crée le stockage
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
  if (!store) throw new Error("Stockage NEXUS introuvable");
  await store.update({ flags: { nexus: { requests: { [request.id]: request } } } });
}

// ---------- Vue publique (flags du destinataire) ----------
const names = (r: NexusRequest) => {
  const archetype = ARCHETYPES.find((a) => a.id === r.archetypeId);
  const specialization = archetype?.specializations.find((s) => s.id === r.specializationId);
  return { archetype: archetype?.name ?? "", specialization: specialization?.name ?? "" };
};

export const publicRequests = (user: User.Implementation): Record<string, PublicRequest> =>
  (user.getFlag("nexus", "requests") as Record<string, PublicRequest> | undefined) ?? {};

async function publish(request: NexusRequest) {
  const user = game.users?.get(request.recipientId);
  await user?.update({
    flags: { nexus: { requests: { [request.id]: toPublic(request, names(request)) } } }
  });
  game.socket?.emit(SOCKET, {
    type: "open",
    userId: request.recipientId,
    requestId: request.id
  } satisfies SocketMessage);
}

// ---------- MJ : création, annulation, résolution ----------
export interface RequestInput {
  actor: Actor.Stored;
  recipientId: string;
  action: string;
  attribute: Attribute;
  archetypeApplicable: boolean;
  specializationApplicable: boolean;
}

/** Utilisateurs pouvant recevoir une demande pour cet Actor : joueurs propriétaires. */
export const eligibleRecipients = (actor: Actor.Implementation) =>
  game.users?.filter((u) => !u.isGM && actor.testUserPermission(u, "OWNER")) ?? [];

export async function createRequest(input: RequestInput) {
  const gm = game.user;
  if (!gm?.isGM) throw new Error("Réservé au MJ");
  if (game.users?.activeGM?.id !== gm.id) throw new Error("Seul le MJ actif peut lancer un jet");
  if (!getStore()) throw new Error("Stockage NEXUS introuvable");
  const recipient = game.users?.get(input.recipientId);
  if (!recipient || !eligibleRecipients(input.actor).includes(recipient)) {
    throw new Error("Destinataire non autorisé pour ce personnage");
  }
  const action = input.action.trim();
  if (!action) throw new Error("Décrivez l'action");
  const { system } = input.actor;
  const profile = system.profile;
  const mastery = system.attributes[input.attribute] as Mastery;
  // Instantané : le jet utilisera ces valeurs même si la fiche change ensuite.
  const now = Date.now();
  const request: NexusRequest = {
    id: foundry.utils.randomID(),
    actorUuid: input.actor.uuid,
    actorName: input.actor.name,
    recipientId: input.recipientId,
    gmId: gm.id,
    action,
    attribute: input.attribute,
    mastery,
    archetypeId: profile.archetype.id,
    specializationId: profile.specialization.id,
    archetypeApplicable: input.archetypeApplicable,
    specializationApplicable: input.specializationApplicable,
    threshold: calculateThreshold({
      mastery,
      archetypeApplicable: input.archetypeApplicable,
      specializationApplicable: input.specializationApplicable
    }),
    status: "pending",
    createdAt: now,
    updatedAt: now
  };
  await writeRequest(request);
  await publish(request);
  return request;
}

/** Annulable par le MJ créateur, ou par un autre MJ si le créateur est hors ligne (rien ne peut alors résoudre). */
export const canCancel = (request: NexusRequest) =>
  (request.status === "pending" || request.status === "resolving") &&
  (request.gmId === game.user?.id || !game.users?.get(request.gmId)?.active);

export async function cancelRequest(id: string) {
  if (!game.user?.isGM) return;
  if (inFlight.has(id)) {
    ui.notifications?.warn("NEXUS : jet en cours de résolution, annulation impossible");
    return;
  }
  inFlight.add(id); // même verrou que la résolution
  try {
    const request = readRequests()[id];
    if (!request || !canCancel(request)) return;
    const cancelled = { ...request, status: "cancelled" as const, updatedAt: Date.now() };
    await writeRequest(cancelled);
    await publish(cancelled);
  } finally {
    inFlight.delete(id);
  }
}

const inFlight = new Set<string>(); // sérialisation par ID sur le MJ autoritaire

/** Traite une activation. `authorId` vient du serveur (hook updateUser), jamais d'un payload. */
export async function handleActivation(requestId: string, authorId: string) {
  if (!game.user?.isGM || inFlight.has(requestId)) return;
  inFlight.add(requestId);
  try {
    const request = readRequests()[requestId]; // relecture de l'état persisté
    if (!request || request.gmId !== game.user.id) return; // seul le MJ créateur fait autorité
    const author = game.users?.get(authorId);
    const actor = (await fromUuid(request.actorUuid)) as Actor.Stored | null;
    const error = activationError(
      request,
      authorId,
      !!author && !!actor && actor.testUserPermission(author, "OWNER")
    );
    if (error) {
      console.warn(`NEXUS | activation rejetée (${requestId}) : ${error}`);
      return;
    }
    if (request.status === "resolved") return deliver(request); // répétition : même résultat
    if (request.status !== "pending") return;

    await writeRequest({ ...request, status: "resolving", updatedAt: Date.now() });
    const roll = await new foundry.dice.Roll("1d100").evaluate({ allowInteractive: false });
    const total = roll.total;
    if (!Number.isInteger(total) || total! < 1 || total! > 100)
      throw new Error(`D100 invalide : ${total}`);
    const resolved: NexusRequest = {
      ...request,
      status: "resolved",
      roll: total!,
      outcome: resolveOutcome(total!, request.threshold),
      updatedAt: Date.now()
    };
    await writeRequest(resolved); // persister avant de publier
    await deliver(resolved);
  } finally {
    inFlight.delete(requestId);
  }
}

/** Publie le résultat puis, après la révélation du dispositif, poste le chat s'il n'existe pas encore. */
async function deliver(request: NexusRequest) {
  await publish(request);
  await deliverChat(request, REVEAL_MS); // le chat attend la révélation du dispositif
}

async function deliverChat(request: NexusRequest, delay = 0) {
  if (request.status !== "resolved" || request.chatPosted) return;
  if (delay) await new Promise((resolve) => window.setTimeout(resolve, delay));
  await postChat(request);
  // Marqueur persisté dans l'enregistrement MJ : vider le chat ne fait pas reposter les anciens jets.
  await writeRequest({ ...request, chatPosted: true });
}

const report = (error: unknown) => {
  console.error("NEXUS |", error);
  ui.notifications?.error(`NEXUS : ${error instanceof Error ? error.message : String(error)}`);
};

/** Activation reçue (hook updateUser) : erreurs signalées au MJ, jamais avalées. */
export const onActivation = (requestId: string, authorId: string) =>
  handleActivation(requestId, authorId).catch(report);

/**
 * Au démarrage du MJ créateur :
 * - livre les résultats déjà tirés dont la publication ou le chat a été interrompu (sans relancer le dé) ;
 * - traite les activations reçues pendant son absence.
 * Hypothèse (groupe de confiance) : `activations` d'un User a été écrit par ce User — le serveur
 * le garantit pour un joueur, mais un MJ assistant pourrait l'écrire aussi.
 */
export async function resumeActivations() {
  if (!game.user?.isGM) return;
  for (const id of Object.keys(readRequests())) {
    const request = readRequests()[id]; // relu à chaque tour : une activation a pu livrer entre-temps
    if (!request || request.gmId !== game.user.id || inFlight.has(id)) continue;
    if (request.status !== "resolved" && request.status !== "cancelled") continue;
    const view = game.users?.get(request.recipientId)?.getFlag("nexus", "requests")?.[request.id];
    const published = view?.status === request.status;
    if (published && (request.status === "cancelled" || request.chatPosted)) continue;
    inFlight.add(request.id); // même verrou qu'une activation arrivant pendant la reprise
    try {
      if (published) await deliverChat(request);
      else await deliver(request);
    } catch (error) {
      report(error);
    } finally {
      inFlight.delete(request.id);
    }
  }
  for (const user of game.users ?? []) {
    for (const requestId of Object.keys(user.getFlag("nexus", "activations") ?? {})) {
      if (readRequests()[requestId]?.status === "pending") await onActivation(requestId, user.id!);
    }
  }
}

const escape = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!
  );

async function postChat(request: NexusRequest) {
  const actor = (await fromUuid(request.actorUuid)) as Actor.Stored | null;
  const info = OUTCOME_INFO[request.outcome!];
  const cells = [0, 1, 2, 3, 4]
    .map(
      (i) =>
        `<span class="nexus-chat__cell"${i < info.cells ? ` style="background:${info.color}"` : ""}></span>`
    )
    .join("");
  // Message NEXUS dédié (pas Roll.toMessage) : ni D100 ni seuil.
  await ChatMessage.create({
    speaker: actor ? ChatMessage.getSpeaker({ actor }) : { alias: request.actorName },
    content: `<div class="nexus nexus-chat">
  <header class="nexus-mono">NEXUS · ${escape(ATTRIBUTE_INFO[request.attribute].name)}</header>
  <p class="nexus-chat__action">${escape(request.action)}</p>
  <div class="nexus-chat__cells">${cells}</div>
  <p><strong style="color:${info.color}">${info.label}</strong> — ${info.effect}</p>
</div>`,
    flags: { nexus: { requestId: request.id, outcome: request.outcome } }
  });
}

// ---------- Joueur ----------
export async function activate(requestId: string) {
  const view = game.user && publicRequests(game.user)[requestId];
  if (!view || view.status !== "pending") return;
  if (!game.users?.get(view.gmId)?.active)
    throw new Error("Le MJ qui a lancé ce jet n'est pas connecté");
  await game.user!.update({ flags: { nexus: { activations: { [requestId]: Date.now() } } } });
}

export async function markSeen(requestId: string) {
  await game.user?.update({ flags: { nexus: { seen: { [requestId]: true } } } });
}

export const isSeen = (requestId: string) =>
  !!(game.user?.getFlag("nexus", "seen") as Record<string, boolean> | undefined)?.[requestId];
