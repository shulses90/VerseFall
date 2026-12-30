import React from 'react';
import { Flame, ShieldAlert, Sparkles, CheckCircle2 } from 'lucide-react';
import { Language, RollOutcome, RollResolution } from '../types';
import { translations } from '../translations';

interface TacticalRollBannerProps {
  isRolling: boolean;
  displayRollNumber: number;
  targetChance: number;
  resolution: RollResolution | null;
  language: Language;
}

const OUTCOME_STYLE: Record<
  RollOutcome,
  { border: string; title: string; bar: string; bg: string }
> = {
  triumph: {
    border: 'border-brass-400/75',
    title: 'text-brass-300',
    bar: '#E5A93C',
    bg: 'bg-brass-500/10',
  },
  success: {
    border: 'border-emerald-400/50',
    title: 'text-emerald-300',
    bar: '#34D399',
    bg: 'bg-emerald-500/10',
  },
  pyrrhic: {
    border: 'border-amber-400/55',
    title: 'text-amber-300',
    bar: '#F59E0B',
    bg: 'bg-amber-500/10',
  },
  failure: {
    border: 'border-rose-500/70',
    title: 'text-rose-300',
    bar: '#F43F5E',
    bg: 'bg-rose-500/10',
  },
};

const TacticalRollBanner: React.FC<TacticalRollBannerProps> = ({
  isRolling,
  displayRollNumber,
  targetChance,
  resolution,
  language,
}) => {
  const t = translations[language];
  if (!isRolling && !resolution) return null;

  const outcome = resolution?.outcome;
  const style = outcome ? OUTCOME_STYLE[outcome] : null;
  const shownRoll = isRolling ? displayRollNumber : resolution?.rolled ?? 50;
  const chance = isRolling ? targetChance : resolution?.chance ?? targetChance;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="tactical-roll-banner"
      className={`border px-4 py-3 animate-panel-in transition-colors ${
        isRolling
          ? 'border-brass-400/55 bg-obsidian-900'
          : `${style?.border ?? 'border-slate-700'} ${style?.bg ?? 'bg-obsidian-900'}`
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {isRolling ? (
            <Sparkles className="w-4 h-4 text-brass-400 shrink-0" aria-hidden="true" />
          ) : outcome === 'triumph' ? (
            <Flame className="w-4 h-4 text-brass-300 shrink-0" aria-hidden="true" />
          ) : outcome === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
          ) : (
            <ShieldAlert
              className={`w-4 h-4 shrink-0 ${
                outcome === 'failure' ? 'text-rose-400' : 'text-amber-300'
              }`}
              aria-hidden="true"
            />
          )}

          <div className="min-w-0">
            <p
              className={`font-display text-sm font-semibold tracking-wide ${
                isRolling ? 'text-brass-200' : style?.title ?? 'text-slate-100'
              }`}
            >
              {isRolling
                ? t.tactics.rollingLabel
                : outcome
                  ? t.tactics.outcomes[outcome].title
                  : ''}
            </p>
            {!isRolling && outcome && (
              <p className="text-xs text-slate-300 mt-0.5">
                {t.tactics.outcomes[outcome].note}
              </p>
            )}
          </div>
        </div>

        {/* Crisp Tabular Roll Readout */}
        <div className="flex items-baseline gap-3 font-mono text-xs tabular-nums shrink-0">
          <span className="text-slate-400">
            {t.tactics.oddsLabel}: <strong className="text-slate-100">{chance}%</strong>
          </span>
          <span className="text-slate-600" aria-hidden="true">/</span>
          <span
            className={`text-base font-bold ${
              isRolling ? 'text-brass-300' : style?.title ?? 'text-slate-100'
            }`}
          >
            {shownRoll}
          </span>
        </div>
      </div>

      {/* Live Astrolabe Resolution Gauge */}
      <div className="relative h-2 w-full bg-obsidian-950 border border-slate-800 mt-2.5 overflow-hidden">
        {/* Success target zone */}
        <div
          className="absolute inset-y-0 left-0 bg-brass-400/20 border-r border-brass-300/70"
          style={{ width: `${chance}%` }}
        />
        {/* Rolled indicator needle */}
        <div
          className="absolute inset-y-0 w-1.5 -ml-0.5 transition-transform duration-75"
          style={{
            left: `${Math.min(99, Math.max(1, shownRoll))}%`,
            backgroundColor: isRolling ? '#F5E4B8' : style?.bar ?? '#E5A93C',
          }}
        />
      </div>
    </div>
  );
};

export default TacticalRollBanner;
