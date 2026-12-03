# Nexus System

Système Foundry VTT natif pour le JDR de science-fiction **Le Voile**. Spécification : [`docs/NEXUS_FOUNDRY_SPEC.md`](docs/NEXUS_FOUNDRY_SPEC.md) · cadrage : [`docs/BRIEF.md`](docs/BRIEF.md).

État : **MVP complet (spec §13, étapes 1 à 6)** : référentiel (5 attributs, 10 archétypes, 30 spécialisations, sans talents), profil calculé automatiquement, fiche (consultation, radar, édition), catalogue filtrable, moteur D100, dispositif NEXUS animé, flux MJ → joueur avec message de chat, archive installable.

## Prérequis

- Foundry VTT v14 (testé : 14 build 371, exe `%LOCALAPPDATA%\Programs\Foundry Virtual Tabletop`).
- Node.js 24 et npm.

## Installer l'archive (sans environnement de développement)

```powershell
npm run package
```

Produit `build/nexus-<version>.zip`, avec `system.json` à la racine de l'archive. Pour l'installer, extraire le contenu dans `<User Data>\Data\systems\nexus\`, sans sous-dossier intermédiaire, puis redémarrer Foundry. Aucune URL de manifeste n'est publiée.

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
| `npm run package`                       | build + archive installable      |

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

## Jet NEXUS (MJ → joueur)

1. Le MJ clique sur **Panneau NEXUS**, en bas de l'onglet Acteurs (visible par le MJ uniquement), ou lance `game.nexus.openGMPanel()`.
2. Il choisit le personnage puis le destinataire : la liste ne propose que les joueurs **propriétaires** du personnage. Il décrit l'action, choisit l'attribut (sa maîtrise est lue sur la fiche) et coche les bonus. La case Spécialisation n'est disponible que si la case Archétype est cochée.
3. Le panneau affiche le **seuil** et la probabilité de chaque résultat. **Envoyer la demande** fige ces valeurs : le jet utilisera cet instantané, même si la fiche change ensuite.
4. Chez le joueur, une fenêtre s'ouvre avec l'action, l'attribut, les domaines mobilisés et le bouton **Activer le NEXUS**. Le joueur ne voit ni le seuil ni le D100.
5. Au clic, le client du MJ vérifie la demande, tire le D100, enregistre le résultat puis le publie. Le dispositif se stabilise en 2 à 3 s et affiche le résultat ; un message NEXUS (sans D100 ni seuil) apparaît dans le chat.

Garanties et limites :

- **Un seul MJ fait autorité** : le MJ actif (`game.users.activeGM`). Seul le MJ qui a créé une demande peut la résoudre. Si ce MJ est déconnecté, le bouton du joueur est désactivé ; le jet reprend dès sa reconnexion.
- Un double clic ou une activation répétée ne relance pas le dé : le résultat déjà enregistré est republié tel quel.
- Une activation n'est acceptée que si son auteur (identifié par le serveur Foundry, pas par un message socket) est le destinataire **et** possède toujours le personnage.
- Le canal socket `system.nexus` ne transporte que des identifiants.
- Une demande restée en **Résolution…** après une coupure s'annule depuis le panneau (bouton Annuler), puis se renvoie.
- À la reconnexion d'un joueur, les demandes qu'il n'a pas encore vues se rouvrent ; un résultat déjà tiré s'affiche immédiatement, sans nouveau tirage.
- **Confidentialité (limite acceptée par HalTorns le 2026-12-03)** : le seuil et le D100 n'apparaissent jamais dans l'interface du joueur ni dans les messages publics. Ils sont stockés dans le journal « NEXUS — demandes (MJ) », sans droits joueurs. Mais Foundry 14.371 n'offre aucun stockage natif vraiment réservé au MJ (testé : JournalEntry, Setting, compendium) : **un joueur peut les lire dans la console du navigateur**. Pour un groupe de confiance, c'est accepté ; le seuil se déduit d'ailleurs déjà de ce que voit le joueur (maîtrise et domaines). Si l'anti-triche devient un besoin, la parade sera de chiffrer ces champs avec une clé détenue par le MJ.
- **Prévisualisation** : dans le panneau MJ, la section « Prévisualiser le dispositif » joue les cinq résultats sans aucun jet.
- Le dispositif respecte `prefers-reduced-motion` : le résultat s'affiche alors immédiatement, sans animation.

Règle d'intégrité : `CharacterData.validateJoint` refuse toute création ou mise à jour (même partielle, par macro) qui laisserait deux rangs identiques ; Foundry affiche l'erreur et n'enregistre rien.

## Assets graphiques à produire (ChatGPT)

Placeholders neutres en place ; à remplacer dans `public/assets/` en gardant le nom de fichier :

| Fichier                                                                               | Usage                                       | Format conseillé                                                                                                                                             |
| ------------------------------------------------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `portrait-placeholder.svg` (→ `.webp` possible, mettre à jour `PLACEHOLDER_PORTRAIT`) | portrait par défaut d'un nouveau personnage | 800 × 1000 px (ratio 4:5), fond sombre bleu nuit, silhouette neutre, sans visage identifiable                                                                |
| `nexus-device.svg` _(à créer)_                                                        | habillage du dispositif NEXUS (boîtier)     | SVG 260 × 260, boîtier hexagonal métallique sombre ; les 5 cellules et le noyau restent dessinés par le code (placeholder actuel : `src/ui/NexusDevice.tsx`) |
| _(facultatif)_ `system-icon.webp`                                                     | icône du système dans l'écran Setup         | 512 × 512 px                                                                                                                                                 |

Les portraits des personnages se choisissent dans Foundry (⚙ puis clic sur le portrait) : ratio 4:5 recommandé, ≥ 600 × 750 px.

## Organisation

```
public/          manifeste + traductions (copiés tels quels dans dist/)
src/system.ts    point d'entrée (hook init)
src/domain/      règles pures et testées (attributs, archétypes, profil, moteur D100)
src/foundry/     modèle character, fiche, fenêtres (catalogue, panneau MJ, joueur), service NEXUS
src/ui/          composants React
src/styles/      thème CSS (variables --nx-*, tout sous .nexus)
scripts/         outillage (jonction Foundry, archive zip)
```

## Décisions techniques

- **Boilerplate** : [Nyukhu/fvtt-ts-react-boilerplate](https://github.com/Nyukhu/fvtt-ts-react-boilerplate) (MIT, notice conservée dans `LICENSE-boilerplate.txt`), modernisé : React 19, Vite 7, Vitest 4, fvtt-types 14 beta ; type Item et Sass retirés.
- **Langue** : système en français uniquement. `lang/fr.json` est aussi déclaré pour `en`, afin que les textes s'affichent même avec un client Foundry en anglais.
- **Types** : `fvtt-types` 14 est en beta et peut être en retard sur l'API v14 ; les écarts seront signalés ici plutôt que contournés par `any`.
- React et ReactDOM sont embarqués dans `dist/system.mjs` (Foundry ne résout pas les imports npm).
