# Nexus System

Système Foundry VTT natif pour le JDR de science-fiction **Le Voile**. Spécification : [`docs/NEXUS_FOUNDRY_SPEC.md`](docs/NEXUS_FOUNDRY_SPEC.md) · cadrage : [`docs/BRIEF.md`](docs/BRIEF.md).

État : **étapes 1 à 3** : référentiel (5 attributs, 10 archétypes, 30 spécialisations, sans talents), profil calculé automatiquement, fiche (consultation, radar, édition), catalogue filtrable. Moteur D100 et dispositif NEXUS : étapes suivantes.

## Prérequis

- Foundry VTT v14 (testé : 14 build 371, exe `%LOCALAPPDATA%\Programs\Foundry Virtual Tabletop`).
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
4. **Actors → Create Actor**, type _Personnage_ : la fiche s'ouvre avec un portrait neutre et la permutation par défaut (FOR 5 · DEX 4 · INT 3 · CHA 2 · END 1 → Armurier / Artilleur).

## Recette fiche (étape 2)

1. Créer **Lyra Kess**, ⚙ → âge 27, origine « Ceinture d'Orion », classement DEX › FOR › CHA › END › INT (FOR 4 / DEX 5 / INT 1 / CHA 3 / END 2) → **Enregistrer** : _Mercenaire / Duelliste_, radar correspondant, aucun talent.
2. ⚙ → monter Force d'un rang (bouton ↑ ou Alt + ↑ sur la ligne) → **Enregistrer** : _Mercenaire / Assaillant_. Recharger (F5) : la valeur persiste.
3. **Catalogue NEXUS** (bouton en bas de l'onglet Acteurs ou icône 📖 de la fiche) : 30 spécialisations sous 10 archétypes ; recherche (accents ignorés), filtres archétype et attribut dominant.
4. Créer un utilisateur _Joueur_, lui donner Lyra en **Observateur** : la fiche est en lecture seule, sans icône ⚙ ; un Actor dont il est **Propriétaire** reste modifiable.
5. Réduire la largeur de la fiche : les sections s'empilent. Console (F12) sans erreur.

Règle d'intégrité : `CharacterData.validateJoint` refuse toute création ou mise à jour (même partielle, par macro) qui laisserait deux rangs identiques ; Foundry affiche l'erreur et n'enregistre rien.

## Assets graphiques à produire (ChatGPT)

Placeholders neutres en place ; à remplacer dans `public/assets/` en gardant le nom de fichier :

| Fichier                                                                               | Usage                                       | Format conseillé                                                                              |
| ------------------------------------------------------------------------------------- | ------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `portrait-placeholder.svg` (→ `.webp` possible, mettre à jour `PLACEHOLDER_PORTRAIT`) | portrait par défaut d'un nouveau personnage | 800 × 1000 px (ratio 4:5), fond sombre bleu nuit, silhouette neutre, sans visage identifiable |
| _(à venir, étape 4)_ `nexus-device`                                                   | habillage du dispositif NEXUS               | SVG de préférence ; sinon 1024 × 1024 px PNG transparent                                      |
| _(facultatif)_ `system-icon.webp`                                                     | icône du système dans l'écran Setup         | 512 × 512 px                                                                                  |

Les portraits des personnages se choisissent dans Foundry (⚙ puis clic sur le portrait) : ratio 4:5 recommandé, ≥ 600 × 750 px.

## Organisation

```
public/          manifeste + traductions (copiés tels quels dans dist/)
src/system.ts    point d'entrée (hook init)
src/domain/      règles pures et testées (attributs, archétypes, profil)
src/foundry/     modèle character, fiche, fenêtre catalogue, hôte React
src/ui/          composants React
src/styles/      thème CSS (variables --nx-*, tout sous .nexus)
scripts/         outillage (jonction Foundry)
```

## Décisions techniques

- **Boilerplate** : [Nyukhu/fvtt-ts-react-boilerplate](https://github.com/Nyukhu/fvtt-ts-react-boilerplate) (MIT, notice conservée dans `LICENSE-boilerplate.txt`), modernisé : React 19, Vite 7, Vitest 4, fvtt-types 14 beta ; type Item et Sass retirés.
- **Langue** : système en français uniquement. `lang/fr.json` est aussi déclaré pour `en`, afin que les textes s'affichent même avec un client Foundry en anglais.
- **Types** : `fvtt-types` 14 est en beta et peut être en retard sur l'API v14 ; les écarts seront signalés ici plutôt que contournés par `any`.
- React et ReactDOM sont embarqués dans `dist/system.mjs` (Foundry ne résout pas les imports npm).
