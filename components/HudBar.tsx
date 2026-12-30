import React from 'react';
import {
  BookOpen,
  Compass,
  Eye,
  Flame,
  Pause,
  ShieldCheck,
  Snowflake,
  Swords,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { FactionId, Language, ResourceDelta, ResourceKey, ResourceState } from '../types';
import { getResourceStatus } from '../lib/gameEngine';
import { translations } from '../translations';
import { FactionCrest } from './FactionCrest';

interface HudBarProps {
  factionId: FactionId;
  act: 1 | 2 | 3 | 4;
  turnNumber: number;
  resources: ResourceState;
  lastDeltas?: ResourceDelta;
  alliesCount: number;
  momentum: number;
  gambitTokens: number;
  unlockedLoreCount: number;
  totalLoreCount: number;
  isMuted: boolean;
  onToggleMapDrawer: () => void;
  onOpenCodex: () => void;
  onToggleMute: () => void;
  onOpenPause: () => void;
  language: Language;
}

const METRIC_KEYS: ResourceKey[] = ['forces', 'cohesion', 'insight', 'silence'];

const METRIC_BAR_COLOR: Record<ResourceKey, string> = {
  forces: '#E5A93C',
  cohesion: '#34D399',
  insight: '#38BDF8',
  silence: '#F87171',
};

const METRIC_ICON: Record<ResourceKey, React.FC<{ className?: string }>> = {
  forces: Swords,
  cohesion: ShieldCheck,
  insight: Eye,
  silence: Snowflake,
};

const HudBar: React.FC<HudBarProps> = ({
  factionId,
  act,
  turnNumber,
  resources,
  lastDeltas,
  alliesCount,
  momentum,
  gambitTokens,
  unlockedLoreCount,
  totalLoreCount,
  isMuted,
  onToggleMapDrawer,
  onOpenCodex,
  onToggleMute,
  onOpenPause,
  language,
}) => {
  const t = translations[language];
  const factionName = t.factions[factionId].name;

  return (
    <div
      role="region"
      aria-label="Strategic Command HUD"
      className="w-full bg-obsidian-900 border-b border-brass-400/20 px-4 lg:px-6 py-2.5"
    >
      <div className="max-w-[1380px] mx-auto flex flex-wrap lg:flex-nowrap items-center justify-between gap-3 lg:gap-5">
        {/* Left: Faction Identity + Act/Turn + Live Momentum & Surge Readout */}
        <div className="flex items-center gap-3 min-w-0 shrink-0">
          <FactionCrest factionId={factionId} className="w-8 h-8 shrink-0" />
          <div className="min-w-0">
            <p className="font-display text-sm font-semibold text-brass-200 truncate">
              {factionName}
            </p>
            <p className="text-xs font-mono text-slate-400 tabular-nums whitespace-nowrap flex items-center gap-1.5">
              <span>
                {t.actLabel} {act} · {t.turnLabel} {Math.max(1, turnNumber)} · {t.hud.alliesCount} {alliesCount}/5
              </span>
              {momentum > 0 && (
                <span className="inline-flex items-center gap-0.5 text-brass-300 font-semibold">
                  <span className="text-slate-600" aria-hidden="true">·</span>
                  <Flame className="w-3 h-3" aria-hidden="true" />
                  ×{momentum}
                </span>
              )}
              <span className="inline-flex items-center gap-0.5 text-sky-300">
                <span className="text-slate-600" aria-hidden="true">·</span>
                <Zap className="w-3 h-3" aria-hidden="true" />
                {gambitTokens}/3
              </span>
            </p>
          </div>
        </div>

        {/* Center: 4 Live Resource Meters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 lg:gap-4 flex-1 min-w-[260px] max-w-xl">
          {METRIC_KEYS.map((key) => {
            const val = Math.round(resources[key]);
            const status = getResourceStatus(key, val);
            const delta = lastDeltas?.[key];
            const isCritical = status === 'critical';
            const MetricIcon = METRIC_ICON[key];

            return (
              <div key={key} className="min-w-0">
                <div className="flex items-baseline justify-between gap-1.5">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-300 truncate">
                    <span
                      style={{ color: isCritical ? '#F87171' : METRIC_BAR_COLOR[key] }}
                      aria-hidden="true"
                    >
                      <MetricIcon className="w-3 h-3 shrink-0" />
                    </span>
                    <span className="truncate">{t.metrics[key]}</span>
                  </span>
                  <div className="flex items-baseline gap-1.5 shrink-0">
                    {typeof delta === 'number' && delta !== 0 && (
                      <span
                        className={`text-[11px] font-mono font-semibold tabular-nums ${
                          (key === 'silence' ? delta < 0 : delta > 0)
                            ? 'text-emerald-400'
                            : 'text-rose-400'
                        }`}
                      >
                        {delta > 0 ? `+${delta}` : delta}
                      </span>
                    )}
                    <span
                      className={`text-sm font-mono font-semibold tabular-nums ${
                        isCritical ? 'text-rose-300' : 'text-slate-100'
                      }`}
                    >
                      {val}
                    </span>
                  </div>
                </div>
                <div className="h-1.5 w-full bg-obsidian-950 border border-slate-800/90 mt-1 overflow-hidden">
                  <div
                    className="h-full transition-transform duration-300 origin-left"
                    style={{
                      transform: `scaleX(${Math.max(0.02, val / 100)})`,
                      backgroundColor: isCritical ? '#EF4444' : METRIC_BAR_COLOR[key],
                    }}
                  />
                </div>
                <p
                  className={`text-[10px] font-mono mt-0.5 truncate ${
                    isCritical ? 'text-rose-400' : 'text-slate-500'
                  }`}
                >
                  {t.metricStatus[status]}
                </p>
              </div>
            );
          })}
        </div>

        {/* Right: Utility Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMapDrawer();
            }}
            aria-label={t.hud.map}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 min-h-[40px] bg-obsidian-850 hover:bg-obsidian-800 border border-slate-700/80 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap"
          >
            <Compass className="w-4 h-4 text-brass-400" aria-hidden="true" />
            <span>{t.hud.map}</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenCodex();
            }}
            aria-label={`${t.hud.codex} (${unlockedLoreCount}/${totalLoreCount})`}
            className="inline-flex items-center gap-1.5 px-3 min-h-[40px] bg-obsidian-850 hover:bg-obsidian-800 border border-slate-700/80 hover:border-brass-400/50 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4 text-brass-400" aria-hidden="true" />
            <span className="hidden sm:inline">{t.hud.codex}</span>
            <span className="font-mono text-brass-300 tabular-nums">
              {unlockedLoreCount}/{totalLoreCount}
            </span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={isMuted ? t.hud.unmute : t.hud.mute}
            className="inline-flex items-center justify-center w-10 h-10 bg-obsidian-850 hover:bg-obsidian-800 border border-slate-700/80 hover:border-brass-400/50 text-slate-200 transition-colors"
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-rose-400" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4 text-brass-400" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenPause();
            }}
            aria-label={t.hud.pause}
            className="inline-flex items-center justify-center w-10 h-10 bg-obsidian-850 hover:bg-obsidian-800 border border-slate-700/80 hover:border-brass-400/50 text-slate-200 transition-colors"
          >
            <Pause className="w-4 h-4 text-slate-200" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default HudBar;
