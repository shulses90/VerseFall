import { ApproachType, EndingType, Language } from '../types';

type Localized = Record<Language, string>;

interface SceneChoice {
  text: Localized;
  approach: ApproachType;
  riskHint: Localized;
}

/** Une scène écrite qui remplace, à un tour donné, la scène commune de l'acte. Les effets restent ceux de l'acte. */
export interface SceneVariant {
  location: Localized;
  quote: Localized;
  scene: Localized;
  choices: SceneChoice[];
}

/** Sans ces scènes, les tours 3 et 4 racontaient la même chose, et les tours 5, 6 et 7 aussi. */
export const SCENE_VARIANTS: Partial<Record<number, SceneVariant>> = {
  4: {
    location: { fr: 'Forge des Sceaux · Orbite Morte', en: 'Forge of Seals · Dead Orbit' },
    quote: {
      fr: 'Ces chaînes ont été coulées ici, Commandant. Et les ouvriers sont encore à leur poste.',
      en: 'The chains were cast here, Commander. And the smiths are still at their stations.',
    },
    scene: {
      fr: `Les éclats de la prison vous mènent à une forge perdue autour d'une planète éteinte. Des milliers d'artisans s'y tiennent debout, changés en cristal, le marteau encore levé. Sur leurs enclumes, la même marque dorée que sur les liens du Démon. Un seul creuset brûle toujours : quelqu'un, il y a peu, a commandé de nouvelles chaînes. À votre mesure.`,
      en: `The shards of the vault lead you to a forge lost around a dead planet. Thousands of smiths stand there, turned to crystal, hammers still raised. Their anvils bear the same golden mark as the Demon's bonds. One crucible still burns: someone has lately ordered new chains. In your size.`,
    },
    choices: [
      {
        text: {
          fr: 'Lire la mémoire du cristal pour apprendre le nom de celui qui a commandé les chaînes',
          en: 'Read the crystal\'s memory to learn who ordered the chains',
        },
        approach: 'espionage',
        riskHint: { fr: '+Lucidité · -Forces', en: '+Insight · -Forces' },
      },
      {
        text: {
          fr: 'Montrer la forge aux secteurs voisins et leur jurer qu\'aucun peuple ne portera ces chaînes',
          en: 'Show the forge to neighboring sectors and swear that no people will wear these chains',
        },
        approach: 'diplomacy',
        riskHint: { fr: '+Alliance · +Cohésion', en: '+Alliance · +Cohesion' },
      },
      {
        text: {
          fr: 'Rallumer les creusets et forger vos propres chaînes, avant que l\'ennemi ne s\'en serve',
          en: 'Relight the crucibles and forge chains of your own before the enemy uses theirs',
        },
        approach: 'assault',
        riskHint: { fr: '+Forces · Voie Tyrannique', en: '+Forces · Tyrannical path' },
      },
    ],
  },
  6: {
    location: { fr: 'Port des Réfugiés · Anneau Brisé', en: 'Refugee Harbor · Broken Ring' },
    quote: {
      fr: 'Ils ne fuient plus les Démons. Ils font la queue devant les cathédrales blanches.',
      en: 'They no longer flee the Demons. They are queuing outside the white cathedrals.',
    },
    scene: {
      fr: `Des millions de réfugiés s'entassent sur un anneau orbital fendu en deux. À une extrémité, des Démons épuisés gardent les brèches contre les revenants, sans que personne ne leur ait rien demandé. À l'autre, une cathédrale d'albâtre ouvre ses portes et promet la fin de la peur. Ceux qui entrent n'en ressortent pas. On entend seulement leurs voix s'arrêter, l'une après l'autre.`,
      en: `Millions of refugees crowd an orbital ring split in two. At one end, exhausted Demons hold the breaches against the revenants, though no one asked them to. At the other, an alabaster cathedral opens its doors and promises an end to fear. Those who enter do not come out. You only hear their voices stop, one after another.`,
    },
    choices: [
      {
        text: {
          fr: 'Faire asseoir réfugiés, voisins et Démons à la même table, et partager la garde de l\'anneau',
          en: 'Seat refugees, neighbors and Demons at one table, and share the watch over the ring',
        },
        approach: 'diplomacy',
        riskHint: { fr: '+Alliances · +Lucidité · Voie de l\'Éveil', en: '+Alliances · +Insight · Awakening path' },
      },
      {
        text: {
          fr: 'Entrer dans la cathédrale parmi la foule et couper le chant qui fige les voix',
          en: 'Enter the cathedral among the crowd and cut the chant that stills the voices',
        },
        approach: 'espionage',
        riskHint: { fr: '-Silence · +Lucidité', en: '-Silence · +Insight' },
      },
      {
        text: {
          fr: 'Prendre l\'anneau par les armes et enrôler tous ceux qui tiennent debout',
          en: 'Take the ring by force and conscript everyone who can stand',
        },
        approach: 'assault',
        riskHint: { fr: '+Forces · -Alliances · Risque Tyrannique', en: '+Forces · -Alliances · Tyrannical risk' },
      },
    ],
  },
  7: {
    location: { fr: 'Dernière Escale · Seuil du Sanctuaire', en: 'Last Haven · Threshold of the Sanctum' },
    quote: {
      fr: 'Demain, on ne reviendra pas en arrière. Les équipages voudraient vous entendre, Commandant.',
      en: 'After tomorrow there is no way back. The crews would like to hear you, Commander.',
    },
    scene: {
      fr: `La flotte mouille à la lisière du dernier sanctuaire. Le Silence est si proche que les moteurs tournent sans bruit et que les bougies brûlent sans trembler. Une lettre vous attend dans votre cabine, écrite de votre propre main, à une date qui n'existe pas encore. Elle ne contient qu'une question : que garderez-vous, quand vous pourrez tout arrêter ?`,
      en: `The fleet lies at anchor on the edge of the last sanctum. The Silence is so near that engines run without a sound and candles burn without a flicker. A letter waits in your cabin, in your own handwriting, dated from a day that does not exist yet. It holds a single question: what will you keep, once you can stop everything?`,
    },
    choices: [
      {
        text: {
          fr: 'Lire la lettre à voix haute devant tous les équipages, et laisser chaque peuple répondre',
          en: 'Read the letter aloud to every crew, and let each people answer',
        },
        approach: 'diplomacy',
        riskHint: { fr: '+Alliances · +Lucidité · Voie de l\'Éveil', en: '+Alliances · +Insight · Awakening path' },
      },
      {
        text: {
          fr: 'Suivre l\'encre jusqu\'à sa source, pour ouvrir une faille dans le Silence',
          en: 'Trace the ink to its source, to open a breach in the Silence',
        },
        approach: 'arcane',
        riskHint: { fr: '-Silence · +Lucidité', en: '-Silence · +Insight' },
      },
      {
        text: {
          fr: 'Brûler la lettre et armer toutes les batteries : la réponse, c\'est vous qui la donnerez',
          en: 'Burn the letter and arm every battery: the answer will be yours alone',
        },
        approach: 'assault',
        riskHint: { fr: '+Forces · -Alliances · Risque Tyrannique', en: '+Forces · -Alliances · Tyrannical risk' },
      },
    ],
  },
};

/** Épilogues d'une fin arrivée avant l'heure : sans eux, l'écran de fin reprenait une scène ordinaire. */
export const EARLY_EPILOGUES: Partial<Record<EndingType, Localized>> = {
  stagnation: {
    fr: `Le Silence n'a pas attendu la dernière bataille. Il est monté tour après tour, dans les couloirs, dans les voix, dans les mains. Un matin, plus personne n'a donné l'ordre suivant. Les six secteurs brillent, parfaits et immobiles, comme une ville sous la neige que personne ne traversera.`,
    en: `The Silence did not wait for the final battle. It rose turn after turn, through corridors, through voices, through hands. One morning, no one gave the next order. The six sectors shine, perfect and still, like a city under snow that no one will ever cross.`,
  },
  collapse: {
    fr: `Il ne restait plus assez de vaisseaux pour tenir la ligne, ou plus assez de confiance pour tenir ensemble. Les secteurs se sont tus un par un, non pas figés, mais vides. Quelque part, une balise appelle encore votre nom. Un autre l'entendra peut-être, et fera mieux.`,
    en: `There were no longer enough ships to hold the line, or enough trust to hold together. The sectors fell quiet one by one, not frozen, but empty. Somewhere, a beacon still calls your name. Someone else may hear it, and do better.`,
  },
};
