import { ATTRIBUTES, validateAttributes, type Attributes } from "./attributes";

/** Fichier exporté par le créateur de personnage en ligne (nexus-site/creator). */
export const IMPORT_FORMAT = "nexus-character";
export const IMPORT_SCHEMA_VERSION = 1;
export const IMPORT_MAX_TEXT = 80;
export const IMPORT_MAX_AGE = 999;
/** Portrait encodé : 8 Mio de base64 au plus (le créateur produit environ 100 Kio). */
export const IMPORT_MAX_PORTRAIT = 8 * 1024 * 1024;
/** Taille maximale du fichier JSON, vérifiée avant lecture. */
export const IMPORT_MAX_FILE = IMPORT_MAX_PORTRAIT + 64 * 1024;

export type ImportError =
  "json" | "format" | "version" | "name" | "age" | "origin" | "attributes" | "portrait";

export interface ImportedPortrait {
  mimeType: "image/webp" | "image/jpeg";
  /** Base64 sans préfixe `data:`. */
  data: string;
}

export interface ImportedCharacter {
  /** Identifiant du créateur (UUID), conservé dans les flags de l'acteur. */
  id: string;
  name: string;
  age: number;
  origin: string;
  attributes: Attributes;
  portrait: ImportedPortrait | null;
}

export type ImportResult =
  { ok: true; character: ImportedCharacter } | { ok: false; error: ImportError };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const text = (value: unknown): string | null => {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed && trimmed.length <= IMPORT_MAX_TEXT ? trimmed : null;
};

/** Vérifie la signature binaire : RIFF….WEBP (avec un en-tête complet) ou FF D8 FF. */
function hasImageSignature(mimeType: ImportedPortrait["mimeType"], head: string): boolean {
  if (mimeType === "image/jpeg") return head.startsWith("\xff\xd8\xff");
  return head.length >= 12 && head.startsWith("RIFF") && head.slice(8, 12) === "WEBP";
}

function portraitOf(value: unknown): ImportedPortrait | null | undefined {
  if (value === null || value === undefined) return null;
  if (!isRecord(value)) return undefined;
  const { mimeType, data } = value;
  if (mimeType !== "image/webp" && mimeType !== "image/jpeg") return undefined;
  if (typeof data !== "string" || !data || data.length > IMPORT_MAX_PORTRAIT) return undefined;
  if (data.length % 4 !== 0 || !BASE64.test(data)) return undefined;
  if (!hasImageSignature(mimeType, atob(data.slice(0, 16)))) return undefined;
  return { mimeType, data };
}

/**
 * Lit et valide le JSON du créateur. Archétype et spécialisation du fichier sont ignorés :
 * le système les recalcule à partir des attributs.
 */
export function parseCharacterFile(raw: string): ImportResult {
  let file: unknown;
  try {
    file = JSON.parse(raw);
  } catch {
    return { ok: false, error: "json" };
  }
  if (!isRecord(file) || file.format !== IMPORT_FORMAT || !isRecord(file.character)) {
    return { ok: false, error: "format" };
  }
  if (file.schemaVersion !== IMPORT_SCHEMA_VERSION) return { ok: false, error: "version" };

  const c = file.character;
  const name = text(c.name);
  if (!name) return { ok: false, error: "name" };
  const age = c.age;
  if (typeof age !== "number" || !Number.isInteger(age) || age < 0 || age > IMPORT_MAX_AGE) {
    return { ok: false, error: "age" };
  }
  const origin = text(c.origin);
  if (!origin) return { ok: false, error: "origin" };

  const attributes = isRecord(c.attributes) ? { ...c.attributes } : null;
  try {
    validateAttributes(attributes);
  } catch {
    return { ok: false, error: "attributes" };
  }
  const portrait = portraitOf(c.portrait);
  if (portrait === undefined) return { ok: false, error: "portrait" };

  const id = typeof c.id === "string" && UUID.test(c.id) ? c.id.toLowerCase() : "";
  return {
    ok: true,
    character: {
      id,
      name,
      age,
      origin,
      attributes: Object.fromEntries(ATTRIBUTES.map((k) => [k, attributes[k]])) as Attributes,
      portrait
    }
  };
}

/**
 * Nom de fichier du portrait, unique à chaque import : un réimport ne remplace jamais
 * le portrait d'un acteur existant.
 */
export function portraitFileName(character: ImportedCharacter, stamp: number): string {
  const ext = character.portrait?.mimeType === "image/jpeg" ? "jpg" : "webp";
  const slug =
    character.name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "personnage";
  return `${slug}-${stamp}.${ext}`;
}
