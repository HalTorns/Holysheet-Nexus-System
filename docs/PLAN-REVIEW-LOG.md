# Journal de review (append-only)

## Étape 1 — socle (2026-12-03)

Rôles : hôte/constructeur = Claude Code ; inspecteur = Codex CLI 0.165.0 (`--model gpt-6-astra`, le modèle par défaut de la config Codex, `gpt-6.2-sol`, est refusé avec un compte ChatGPT) + relecture Claude indépendante (sous-agent, lecture seule). Base : `c3dd027`. Budget : 2 rounds.

### Round 1

**Codex — REVISE**

- NX-001 (medium) `character-sheet.ts` : `close()` démonte React avant `super.close()` ; un rendu en attente dans la file de Foundry peut recréer une racine sur l'élément retiré → fiche vide à la réouverture. → **Accepté** : démontage déplacé dans `_onClose` (exécuté dans la file sérialisée, après l'animation).
- NX-002 (medium) `link-foundry.mjs` : succès silencieux si `systems/nexus` existe déjà avec une autre cible, une cible cassée ou un vrai dossier. → **Accepté** : succès seulement si la jonction résout vers `dist/`, sinon code 1 + diagnostic, sans rien supprimer.

**Claude — APPROVED (avec remarques)**

- medium : même constat que NX-001 → corrigé.
- low : jonction vers une autre cible masquée → corrigé avec NX-002.
- low : `define NODE_ENV=production` appliqué aussi à Vitest → **accepté** : appliqué au build seulement.
- low : `PLAN-REVIEW-LOG.md` référencé mais absent → **accepté** (ce fichier). `.env.example` : référence générique du template, conservée (aucune variable d'environnement requise ; `FOUNDRY_DATA` documentée dans le README).
- low : commentaire inexact dans `i18n.ts` → corrigé.

Preuves après corrections : typecheck, lint, format, test, build OK ; `npm run link` testé sur 4 cas (déjà relié, autre cible, vrai dossier, création) ; dans Foundry 14.365, fermeture pendant une mise à jour puis réouverture → fiche affichée et à jour, aucune erreur console.

### Round 2

**Codex — REVISE**

- NX-003 (medium) : formatage supposé non conforme (`vite.config.ts:8`, tableaux de README/CLAUDE.md), constat statique sans exécution. → **Rejeté** : `npm run format:check` avec le Prettier verrouillé du projet passe sur ce même état (« All matched files use Prettier code style! ») ; la coupure de ligne est produite par Prettier lui-même. Corrections NX-001/NX-002 : non contestées.

**Claude — APPROVED** : NX-001, NX-002, `define` conditionnel, commentaire i18n et CI vérifiés contre la source Foundry 14.365 installée ; aucun défaut restant.

Budget de 2 rounds atteint. Aucun constat ouvert. Preuve finale : `npm run typecheck && npm run lint && npm run format:check && npm test && npm run build` → OK.

## Étape 2 — référentiel, profil, fiche, catalogue (2026-12-03)

Rôles : constructeur = Claude Code ; inspecteurs = Codex CLI 0.165.0 (`--model gpt-6-astra`) + sous-agent Claude en lecture seule. Base : `767e03a`. Budget : 2 rounds. Foundry de test : 14.371 (exe AppData).

### Round 1

**Codex : REVISE**

- NEXUS-001 (medium) : le brouillon d'édition renvoyait tous les champs et pouvait écraser une mise à jour distante. **Accepté** : seuls les champs modifiés sont envoyés, et un conflit sur un champ modifié bloque l'enregistrement (`diffDraft`, testé, vérifié en jeu).
- NEXUS-002 (medium) : le portrait était enregistré immédiatement, même après « Annuler ». **Accepté** : le portrait reste dans le brouillon, et un callback du FilePicker arrivé après annulation est ignoré.

**Claude : APPROVED (avec remarques)**

- medium : portrait (identique à NEXUS-002), corrigé.
- low : le jeton prototype gardait l'icône par défaut. **Accepté** : il reçoit aussi le portrait neutre (vérifié en jeu).
- low : le `<form>` React était imbriqué dans le `<form>` de la fiche Foundry, ce qui déclenchait un second update. **Accepté** : remplacé par une `div`. Vérifié en jeu : un seul `updateActor`.
- low : brouillon figé (identique à NEXUS-001), corrigé.
- low : le changement de rang au clavier n'était pas annoncé. **Accepté** : ajout d'une région `aria-live`.
- low : les infobulles du radar ne fonctionnaient qu'à la souris. **Reporté** : la liste textuelle masquée couvre les lecteurs d'écran, et le mode édition affiche les rangs en clair.

Preuves : typecheck, lint, format, build OK ; 27 tests ; recette Foundry 14.371 rejouée (conflit bloqué, enregistrement de l'origine seule, portrait neutre du jeton, aucune nouvelle erreur console).

### Round 2

**Codex : REVISE**

- NEXUS-003 (medium) : un jeton fourni explicitement était écrasé par le portrait neutre. **Accepté** : le portrait et le jeton sont complétés séparément, seulement quand ils ont l'icône par défaut. Vérifié en jeu sur 3 cas : sans image, jeton personnalisé, portrait personnalisé.
- NEXUS-004 (medium) : le FilePicker d'une session annulée pouvait écrire dans la session suivante. **Accepté** : chaque session porte un identifiant, et la réponse n'est appliquée qu'à la session qui a ouvert le sélecteur.
- NEXUS-005 (medium) : un update encore en cours pouvait écraser des modifications plus récentes, et un double clic envoyait 2 updates. **Accepté** : formulaire gelé (`fieldset disabled`) pendant l'enregistrement, garde synchrone contre le double clic, fin d'enregistrement limitée à sa session. Transitions extraites dans `edit-session.ts` et testées. Vérifié en jeu : 2 clics, 1 seul `updateActor`.

**Claude : APPROVED** : les corrections du round 1 sont validées ; un constat low, identique à NEXUS-003, est corrigé.

Budget de 2 rounds atteint. **Les corrections NEXUS-003 à 005 ont été faites après le round 2 : elles n'ont été relues ni par Codex ni par un nouvel agent.** Elles sont couvertes par 30 tests (tous verts) et par la recette Foundry 14.371. Preuve finale : typecheck, lint, format, test, build OK.

## Étape 3 — résolution NEXUS complète (2026-12-03)

Rôles : constructeur = Claude Code ; inspecteurs = Codex CLI (`--model gpt-6-astra`) + sous-agent Claude en lecture seule. Base : `de56d33` (le diff inclut le correctif de défilement de la PR #3, fusionné dans la branche). Budget : 2 rounds. Foundry de test : 14.371, MJ + joueur dans 2 contextes Playwright isolés.

### Round 1

**Codex : REVISE**

- NEXUS-001 (high) : seuil et D100 en clair dans un JournalEntry lisible en console par un joueur, contraire au §10 (« stockage réellement réservé au MJ »). **Accepté par HalTorns le 2026-12-03** (« J'accepte que seuil et D100 soient lisibles en console par un joueur. »). Mesuré sur 14.371 : aucun stockage natif n'est privé (JournalEntry, Setting, compendium). Le seuil se déduit de toute façon des données visibles par le joueur. Les valeurs restent hors de l'interface joueur, du chat et du socket. Parade possible : chiffrement avec une clé détenue par le MJ.
- NEXUS-002 (high) : un résultat persisté mais ni publié ni posté (coupure du MJ) n'était jamais livré ; un chat en échec n'était jamais retenté. **Accepté** : `deliver` (publication, puis chat seulement s'il manque, repéré par `flags.nexus.requestId`) ; au `ready`, le MJ créateur réconcilie ses demandes terminées. Vérifié en jeu : coupure simulée → 1 message, même D100 ; second redémarrage → rien.
- NEXUS-003 (high) : course entre annulation et résolution ; aucun contrôle d'autorité sur l'annulation. **Accepté** : même verrou `inFlight` ; annulation réservée au MJ créateur (ou à un autre MJ s'il est hors ligne : rien ne peut alors résoudre) ; bouton masqué sinon.
- NEXUS-004 (medium) : le chat révélait le résultat avant la fin de l'animation. **Accepté** : le chat attend `REVEAL_MS` (2,4 s, valeur partagée avec le dispositif). Mesuré : 2 423 ms après le résultat.

**Claude : REVISE**

- medium : annulation et résolution (identique à NEXUS-003), corrigé.
- low : promesses non gérées dans `handleActivation` et `resumeActivations`. **Accepté** : `onActivation` capture et notifie le MJ ; une erreur au `ready` n'interrompt plus le reste.
- low : un chat en échec n'était jamais reposté (identique à NEXUS-002), corrigé.
- low : `resumeActivations` suppose que l'auteur d'une activation est le User qui la porte. **Documenté** dans le code : un MJ assistant pourrait forger une activation (groupe de confiance, §10).
- low : `zlib.crc32` exige Node ≥ 22.2. **Accepté** : `engines` déclaré dans `package.json`.

Preuves après corrections : typecheck, lint, format, 41 tests, build OK ; scénarios Foundry rejoués (flux, cas limites, reprise) sans erreur console nouvelle.

### Round 2

**Codex : non exécuté.** Le compte ChatGPT a atteint sa limite d'usage pendant l'inspection (relance possible vers 14 h 57). Sur instruction de HalTorns, le round 2 se fait avec Claude seul.

**Claude (sous-agent, contexte neuf) : REVISE.** Il confirme que les corrections du round 1 sont valides : verrou tenu pendant l'attente du chat, aucune livraison d'une demande annulée, `canCancel`, `onActivation`.

- medium : le marqueur « chat posté » était déduit du journal de chat. Vider le chat faisait reposter tous les anciens résultats et rouvrir une fenêtre joueur par jet. **Accepté** :
  - `chatPosted` est persisté dans l'enregistrement MJ ;
  - la réconciliation s'appuie sur lui ;
  - un chat manquant est reposté sans attendre la révélation (le joueur a vu le résultat depuis longtemps) ;
  - le socket `open` ne rouvre plus une demande déjà vue.

  Vérifié en jeu : chat vidé puis rechargement du MJ → 0 message reposté, 0 fenêtre rouverte.
- low : la réconciliation ne prenait pas le verrou ; une activation concurrente pouvait poster 2 messages. **Accepté** : même verrou `inFlight`.
- low : une demande restée `resolving` laisse le joueur en attente. **Rejeté** : le §10 demande explicitement que le MJ l'annule à la main (« demander au MJ de l'annuler explicitement ») ; le panneau l'affiche avec un avertissement et un bouton Annuler. Pas de remise automatique en `pending`.
- Hors constat : la course très étroite entre deux MJ (un MJ annule pendant que le créateur se reconnecte) est acceptée pour un groupe de confiance (§10).

Note de migration : les enregistrements créés avant `chatPosted` (monde de test uniquement, la 0.3.0 étant la première version) ont été reconsidérés comme non livrés une fois. Aucun impact sur un monde neuf.

Preuves : typecheck, lint, format, 41 tests, build, archive OK ; scénarios Foundry 14.371 rejoués (flux complet, cas limites, reprise, chat vidé) sans nouvelle erreur console.

**Vérification des corrections du round 2 (sous-agent Claude, contexte neuf) : APPROVED.** Un constat low facultatif : la boucle de reprise utilisait un instantané pris avant ses `await`, ce qui pouvait donner un doublon de chat très improbable. **Accepté** : l'enregistrement est relu à chaque itération.

Budget de 2 rounds atteint. Aucun constat ouvert. Codex n'a relu ni le round 2 ni cette dernière correction (quota épuisé).

## Refonte — module de jet NEXUS permanent (2026-12-03)

Décision de HalTorns : le flux « demande MJ → fenêtre joueur » est remplacé par un module permanent. Le MJ règle et arme le jet ; le premier qui clique lance avec son personnage. Les bonus archétype et spécialisation deviennent indépendants. Base : `15df9dc`.

Rôles : constructeur = Claude Code ; inspecteur = sous-agent Claude en contexte neuf. **Codex n'a pas relu** : son quota est épuisé jusqu'en milieu d'après-midi, et HalTorns a demandé de passer en Claude seul.

### Relecture Claude : REVISE

- high : la vérification du lancement et le passage « en cours » étaient deux écritures séparées. Un réarmement intercalé laissait le HUD bloqué. **Accepté** : `startRoll(state, armId, …)` vérifie et désarme dans une seule transition `mutateHud`, avant l'instantané. Testé (unitaire + en jeu : réarmement immédiat après un clic → nouvel armement intact, 1 message, rien de bloqué).
- high : avec plusieurs MJ, deux écrivains du HUD pouvaient s'écraser et réarmer un jet en cours. **Accepté** : un seul écrivain, le MJ qui a armé tant qu'il est connecté, sinon le MJ actif (`canEditHud`). Non testé en jeu : le monde de test n'a qu'un MJ.
- medium : un MJ autre que celui qui a armé restait bloqué en attente après « Lancer ». **Accepté** : son bouton est grisé, et `launch()` lève une erreur explicite.
- medium : un lancement refusé (personnage non possédé) bloquait les autres joueurs. **Accepté** : le refus est mémorisé, puis le lancement suivant en attente est traité. Le bouton du joueur refusé se libère au bout de 5 s avec un avertissement. Testé en jeu.
- low : un message pouvait être doublé après une coupure entre le message et son marqueur. **Accepté** : on vérifie qu'aucun message ne porte déjà ce `requestId` avant de poster.
- low : l'avertissement « Jet interrompu » n'apparaissait qu'au rendu suivant. **Accepté** : le HUD est rafraîchi à la fin de chaque traitement.

Preuves : typecheck, lint, format, 43 tests, build OK. Foundry 14.371 avec MJ et 2 joueurs (3 contextes) : scénario complet rejoué, plus les scénarios de la relecture, sans erreur console hors des refus attendus. **Les corrections n'ont pas été relues par un second agent.**
