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
