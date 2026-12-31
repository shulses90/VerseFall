import React from 'react';
import { CampaignMode, Language } from '../types';
import { translations } from '../translations';
import PWAInstallButton from './PWAInstallButton';
import { PUBLIC_BUILD } from '../lib/build';

interface PauseModalProps {
  language: Language;
  mode: CampaignMode;
  volume: number;
  onResume: () => void;
  onSaveAndTitle: () => void;
  onRestart: () => void;
  onChangeLanguage: (lang: Language) => void;
  onChangeMode: (mode: CampaignMode) => void;
  onChangeVolume: (vol: number) => void;
}

const PauseModal: React.FC<PauseModalProps> = ({
  language,
  mode,
  volume,
  onResume,
  onSaveAndTitle,
  onRestart,
  onChangeLanguage,
  onChangeMode,
  onChangeVolume,
}) => {
  const t = translations[language];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.pauseModal.title}
      className="fixed inset-0 bg-obsidian-950/85 z-50 flex items-center justify-center p-4"
      onClick={onResume}
    >
      <div
        className="w-full max-w-md om-win bg-obsidian-900 border border-brass-400/35 p-6 sm:p-7 animate-panel-in"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-display text-2xl font-semibold text-brass-200 text-center">
          {t.pauseModal.title}
        </h2>

        {/* Settings */}
        <div className="mt-6 space-y-5 border-y border-slate-800 py-5">
          {/* Volume */}
          <div>
            <div className="flex items-center justify-between text-xs text-slate-300 mb-2">
              <label htmlFor="versefall-volume">{t.pauseModal.volume}</label>
              <span className="font-mono tabular-nums text-brass-300">
                {Math.round(volume * 100)}%
              </span>
            </div>
            <input
              id="versefall-volume"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>

          {/* Language */}
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-slate-300">{t.pauseModal.language}</span>
            <div className="inline-flex bg-obsidian-950 border border-slate-800 p-0.5">
              <button
                type="button"
                onClick={() => onChangeLanguage('fr')}
                className={`px-3 py-1.5 text-xs font-mono transition-colors ${
                  language === 'fr'
                    ? 'bg-brass-400 text-obsidian-950 font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Français
              </button>
              <button
                type="button"
                onClick={() => onChangeLanguage('en')}
                className={`px-3 py-1.5 text-xs font-mono transition-colors ${
                  language === 'en'
                    ? 'bg-brass-400 text-obsidian-950 font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                English
              </button>
            </div>
          </div>

          {/* Moteur de l'histoire : absent de la version publique, qui n'a pas d'IA */}
          {!PUBLIC_BUILD && (
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-slate-300">{t.pauseModal.mode}</span>
            <div className="inline-flex bg-obsidian-950 border border-slate-800 p-0.5">
              <button
                type="button"
                onClick={() => onChangeMode('ai')}
                className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  mode === 'ai'
                    ? 'bg-brass-400 text-obsidian-950 font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Gemini IA
              </button>
              <button
                type="button"
                onClick={() => onChangeMode('offline')}
                className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  mode === 'offline'
                    ? 'bg-brass-400 text-obsidian-950 font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {language === 'fr' ? 'Hors-Ligne' : 'Offline'}
              </button>
            </div>
          </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full py-3 min-h-[44px] om-plate text-obsidian-950 font-semibold text-sm transition-colors"
          >
            {t.pauseModal.resume}
          </button>
          <PWAInstallButton language={language} variant="full" />
          <button
            type="button"
            onClick={onSaveAndTitle}
            className="w-full py-2.5 min-h-[44px] om-plate-night border border-slate-700 text-slate-200 text-sm transition-colors"
          >
            {t.pauseModal.saveAndTitle}
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full py-2.5 min-h-[44px] text-rose-300 hover:text-rose-200 hover:bg-rose-950/30 border border-rose-500/25 text-sm transition-colors"
          >
            {t.pauseModal.restart}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PauseModal;
