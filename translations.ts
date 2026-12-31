import { ApproachType, DiplomaticStanding, EndingType, FactionId, Language, RollOutcome } from './types';
import { MetricStatus } from './lib/gameEngine';

interface TranslationDict {
  title: string;
  subtitle: string;
  tagline: string;
  startCampaign: string;
  resumeCampaign: string;
  controlHint: string;
  imageCredit: string;
  chroniclesCompleted: string;
  selectFactionTitle: string;
  selectFactionSubtitle: string;
  takeCommand: string;
  backToTitle: string;
  doctrineLabel: string;
  directiveLabel: string;
  advisorLabel: string;
  campaignModeLabel: string;
  modeAi: string;
  modeOffline: string;
  modeAiHint: string;
  modeOfflineHint: string;
  actLabel: string;
  turnLabel: string;
  acts: Record<1 | 2 | 3 | 4, { title: string; objective: string }>;
  metrics: {
    forces: string;
    cohesion: string;
    insight: string;
    silence: string;
  };
  metricStatus: Record<MetricStatus, string>;
  approaches: Record<ApproachType, string>;
  standings: Record<DiplomaticStanding, string>;
  hud: {
    map: string;
    codex: string;
    audio: string;
    mute: string;
    unmute: string;
    pause: string;
    alliesCount: string;
    streak: string;
    surgeTokens: string;
  };
  tactics: {
    oddsLabel: string;
    oddsSafe: string;
    oddsTense: string;
    oddsRisky: string;
    surgeLabel: string;
    surgeActive: string;
    surgeHint: string;
    surgeResetDirective: string;
    rollingLabel: string;
    outcomes: Record<RollOutcome, { title: string; note: string }>;
    relicDraftTitle: string;
    relicDraftSubtitle: string;
    relicChoose: string;
    activeRelicsLabel: string;
    crisisWarning: string;
    crisisDefused: string;
    crisisPenalty: string;
    sectorOpTitle: string;
    sectorOpUsed: string;
    opEnvoy: string;
    opEnvoyCost: string;
    opProbe: string;
    opProbeCost: string;
    opFortify: string;
    opFortifyCost: string;
    dangerCritical: string;
  };
  scene: {
    intensityLow: string;
    intensityMedium: string;
    intensityHigh: string;
    skipTyping: string;
    pastTurns: string;
    hideArchive: string;
    directiveReady: string;
    directiveCooldown: string;
    directiveActivated: string;
    customOrderPlaceholder: string;
    sendOrder: string;
    analyzing: string;
    errorTitle: string;
    retryAi: string;
    switchOffline: string;
    newLoreUnlocked: string;
  };
  mapPanel: {
    title: string;
    coreLabel: string;
    influence: string;
    rift: string;
    standing: string;
    yourRealm: string;
    allianceMatrix: string;
    crisisBadge: string;
  };
  codex: {
    title: string;
    searchPlaceholder: string;
    allCategories: string;
    locked: string;
    selectPrompt: string;
    unlockedProgress: string;
    close: string;
  };
  pauseModal: {
    title: string;
    resume: string;
    saveAndTitle: string;
    restart: string;
    volume: string;
    language: string;
    mode: string;
  };
  endings: Record<
    EndingType,
    { title: string; verdict: string; tone: 'victory' | 'neutral' | 'defeat' }
  >;
  endScreen: {
    turnsSurvived: string;
    alliesUnited: string;
    bestStreak: string;
    codexDiscovered: string;
    finalSilence: string;
    playAgain: string;
    returnTitle: string;
  };
  factions: Record<FactionId, { name: string; archetype: string; description: string }>;
}

export const translations: Record<Language, TranslationDict> = {
  fr: {
    title: 'VerseFall',
    subtitle: 'La Guerre des Absolus',
    tagline:
      'Commandez l\'une des six puissances du multivers, démêlez le complot du Grand Silence et choisissez le destin du libre arbitre.',
    startCampaign: 'Nouvelle Campagne',
    resumeCampaign: 'Reprendre la Chronique',
    controlHint: 'Entrée Démarrer · 1-3 Décisions · S Surcharge · G Carte · C Codex · Échap Pause',
    imageCredit: 'Images créées avec une IA.',
    chroniclesCompleted: 'Chroniques achevées',
    selectFactionTitle: 'Choisissez Votre Commandement',
    selectFactionSubtitle:
      'Chaque faction dispose de ses ressources initiales, d\'une doctrine passive et d\'une directive tactique unique.',
    takeCommand: 'Prendre le Commandement',
    backToTitle: 'Retour',
    doctrineLabel: 'Doctrine Passive',
    directiveLabel: 'Directive Tactique',
    advisorLabel: 'Conseiller Principal',
    campaignModeLabel: 'Moteur Narratif',
    modeAi: 'Storyweaver IA (Gemini)',
    modeOffline: 'Chronique Hors-Ligne',
    modeAiHint: 'Narration dynamique générée par Gemini avec ordres libres.',
    modeOfflineHint: 'Campagne scénarisée en 4 actes jouable instantanément sans latence.',
    actLabel: 'Acte',
    turnLabel: 'Tour',
    acts: {
      1: {
        title: 'Le Chaos Montant',
        objective: 'Contenir les revenants et enquêter sur les cultes d\'albâtre.',
      },
      2: {
        title: 'Le Prisonnier de Verre',
        objective: 'Entrer en contact avec L\'Absolu et percer le secret de ses geôliers.',
      },
      3: {
        title: 'La Déchirure Démoniaque',
        objective: 'Démasquer les Célestes et rallier les secteurs à votre coalition.',
      },
      4: {
        title: 'La Guerre du Silence',
        objective: 'Affronter l\'Ange Parfait et sceller le destin du multivers.',
      },
    },
    metrics: {
      forces: 'Forces',
      cohesion: 'Cohésion',
      insight: 'Lucidité',
      silence: 'Silence',
    },
    metricStatus: {
      critical: 'Critique',
      strained: 'Tendu',
      stable: 'Stable',
      dominant: 'Optimal',
    },
    approaches: {
      diplomacy: 'Diplomatie',
      espionage: 'Enquête',
      assault: 'Assaut',
      arcane: 'Arcane',
    },
    standings: {
      hostile: 'Hostile',
      suspicious: 'Méfiant',
      neutral: 'Neutre',
      allied: 'Allié',
      united: 'Uni',
    },
    hud: {
      map: 'Carte',
      codex: 'Codex',
      audio: 'Audio',
      mute: 'Couper le son',
      unmute: 'Activer le son',
      pause: 'Pause',
      alliesCount: 'Alliés',
      streak: 'Série',
      surgeTokens: 'Élan',
    },
    tactics: {
      oddsLabel: 'Succès',
      oddsSafe: 'Favorable',
      oddsTense: 'Tendu',
      oddsRisky: 'Périlleux',
      surgeLabel: 'Surcharge +25%',
      surgeActive: 'Surcharge Armée (+25%)',
      surgeHint: 'Dépensez 1 Élan pour sécuriser le prochain jet ou recharger votre Directive.',
      surgeResetDirective: 'Recharger Directive (1 Élan)',
      rollingLabel: 'Résolution tactique...',
      outcomes: {
        triumph: {
          title: 'Triomphe Critique',
          note: 'Gains amplifiés · -Silence · +2 Série · +1 Élan',
        },
        success: {
          title: 'Exécution Réussie',
          note: 'Objectif atteint · +1 Série',
        },
        pyrrhic: {
          title: 'Succès Coûteux',
          note: 'Objectif sécurisé mais contre-coup subi',
        },
        failure: {
          title: 'Revers Majeur',
          note: 'Lourdes pertes et hausse du Silence · +1 Élan de sursaut',
        },
      },
      relicDraftTitle: 'Relique Stratégique Débloquée',
      relicDraftSubtitle:
        'Votre progression d\'Acte révèle trois reliques de commandement. Choisissez un bonus permanent pour le reste de la campagne.',
      relicChoose: 'Équiper cette Relique',
      activeRelicsLabel: 'Reliques Actives',
      crisisWarning: 'Alerte Faille : intervenez sur la carte avant le prochain tour (+8 Silence sinon)',
      crisisDefused: 'Faille neutralisée ! +1 Jeton d\'Élan gagné',
      crisisPenalty: 'Crise ignorée : la faille a propagé +8 Silence !',
      sectorOpTitle: 'Opération de Secteur (1 / tour)',
      sectorOpUsed: 'Opération effectuée ce tour',
      opEnvoy: 'Émissaire',
      opEnvoyCost: '-6 Forces · +Alliance',
      opProbe: 'Sonder',
      opProbeCost: '-5 Cohésion · +Lucidité',
      opFortify: 'Renforcer',
      opFortifyCost: '-6 Cohésion · +10 Forces',
      dangerCritical: 'ALERTE CRITIQUE : Effondrement ou Silence imminent',
    },
    scene: {
      intensityLow: 'Tension Latente',
      intensityMedium: 'Crise Active',
      intensityHigh: 'Alerte Maximale',
      skipTyping: 'Afficher tout',
      pastTurns: 'Journal des tours précédents',
      hideArchive: 'Masquer le journal',
      directiveReady: 'Activer Directive',
      directiveCooldown: 'Recharge',
      directiveActivated: 'Directive exécutée ce tour',
      customOrderPlaceholder: 'Ou rédigez un ordre stratégique personnalisé...',
      sendOrder: 'Transmettre',
      analyzing: 'Calcul des lignes temporelles en cours...',
      errorTitle: 'Rupture de transmission',
      retryAi: 'Réessayer (IA)',
      switchOffline: 'Passer en Chronique Hors-Ligne',
      newLoreUnlocked: 'Entrée du Codex débloquée',
    },
    mapPanel: {
      title: 'Astrolabe des Secteurs',
      coreLabel: 'Prison de L\'Absolu',
      influence: 'Influence',
      rift: 'Activité de Faille',
      standing: 'Statut',
      yourRealm: 'Votre Secteur',
      allianceMatrix: 'Conseil Multiversel',
      crisisBadge: 'CRISE',
    },
    codex: {
      title: 'Codex Multiversel',
      searchPlaceholder: 'Rechercher une archive...',
      allCategories: 'Toutes',
      locked: 'Archive classifiée',
      selectPrompt: 'Sélectionnez une archive débloquée pour consulter le rapport complet.',
      unlockedProgress: 'débloquées',
      close: 'Fermer',
    },
    pauseModal: {
      title: 'Commandement en Pause',
      resume: 'Reprendre',
      saveAndTitle: 'Sauvegarder et Quitter',
      restart: 'Nouvelle Campagne',
      volume: 'Volume sonore',
      language: 'Langue',
      mode: 'Moteur narratif',
    },
    endings: {
      awakening: {
        title: 'La Fin de l\'Éveil',
        verdict: 'Victoire : Le Grand Silence est brisé et le libre arbitre renaît.',
        tone: 'victory',
      },
      stagnation: {
        title: 'La Fin de la Stagnation',
        verdict: 'Stase : Le multivers s\'est figé dans une perfection de cristal.',
        tone: 'neutral',
      },
      tyrannical: {
        title: 'La Fin Tyrannique',
        verdict: 'Hégémonie : Vous avez vaincu les dieux pour devenir le nouveau tyran.',
        tone: 'neutral',
      },
      collapse: {
        title: 'Effondrement du Secteur',
        verdict: 'Défaite : Vos forces ou votre cohésion ont cédé face à la tempête.',
        tone: 'defeat',
      },
    },
    endScreen: {
      turnsSurvived: 'Tours',
      alliesUnited: 'Alliés unis',
      bestStreak: 'Meilleure série',
      codexDiscovered: 'Codex',
      finalSilence: 'Silence final',
      playAgain: 'Rejouer',
      returnTitle: 'Menu Principal',
    },
    factions: {
      aethelgard: {
        name: 'Pacte Aethelgard',
        archetype: 'Puissance Industrielle',
        description:
          'République orbitale obsédée par la suprématie technologique. Ses cuirassés, drones autonomes et mechs de siège dominent le champ de bataille.',
      },
      veridian: {
        name: 'Souverainetés Veridian',
        archetype: 'Cohésion Symbiotique',
        description:
          'Coalition de mondes vivants gardiens du cycle naturel. Leurs citadelles-arbres et gardiens bioluminescents résistent à la corruption.',
      },
      chronomach: {
        name: 'Guildes Chronomach',
        archetype: 'Renseignement & Ombre',
        description:
          'Architectes transhumanistes et courtiers temporels. Experts en infiltration et guerre de l\'information pour percer les complots.',
      },
      celestial: {
        name: 'Pureté Céleste',
        archetype: 'Discipline Théocratique',
        description:
          'Théocratie spatiale d\'une discipline absolue. Une force redoutable, mais dangereusement proche de l\'idéologie des Célestes.',
      },
      weavers: {
        name: 'Tisserands Anciens',
        archetype: 'Lucidité Astrale',
        description:
          'Gardiens ésotériques du Métier Astral. Capables de lire les fils de la réalité et d\'entendre l\'appel lointain de L\'Absolu.',
      },
      pantheon: {
        name: 'Panthéon Ascendant',
        archetype: 'Prestige Héroïque',
        description:
          'Royaumes guidés par des champions demi-dieux dont les exploits forgent des légendes et inspirent des coalitions entières.',
      },
    },
  },
  en: {
    title: 'VerseFall',
    subtitle: 'War of the Absolutes',
    tagline:
      'Command one of six multiversal powers, unravel the conspiracy of the Great Silence, and decide the fate of free will.',
    startCampaign: 'Start Campaign',
    resumeCampaign: 'Resume Chronicle',
    controlHint: 'Enter Start · 1-3 Choices · S Surge · G Star-Map · C Codex · Esc Pause',
    imageCredit: 'Images created with AI.',
    chroniclesCompleted: 'Chronicles completed',
    selectFactionTitle: 'Choose Your Command',
    selectFactionSubtitle:
      'Each faction commands distinct starting metrics, a passive doctrine, and a signature tactical directive.',
    takeCommand: 'Take Command',
    backToTitle: 'Back',
    doctrineLabel: 'Passive Doctrine',
    directiveLabel: 'Tactical Directive',
    advisorLabel: 'Chief Advisor',
    campaignModeLabel: 'Narrative Engine',
    modeAi: 'AI Storyweaver (Gemini)',
    modeOffline: 'Offline Chronicle',
    modeAiHint: 'Dynamic Gemini storytelling with free-form strategic decrees.',
    modeOfflineHint: 'Handcrafted 4-act branching campaign with instant zero-latency turns.',
    actLabel: 'Act',
    turnLabel: 'Turn',
    acts: {
      1: {
        title: 'The Rising Chaos',
        objective: 'Contain the undead surge and investigate the alabaster cults.',
      },
      2: {
        title: 'The Glass Prisoner',
        objective: 'Commune with L\'Absolu and uncover who bound its chains.',
      },
      3: {
        title: 'The Demonic Rift',
        objective: 'Expose the Célestes\' manipulation and unite rival sectors.',
      },
      4: {
        title: 'The Silent War',
        objective: 'Confront the Perfect Angel and seal the fate of the multiverse.',
      },
    },
    metrics: {
      forces: 'Forces',
      cohesion: 'Cohesion',
      insight: 'Insight',
      silence: 'Silence',
    },
    metricStatus: {
      critical: 'Critical',
      strained: 'Strained',
      stable: 'Stable',
      dominant: 'Optimal',
    },
    approaches: {
      diplomacy: 'Diplomacy',
      espionage: 'Espionage',
      assault: 'Assault',
      arcane: 'Arcane',
    },
    standings: {
      hostile: 'Hostile',
      suspicious: 'Suspicious',
      neutral: 'Neutral',
      allied: 'Allied',
      united: 'United',
    },
    hud: {
      map: 'Star-Map',
      codex: 'Codex',
      audio: 'Audio',
      mute: 'Mute audio',
      unmute: 'Unmute audio',
      pause: 'Pause',
      alliesCount: 'Allies',
      streak: 'Streak',
      surgeTokens: 'Surge',
    },
    tactics: {
      oddsLabel: 'Odds',
      oddsSafe: 'Favored',
      oddsTense: 'Tense',
      oddsRisky: 'Perilous',
      surgeLabel: 'Surge +25%',
      surgeActive: 'Surge Armed (+25%)',
      surgeHint: 'Spend 1 Surge token to boost your next roll or reset your Directive.',
      surgeResetDirective: 'Reset Directive (1 Surge)',
      rollingLabel: 'Resolving command...',
      outcomes: {
        triumph: {
          title: 'Critical Triumph',
          note: 'Amplified gains · -Silence · +2 Streak · +1 Surge',
        },
        success: {
          title: 'Clean Execution',
          note: 'Objective secured · +1 Streak',
        },
        pyrrhic: {
          title: 'Costly Success',
          note: 'Objective secured at a stinging cost',
        },
        failure: {
          title: 'Major Reversal',
          note: 'Heavy losses & rising Silence · +1 Comeback Surge',
        },
      },
      relicDraftTitle: 'Strategic Relic Unlocked',
      relicDraftSubtitle:
        'Crossing into a new Act reveals three command relics. Claim one permanent upgrade for the rest of your campaign.',
      relicChoose: 'Equip Relic',
      activeRelicsLabel: 'Active Relics',
      crisisWarning: 'Rift Flashpoint: intervene on the Star-Map before next turn (+8 Silence if ignored)',
      crisisDefused: 'Crisis defused! +1 Surge token earned',
      crisisPenalty: 'Ignored crisis detonated: +8 Silence across the verses!',
      sectorOpTitle: 'Sector Operation (1 / turn)',
      sectorOpUsed: 'Operation completed this turn',
      opEnvoy: 'Envoy',
      opEnvoyCost: '-6 Forces · +Alliance',
      opProbe: 'Probe',
      opProbeCost: '-5 Cohesion · +Insight',
      opFortify: 'Reinforce',
      opFortifyCost: '-6 Cohesion · +10 Forces',
      dangerCritical: 'CRITICAL ALERT : Collapse or Silent Perfection imminent',
    },
    scene: {
      intensityLow: 'Low Tension',
      intensityMedium: 'Active Crisis',
      intensityHigh: 'Critical Alert',
      skipTyping: 'Show All',
      pastTurns: 'Previous Chronicle Turns',
      hideArchive: 'Hide Archive',
      directiveReady: 'Activate Directive',
      directiveCooldown: 'Cooldown',
      directiveActivated: 'Directive active this turn',
      customOrderPlaceholder: 'Or issue a custom strategic decree...',
      sendOrder: 'Dispatch',
      analyzing: 'Charting multiverse timelines...',
      errorTitle: 'Transmission Disrupted',
      retryAi: 'Retry (AI)',
      switchOffline: 'Switch to Offline Chronicle',
      newLoreUnlocked: 'Codex entry unlocked',
    },
    mapPanel: {
      title: 'Sector Astrolabe',
      coreLabel: "L'Absolu Vault",
      influence: 'Influence',
      rift: 'Rift Activity',
      standing: 'Standing',
      yourRealm: 'Your Realm',
      allianceMatrix: 'Multiverse Council',
      crisisBadge: 'CRISIS',
    },
    codex: {
      title: 'Multiverse Codex',
      searchPlaceholder: 'Search archives...',
      allCategories: 'All',
      locked: 'Classified entry',
      selectPrompt: 'Select an unlocked archive entry to inspect the full dossier.',
      unlockedProgress: 'unlocked',
      close: 'Close',
    },
    pauseModal: {
      title: 'Command Paused',
      resume: 'Resume',
      saveAndTitle: 'Save & Exit to Title',
      restart: 'New Campaign',
      volume: 'Master Volume',
      language: 'Language',
      mode: 'Narrative Engine',
    },
    endings: {
      awakening: {
        title: 'The Awakening Ending',
        verdict: 'Victory : The Great Silence shatters and free will endures.',
        tone: 'victory',
      },
      stagnation: {
        title: 'The Stagnation Ending',
        verdict: 'Stasis : The multiverse freezes into immaculate crystal.',
        tone: 'neutral',
      },
      tyrannical: {
        title: 'The Tyrannical Ending',
        verdict: 'Hegemony : You toppled the wardens only to claim their throne.',
        tone: 'neutral',
      },
      collapse: {
        title: 'Sector Collapse',
        verdict: 'Defeat : Your fleets or internal cohesion fractured under pressure.',
        tone: 'defeat',
      },
    },
    endScreen: {
      turnsSurvived: 'Turns',
      alliesUnited: 'Allies United',
      bestStreak: 'Best Streak',
      codexDiscovered: 'Codex',
      finalSilence: 'Final Silence',
      playAgain: 'Play Again',
      returnTitle: 'Title Screen',
    },
    factions: {
      aethelgard: {
        name: 'Aethelgard Compact',
        archetype: 'Orbital Might',
        description:
          'Hyper-industrial orbital republic valuing efficiency and technological supremacy through dreadnought fleets and siege mechs.',
      },
      veridian: {
        name: 'Veridian Sovereignties',
        archetype: 'Symbiotic Resilience',
        description:
          'Coalition of ancient living worlds defending the natural cycle of life and death with bioluminescent wardens.',
      },
      chronomach: {
        name: 'Chronomach Guilds',
        archetype: 'Shadow Intel',
        description:
          'Transhumanist clockwork syndicates obsessed with autonomy, excelling in espionage, interception, and asymmetric strikes.',
      },
      celestial: {
        name: 'Celestial Purity',
        archetype: 'Theocratic Order',
        description:
          'Monolithic marble-cathedral theocracy fueled by iron discipline, a formidable power dangerously close to the Célestes\' creed.',
      },
      weavers: {
        name: 'Ancient Weavers',
        archetype: 'Astral Insight',
        description:
          'Esoteric custodians of the Astral Loom who read probability threads and hear the imprisoned voice of L\'Absolu.',
      },
      pantheon: {
        name: 'Pantheon Ascendant',
        archetype: 'Mythic Prestige',
        description:
          'Heroic star-realms led by demigod champions whose legendary feats turn desperate wars and rally coalitions.',
      },
    },
  },
};