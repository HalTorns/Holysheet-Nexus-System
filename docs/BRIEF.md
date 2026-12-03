# Nexus System — Brief

## Présentation (verbatim)

> Je veux utiliser ce projet pour construire mon environnement FoundryVTT pour mon JDR - Le Voile, je vais fournir des documents fais avec GPT pour expliquer le système de jeu. Il faudra créer le système custom. […] Nous utiliserons ensuite ce projet comme outil pour m'aider à trouver ou développer les modules dont je vais avoir besoin pour ma campagne.

(HalTorns, demande initiale du projet « JDR - Le Voile ».)

## Objectif et critère de succès

Un système Foundry VTT **natif** (`nexus`, « Nexus System ») installable et jouable, conforme à `docs/NEXUS_FOUNDRY_SPEC.md` (source de vérité). Réussi quand la recette manuelle du §12 de la spec passe sur la version de Foundry installée, en MJ + joueur.

## Utilisateurs

- HalTorns, MJ de la campagne « Le Voile ».
- Ses joueurs (groupe de confiance), en sessions Foundry séparées.

## Périmètre MVP (spec §13, une étape = un incrément)

1. **Socle** : manifeste, build TS/React, installation minimale dans Foundry. ✓
2. Référentiel (5 attributs, 10 archétypes, 30 spécialisations), modèle Actor, calcul du profil + tests. ✓
3. Fiche (consultation/édition), radar SVG, catalogue filtrable. (étapes 2 et 3 livrées ensemble) ✓
4. Moteur D100 pur, distributions, dispositif NEXUS animé. ✓
5. Flux MJ → joueur : demande, activation, persistance privée, chat. ✓
6. Recette multijoueur, archive installable, README final. ✓

## Hors périmètre

Tout le §14 de la spec : **pas de talents signatures** ni universels, pas de jauges, niveaux, XP, blessures, combat détaillé, inventaire, mini-jeux. L'univers du Voile n'est pas encodé dans le moteur. Pas de serveur métier ni de base externe.

## Stack et architecture

- Base : [Nyukhu/fvtt-ts-react-boilerplate](https://github.com/Nyukhu/fvtt-ts-react-boilerplate) (MIT), modernisée : React 19, Vite 7, fvtt-types 14 (beta), Item supprimé, Sass supprimé (CSS à variables sous `.nexus`).
- Build Vite « lib » ESM → `dist/system.mjs` + `dist/system.css` ; `public/` (system.json, lang/) copié dans `dist/`, qui est donc le paquet Foundry complet.
- Couches : `src/domain` (pur, testé) · `src/foundry` (adaptateurs) · `src/ui` (React).

## Données, intégrations, secrets

- Données dans les Documents Foundry (Actor.system : âge, origine, attributs). Profil dérivé, jamais persisté.
- Aucun secret. La licence Foundry reste hors du dépôt.

## Contraintes (délai, qualité, déploiement)

- Foundry installé : **v14 build 371** (dernière stable au 2026-12-03), exe `%LOCALAPPDATA%\Programs\Foundry Virtual Tabletop`. Une ancienne installation 14.365 subsiste dans `C:\Program Files` : ne pas l'utiliser.
- User Data : `C:\Users\Hal\AppData\Local\FoundryVTT` ; le système est relié par jonction `Data\systems\nexus` → `dist\`.
- Qualité : TS strict, pas de contournement massif par `any`, ESLint + Prettier, Vitest, CI GitHub Actions.
- Mode Claudex : Claude code/contrôle, relecture Codex + Claude, 2 rounds.
- Assets graphiques (portrait par défaut, icônes) : placeholders neutres, faits plus tard avec ChatGPT.

## Critères d'acceptation (observables, vérifiables par commande)

Étape 1 :

- `npm run typecheck && npm run lint && npm run format:check && npm test && npm run build` → succès.
- `dist/system.json` présent avec `id: "nexus"`, `socket: true`, `esmodules: ["system.mjs"]`.
- `dir %LOCALAPPDATA%\FoundryVTT\Data\systems` montre `nexus` en `<JUNCTION>` vers `dist`.
- Foundry (écran Setup) liste « Nexus System » ; le monde « Le Voile - Test » s'ouvre ; un Actor `character` ouvre la fiche Nexus sans erreur console.

## Hypothèses (déduites, non confirmées)

- Bonus archétype +10 et spécialisation +10 cumulables, seuil max 70 (validé par HalTorns).
- Interface uniquement en français ; `lang/fr.json` sert aussi de repli quand Foundry est réglé en anglais.
- Le dépôt reste privé, sans licence publique pour l'instant.

## Questions ouvertes

- Licence du système si un jour publié (le code issu du boilerplate impose de conserver sa notice MIT).
- Langue du client Foundry : rester en anglais ou installer la traduction française du cœur ?
