# NEXUS — Spécification de développement Foundry VTT

> Version : 1.0 — socle de jeu | Cible : Foundry VTT V14 | Langue initiale : français

## 1. Mission de développement

Créer un **système de jeu Foundry VTT natif**, et non un module dépendant d'un autre système. NEXUS est le nom du moteur et de l'interface de résolution des actions d'un JDR de science-fiction narratif. Il ne représente ni un pouvoir, ni une énergie, ni un objet à posséder dans l'univers.

Le système doit être réellement installable et jouable dans Foundry. Il comporte une fiche de personnage minimaliste, un moteur de détermination automatique des profils, un catalogue des archétypes et spécialisations, et une interface NEXUS animée pour les résolutions demandées par le MJ.

Principes : aucune opération arithmétique manuelle en partie ; peu de jets ; données de référence centralisées ; règles séparées de la présentation ; réutilisation des fonctions natives de Foundry (Actors, permissions, portraits, tokens, chat, scènes).

### Consignes pour l'agent de développement

- Inspecter d'abord le dépôt existant et préserver ses conventions compatibles. Si le dépôt est vide, initialiser un système Foundry V14.
- Implémenter les fonctionnalités décrites, pas seulement des maquettes. Avancer par incréments compilables et testés.
- Utiliser des identifiants techniques stables en anglais, indépendants des libellés français.
- Ne pas inventer de règles supplémentaires. Signaler les limitations de l'API et les décisions techniques dans le README.
- Ne pas ajouter de talent signature : il est supprimé du modèle, de la fiche, du catalogue et du calcul.
- Les mini-descriptions des spécialisations sont descriptives : elles ne constituent pas des pouvoirs ni des exceptions aux règles.

## 2. Pile technique

- Foundry VTT V14, API `ApplicationV2` et `ActorSheetV2`.
- TypeScript strict, React (React 19 si compatible avec la base choisie), Vite et Vitest.
- SVG pour le radar et le dispositif NEXUS ; CSS avec variables de thème, styles isolés sous `.nexus`.
- Pas de Next.js, de serveur métier supplémentaire ni de base de données externe pour cette V1.
- Base communautaire facultative : [fvtt-ts-react-boilerplate](https://github.com/Nyukhu/fvtt-ts-react-boilerplate). Examiner les scripts, les dépendances, la licence et la compatibilité avec la version de Foundry installée avant de l'adopter. Les types communautaires peuvent être en retard sur l'API V14 ; ne pas contourner massivement le typage avec `any`.

### Structure suggérée

```text
nexus/
├── system.json
├── package.json
├── vite.config.ts
├── tsconfig.json
├── README.md
├── src/
│   ├── system.ts
│   ├── domain/
│   │   ├── attributes.ts
│   │   ├── archetypes.ts
│   │   ├── character-profile.ts
│   │   ├── nexus-engine.ts
│   │   └── nexus-engine.test.ts
│   ├── foundry/
│   │   ├── models/character.model.ts
│   │   ├── sheets/character-sheet.ts
│   │   ├── applications/gm-control.ts
│   │   ├── applications/player-dialog.ts
│   │   └── services/
│   │       ├── roll-request.service.ts
│   │       ├── socket.service.ts
│   │       └── chat.service.ts
│   ├── ui/
│   │   ├── CharacterSheet.tsx
│   │   ├── AttributeRadar.tsx
│   │   ├── AttributeEditor.tsx
│   │   ├── ArchetypeCatalog.tsx
│   │   ├── NexusDevice.tsx
│   │   ├── NexusGMPanel.tsx
│   │   └── NexusPlayerDialog.tsx
│   └── styles/theme.css
├── lang/fr.json
├── assets/
└── dist/
```

Cette structure est indicative. Adapter les noms au boilerplate retenu. Le manifeste doit pointer exactement vers les fichiers compilés réellement produits.

## 3. Attributs et maîtrise

| ID | Attribut | Description courte |
|---|---|---|
| FOR | Force | Puissance physique et manipulation de charges. |
| DEX | Dextérité | Précision, agilité et réflexes. |
| INT | Intelligence | Raisonnement, sciences et technologies. |
| CHA | Charisme | Influence, négociation et commandement. |
| END | Endurance | Résistance, concentration et persévérance. |

| Valeur | Maîtrise | Seuil de base D100 |
|---:|---|---:|
| 1 | Faible | 10 |
| 2 | Fragile | 20 |
| 3 | Compétent | 30 |
| 4 | Fort | 40 |
| 5 | Dominant | 50 |

Les cinq valeurs forment une permutation exacte de `[1, 2, 3, 4, 5]`. Aucune égalité, aucun point libre, aucun niveau supplémentaire. Une modification se fait par échange de rangs ou réorganisation du classement, dans une seule mise à jour atomique de l'Actor.

## 4. Archétypes : référentiel des dix combinaisons

Les trois attributs les plus élevés (5, 4, 3) déterminent l'archétype, indépendamment de leur ordre. Le rang 5 détermine ensuite la spécialisation. Les rangs 4 et 3 sont interchangeables pour ce calcul.

| ID | Combinaison | Archétype | Mini-description |
|---|---|---|---|
| armorer | FOR · DEX · INT | Armurier | Maîtrise des armes, de leur maniement et de leur adaptation. |
| mercenary | FOR · DEX · CHA | Mercenaire | Combattant professionnel, habitué aux missions à risque. |
| brawler | FOR · DEX · END | Bagarreur | Spécialiste des affrontements physiques et du corps-à-corps. |
| strategist | FOR · INT · CHA | Stratège | Coordonne les opérations, anticipe et dirige son équipe. |
| mechanic | FOR · INT · END | Mécano | Entretient, répare et adapte les machines et les vaisseaux. |
| protector | FOR · CHA · END | Protecteur | Assure la sécurité et la cohésion de ses compagnons. |
| ghost | DEX · INT · CHA | Fantôme | Excelle dans l'infiltration, l'espionnage et la dissimulation. |
| tech | DEX · INT · END | Techno | Maîtrise les systèmes informatiques et électroniques. |
| wanderer | DEX · CHA · END | Vagabond | Explore l'inconnu et se débrouille loin des territoires familiers. |
| lab_rat | INT · CHA · END | Rat de labo | Étudie le vivant, les sciences et les phénomènes inconnus. |

Un archétype ne verrouille aucune action. Il indique les domaines dans lesquels le personnage est particulièrement compétent.

## 5. Spécialisations : référentiel complet

Les descriptions suivantes remplacent entièrement les anciens talents signatures. Elles servent à la fiche et à guider le MJ dans l'appréciation de la compatibilité d'une action. Chaque spécialisation appartient à un seul archétype et correspond à l'un des trois attributs du trio.

| Archétype | Dominant | ID | Spécialisation | Mini-description |
|---|---|---|---|---|
| Armurier | FOR | gunner | Artilleur | Manie les armements lourds et les équipements imposants. |
| Armurier | DEX | marksman | Tireur d'élite | Excelle dans les tirs précis et l'observation des cibles. |
| Armurier | INT | weapons_designer | Concepteur | Conçoit, entretient et adapte les systèmes d'armement. |
| Mercenaire | FOR | assault | Assaillant | Prend l'initiative dans les confrontations et les passages difficiles. |
| Mercenaire | DEX | duelist | Duelliste | Privilégie la mobilité, les esquives et les affrontements individuels. |
| Mercenaire | CHA | bounty_hunter | Chasseur de primes | Recherche des individus et mobilise ses contacts professionnels. |
| Bagarreur | FOR | colossus | Colosse | S'appuie sur sa puissance pour surmonter les obstacles physiques. |
| Bagarreur | DEX | pugilist | Pugiliste | Maîtrise les mouvements et les techniques de combat rapproché. |
| Bagarreur | END | unyielding | Inébranlable | Persévère malgré les efforts prolongés et les conditions éprouvantes. |
| Stratège | FOR | field_officer | Officier de terrain | Conduit son équipe au cœur des opérations. |
| Stratège | INT | tactician | Tacticien | Analyse les situations complexes et anticipe les menaces. |
| Stratège | CHA | commander | Commandant | Organise ses alliés et dirige les actions collectives. |
| Mécano | FOR | machinist | Machiniste | Intervient sur les machines lourdes et improvise des réparations. |
| Mécano | INT | engineer | Ingénieur | Diagnostique les pannes et comprend les systèmes mécaniques complexes. |
| Mécano | END | maintainer | Mainteneur | Assure la continuité des équipements dans les conditions difficiles. |
| Protecteur | FOR | bodyguard | Garde du corps | Protège directement ses compagnons face au danger. |
| Protecteur | CHA | mediator | Médiateur | Apaise les tensions et favorise la coopération. |
| Protecteur | END | sentinel | Sentinelle | Surveille les lieux et maintient sa vigilance dans la durée. |
| Fantôme | DEX | infiltrator | Infiltrateur | Se déplace discrètement dans les espaces surveillés. |
| Fantôme | INT | digital_spy | Espion numérique | Recherche des renseignements et dissimule ses traces numériques. |
| Fantôme | CHA | impostor | Imposteur | Adopte des identités crédibles et déjoue la méfiance. |
| Techno | DEX | technician | Technicien | Réalise des interventions électroniques de précision. |
| Techno | INT | architect | Architecte | Analyse les réseaux, logiciels et systèmes informatiques. |
| Techno | END | operator | Opérateur | Maintient les opérations informatiques en environnement perturbé. |
| Vagabond | DEX | scout | Éclaireur | Repère les itinéraires et reconnaît les territoires inconnus. |
| Vagabond | CHA | smuggler | Contrebandier | Mobilise les réseaux informels et trouve des ressources rares. |
| Vagabond | END | explorer | Explorateur | S'adapte aux milieux hostiles et aux expéditions prolongées. |
| Rat de labo | INT | researcher | Chercheur | Analyse les phénomènes scientifiques et les découvertes inconnues. |
| Rat de labo | CHA | physician | Médecin | Soigne les individus et facilite leur prise en charge. |
| Rat de labo | END | experimenter | Expérimentateur | Mène des expériences dans des conditions difficiles ou inhabituelles. |

Le référentiel contient exactement 10 archétypes et 30 spécialisations. Aucun talent, bonus passif propre à une spécialisation ou effet spécial ne doit être généré à partir de ces descriptions.

## 6. Modèle Foundry et calcul automatique

Déclarer le type `character` dans `system.json` et enregistrer son `TypeDataModel` via `CONFIG.Actor.dataModels.character` dans le hook `init`.

Utiliser `Actor.name` et `Actor.img` pour le nom et le portrait. Stocker dans `Actor.system` uniquement l'âge, l'origine et les attributs. Les informations de profil sont dérivées, non persistées. Un Actor nouvellement créé peut recevoir une permutation valide par défaut, clairement modifiable à la création.

```ts
export type Attribute = 'FOR' | 'DEX' | 'INT' | 'CHA' | 'END';
export type Mastery = 1 | 2 | 3 | 4 | 5;
export type Attributes = Record<Attribute, Mastery>;

export interface CharacterSystemData {
  age: number;
  origin: string;
  attributes: Attributes;
}

export interface Specialization {
  id: string;
  dominant: Attribute;
  name: string;
  description: string;
}

export interface Archetype {
  id: string;
  attributes: readonly [Attribute, Attribute, Attribute];
  name: string;
  description: string;
  specializations: readonly Specialization[];
}
```

Créer un référentiel typé `ARCHETYPES` d'après les tableaux ci-dessus. Utiliser une validation à la fois dans le moteur pur et dans le modèle Foundry (champs bornés, entiers et validation conjointe de l'unicité). Les mises à jour ne doivent jamais laisser deux rangs identiques.

```ts
export const ATTRIBUTES = ['FOR', 'DEX', 'INT', 'CHA', 'END'] as const;

export function validateAttributes(values: Attributes): void {
  const ranks = ATTRIBUTES.map(key => values[key]);
  if (Object.keys(values).length !== 5 ||
      ranks.some(rank => !Number.isInteger(rank) || rank < 1 || rank > 5) ||
      new Set(ranks).size !== 5) {
    throw new Error('Les attributs doivent former une permutation de 1 à 5.');
  }
}

export function resolveCharacterProfile(values: Attributes) {
  validateAttributes(values);
  const ranked = [...ATTRIBUTES].sort((a, b) => values[b] - values[a]);
  const dominant = ranked[0]!;
  const topThree = ranked.slice(0, 3);
  const archetype = ARCHETYPES.find(entry =>
    entry.attributes.every(attribute => topThree.includes(attribute))
  );
  if (!archetype) throw new Error('Combinaison inconnue');
  const specialization = archetype.specializations.find(
    entry => entry.dominant === dominant
  );
  if (!specialization) throw new Error('Spécialisation inconnue');
  return { dominant, topThree, archetype, specialization };
}
```

Le code est un exemple de logique métier à intégrer avec les imports nécessaires, et non un fichier autonome complet. Exposer le profil via un getter du modèle ou `prepareDerivedData()`. Ne jamais appeler `actor.update()` depuis une méthode de préparation de données.

Exemple de données pour Lyra Kess : FOR 4, DEX 5, INT 1, CHA 3, END 2. Le système déduit `Mercenaire` puis `Duelliste`. Si FOR et DEX sont échangés, le résultat devient `Mercenaire / Assaillant`. Si les trois meilleurs attributs changent, l'archétype est recalculé en même temps que la spécialisation.

## 7. Fiche de personnage : direction graphique

### Vue consultation

Reproduire l'esprit de la fiche validée : carte horizontale futuriste, portrait semi-réaliste à gauche, nom en grand, âge et origine, radar pentagonal et deux cartes descriptives.

```text
┌──────────────────────────────────────────────────────────┐
│ NEXUS SYSTEM                    FICHE DE PERSONNAGE [⚙] │
├───────────────┬──────────────────┬───────────────────────┤
│               │ LYRA KESS        │                       │
│               │ 27 ans · Orion   │     PROFIL NEXUS      │
│    PORTRAIT   ├──────────────────┤                       │
│               │ ARCHÉTYPE        │      Radar à cinq     │
│               │ Mercenaire       │       axes FOR DEX    │
│               │ Description      │       INT CHA END     │
│               ├──────────────────┤                       │
│               │ SPÉCIALISATION   │                       │
│               │ Duelliste        │                       │
│               │ Description      │                       │
└───────────────┴──────────────────┴───────────────────────┘
```

Ne pas ajouter de liste d'attributs en doublon du radar dans la vue consultation. Ne pas afficher le dispositif de jet NEXUS en permanence dans la fiche. Ne pas afficher de talents, ni de cartes vides pour des fonctionnalités futures.

La vue édition, ouverte via une icône discrète, permet de modifier les champs et de reclasser les attributs. Les cinq rangs sont alors affichés avec les libellés de maîtrise ; prévoir boutons haut/bas, navigation clavier et glisser-déposer facultatif. Enregistrer les cinq valeurs ensemble. Mettre à jour immédiatement le radar et les deux cartes après modification réussie. Respecter les permissions Foundry et garder une vue en lecture seule pour les utilisateurs non propriétaires.

### Radar

- Cinq axes fixes, dans le sens horaire à partir du haut : FOR, DEX, INT, CHA, END.
- Cinq pentagones concentriques représentant les valeurs 1 à 5 ; centre = 0.
- Rayon de chaque point = `rayonMax * maîtrise / 5`.
- Polygone bleu cyan translucide, contour fin et cinq points lumineux.
- Libellés externes, infobulles avec valeur et niveau de maîtrise. Fournir une alternative textuelle accessible non visible par défaut.
- Aucun chiffre supplémentaire, aucune seconde série de valeurs, aucune stat NEXUS distincte.

### Charte graphique

| Token CSS | Valeur | Usage |
|---|---|---|
| `--nx-bg` | `#0B131E` | Fond bleu nuit |
| `--nx-surface` | `#111923` | Panneaux |
| `--nx-panel` | `#1D2C3A` | Surface secondaire |
| `--nx-interactive` | `#233442` | Contrôles |
| `--nx-border` | `#304251` | Bordures |
| `--nx-primary` | `#8AC4D5` | Bleu acier |
| `--nx-accent` | `#7FC5D4` | Lignes et points lumineux |
| `--nx-text` | `#E2EEF5` | Texte principal |
| `--nx-muted` | `#91A5B7` | Texte secondaire |
| `--nx-inactive` | `#293848` | Cellules éteintes |
| `--nx-critical-failure` | `#FF5E76` | Échec critique |
| `--nx-failure` | `#F0A06A` | Échec |
| `--nx-compromise` | `#E8C66C` | Compromis |
| `--nx-success` | `#66E4B7` | Réussite |
| `--nx-critical-success` | `#70DDFF` | Réussite critique |

Utiliser des angles biseautés ponctuels, bordures fines, quelques accents industriels, typographie sans-serif lisible et monospace pour les petits libellés techniques. Garder les marges aérées. Le portrait est réaliste à légèrement illustré, sans esthétique manga ni élément magique. Utiliser le sélecteur d'images natif de Foundry et prévoir un portrait de remplacement neutre. Adapter la grille à la largeur de la fenêtre Foundry ; en fenêtre étroite empiler les sections.

### Catalogue

Prévoir une fenêtre de référence accessible depuis un bouton du système, présentant le tableau des 30 spécialisations regroupées sous leurs 10 archétypes. Recherche par nom, filtre d'archétype et d'attribut dominant. Afficher les mini-descriptions. Le catalogue et la fiche doivent lire la même source typée.

## 8. Résolution NEXUS : règles

Le MJ demande un jet uniquement lorsqu'une action est incertaine et porte un enjeu narratif. Une action maîtrisée et sans risque significatif réussit automatiquement ; une action irréalisable ne donne pas lieu à un jet. Un échec ne permet pas de répéter le même jet sans changement de circonstances.

### Calcul du seuil

**Décision de conception proposée suite à la suppression du talent signature :** conserver le plafond de 70 en distinguant deux bonus cumulables, l'un pour l'archétype, l'autre pour la spécialisation. Cela remplace la précédente règle archétype OU spécialisation + talent. Cette adaptation est à valider en jeu ; ne pas réintroduire de talent.

| Source | Valeur | Condition |
|---|---:|---|
| Attribut choisi | Maîtrise × 10 | Toujours un seul attribut |
| Archétype | +10 | Domaine général compatible avec l'action |
| Spécialisation | +10 | Domaine précis compatible avec l'action |

**Décision HalTorns (2026-12-03) : les deux bonus sont indépendants.** Le MJ peut cocher la spécialisation sans l'archétype (et inversement) ; chaque case ajoute +10, maximum 70. Il n'y a aucune vérification de compatibilité sur la fiche du lanceur : si le MJ a coché, le bonus s'applique. Ne pas appliquer ces bonus automatiquement à toutes les actions utilisant un attribut du trio. Le MJ juge la compatibilité avec l'action décrite. Un jet peut utiliser n'importe lequel des cinq attributs.

Seuil minimal 10, maximum 70. Pas de modificateur de difficulté chiffré, de bonus d'équipement ou de talent dans cette V1. La gravité des conséquences est narrative.

Exemples pour INT dominante et Techno / Architecte : action hors domaine = 50 ; action électronique relevant du Techno = 60 ; analyse de réseau relevant de l'Architecte = 70.

```ts
export interface NexusCheck {
  mastery: Mastery;
  archetypeApplicable: boolean;
  specializationApplicable: boolean;
}

export function calculateThreshold(check: NexusCheck): number {
  if (!Number.isInteger(check.mastery) || check.mastery < 1 || check.mastery > 5) {
    throw new Error('Maîtrise invalide');
  }
  return check.mastery * 10 +
    (check.archetypeApplicable ? 10 : 0) +
    (check.specializationApplicable ? 10 : 0);
}
```

### Moteur D100

Utiliser un tirage uniforme entier de 1 à 100. Réussite critique de 1 à 10 ; échec critique de 91 à 100. Les critiques sont fixes et prioritaires. La réussite ordinaire va jusqu'au seuil ; les dix valeurs immédiatement supérieures constituent un compromis. Le reste est un échec ordinaire.

```ts
export type NexusOutcome =
  | 'critical_failure' | 'failure' | 'compromise'
  | 'success' | 'critical_success';

export function resolveOutcome(roll: number, threshold: number): NexusOutcome {
  if (!Number.isInteger(roll) || roll < 1 || roll > 100 ||
      !Number.isInteger(threshold) || threshold < 10 || threshold > 70 || threshold % 10 !== 0) {
    throw new Error('Tirage ou seuil invalide');
  }
  if (roll <= 10) return 'critical_success';
  if (roll >= 91) return 'critical_failure';
  if (roll <= threshold) return 'success';
  if (roll <= threshold + 10) return 'compromise';
  return 'failure';
}
```

Dans l'adaptateur Foundry, utiliser `await new foundry.dice.Roll('1d100').evaluate({ allowInteractive: false })` et valider `roll.total`. Ne pas appeler `Roll.toMessage()` pour le résultat public : cela risquerait d'afficher le dé. Créer à la place un message NEXUS personnalisé.

| Seuil | Échec critique | Échec | Compromis | Réussite | Réussite critique |
|---:|---:|---:|---:|---:|---:|
| 10 | 10 % | 70 % | 10 % | 0 % | 10 % |
| 20 | 10 % | 60 % | 10 % | 10 % | 10 % |
| 30 | 10 % | 50 % | 10 % | 20 % | 10 % |
| 40 | 10 % | 40 % | 10 % | 30 % | 10 % |
| 50 | 10 % | 30 % | 10 % | 40 % | 10 % |
| 60 | 10 % | 20 % | 10 % | 50 % | 10 % |
| 70 | 10 % | 10 % | 10 % | 60 % | 10 % |

Le seuil exprime la probabilité de réussite complète, critiques positives incluses. Le compromis ajoute 10 points de probabilité de résultat partiel ou assorti d'un coût. Au seuil 10, aucune réussite ordinaire n'est possible : c'est une conséquence intentionnelle des plages critiques fixes. La fenêtre MJ peut afficher les plages et probabilités ; les calculer à partir de `resolveOutcome` pour éviter toute divergence.

### Interprétation et affichage

| Résultat | Cellules | Couleur | Effet narratif |
|---|---:|---|---|
| Échec critique | 1 | `#FF5E76` | Objectif non atteint et aggravation importante. |
| Échec | 2 | `#F0A06A` | Objectif non atteint. |
| Compromis | 3 | `#E8C66C` | Résultat partiel ou réussite avec contrepartie. |
| Réussite | 4 | `#66E4B7` | Objectif pleinement atteint. |
| Réussite critique | 5 | `#70DDFF` | Objectif atteint avec avantage supplémentaire. |

## 9. Dispositif NEXUS et animation

Créer un composant SVG vu de face : boîtier hexagonal métallique sombre, cinq cellules hexagonales distinctes disposées radialement à 72° autour d'un noyau circulaire. Le noyau ne compte pas comme cellule. Le dispositif est une interface de jeu, pas un artefact magique.

- Attente : cinq cellules éteintes, noyau faiblement bleuté.
- Activation : le joueur clique sur le bouton ; le système attend le résultat autorisé.
- Fluctuation (décision HalTorns 2026-12-03) : chenillard circulaire, les cellules s'allument et s'éteignent l'une après l'autre dans le sens horaire à partir du haut.
- Stabilisation : une fois le résultat reçu, le chenillard tourne environ 3 secondes en ralentissant, puis les cellules se verrouillent dans leur état final, dans le sens horaire à partir du haut (150 ms par cellule).
- Révélation : exactement 1 à 5 cellules restent allumées avec la couleur du résultat ; afficher son libellé et sa signification sous le dispositif.

Durée après réception du résultat : environ 3,75 secondes (3 s de chenillard, puis le verrouillage). Les cellules éteintes restent sombres. Le D100 et le seuil restent masqués dans l'interface joueur. Le noyau peut afficher le nombre de cellules (et jamais le D100 par défaut). Le son est facultatif, désactivable et non nécessaire à la compréhension. Réglage client « Animation du dispositif » : Toujours (défaut, décision HalTorns 2026-12-03 : l'animation est jouée même si le système demande de réduire les animations), Automatique (respecte `prefers-reduced-motion`) ou Jamais (révélation immédiate). Éviter les éclairs intenses ou les clignotements plein écran ; prévoir révélation immédiate. Nettoyer les animations à la fermeture de la fenêtre.

L'animation ne détermine jamais le hasard. Prévoir une prévisualisation des cinq résultats déterministes pour tester le composant sans jet réel.

## 10. Flux de jet : module NEXUS permanent

**Décision HalTorns (2026-12-03)** : remplace le flux « demande MJ → fenêtre joueur ciblée » de la V1 initiale.

1. Un module NEXUS reste affiché en permanence chez tous les utilisateurs (en bas à gauche, repliable). Il contient le réglage du jet, le dispositif NEXUS et le bouton « Lancer le test ».
2. Seul le MJ actif règle le jet : l'attribut (un des cinq) et deux cases indépendantes, Archétype et Spécialisation. Les joueurs voient ce réglage en lecture seule. Il n'y a pas de champ « action » : l'action se décrit à l'oral ou dans le chat.
3. Le MJ **arme** le jet. Le premier utilisateur qui clique sur « Lancer le test » le lance ; le bouton est alors grisé pour tous jusqu'à ce que le MJ réarme. Modifier le réglage ne réarme pas. Il n'y a pas de jet réservé à un joueur précis.
4. Le jet se base sur **celui qui clique**. Pour un joueur, c'est son personnage assigné (Configuration du joueur > Personnage) : maîtrise de l'attribut choisi, plus les bonus cochés par le MJ, sans vérification sur la fiche. Pour le MJ, c'est le personnage du jeton contrôlé. Sans personnage, le bouton est désactivé et le module explique pourquoi.
5. Le client MJ autoritaire (celui qui a armé) valide le lancement et les droits, prend un instantané, tire le D100, persiste le résultat puis publie le résultat public. Le premier lancement accepté désarme : les suivants sont refusés.
6. Le dispositif de **tous** les modules révèle le résultat en ≈ 3,75 s (voir §9). Un message NEXUS est ensuite créé dans le chat, avec le personnage, l'attribut et le résultat, sans D100 ni seuil.
7. Le MJ voit dans son module le seuil de chaque personnage de joueur pour le réglage courant, puis le D100 et le seuil du jet tiré.

### État et persistance

```ts
type RequestStatus = 'resolving' | 'resolved'; // un jet n'existe qu'une fois lancé ; « annuler » = désarmer ou réarmer
```

L'état public du module (réglage, armement, lanceur en cours, résultat public) est un réglage monde écrit par le MJ seulement. Un jet persisté conserve l'identifiant de l'armement, le UUID de l'Actor, l'identifiant du lanceur, celui du MJ qui a armé, l'attribut, la maîtrise, les identifiants d'archétype et de spécialisation, les bonus, le seuil, les dates, le statut et, après résolution, le D100 et le résultat. Utiliser l'instantané, pas les statistiques actuelles si elles ont été modifiées depuis l'envoi.

Utiliser un document ou un stockage natif Foundry réellement réservé au MJ pour les paramètres privés, par exemple un JournalEntry sans droits joueurs (tester la confidentialité effective) et des données publiques minimales séparées. Ne pas mettre le seuil ni le D100 dans les flags d'un Actor accessible aux joueurs ou dans un message public. Un masquage CSS ne protège pas des données.

### Communication et autorité

- Activer `socket: true` dans le manifeste et utiliser `system.nexus` pour des notifications minimales. Un socket de système diffuse des événements ; il ne fournit pas à lui seul un canal privé ou une authentification fiable de l'émetteur. Ne jamais y diffuser le seuil privé ni le D100.
- Le code TypeScript du système est exécuté principalement par les clients. Utiliser un unique MJ actif comme autorité de résolution ; il ne s'agit pas d'une exécution de code personnalisé côté serveur Foundry.
- Pour la validation de l'activation, privilégier une opération native avec droits serveur et auteur attribué par Foundry, par exemple un message privé au MJ créé par le joueur, associé à l'ID de demande, en vérifiant côté MJ l'auteur effectif et les permissions de l'Actor. Vérifier ce comportement sur la version installée avant de le considérer comme authentifié. Ne pas se fier à un `userId` fourni par un payload socket seul.
- Filtrer l'affichage par destinataire ; ne transporter que les métadonnées nécessaires au rendu. Le résultat public peut être diffusé après persistance. Ne pas exécuter de tirage sur réception d'un simple message de résultat.
- Sérialiser les activations par ID sur le client MJ actif, verrouiller immédiatement l'état, relire la demande persistée, refuser une demande non pending, et persister avant publication. Une répétition d'activation doit renvoyer le résultat déjà enregistré ou être ignorée.
- Définir un seul MJ autoritaire à la fois et suspendre les nouveaux jets si aucun MJ autoritaire n'est connecté. Ne pas basculer automatiquement un jet en cours vers un autre MJ : risque de double résolution. Après reconnexion, restaurer les demandes depuis le stockage et réafficher un résultat déjà résolu sans relancer le dé. Si le statut `resolving` ne contient aucun résultat après interruption, demander au MJ de l'annuler explicitement.
- La protection V1 vise les doubles clics, retransmissions, erreurs de permissions et reconnexions dans un groupe de confiance. Ne pas prétendre garantir une transaction distribuée ou une sécurité anti-triche absolue avec les seuls sockets Foundry.

## 11. Intégration et installation Foundry

Utiliser un manifeste de **système**, pas `module.json`. Exemple minimal à adapter au build :

```json
{
  "id": "nexus",
  "title": "Nexus System",
  "description": "Système de JDR narratif de science-fiction.",
  "version": "0.1.0",
  "compatibility": { "minimum": "14", "verified": "14" },
  "esmodules": ["dist/system.mjs"],
  "styles": ["dist/system.css"],
  "documentTypes": { "Actor": { "character": {} } },
  "languages": [{ "lang": "fr", "name": "Français", "path": "lang/fr.json" }],
  "socket": true
}
```

Le champ `verified` est indicatif dans ce squelette : inscrire la version exacte après test réel. Adapter le nom de la feuille CSS au résultat du bundler et vérifier la présence de toutes les ressources. Aucun URL de publication fictif.

Dans `Hooks.once('init', ...)`, enregistrer le modèle, la fiche et les éventuels réglages du système. S'appuyer sur `ActorSheetV2` et l'API `DocumentSheetConfig.registerSheet` de la V14, sans API historique V1. Monter le composant React dans le conteneur de contenu de la fenêtre ; réutiliser la racine React pendant les rendus et la démonter à la fermeture. Vérifier les signatures de cycle de vie dans la documentation de la version cible. Les mises à jour doivent refléter les changements de document reçus à distance.

Compiler le système avec Vite en ESM, en embarquant React/ReactDOM si nécessaire : Foundry n'est pas un serveur de développement Vite et ne résout pas les imports npm nus en production. Copier le package de développement ou de distribution sous `<Foundry User Data>/Data/systems/nexus/` ; `system.json` doit se trouver à la racine de ce dossier. Si le boilerplate produit un répertoire de package autonome, installer son contenu directement à cet emplacement, sans double nesting. Créer un monde de test utilisant `Nexus System`.

Prévoir les commandes `npm run dev`, `npm run build`, `npm run typecheck`, `npm test` ou leurs équivalents documentés. Le README doit expliquer le chemin local, le démarrage du watcher, la création du monde et la procédure de test MJ/joueur. Le projet doit pouvoir produire une archive de distribution installable manuellement.

## 12. Tests et critères d'acceptation

### Tests unitaires

- Vérifier les 120 permutations d'attributs : exactement 10 archétypes (12 permutations chacun), 30 spécialisations (4 permutations chacune). L'échange des rangs 3 et 4 ne modifie pas le profil ; l'échange de 5 et 4 modifie la spécialisation au sein du même trio.
- Refuser un attribut absent, inconnu, non entier, hors limites ou dupliqué. Vérifier l'unicité des IDs et la correspondance des dominants avec leur trio dans le catalogue.
- Tester les sept seuils et les bonus applicables, y compris la spécialisation sans archétype (bonus indépendants).
- Tester chacune des 100 valeurs du D100 pour chacun des sept seuils (700 cas) et vérifier les distributions du tableau. Tester notamment 1, 10, 11, 90, 91 et 100, ainsi que les limites de réussite/compromis.
- Tester la correspondance entre résultat, nombre de cellules et couleur, indépendamment de l'animation.

### Recette manuelle dans Foundry

- Installation du système, création d'un monde et d'un Actor ; ouverture de la fiche sans erreur console.
- Création de Lyra Kess (27 ans, Ceinture d'Orion), portrait facultatif, FOR 4 / DEX 5 / INT 1 / CHA 3 / END 2 : la fiche montre Mercenaire / Duelliste et le radar correspondant, sans talent.
- Modification des rangs : la fiche se recalcule et la nouvelle configuration persiste après fermeture et rechargement. Une mise à jour distante est reflétée correctement.
- Test des permissions avec deux sessions distinctes, MJ et joueur. Un utilisateur non propriétaire ne peut pas éditer l'Actor. Une demande est envoyée au bon joueur ; une activation sans autorisation est rejetée.
- Vérifier le seuil MJ, les deux cases de bonus et l'absence de valeur D100 côté joueur. Vérifier également l'absence des valeurs privées dans les messages publics et les payloads diffusés.
- Tester les cinq résultats forcés en mode prévisualisation, puis un vrai tirage. Vérifier double clic, retransmission, annulation et reconnexion. Aucun nouveau tirage ne doit être généré pour une demande résolue.
- Vérifier le chat, le redimensionnement de la fiche, les portraits, la navigation clavier et la réduction des animations.
- Vérifier qu'aucune donnée de talent signature, niveau de personnage ou jauge supprimée ne réapparaît.

## 13. Ordre de réalisation

1. Initialiser le système, son manifeste et le build TypeScript/React ; valider une installation minimale.
2. Intégrer le référentiel complet, le modèle Actor et le moteur de calcul du profil ; écrire les tests unitaires.
3. Développer la fiche, le radar, le mode édition et le catalogue ; valider les sauvegardes et droits.
4. Développer le moteur D100 pur, les distributions et le dispositif NEXUS animé ; tester les cinq états.
5. Développer la demande MJ, l'activation joueur et la persistance ; intégrer le chat natif et la synchronisation.
6. Réaliser la recette multijoueur, corriger les défauts et produire l'archive installable et le README.

## 14. Hors périmètre et décisions à valider

Pas de talents signatures ou universels dans cette V1 ; aucun effet de spécialisation autre que le bonus proposé. Pas de volonté, jauges physique/mentale/résonance, séquence génétique, niveaux, XP, fiche d'identité narrative, règles de blessures, combat détaillé, mutations, inventaire personnalisé ou mini-jeux. Les fonctionnalités natives de Foundry restent disponibles lorsqu'elles sont pertinentes. Le Voile et l'histoire de la campagne ne sont pas encodés dans le moteur.

Décisions techniques proposées et non imposées initialement : React/Vite, organisation du dépôt, mode édition séparé, catalogue filtrable, autorité MJ, stockage privé, tests automatisés. Décision de règle (validée par HalTorns le 2026-12-03) : bonus archétype et spécialisation cumulables et indépendants, maximum 70. Si l'on préfère un unique bonus partagé de +10, le plafond devient 60 : modifier `calculateThreshold`, les tests et le panneau MJ en conséquence. Les mini-descriptions peuvent être ajustées sans changer la logique du référentiel.

Cette spécification n'est pas un système déjà compilé. La compatibilité du boilerplate, le cycle de vie React, la confidentialité du stockage et le flux multijoueur doivent être validés sur une installation Foundry V14 réelle avant publication.

## 15. Références techniques

- [Introduction officielle au développement de systèmes](https://foundryvtt.com/article/system-development/)
- [System Data Models](https://foundryvtt.com/article/system-data-models/)
- [API V14](https://foundryvtt.com/api/v14/)
- [TypeDataModel V14](https://foundryvtt.com/api/v14/classes/foundry.abstract.TypeDataModel.html)
- [ActorSheetV2](https://foundryvtt.com/api/classes/foundry.applications.sheets.ActorSheetV2.html)
- [Sheets et enregistrement des fiches](https://foundryvtt.com/api/v14/modules/foundry.applications.sheets.html)
- [Roll API](https://foundryvtt.com/api/classes/foundry.dice.Roll.html)
- [Manifeste de système V14](https://foundryvtt.com/api/v14/interfaces/foundry.packages.types._SystemManifestData.html)
- [Boilerplate React/TypeScript/Vite (communautaire)](https://github.com/Nyukhu/fvtt-ts-react-boilerplate)
- [Architecture du boilerplate et limites de typage](https://github.com/Nyukhu/fvtt-ts-react-boilerplate/blob/main/docs/architecture.md)
