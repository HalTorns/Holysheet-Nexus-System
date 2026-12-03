# Plan — Étape 2 : référentiel, profil, fiche et catalogue

Contrat des §3 à §7 de `docs/NEXUS_FOUNDRY_SPEC.md` (étapes 2 et 3 du §13). Moteur D100, dispositif NEXUS et flux MJ → joueur sont hors périmètre.

## But

Un personnage Nexus dont l'archétype et la spécialisation se déduisent automatiquement de cinq attributs en permutation 1-5, affiché sur une fiche conforme à la charte, éditable par son propriétaire, avec un catalogue des 30 spécialisations.

## Approche

- `src/domain/` (pur, sans Foundry) : `attributes.ts` (ATTRIBUTES, maîtrises, `validateAttributes`, classement, `moveAttribute`), `archetypes.ts` (ARCHETYPES : 10 × 3, textes de la spec, aucun talent), `character-profile.ts` (`resolveCharacterProfile`).
- Modèle `CharacterData` : `age`, `origin`, `attributes` (5 entiers bornés 1-5, initial FOR 5 / DEX 4 / INT 3 / CHA 2 / END 1) ; `validateJoint` refuse toute source sans permutation exacte (création et mise à jour, Foundry l'appelle sur la source fusionnée) ; getter `profile` dérivé, jamais persisté ; `_preCreate` met un portrait neutre à l'Actor et au jeton prototype, chacun seulement s'il n'a pas d'image fournie.
- Fiche `ActorSheetV2` + React (`ReactHost` partagé avec le catalogue) :
  - consultation : portrait, nom, âge · origine, cartes archétype et spécialisation, radar SVG (5 axes horaires depuis le haut, pentagones 1-5, rayon ∝ maîtrise, infobulles `<title>`, liste textuelle masquée pour lecteurs d'écran) ;
  - édition via ⚙ (propriétaires seulement) : nom, âge, origine, portrait (FilePicker natif, gardé dans le brouillon jusqu'à Enregistrer), classement par boutons ↑/↓ et Alt + flèches (annonce `aria-live`), aperçu du profil ;
  - enregistrement : une seule `actor.update` ne contenant que les champs modifiés depuis l'ouverture (les cinq rangs toujours ensemble) ; si l'un d'eux a aussi changé côté Actor entre-temps, refus avec avertissement (pas d'écrasement) ; sessions d'édition identifiées (`src/ui/edit-session.ts`, transitions pures testées) : formulaire gelé pendant l'enregistrement, double clic ignoré, réponse tardive du FilePicker ou de l'update ignorée si la session a changé ; pas de `<form>` imbriqué dans le formulaire de la fiche Foundry ;
  - lecture seule pour les non-propriétaires (`isEditable`).
- Catalogue : `ApplicationV2` unique, ouvert depuis le pied de l'onglet Acteurs, l'icône de la fiche ou `game.nexus.openCatalog()` ; recherche insensible aux accents, filtres archétype et dominant ; lit `ARCHETYPES`.
- Charte `--nx-*`, tout sous `.nexus`, grille qui s'empile sous 640 px (container query).
- `system.json` 0.2.0, `verified` 14.371.

## Hors périmètre

Seuil, D100, NEXUS, demandes MJ, chat ; glisser-déposer (facultatif dans la spec) ; assets définitifs (liste dans le README).

## Vérification

- `npm run typecheck && npm run lint && npm run format:check && npm test && npm run build` → OK ; tests : 120 permutations (12/archétype, 4/spécialisation), échanges 3↔4 et 4↔5, rejets (absent, inconnu, non entier, hors bornes, doublon, chaîne, null), unicité des IDs, dominants cohérents, absence de « talent », `moveAttribute`, filtres du catalogue, `diffDraft` (champs modifiés, conflits, ordre des clés), transitions de session (sélecteur obsolète, gel pendant l'enregistrement, fin de la bonne session).
- Foundry 14.371 (fait le 2026-12-03 via le navigateur intégré) : Lyra Kess FOR4/DEX5/INT1/CHA3/END2 → Mercenaire / Duelliste ; FOR↔DEX → Assaillant ; sauvegarde depuis l'éditeur persistée après F5 ; doublon refusé en mise à jour partielle et en création ; nouvel Actor avec portrait neutre et profil par défaut ; joueur Observateur : lecture seule, mise à jour refusée par le serveur ; joueur Propriétaire : éditable ; catalogue 10 groupes / 30 lignes, recherche « medecin » → Médecin ; fiche étroite empilée.

## Risques

- fvtt-types 14 beta : deux conversions `as Attributes` sur `system.attributes` (type `number` côté schéma, permutation garantie par `validateJoint`).
- Conflit d'édition : détecté champ par champ, mais l'utilisateur doit annuler et recommencer (pas de fusion assistée).
