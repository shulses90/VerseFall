import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Send,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import {
  ApproachType,
  CampaignMode,
  CampaignSnapshot,
  ChronicleRecord,
  EndRunSummary,
  FactionId,
  GameState,
  Language,
  RelicId,
  RollResolution,
  SectorOperationType,
  StoryApiResponse,
  StoryTurn,
} from './types';
import { FACTIONS } from './lib/factions';
import {
  RELIC_CATALOG,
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
  resolveTacticalRoll,
  tickDirectiveCooldown,
  updateMomentumAndGambits,
  updateSectorCrises,
} from './lib/gameEngine';
import { generateOfflineTurn } from './lib/offlineCampaign';
import { EARLY_EPILOGUES } from './lib/offlineScenes';
import { LORE_DATA } from './lore';
import { translations } from './translations';
import { checkServerHealth, fetchNextAiScene } from './services/storyClient';
import { PUBLIC_BUILD } from './lib/build';
import {
  clearActiveCampaign,
  loadActiveCampaign,
  loadChronicles,
  recordCompletedChronicle,
  saveActiveCampaign,
} from './services/storage';
import {
  getMasterVolume,
  playMusic,
  playSfx,
  setMasterVolume,
  stopMusic,
  toggleMute,
} from './services/audioManager';
import TitleScreen from './components/TitleScreen';
import FactionSelectScreen from './components/FactionSelectScreen';
import HudBar from './components/HudBar';
import AtmosphericStage from './components/AtmosphericStage';
import StarMapCanvas from './components/StarMapCanvas';
import StoryBlock from './components/StoryBlock';
import ChoiceButton from './components/ChoiceButton';
import TacticalRollBanner from './components/TacticalRollBanner';
import RelicDraftModal from './components/RelicDraftModal';
import Encyclopedia from './components/Encyclopedia';
import PauseModal from './components/PauseModal';
import GameEndScreen from './components/GameEndScreen';
import OfflineIndicator from './components/OfflineIndicator';

const TOTAL_LORE_COUNT = Object.keys(LORE_DATA).length;

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.TITLE);
  const [language, setLanguage] = useState<Language>('fr');
  const [campaign, setCampaign] = useState<CampaignSnapshot | null>(null);
  const [savedCampaign, setSavedCampaign] = useState<CampaignSnapshot | null>(() =>
    loadActiveCampaign()
  );
  const [chronicles, setChronicles] = useState<ChronicleRecord[]>(() =>
    loadChronicles()
  );
  const [geminiAvailable, setGeminiAvailable] = useState<boolean>(!PUBLIC_BUILD);
  const [selectedSectorId, setSelectedSectorId] = useState<FactionId>('aethelgard');
  const [isCodexOpen, setIsCodexOpen] = useState<boolean>(false);
  const [isMapDrawerOpen, setIsMapDrawerOpen] = useState<boolean>(false);
  const [showArchive, setShowArchive] = useState<boolean>(false);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [customOrder, setCustomOrder] = useState<string>('');
  const [pendingDirectiveName, setPendingDirectiveName] = useState<string | null>(null);
  const [directiveFeedback, setDirectiveFeedback] = useState<string | null>(null);
  const [liveDeltas, setLiveDeltas] = useState<StoryTurn['deltas']>(undefined);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastAttemptedChoice, setLastAttemptedChoice] = useState<string | null>(null);
  const [lastAttemptedRoll, setLastAttemptedRoll] = useState<RollResolution | null>(null);
  const [lastAttemptedSurge, setLastAttemptedSurge] = useState<boolean>(false);
  const [endSummary, setEndSummary] = useState<EndRunSummary | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(() => getMasterVolume());

  // Game-feel, tension, and risk-reward states
  const [surgeArmed, setSurgeArmed] = useState<boolean>(false);
  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [displayRollNumber, setDisplayRollNumber] = useState<number>(50);
  const [rollingTargetChance, setRollingTargetChance] = useState<number>(70);
  const [lastRollResolution, setLastRollResolution] = useState<RollResolution | null>(null);
  const [shakeActive, setShakeActive] = useState<boolean>(false);
  const [triumphFlashActive, setTriumphFlashActive] = useState<boolean>(false);
  const [crisisAlertMessage, setCrisisAlertMessage] = useState<string | null>(null);
  const [sectorOpFeedback, setSectorOpFeedback] = useState<string | null>(null);

  const autostartDoneRef = useRef(false);
  const rollIntervalRef = useRef<number | null>(null);
  const fxTimeoutRef = useRef<number | null>(null);
  const t = translations[language];

  const triggerShake = useCallback(() => {
    setShakeActive(true);
    if (fxTimeoutRef.current) window.clearTimeout(fxTimeoutRef.current);
    fxTimeoutRef.current = window.setTimeout(() => setShakeActive(false), 380);
  }, []);

  const triggerTriumphFlash = useCallback(() => {
    setTriumphFlashActive(true);
    if (fxTimeoutRef.current) window.clearTimeout(fxTimeoutRef.current);
    fxTimeoutRef.current = window.setTimeout(() => setTriumphFlashActive(false), 480);
  }, []);

  useEffect(() => {
    return () => {
      if (rollIntervalRef.current) window.clearInterval(rollIntervalRef.current);
      if (fxTimeoutRef.current) window.clearTimeout(fxTimeoutRef.current);
    };
  }, []);

  // Mirror game state to document.body.dataset.state for predictable state inspection
  useEffect(() => {
    const bodyState =
      gameState === GameState.LOADING || gameState === GameState.ERROR
        ? 'playing'
        : gameState;
    document.body.dataset.state = bodyState;
  }, [gameState]);

  // Check whether server Gemini API key is configured
  useEffect(() => {
    checkServerHealth().then((health) => {
      setGeminiAvailable(health.geminiConfigured);
    });
  }, []);

  // Audio state synchronization
  useEffect(() => {
    if (gameState === GameState.GAME_OVER && endSummary) {
      playMusic(endSummary.ending === 'awakening' ? 'victory' : 'defeat');
    } else if (gameState === GameState.PAUSED) {
      stopMusic();
    } else if (
      (gameState === GameState.PLAYING || gameState === GameState.LOADING) &&
      campaign
    ) {
      const latestTurn = campaign.turns[campaign.turns.length - 1];
      if (latestTurn?.intensity === 'high') {
        playMusic('battle');
      } else {
        playMusic(campaign.factionId);
      }
    } else if (gameState === GameState.FACTION_SELECT) {
      playMusic('menu');
    } else if (gameState === GameState.TITLE) {
      stopMusic();
    }
  }, [gameState, campaign, endSummary]);

  const applyTurnResponse = useCallback(
    (
      baseCampaign: CampaignSnapshot,
      response: StoryApiResponse,
      chosenAction: string | null,
      usedDirective: string | null,
      rollResolution: RollResolution | null = null,
      spentSurge = false
    ) => {
      const isOpening = baseCampaign.turns.length === 0;
      const rolledDeltas =
        !isOpening && rollResolution
          ? applyRollOutcomeToDeltas(response.deltas || {}, rollResolution, baseCampaign.relics)
          : response.deltas || {};

      const { next: baseNextResources, appliedDeltas } = isOpening
        ? { next: baseCampaign.resources, appliedDeltas: {} }
        : applyResourceDeltas(
            baseCampaign.resources,
            rolledDeltas,
            baseCampaign.factionId,
            baseCampaign.relics
          );

      const shiftedSectors = applyDiplomacyShifts(
        baseCampaign.sectors,
        response.diplomacyShifts || [],
        baseCampaign.factionId
      );

      const nextTurnNumber = baseCampaign.turnNumber + 1;

      // Resolve ignored Crisis Flashpoints & spawn fresh even-turn Crisis Flashpoints
      const { nextSectors, nextCrisisId, unresolvedCrisisPenalty } = isOpening
        ? {
            nextSectors: shiftedSectors,
            nextCrisisId: baseCampaign.crisisSectorId,
            unresolvedCrisisPenalty: 0,
          }
        : updateSectorCrises(
            shiftedSectors,
            baseCampaign.crisisSectorId,
            baseCampaign.factionId,
            nextTurnNumber
          );

      const nextResources = { ...baseNextResources };
      const finalDeltas = { ...appliedDeltas };
      if (unresolvedCrisisPenalty > 0) {
        const beforeSilence = nextResources.silence;
        nextResources.silence = clampMetric(nextResources.silence + unresolvedCrisisPenalty);
        const silenceDiff = nextResources.silence - beforeSilence;
        finalDeltas.silence = (finalDeltas.silence ?? 0) + silenceDiff;
        setCrisisAlertMessage(translations[baseCampaign.language].tactics.crisisPenalty);
        triggerShake();
        playSfx('alert');
      } else {
        setCrisisAlertMessage(null);
      }

      if (nextCrisisId) {
        setSelectedSectorId(nextCrisisId);
      }

      // Momentum streak & Gambit Surge token progression
      const { nextMomentum, nextBestStreak, nextGambitTokens } =
        !isOpening && rollResolution
          ? updateMomentumAndGambits(
              baseCampaign.momentum,
              baseCampaign.bestStreak,
              baseCampaign.gambitTokens,
              rollResolution.outcome,
              spentSurge
            )
          : {
              nextMomentum: baseCampaign.momentum,
              nextBestStreak: baseCampaign.bestStreak,
              nextGambitTokens: baseCampaign.gambitTokens,
            };

      const alliesCount = countAlliedFactions(nextSectors, baseCampaign.factionId);
      // La scène d'ouverture reste dans l'acte I : sinon deux peuples perdaient leur première relique.
      const nextAct = isOpening ? 1 : computeActProgress(nextTurnNumber, nextResources.insight, alliesCount);

      const finalEnding = evaluateEndingCondition(
        nextResources,
        response.ending,
        alliesCount
      );

      // Offer a 3-choice Strategic Relic Draft upon entering Act II or Act III
      let pendingRelicDraft = baseCampaign.pendingRelicDraft;
      if (
        !isOpening &&
        !finalEnding &&
        nextAct > baseCampaign.act &&
        (nextAct === 2 || nextAct === 3)
      ) {
        const draft = buildRelicDraft(baseCampaign.relics);
        if (draft) {
          pendingRelicDraft = draft;
          playSfx('relic');
        }
      }

      const existingLore = new Set(baseCampaign.unlockedLore);
      const newlyUnlockedLore: string[] = [];
      for (const id of response.unlockedLore || []) {
        if (LORE_DATA[id] && !existingLore.has(id)) {
          existingLore.add(id);
          newlyUnlockedLore.push(id);
        }
      }

      if (newlyUnlockedLore.length > 0) {
        playSfx('lore');
      } else if (response.intensity === 'high' && !rollResolution) {
        playSfx('alert');
      }

      // Attach the player's chosen action to the previous turn for the chronicle archive
      const updatedPreviousTurns = baseCampaign.turns.map((turn, idx) =>
        idx === baseCampaign.turns.length - 1 && chosenAction
          ? { ...turn, chosenAction }
          : turn
      );

      const newTurn: StoryTurn = {
        id: nextTurnNumber,
        act: nextAct,
        turnNumber: nextTurnNumber,
        sectorId: baseCampaign.factionId,
        locationName: response.locationName,
        advisorName: response.advisorName,
        advisorTitle: response.advisorTitle,
        advisorQuote: response.advisorQuote,
        scene: response.scene,
        choices: finalEnding
          ? []
          : (response.choices || []).map((c, idx) => ({
              id: `turn-${nextTurnNumber}-choice-${idx}`,
              text: c.text,
              approach: c.approach,
              riskHint: c.riskHint,
            })),
        rollResult: rollResolution ?? undefined,
        deltas: finalDeltas,
        diplomacyShifts: response.diplomacyShifts || [],
        ending: finalEnding,
        intensity: response.intensity || 'medium',
        visualMood: response.visualMood || FACTIONS[baseCampaign.factionId].visualMood,
        newlyUnlockedLore,
        directiveUsed: usedDirective ?? undefined,
      };

      const nextCampaign: CampaignSnapshot = {
        ...baseCampaign,
        turnNumber: nextTurnNumber,
        act: nextAct,
        resources: nextResources,
        sectors: nextSectors,
        directiveCooldown: isOpening
          ? baseCampaign.directiveCooldown
          : tickDirectiveCooldown(baseCampaign.directiveCooldown),
        momentum: nextMomentum,
        bestStreak: nextBestStreak,
        gambitTokens: nextGambitTokens,
        pendingRelicDraft,
        sectorOpUsedThisTurn: false,
        crisisSectorId: nextCrisisId,
        turns: [...updatedPreviousTurns, newTurn],
        unlockedLore: Array.from(existingLore),
        ending: finalEnding,
        updatedAt: Date.now(),
      };

      setCampaign(nextCampaign);
      setLiveDeltas(isOpening ? undefined : finalDeltas);
      setPendingDirectiveName(null);
      setDirectiveFeedback(null);
      setSectorOpFeedback(null);
      setCustomOrder('');
      setErrorMessage(null);
      setIsTyping(!isOpening);

      if (finalEnding) {
        clearActiveCampaign();
        setSavedCampaign(null);
        const summary: EndRunSummary = {
          ending: finalEnding,
          factionId: nextCampaign.factionId,
          turnsSurvived: nextTurnNumber,
          actReached: nextAct,
          alliesUnited: alliesCount,
          bestStreak: nextBestStreak,
          relicsCollected: nextCampaign.relics.length,
          loreUnlockedCount: nextCampaign.unlockedLore.length,
          totalLoreCount: TOTAL_LORE_COUNT,
          finalResources: { ...nextResources },
          epilogue:
            response.ending === finalEnding
              ? response.scene
              : EARLY_EPILOGUES[finalEnding]?.[baseCampaign.language] ?? response.scene,
        };
        setEndSummary(summary);
        const updatedChronicles = recordCompletedChronicle({
          id: `run-${Date.now()}`,
          factionId: nextCampaign.factionId,
          ending: finalEnding,
          turnsSurvived: nextTurnNumber,
          alliesUnited: alliesCount,
          bestStreak: nextBestStreak,
          completedAt: Date.now(),
        });
        setChronicles(updatedChronicles);
        playSfx(finalEnding === 'awakening' ? 'victory' : 'defeat');
        setGameState(GameState.GAME_OVER);
      } else {
        saveActiveCampaign(nextCampaign);
        setSavedCampaign(nextCampaign);
        setGameState(GameState.PLAYING);
      }
    },
    [triggerShake]
  );

  const executeTurn = useCallback(
    async (
      targetCampaign: CampaignSnapshot,
      choiceText: string | null,
      modeOverride?: CampaignMode,
      rollResolution: RollResolution | null = null,
      spentSurge = false
    ) => {
      const effectiveMode = modeOverride ?? targetCampaign.mode;
      const usedDirective = pendingDirectiveName;
      setLastAttemptedChoice(choiceText);
      setLastAttemptedRoll(rollResolution);
      setLastAttemptedSurge(spentSurge);
      setErrorMessage(null);
      setGameState(GameState.LOADING);

      if (effectiveMode === 'offline') {
        const offlineResponse = generateOfflineTurn(
          targetCampaign,
          choiceText,
          targetCampaign.language,
          rollResolution?.outcome ?? null
        );
        applyTurnResponse(
          { ...targetCampaign, mode: 'offline' },
          offlineResponse,
          choiceText,
          usedDirective,
          rollResolution,
          spentSurge
        );
        return;
      }

      try {
        const aiResponse = await fetchNextAiScene(
          targetCampaign,
          choiceText,
          targetCampaign.language,
          usedDirective,
          rollResolution?.outcome ?? null
        );
        applyTurnResponse(
          targetCampaign,
          aiResponse,
          choiceText,
          usedDirective,
          rollResolution,
          spentSurge
        );
      } catch (err: any) {
        setErrorMessage(
          err?.message ||
            (language === 'fr'
              ? 'Impossible de contacter le Storyweaver IA.'
              : 'Unable to reach the AI Storyweaver.')
        );
        setGameState(GameState.ERROR);
      }
    },
    [applyTurnResponse, language, pendingDirectiveName]
  );

  const handleStartCampaign = useCallback(
    (factionId: FactionId, mode: CampaignMode) => {
      playSfx('confirm');
      const fresh = createInitialCampaign(factionId, mode, language);
      setCampaign(fresh);
      setSelectedSectorId(factionId);
      setEndSummary(null);
      setShowArchive(false);
      setIsMapDrawerOpen(false);
      setSurgeArmed(false);
      setLastRollResolution(null);
      setCrisisAlertMessage(null);
      setSectorOpFeedback(null);
      executeTurn(fresh, null, mode, null, false);
    },
    [executeTurn, language]
  );

  // Support ?autostart=1 to boot directly into active play
  useEffect(() => {
    if (autostartDoneRef.current) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      autostartDoneRef.current = true;
      const fresh = createInitialCampaign('aethelgard', 'offline', 'fr');
      const opening = generateOfflineTurn(fresh, null, 'fr');
      setSelectedSectorId('aethelgard');
      applyTurnResponse(fresh, opening, null, null, null, false);
      setIsTyping(false);
    }
  }, [applyTurnResponse]);

  const handleResumeSaved = () => {
    if (!savedCampaign) return;
    playSfx('confirm');
    setCampaign(savedCampaign);
    setLiveDeltas(savedCampaign.turns[savedCampaign.turns.length - 1]?.deltas);
    setLastRollResolution(savedCampaign.turns[savedCampaign.turns.length - 1]?.rollResult ?? null);
    setLanguage(savedCampaign.language);
    setSelectedSectorId(savedCampaign.crisisSectorId ?? savedCampaign.factionId);
    setSurgeArmed(false);
    setEndSummary(null);
    setIsTyping(false);
    setGameState(GameState.PLAYING);
  };

  const formatDeltaSummary = useCallback(
    (deltas: StoryTurn['deltas']): string => {
      if (!deltas) return '';
      const parts: string[] = [];
      if (deltas.forces) {
        parts.push(`${deltas.forces > 0 ? '+' : ''}${deltas.forces} ${t.metrics.forces}`);
      }
      if (deltas.cohesion) {
        parts.push(`${deltas.cohesion > 0 ? '+' : ''}${deltas.cohesion} ${t.metrics.cohesion}`);
      }
      if (deltas.insight) {
        parts.push(`${deltas.insight > 0 ? '+' : ''}${deltas.insight} ${t.metrics.insight}`);
      }
      if (deltas.silence) {
        parts.push(`${deltas.silence > 0 ? '+' : ''}${deltas.silence} ${t.metrics.silence}`);
      }
      return parts.join(' · ');
    },
    [t.metrics]
  );

  const handleActivateDirective = () => {
    if (!campaign || gameState !== GameState.PLAYING || isRolling) return;
    const result = activateTacticalDirective(campaign);
    if (!result) return;

    playSfx('directive');
    const directiveName = FACTIONS[campaign.factionId].directive.name[language];
    setCampaign(result.updated);
    setLiveDeltas(result.appliedDeltas);
    saveActiveCampaign(result.updated);
    setSavedCampaign(result.updated);
    setPendingDirectiveName(directiveName);

    const summary = formatDeltaSummary(result.appliedDeltas);
    const boosted = result.boostedFactionId
      ? ` · +1 ${t.factions[result.boostedFactionId].name}`
      : '';
    setDirectiveFeedback(`${directiveName} (${summary}${boosted})`);
  };

  const handleSurgeResetDirective = () => {
    if (
      !campaign ||
      gameState !== GameState.PLAYING ||
      isRolling ||
      campaign.directiveCooldown <= 0 ||
      campaign.gambitTokens <= 0
    ) {
      return;
    }
    playSfx('directive');
    const nextTokens = Math.max(0, campaign.gambitTokens - 1);
    const updated: CampaignSnapshot = {
      ...campaign,
      directiveCooldown: 0,
      gambitTokens: nextTokens,
      updatedAt: Date.now(),
    };
    if (nextTokens === 0) setSurgeArmed(false);
    setCampaign(updated);
    saveActiveCampaign(updated);
    setSavedCampaign(updated);
  };

  const handleSectorOperation = (targetId: FactionId, op: SectorOperationType) => {
    if (!campaign || gameState !== GameState.PLAYING || isRolling) return;
    const res = executeSectorOperation(campaign, targetId, op);
    if (!res) return;

    setCampaign(res.updated);
    setLiveDeltas(res.appliedDeltas);
    saveActiveCampaign(res.updated);
    setSavedCampaign(res.updated);

    if (res.defusedCrisis) {
      playSfx('triumph');
      triggerTriumphFlash();
      setCrisisAlertMessage(null);
      setSectorOpFeedback(t.tactics.crisisDefused);
    } else {
      playSfx('sectorOp');
      const deltaStr = formatDeltaSummary(res.appliedDeltas);
      const targetName = t.factions[targetId].name;
      setSectorOpFeedback(`${targetName} · ${deltaStr}`);
    }
  };

  const handleClaimRelic = (relicId: RelicId) => {
    if (!campaign) return;
    const updated = claimRelic(campaign, relicId);
    playSfx('relic');
    triggerTriumphFlash();
    setCampaign(updated);
    saveActiveCampaign(updated);
    setSavedCampaign(updated);
  };

  const handleSelectChoice = useCallback(
    (choiceText: string, approach: ApproachType) => {
      if (
        !campaign ||
        gameState !== GameState.PLAYING ||
        isRolling ||
        Boolean(campaign.pendingRelicDraft)
      ) {
        return;
      }

      const usedSurge = surgeArmed && campaign.gambitTokens > 0;
      const odds = calculateChoiceOdds(
        approach,
        campaign.resources,
        campaign.momentum,
        campaign.relics,
        usedSurge
      );
      const rawRoll = Math.floor(Math.random() * 100) + 1;
      const resolution = resolveTacticalRoll(
        approach,
        odds,
        usedSurge,
        campaign.relics,
        rawRoll
      );

      setSurgeArmed(false);
      setIsRolling(true);
      setRollingTargetChance(odds);
      setLastRollResolution(null);
      setCrisisAlertMessage(null);
      setSectorOpFeedback(null);

      let ticks = 0;
      const maxTicks = 7;

      if (rollIntervalRef.current) window.clearInterval(rollIntervalRef.current);
      rollIntervalRef.current = window.setInterval(() => {
        ticks += 1;
        if (ticks < maxTicks) {
          setDisplayRollNumber(Math.floor(Math.random() * 98) + 1);
          playSfx('rollTick');
          return;
        }

        if (rollIntervalRef.current) {
          window.clearInterval(rollIntervalRef.current);
          rollIntervalRef.current = null;
        }

        setDisplayRollNumber(resolution.rolled);
        setLastRollResolution(resolution);
        setIsRolling(false);

        if (resolution.outcome === 'triumph') {
          playSfx('triumph');
          triggerTriumphFlash();
        } else if (resolution.outcome === 'success') {
          playSfx('confirm');
        } else if (resolution.outcome === 'pyrrhic') {
          playSfx('pyrrhic');
          triggerShake();
        } else {
          playSfx('reversal');
          triggerShake();
        }

        executeTurn(campaign, choiceText, undefined, resolution, usedSurge);
      }, 55);
    },
    [
      campaign,
      executeTurn,
      gameState,
      isRolling,
      surgeArmed,
      triggerShake,
      triggerTriumphFlash,
    ]
  );

  const handleCustomOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customOrder.trim();
    if (!trimmed || !campaign || gameState !== GameState.PLAYING || isRolling) return;
    handleSelectChoice(trimmed, 'arcane');
  };

  const handleToggleMute = useCallback(() => {
    const muted = toggleMute();
    setIsMuted(muted);
  }, []);

  const handleChangeVolume = (nextVol: number) => {
    setVolume(nextVol);
    setMasterVolume(nextVol);
  };

  const handleChangeLanguage = (nextLang: Language) => {
    setLanguage(nextLang);
    if (campaign) {
      const updated = { ...campaign, language: nextLang };
      setCampaign(updated);
      saveActiveCampaign(updated);
      setSavedCampaign(updated);
    }
  };

  const handleChangeMode = (nextMode: CampaignMode) => {
    if (!campaign) return;
    const updated = { ...campaign, mode: nextMode };
    setCampaign(updated);
    saveActiveCampaign(updated);
    setSavedCampaign(updated);
  };

  const handleReturnTitle = () => {
    stopMusic();
    setIsCodexOpen(false);
    setIsMapDrawerOpen(false);
    setEndSummary(null);
    setSurgeArmed(false);
    setGameState(GameState.TITLE);
  };

  const handlePlayAgain = () => {
    setIsCodexOpen(false);
    setIsMapDrawerOpen(false);
    setEndSummary(null);
    setCampaign(null);
    setSurgeArmed(false);
    setLastRollResolution(null);
    setGameState(GameState.FACTION_SELECT);
  };

  // Global keyboard shortcuts (Enter/Space Title, 1-3 choices, S Surge, Esc/P pause, C codex, G map, M mute)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const activeTag = (document.activeElement?.tagName || '').toLowerCase();
      const isTypingInInput = activeTag === 'input' || activeTag === 'textarea';

      if (gameState === GameState.TITLE) {
        // Un bouton qui a le focus (« Reprendre », la langue) garde sa propre action.
        if ((e.key === 'Enter' || e.key === ' ') && !isTypingInInput && activeTag !== 'button') {
          e.preventDefault();
          playSfx('confirm');
          setGameState(GameState.FACTION_SELECT);
        }
        return;
      }

      if (e.key === 'Escape') {
        if (isCodexOpen) {
          setIsCodexOpen(false);
        } else if (isMapDrawerOpen) {
          setIsMapDrawerOpen(false);
        } else if (gameState === GameState.PLAYING && !campaign?.pendingRelicDraft) {
          setGameState(GameState.PAUSED);
        } else if (gameState === GameState.PAUSED) {
          setGameState(GameState.PLAYING);
        }
        return;
      }

      if (isTypingInInput) return;

      const lowerKey = e.key.toLowerCase();
      if (lowerKey === 'm') {
        handleToggleMute();
      } else if (lowerKey === 'c' && campaign) {
        setIsCodexOpen((prev) => !prev);
      } else if (lowerKey === 'g' && gameState === GameState.PLAYING) {
        setIsMapDrawerOpen((prev) => !prev);
      } else if (lowerKey === 'p' && !campaign?.pendingRelicDraft) {
        if (gameState === GameState.PLAYING) setGameState(GameState.PAUSED);
        else if (gameState === GameState.PAUSED) setGameState(GameState.PLAYING);
      } else if (
        lowerKey === 's' &&
        gameState === GameState.PLAYING &&
        !isCodexOpen &&
        !isRolling &&
        campaign &&
        !campaign.pendingRelicDraft &&
        campaign.gambitTokens > 0
      ) {
        e.preventDefault();
        playSfx('click');
        setSurgeArmed((prev) => !prev);
      } else if (
        gameState === GameState.PLAYING &&
        !isCodexOpen &&
        !isTyping &&
        !isRolling &&
        campaign &&
        !campaign.pendingRelicDraft
      ) {
        const latest = campaign.turns[campaign.turns.length - 1];
        if (latest && ['1', '2', '3'].includes(e.key)) {
          const idx = Number(e.key) - 1;
          const choice = latest.choices[idx];
          if (choice) {
            e.preventDefault();
            handleSelectChoice(choice.text, choice.approach);
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    campaign,
    gameState,
    handleSelectChoice,
    handleToggleMute,
    isCodexOpen,
    isMapDrawerOpen,
    isRolling,
    isTyping,
  ]);

  const unlockedLoreSet = useMemo(
    () => new Set(campaign?.unlockedLore ?? []),
    [campaign?.unlockedLore]
  );

  // Render Title Screen
  if (gameState === GameState.TITLE) {
    return (
      <TitleScreen
        language={language}
        hasSavedCampaign={Boolean(savedCampaign && !savedCampaign.ending)}
        chronicles={chronicles}
        isMuted={isMuted}
        onStartNew={() => {
          playSfx('confirm');
          setGameState(GameState.FACTION_SELECT);
        }}
        onResumeSaved={handleResumeSaved}
        onToggleLanguage={handleChangeLanguage}
        onToggleMute={handleToggleMute}
      />
    );
  }

  // Render Faction Command Selection
  if (gameState === GameState.FACTION_SELECT) {
    return (
      <FactionSelectScreen
        language={language}
        defaultMode={geminiAvailable ? 'ai' : 'offline'}
        geminiAvailable={geminiAvailable}
        onSelectFaction={handleStartCampaign}
        onBack={() => setGameState(GameState.TITLE)}
      />
    );
  }

  // Active Command Deck View (PLAYING / LOADING / ERROR / PAUSED / GAME_OVER)
  if (!campaign) return null;

  const currentTurn = campaign.turns[campaign.turns.length - 1] ?? null;
  const pastTurns = campaign.turns.slice(0, -1);
  const factionConfig = FACTIONS[campaign.factionId];
  const alliesCount = countAlliedFactions(campaign.sectors, campaign.factionId);
  const actInfo = t.acts[campaign.act];
  const dangerLevel = getDangerLevel(campaign.resources, Boolean(campaign.crisisSectorId));
  const activeCrisisSectorName = campaign.crisisSectorId
    ? t.factions[campaign.crisisSectorId].name
    : null;

  const intensityLabel =
    currentTurn?.intensity === 'high'
      ? t.scene.intensityHigh
      : currentTurn?.intensity === 'medium'
        ? t.scene.intensityMedium
        : t.scene.intensityLow;

  const getOddsTierLabel = (odds: number): string => {
    if (odds >= 75) return t.tactics.oddsSafe;
    if (odds >= 55) return t.tactics.oddsTense;
    return t.tactics.oddsRisky;
  };

  return (
    <div
      className={`min-h-screen w-full bg-obsidian-950 text-slate-200 flex flex-col relative ${
        shakeActive ? 'animate-impact-shake' : ''
      }`}
    >
      {/* Peripheral Critical Danger Vignette */}
      {dangerLevel === 'critical' && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30 animate-danger-vignette"
          style={{
            boxShadow: 'inset 0 0 90px rgba(225, 29, 72, 0.42)',
          }}
        />
      )}

      {/* Golden Critical Triumph Screen Flash */}
      {triumphFlashActive && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40 bg-brass-400/20 animate-triumph-flash"
        />
      )}

      {/* Unified Tactical HUD Bar */}
      <HudBar
        factionId={campaign.factionId}
        act={campaign.act}
        turnNumber={campaign.turnNumber}
        resources={campaign.resources}
        lastDeltas={liveDeltas}
        alliesCount={alliesCount}
        momentum={campaign.momentum}
        gambitTokens={campaign.gambitTokens}
        unlockedLoreCount={campaign.unlockedLore.length}
        totalLoreCount={TOTAL_LORE_COUNT}
        isMuted={isMuted}
        onToggleMapDrawer={() => setIsMapDrawerOpen((prev) => !prev)}
        onOpenCodex={() => setIsCodexOpen(true)}
        onToggleMute={handleToggleMute}
        onOpenPause={() => setGameState(GameState.PAUSED)}
        language={language}
      />

      {/* Main Strategic Command Workspace */}
      <main className="w-full max-w-[1380px] mx-auto px-4 lg:px-6 py-5 lg:py-6 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Center Primary Narrative & Tactical Deck (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-5 min-w-0">
          {/* Critical Danger / Crisis Flashpoint Alert Strip */}
          {(dangerLevel === 'critical' || crisisAlertMessage || activeCrisisSectorName) && (
            <div className="bg-rose-950/35 border border-rose-500/55 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-rose-200 min-w-0">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" aria-hidden="true" />
                <span className="font-medium">
                  {crisisAlertMessage
                    ? crisisAlertMessage
                    : activeCrisisSectorName
                      ? `${activeCrisisSectorName} · ${t.tactics.crisisWarning}`
                      : t.tactics.dangerCritical}
                </span>
              </div>
              {activeCrisisSectorName && (
                <button
                  type="button"
                  onClick={() => {
                    if (campaign.crisisSectorId) {
                      setSelectedSectorId(campaign.crisisSectorId);
                    }
                    setIsMapDrawerOpen(true);
                  }}
                  className="lg:hidden font-mono text-rose-200 underline underline-offset-4 whitespace-nowrap shrink-0"
                >
                  {t.hud.map}
                </button>
              )}
            </div>
          )}

          {/* Sector Operation Confirmation Notice */}
          {sectorOpFeedback && (
            <div
              role="status"
              className="om-win bg-obsidian-900 border border-emerald-400/45 px-4 py-2.5 text-xs font-mono text-emerald-300 animate-panel-in"
            >
              {sectorOpFeedback}
            </div>
          )}

          {/* Cinematic Atmospheric Scene Stage */}
          <AtmosphericStage
            visualMood={currentTurn?.visualMood ?? factionConfig.visualMood}
            intensity={currentTurn?.intensity ?? 'medium'}
            silenceLevel={campaign.resources.silence}
            locationName={
              currentTurn?.locationName ?? t.factions[campaign.factionId].name
            }
            intensityLabel={intensityLabel}
            actBadge={`${t.actLabel} ${campaign.act} · ${actInfo.title}`}
          />

          {/* Live Astrolabe Resolution Roll Banner */}
          <TacticalRollBanner
            isRolling={isRolling}
            displayRollNumber={displayRollNumber}
            targetChance={rollingTargetChance}
            resolution={lastRollResolution}
            language={language}
          />

          {/* Collapsible Chronicle Archive for Past Turns */}
          {pastTurns.length > 0 && (
            <div className="border border-slate-800/90 bg-obsidian-900/70">
              <button
                type="button"
                onClick={() => setShowArchive((prev) => !prev)}
                aria-expanded={showArchive}
                className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-mono text-slate-400 hover:text-brass-200 transition-colors"
              >
                <span>
                  {showArchive ? t.scene.hideArchive : t.scene.pastTurns} ({pastTurns.length})
                </span>
                {showArchive ? (
                  <ChevronUp className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
              {showArchive && (
                <div className="border-t border-slate-800/80 max-h-64 overflow-y-auto divide-y divide-slate-800/70 px-4 py-2 space-y-3">
                  {pastTurns.map((turn) => (
                    <div key={turn.id} className="pt-2.5 first:pt-1">
                      <p className="text-[11px] font-mono text-brass-400">
                        {t.turnLabel} {turn.turnNumber} · {turn.locationName}
                      </p>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        {turn.scene}
                      </p>
                      {turn.chosenAction && (
                        <p className="text-xs font-mono text-slate-300 mt-1.5">
                          → {turn.chosenAction}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Active Narrative Turn */}
          {currentTurn && (
            <StoryBlock
              turnId={currentTurn.id}
              advisorName={currentTurn.advisorName}
              advisorTitle={currentTurn.advisorTitle}
              advisorQuote={currentTurn.advisorQuote}
              text={currentTurn.scene}
              skipLabel={t.scene.skipTyping}
              instant={!isTyping}
              onComplete={() => setIsTyping(false)}
            />
          )}

          {/* Newly Unlocked Lore Banner */}
          {currentTurn && currentTurn.newlyUnlockedLore.length > 0 && (
            <div className="om-win bg-obsidian-900 border border-brass-400/35 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs text-brass-200">
                <BookOpen className="w-4 h-4 text-brass-400 shrink-0" aria-hidden="true" />
                <span>
                  {t.scene.newLoreUnlocked}:{' '}
                  <strong className="font-semibold">
                    {currentTurn.newlyUnlockedLore
                      .map((id) =>
                        language === 'fr'
                          ? LORE_DATA[id]?.title_fr
                          : LORE_DATA[id]?.title
                      )
                      .filter(Boolean)
                      .join(', ')}
                  </strong>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsCodexOpen(true)}
                className="text-xs font-mono text-brass-300 hover:text-brass-200 underline underline-offset-4 whitespace-nowrap"
              >
                {t.hud.codex}
              </button>
            </div>
          )}

          {/* Loading State */}
          {gameState === GameState.LOADING && (
            <div
              role="status"
              className="om-win bg-obsidian-900 border border-brass-400/25 px-5 py-6 flex items-center justify-center gap-3"
            >
              <div className="w-4 h-4 border-2 border-brass-400 border-t-transparent rounded-full animate-spin" />
              <span className="text-sm font-mono text-brass-200">
                {t.scene.analyzing}
              </span>
            </div>
          )}

          {/* Error State with Honest API Error + Retry + Offline Switch */}
          {gameState === GameState.ERROR && (
            <div
              role="alert"
              className="om-win bg-obsidian-900 border border-rose-500/45 p-5 space-y-3 animate-panel-in"
            >
              <div className="flex items-center gap-2.5 text-rose-300">
                <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <h3 className="font-display text-base font-semibold">
                  {t.scene.errorTitle}
                </h3>
              </div>
              <p className="text-sm text-slate-300">{errorMessage}</p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    executeTurn(
                      campaign,
                      lastAttemptedChoice,
                      'ai',
                      lastAttemptedRoll,
                      lastAttemptedSurge
                    )
                  }
                  className="px-4 py-2.5 min-h-[40px] om-plate text-obsidian-950 font-semibold text-xs transition-colors whitespace-nowrap"
                >
                  {t.scene.retryAi}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const updated = { ...campaign, mode: 'offline' as CampaignMode };
                    setCampaign(updated);
                    executeTurn(
                      updated,
                      lastAttemptedChoice,
                      'offline',
                      lastAttemptedRoll,
                      lastAttemptedSurge
                    );
                  }}
                  className="px-4 py-2.5 min-h-[40px] om-plate-night border border-slate-700 text-slate-200 text-xs transition-colors whitespace-nowrap"
                >
                  {t.scene.switchOffline}
                </button>
              </div>
            </div>
          )}

          {/* Decision Console: Tactical Directive + Surge Controls + 3 Live-Odds Choices + Custom Decree */}
          {gameState === GameState.PLAYING && currentTurn && currentTurn.choices.length > 0 && (
            <section
              aria-label="Strategic Decisions"
              className="space-y-4 pb-6"
            >
              {/* Faction Tactical Directive & Command Surge Bar */}
              <div className="bg-obsidian-900 border border-slate-800/90 divide-y divide-slate-800/80">
                {/* Directive Row */}
                <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-mono text-brass-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{factionConfig.directive.name[language]}</span>
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {directiveFeedback || factionConfig.directive.description[language]}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {campaign.directiveCooldown > 0 && campaign.gambitTokens > 0 && (
                      <button
                        type="button"
                        disabled={isRolling}
                        onClick={handleSurgeResetDirective}
                        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] bg-obsidian-850 hover:bg-sky-500/20 border border-sky-400/45 text-sky-300 text-xs font-mono transition-colors whitespace-nowrap"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.tactics.surgeResetDirective}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleActivateDirective}
                      disabled={campaign.directiveCooldown > 0 || isRolling}
                      className="px-4 py-2 min-h-[40px] bg-obsidian-850 hover:bg-brass-400 hover:text-obsidian-950 disabled:opacity-45 disabled:hover:bg-obsidian-850 disabled:hover:text-slate-400 disabled:cursor-not-allowed border border-brass-400/45 text-brass-200 text-xs font-semibold transition-colors whitespace-nowrap tabular-nums"
                    >
                      {campaign.directiveCooldown > 0
                        ? `${t.scene.directiveCooldown}: ${campaign.directiveCooldown}`
                        : t.scene.directiveReady}
                    </button>
                  </div>
                </div>

                {/* Command Surge (+25% Odds) Row */}
                <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 bg-obsidian-950/45">
                  <p className="text-xs text-slate-400 min-w-0">
                    <span className="font-mono text-sky-300 tabular-nums mr-2">
                      {t.hud.surgeTokens}: {campaign.gambitTokens}/3
                    </span>
                    <span className="hidden sm:inline">{t.tactics.surgeHint}</span>
                  </p>

                  <button
                    type="button"
                    data-testid="surge-toggle-btn"
                    disabled={campaign.gambitTokens <= 0 || isRolling}
                    aria-pressed={surgeArmed}
                    onClick={() => {
                      playSfx('click');
                      setSurgeArmed((prev) => !prev);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-mono font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-40 disabled:cursor-not-allowed border ${
                      surgeArmed
                        ? 'bg-brass-400 text-obsidian-950 border-brass-300'
                        : 'bg-obsidian-850 hover:bg-obsidian-800 text-sky-300 border-sky-400/45'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{surgeArmed ? t.tactics.surgeActive : t.tactics.surgeLabel}</span>
                  </button>
                </div>
              </div>

              {/* 3 Strategic Choices with Live Calculated Odds */}
              <div className="space-y-2.5">
                {currentTurn.choices.map((choice, idx) => {
                  const odds = calculateChoiceOdds(
                    choice.approach,
                    campaign.resources,
                    campaign.momentum,
                    campaign.relics,
                    surgeArmed && campaign.gambitTokens > 0
                  );
                  return (
                    <ChoiceButton
                      key={choice.id}
                      index={idx}
                      text={choice.text}
                      approach={choice.approach}
                      approachLabel={t.approaches[choice.approach]}
                      riskHint={choice.riskHint}
                      odds={odds}
                      oddsLabel={t.tactics.oddsLabel}
                      oddsTierLabel={getOddsTierLabel(odds)}
                      surgeBoosted={surgeArmed && campaign.gambitTokens > 0}
                      disabled={isRolling || Boolean(campaign.pendingRelicDraft)}
                      onClick={() => handleSelectChoice(choice.text, choice.approach)}
                    />
                  );
                })}
              </div>

              {/* Custom Strategic Order Form */}
              <form
                onSubmit={handleCustomOrderSubmit}
                className="flex flex-col sm:flex-row gap-2.5 pt-1"
              >
                <label htmlFor="custom-order-input" className="sr-only">
                  {t.scene.customOrderPlaceholder}
                </label>
                <input
                  id="custom-order-input"
                  type="text"
                  value={customOrder}
                  onChange={(e) => setCustomOrder(e.target.value)}
                  placeholder={t.scene.customOrderPlaceholder}
                  maxLength={220}
                  disabled={isRolling}
                  className="flex-1 bg-obsidian-900 border border-slate-800 focus:border-brass-400/60 px-4 py-2.5 min-h-[44px] text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={!customOrder.trim() || isRolling}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] om-plate disabled:bg-obsidian-850 disabled:text-slate-500 disabled:cursor-not-allowed text-obsidian-950 font-semibold text-xs tracking-wide transition-colors whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.scene.sendOrder}</span>
                </button>
              </form>
            </section>
          )}
        </div>

        {/* Right Command Sidebar (Desktop 4 cols): Act Objective + Active Relics + Interactive Star-Map */}
        <aside className="hidden lg:flex lg:col-span-4 flex-col gap-5 sticky top-5">
          {/* Current Act Objective */}
          <div className="om-win bg-obsidian-900 border border-brass-400/20 p-4">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-xs font-mono text-brass-400">
                {t.actLabel} {campaign.act} / 4
              </p>
              <span className="text-xs font-mono text-slate-400">
                {campaign.mode === 'ai' ? 'Gemini IA' : t.modeOffline}
              </span>
            </div>
            <h3 className="font-display text-base font-semibold text-slate-100 mt-1">
              {actInfo.title}
            </h3>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
              {actInfo.objective}
            </p>

            {/* Equipped Strategic Relics */}
            {campaign.relics.length > 0 && (
              <div className="mt-3.5 pt-3 border-t border-slate-800/80">
                <p className="text-[11px] font-mono text-brass-300 mb-2">
                  {t.tactics.activeRelicsLabel} ({campaign.relics.length})
                </p>
                <div className="space-y-2">
                  {campaign.relics.map((rid) => {
                    const relic = RELIC_CATALOG[rid];
                    if (!relic) return null;
                    return (
                      <div key={rid} className="flex items-start gap-2 text-xs">
                        <span
                          className="w-2 h-2 mt-1.5 shrink-0"
                          style={{ backgroundColor: relic.accentHex }}
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="font-medium text-slate-200 leading-tight">
                            {relic.name[language]}
                          </p>
                          <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                            {relic.statHint[language]}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <StarMapCanvas
            sectors={campaign.sectors}
            playerFactionId={campaign.factionId}
            selectedSectorId={selectedSectorId}
            onSelectSector={(fid) => {
              playSfx('click');
              setSelectedSectorId(fid);
            }}
            onSectorOperation={handleSectorOperation}
            sectorOpUsedThisTurn={campaign.sectorOpUsedThisTurn}
            resources={campaign.resources}
            silenceLevel={campaign.resources.silence}
            language={language}
          />
        </aside>
      </main>

      {/* Mobile Star-Map Drawer */}
      {isMapDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.mapPanel.title}
          className="fixed inset-0 bg-obsidian-950/85 z-40 lg:hidden flex items-end sm:items-center justify-center p-4"
          onClick={() => setIsMapDrawerOpen(false)}
        >
          <div
            className="w-full max-w-md max-h-[85vh] overflow-y-auto om-win bg-obsidian-900 border border-brass-400/35"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <span className="font-display text-sm font-semibold text-brass-200">
                {t.mapPanel.title}
              </span>
              <button
                type="button"
                onClick={() => setIsMapDrawerOpen(false)}
                aria-label={t.codex.close}
                className="w-9 h-9 inline-flex items-center justify-center text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <StarMapCanvas
              sectors={campaign.sectors}
              playerFactionId={campaign.factionId}
              selectedSectorId={selectedSectorId}
              onSelectSector={(fid) => {
                playSfx('click');
                setSelectedSectorId(fid);
              }}
              onSectorOperation={handleSectorOperation}
              sectorOpUsedThisTurn={campaign.sectorOpUsedThisTurn}
              resources={campaign.resources}
              silenceLevel={campaign.resources.silence}
              language={language}
            />
          </div>
        </div>
      )}

      {/* Strategic Relic Draft Modal (Act II / Act III Milestone) */}
      {campaign.pendingRelicDraft && campaign.pendingRelicDraft.length > 0 && (
        <RelicDraftModal
          relicIds={campaign.pendingRelicDraft}
          act={campaign.act}
          language={language}
          onSelectRelic={handleClaimRelic}
        />
      )}

      {/* Multiverse Codex Modal */}
      {isCodexOpen && (
        <Encyclopedia
          unlockedIds={unlockedLoreSet}
          onClose={() => setIsCodexOpen(false)}
          language={language}
        />
      )}

      {/* Pause Modal */}
      {gameState === GameState.PAUSED && (
        <PauseModal
          language={language}
          mode={campaign.mode}
          volume={volume}
          onResume={() => setGameState(GameState.PLAYING)}
          onSaveAndTitle={() => {
            saveActiveCampaign(campaign);
            setSavedCampaign(campaign);
            handleReturnTitle();
          }}
          onRestart={handlePlayAgain}
          onChangeLanguage={handleChangeLanguage}
          onChangeMode={handleChangeMode}
          onChangeVolume={handleChangeVolume}
        />
      )}

      {/* Ending Modal */}
      {gameState === GameState.GAME_OVER && endSummary && (
        <GameEndScreen
          summary={endSummary}
          onPlayAgain={handlePlayAgain}
          onReturnTitle={handleReturnTitle}
          language={language}
        />
      )}

      <OfflineIndicator language={language} />
    </div>
  );
};

export default App;