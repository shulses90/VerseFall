import React from 'react';
import { EndRunSummary, Language } from '../types';
import { translations } from '../translations';
import { FactionCrest } from './FactionCrest';

interface GameEndScreenProps {
  summary: EndRunSummary;
  onPlayAgain: () => void;
  onReturnTitle: () => void;
  language: Language;
}

const GameEndScreen: React.FC<GameEndScreenProps> = ({
  summary,
  onPlayAgain,
  onReturnTitle,
  language,
}) => {
  const t = translations[language];
  const endingCopy = t.endings[summary.ending];
  const factionName = t.factions[summary.factionId].name;

  const borderTone =
    endingCopy.tone === 'victory'
      ? 'border-brass-400/60'
      : endingCopy.tone === 'defeat'
        ? 'border-rose-500/50'
        : 'border-slate-500/50';

  const headingTone =
    endingCopy.tone === 'victory'
      ? 'text-brass-300'
      : endingCopy.tone === 'defeat'
        ? 'text-rose-300'
        : 'text-slate-100';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={endingCopy.title}
      className="fixed inset-0 bg-obsidian-950/90 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      <div
        className={`w-full max-w-2xl bg-obsidian-900 border ${borderTone} p-6 sm:p-8 animate-panel-in my-auto`}
      >
        <div className="flex items-center gap-3.5">
          <FactionCrest factionId={summary.factionId} className="w-10 h-10 shrink-0" />
          <div>
            <p className="text-xs font-mono text-slate-400">
              {factionName}
              <span className="mx-2 text-slate-600" aria-hidden="true">·</span>
              {t.actLabel} {summary.actReached}
            </p>
            <h2 className={`font-display text-2xl sm:text-3xl font-bold mt-0.5 ${headingTone}`}>
              {endingCopy.title}
            </h2>
          </div>
        </div>

        <p className="text-sm font-medium text-slate-300 mt-4">
          {endingCopy.verdict}
        </p>

        {/* Frozen Run Metrics (tabular numerals) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 my-6 py-4 border-y border-slate-800">
          <div>
            <p className="text-xs text-slate-400">{t.endScreen.turnsSurvived}</p>
            <p className="font-mono text-2xl font-semibold text-slate-100 tabular-nums mt-1">
              {summary.turnsSurvived}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">{t.endScreen.alliesUnited}</p>
            <p className="font-mono text-2xl font-semibold text-emerald-300 tabular-nums mt-1">
              {summary.alliesUnited}/5
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">{t.endScreen.bestStreak}</p>
            <p className="font-mono text-2xl font-semibold text-brass-300 tabular-nums mt-1">
              ×{summary.bestStreak}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">{t.endScreen.finalSilence}</p>
            <p className="font-mono text-2xl font-semibold text-slate-100 tabular-nums mt-1">
              {Math.round(summary.finalResources.silence)}%
            </p>
          </div>
        </div>

        {/* Epilogue */}
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-h-48 overflow-y-auto pr-1">
          {summary.epilogue}
        </p>

        {/* Primary Actions */}
        <div className="mt-7 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onReturnTitle}
            className="px-5 py-3 min-h-[44px] bg-obsidian-850 hover:bg-obsidian-800 border border-slate-700 text-slate-200 text-sm transition-colors whitespace-nowrap"
          >
            {t.endScreen.returnTitle}
          </button>
          <button
            type="button"
            data-start="true"
            onClick={onPlayAgain}
            className="px-6 py-3 min-h-[44px] bg-brass-400 hover:bg-brass-300 text-obsidian-950 font-semibold text-sm transition-colors whitespace-nowrap"
          >
            {t.endScreen.playAgain}
          </button>
        </div>
      </div>
    </div>
  );
};

export default GameEndScreen;