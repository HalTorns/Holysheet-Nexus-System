# Nexus System

Système Foundry VTT natif pour le JDR de science-fiction **Le Voile**. Spécification : [`docs/NEXUS_FOUNDRY_SPEC.md`](docs/NEXUS_FOUNDRY_SPEC.md) · cadrage : [`docs/BRIEF.md`](docs/BRIEF.md).

État : **étape 1 (socle)** — le système s'installe, déclare le type d'Actor `character` et ouvre une fiche React minimale (nom, âge, origine). Attributs, profil, radar, NEXUS : étapes suivantes.

## Prérequis

- Foundry VTT v14 (testé : 14 build 365).
- Node.js 24 et npm.

## Installation locale (développement)

```powershell
npm install
npm run build
npm run link
```

`npm run link` crée une jonction Windows :

```
C:\Users\Hal\AppData\Local\FoundryVTT\Data\systems\nexus  →  <ce dépôt>\dist
```

`dist/` est le paquet complet (`system.json` à sa racine, pas de double dossier). Autre emplacement de User Data : définir `FOUNDRY_DATA` (chemin du dossier `Data`) avant `npm run link`. Équivalent manuel (cmd) :

```
mklink /J "%LOCALAPPDATA%\FoundryVTT\Data\systems\nexus" "D:\VibeDev\JDR - Projet Le Voile\Foundry\Holysheet-Nexus-System\dist"
```

## Développer

```powershell
npm run dev
```

Reconstruit `dist/` à chaque sauvegarde ; recharger ensuite le monde dans Foundry (F5). Une modification de `public/system.json` exige de revenir à l'écran Setup (ou de redémarrer Foundry) pour être prise en compte.

| Commande                                | Rôle                             |
| --------------------------------------- | -------------------------------- |
| `npm run build`                         | build de production dans `dist/` |
| `npm run typecheck`                     | TypeScript strict, sans émission |
| `npm test`                              | tests Vitest                     |
| `npm run lint` / `npm run format:check` | ESLint / Prettier                |

## Créer le monde de test

1. Lancer Foundry → **Game Systems** : « Nexus System » apparaît.
2. **Game Worlds → Create World** : titre `Le Voile - Test`, id `le-voile-test`, système **Nexus System**.
3. Lancer le monde, rejoindre en **Gamemaster** (définir un mot de passe MJ dans _User Management_ si le serveur est exposé).
4. **Actors → Create Actor**, type _Personnage_ : la fiche « NEXUS SYSTEM / FICHE DE PERSONNAGE » s'ouvre. Console (F12) sans erreur.

## Organisation

```
public/          manifeste + traductions (copiés tels quels dans dist/)
src/system.ts    point d'entrée (hook init)
src/domain/      règles pures, testées (étape 2+)
src/foundry/     modèles de données, fiches, applications
src/ui/          composants React
src/styles/      thème CSS (variables --nx-*, tout sous .nexus)
scripts/         outillage (jonction Foundry)
```

## Décisions techniques

- **Boilerplate** : [Nyukhu/fvtt-ts-react-boilerplate](https://github.com/Nyukhu/fvtt-ts-react-boilerplate) (MIT, notice conservée dans `LICENSE-boilerplate.txt`), modernisé : React 19, Vite 7, Vitest 4, fvtt-types 14 beta ; type Item et Sass retirés.
- **Langue** : système en français uniquement. `lang/fr.json` est aussi déclaré pour `en`, afin que les textes s'affichent même avec un client Foundry en anglais.
- **Types** : `fvtt-types` 14 est en beta et peut être en retard sur l'API v14 ; les écarts seront signalés ici plutôt que contournés par `any`.
- React et ReactDOM sont embarqués dans `dist/system.mjs` (Foundry ne résout pas les imports npm).
