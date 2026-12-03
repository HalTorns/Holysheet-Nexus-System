# Nexus System (Holysheet-Nexus-System)

Brief : `docs/BRIEF.md` · Plan : `docs/PLAN.md` · Journal de review : `docs/PLAN-REVIEW-LOG.md`

## Projet

Système Foundry VTT **natif** (id `nexus`, cible V14, installé : 14.371, exe `%LOCALAPPDATA%\Programs\Foundry Virtual Tabletop` — pas celui de Program Files, resté en 14.365). Source de vérité des règles : `docs/NEXUS_FOUNDRY_SPEC.md` (ne pas inventer de règles, **aucun talent signature**).

Stack : TypeScript strict · React 19 · Vite 7 (lib ESM, un seul `dist/system.mjs`) · Vitest · fvtt-types 14 (beta) · ESLint + Prettier. Basé sur `Nyukhu/fvtt-ts-react-boilerplate` (MIT, voir `LICENSE-boilerplate.txt`).

Structure : `src/domain/` (règles pures, testées, sans global Foundry) · `src/foundry/` (modèles, fiches, applications, services) · `src/ui/` (composants React) · `src/styles/theme.css` (tokens `--nx-*`, tout sous `.nexus`) · `public/` (`system.json`, `lang/fr.json`, copiés tels quels dans `dist/`).

`dist/` **est** le paquet Foundry (system.json à sa racine) ; `<User Data>/Data/systems/nexus` est une jonction vers `dist/` (`npm run link`).

- Dev : `npm run dev` (build en watch, puis F5 dans Foundry)
- Build : `npm run build`
- Test : `npm test` · Typecheck : `npm run typecheck`
- Lint : `npm run lint` · Format : `npm run format:check`
- Preuve avant commit : `npm run typecheck && npm run lint && npm run format:check && npm test && npm run build`

## Mode de travail : claudex

<!-- claudex:start -->

Claude est le **contrôleur**, Codex l'**exécutant**. But : qualité maximale pour un minimum de tokens Claude.

| Rôle                                | Qui                   | Outil                                         |
| ----------------------------------- | --------------------- | --------------------------------------------- |
| Cadrage, plan, arbitrage, décisions | Claude                | session courante                              |
| Review indépendante du plan         | Codex                 | `claudex-loop`                                |
| Implémentation (work orders bornés) | Codex                 | `claudex-loop builder=codex` / `codex-build`  |
| Inspection finale, validation       | Claude                | session courante (diff + commandes de preuve) |
| Second avis ponctuel / déblocage    | selon `claudex-route` | `claudex-route`                               |

Règles d'économie :

- Claude ne réécrit pas ce que Codex peut faire : il rédige un **work order** précis (fichiers, critères d'acceptation, commandes de preuve) et délègue.
- Claude lit les diffs et les résultats de tests, pas des fichiers entiers sans raison.
- Rounds de review bornés (3 par défaut). Si Codex et Claude divergent après 2 allers-retours, Claude tranche et note la décision dans le journal.
- Tâches triviales (typo, renommage, 1 fichier) : faites directement, sans boucle.
- Chaque tâche finit par les commandes de preuve vertes avant commit.

<!-- claudex:end -->

## Conventions

- Commits petits et descriptifs ; une fonctionnalité du plan = une branche/PR quand le projet grossit.
- Ne jamais committer de secrets : `.env` est ignoré, documenter les variables dans `.env.example`.
