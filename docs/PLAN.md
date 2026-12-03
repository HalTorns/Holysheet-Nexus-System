# Plan — Étape 3 : résolution NEXUS complète

Contrat des §8 à §12 de `docs/NEXUS_FOUNDRY_SPEC.md` (étapes 4 à 6 du §13). Le plan de l'étape 2 reste dans l'historique git.

## But

Le MJ lance un jet NEXUS depuis un panneau dédié. Le joueur propriétaire l'active dans sa propre fenêtre. Un seul client MJ tire le D100, le persiste et publie un résultat public minimal. Un dispositif SVG animé révèle ce résultat, puis un message NEXUS est posté dans le chat. Les valeurs privées (seuil, D100) n'apparaissent jamais dans l'interface joueur, le chat ou le socket.

## Approche

- **Moteur pur** `src/domain/nexus-engine.ts` :
  - `calculateThreshold` : maîtrise × 10, +10 archétype, +10 spécialisation (qui exige l'archétype) ; seuil de 10 à 70 ;
  - `resolveOutcome` : critiques fixes 1–10 et 91–100, réussite ≤ seuil, compromis ≤ seuil + 10, échec au-delà ;
  - `outcomeDistribution` : calculée à partir de `resolveOutcome` ;
  - `OUTCOME_INFO` : cellules, couleur, libellé et effet de chaque résultat.
- **Dispositif** `src/ui/NexusDevice.tsx` :
  - SVG : boîtier hexagonal, 5 cellules à 72°, noyau ;
  - phases `idle`, `waiting` (clignotement irrégulier), `result` (verrouillage horaire, 5 × 480 ms) ;
  - `prefers-reduced-motion` ou `instant` : révélation immédiate ;
  - minuteurs nettoyés au démontage ; le noyau affiche le nombre de cellules, jamais le D100.
- **Données** `src/foundry/services/` :
  - `NexusRequest` (privé) dans les flags d'un JournalEntry « NEXUS — demandes (MJ) » sans droits joueurs, créé par le MJ actif ;
  - `PublicRequest` (sans seuil, D100 ni maîtrise ; résultat seulement une fois résolu) dans les flags du User destinataire, écrits par le MJ ;
  - socket `system.nexus` : `{type:"open", userId, requestId}` uniquement.
- **Autorité** :
  - création réservée au MJ actif ; résolution réservée au MJ créateur (`gmId`) ;
  - le joueur active en écrivant `flags.nexus.activations.<id>` sur **son propre** User ; le serveur refuse l'écriture sur un autre User ;
  - le hook `updateUser` du MJ reçoit l'auteur `userId` attribué par le serveur ; l'activation n'est traitée que si cet auteur est le User modifié ;
  - `handleActivation` : verrou `inFlight` par ID, relecture de l'état persisté, `activationError` (auteur = destinataire et toujours propriétaire), refus si non `pending` (une demande `resolved` est republiée telle quelle), passage à `resolving`, `Roll("1d100")`, persistance, publication, puis chat ;
  - `resumeActivations` au `ready` du MJ créateur : livre d'abord les résultats déjà tirés dont la publication ou le chat a été interrompu (vue publique républiée, chat posté s'il manque, sans nouveau tirage), puis traite les activations restées en attente ;
  - annulation : réservée au MJ créateur (ou à un autre MJ si le créateur est hors ligne), sous le même verrou que la résolution ;
  - erreurs de résolution signalées au MJ (notification), jamais avalées ;
  - pas de bascule automatique vers un autre MJ ; une demande bloquée en `resolving` s'annule à la main.
- **Panneau MJ** (`NexusGMPanel`, `ApplicationV2` via `ReactApplication`) :
  - personnage, destinataire (joueurs propriétaires), action, attribut (maîtrise lue sur l'Actor), cases archétype et spécialisation (décocher l'archétype décoche la spécialisation) ;
  - seuil et distribution calculés, sans saisie du seuil ;
  - liste des demandes, avec annulation des demandes en cours ;
  - prévisualisation déterministe des 5 résultats.
- **Fenêtre joueur** (`NexusPlayerDialog`, une par demande) :
  - action, attribut, domaines, bouton « Activer le NEXUS » (désactivé si le MJ créateur est hors ligne, double clic ignoré) ;
  - au chargement, rouvre les demandes non vues ; une demande terminée et fermée est marquée vue.
- **Chat** : posté après la durée de révélation du dispositif (`REVEAL_MS`, 2,4 s) et une seule fois par demande (recherche par `flags.nexus.requestId`) ; `ChatMessage.create` avec un contenu HTML échappé (attribut, action, cellules colorées, libellé, effet) et `flags.nexus.{requestId,outcome}` ; pas de `Roll.toMessage`.
- **Archive** : `npm run package` produit `build/nexus-<version>.zip` (contenu de `dist/` à la racine), écrit par `scripts/package-zip.mjs` sans dépendance ; version 0.3.0.
- **Correctif hérité** (PR #3, fusionnée dans cette branche) : `window-content` défilante et focusable au clavier.

## Hors périmètre

Son ; habillage graphique définitif du dispositif (placeholder, asset listé dans le README) ; chiffrement des données privées ; nettoyage automatique des anciennes demandes.

## Vérification

- `npm run typecheck && npm run lint && npm run format:check && npm test && npm run build && npm run package` → OK.
- Tests unitaires :
  - les 7 seuils, les bonus et le rejet d'une spécialisation sans archétype ;
  - les 700 couples D100 × seuil, avec les bornes 1, 10, 11, 90, 91, 100 et les limites réussite/compromis ;
  - les distributions du tableau de la spec ;
  - la correspondance résultat → cellules et couleur ;
  - `toPublic` (aucun champ privé) et `activationError`.
- Foundry 14.371, MJ et joueur dans deux contextes Playwright isolés (Edge) :
  - seuil affiché, cases liées, distribution ;
  - socket limité aux identifiants ; flags joueur sans seuil ni D100 ;
  - double clic : un seul tirage et un seul message ; activation répétée : même D100, aucun message ;
  - chat sans D100, sans `rolls`, HTML échappé ;
  - annulation ;
  - activation après retrait de la propriété : rejetée ;
  - écriture sur le User d'un autre : refusée par le serveur ;
  - MJ hors ligne : bouton désactivé, puis résolution après reconnexion ;
  - reconnexion du joueur : résultat réaffiché, même D100, aucun message ;
  - fiche mise à jour à distance ;
  - prévisualisation des 5 résultats : 1 à 5 cellules, environ 2,5 s ; révélation immédiate en mouvement réduit ;
  - le chat arrive environ 2,4 s après le résultat ; après une coupure simulée (résultat persisté mais ni publié ni posté), le redémarrage du MJ livre le résultat et un seul message, avec le même D100 ; un second redémarrage n'ajoute rien ;
  - aucune erreur console.

## Risques

- **Confidentialité** : mesurée sur 14.371, un joueur peut lire le JournalEntry MJ en console. Aucun stockage natif n'est privé (JournalEntry, Setting et compendium testés). **Limite acceptée par HalTorns le 2026-12-03** (« J'accepte que seuil et D100 soient lisibles en console par un joueur. ») : valeurs absentes de l'interface joueur et des messages publics ; limite documentée dans le README.
- Un joueur peut réécrire sa propre vue publique dans ses flags. L'effet reste local à son écran : le résultat qui fait foi est l'enregistrement MJ et le message de chat posté par le MJ.
- Une activation rejetée laisse la fenêtre du joueur en attente ; le MJ voit l'avertissement en console et peut annuler la demande.
