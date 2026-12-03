import type { Attribute } from "./attributes";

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

// Source unique (spec §4-5) : fiche et catalogue lisent ce tableau. Aucun talent.
export const ARCHETYPES: readonly Archetype[] = [
  {
    id: "armorer",
    attributes: ["FOR", "DEX", "INT"],
    name: "Armurier",
    description: "Maîtrise des armes, de leur maniement et de leur adaptation.",
    specializations: [
      {
        id: "gunner",
        dominant: "FOR",
        name: "Artilleur",
        description: "Manie les armements lourds et les équipements imposants."
      },
      {
        id: "marksman",
        dominant: "DEX",
        name: "Tireur d'élite",
        description: "Excelle dans les tirs précis et l'observation des cibles."
      },
      {
        id: "weapons_designer",
        dominant: "INT",
        name: "Concepteur",
        description: "Conçoit, entretient et adapte les systèmes d'armement."
      }
    ]
  },
  {
    id: "mercenary",
    attributes: ["FOR", "DEX", "CHA"],
    name: "Mercenaire",
    description: "Combattant professionnel, habitué aux missions à risque.",
    specializations: [
      {
        id: "assault",
        dominant: "FOR",
        name: "Assaillant",
        description: "Prend l'initiative dans les confrontations et les passages difficiles."
      },
      {
        id: "duelist",
        dominant: "DEX",
        name: "Duelliste",
        description: "Privilégie la mobilité, les esquives et les affrontements individuels."
      },
      {
        id: "bounty_hunter",
        dominant: "CHA",
        name: "Chasseur de primes",
        description: "Recherche des individus et mobilise ses contacts professionnels."
      }
    ]
  },
  {
    id: "brawler",
    attributes: ["FOR", "DEX", "END"],
    name: "Bagarreur",
    description: "Spécialiste des affrontements physiques et du corps-à-corps.",
    specializations: [
      {
        id: "colossus",
        dominant: "FOR",
        name: "Colosse",
        description: "S'appuie sur sa puissance pour surmonter les obstacles physiques."
      },
      {
        id: "pugilist",
        dominant: "DEX",
        name: "Pugiliste",
        description: "Maîtrise les mouvements et les techniques de combat rapproché."
      },
      {
        id: "unyielding",
        dominant: "END",
        name: "Inébranlable",
        description: "Persévère malgré les efforts prolongés et les conditions éprouvantes."
      }
    ]
  },
  {
    id: "strategist",
    attributes: ["FOR", "INT", "CHA"],
    name: "Stratège",
    description: "Coordonne les opérations, anticipe et dirige son équipe.",
    specializations: [
      {
        id: "field_officer",
        dominant: "FOR",
        name: "Officier de terrain",
        description: "Conduit son équipe au cœur des opérations."
      },
      {
        id: "tactician",
        dominant: "INT",
        name: "Tacticien",
        description: "Analyse les situations complexes et anticipe les menaces."
      },
      {
        id: "commander",
        dominant: "CHA",
        name: "Commandant",
        description: "Organise ses alliés et dirige les actions collectives."
      }
    ]
  },
  {
    id: "mechanic",
    attributes: ["FOR", "INT", "END"],
    name: "Mécano",
    description: "Entretient, répare et adapte les machines et les vaisseaux.",
    specializations: [
      {
        id: "machinist",
        dominant: "FOR",
        name: "Machiniste",
        description: "Intervient sur les machines lourdes et improvise des réparations."
      },
      {
        id: "engineer",
        dominant: "INT",
        name: "Ingénieur",
        description: "Diagnostique les pannes et comprend les systèmes mécaniques complexes."
      },
      {
        id: "maintainer",
        dominant: "END",
        name: "Mainteneur",
        description: "Assure la continuité des équipements dans les conditions difficiles."
      }
    ]
  },
  {
    id: "protector",
    attributes: ["FOR", "CHA", "END"],
    name: "Protecteur",
    description: "Assure la sécurité et la cohésion de ses compagnons.",
    specializations: [
      {
        id: "bodyguard",
        dominant: "FOR",
        name: "Garde du corps",
        description: "Protège directement ses compagnons face au danger."
      },
      {
        id: "mediator",
        dominant: "CHA",
        name: "Médiateur",
        description: "Apaise les tensions et favorise la coopération."
      },
      {
        id: "sentinel",
        dominant: "END",
        name: "Sentinelle",
        description: "Surveille les lieux et maintient sa vigilance dans la durée."
      }
    ]
  },
  {
    id: "ghost",
    attributes: ["DEX", "INT", "CHA"],
    name: "Fantôme",
    description: "Excelle dans l'infiltration, l'espionnage et la dissimulation.",
    specializations: [
      {
        id: "infiltrator",
        dominant: "DEX",
        name: "Infiltrateur",
        description: "Se déplace discrètement dans les espaces surveillés."
      },
      {
        id: "digital_spy",
        dominant: "INT",
        name: "Espion numérique",
        description: "Recherche des renseignements et dissimule ses traces numériques."
      },
      {
        id: "impostor",
        dominant: "CHA",
        name: "Imposteur",
        description: "Adopte des identités crédibles et déjoue la méfiance."
      }
    ]
  },
  {
    id: "tech",
    attributes: ["DEX", "INT", "END"],
    name: "Techno",
    description: "Maîtrise les systèmes informatiques et électroniques.",
    specializations: [
      {
        id: "technician",
        dominant: "DEX",
        name: "Technicien",
        description: "Réalise des interventions électroniques de précision."
      },
      {
        id: "architect",
        dominant: "INT",
        name: "Architecte",
        description: "Analyse les réseaux, logiciels et systèmes informatiques."
      },
      {
        id: "operator",
        dominant: "END",
        name: "Opérateur",
        description: "Maintient les opérations informatiques en environnement perturbé."
      }
    ]
  },
  {
    id: "wanderer",
    attributes: ["DEX", "CHA", "END"],
    name: "Vagabond",
    description: "Explore l'inconnu et se débrouille loin des territoires familiers.",
    specializations: [
      {
        id: "scout",
        dominant: "DEX",
        name: "Éclaireur",
        description: "Repère les itinéraires et reconnaît les territoires inconnus."
      },
      {
        id: "smuggler",
        dominant: "CHA",
        name: "Contrebandier",
        description: "Mobilise les réseaux informels et trouve des ressources rares."
      },
      {
        id: "explorer",
        dominant: "END",
        name: "Explorateur",
        description: "S'adapte aux milieux hostiles et aux expéditions prolongées."
      }
    ]
  },
  {
    id: "lab_rat",
    attributes: ["INT", "CHA", "END"],
    name: "Rat de labo",
    description: "Étudie le vivant, les sciences et les phénomènes inconnus.",
    specializations: [
      {
        id: "researcher",
        dominant: "INT",
        name: "Chercheur",
        description: "Analyse les phénomènes scientifiques et les découvertes inconnues."
      },
      {
        id: "physician",
        dominant: "CHA",
        name: "Médecin",
        description: "Soigne les individus et facilite leur prise en charge."
      },
      {
        id: "experimenter",
        dominant: "END",
        name: "Expérimentateur",
        description: "Mène des expériences dans des conditions difficiles ou inhabituelles."
      }
    ]
  }
];
