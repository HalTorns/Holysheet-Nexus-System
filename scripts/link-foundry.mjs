// Crée la jonction <User Data>/Data/systems/nexus -> dist/ (dist contient system.json à sa racine).
// FOUNDRY_DATA surcharge le chemin du dossier Data.
import { existsSync, lstatSync, mkdirSync, readlinkSync, symlinkSync } from "node:fs";
import { join, resolve } from "node:path";

const data = process.env.FOUNDRY_DATA ?? join(process.env.LOCALAPPDATA ?? "", "FoundryVTT", "Data");
const target = resolve("dist");
const link = join(data, "systems", "nexus");

if (!existsSync(join(data, "systems"))) {
  console.error(`Dossier introuvable : ${join(data, "systems")} (définir FOUNDRY_DATA)`);
  process.exit(1);
}
mkdirSync(target, { recursive: true });
if (existsSync(link) || lstatSync(link, { throwIfNoEntry: false })) {
  const current = lstatSync(link).isSymbolicLink() ? readlinkSync(link) : "(dossier réel)";
  console.log(`Existe déjà : ${link} -> ${current}`);
  process.exit(0);
}
symlinkSync(target, link, "junction");
console.log(`Lien créé : ${link} -> ${target}`);
