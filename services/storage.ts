import { CampaignSnapshot, ChronicleRecord } from '../types';
import { PUBLIC_BUILD } from '../lib/build';

const ACTIVE_CAMPAIGN_KEY = 'versefall_active_campaign_v2';
const CHRONICLES_KEY = 'versefall_chronicles_v2';

export const saveActiveCampaign = (campaign: CampaignSnapshot): void => {
  try {
    localStorage.setItem(ACTIVE_CAMPAIGN_KEY, JSON.stringify(campaign));
  } catch {
    // Ignore storage quota errors cleanly
  }
};

export const loadActiveCampaign = (): CampaignSnapshot | null => {
  try {
    const raw = localStorage.getItem(ACTIVE_CAMPAIGN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CampaignSnapshot>;
    if (!parsed || !parsed.factionId || !parsed.resources || !Array.isArray(parsed.turns)) {
      return null;
    }
    return {
      ...(parsed as CampaignSnapshot),
      mode: PUBLIC_BUILD ? 'offline' : (parsed as CampaignSnapshot).mode,
      momentum: typeof parsed.momentum === 'number' ? parsed.momentum : 0,
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
      gambitTokens: typeof parsed.gambitTokens === 'number' ? parsed.gambitTokens : 1,
      relics: Array.isArray(parsed.relics) ? parsed.relics : [],
      pendingRelicDraft: Array.isArray(parsed.pendingRelicDraft)
        ? parsed.pendingRelicDraft
        : null,
      sectorOpUsedThisTurn: Boolean(parsed.sectorOpUsedThisTurn),
      crisisSectorId: parsed.crisisSectorId ?? null,
    };
  } catch {
    return null;
  }
};

export const clearActiveCampaign = (): void => {
  try {
    localStorage.removeItem(ACTIVE_CAMPAIGN_KEY);
  } catch {
    // Ignore
  }
};

export const loadChronicles = (): ChronicleRecord[] => {
  try {
    const raw = localStorage.getItem(CHRONICLES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const recordCompletedChronicle = (record: ChronicleRecord): ChronicleRecord[] => {
  const existing = loadChronicles();
  const next = [record, ...existing].slice(0, 20);
  try {
    localStorage.setItem(CHRONICLES_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
};
