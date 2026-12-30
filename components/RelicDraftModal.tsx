import React, { useId } from 'react';
import { Language, RelicId } from '../types';
import { RELIC_CATALOG } from '../lib/gameEngine';
import { translations } from '../translations';

interface RelicDraftModalProps {
  relicIds: RelicId[];
  act: 1 | 2 | 3 | 4;
  language: Language;
  onSelectRelic: (id: RelicId) => void;
}

const RelicIcon: React.FC<{ relicId: RelicId; color: string }> = ({ relicId, color }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 40 40" className="w-10 h-10 shrink-0" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id={`rl-bg-${uid}`} cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor="#090B10" stopOpacity="1" />
        </radialGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        fill={`url(#rl-bg-${uid})`}
        stroke={color}
        strokeWidth="1.6"
      />
      <path d="M2 8V2H8M32 2H38V8M38 32V38H32M8 38H2V32" stroke="#F5E4B8" strokeWidth="1.2" strokeOpacity="0.6" />

      {relicId === 'eclipse_capacitor' && (
        <>
          <circle cx="20" cy="20" r="9.5" stroke={color} strokeWidth="1.8" />
          <circle cx="20" cy="20" r="5" fill="#090B10" stroke="#F5E4B8" strokeWidth="1.4" />
          <path d="M20 6V10M20 30V34M6 20H10M30 20H34" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
      {relicId === 'celestial_decoder' && (
        <>
          <polygon points="20,7 32,20 20,33 8,20" stroke={color} strokeWidth="1.6" />
          <circle cx="20" cy="20" r="4.5" stroke="#E0F2FE" strokeWidth="1.5" />
          <circle cx="20" cy="20" r="1.8" fill={color} />
          <path d="M20 11V15.5M20 24.5V29" stroke={color} strokeWidth="1.3" />
        </>
      )}
      {relicId === 'blood_covenant' && (
        <>
          <polygon points="20,7 31,13.5 31,26.5 20,33 9,26.5 9,13.5" stroke={color} strokeWidth="1.6" />
          <path d="M20 12L26 20L20 28L14 20L20 12Z" fill={color} fillOpacity="0.25" stroke="#D1FAE5" strokeWidth="1.4" />
          <circle cx="20" cy="20" r="2" fill="#F5E4B8" />
        </>
      )}
      {relicId === 'astral_aegis' && (
        <>
          <path d="M20 7L31 12V22C31 28 26 31.5 20 34C14 31.5 9 28 9 22V12L20 7Z" stroke={color} strokeWidth="1.8" />
          <path d="M20 12V29M14 18.5H26" stroke="#EDE9FE" strokeWidth="1.5" strokeLinecap="round" />
        </>
      )}
      {relicId === 'zero_latency_grid' && (
        <>
          <path d="M22 7L12 21H20L18 33L28 19H20L22 7Z" fill={color} fillOpacity="0.24" stroke={color} strokeWidth="1.7" strokeLinejoin="round" />
        </>
      )}
      {relicId === 'shattered_seal' && (
        <>
          <path d="M20 7L24 16L33 20L24 24L20 33L16 24L7 20L16 16L20 7Z" stroke={color} strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M13 13L27 27" stroke="#FFE4E6" strokeWidth="1.5" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
};

const RelicDraftModal: React.FC<RelicDraftModalProps> = ({
  relicIds,
  act,
  language,
  onSelectRelic,
}) => {
  const t = translations[language];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.tactics.relicDraftTitle}
      className="fixed inset-0 bg-obsidian-950/90 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      <div className="w-full max-w-4xl bg-obsidian-900 border border-brass-400/50 p-6 sm:p-8 animate-panel-in my-auto relative">
        <p className="text-xs font-mono text-brass-400">
          {t.actLabel} {act} · {t.acts[act].title}
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-100 mt-1 headline-balance">
          {t.tactics.relicDraftTitle}
        </h2>
        <p className="text-sm text-slate-300 mt-2 max-w-2xl">
          {t.tactics.relicDraftSubtitle}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          {relicIds.map((id) => {
            const relic = RELIC_CATALOG[id];
            if (!relic) return null;
            return (
              <div
                key={id}
                className="bg-obsidian-950 border border-slate-800 hover:border-brass-400/65 p-5 flex flex-col justify-between gap-5 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <RelicIcon relicId={id} color={relic.accentHex} />
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-semibold text-slate-100 leading-snug">
                        {relic.name[language]}
                      </h3>
                      <p
                        className="text-[11px] font-mono mt-0.5"
                        style={{ color: relic.accentHex }}
                      >
                        {relic.statHint[language]}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 mt-4 leading-relaxed">
                    {relic.description[language]}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectRelic(id)}
                  className="w-full py-2.5 min-h-[42px] bg-brass-400 hover:bg-brass-300 text-obsidian-950 font-semibold text-xs tracking-wide transition-colors"
                >
                  {t.tactics.relicChoose}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default RelicDraftModal;
