# Plan — Étape 1 : socle installable

Contrat de l'étape 1 de `docs/NEXUS_FOUNDRY_SPEC.md` (§13.1, §11) et de `docs/BRIEF.md`. Les étapes 2 à 6 sont hors périmètre ici.

## But

Un système Foundry v14 natif `nexus` qui compile, s'installe par jonction et ouvre une fiche d'Actor `character` sans erreur.

## Approche retenue

- Base : `Nyukhu/fvtt-ts-react-boilerplate` (MIT, 2026-06, cible v14), modernisé : React 19, Vite 7, Vitest 4, fvtt-types `14.370.0-beta`, TypeScript strict. Retrait du type Item, de Sass et de la démo de chat.
- `public/` (system.json, lang/fr.json) est copié dans `dist/` par Vite : `dist/` est le paquet Foundry complet, `esmodules: ["system.mjs"]`, `styles: ["system.css"]`.
- Manifeste : id `nexus`, titre « Nexus System », `documentTypes.Actor.character`, `socket: true`, langue `fr` (et `fr.json` servi aussi pour `en` en repli), `compatibility.minimum 14`, `verified 14.365`.
- Modèle `CharacterData` (TypeDataModel) minimal : `age` (entier ≥ 0), `origin` (chaîne). Les attributs sont l'étape 2.
- Fiche `ActorSheetV2` qui monte une racine React dans le contenu, la réutilise aux rendus suivants et la démonte à la fermeture.
- `npm run link` : jonction `<User Data>/Data/systems/nexus` → `dist/` (FOUNDRY_DATA surcharge), idempotent.
- Outillage : ESLint, Prettier (docs/ exclus pour ne pas reformater la spec), CI GitHub Actions.
- Docs : BRIEF, CLAUDE.md, AGENTS.md (templates new-project, mode claudex), README.

## Hors périmètre

Attributs, référentiel, profil, radar, catalogue, D100, NEXUS, flux MJ/joueur, archive de distribution, assets (placeholders plus tard).

## Vérification

- `npm run typecheck && npm run lint && npm run format:check && npm test && npm run build` → succès.
- `dist/` contient `system.json`, `system.mjs`, `system.css`, `lang/fr.json`.
- Foundry 14.365 : « Nexus System » listé ; monde « Le Voile - Test » créé et lancé ; Actor `character` créé, fiche ouverte (textes français), re-rendu après `actor.update`, réouverture après fermeture ; aucune erreur ni dépréciation en console. (Fait par Claude via le navigateur intégré le 2026-12-03.)

## Risques

- fvtt-types 14 est en beta : typage possiblement en retard sur 14.365.
- Foundry installé (14.365) n'est pas la dernière stable (14.371).
