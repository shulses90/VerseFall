import React, { useState } from 'react';
import { ArrowLeft, Shield, Sparkles } from 'lucide-react';
import { CampaignMode, FactionId, Language } from '../types';
import { FACTIONS, FACTION_LIST } from '../lib/factions';
import { translations } from '../translations';
import { FactionCrest } from './FactionCrest';

interface FactionSelectScreenProps {
  language: Language;
  defaultMode: CampaignMode;
  geminiAvailable: boolean;
  onSelectFaction: (factionId: FactionId, mode: CampaignMode) => void;
  onBack: () => void;
}

const FactionSelectScreen: React.FC<FactionSelectScreenProps> = ({
  language,
  defaultMode,
  geminiAvailable,
  onSelectFaction,
  onBack,
}) => {
  const [selectedId, setSelectedId] = useState<FactionId>('aethelgard');
  const [mode, setMode] = useState<CampaignMode>(
    geminiAvailable ? defaultMode : 'offline'
  );

  const t = translations[language];
  const activeConfig = FACTIONS[selectedId];
  const activeCopy = t.factions[selectedId];

  const stats: Array<{ label: string; value: number; color: string }> = [
    { label: t.metrics.forces, value: activeConfig.startingResources.forces, color: '#E5A93C' },
    { label: t.metrics.cohesion, value: activeConfig.startingResources.cohesion, color: '#34D399' },
    { label: t.metrics.insight, value: activeConfig.startingResources.insight, color: '#38BDF8' },
    { label: t.metrics.silence, value: activeConfig.startingResources.silence, color: '#F87171' },
  ];

  return (
    <div className="min-h-screen w-full bg-obsidian-950 text-slate-200 flex flex-col">
      <div className="w-full max-w-[1380px] mx-auto px-5 sm:px-8 py-6 lg:py-8 flex-1 flex flex-col">
        {/* Top Row: Back + Title */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-800/80">
          <div>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-brass-300 transition-colors mb-2 min-h-[32px]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{t.backToTitle}</span>
            </button>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-100 headline-balance">
              {t.selectFactionTitle}
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">
              {t.selectFactionSubtitle}
            </p>
          </div>

          {/* Narrative Engine Mode Segmented Control */}
          <div className="flex flex-col items-start sm:items-end gap-1.5">
            <span className="text-xs text-slate-400">{t.campaignModeLabel}</span>
            <div className="inline-flex bg-obsidian-900 border border-slate-800 p-1">
              <button
                type="button"
                onClick={() => setMode('ai')}
                className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap min-h-[36px] ${
                  mode === 'ai'
                    ? 'bg-brass-400 text-obsidian-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {t.modeAi}
              </button>
              <button
                type="button"
                onClick={() => setMode('offline')}
                className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap min-h-[36px] ${
                  mode === 'offline'
                    ? 'bg-brass-400 text-obsidian-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {t.modeOffline}
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              {mode === 'ai' ? t.modeAiHint : t.modeOfflineHint}
            </p>
          </div>
        </div>

        {/* 2-Column Split: Left 6 Faction Rail | Right Panoramic Spotlight */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 mt-6 flex-1 items-stretch">
          {/* Left Rail */}
          <div className="lg:col-span-5 flex flex-col gap-2.5">
            {FACTION_LIST.map((fid) => {
              const info = t.factions[fid];
              const cfg = FACTIONS[fid];
              const isSelected = fid === selectedId;

              return (
                <button
                  key={fid}
                  type="button"
                  onClick={() => setSelectedId(fid)}
                  aria-pressed={isSelected}
                  className={`w-full text-left p-4 border transition-colors flex items-start gap-3.5 ${
                    isSelected
                      ? 'bg-obsidian-850 border-brass-400/70'
                      : 'bg-obsidian-900 border-slate-800/90 hover:border-slate-700'
                  }`}
                >
                  <FactionCrest factionId={fid} className="w-9 h-9 shrink-0 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <h2 className="font-display text-base font-semibold text-slate-100 truncate">
                        {info.name}
                      </h2>
                      <span
                        className="text-[11px] font-mono shrink-0"
                        style={{ color: cfg.accentHex }}
                      >
                        {info.archetype}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      {info.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Spotlight */}
          <div className="lg:col-span-7 bg-obsidian-900 border border-brass-400/25 flex flex-col overflow-hidden">
            {/* Faction Key Art Banner */}
            <div className="relative h-56 sm:h-72 w-full bg-obsidian-950 overflow-hidden">
              <img
                key={selectedId}
                src={activeConfig.imageUrl}
                alt={activeCopy.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center contrast-[1.04] saturate-[1.06] animate-panel-in"
              />
              <div className="pointer-events-none absolute top-2.5 left-2.5 w-4 h-4 border-t border-l border-brass-300/65" aria-hidden="true" />
              <div className="pointer-events-none absolute top-2.5 right-2.5 w-4 h-4 border-t border-r border-brass-300/65" aria-hidden="true" />
              <div
                className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-obsidian-900 via-obsidian-900/85 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between gap-4">
                <div>
                  <p
                    className="text-xs font-mono tracking-wide"
                    style={{ color: activeConfig.accentHex }}
                  >
                    {activeCopy.archetype}
                    <span className="mx-2 text-slate-500" aria-hidden="true">·</span>
                    {t.advisorLabel}: {activeConfig.advisor.name}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-100 mt-1">
                    {activeCopy.name}
                  </h2>
                </div>
                <FactionCrest factionId={selectedId} className="w-12 h-12 shrink-0" />
              </div>
            </div>

            {/* Details & Stats */}
            <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  {activeCopy.description}
                </p>

                {/* Starting Resource Bars */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-slate-800/80">
                  {stats.map((stat) => (
                    <div key={stat.label}>
                      <div className="flex items-baseline justify-between text-xs mb-1.5">
                        <span className="text-slate-400">{stat.label}</span>
                        <span className="font-mono font-semibold text-slate-100 tabular-nums">
                          {stat.value}
                        </span>
                      </div>
                      <div className="h-1.5 bg-obsidian-950 border border-slate-800">
                        <div
                          className="h-full"
                          style={{
                            width: `${stat.value}%`,
                            backgroundColor: stat.color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Passive Doctrine & Active Directive */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <p className="text-xs font-mono text-brass-300 flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.doctrineLabel}</span>
                    </p>
                    <p className="font-display text-sm font-semibold text-slate-100 mt-1">
                      {activeConfig.doctrine.name[language]}
                    </p>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      {activeConfig.doctrine.summary[language]}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-mono text-brass-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.directiveLabel}</span>
                    </p>
                    <p className="font-display text-sm font-semibold text-slate-100 mt-1">
                      {activeConfig.directive.name[language]}
                    </p>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      {activeConfig.directive.description[language]}
                    </p>
                  </div>
                </div>
              </div>

              {/* Launch Campaign CTA */}
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => onSelectFaction(selectedId, mode)}
                  className="px-7 py-3.5 min-h-[48px] bg-brass-400 hover:bg-brass-300 text-obsidian-950 font-semibold text-sm tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass-200 whitespace-nowrap"
                >
                  {t.takeCommand} — {activeCopy.name}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FactionSelectScreen;
