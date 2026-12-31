import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import type {
  FactionId,
  Language,
  ResourceState,
  SectorState,
  StoryApiResponse,
} from './types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Shared server-side Gemini client using modern @google/genai SDK + required User-Agent
const getAiClient = (): GoogleGenAI | null => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
};

const STORYWEAVER_SYSTEM_INSTRUCTION = `You are the Storyweaver for "Versefall: War of the Absolutes", a dark grand-strategy sci-fi & mythic text RPG.

CORE SECRET PLOT (4-ACT ARC):
- The multiverse is threatened by a creeping "Silent Perfection" orchestrated in secret by the Célestes (angelic beings of absolute law who view free will as a cosmic flaw).
- L'Absolu (Death) is a neutral, necessary cosmic force imprisoned by the Célestes; its siphoned essence causes the undead to rise across the verses.
- The Démons are beings of chaos manipulated by the Célestes to push desperate factions toward surrendering to Order.
- Act 1 (Turns 1-2): Rising Chaos — undead rise and alabaster cults preach surrender inside the player's territory.
- Act 2 (Turns 3-4): Investigation & The Prisoner — if the player investigates instead of only using brute force, they commune with L'Absolu and confront its Demonic Jailer (bound in golden angelic seals).
- Act 3 (Turns 5-7): Demonic Invasion & Branching Point — freeing L'Absolu provokes a full demonic tide; the Célestes appear offering crystalline stasis shields. Exposing them requires diplomacy + insight.
- Act 4 (Turns 8-10): The Final War — uniting factions against the Célestes' Echoes of Silence and the Perfect Angel Warden, or succumbing to Stagnation / Tyranny.

RULES FOR EVERY TURN:
1. Respect the player's current faction, named advisor, active resources (forces, cohesion, insight, silence), diplomatic standings, and Act.
2. React directly to the player's last choice (including custom strategic decrees!).
3. Craft 3 genuinely distinct, morally ambiguous strategic choices (never obvious good vs evil). Tag each with an approach: 'diplomacy', 'espionage', 'assault', or 'arcane', and a concise 2-5 word riskHint.
4. Provide balanced integer resource deltas (-18 to +18) matching the narrative outcome:
   - Brute force raises forces/control short-term, often increases silence or harms cohesion/diplomacy.
   - Investigation/espionage raises insight (+8 to +16) and uncovers truth.
   - Diplomacy builds cohesion and improves standing with another faction via diplomacyShifts.
5. Unlock newly discovered lore IDs ONLY from: celestes, demons, labsolu, aethelgard, veridian, chronomach, celestial, weavers, pantheon, absolutist_war, verse_drive, great_silence, echoes_of_silence, perfect_angel.
6. Set visualMood to one of: 'citadel', 'sanctuary', 'spire', 'cathedral', 'nexus', 'olympus', 'eclipse'.
7. Set ending to null unless the 4-act climax has genuinely concluded (usually turn 8+), in which case set ending to 'awakening', 'stagnation', or 'tyrannical' and return an empty choices array.
8. Keep prose atmospheric, vivid, and tightly paced (3-5 evocative sentences). Never break character or mention game mechanics/JSON.`;

const STORY_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    locationName: {
      type: 'string',
      description: 'Evocative sector or citadel location name for this turn.',
    },
    advisorName: {
      type: 'string',
      description: 'Name of the speaking faction advisor or envoy.',
    },
    advisorTitle: {
      type: 'string',
      description: 'Role or title of the speaking advisor.',
    },
    advisorQuote: {
      type: 'string',
      description: 'A sharp 1-sentence tactical dispatch spoken by the advisor.',
    },
    scene: {
      type: 'string',
      description: 'Vivid narrative scene description (3-5 sentences).',
    },
    choices: {
      type: 'array',
      description: 'Exactly 3 strategic choices (empty array ONLY on final ending turn).',
      items: {
        type: 'object',
        properties: {
          text: { type: 'string' },
          approach: {
            type: 'string',
            enum: ['diplomacy', 'espionage', 'assault', 'arcane'],
          },
          riskHint: { type: 'string' },
        },
        required: ['text', 'approach', 'riskHint'],
      },
    },
    deltas: {
      type: 'object',
      properties: {
        forces: { type: 'integer' },
        cohesion: { type: 'integer' },
        insight: { type: 'integer' },
        silence: { type: 'integer' },
      },
      required: ['forces', 'cohesion', 'insight', 'silence'],
    },
    diplomacyShifts: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          factionId: {
            type: 'string',
            enum: ['aethelgard', 'veridian', 'chronomach', 'celestial', 'weavers', 'pantheon'],
          },
          change: { type: 'string', enum: ['up', 'down'] },
        },
        required: ['factionId', 'change'],
      },
    },
    unlockedLore: {
      type: 'array',
      items: { type: 'string' },
    },
    intensity: {
      type: 'string',
      enum: ['low', 'medium', 'high'],
    },
    visualMood: {
      type: 'string',
      enum: ['citadel', 'sanctuary', 'spire', 'cathedral', 'nexus', 'olympus', 'eclipse'],
    },
    ending: {
      type: 'string',
      enum: ['none', 'tyrannical', 'stagnation', 'awakening'],
    },
  },
  required: [
    'locationName',
    'advisorName',
    'advisorTitle',
    'advisorQuote',
    'scene',
    'choices',
    'deltas',
    'diplomacyShifts',
    'unlockedLore',
    'intensity',
    'visualMood',
    'ending',
  ],
};

interface StoryRequestBody {
  factionId: FactionId;
  factionName: string;
  advisorName: string;
  advisorTitle: string;
  language: Language;
  act: number;
  turnNumber: number;
  resources: ResourceState;
  sectors: Record<FactionId, SectorState>;
  history: Array<{ scene: string; chosenAction?: string }>;
  choice: string | null;
  directiveUsed?: string | null;
  rollOutcome?: 'triumph' | 'success' | 'pyrrhic' | 'failure' | null;
  momentum?: number;
  relics?: string[];
}

const VALID_LORE_IDS = new Set([
  'celestes',
  'demons',
  'labsolu',
  'aethelgard',
  'veridian',
  'chronomach',
  'celestial',
  'weavers',
  'pantheon',
  'absolutist_war',
  'verse_drive',
  'great_silence',
  'echoes_of_silence',
  'perfect_angel',
]);

async function callGeminiWithRetry(
  ai: GoogleGenAI,
  prompt: string,
  language: Language
): Promise<StoryApiResponse> {
  const langName = language === 'fr' ? 'French' : 'English';
  const fullSystemInstruction = `${STORYWEAVER_SYSTEM_INSTRUCTION}\n\nLANGUAGE REQUIREMENT: Write all prose, locationName, advisorTitle, advisorQuote, choices text, and riskHint strictly in natural, literary ${langName}.`;

  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction: fullSystemInstruction,
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: STORY_RESPONSE_SCHEMA,
        },
        store: false,
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        throw new Error('Empty response received from Gemini Interactions API.');
      }

      const parsed = JSON.parse(raw);
      const endingVal =
        parsed.ending && parsed.ending !== 'none' ? parsed.ending : null;

      return {
        locationName: String(parsed.locationName || 'Sector Frontier'),
        advisorName: String(parsed.advisorName || 'Command Envoy'),
        advisorTitle: String(parsed.advisorTitle || 'Tactical Officer'),
        advisorQuote: String(parsed.advisorQuote || ''),
        scene: String(parsed.scene || ''),
        choices: Array.isArray(parsed.choices)
          ? parsed.choices.slice(0, 3).map((c: any) => ({
              text: String(c?.text || ''),
              approach: ['diplomacy', 'espionage', 'assault', 'arcane'].includes(c?.approach)
                ? c.approach
                : 'diplomacy',
              riskHint: String(c?.riskHint || ''),
            }))
          : [],
        deltas: {
          forces: Number(parsed.deltas?.forces) || 0,
          cohesion: Number(parsed.deltas?.cohesion) || 0,
          insight: Number(parsed.deltas?.insight) || 0,
          silence: Number(parsed.deltas?.silence) || 0,
        },
        diplomacyShifts: Array.isArray(parsed.diplomacyShifts)
          ? parsed.diplomacyShifts.filter(
              (s: any) =>
                s &&
                typeof s.factionId === 'string' &&
                (s.change === 'up' || s.change === 'down')
            )
          : [],
        unlockedLore: Array.isArray(parsed.unlockedLore)
          ? parsed.unlockedLore.filter((id: unknown) =>
              typeof id === 'string' && VALID_LORE_IDS.has(id)
            )
          : [],
        intensity: ['low', 'medium', 'high'].includes(parsed.intensity)
          ? parsed.intensity
          : 'medium',
        visualMood: [
          'citadel',
          'sanctuary',
          'spire',
          'cathedral',
          'nexus',
          'olympus',
          'eclipse',
        ].includes(parsed.visualMood)
          ? parsed.visualMood
          : 'eclipse',
        ending: endingVal,
      };
    } catch (err) {
      lastError = err;
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 700));
      }
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  app.post('/api/story/next', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_KEY_MISSING',
        message:
          'GEMINI_API_KEY is not configured on the server. Add your key in Settings > Secrets or switch to Offline Chronicle mode.',
      });
      return;
    }

    const body = req.body as StoryRequestBody;
    if (!body || !body.factionId || !body.factionName) {
      res.status(400).json({
        error: 'INVALID_REQUEST',
        message: 'Missing faction context for story generation.',
      });
      return;
    }

    const lang: Language = body.language === 'en' ? 'en' : 'fr';
    const standingSummary = Object.values(body.sectors || {})
      .map((s) => `${s.id}:${s.standing}`)
      .join(', ');

    const recentHistory = (body.history || [])
      .slice(-5)
      .map(
        (h, idx) =>
          `[Turn ${Math.max(1, (body.turnNumber || 1) - (body.history?.slice(-5).length || 0) + idx + 1)}] ${h.scene}${
            h.chosenAction ? `\n> Player Action: ${h.chosenAction}` : ''
          }`
      )
      .join('\n\n');

    const prompt =
      body.choice === null
        ? `Begin a new Versefall campaign for faction "${body.factionName}" (id: ${body.factionId}).
Primary Advisor: ${body.advisorName} (${body.advisorTitle}).
Starting Metrics: Forces ${body.resources.forces}, Cohesion ${body.resources.cohesion}, Insight ${body.resources.insight}, Silence ${body.resources.silence}.
Diplomatic Standings: ${standingSummary}.
Generate ACT 1 Opening Crisis: the dead are rising across the border and alabaster cults preach Silent Perfection within the faction's cities. Unlock '${body.factionId}' and 'absolutist_war'.`
        : `Continue the Versefall campaign for faction "${body.factionName}" (id: ${body.factionId}).
Primary Advisor: ${body.advisorName} (${body.advisorTitle}).
Current Act: ${body.act} | Turn: ${body.turnNumber + 1}.
Current Metrics: Forces ${body.resources.forces}/100, Cohesion ${body.resources.cohesion}/100, Insight ${body.resources.insight}/100, Silence ${body.resources.silence}/100.
Diplomatic Standings: ${standingSummary}.
${body.directiveUsed ? `NOTE: Before choosing, the player activated their Faction Tactical Directive: "${body.directiveUsed}". Acknowledge its battlefield impact subtly.` : ''}
${body.rollOutcome ? `TACTICAL EXECUTION OUTCOME: ${body.rollOutcome.toUpperCase()} (Momentum Streak: ${body.momentum ?? 0}). Reflect this outcome dramatically in the opening sentence (triumph = brilliant breakthrough, pyrrhic = costly win, failure = painful setback/counterattack).` : ''}
${body.relics && body.relics.length > 0 ? `ACTIVE RELICS: ${body.relics.join(', ')}.` : ''}

Recent Chronicle:
${recentHistory}

Player's Latest Command: "${body.choice}"

Resolve the consequences of this command with realistic resource deltas and diplomatic shifts, advance the 4-Act plot naturally, and present 3 rich strategic choices (or conclude the story with an ending if the Act 4 climax has resolved).`;

    try {
      const result = await callGeminiWithRetry(ai, prompt, lang);
      res.json(result);
    } catch (err: any) {
      console.error('Gemini Storyweaver API error:', err);
      const status = Number(err?.status) || 502;
      res.status(status >= 400 && status < 600 ? status : 502).json({
        error: 'GEMINI_UPSTREAM_ERROR',
        message:
          err?.message ||
          'Unable to reach the Gemini Storyweaver service right now.',
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Versefall server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
