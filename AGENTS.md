# Nexus System (Holysheet-Nexus-System) — instructions pour Codex

Brief : `docs/BRIEF.md` · Plan : `docs/PLAN.md` · Journal : `docs/PLAN-REVIEW-LOG.md`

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

## Ton rôle (mode claudex)

Claude Code coordonne ce projet. Tu interviens comme :

- **Reviewer de plan** : lis `docs/PLAN.md` et le code concerné, renvoie des findings concrets et sourcés (fichier, ligne, scénario d'échec) et un verdict `APPROVED`, `REVISE` ou `BLOCKED`. Pas de reformulation cosmétique.
- **Builder** : implémente exactement le work order reçu. Reste dans son périmètre, ne change pas l'architecture ni les dépendances sans le signaler. Lance les commandes de preuve et rapporte leur sortie réelle.

Rapport final attendu, court : fichiers modifiés, commandes lancées + résultat, écarts au plan, points incertains.

## Règles

- Ne pas committer, pousser ou publier sauf si le work order le demande.
- Ne jamais committer de secrets ; utiliser `.env.example`.
- En cas d'ambiguïté bloquante, s'arrêter et poser la question plutôt que deviner.
