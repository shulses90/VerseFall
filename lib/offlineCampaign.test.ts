import test from 'node:test';
import assert from 'node:assert/strict';
import { CampaignSnapshot, Language, StoryTurn } from '../types';
import { generateOfflineTurn, readIntent } from './offlineCampaign';
import { FACTION_LIST } from './factions';
import { buildRelicDraft, createInitialCampaign } from './gameEngine';

const LANGUAGES: Language[] = ['fr', 'en'];

/** Campagne arrêtée au tour voulu, avec la scène de ce tour à l'écran. */
function campaignAt(turn: number, language: Language, insight = 40): CampaignSnapshot {
  const base = createInitialCampaign('aethelgard', 'offline', language);
  const before = { ...base, turnNumber: turn - 1, resources: { ...base.resources, insight } };
  const scene = generateOfflineTurn(before, turn === 1 ? null : 'x', language);
  const shown = { ...scene, id: turn, choices: scene.choices.map((c, i) => ({ ...c, id: `${i}` })) } as unknown as StoryTurn;
  return { ...before, turnNumber: turn, turns: [shown] };
}

for (const language of LANGUAGES) {
  test(`${language} : à chaque tour, les trois boutons ont trois effets différents`, () => {
    for (let turn = 1; turn <= 7; turn++) {
      const campaign = campaignAt(turn, language);
      const [last] = campaign.turns;
      assert.equal(last.choices.length, 3, `tour ${turn}`);
      const effects = last.choices.map((c) => JSON.stringify(generateOfflineTurn(campaign, c.text, language).deltas));
      // Au tour 7, la suite est la scène du choix ultime : son effet est commun aux trois.
      if (turn < 7) assert.equal(new Set(effects).size, 3, `tour ${turn} : ${effects.join(' ')}`);
    }
  });

  test(`${language} : le dernier choix mène à la fin annoncée`, () => {
    const campaign = campaignAt(8, language, 60);
    const endings = campaign.turns[0].choices.map((c) => generateOfflineTurn(campaign, c.text, language).ending);
    assert.deepEqual(endings, ['awakening', 'stagnation', 'tyrannical']);
  });

  test(`${language} : aucune scène ne se répète, et aucun tiret long`, () => {
    const scenes = [1, 2, 3, 4, 5, 6, 7, 8].map((turn) => campaignAt(turn, language).turns[0]);
    assert.equal(new Set(scenes.map((s) => s.scene)).size, 8);
    assert.equal(new Set(scenes.map((s) => s.locationName)).size, 8);
    assert.ok(!JSON.stringify(scenes).includes('\u2014'));
  });
}

test('un ordre écrit à la main est compris par ses mots', () => {
  const campaign = campaignAt(5, 'fr');
  assert.equal(readIntent(campaign, 'Proposer un traité de paix'), 'unite');
  assert.equal(readIntent(campaign, 'Bombarder la faille'), 'dominate');
  assert.equal(readIntent(campaign, 'Chercher la source du signal'), 'investigate');
  assert.equal(readIntent(campaign, null), 'none');
});

test('les six reliques peuvent sortir au tirage', () => {
  const seen = new Set<string>();
  for (let i = 0; i < 400; i++) buildRelicDraft([])?.forEach((id) => seen.add(id));
  assert.equal(seen.size, 6);
});

test('les six peuples ont une ouverture', () => {
  for (const id of FACTION_LIST) {
    const res = generateOfflineTurn(createInitialCampaign(id, 'offline', 'fr'), null, 'fr');
    assert.equal(res.choices.length, 3, id);
  }
});
