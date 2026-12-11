# Nexus System

Système Foundry VTT natif pour le JDR de science-fiction **Le Voile**. Spécification : [`docs/NEXUS_FOUNDRY_SPEC.md`](docs/NEXUS_FOUNDRY_SPEC.md) · cadrage : [`docs/BRIEF.md`](docs/BRIEF.md).

État : **MVP complet (spec §13, étapes 1 à 6)** : référentiel (5 attributs, 10 archétypes, 30 spécialisations, sans talents), profil calculé automatiquement, fiche (consultation, radar, édition), catalogue filtrable, moteur D100, dispositif NEXUS animé, module de jet NEXUS permanent avec message de chat, archive installable.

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

## Modifier le catalogue (MJ)

Dans le **Catalogue NEXUS**, le MJ voit un crayon : il rend modifiables le nom et la description de chaque archétype et spécialisation (↺ rétablit le texte d'origine, « Tout rétablir » remet tout le catalogue). Les textes sont enregistrés dans le monde (réglage caché `catalogOverrides`) et remplacent les textes d'origine partout (catalogue, fiche, recherche), pour tous les joueurs et dans toutes les langues. Les règles (attributs, dominantes) ne changent pas.

## Importer un personnage du créateur en ligne

Bouton **Importer un personnage** en bas de l'onglet Acteurs (visible pour qui peut créer des acteurs) : choisir le fichier `nexus-<nom>.json` exporté par le créateur (`nexus.holysheet.fr/creer/`). Nom, âge, origine et attributs sont repris ; archétype et spécialisation sont recalculés par le système. Le portrait est déposé dans `worlds/<monde>/nexus-portraits/` (droit de téléversement requis, sinon portrait par défaut). Un fichier invalide est refusé avec la raison.

## Recette fiche (étape 2)

1. Créer **Lyra Kess**, ⚙ → âge 27, origine « Ceinture d'Orion », classement DEX › FOR › CHA › END › INT (FOR 4 / DEX 5 / INT 1 / CHA 3 / END 2) → **Enregistrer** : _Mercenaire / Duelliste_, radar correspondant, aucun talent.
2. ⚙ → monter Force d'un rang (bouton ↑ ou Alt + ↑ sur la ligne) → **Enregistrer** : _Mercenaire / Assaillant_. Recharger (F5) : la valeur persiste.
3. **Catalogue NEXUS** (bouton en bas de l'onglet Acteurs ou icône 📖 de la fiche) : 30 spécialisations sous 10 archétypes ; recherche (accents ignorés), filtres archétype et attribut dominant.
4. Créer un utilisateur _Joueur_, lui donner Lyra en **Observateur** : la fiche est en lecture seule, sans icône ⚙ ; un Actor dont il est **Propriétaire** reste modifiable.
5. Réduire la largeur de la fiche : les sections s'empilent. Console (F12) sans erreur.

## Jet NEXUS : le module permanent

Un module **NEXUS** est affiché en permanence en bas à gauche, au-dessus de la liste des joueurs, chez tout le monde. Le chevron le replie en une barre ; ce choix est gardé par navigateur.

1. **Le MJ règle le jet** : l'attribut et deux cases **indépendantes**, Archétype (+10) et Spécialisation (+10). Les joueurs voient ce réglage sans pouvoir le modifier. Le MJ voit aussi le seuil de chaque personnage de joueur pour ce réglage.
2. **Le MJ arme** le jet (« Armer le jet », puis « Réarmer »). Modifier le réglage ne réarme pas.
3. **Le premier qui clique sur « Lancer le test » lance.** Le jet utilise **son** personnage :
   - pour un joueur, le personnage qui lui est assigné (_Configuration du joueur > Personnage_) ;
   - pour le MJ, le personnage du jeton sélectionné.

   On prend la maîtrise de l'attribut choisi, et les bonus cochés s'appliquent sans vérification sur la fiche. Après le clic, le bouton est grisé pour tout le monde jusqu'au prochain réarmement.

4. Le client du MJ tire le D100, l'enregistre puis publie le résultat. **Tous** les modules jouent l'animation : un chenillard circulaire de 3 s qui ralentit, puis le verrouillage des cellules (≈ 3,75 s en tout), et affichent le résultat. Un message NEXUS (sans D100 ni seuil) arrive ensuite dans le chat. Le MJ voit dans son module le D100 et le seuil.

Garanties et limites :

- **Un seul MJ fait autorité** : seul le MJ actif règle et arme ; seul le MJ qui a armé tire le dé. S'il est déconnecté, le bouton est grisé chez les joueurs avec une explication ; le jet reprend à son retour.
- **Deux joueurs qui cliquent en même temps** : le premier lancement traité gagne, les autres sont refusés. Un double clic ne lance qu'une fois.
- Un lancement n'est accepté que si son auteur (identifié par le serveur Foundry) possède le personnage qui lui est assigné.
- À la reconnexion, le module réaffiche le dernier résultat immédiatement, sans nouveau tirage. Si le MJ a été coupé entre l'enregistrement et la publication, son retour publie le résultat et poste le chat une seule fois.
- Un jet coupé **avant** le tirage est signalé au MJ (« Jet interrompu ») : il suffit de réarmer.
- **Confidentialité (limite acceptée par HalTorns le 2026-12-03)** : le seuil et le D100 n'apparaissent jamais dans l'interface du joueur ni dans les messages publics. Ils sont stockés dans le journal « NEXUS — demandes (MJ) », sans droits joueurs. Mais Foundry 14.371 n'offre aucun stockage natif vraiment réservé au MJ (testé : JournalEntry, Setting, compendium) : **un joueur peut les lire dans la console du navigateur**. Pour un groupe de confiance, c'est accepté ; le seuil se déduit d'ailleurs déjà de ce que voit le joueur (maîtrise et domaines). Si l'anti-triche devient un besoin, la parade sera de chiffrer ces champs avec une clé détenue par le MJ.
- **Prévisualisation** (MJ) : « Prévisualiser le dispositif », en bas du module, joue les cinq résultats sans jet.
- Réglage par navigateur **Animation du dispositif NEXUS** (_Paramètres > Configurer les paramètres > Nexus System_) :
  - **Toujours** (défaut) : l'animation est jouée même si Windows a désactivé les « Effets d'animation » ;
  - **Automatique** : suit `prefers-reduced-motion`, et le résultat s'affiche alors immédiatement ;
  - **Jamais** : le résultat s'affiche toujours immédiatement.

Règle d'intégrité : `CharacterData.validateJoint` refuse toute création ou mise à jour (même partielle, par macro) qui laisserait deux rangs identiques ; Foundry affiche l'erreur et n'enregistre rien.

## Réglages (Paramètres > Configurer les paramètres > Nexus System)

| Réglage                       | Portée      | Valeurs                                                                |
| ----------------------------- | ----------- | ---------------------------------------------------------------------- |
| Langue / Language (Nexus)     | utilisateur | Automatique · Français · English (rechargement)                        |
| Activer le dispositif NEXUS   | monde       | oui / non : non = module NEXUS masqué pour tous, jeu aux dés seulement |
| Module NEXUS côté joueurs     | monde       | Toujours visible · Seulement quand un test est armé                    |
| Durée de l'animation NEXUS    | monde       | Courte 1,5 s · Normale 3 s · Longue 5 s                                |
| Résultat NEXUS dans le chat   | monde       | Public · MJ et lanceur seulement · Aucun message                       |
| Position du module NEXUS      | utilisateur | En bas à gauche · En bas à droite                                      |
| Animation du dispositif NEXUS | utilisateur | Toujours · Automatique · Jamais                                        |

## Objets

Onglet **Objets → Créer un objet**, type _Objet_. La fiche reprend la charte NEXUS : image, nom, quantité (entier ≥ 0, 1 par défaut) et description (texte simple, retours à la ligne conservés).

- ⚙ ouvre l'édition ; un clic sur l'image ouvre le sélecteur d'images de Foundry (image par défaut : le sac de Foundry).
- Un **Propriétaire** peut modifier l'objet ; un **Observateur** le consulte en lecture seule.
- L'enregistrement n'envoie que les champs modifiés.

**Inventaire** : section repliable sous la fiche de personnage (l'état replié est gardé par navigateur). Elle liste les objets du personnage : miniature, nom, quantité. Un clic sur le nom ouvre la fiche de l'objet. Pour le propriétaire et le MJ :

- glisser un objet depuis l'onglet Objets ou un compendium sur la fiche l'ajoute (copie) ;
- **+** crée un « Nouvel objet » et ouvre sa fiche ;
- **−** / **+** ajustent la quantité (jamais sous 0) ;
- 🗑 puis ✓ (dans les 3 s) retire l'objet ;
- les lignes se réordonnent par glisser-déposer.

Un observateur voit la liste en lecture seule.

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
src/foundry/     modèles character et object, fiches, fenêtre catalogue, module NEXUS (HUD), service de jet
src/ui/          composants React
src/styles/      thème CSS (variables --nx-*, tout sous .nexus)
scripts/         outillage (jonction Foundry, archive zip)
```

## Décisions techniques

- **Boilerplate** : [Nyukhu/fvtt-ts-react-boilerplate](https://github.com/Nyukhu/fvtt-ts-react-boilerplate) (MIT, notice conservée dans `LICENSE-boilerplate.txt`), modernisé : React 19, Vite 7, Vitest 4, fvtt-types 14 beta ; type Item et Sass retirés.
- **Langue** : français et anglais (`lang/fr.json`, `lang/en.json`). Réglage par utilisateur **Langue / Language (Nexus)** : Automatique (langue de Foundry ; anglais si ce n'est pas le français), Français ou English. Les données du domaine (attributs, archétypes, résultats) restent écrites en français dans `src/domain/` ; leur traduction anglaise est dans `en.json` sous `NEXUS.Data`. Les messages de chat NEXUS sont réécrits dans la langue de chaque lecteur.
- **Types** : `fvtt-types` 14 est en beta et peut être en retard sur l'API v14 ; les écarts seront signalés ici plutôt que contournés par `any`.
- React et ReactDOM sont embarqués dans `dist/system.mjs` (Foundry ne résout pas les imports npm).

## Installation dans Foundry (lien de manifeste)

Dans Foundry VTT : **Game Systems › Install System**, coller dans « Manifest URL » :

```text
https://github.com/HalTorns/Holysheet-Nexus-System/releases/latest/download/system.json
```

Publier une version : mettre à jour `version` dans `public/system.json`, puis créer une release GitHub
avec le tag `v<version>`. Le workflow `Release` construit le zip et attache `system.json` et le zip à la release.
