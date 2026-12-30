export enum GameState {
  TITLE = 'title',
  FACTION_SELECT = 'faction_select',
  PLAYING = 'playing',
  LOADING = 'loading',
  PAUSED = 'paused',
  ERROR = 'error',
  GAME_OVER = 'gameover',
}

export type FactionId =
  | 'aethelgard'
  | 'veridian'
  | 'chronomach'
  | 'celestial'
  | 'weavers'
  | 'pantheon';

export type Language = 'fr' | 'en';

export type CampaignMode = 'ai' | 'offline';

export type ApproachType = 'diplomacy' | 'espionage' | 'assault' | 'arcane';

export type EndingType = 'tyrannical' | 'stagnation' | 'awakening' | 'collapse';

export type DiplomaticStanding =
  | 'hostile'
  | 'suspicious'
  | 'neutral'
  | 'allied'
  | 'united';

export type VisualMood =
  | 'citadel'
  | 'sanctuary'
  | 'spire'
  | 'cathedral'
  | 'nexus'
  | 'olympus'
  | 'eclipse';

export type RollOutcome = 'triumph' | 'success' | 'pyrrhic' | 'failure';

export type SectorOperationType = 'envoy' | 'probe' | 'fortify';

export type RelicId =
  | 'eclipse_capacitor'
  | 'celestial_decoder'
  | 'blood_covenant'
  | 'astral_aegis'
  | 'zero_latency_grid'
  | 'shattered_seal';

export interface RelicDef {
  id: RelicId;
  name: { fr: string; en: string };
  description: { fr: string; en: string };
  statHint: { fr: string; en: string };
  accentHex: string;
}

export interface RollResolution {
  outcome: RollOutcome;
  chance: number;
  rolled: number;
  approach: ApproachType;
  boosted: boolean;
}

export interface ResourceState {
  forces: number;   // 0-100 military strength
  cohesion: number; // 0-100 internal stability & morale
  insight: number;  // 0-100 hidden truth uncovered about Célestes & L'Absolu
  silence: number;  // 0-100 Célestes' Silent Perfection encroachment (100 = defeat/stagnation)
}

export type ResourceKey = keyof ResourceState;

export type ResourceDelta = Partial<ResourceState>;

export interface SectorState {
  id: FactionId;
  standing: DiplomaticStanding;
  influence: number;     // 0-100
  riftActivity: number;  // 0-100
  inCrisis?: boolean;    // Urgent flashpoint that escalates Silence if ignored
}

export interface ChoiceOption {
  id: string;
  text: string;
  approach: ApproachType;
  riskHint: string;
}

export interface DiplomacyShift {
  factionId: FactionId;
  change: 'up' | 'down';
}

export interface StoryTurn {
  id: number;
  act: 1 | 2 | 3 | 4;
  turnNumber: number;
  sectorId: FactionId;
  locationName: string;
  advisorName: string;
  advisorTitle: string;
  advisorQuote: string;
  scene: string;
  choices: ChoiceOption[];
  chosenAction?: string;
  rollResult?: RollResolution;
  deltas?: ResourceDelta;
  diplomacyShifts?: DiplomacyShift[];
  ending: EndingType | null;
  intensity: 'low' | 'medium' | 'high';
  visualMood: VisualMood;
  newlyUnlockedLore: string[];
  directiveUsed?: string;
}

export interface StoryApiResponse {
  locationName: string;
  advisorName: string;
  advisorTitle: string;
  advisorQuote: string;
  scene: string;
  choices: Array<{
    text: string;
    approach: ApproachType;
    riskHint: string;
  }>;
  deltas: ResourceDelta;
  diplomacyShifts: DiplomacyShift[];
  unlockedLore: string[];
  intensity: 'low' | 'medium' | 'high';
  visualMood: VisualMood;
  ending: EndingType | null;
}

export interface LoreEntry {
  id: string;
  category: string;
  category_fr: string;
  title: string;
  title_fr: string;
  summary: string;
  summary_fr: string;
  content: string;
  content_fr: string;
}

export interface CampaignSnapshot {
  factionId: FactionId;
  mode: CampaignMode;
  language: Language;
  turnNumber: number;
  act: 1 | 2 | 3 | 4;
  resources: ResourceState;
  sectors: Record<FactionId, SectorState>;
  directiveCooldown: number;
  // Addictiveness & risk-reward loop state
  momentum: number;          // Consecutive triumph/success streak (0..5)
  bestStreak: number;        // Highest streak achieved this run
  gambitTokens: number;      // Spend 1 to +25% odds ("Overclock") or reset Directive cooldown
  relics: RelicId[];         // Permanent mid-run upgrades unlocked at Act transitions
  pendingRelicDraft: RelicId[] | null; // 3 relics offered when entering Act II or Act III
  sectorOpUsedThisTurn: boolean;
  crisisSectorId: FactionId | null;
  turns: StoryTurn[];
  unlockedLore: string[];
  ending: EndingType | null;
  updatedAt: number;
}

export interface EndRunSummary {
  ending: EndingType;
  factionId: FactionId;
  turnsSurvived: number;
  actReached: 1 | 2 | 3 | 4;
  alliesUnited: number;
  bestStreak: number;
  relicsCollected: number;
  loreUnlockedCount: number;
  totalLoreCount: number;
  finalResources: ResourceState;
  epilogue: string;
}

export interface ChronicleRecord {
  id: string;
  factionId: FactionId;
  ending: EndingType;
  turnsSurvived: number;
  alliesUnited: number;
  bestStreak?: number;
  completedAt: number;
}