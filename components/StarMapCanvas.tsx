import React, { useEffect, useRef } from 'react';
import { AlertTriangle, Radio, ShieldPlus, Users } from 'lucide-react';
import {
  FactionId,
  Language,
  ResourceState,
  SectorOperationType,
  SectorState,
} from '../types';
import { FACTIONS, FACTION_LIST } from '../lib/factions';
import { translations } from '../translations';
import { FactionCrest } from './FactionCrest';

interface StarMapCanvasProps {
  sectors: Record<FactionId, SectorState>;
  playerFactionId: FactionId;
  selectedSectorId: FactionId;
  onSelectSector: (id: FactionId) => void;
  onSectorOperation: (targetId: FactionId, op: SectorOperationType) => void;
  sectorOpUsedThisTurn: boolean;
  resources: ResourceState;
  silenceLevel: number;
  language: Language;
}

const STANDING_COLOR: Record<string, string> = {
  hostile: '#F87171',
  suspicious: '#FBBF24',
  neutral: '#94A3B8',
  allied: '#34D399',
  united: '#E5A93C',
};

const StarMapCanvas: React.FC<StarMapCanvasProps> = ({
  sectors,
  playerFactionId,
  selectedSectorId,
  onSelectSector,
  onSectorOperation,
  sectorOpUsedThisTurn,
  resources,
  silenceLevel,
  language,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    sectors,
    playerFactionId,
    selectedSectorId,
    silenceLevel,
  });
  stateRef.current = { sectors, playerFactionId, selectedSectorId, silenceLevel };

  const t = translations[language];
  const selectedSector = sectors[selectedSectorId];
  const selectedInfo = t.factions[selectedSectorId];
  const selectedConfig = FACTIONS[selectedSectorId];
  const isSelectedPlayer = selectedSectorId === playerFactionId;
  const isSelectedCrisis = Boolean(selectedSector?.inCrisis);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const render = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (w > 0 && h > 0) {
        ctx.clearRect(0, 0, w, h);

        const {
          sectors: currSectors,
          playerFactionId: currPlayer,
          selectedSectorId: currSelected,
          silenceLevel: currSilence,
        } = stateRef.current;

        const cx = w * 0.5;
        const cy = h * 0.52;
        const maxR = Math.min(w, h) * 0.42;

        // Deep obsidian radial field
        const bgGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, maxR * 1.35);
        bgGrad.addColorStop(0, 'rgba(229, 169, 60, 0.12)');
        bgGrad.addColorStop(0.55, 'rgba(16, 20, 29, 0.92)');
        bgGrad.addColorStop(1, 'rgba(9, 11, 16, 1)');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);

        // Concentric astrolabe rings
        ctx.strokeStyle = 'rgba(229, 169, 60, 0.14)';
        ctx.lineWidth = 1;
        [0.45, 0.78, 1.0].forEach((mult) => {
          ctx.beginPath();
          ctx.arc(cx, cy, maxR * mult, 0, Math.PI * 2);
          ctx.stroke();
        });

        // Subtle rotating meridian arc
        const rot = prefersReducedMotion ? 0.5 : (now * 0.00024) % (Math.PI * 2);
        ctx.strokeStyle = 'rgba(229, 169, 60, 0.25)';
        ctx.beginPath();
        ctx.arc(cx, cy, maxR * 0.78, rot, rot + 1.1);
        ctx.stroke();

        // Warp lanes connecting realms & L'Absolu core
        FACTION_LIST.forEach((fid) => {
          const pos = FACTIONS[fid].mapPos;
          const x = pos.x * w;
          const y = pos.y * h;
          const sec = currSectors[fid];
          const isAllied = sec.standing === 'allied' || sec.standing === 'united';

          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(x, y);
          ctx.strokeStyle = sec.inCrisis
            ? 'rgba(244, 63, 94, 0.6)'
            : isAllied
              ? 'rgba(229, 169, 60, 0.34)'
              : sec.standing === 'hostile'
                ? 'rgba(248, 113, 113, 0.26)'
                : 'rgba(148, 163, 184, 0.15)';
          ctx.lineWidth = sec.inCrisis || fid === currSelected ? 1.8 : 1;
          ctx.stroke();
        });

        // Silence crystalline pulse expanding from center
        const silenceRadius = (currSilence / 100) * maxR * 0.88;
        if (silenceRadius > 4) {
          ctx.beginPath();
          ctx.arc(cx, cy, silenceRadius, 0, Math.PI * 2);
          ctx.strokeStyle =
            currSilence >= 70
              ? 'rgba(248, 113, 113, 0.5)'
              : 'rgba(219, 234, 254, 0.34)';
          ctx.setLineDash([4, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Core: Imprisoned L'Absolu black sun
        const pulse = prefersReducedMotion ? 0 : Math.sin(now * 0.003) * 1.8;
        ctx.beginPath();
        ctx.arc(cx, cy, 11 + pulse * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = '#090B10';
        ctx.fill();
        ctx.strokeStyle = currSilence >= 75 ? '#F43F5E' : '#E5A93C';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = currSilence > 70 ? '#DBEAFE' : '#E5A93C';
        ctx.fill();

        // Sector Nodes
        FACTION_LIST.forEach((fid) => {
          const cfg = FACTIONS[fid];
          const sec = currSectors[fid];
          const x = cfg.mapPos.x * w;
          const y = cfg.mapPos.y * h;
          const isSelected = fid === currSelected;
          const isPlayer = fid === currPlayer;
          const color = STANDING_COLOR[sec.standing] || '#94A3B8';

          // Urgent Crisis Flashpoint Expanding Radar Ring!
          if (sec.inCrisis) {
            const wave = prefersReducedMotion ? 0.5 : (now * 0.0014) % 1;
            const ringR = 12 + wave * 15;
            ctx.beginPath();
            ctx.arc(x, y, ringR, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(244, 63, 94, ${(1 - wave) * 0.85})`;
            ctx.lineWidth = 2;
            ctx.stroke();
          }

          if (isSelected) {
            ctx.beginPath();
            ctx.arc(x, y, 16, 0, Math.PI * 2);
            ctx.strokeStyle = '#F5E4B8';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }

          ctx.beginPath();
          ctx.arc(x, y, isPlayer ? 10 : 8, 0, Math.PI * 2);
          ctx.fillStyle = '#111622';
          ctx.fill();
          ctx.strokeStyle = sec.inCrisis ? '#F43F5E' : isPlayer ? '#E5A93C' : color;
          ctx.lineWidth = isPlayer || sec.inCrisis ? 2.2 : 1.8;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(x, y, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = sec.inCrisis ? '#F43F5E' : cfg.accentHex;
          ctx.fill();

          ctx.font = '600 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = sec.inCrisis ? '#FDA4AF' : isSelected ? '#F8FAFC' : '#94A3B8';
          const shortCode = fid.slice(0, 4).toUpperCase();
          ctx.fillText(shortCode, x, y + 22);
        });
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    let closest: FactionId | null = null;
    let bestDist = 28;

    for (const fid of FACTION_LIST) {
      const nx = FACTIONS[fid].mapPos.x * rect.width;
      const ny = FACTIONS[fid].mapPos.y * rect.height;
      const dist = Math.hypot(clickX - nx, clickY - ny);
      if (dist < bestDist) {
        bestDist = dist;
        closest = fid;
      }
    }

    if (closest) {
      onSelectSector(closest);
    }
  };

  const canEnvoy = !sectorOpUsedThisTurn && !isSelectedPlayer && resources.forces >= 6;
  const canProbe = !sectorOpUsedThisTurn && resources.cohesion >= 5;
  const canFortify = !sectorOpUsedThisTurn && resources.cohesion >= 6;

  return (
    <section
      aria-label={t.mapPanel.title}
      className="bg-obsidian-900 border border-brass-400/20 flex flex-col"
    >
      <div className="px-4 py-3 border-b border-slate-800/80 flex items-center justify-between gap-2">
        <h3 className="font-display text-sm font-semibold text-brass-200 tracking-wide">
          {t.mapPanel.title}
        </h3>
        <span className="text-xs font-mono text-slate-400 tabular-nums">
          {t.mapPanel.coreLabel}
        </span>
      </div>

      {/* Interactive Astrolabe Canvas */}
      <div className="relative w-full h-52 bg-obsidian-950">
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          data-testid="starmap-canvas"
          className="w-full h-full cursor-pointer block"
        />
      </div>

      {/* Selected Sector Dossier + Interactive Sector Operations */}
      <div className="p-4 border-t border-slate-800/80 bg-obsidian-900">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <FactionCrest factionId={selectedSectorId} className="w-6 h-6 shrink-0" />
            <div className="min-w-0">
              <p className="font-display text-sm font-semibold text-slate-100 truncate">
                {selectedInfo.name}
              </p>
              <p className="text-xs text-slate-400">
                {isSelectedPlayer
                  ? t.mapPanel.yourRealm
                  : `${t.mapPanel.standing}: ${t.standings[selectedSector.standing]}`}
              </p>
            </div>
          </div>
          <span
            className="text-xs font-mono tabular-nums shrink-0"
            style={{
              color: isSelectedCrisis ? '#FB7185' : selectedConfig.accentHex,
            }}
          >
            {isSelectedCrisis ? t.mapPanel.crisisBadge : t.standings[selectedSector.standing]}
          </span>
        </div>

        {isSelectedCrisis && (
          <p className="mt-2.5 text-xs text-rose-300 flex items-start gap-1.5 leading-snug">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t.tactics.crisisWarning}</span>
          </p>
        )}

        <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-slate-800/70 text-xs">
          <div>
            <span className="text-slate-400 block">{t.mapPanel.influence}</span>
            <span className="font-mono text-slate-200 font-medium tabular-nums">
              {selectedSector.influence}%
            </span>
          </div>
          <div>
            <span className="text-slate-400 block">{t.mapPanel.rift}</span>
            <span
              className={`font-mono font-medium tabular-nums ${
                selectedSector.riftActivity >= 55 ? 'text-rose-300' : 'text-slate-200'
              }`}
            >
              {selectedSector.riftActivity}%
            </span>
          </div>
        </div>

        {/* Interactive Sector Operations (1 per turn) */}
        <div className="mt-3.5 pt-3 border-t border-slate-800/70">
          <div className="flex items-center justify-between text-[11px] font-mono mb-2">
            <span className="text-brass-300">{t.tactics.sectorOpTitle}</span>
            {sectorOpUsedThisTurn && (
              <span className="text-slate-500">{t.tactics.sectorOpUsed}</span>
            )}
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              disabled={!canEnvoy}
              onClick={() => onSectorOperation(selectedSectorId, 'envoy')}
              className="px-2 py-2 bg-obsidian-850 hover:bg-obsidian-800 disabled:opacity-40 disabled:cursor-not-allowed border border-slate-700/80 hover:border-brass-400/55 text-left transition-colors"
            >
              <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-100">
                <Users className="w-3 h-3 text-emerald-300 shrink-0" aria-hidden="true" />
                <span className="truncate">{t.tactics.opEnvoy}</span>
              </span>
              <span className="block text-[10px] font-mono text-slate-400 mt-0.5 truncate">
                {t.tactics.opEnvoyCost}
              </span>
            </button>

            <button
              type="button"
              disabled={!canProbe}
              onClick={() => onSectorOperation(selectedSectorId, 'probe')}
              className="px-2 py-2 bg-obsidian-850 hover:bg-obsidian-800 disabled:opacity-40 disabled:cursor-not-allowed border border-slate-700/80 hover:border-brass-400/55 text-left transition-colors"
            >
              <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-100">
                <Radio className="w-3 h-3 text-sky-300 shrink-0" aria-hidden="true" />
                <span className="truncate">{t.tactics.opProbe}</span>
              </span>
              <span className="block text-[10px] font-mono text-slate-400 mt-0.5 truncate">
                {t.tactics.opProbeCost}
              </span>
            </button>

            <button
              type="button"
              disabled={!canFortify}
              onClick={() => onSectorOperation(selectedSectorId, 'fortify')}
              className="px-2 py-2 bg-obsidian-850 hover:bg-obsidian-800 disabled:opacity-40 disabled:cursor-not-allowed border border-slate-700/80 hover:border-brass-400/55 text-left transition-colors"
            >
              <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-100">
                <ShieldPlus className="w-3 h-3 text-brass-300 shrink-0" aria-hidden="true" />
                <span className="truncate">{t.tactics.opFortify}</span>
              </span>
              <span className="block text-[10px] font-mono text-slate-400 mt-0.5 truncate">
                {t.tactics.opFortifyCost}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Accessible Sector / Alliance Matrix List */}
      <div className="border-t border-slate-800/80 px-4 py-3">
        <p className="text-xs font-medium text-slate-400 mb-2">
          {t.mapPanel.allianceMatrix}
        </p>
        <div className="space-y-1">
          {FACTION_LIST.map((fid) => {
            const sec = sectors[fid];
            const isSelected = fid === selectedSectorId;
            const isPlayer = fid === playerFactionId;
            return (
              <button
                key={fid}
                type="button"
                onClick={() => onSelectSector(fid)}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 text-left text-xs transition-colors min-h-[36px] ${
                  sec.inCrisis
                    ? 'bg-rose-950/35 text-rose-100 border border-rose-500/55'
                    : isSelected
                      ? 'bg-obsidian-800 text-slate-100 border border-brass-400/35'
                      : 'text-slate-300 hover:bg-obsidian-850 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <FactionCrest factionId={fid} className="w-4 h-4 shrink-0" />
                  <span className="truncate font-medium">
                    {t.factions[fid].name}
                  </span>
                </span>
                <span
                  className="font-mono text-[11px] shrink-0 whitespace-nowrap"
                  style={{
                    color: sec.inCrisis
                      ? '#FB7185'
                      : isPlayer
                        ? '#E5A93C'
                        : STANDING_COLOR[sec.standing] || '#94A3B8',
                  }}
                >
                  {sec.inCrisis
                    ? t.mapPanel.crisisBadge
                    : isPlayer
                      ? t.mapPanel.yourRealm
                      : t.standings[sec.standing]}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default StarMapCanvas;
