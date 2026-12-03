# Plan — Module de jet NEXUS permanent (refonte du flux de l'étape 3)

Décision de HalTorns (2026-12-03) : remplacer le flux « demande MJ → fenêtre joueur ciblée » par un module NEXUS affiché en permanence. Spec mise à jour : `docs/NEXUS_FOUNDRY_SPEC.md` §8 (bonus indépendants) et §10 (nouveau flux). Le plan de l'étape 3 reste dans l'historique git.

## But

Le MJ règle et arme un jet dans un module visible par tous. Le premier qui clique sur « Lancer le test » le lance, avec son propre personnage. Le dispositif révèle le résultat chez tout le monde, puis un message NEXUS arrive dans le chat. Le MJ réarme pour le jet suivant.

## Décisions (HalTorns)

- « Talent » = spécialisation (pas de talents signatures).
- Archétype et spécialisation sont des bonus **indépendants** de +10 chacun, maximum 70 : `calculateThreshold` ne refuse plus la spécialisation seule.
- Le jet se base sur le personnage assigné du lanceur (joueur) ou sur le jeton contrôlé (MJ). Aucune vérification de compatibilité : si le MJ a coché, c'est appliqué.
- Un seul lanceur par armement : le premier gagne, puis le bouton est grisé pour tous jusqu'au réarmement. Pas de jet réservé à un joueur. Pas de champ « action ». L'animation est visible par tous. Le module est en bas à gauche, repliable.
- Confidentialité : seuil et D100 lisibles en console par un joueur, limite acceptée.

## Approche

- `src/foundry/services/hud-state.ts` (pur, testé) : `HudState` (réglage, `armId`, `armed`, `gmId`, `rolling`, `result` public sans seuil ni D100) et ses transitions `editSetup`, `arm`, `disarm`, `launchError`, `startRoll`, `finishRoll`. `finishRoll` ignore le résultat d'un armement remplacé.
- **État public** : réglage monde `nexus.hud`. Seul le MJ peut l'écrire, puisque Foundry réserve l'écriture des réglages monde aux MJ. Son `onChange` rafraîchit tous les modules. Les écritures du MJ sont sérialisées (`mutateHud`) : chacune relit l'état après la précédente.
- **Lancement** :
  - un joueur écrit `flags.nexus.launch = {armId, at}` sur son propre User ; le hook `updateUser` du MJ reçoit l'auteur attribué par le serveur ;
  - le MJ qui lance appelle directement `onLaunch` ;
  - le MJ qui a armé (`gmId`) traite le lancement sous un verrou par armement. Il relit l'état, refuse si ce n'est pas armé ou si l'armement est périmé, et vérifie que l'auteur possède le personnage.
  - Ensuite il écrit l'instantané privé (statut `resolving`), désarme (`startRoll`), tire `Roll("1d100")`, persiste `resolved`, publie `finishRoll`, attend `REVEAL_MS`, poste le chat et marque `chatPosted`.
- **Reprise** au `ready` du MJ qui a armé :
  - un jet `resolved` non publié est publié, et le chat manquant est posté (sans relancer le dé) ;
  - si le jet est encore armé, le plus ancien lancement en attente est traité ;
  - un jet coupé avant le tirage est signalé au MJ, qui réarme (§10).
- **Module** `src/ui/NexusHud.tsx`, monté par `src/foundry/hud.ts` avant `#players` :
  - le MJ actif a les contrôles de réglage, Armer/Réarmer, Désarmer, les seuils par personnage, puis le D100 et le seuil du jet ;
  - les joueurs voient le réglage en lecture seule ;
  - tous ont le dispositif (`instant` si le résultat était déjà connu au chargement), le bouton « Lancer le test (personnage) » et une explication quand il est désactivé ;
  - la prévisualisation des 5 résultats est réservée au MJ ;
  - l'état replié est un réglage client.
- **Suppressions** : panneau MJ, fenêtre joueur, vue publique dans les flags User, socket `open` (le manifeste garde `socket: true`).
- Version 0.4.0.

## Hors périmètre

Jet réservé à un joueur ; champ action ; son ; habillage définitif du dispositif ; déplacement libre du module.

## Vérification

- `npm run typecheck && npm run lint && npm run format:check && npm test && npm run build && npm run package` → OK.
- Tests unitaires : bonus indépendants (spécialisation seule = maîtrise × 10 + 10) ; transitions du HUD (le premier lancement gagne, armement périmé refusé, réglage modifié sans réarmement, résultat d'un armement remplacé ignoré).
- Foundry 14.371, avec MJ, Joueur et Joueur2 dans 3 contextes Playwright isolés :
  - module placé en bas à gauche ;
  - réglage MJ DEX + spécialisation seule : seuils affichés au MJ ; joueurs en lecture seule ;
  - armement : boutons actifs chez les 2 joueurs ;
  - clic simultané des 2 joueurs : un seul jet et un seul message ; le résultat (cellules, libellé) est identique dans les 3 modules ;
  - bouton grisé pour tous ensuite ; D100 et seuil visibles par le MJ seulement ; réglage public sans seuil ni D100 ; chat sans D100 ni `rolls` ;
  - rechargement d'un joueur : résultat affiché immédiatement ;
  - réarmement : dispositif remis à zéro, réglage conservé ;
  - MJ hors ligne : bouton grisé avec explication, puis réactivé à son retour ;
  - joueur sans personnage : bouton grisé avec explication ;
  - module repliable ;
  - aucune erreur console.
