# Système de jeu de rôle futuriste — NEXUS

## 1. Contexte du projet

Développer un système de jeu de rôle sur table virtuel (VTT) pour un univers de science-fiction mêlant exploration spatiale, mystères, technologies inconnues, corporations, trahisons et découvertes.

L'univers possède une identité narrative inspirée de la dark fantasy, tout en conservant des moments de légèreté et de convivialité.

Le système doit privilégier la narration, la simplicité des règles et l'immersion visuelle.

### Objectifs fondamentaux

- Réduire au minimum les statistiques des personnages.
- Ne nécessiter aucun calcul manuel pendant les parties.
- Remplacer la représentation traditionnelle des dés par un dispositif futuriste nommé NEXUS.
- Donner une identité mécanique à chaque personnage.
- Privilégier les résolutions exceptionnelles plutôt que les jets systématiques.
- Permettre au maître du jeu de contrôler les demandes de résolution.
- Séparer la logique métier de la représentation graphique.

## 2. Stack technique

- Next.js 15
- React 19
- TypeScript strict
- Tailwind CSS
- Lucide Icons
- Composants réutilisables
- Architecture modulaire
- Interface responsive
- Moteur de résolution indépendant des composants React

Les données des attributs, archétypes, spécialisations et talents doivent être centralisées dans un référentiel typé.

Ne pas dupliquer les règles métier dans les composants.

## 3. Direction artistique

Créer une interface futuriste, industrielle et immersive, inspirée des terminaux de vaisseaux spatiaux et des interfaces scientifiques.

L'interface doit rester moderne, lisible et fonctionnelle. Éviter les excès visuels du cyberpunk, notamment les néons omniprésents et les animations permanentes.

### Palette de couleurs

| Usage | Couleur |
|---|---|
| Arrière-plan principal | #0B131E |
| Surface principale | #111923 |
| Surface secondaire | #1D2C3A |
| Surface interactive | #233442 |
| Bordures | #304251 |
| Couleur primaire | #8AC4D5 |
| Accent lumineux | #7FC5D4 |
| Texte principal | #E2EEF5 |
| Texte secondaire | #91A5B7 |
| Éléments inactifs | #293848 |
| Réussite critique | #70DDFF |
| Réussite | #66E4B7 |
| Compromis | #E8C66C |
| Échec | #F0A06A |
| Échec critique | #FF5E76 |

### Principes graphiques

- Dark mode natif.
- Panneaux aux bordures fines.
- Géométrie hexagonale pour les éléments emblématiques.
- Indicateurs lumineux segmentés.
- Typographie moderne et lisible.
- Typographie monospace pour les données techniques.
- Libellés secondaires en majuscules avec espacement des lettres.
- Effets de lumière subtils.
- Dégradés métalliques discrets.
- Animations courtes et significatives.
- Icônes minimalistes.
- Hiérarchie visuelle claire.
- Aucun élément décoratif ne doit nuire à la lisibilité.

L'interface doit évoquer un système embarqué appartenant réellement à l'univers du jeu.

## 4. Système d'attributs

Chaque personnage possède exactement cinq attributs.

| Identifiant | Nom | Description |
|---|---|---|
| FOR | Force | Puissance physique, confrontation, manipulation d'objets lourds. |
| DEX | Dextérité | Précision, agilité, coordination et réflexes. |
| INT | Intelligence | Connaissances, technologie, sciences et raisonnement. |
| CHA | Charisme | Influence, persuasion, négociation et commandement. |
| END | Endurance | Résistance, concentration, persévérance et survie. |

### Niveaux de maîtrise

| Niveau | Maîtrise | Seuil de base |
|---|---|---|
| 1 | Faible | 10 % |
| 2 | Fragile | 20 % |
| 3 | Compétent | 30 % |
| 4 | Fort | 40 % |
| 5 | Dominant | 50 % |

Chaque niveau de maîtrise doit être attribué exactement une fois.

Deux attributs ne peuvent donc pas partager le même niveau.

Le joueur ne distribue pas des points librement. Il classe simplement ses cinq attributs par ordre de maîtrise.

### Interface de configuration

Créer un composant permettant de réorganiser les cinq attributs par :

- Drag and drop.
- Boutons de déplacement vers le haut et vers le bas.
- Navigation clavier.
- Génération aléatoire du classement.

Afficher chaque attribut sous forme d'une jauge composée de cinq segments.

Chaque segment représente un niveau de maîtrise.

Le changement de classement doit immédiatement recalculer l'archétype, la spécialisation et le talent signature.

## 5. Système d'archétypes

Les trois attributs possédant les niveaux de maîtrise les plus élevés définissent l'archétype.

L'ordre des trois attributs n'intervient pas dans la détermination de l'archétype.

L'attribut ayant le niveau Dominant détermine ensuite la spécialisation.

Le système doit donc comporter :

- 5 attributs.
- 10 combinaisons uniques de trois attributs.
- 10 archétypes.
- 30 spécialisations.
- 30 talents signatures.

### Tableau des archétypes

| Combinaison | Archétype | Domaine |
|---|---|---|
| FOR · DEX · INT | Armurier | Armement et équipements |
| FOR · DEX · CHA | Mercenaire | Combat professionnel |
| FOR · DEX · END | Bagarreur | Confrontation physique |
| FOR · INT · CHA | Stratège | Tactique et commandement |
| FOR · INT · END | Mécano | Mécanique et ingénierie |
| FOR · CHA · END | Protecteur | Protection et sécurité |
| DEX · INT · CHA | Fantôme | Infiltration et espionnage |
| DEX · INT · END | Techno | Informatique et électronique |
| DEX · CHA · END | Vagabond | Exploration et débrouillardise |
| INT · CHA · END | Rat de labo | Sciences et médecine |

Un archétype ne doit jamais empêcher un personnage de réaliser une action appartenant à un autre domaine.

Il définit ses facilités naturelles, et non une classe rigide.

## 6. Référentiel des spécialisations et des talents

Chaque spécialisation possède exactement un talent signature.

Il existe deux catégories de talents :

- **Maîtrise (M)** : ajoute 10 points au seuil de réussite du NEXUS lorsque le talent est applicable.
- **Capacité (C)** : autorise une action particulière ou modifie une règle du jeu.

Un talent de capacité ne fournit pas automatiquement de bonus numérique.

### Tableau complet

| Combinaison | Archétype | Dominant | Spécialisation | Talent | Type | Effet |
|---|---|---|---|---|---|---|
| FOR · DEX · INT | Armurier | FOR | Artilleur | Puissance de feu | C | Manipuler seul un armement lourd. |
| FOR · DEX · INT | Armurier | DEX | Tireur d'élite | Point faible | M | Exploiter une vulnérabilité identifiable. |
| FOR · DEX · INT | Armurier | INT | Concepteur | Modification express | C | Adapter temporairement une arme à un nouvel usage. |
| FOR · DEX · CHA | Mercenaire | FOR | Assaillant | Percée | M | Franchir un obstacle défendu. |
| FOR · DEX · CHA | Mercenaire | DEX | Duelliste | Riposte | C | Contre-attaquer après une esquive, une fois par scène. |
| FOR · DEX · CHA | Mercenaire | CHA | Chasseur de primes | Contrat sur la tête | M | Rechercher ou traquer un individu. |
| FOR · DEX · END | Bagarreur | FOR | Colosse | Force brute | M | Déplacer, briser ou soulever un obstacle. |
| FOR · DEX · END | Bagarreur | DEX | Pugiliste | Enchaînement | C | Effectuer une manœuvre secondaire après une attaque réussie. |
| FOR · DEX · END | Bagarreur | END | Inébranlable | Toujours debout | C | Ignorer temporairement une conséquence incapacitante, une fois par scène. |
| FOR · INT · CHA | Stratège | FOR | Officier de terrain | Suivez-moi | C | Faire profiter ses compagnons d'un passage ouvert. |
| FOR · INT · CHA | Stratège | INT | Tacticien | Anticipation | C | Identifier la principale menace immédiate, une fois par scène. |
| FOR · INT · CHA | Stratège | CHA | Commandant | Ordre décisif | M | Transmettre son bonus de talent à un allié. |
| FOR · INT · END | Mécano | FOR | Machiniste | Réparation de fortune | C | Remettre temporairement une machine en fonctionnement. |
| FOR · INT · END | Mécano | INT | Ingénieur | Diagnostic instantané | C | Identifier automatiquement l'origine d'une panne accessible. |
| FOR · INT · END | Mécano | END | Mainteneur | Système critique | M | Maintenir un équipement défaillant en fonctionnement. |
| FOR · CHA · END | Protecteur | FOR | Garde du corps | Interposition | C | Subir une conséquence physique à la place d'un compagnon. |
| FOR · CHA · END | Protecteur | CHA | Médiateur | Cessez-le-feu | M | Désamorcer une confrontation par le dialogue. |
| FOR · CHA · END | Protecteur | END | Sentinelle | Dernier rempart | C | Ne pas être surpris par une menace ordinaire dans une zone surveillée. |
| DEX · INT · CHA | Fantôme | DEX | Infiltrateur | Angle mort | M | Échapper à un dispositif de surveillance. |
| DEX · INT · CHA | Fantôme | INT | Espion numérique | Identité fantôme | C | Masquer temporairement ses traces numériques. |
| DEX · INT · CHA | Fantôme | CHA | Imposteur | Couverture parfaite | M | Se faire passer pour quelqu'un d'autre. |
| DEX · INT · END | Techno | DEX | Technicien | Micro-intervention | C | Manipuler des composants délicats sans atelier spécialisé. |
| DEX · INT · END | Techno | INT | Architecte | Intuition numérique | M | Analyser ou pirater un système informatique. |
| DEX · INT · END | Techno | END | Opérateur | Connexion persistante | C | Maintenir une opération numérique malgré une perturbation ordinaire. |
| DEX · CHA · END | Vagabond | DEX | Éclaireur | Passage oublié | C | Identifier un itinéraire alternatif existant. |
| DEX · CHA · END | Vagabond | CHA | Contrebandier | Marché parallèle | M | Trouver du matériel rare ou difficilement accessible. |
| DEX · CHA · END | Vagabond | END | Explorateur | Instinct de survie | M | Affronter un environnement hostile ou inconnu. |
| INT · CHA · END | Rat de labo | INT | Chercheur | Science interdite | C | Obtenir un indice lors de l'analyse d'un phénomène inconnu, même en cas d'échec. |
| INT · CHA · END | Rat de labo | CHA | Médecin | Présence rassurante | M | Réaliser une intervention médicale. |
| INT · CHA · END | Rat de labo | END | Expérimentateur | Protocole extrême | M | Réaliser une expérience scientifique dans des conditions difficiles. |

Le catalogue contient 15 talents de maîtrise et 15 talents de capacité.

Prévoir des identifiants techniques stables, indépendants des noms affichés, afin de permettre leur modification ou leur traduction ultérieure.

Les talents doivent pouvoir être étendus sans modification du moteur de résolution.

## 7. Interface du référentiel

Créer une page dédiée présentant la totalité des archétypes, spécialisations et talents.

Cette page doit comporter :

- Un tableau des 30 spécialisations.
- Un regroupement par archétype.
- Une recherche textuelle.
- Un filtre par attribut dominant.
- Un filtre par archétype.
- Un filtre par type de talent.
- Un affichage détaillé des effets.
- Une présentation adaptée aux écrans mobiles.

Chaque attribut doit être identifiable visuellement.

Chaque talent doit afficher son type, sa spécialisation associée et sa description.

## 8. Fiche de personnage

La fiche doit rester volontairement minimaliste.

### Éléments à afficher

- Nom du personnage.
- Portrait facultatif.
- Cinq attributs et leurs niveaux de maîtrise.
- Archétype calculé automatiquement.
- Spécialisation calculée automatiquement.
- Talent signature.
- Éventuels talents supplémentaires.

Ne pas permettre au joueur de sélectionner indépendamment son archétype, sa spécialisation ou son talent signature : ces données sont dérivées du classement des attributs.

### Éléments à ne pas implémenter

- Points de volonté.
- Jauge physique.
- Jauge mentale.
- Jauge de résonance.
- Séquence génétique.
- Section d'identité narrative.
- Points d'expérience.
- Niveaux de personnage.
- Arbres de compétences.

Ces mécaniques ne font pas partie du périmètre actuel.

## 9. Système NEXUS

Le NEXUS est le dispositif principal de résolution des actions.

Il remplace la représentation traditionnelle des dés, mais conserve un moteur probabiliste reposant sur les règles classiques du D100.

Le NEXUS ne constitue pas un objet que les personnages doivent posséder dans leur inventaire. Il s'agit d'une représentation immersive du système de jeu.

### Principe de résolution

Chaque résolution repose obligatoirement sur un seul attribut.

Le seuil de réussite est calculé automatiquement à partir de trois éléments :

| Source | Valeur |
|---|---|
| Attribut | Niveau de maîtrise × 10 |
| Archétype ou spécialisation compatible | +10 |
| Talent de maîtrise compatible | +10 |

L'archétype et la spécialisation ne sont pas cumulables.

Plusieurs talents compatibles ne doivent pas non plus permettre de dépasser le bonus de 10 points.

Le seuil minimal est de 10.

Le seuil maximal est de 70.

Exemple :

- INT dominante : 50.
- Archétype Techno compatible : +10.
- Talent Intuition numérique compatible : +10.
- Seuil final : 70.

Tous les calculs doivent être réalisés automatiquement.

## 10. Moteur de résolution D100

Générer un nombre entier aléatoire uniforme entre 1 et 100 inclus.

Les résultats critiques sont indépendants du niveau de maîtrise.

### Règles de résolution

Appliquer les conditions dans l'ordre suivant :

1. Tirage compris entre 1 et 10 : réussite critique.
2. Tirage compris entre 91 et 100 : échec critique.
3. Tirage inférieur ou égal au seuil : réussite.
4. Tirage inférieur ou égal au seuil augmenté de 10 : compromis.
5. Dans tous les autres cas : échec.

### Exemple pour un seuil de 70

| Tirage | Résultat | Cellules lumineuses |
|---|---|---|
| 1 à 10 | Réussite critique | 5 |
| 11 à 70 | Réussite | 4 |
| 71 à 80 | Compromis | 3 |
| 81 à 90 | Échec | 2 |
| 91 à 100 | Échec critique | 1 |

### Probabilités selon le seuil

| Seuil | Échec critique | Échec | Compromis | Réussite | Réussite critique |
|---|---|---|---|---|---|
| 10 | 10 % | 70 % | 10 % | 0 % | 10 % |
| 20 | 10 % | 60 % | 10 % | 10 % | 10 % |
| 30 | 10 % | 50 % | 10 % | 20 % | 10 % |
| 40 | 10 % | 40 % | 10 % | 30 % | 10 % |
| 50 | 10 % | 30 % | 10 % | 40 % | 10 % |
| 60 | 10 % | 20 % | 10 % | 50 % | 10 % |
| 70 | 10 % | 10 % | 10 % | 60 % | 10 % |

La probabilité d'une réussite complète correspond à la somme des réussites normales et critiques.

Un personnage possédant un seuil de 70 dispose donc de 70 % de chance de réussite complète et de 10 % de chance supplémentaire d'obtenir un compromis.

## 11. Design du NEXUS

Concevoir un dispositif technologique hexagonal vu de face.

### Structure physique

- Boîtier hexagonal métallique.
- Plusieurs couches de bordures mécaniques.
- Cinq cellules lumineuses hexagonales.
- Cellules réparties radialement autour du centre.
- Noyau circulaire central.
- Connexions graphiques entre le noyau et les cellules.
- Marquages industriels discrets.
- Effet de profondeur.
- Matériaux sombres.
- Légère émission lumineuse des cellules actives.

Les cinq cellules doivent être distinctes et facilement identifiables.

Le noyau central ne compte pas comme une sixième cellule.

Le dispositif doit être réalisable en SVG afin de conserver une excellente qualité d'affichage à toutes les tailles.

### États visuels

| Résultat | Cellules actives | Couleur |
|---|---|---|
| Échec critique | 1 | #FF5E76 |
| Échec | 2 | #F0A06A |
| Compromis | 3 | #E8C66C |
| Réussite | 4 | #66E4B7 |
| Réussite critique | 5 | #70DDFF |

Toutes les cellules actives doivent adopter la couleur correspondant au résultat final.

Les cellules inactives restent sombres.

### Animation de résolution

L'activation du NEXUS doit comporter plusieurs phases.

**Phase 1 : attente**

Le dispositif est inactif. Les cellules sont éteintes et le noyau émet une faible lumière bleutée.

**Phase 2 : activation**

Le noyau central s'illumine.

Les cellules commencent à clignoter indépendamment.

**Phase 3 : fluctuation**

Les cellules s'allument et s'éteignent rapidement dans un ordre irrégulier.

Le rythme diminue progressivement.

Aucun résultat ne doit pouvoir être déduit de cette phase.

**Phase 4 : stabilisation**

Les cellules se verrouillent progressivement dans leur état final.

Certaines restent allumées, tandis que les autres s'éteignent définitivement.

**Phase 5 : révélation**

Le nombre de cellules lumineuses correspond au résultat obtenu.

Le dispositif adopte la couleur finale.

Le libellé du résultat apparaît clairement sous le NEXUS.

La durée totale de l'animation doit être comprise entre deux et trois secondes.

Prévoir une option permettant de réduire ou désactiver les animations.

L'animation ne doit jamais déterminer ni modifier le résultat du tirage.

## 12. Interface du maître du jeu

Le maître du jeu est responsable du déclenchement des résolutions.

Créer une interface NEXUS Control permettant de préparer une demande.

### Configuration

Le MJ doit pouvoir :

- Sélectionner un personnage.
- Décrire l'action concernée.
- Sélectionner l'attribut utilisé.
- Valider la compatibilité de l'archétype ou de la spécialisation.
- Sélectionner un éventuel talent de maîtrise compatible.
- Visualiser le seuil de réussite calculé automatiquement.
- Visualiser les probabilités des cinq résultats.
- Envoyer la demande de résolution au joueur.
- Annuler une demande encore inactive.
- Consulter les résultats précédents.

Les talents de capacité doivent pouvoir être consultés, mais ne doivent pas générer automatiquement de bonus numérique.

Le MJ ne doit effectuer aucun calcul manuel.

Ne pas demander au MJ de saisir directement le niveau de maîtrise : celui-ci doit être récupéré depuis la fiche du personnage.

## 13. Interface du joueur

Lorsqu'une demande de résolution est envoyée, le joueur reçoit une fenêtre dédiée au NEXUS.

Afficher :

- L'action demandée.
- L'attribut utilisé.
- Son niveau de maîtrise.
- L'archétype ou la spécialisation mobilisée, le cas échéant.
- Le talent utilisé, le cas échéant.
- Le dispositif NEXUS.
- Un bouton d'activation.

Le joueur ne peut pas modifier les paramètres d'une demande préparée par le MJ.

Par défaut, ne pas afficher le seuil numérique ni le tirage D100.

Le joueur doit découvrir le résultat principalement à travers l'animation et le nombre de cellules lumineuses.

Une demande ne peut être activée qu'une seule fois.

## 14. Cycle de vie d'une résolution

Prévoir les états suivants :

- Draft : demande en cours de préparation.
- Pending : demande envoyée au joueur.
- Resolving : demande en cours de résolution.
- Resolved : résultat calculé et enregistré.
- Cancelled : demande annulée.

Le cycle normal est le suivant :

1. Le joueur décrit une action.
2. Le MJ décide si une résolution est nécessaire.
3. Le MJ configure la demande.
4. Le joueur reçoit la demande.
5. Le joueur active le NEXUS.
6. Le serveur calcule et enregistre le résultat.
7. Le frontend déclenche l'animation.
8. Le résultat est révélé.
9. Le MJ interprète les conséquences.
10. La narration reprend.

Le système doit empêcher les doubles activations et les tirages multiples pour une même demande.

Le résultat doit être calculé côté serveur et persisté avant le lancement de l'animation.

## 15. Philosophie des résolutions

Les jets doivent rester exceptionnels.

Une résolution NEXUS ne doit être demandée que lorsqu'une action possède une issue incertaine et des conséquences intéressantes.

### Action maîtrisée

Réussite automatique lorsque le personnage dispose des connaissances, des capacités et des moyens nécessaires, sans risque significatif.

### Action incertaine

Activation du NEXUS lorsque la réussite n'est pas garantie et que l'échec peut produire une conséquence pertinente.

### Action impossible

Aucune résolution lorsque l'action est irréalisable dans les circonstances présentes.

Un échec ne doit pas pouvoir être suivi immédiatement d'un nouveau tirage identique.

Les circonstances doivent évoluer ou le joueur doit proposer une approche différente.

Ne pas implémenter de modificateur numérique de difficulté pour cette première version.

## 16. Signification narrative des résultats

| Résultat | Signification |
|---|---|
| Réussite critique | Objectif atteint avec un avantage supplémentaire. |
| Réussite | Objectif pleinement atteint. |
| Compromis | Objectif partiellement atteint ou atteint avec une contrepartie. |
| Échec | Objectif non atteint. |
| Échec critique | Objectif non atteint et aggravation significative de la situation. |

Les conséquences sont déterminées par le MJ en fonction du contexte narratif.

Le moteur ne doit pas générer automatiquement des blessures, dégâts ou sanctions.

## 17. Architecture des données

Prévoir des modèles TypeScript pour les entités suivantes :

- Attribute
- MasteryLevel
- CharacterAttributes
- Archetype
- Specialization
- Talent
- TalentType
- Character
- NexusRequest
- NexusResult
- NexusOutcome
- NexusRequestStatus

Prévoir des fonctions métier indépendantes pour :

- Valider le classement des attributs.
- Déterminer les trois attributs les plus élevés.
- Identifier l'archétype correspondant.
- Identifier la spécialisation.
- Récupérer le talent signature.
- Calculer le seuil de réussite.
- Calculer les probabilités de chaque résultat.
- Générer un tirage D100.
- Déterminer le résultat du NEXUS.
- Déterminer le nombre de cellules lumineuses.
- Déterminer la couleur associée au résultat.

Les données dérivées du personnage ne doivent pas être dupliquées inutilement en base de données.

Les demandes de résolution doivent en revanche conserver un instantané des paramètres utilisés au moment du tirage.

## 18. Composants à développer

### Personnage

- AttributeIndicator
- AttributeRanking
- CharacterCreator
- CharacterSheet
- ArchetypeDisplay
- SpecializationDisplay
- TalentCard
- ArchetypeTable
- TalentCatalog

### NEXUS

- NexusDevice
- NexusCell
- NexusCore
- NexusAnimation
- NexusOutcomeDisplay
- NexusProbabilityBar
- NexusGameMasterPanel
- NexusPlayerDialog
- NexusRequestHistory

Le composant NexusDevice doit être indépendant du moteur probabiliste.

Il doit pouvoir recevoir un résultat prédéfini afin de permettre la prévisualisation et les tests visuels.

## 19. Tests et validation

Tester systématiquement :

- Les 120 classements possibles des cinq attributs.
- La correspondance avec les 10 archétypes.
- La correspondance avec les 30 spécialisations.
- La validité du talent signature associé.
- L'interdiction des niveaux de maîtrise dupliqués.
- Le calcul des seuils de 10 à 70.
- Les limites de chaque plage du D100.
- La priorité des résultats critiques.
- L'impossibilité de cumuler plusieurs bonus identiques.
- La correspondance entre le résultat et les cellules lumineuses.
- La protection contre les doubles activations.
- L'indépendance du moteur et de l'animation.
- La synchronisation des demandes entre le MJ et le joueur.

Pour chaque seuil possible, vérifier les 100 valeurs du D100 afin de garantir la conformité exacte des probabilités.

## 20. Livrables attendus

Créer une première version fonctionnelle contenant :

1. Un générateur de personnage interactif.
2. Une fiche de personnage minimaliste.
3. Le référentiel complet des 10 archétypes et 30 talents.
4. Le moteur de résolution NEXUS.
5. Le dispositif hexagonal animé.
6. Une interface de configuration pour le MJ.
7. Une interface d'activation pour le joueur.
8. Un historique des résolutions.
9. Une interface de démonstration permettant de tester les cinq résultats du NEXUS.
10. Des tests unitaires couvrant les règles métier.

Ne pas ajouter de mécaniques de jeu non spécifiées.

Privilégier une architecture extensible, une expérience utilisateur fluide et une cohérence graphique forte.

Le résultat doit être fonctionnel et interactif, et non une simple maquette statique.