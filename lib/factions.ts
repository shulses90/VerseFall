import { FactionId, ResourceDelta, ResourceState, VisualMood } from '../types';
import { assetUrl } from './build';

export interface FactionConfig {
  id: FactionId;
  accentHex: string;
  secondaryHex: string;
  imageUrl: string;
  visualMood: VisualMood;
  mapPos: { x: number; y: number }; // Normalized 0..1 coordinates on astrolabe star-map
  startingResources: ResourceState;
  advisor: {
    name: string;
    title: { fr: string; en: string };
  };
  doctrine: {
    name: { fr: string; en: string };
    summary: { fr: string; en: string };
    // Applied as bonus modifiers during gameplay
    bonusKey: keyof ResourceState;
    bonusAmount: number;
  };
  directive: {
    id: string;
    name: { fr: string; en: string };
    description: { fr: string; en: string };
    cooldownTurns: number;
    deltas: ResourceDelta;
    boostsDiplomacy?: boolean;
  };
}

export const TITLE_KEY_ART_URL =
  assetUrl('images/title_versefall_keyart_1798389608534.webp');

export const MOOD_IMAGE_MAP: Record<VisualMood, string> = {
  citadel: assetUrl('images/faction_aethelgard_citadel_1798389608245.webp'),
  sanctuary: assetUrl('images/faction_veridian_sanctuary_1798389609503.webp'),
  spire: assetUrl('images/faction_chronomach_spire_1798389610044.webp'),
  cathedral: assetUrl('images/faction_celestial_cathedral_1798389611426.webp'),
  nexus: assetUrl('images/faction_weavers_loom_1798400314874.webp'),
  olympus: assetUrl('images/faction_pantheon_throne_1798400316465.webp'),
  eclipse: assetUrl('images/title_versefall_keyart_1798389608534.webp'),
};

export const FACTION_LIST: FactionId[] = [
  'aethelgard',
  'veridian',
  'chronomach',
  'celestial',
  'weavers',
  'pantheon',
];

export const FACTIONS: Record<FactionId, FactionConfig> = {
  aethelgard: {
    id: 'aethelgard',
    accentHex: '#E5A93C',
    secondaryHex: '#60A5FA',
    imageUrl: MOOD_IMAGE_MAP.citadel,
    visualMood: 'citadel',
    mapPos: { x: 0.22, y: 0.26 },
    startingResources: { forces: 78, cohesion: 60, insight: 22, silence: 14 },
    advisor: {
      name: 'Amiral Cassian Vane',
      title: { fr: 'Directeur des Opérations Orbitales', en: 'Director of Orbital Operations' },
    },
    doctrine: {
      name: { fr: 'Dividende Industriel', en: 'Industrial Dividend' },
      summary: {
        fr: '+3 Forces supplémentaires à chaque gain militaire ; les pertes de forces sont réduites.',
        en: '+3 bonus Forces on military gains; fleet attrition is reduced.',
      },
      bonusKey: 'forces',
      bonusAmount: 3,
    },
    directive: {
      id: 'orbital_barrage',
      name: { fr: 'Frappe de Précision', en: 'Orbital Precision Strike' },
      description: {
        fr: 'Déploie une salve de drones autonomes : +12 Forces, -6 Silence, -4 Cohésion.',
        en: 'Deploy autonomous orbital drones: +12 Forces, -6 Silence, -4 Cohesion.',
      },
      cooldownTurns: 3,
      deltas: { forces: 12, silence: -6, cohesion: -4 },
    },
  },
  veridian: {
    id: 'veridian',
    accentHex: '#34D399',
    secondaryHex: '#A3E635',
    imageUrl: MOOD_IMAGE_MAP.sanctuary,
    visualMood: 'sanctuary',
    mapPos: { x: 0.78, y: 0.25 },
    startingResources: { forces: 64, cohesion: 76, insight: 28, silence: 12 },
    advisor: {
      name: 'Archidruidesse Sylvael',
      title: { fr: 'Voix des Racines Anciennes', en: 'Voice of the Elder Roots' },
    },
    doctrine: {
      name: { fr: 'Cycle Symbiotique', en: 'Symbiotic Cycle' },
      summary: {
        fr: '+3 Cohésion supplémentaires à chaque action unificatrice ; résiste à la corruption des cultes.',
        en: '+3 bonus Cohesion on unifying actions; resists cultist corruption.',
      },
      bonusKey: 'cohesion',
      bonusAmount: 3,
    },
    directive: {
      id: 'vital_bloom',
      name: { fr: 'Éveil de la Sève', en: 'World-Tree Renewal' },
      description: {
        fr: 'Harmonise les mondes vivants : +14 Cohésion, +6 Forces, -4 Silence.',
        en: 'Harmonize living worlds: +14 Cohesion, +6 Forces, -4 Silence.',
      },
      cooldownTurns: 3,
      deltas: { cohesion: 14, forces: 6, silence: -4 },
    },
  },
  chronomach: {
    id: 'chronomach',
    accentHex: '#38BDF8',
    secondaryHex: '#E5A93C',
    imageUrl: MOOD_IMAGE_MAP.spire,
    visualMood: 'spire',
    mapPos: { x: 0.16, y: 0.66 },
    startingResources: { forces: 58, cohesion: 56, insight: 40, silence: 14 },
    advisor: {
      name: 'Kaelen « Zero-Tick »',
      title: { fr: 'Architecte des Réseaux Fantômes', en: 'Architect of Ghost Networks' },
    },
    doctrine: {
      name: { fr: 'Infiltration Temporelle', en: 'Chrono-Espionage' },
      summary: {
        fr: '+4 Lucidité supplémentaires lors des enquêtes et interceptions de données.',
        en: '+4 bonus Insight when investigating cults or intercepting signals.',
      },
      bonusKey: 'insight',
      bonusAmount: 4,
    },
    directive: {
      id: 'ghost_protocol',
      name: { fr: 'Protocole Fantôme', en: 'Ghost Protocol' },
      description: {
        fr: 'Infiltre les transmissions adverses : +14 Lucidité, -8 Silence.',
        en: 'Infiltrate adversary channels: +14 Insight, -8 Silence.',
      },
      cooldownTurns: 3,
      deltas: { insight: 14, silence: -8 },
    },
  },
  celestial: {
    id: 'celestial',
    accentHex: '#F3E8C8',
    secondaryHex: '#E5A93C',
    imageUrl: MOOD_IMAGE_MAP.cathedral,
    visualMood: 'cathedral',
    mapPos: { x: 0.84, y: 0.66 },
    startingResources: { forces: 74, cohesion: 74, insight: 18, silence: 20 },
    advisor: {
      name: 'Inquisitrice Séraphina',
      title: { fr: 'Gardienne du Dogme Solaire', en: 'Warden of the Solar Dogma' },
    },
    doctrine: {
      name: { fr: 'Ferveur Inébranlable', en: 'Unwavering Fervor' },
      summary: {
        fr: '+3 Forces et haute discipline, mais la proximité avec les Célestes accélère le Silence.',
        en: '+3 Forces and iron discipline, though proximity to the Célestes raises Silence faster.',
      },
      bonusKey: 'forces',
      bonusAmount: 3,
    },
    directive: {
      id: 'sanctified_decree',
      name: { fr: 'Décret Sanctifié', en: 'Sanctified Decree' },
      description: {
        fr: 'Rallie les légions par la foi : +12 Cohésion, +10 Forces, mais +4 Silence.',
        en: 'Rally legions through faith: +12 Cohesion, +10 Forces, at the cost of +4 Silence.',
      },
      cooldownTurns: 3,
      deltas: { cohesion: 12, forces: 10, silence: 4 },
    },
  },
  weavers: {
    id: 'weavers',
    accentHex: '#A78BFA',
    secondaryHex: '#E5A93C',
    imageUrl: MOOD_IMAGE_MAP.nexus,
    visualMood: 'nexus',
    mapPos: { x: 0.36, y: 0.84 },
    startingResources: { forces: 56, cohesion: 68, insight: 44, silence: 10 },
    advisor: {
      name: 'Oracule Lyra Solis',
      title: { fr: 'Gardienne du Métier Astral', en: 'Keeper of the Astral Loom' },
    },
    doctrine: {
      name: { fr: 'Lecture des Fils', en: 'Thread Reading' },
      summary: {
        fr: '+4 Lucidité supplémentaires et perception accrue de la prison de L\'Absolu.',
        en: '+4 bonus Insight and heightened perception of L\'Absolu\'s prison.',
      },
      bonusKey: 'insight',
      bonusAmount: 4,
    },
    directive: {
      id: 'loom_rewind',
      name: { fr: 'Tissage d\'Équilibre', en: 'Astral Threading' },
      description: {
        fr: 'Purifie une faille cristalline : -10 Silence, +10 Lucidité et améliore la diplomatie.',
        en: 'Purge a crystalline fracture: -10 Silence, +10 Insight, and improves diplomacy.',
      },
      cooldownTurns: 3,
      deltas: { silence: -10, insight: 10 },
      boostsDiplomacy: true,
    },
  },
  pantheon: {
    id: 'pantheon',
    accentHex: '#F59E0B',
    secondaryHex: '#F97316',
    imageUrl: MOOD_IMAGE_MAP.olympus,
    visualMood: 'olympus',
    mapPos: { x: 0.64, y: 0.84 },
    startingResources: { forces: 82, cohesion: 70, insight: 24, silence: 14 },
    advisor: {
      name: 'Stratège Achilleos',
      title: { fr: 'Héraut des Champions', en: 'Herald of the Champions' },
    },
    doctrine: {
      name: { fr: 'Épopée Vivante', en: 'Living Legend' },
      summary: {
        fr: '+3 Cohésion et rayonnement diplomatique lorsque vous menez des actions héroïques.',
        en: '+3 Cohesion and diplomatic prestige when leading heroic deeds.',
      },
      bonusKey: 'cohesion',
      bonusAmount: 3,
    },
    directive: {
      id: 'mythic_rally',
      name: { fr: 'Serment des Demi-Dieux', en: 'Oath of Demigods' },
      description: {
        fr: 'Envoie vos champions inspirer les secteurs voisins : +10 Forces, +8 Cohésion et renforce une alliance.',
        en: 'Dispatch champions to inspire nearby sectors: +10 Forces, +8 Cohesion, and boosts an alliance.',
      },
      cooldownTurns: 3,
      deltas: { forces: 10, cohesion: 8 },
      boostsDiplomacy: true,
    },
  },
};
