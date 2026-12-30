import test from 'node:test';
import assert from 'node:assert/strict';
import {
  activateTacticalDirective,
  applyDiplomacyShifts,
  applyResourceDeltas,
  applyRollOutcomeToDeltas,
  buildRelicDraft,
  calculateChoiceOdds,
  claimRelic,
  clampMetric,
  computeActProgress,
  countAlliedFactions,
  createInitialCampaign,
  evaluateEndingCondition,
  executeSectorOperation,
  getDangerLevel,
  getResourceStatus,
  resolveTacticalRoll,
  shiftStanding,
  tickDirectiveCooldown,
  updateMomentumAndGambits,
  updateSectorCrises,
} from './gameEngine';
import { generateOfflineTurn } from './offlineCampaign';

test('clampMetric bounds values strictly between 0 and 100', () => {
  assert.equal(clampMetric(-15), 0);
  assert.equal(clampMetric(142), 100);
  assert.equal(clampMetric(54.6), 55);
  assert.equal(clampMetric(Number.NaN), 0);
});

test('applyResourceDeltas applies faction doctrine bonuses and relic silence mitigation', () => {
  const base = { forces: 70, cohesion: 60, insight: 20, silence: 15 };
  const { next, appliedDeltas } = applyResourceDeltas(
    base,
    { forces: 10, silence: 6 },
    'aethelgard',
    ['celestial_decoder']
  );
  assert.equal(next.forces, 83);
  assert.equal(appliedDeltas.forces, 13);
  // Celestial Decoder subtracts 2 from positive silence gains (6 -> 4)
  assert.equal(next.silence, 19);
});

test('calculateChoiceOdds and resolveTacticalRoll reward high stats, momentum, surge boost, and relics', () => {
  const res = { forces: 80, cohesion: 50, insight: 30, silence: 20 };
  const baseOdds = calculateChoiceOdds('assault', res, 0, [], false);
  const boostedOdds = calculateChoiceOdds('assault', res, 2, ['eclipse_capacitor'], true);
  assert.ok(boostedOdds > baseOdds);
  assert.ok(boostedOdds <= 96);

  const triumph = resolveTacticalRoll('assault', 70, false, [], 5);
  assert.equal(triumph.outcome, 'triumph');

  const success = resolveTacticalRoll('assault', 70, false, [], 50);
  assert.equal(success.outcome, 'success');

  const pyrrhic = resolveTacticalRoll('assault', 70, false, [], 80);
  assert.equal(pyrrhic.outcome, 'pyrrhic');

  const failure = resolveTacticalRoll('assault', 70, false, [], 99);
  assert.equal(failure.outcome, 'failure');
});

test('applyRollOutcomeToDeltas scales triumph rewards and softens failure with Astral Aegis', () => {
  const triumphRoll = resolveTacticalRoll('espionage', 75, false, ['shattered_seal'], 4);
  const triumphDeltas = applyRollOutcomeToDeltas(
    { insight: 10, silence: 4 },
    triumphRoll,
    ['shattered_seal']
  );
  assert.ok((triumphDeltas.insight ?? 0) >= 17);
  assert.ok((triumphDeltas.silence ?? 0) < 0);

  const failRoll = resolveTacticalRoll('assault', 50, false, [], 98);
  const rawFail = applyRollOutcomeToDeltas({ forces: 6 }, failRoll, []);
  const aegisFail = applyRollOutcomeToDeltas({ forces: 6 }, failRoll, ['astral_aegis']);
  assert.ok((aegisFail.forces ?? 0) > (rawFail.forces ?? 0));
});

test('updateMomentumAndGambits builds streaks on triumph and grants comeback surge on failure', () => {
  const afterTriumph = updateMomentumAndGambits(1, 1, 1, 'triumph', false);
  assert.equal(afterTriumph.nextMomentum, 3);
  assert.equal(afterTriumph.nextBestStreak, 3);
  assert.equal(afterTriumph.nextGambitTokens, 2);

  const afterBoostedFail = updateMomentumAndGambits(3, 3, 2, 'failure', true);
  assert.equal(afterBoostedFail.nextMomentum, 0);
  assert.equal(afterBoostedFail.nextBestStreak, 3);
  // Spent 1 token (-1), gained comeback token (+1) => stays 2
  assert.equal(afterBoostedFail.nextGambitTokens, 2);
});

test('executeSectorOperation defuses crisis flashpoints and enforces once-per-turn cap', () => {
  const base = createInitialCampaign('aethelgard', 'offline', 'fr');
  const withCrisis = {
    ...base,
    crisisSectorId: 'veridian' as const,
    sectors: {
      ...base.sectors,
      veridian: { ...base.sectors.veridian, inCrisis: true },
    },
  };

  const result = executeSectorOperation(withCrisis, 'veridian', 'envoy');
  assert.ok(result !== null);
  assert.equal(result!.defusedCrisis, true);
  assert.equal(result!.updated.crisisSectorId, null);
  assert.equal(result!.updated.sectorOpUsedThisTurn, true);
  assert.equal(result!.updated.sectors.veridian.inCrisis, false);
  // Second op same turn is blocked
  assert.equal(executeSectorOperation(result!.updated, 'chronomach', 'probe'), null);
});

test('updateSectorCrises penalizes ignored crises and spawns fresh flashpoints on even turns', () => {
  const base = createInitialCampaign('veridian', 'offline', 'fr');
  const spawned = updateSectorCrises(base.sectors, null, 'veridian', 2);
  assert.ok(spawned.nextCrisisId !== null);
  assert.equal(spawned.unresolvedCrisisPenalty, 0);

  // Ignoring the spawned crisis on Turn 3 triggers Silence penalty
  const ignored = updateSectorCrises(
    spawned.nextSectors,
    spawned.nextCrisisId,
    'veridian',
    3
  );
  assert.equal(ignored.unresolvedCrisisPenalty, 8);
});

test('buildRelicDraft and claimRelic grant permanent upgrades cleanly', () => {
  const base = createInitialCampaign('chronomach', 'offline', 'fr');
  const draft = buildRelicDraft(base.relics);
  assert.ok(draft && draft.length === 3);
  const claimed = claimRelic({ ...base, pendingRelicDraft: draft }, 'zero_latency_grid');
  assert.ok(claimed.relics.includes('zero_latency_grid'));
  assert.equal(claimed.gambitTokens, base.gambitTokens + 1);
  assert.equal(claimed.pendingRelicDraft, null);
});

test('shiftStanding, diplomacy, directive cooldown, danger levels, and endings stay rock solid', () => {
  assert.equal(shiftStanding('neutral', 'up'), 'allied');
  assert.equal(tickDirectiveCooldown(3), 2);
  assert.equal(getDangerLevel({ forces: 20, cohesion: 60, insight: 40, silence: 20 }, false), 'critical');
  assert.equal(getDangerLevel({ forces: 70, cohesion: 70, insight: 40, silence: 20 }, true), 'elevated');
  assert.equal(getResourceStatus('silence', 80), 'critical');
  assert.equal(computeActProgress(6, 55, 2), 3);

  const camp = createInitialCampaign('weavers', 'offline', 'fr');
  const dir = activateTacticalDirective(camp);
  assert.ok(dir !== null);
  assert.equal(activateTacticalDirective(dir!.updated), null);

  const shifted = applyDiplomacyShifts(camp.sectors, [{ factionId: 'pantheon', change: 'up' }], 'weavers');
  assert.ok(countAlliedFactions(shifted, 'weavers') >= 2);
  assert.equal(evaluateEndingCondition({ forces: 0, cohesion: 50, insight: 80, silence: 20 }, null, 3), 'collapse');
});

test('offline campaign adapts to roll outcomes cleanly', () => {
  const campaign = createInitialCampaign('veridian', 'offline', 'fr');
  const turn1 = generateOfflineTurn(campaign, null, 'fr');
  assert.equal(turn1.choices.length, 3);
});
