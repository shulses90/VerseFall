import {
  CampaignSnapshot,
  Language,
  StoryApiResponse,
} from '../types';
import { FACTIONS } from '../lib/factions';
import { translations } from '../translations';
import { PUBLIC_BUILD } from '../lib/build';

export interface StoryApiError extends Error {
  code?: string;
  status?: number;
}

export async function fetchNextAiScene(
  campaign: CampaignSnapshot,
  choice: string | null,
  language: Language,
  directiveUsed?: string | null,
  rollOutcome?: 'triumph' | 'success' | 'pyrrhic' | 'failure' | null
): Promise<StoryApiResponse> {
  const factionConfig = FACTIONS[campaign.factionId];
  const factionName = translations[language].factions[campaign.factionId].name;

  const response = await fetch('/api/story/next', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      factionId: campaign.factionId,
      factionName,
      advisorName: factionConfig.advisor.name,
      advisorTitle: factionConfig.advisor.title[language],
      language,
      act: campaign.act,
      turnNumber: campaign.turnNumber,
      resources: campaign.resources,
      sectors: campaign.sectors,
      history: campaign.turns.map((turn) => ({
        scene: turn.scene,
        chosenAction: turn.chosenAction,
      })),
      choice,
      directiveUsed: directiveUsed ?? null,
      rollOutcome: rollOutcome ?? null,
      momentum: campaign.momentum,
      relics: campaign.relics,
    }),
  });

  if (!response.ok) {
    let payload: any = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
    const err: StoryApiError = new Error(
      payload?.message || `HTTP ${response.status}`
    );
    err.code = payload?.error || 'API_ERROR';
    err.status = response.status;
    throw err;
  }

  return (await response.json()) as StoryApiResponse;
}

export async function checkServerHealth(): Promise<{
  ok: boolean;
  geminiConfigured: boolean;
}> {
  if (PUBLIC_BUILD) return { ok: true, geminiConfigured: false };
  try {
    const res = await fetch('/api/health');
    if (!res.ok) return { ok: false, geminiConfigured: false };
    return await res.json();
  } catch {
    return { ok: false, geminiConfigured: false };
  }
}
