import React from 'react';
import { ApproachType } from '../types';

interface ChoiceButtonProps {
  index: number;
  text: string;
  approach: ApproachType;
  approachLabel: string;
  riskHint: string;
  odds: number;
  oddsLabel: string;
  oddsTierLabel: string;
  surgeBoosted?: boolean;
  onClick: () => void;
  disabled?: boolean;
}

const APPROACH_ACCENT: Record<ApproachType, string> = {
  diplomacy: 'text-emerald-300',
  espionage: 'text-sky-300',
  assault: 'text-rose-300',
  arcane: 'text-violet-300',
};

const ChoiceButton: React.FC<ChoiceButtonProps> = ({
  index,
  text,
  approach,
  approachLabel,
  riskHint,
  odds,
  oddsLabel,
  oddsTierLabel,
  surgeBoosted = false,
  onClick,
  disabled = false,
}) => {
  const oddsColor =
    odds >= 75
      ? 'text-emerald-300'
      : odds >= 55
        ? 'text-brass-300'
        : 'text-rose-300';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`om-choice group w-full text-left bg-obsidian-900 hover:bg-obsidian-850 disabled:opacity-50 disabled:cursor-not-allowed border px-4 py-3.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass-300 ${
        surgeBoosted
          ? 'border-brass-400/65 hover:border-brass-300'
          : 'border-slate-800 hover:border-brass-400/60'
      }`}
    >
      <div className="flex items-start gap-3.5">
        <span className="font-mono text-xs font-semibold text-brass-400 border border-brass-400/35 w-6 h-6 shrink-0 flex items-center justify-center mt-0.5 group-hover:bg-brass-400 group-hover:text-obsidian-950 transition-colors tabular-nums">
          {index + 1}
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-sm sm:text-[15px] font-medium text-slate-100 group-hover:text-brass-200 leading-snug">
            {text}
          </p>
          <p className="text-xs font-mono text-slate-400 mt-1.5">
            <span className={APPROACH_ACCENT[approach]}>{approachLabel}</span>
            {riskHint && (
              <>
                <span className="mx-2 text-slate-600" aria-hidden="true">·</span>
                <span>{riskHint}</span>
              </>
            )}
          </p>
        </div>

        {/* Live Calculated Success Probability Readout */}
        <div className="text-right shrink-0 pl-2">
          <p className={`font-mono text-base font-bold tabular-nums leading-none ${oddsColor}`}>
            {odds}%
          </p>
          <p className="font-mono text-[10px] text-slate-400 mt-1 whitespace-nowrap">
            {oddsLabel} · {oddsTierLabel}
          </p>
        </div>
      </div>
    </button>
  );
};

export default ChoiceButton;