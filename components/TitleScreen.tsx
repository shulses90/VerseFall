import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { ChronicleRecord, Language } from '../types';
import { TITLE_KEY_ART_URL } from '../lib/factions';
import { translations } from '../translations';
import { VersefallEmblem } from './FactionCrest';
import PWAInstallButton from './PWAInstallButton';

interface TitleScreenProps {
  language: Language;
  hasSavedCampaign: boolean;
  chronicles: ChronicleRecord[];
  isMuted: boolean;
  onStartNew: () => void;
  onResumeSaved: () => void;
  onToggleLanguage: (lang: Language) => void;
  onToggleMute: () => void;
}

const TitleScreen: React.FC<TitleScreenProps> = ({
  language,
  hasSavedCampaign,
  chronicles,
  isMuted,
  onStartNew,
  onResumeSaved,
  onToggleLanguage,
  onToggleMute,
}) => {
  const t = translations[language];

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-obsidian-950 flex flex-col justify-between">
      {/* Full-bleed illustrated key-art backdrop with generous left negative space */}
      <img
        src={TITLE_KEY_ART_URL}
        alt="Versefall shattered solar eclipse rift"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center scale-[1.01]"
      />

      {/* Asymmetric contrast scrim keeping left negative space deeply legible while revealing right eclipse */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-obsidian-950 via-obsidian-950/85 to-obsidian-950/20 pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-obsidian-950 to-transparent pointer-events-none"
        aria-hidden="true"
      />

      {/* Minimal top-right utility strip (install PWA + language + audio) */}
      <div className="relative z-10 w-full max-w-[1380px] mx-auto px-6 md:px-12 pt-6 flex flex-wrap items-center justify-end gap-2.5 sm:gap-3">
        <PWAInstallButton language={language} variant="compact" />
        <div
          className="inline-flex items-center bg-obsidian-900/90 border border-slate-700/80 p-0.5"
          role="group"
          aria-label="Language"
        >
          <button
            type="button"
            onClick={() => onToggleLanguage('fr')}
            className={`px-3 py-1.5 text-xs font-mono transition-colors whitespace-nowrap ${
              language === 'fr'
                ? 'bg-brass-500 text-obsidian-950 font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            FR
          </button>
          <button
            type="button"
            onClick={() => onToggleLanguage('en')}
            className={`px-3 py-1.5 text-xs font-mono transition-colors whitespace-nowrap ${
              language === 'en'
                ? 'bg-brass-500 text-obsidian-950 font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            EN
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? t.hud.unmute : t.hud.mute}
          className="inline-flex items-center justify-center w-10 h-10 bg-obsidian-900/90 border border-slate-700/80 hover:border-brass-400/60 text-slate-200 transition-colors"
        >
          {isMuted ? (
            <VolumeX className="w-4 h-4 text-rose-400" aria-hidden="true" />
          ) : (
            <Volume2 className="w-4 h-4 text-brass-400" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Main Focal Lockup anchored in left negative-space third */}
      <main className="relative z-10 w-full max-w-[1380px] mx-auto px-6 md:px-12 py-12 my-auto">
        <div className="max-w-xl animate-panel-in">
          <div className="flex items-center gap-4 mb-5">
            <VersefallEmblem className="w-14 h-14 shrink-0" />
            <div>
              <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-bold tracking-wider text-slate-100 leading-none headline-balance">
                {t.title}
              </h1>
              <p className="font-display text-base sm:text-lg text-brass-300 tracking-[0.18em] mt-2">
                {t.subtitle}
              </p>
            </div>
          </div>

          <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-lg mt-6">
            {t.tagline}
          </p>

          {/* Primary Actions (<= 2 actions) */}
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <button
              type="button"
              data-start="true"
              onClick={onStartNew}
              className="px-7 py-3.5 min-h-[48px] bg-brass-400 hover:bg-brass-300 text-obsidian-950 font-semibold text-sm tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass-200 whitespace-nowrap"
            >
              {t.startCampaign}
            </button>

            {hasSavedCampaign && (
              <button
                type="button"
                onClick={onResumeSaved}
                className="px-6 py-3.5 min-h-[48px] bg-obsidian-900/90 hover:bg-obsidian-800 border border-brass-400/45 text-brass-200 font-medium text-sm tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass-200 whitespace-nowrap"
              >
                {t.resumeCampaign}
              </button>
            )}
          </div>

          {/* Quiet Chronicle Record Count (zero-pill metadata) */}
          {chronicles.length > 0 && (
            <p className="mt-6 text-xs font-mono text-slate-400 tabular-nums">
              {t.chroniclesCompleted}: {chronicles.length}
              <span className="mx-2 text-slate-600" aria-hidden="true">·</span>
              {t.endings[chronicles[0].ending].title}
            </p>
          )}
        </div>
      </main>

      {/* Flat borderless control hint in bottom safe margin */}
      <div className="relative z-10 w-full max-w-[1380px] mx-auto px-6 md:px-12 pb-6">
        <p className="text-xs font-mono text-slate-400/90 tracking-wide">
          {t.controlHint}
        </p>
      </div>
    </div>
  );
};

export default TitleScreen;
