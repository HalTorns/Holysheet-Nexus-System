import {
  parseCharacterFile,
  portraitFileName,
  type ImportedCharacter,
  type ImportedPortrait
} from "../../domain/character-import";
import { localize } from "../../i18n";
import { PLACEHOLDER_PORTRAIT } from "../models/character.model";

const FilePicker = () => foundry.applications.apps.FilePicker.implementation;

const format = (key: string, data: Record<string, string>) =>
  localize(key).replace(/\{(\w+)\}/g, (_m, name: string) => data[name] ?? "");

/** Crée le dossier des portraits importés du monde s'il n'existe pas encore. */
async function ensureFolder(folder: string) {
  try {
    await FilePicker().browse("data", folder);
  } catch {
    await FilePicker().createDirectory("data", folder);
  }
}

/** Dépose le portrait dans le dossier du monde ; renvoie son chemin, ou null si impossible. */
async function uploadPortrait(character: ImportedCharacter, portrait: ImportedPortrait) {
  if (!game.user?.hasPermission("FILES_UPLOAD")) return null;
  try {
    const folder = `worlds/${game.world?.id ?? "world"}/nexus-portraits`;
    await ensureFolder(folder);
    const bytes = Uint8Array.from(atob(portrait.data), (char) => char.charCodeAt(0));
    const file = new File([bytes], portraitFileName(character, Date.now()), {
      type: portrait.mimeType
    });
    const result = await FilePicker().upload("data", folder, file, {}, { notify: false });
    return result && "path" in result ? result.path : null;
  } catch (error) {
    console.error("NEXUS | portrait", error);
    return null;
  }
}

/** Crée l'acteur depuis un fichier JSON du créateur en ligne puis ouvre sa fiche. */
export async function importCharacterFile(file: File) {
  const parsed = parseCharacterFile(await foundry.utils.readTextFromFile(file));
  if (!parsed.ok) {
    ui.notifications?.error(
      format("NEXUS.Import.Failed", { reason: localize(`NEXUS.Import.Errors.${parsed.error}`) })
    );
    return;
  }
  const character = parsed.character;
  let img = PLACEHOLDER_PORTRAIT;
  if (character.portrait) {
    const path = await uploadPortrait(character, character.portrait);
    if (path) img = path;
    else ui.notifications?.warn(localize("NEXUS.Import.NoPortrait"));
  }
  const created = await Actor.implementation.create({
    name: character.name,
    type: "character",
    img,
    prototypeToken: { name: character.name, texture: { src: img } },
    system: { age: character.age, origin: character.origin, attributes: character.attributes },
    flags: { nexus: { importId: character.id } }
  } as Parameters<typeof Actor.implementation.create>[0]);
  const actor = Array.isArray(created) ? created[0] : created;
  if (!actor) return;
  ui.notifications?.info(format("NEXUS.Import.Done", { name: character.name }));
  void actor.sheet?.render(true);
}

/** Ouvre le sélecteur de fichier (un seul .json). */
function pickFile() {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".json,application/json";
  input.addEventListener("change", () => {
    const file = input.files?.[0];
    if (file)
      importCharacterFile(file).catch((error: unknown) => {
        console.error("NEXUS | import", error);
        ui.notifications?.error(
          format("NEXUS.Import.Failed", { reason: localize("NEXUS.Import.Errors.create") })
        );
      });
  });
  input.click();
}

/** Bouton « Importer un personnage » en pied de l'onglet Acteurs (si l'utilisateur peut créer). */
export function addImportButton(element: HTMLElement) {
  if (element.querySelector(".nexus-import-button")) return;
  if (!game.user?.can("ACTOR_CREATE")) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "nexus-import-button";
  button.title = localize("NEXUS.Import.Hint");
  button.innerHTML = `<i class="fa-solid fa-file-import" inert></i> ${localize("NEXUS.Import.Button")}`;
  button.addEventListener("click", pickFile);
  (element.querySelector(".directory-footer") ?? element).append(button);
}
