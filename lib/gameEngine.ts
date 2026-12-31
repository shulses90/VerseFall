import {
  ApproachType,
  CampaignMode,
  CampaignSnapshot,
  DiplomaticStanding,
  DiplomacyShift,
  EndingType,
  FactionId,
  Language,
  RelicDef,
  RelicId,
  ResourceDelta,
  ResourceKey,
  ResourceState,
  RollOutcome,
  RollResolution,
  SectorOperationType,
  SectorState,
} from '../types';
import { FACTIONS, FACTION_LIST } from './factions';

const STANDING_ORDER: DiplomaticStanding[] = [
  'hostile',
  'suspicious',
  'neutral',
  'allied',
  'united',
];

export const RELIC_CATALOG: Record<RelicId, RelicDef> = {
  eclipse_capacitor: {
    id: 'eclipse_capacitor',
    name: { fr: 'Condensateur d\'Éclipse', en: 'Eclipse Capacitor' },
    description: {
      fr: '+12% de chances sur tous les Assauts et +4 Forces après chaque Triomphe.',
      en: '+12% odds on all Assault choices and +4 Forces on every Critical Triumph.',
    },
    statHint: { fr: '+12% Assaut · Bonus Triomphe', en: '+12% Assault · Triumph bonus' },
    accentHex: '#E5A93C',
  },
  celestial_decoder: {
    id: 'celestial_decoder',
    name: { fr: 'Décodeur d\'Albâtre', en: 'Alabaster Decoder' },
    description: {
      fr: '+14% sur Enquête & Arcane, et réduit toute montée du Silence de 2 points.',
      en: '+14% on Espionage & Arcane, and reduces every Silence increase by 2.',
    },
    statHint: { fr: '+14% Enquête/Arcane · -2 Silence', en: '+14% Intel/Arcane · -2 Silence' },
    accentHex: '#38BDF8',
  },
  blood_covenant: {
    id: 'blood_covenant',
    name: { fr: 'Serment des Six Versets', en: 'Covenant of Six Verses' },
    description: {
      fr: '+14% sur Diplomatie et +5 Cohésion à chaque succès diplomatique.',
      en: '+14% on Diplomacy and +5 Cohesion on every diplomatic success.',
    },
    statHint: { fr: '+14% Diplomatie · +5 Cohésion', en: '+14% Diplomacy · +5 Cohesion' },
    accentHex: '#34D399',
  },
  astral_aegis: {
    id: 'astral_aegis',
    name: { fr: 'Égide du Métier', en: 'Aegis of the Loom' },
    description: {
      fr: 'Divise par deux les dégâts subis sur les Succès Coûteux et les Revers.',
      en: 'Halves resource penalties suffered on Costly Successes and Reversals.',
    },
    statHint: { fr: '-50% Pénalités de risque', en: '-50% Risk penalties' },
    accentHex: '#A78BFA',
  },
  zero_latency_grid: {
    id: 'zero_latency_grid',
    name: { fr: 'Réseau Zéro-Latence', en: 'Zero-Latency Grid' },
    description: {
      fr: '+8% de chances globales sur chaque décision et +1 jeton d\'Élan immédiat.',
      en: '+8% global odds on every decision and +1 instant Surge token.',
    },
    statHint: { fr: '+8% Toutes chances · +1 Élan', en: '+8% All odds · +1 Surge' },
    accentHex: '#F59E0B',
  },
  shattered_seal: {
    id: 'shattered_seal',
    name: { fr: 'Éclat du Sceau Brisé', en: 'Shard of the Broken Seal' },
    description: {
      fr: 'Les Triomphes Critiques surviennent deux fois plus souvent et purgent -6 Silence.',
      en: 'Critical Triumphs occur twice as often and purge -6 Silence.',
    },
    statHint: { fr: '2× Chances de Triomphe · -6 Silence', en: '2× Triumph rate · -6 Silence' },
    accentHex: '#FB7185',
  },
};

export const ALL_RELIC_IDS = Object.keys(RELIC_CATALOG) as RelicId[];

export const clampMetric = (value: number): number => {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
};

export const shiftStanding = (
  current: DiplomaticStanding,
  direction: 'up' | 'down'
): DiplomaticStanding => {
  const idx = STANDING_ORDER.indexOf(current);
  if (idx === -1) return 'neutral';
  const nextIdx =
    direction === 'up'
      ? Math.min(STANDING_ORDER.length - 1, idx + 1)
      : Math.max(0, idx - 1);
  return STANDING_ORDER[nextIdx];
};

/**
 * Compute live success odds (18% - 96%) based on the choice approach,
 * current faction resources, Silence pressure, Momentum streak, active Relics, and Surge boost.
 */
export const calculateChoiceOdds = (
  approach: ApproachType,
  resources: ResourceState,
  momentum: number,
  relics: RelicId[],
  surgeBoostActive: boolean
): number => {
  const governingStat =
    approach === 'assault'
      ? resources.forces
      : approach === 'diplomacy'
        ? resources.cohesion
        : Math.max(resources.insight, Math.round((resources.insight + resources.cohesion) * 0.55));

  let chance = 40 + governingStat * 0.44 - resources.silence * 0.16 + momentum * 4;

  if (relics.includes('zero_latency_grid')) chance += 8;
  if (approach === 'assault' && relics.includes('eclipse_capacitor')) chance += 12;
  if (approach === 'diplomacy' && relics.includes('blood_covenant')) chance += 14;
  if (
    (approach === 'espionage' || approach === 'arcane') &&
    relics.includes('celestial_decoder')
  ) {
    chance += 14;
  }

  if (surgeBoostActive) chance += 25;

  return Math.max(18, Math.min(96, Math.round(chance)));
};

/**
 * Resolve a tactical decision roll deterministically for a given rngRoll in [0, 100).
 */
export const resolveTacticalRoll = (
  approach: ApproachType,
  chance: number,
  boosted: boolean,
  relics: RelicId[],
  rngRoll: number
): RollResolution => {
  const rolled = Math.max(1, Math.min(100, Math.round(rngRoll)));
  const critMultiplier = relics.includes('shattered_seal') ? 0.36 : 0.22;
  const triumphThreshold = Math.max(8, Math.round(chance * critMultiplier));
  const pyrrhicThreshold = Math.min(97, chance + 19);

  let outcome: RollOutcome;
  if (rolled <= triumphThreshold) {
    outcome = 'triumph';
  } else if (rolled <= chance) {
    outcome = 'success';
  } else if (rolled <= pyrrhicThreshold) {
    outcome = 'pyrrhic';
  } else {
    outcome = 'failure';
  }

  return { outcome, chance, rolled, approach, boosted };
};

/**
 * Amplify or penalize story deltas based on Tactical Roll Outcome & active Relics.
 */
export const applyRollOutcomeToDeltas = (
  baseDeltas: ResourceDelta,
  resolution: RollResolution,
  relics: RelicId[]
): ResourceDelta => {
  const hasAegis = relics.includes('astral_aegis');
  const next: ResourceDelta = { ...baseDeltas };
  const keys: ResourceKey[] = ['forces', 'cohesion', 'insight', 'silence'];

  for (const k of keys) {
    const val = next[k] ?? 0;
    if (resolution.outcome === 'triumph') {
      if (k === 'silence') {
        next[k] = val > 0 ? Math.max(0, Math.round(val * 0.5)) : val - 3;
      } else {
        next[k] = val > 0 ? Math.round(val * 1.45) + 3 : Math.round(val * 0.4);
      }
    } else if (resolution.outcome === 'pyrrhic') {
      if (k === 'silence') {
        next[k] = val + (hasAegis ? 2 : 4);
      } else if (val < 0) {
        next[k] = hasAegis ? Math.round(val * 0.5) : val - 3;
      } else {
        next[k] = Math.round(val * 0.85);
      }
    } else if (resolution.outcome === 'failure') {
      if (k === 'silence') {
        next[k] = val + (hasAegis ? 4 : 7);
      } else if (val > 0) {
        next[k] = Math.round(val * 0.35);
      } else {
        next[k] = hasAegis ? Math.round((val - 6) * 0.5) : val - 6;
      }
    }
  }

  // Ensure failure/pyrrhic always stings tangibly in the governing stat
  if (resolution.outcome === 'failure') {
    const penalty = hasAegis ? -4 : -8;
    if (resolution.approach === 'assault') {
      next.forces = (next.forces ?? 0) + penalty;
    } else {
      next.cohesion = (next.cohesion ?? 0) + penalty;
    }
  } else if (resolution.outcome === 'pyrrhic') {
    const sting = hasAegis ? -2 : -5;
    if (resolution.approach === 'assault') {
      next.forces = (next.forces ?? 0) + sting;
    } else {
      next.cohesion = (next.cohesion ?? 0) + sting;
    }
  }

  // Relic synergy triggers
  if (resolution.outcome === 'triumph') {
    next.silence = (next.silence ?? 0) - (relics.includes('shattered_seal') ? 6 : 3);
    if (relics.includes('eclipse_capacitor')) {
      next.forces = (next.forces ?? 0) + 4;
    }
  }
  if (
    (resolution.outcome === 'triumph' || resolution.outcome === 'success') &&
    resolution.approach === 'diplomacy' &&
    relics.includes('blood_covenant')
  ) {
    next.cohesion = (next.cohesion ?? 0) + 5;
  }

  return next;
};

export const applyResourceDeltas = (
  current: ResourceState,
  deltas: ResourceDelta,
  factionId: FactionId,
  relics: RelicId[] = []
): { next: ResourceState; appliedDeltas: ResourceDelta } => {
  const faction = FACTIONS[factionId];
  const adjusted: ResourceDelta = { ...deltas };

  // Apply faction passive doctrine bonus when the player gains in their signature stat
  if (faction) {
    const key = faction.doctrine.bonusKey;
    const rawDelta = adjusted[key];
    if (typeof rawDelta === 'number' && rawDelta > 0) {
      adjusted[key] = rawDelta + faction.doctrine.bonusAmount;
    }
    if (factionId === 'aethelgard' && typeof adjusted.forces === 'number' && adjusted.forces < -4) {
      adjusted.forces = adjusted.forces + 2;
    }
  }

  // Celestial Decoder reduces Silence increases
  if (
    relics.includes('celestial_decoder') &&
    typeof adjusted.silence === 'number' &&
    adjusted.silence > 0
  ) {
    adjusted.silence = Math.max(0, adjusted.silence - 2);
  }

  const next: ResourceState = {
    forces: clampMetric(current.forces + (adjusted.forces ?? 0)),
    cohesion: clampMetric(current.cohesion + (adjusted.cohesion ?? 0)),
    insight: clampMetric(current.insight + (adjusted.insight ?? 0)),
    silence: clampMetric(current.silence + (adjusted.silence ?? 0)),
  };

  const appliedDeltas: ResourceDelta = {
    forces: next.forces - current.forces,
    cohesion: next.cohesion - current.cohesion,
    insight: next.insight - current.insight,
    silence: next.silence - current.silence,
  };

  return { next, appliedDeltas };
};

export const applyDiplomacyShifts = (
  sectors: Record<FactionId, SectorState>,
  shifts: DiplomacyShift[],
  playerFactionId: FactionId
): Record<FactionId, SectorState> => {
  const updated: Record<FactionId, SectorState> = { ...sectors };

  for (const shift of shifts) {
    if (shift.factionId === playerFactionId) continue;
    const target = updated[shift.factionId];
    if (!target) continue;
    const nextStanding = shiftStanding(target.standing, shift.change);
    const influenceDelta = shift.change === 'up' ? 12 : -10;
    const riftDelta = shift.change === 'up' ? -6 : 8;
    updated[shift.factionId] = {
      ...target,
      standing: nextStanding,
      influence: clampMetric(target.influence + influenceDelta),
      riftActivity: clampMetric(target.riftActivity + riftDelta),
    };
  }

  return updated;
};

export const countAlliedFactions = (
  sectors: Record<FactionId, SectorState>,
  playerFactionId: FactionId
): number => {
  return FACTION_LIST.filter((id) => {
    if (id === playerFactionId) return false;
    const standing = sectors[id]?.standing;
    return standing === 'allied' || standing === 'united';
  }).length;
};

export const computeActProgress = (
  turnNumber: number,
  insight: number,
  alliesUnited: number
): 1 | 2 | 3 | 4 => {
  if (turnNumber >= 9 || (insight >= 78 && alliesUnited >= 3 && turnNumber >= 7)) {
    return 4;
  }
  if (turnNumber >= 6 || (insight >= 55 && turnNumber >= 5)) {
    return 3;
  }
  if (turnNumber >= 3 || insight >= 35) {
    return 2;
  }
  return 1;
};

export const evaluateEndingCondition = (
  resources: ResourceState,
  suggestedEnding: EndingType | null,
  alliesUnited: number
): EndingType | null => {
  if (resources.forces <= 0 || resources.cohesion <= 0) {
    return 'collapse';
  }
  if (resources.silence >= 100) {
    return 'stagnation';
  }
  if (suggestedEnding === 'awakening') {
    if (resources.insight >= 55 || alliesUnited >= 2) {
      return 'awakening';
    }
    return 'stagnation';
  }
  return suggestedEnding;
};

export type MetricStatus = 'critical' | 'strained' | 'stable' | 'dominant';

export const getResourceStatus = (key: ResourceKey, value: number): MetricStatus => {
  if (key === 'silence') {
    if (value >= 75) return 'critical';
    if (value >= 50) return 'strained';
    if (value >= 25) return 'stable';
    return 'dominant';
  }
  if (key === 'insight') {
    if (value >= 75) return 'dominant';
    if (value >= 45) return 'stable';
    if (value >= 20) return 'strained';
    return 'critical';
  }
  if (value <= 25) return 'critical';
  if (value <= 45) return 'strained';
  if (value <= 75) return 'stable';
  return 'dominant';
};

export const getDangerLevel = (
  resources: ResourceState,
  hasCrisisSector: boolean
): 'calm' | 'elevated' | 'critical' => {
  if (
    resources.forces <= 25 ||
    resources.cohesion <= 25 ||
    resources.silence >= 75
  ) {
    return 'critical';
  }
  if (
    hasCrisisSector ||
    resources.forces <= 40 ||
    resources.cohesion <= 40 ||
    resources.silence >= 50
  ) {
    return 'elevated';
  }
  return 'calm';
};

export const createInitialSectors = (
  playerFactionId: FactionId
): Record<FactionId, SectorState> => {
  const baseStandings: Record<FactionId, DiplomaticStanding> = {
    aethelgard: 'neutral',
    veridian: 'neutral',
    chronomach: 'suspicious',
    celestial: 'suspicious',
    weavers: 'neutral',
    pantheon: 'neutral',
  };

  if (playerFactionId === 'aethelgard') {
    baseStandings.veridian = 'suspicious';
    baseStandings.chronomach = 'neutral';
  } else if (playerFactionId === 'veridian') {
    baseStandings.aethelgard = 'suspicious';
    baseStandings.weavers = 'allied';
  } else if (playerFactionId === 'celestial') {
    baseStandings.chronomach = 'hostile';
    baseStandings.pantheon = 'allied';
  } else if (playerFactionId === 'weavers') {
    baseStandings.veridian = 'allied';
  } else if (playerFactionId === 'pantheon') {
    baseStandings.celestial = 'allied';
  }

  const sectors = {} as Record<FactionId, SectorState>;
  for (const id of FACTION_LIST) {
    sectors[id] = {
      id,
      standing: id === playerFactionId ? 'united' : baseStandings[id],
      influence: id === playerFactionId ? 85 : 55,
      riftActivity: id === playerFactionId ? 24 : 32,
      inCrisis: false,
    };
  }
  return sectors;
};

export const createInitialCampaign = (
  factionId: FactionId,
  mode: CampaignMode,
  language: Language
): CampaignSnapshot => {
  const config = FACTIONS[factionId];
  return {
    factionId,
    mode,
    language,
    turnNumber: 0,
    act: 1,
    resources: { ...config.startingResources },
    sectors: createInitialSectors(factionId),
    directiveCooldown: 0,
    momentum: 0,
    bestStreak: 0,
    gambitTokens: 1, // Start with 1 Tactical Surge token so the player can taste risk-control immediately!
    relics: [],
    pendingRelicDraft: null,
    sectorOpUsedThisTurn: false,
    crisisSectorId: null,
    turns: [],
    unlockedLore: [factionId, 'absolutist_war'],
    ending: null,
    updatedAt: Date.now(),
  };
};

export const activateTacticalDirective = (
  campaign: CampaignSnapshot
): {
  updated: CampaignSnapshot;
  appliedDeltas: ResourceDelta;
  boostedFactionId: FactionId | null;
} | null => {
  if (campaign.directiveCooldown > 0) return null;
  const config = FACTIONS[campaign.factionId];
  const { next, appliedDeltas } = applyResourceDeltas(
    campaign.resources,
    config.directive.deltas,
    campaign.factionId,
    campaign.relics
  );

  let nextSectors = campaign.sectors;
  let boostedFactionId: FactionId | null = null;

  if (config.directive.boostsDiplomacy) {
    const candidate = FACTION_LIST.find(
      (id) => id !== campaign.factionId && campaign.sectors[id].standing !== 'united'
    );
    if (candidate) {
      boostedFactionId = candidate;
      nextSectors = applyDiplomacyShifts(
        campaign.sectors,
        [{ factionId: candidate, change: 'up' }],
        campaign.factionId
      );
    }
  }

  return {
    updated: {
      ...campaign,
      resources: next,
      sectors: nextSectors,
      directiveCooldown: config.directive.cooldownTurns,
      updatedAt: Date.now(),
    },
    appliedDeltas,
    boostedFactionId,
  };
};

/**
 * Interactive Star-Map Sector Operation (1 per turn).
 * Lets players spend resources directly on any sector to forge alliances,
 * extract Intel, or defuse an active Crisis Flashpoint before it detonates Silence!
 */
export const executeSectorOperation = (
  campaign: CampaignSnapshot,
  targetSectorId: FactionId,
  operation: SectorOperationType
): {
  updated: CampaignSnapshot;
  appliedDeltas: ResourceDelta;
  defusedCrisis: boolean;
} | null => {
  if (campaign.sectorOpUsedThisTurn) return null;
  const target = campaign.sectors[targetSectorId];
  if (!target) return null;

  const isCrisis = campaign.crisisSectorId === targetSectorId || Boolean(target.inCrisis);
  let rawDeltas: ResourceDelta = {};
  let nextSectors: Record<FactionId, SectorState> = { ...campaign.sectors };

  if (operation === 'envoy') {
    if (targetSectorId === campaign.factionId || campaign.resources.forces < 6) {
      return null;
    }
    rawDeltas = { forces: -6, cohesion: 4, silence: isCrisis ? -8 : -2 };
    nextSectors = applyDiplomacyShifts(
      nextSectors,
      [{ factionId: targetSectorId, change: 'up' }],
      campaign.factionId
    );
  } else if (operation === 'probe') {
    if (campaign.resources.cohesion < 5) return null;
    rawDeltas = { cohesion: -5, insight: isCrisis ? 12 : 8, silence: isCrisis ? -7 : 0 };
    nextSectors[targetSectorId] = {
      ...nextSectors[targetSectorId],
      riftActivity: clampMetric(nextSectors[targetSectorId].riftActivity - 16),
    };
  } else if (operation === 'fortify') {
    if (campaign.resources.cohesion < 6) return null;
    rawDeltas = { cohesion: -6, forces: 10, silence: isCrisis ? -10 : -5 };
    nextSectors[targetSectorId] = {
      ...nextSectors[targetSectorId],
      influence: clampMetric(nextSectors[targetSectorId].influence + 10),
      riftActivity: clampMetric(nextSectors[targetSectorId].riftActivity - 20),
    };
  }

  if (isCrisis) {
    nextSectors[targetSectorId] = {
      ...nextSectors[targetSectorId],
      inCrisis: false,
      riftActivity: clampMetric(nextSectors[targetSectorId].riftActivity - 18),
    };
  }

  const { next: nextResources, appliedDeltas } = applyResourceDeltas(
    campaign.resources,
    rawDeltas,
    campaign.factionId,
    campaign.relics
  );

  return {
    updated: {
      ...campaign,
      resources: nextResources,
      sectors: nextSectors,
      sectorOpUsedThisTurn: true,
      crisisSectorId: isCrisis ? null : campaign.crisisSectorId,
      gambitTokens: isCrisis ? Math.min(3, campaign.gambitTokens + 1) : campaign.gambitTokens,
      updatedAt: Date.now(),
    },
    appliedDeltas,
    defusedCrisis: isCrisis,
  };
};

/**
 * Update Momentum streak & Gambit Surge tokens after a roll outcome.
 */
export const updateMomentumAndGambits = (
  momentum: number,
  bestStreak: number,
  gambitTokens: number,
  outcome: RollOutcome,
  spentBoost: boolean
): { nextMomentum: number; nextBestStreak: number; nextGambitTokens: number } => {
  let tokens = spentBoost ? Math.max(0, gambitTokens - 1) : gambitTokens;
  let nextMomentum = momentum;

  if (outcome === 'triumph') {
    nextMomentum = Math.min(5, momentum + 2);
    tokens = Math.min(3, tokens + 1);
  } else if (outcome === 'success') {
    nextMomentum = Math.min(5, momentum + 1);
    if (nextMomentum >= 3 && nextMomentum % 2 === 1) {
      tokens = Math.min(3, tokens + 1);
    }
  } else if (outcome === 'pyrrhic') {
    nextMomentum = Math.max(0, momentum - 1);
  } else {
    // Reversal resets streak but awards +1 comeback Surge token so tension stays thrilling!
    nextMomentum = 0;
    tokens = Math.min(3, tokens + 1);
  }

  return {
    nextMomentum,
    nextBestStreak: Math.max(bestStreak, nextMomentum),
    nextGambitTokens: tokens,
  };
};

/**
 * Spawn or escalate a Crisis Flashpoint on the Star-Map on turns >= 2.
 */
export const updateSectorCrises = (
  sectors: Record<FactionId, SectorState>,
  currentCrisisId: FactionId | null,
  playerFactionId: FactionId,
  nextTurnNumber: number
): {
  nextSectors: Record<FactionId, SectorState>;
  nextCrisisId: FactionId | null;
  unresolvedCrisisPenalty: number;
} => {
  const nextSectors: Record<FactionId, SectorState> = { ...sectors };
  let unresolvedCrisisPenalty = 0;

  // If the player ignored an active crisis last turn, it erupts with +8 Silence!
  if (currentCrisisId && nextSectors[currentCrisisId]?.inCrisis) {
    unresolvedCrisisPenalty = 8;
    nextSectors[currentCrisisId] = {
      ...nextSectors[currentCrisisId],
      inCrisis: false,
      riftActivity: clampMetric(nextSectors[currentCrisisId].riftActivity + 15),
    };
  }

  let nextCrisisId: FactionId | null = null;
  // Spawn a fresh Crisis Flashpoint every even turn (Turn 2, 4, 6, 8)
  if (nextTurnNumber >= 2 && nextTurnNumber % 2 === 0) {
    const candidates = FACTION_LIST.filter((id) => id !== playerFactionId);
    const chosen = candidates[(nextTurnNumber / 2 - 1) % candidates.length];
    if (chosen) {
      nextCrisisId = chosen;
      nextSectors[chosen] = {
        ...nextSectors[chosen],
        inCrisis: true,
        riftActivity: clampMetric(nextSectors[chosen].riftActivity + 22),
      };
    }
  }

  return { nextSectors, nextCrisisId, unresolvedCrisisPenalty };
};

/**
 * Offer 3 unowned permanent Relics when crossing into Act II or Act III.
 */
export const buildRelicDraft = (ownedRelics: RelicId[]): RelicId[] | null => {
  const available = ALL_RELIC_IDS.filter((id) => !ownedRelics.includes(id));
  if (available.length === 0) return null;
  // Tirage au hasard : deux des six reliques n'apparaissaient jamais.
  const shuffled = available
    .map((id) => ({ id, rank: Math.random() }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ id }) => id);
  return shuffled.slice(0, 3);
};

export const claimRelic = (
  campaign: CampaignSnapshot,
  relicId: RelicId
): CampaignSnapshot => {
  if (campaign.relics.includes(relicId)) {
    return { ...campaign, pendingRelicDraft: null };
  }
  const extraTokens = relicId === 'zero_latency_grid' ? 1 : 0;
  return {
    ...campaign,
    relics: [...campaign.relics, relicId],
    gambitTokens: Math.min(3, campaign.gambitTokens + extraTokens),
    pendingRelicDraft: null,
    updatedAt: Date.now(),
  };
};

export const tickDirectiveCooldown = (cooldown: number): number =>
  Math.max(0, cooldown - 1);
