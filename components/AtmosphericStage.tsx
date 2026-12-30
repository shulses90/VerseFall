import React, { useEffect, useRef, useState } from 'react';
import { VisualMood } from '../types';
import { MOOD_IMAGE_MAP } from '../lib/factions';

interface AtmosphericStageProps {
  visualMood: VisualMood;
  intensity: 'low' | 'medium' | 'high';
  silenceLevel: number;
  locationName: string;
  intensityLabel: string;
  actBadge: string;
}

interface EmberParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  crystal: boolean;
}

const POOL_SIZE = 36;

const AtmosphericStage: React.FC<AtmosphericStageProps> = ({
  visualMood,
  intensity,
  silenceLevel,
  locationName,
  intensityLabel,
  actBadge,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [imageError, setImageError] = useState(false);

  const propsRef = useRef({ intensity, silenceLevel });
  propsRef.current = { intensity, silenceLevel };

  const imageUrl = MOOD_IMAGE_MAP[visualMood] || MOOD_IMAGE_MAP.eclipse;

  useEffect(() => {
    setImageError(false);
  }, [imageUrl]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Pre-allocated zero-GC particle pool
    const pool: EmberParticle[] = Array.from({ length: POOL_SIZE }, (_, idx) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.025,
      vy: -0.012 - Math.random() * 0.028,
      size: 1.2 + Math.random() * 2.1,
      alpha: 0.25 + Math.random() * 0.5,
      crystal: idx % 3 === 0,
    }));

    let animId = 0;
    let lastTime = performance.now();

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

    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;

      if (w > 0 && h > 0) {
        ctx.clearRect(0, 0, w, h);
        const { intensity: currIntensity, silenceLevel: currSilence } = propsRef.current;
        const speedMult =
          currIntensity === 'high' ? 1.85 : currIntensity === 'medium' ? 1.25 : 0.75;

        // Subtle astrolabe crosshair ring on medium/high tension
        const cx = w * 0.5;
        const cy = h * 0.45;
        const radius = Math.min(w, h) * 0.34;
        ctx.save();
        ctx.strokeStyle =
          currIntensity === 'high'
            ? 'rgba(239, 68, 68, 0.22)'
            : 'rgba(229, 169, 60, 0.16)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();

        // Rotating tick arc
        const angle = (now * 0.00025 * speedMult) % (Math.PI * 2);
        ctx.strokeStyle = 'rgba(229, 169, 60, 0.36)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, radius + 6, angle, angle + 0.6);
        ctx.stroke();
        ctx.restore();

        // Crystalline frost edge encroachment proportional to Silence Threat
        if (currSilence >= 35) {
          const frostAlpha = Math.min(0.42, ((currSilence - 30) / 70) * 0.42);
          const grad = ctx.createRadialGradient(cx, cy, radius * 0.7, cx, cy, Math.max(w, h) * 0.65);
          grad.addColorStop(0, 'rgba(226, 232, 240, 0)');
          grad.addColorStop(1, `rgba(219, 234, 254, ${frostAlpha.toFixed(3)})`);
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);
        }

        // Update and draw pooled cosmic embers / silence shards
        for (let i = 0; i < POOL_SIZE; i++) {
          const p = pool[i];
          if (!prefersReducedMotion) {
            p.x += p.vx * dt * speedMult;
            p.y += p.vy * dt * speedMult;
            if (p.y < -0.05) {
              p.y = 1.05;
              p.x = Math.random();
            }
            if (p.x < -0.05) p.x = 1.05;
            if (p.x > 1.05) p.x = -0.05;
          }

          const px = p.x * w;
          const py = p.y * h;
          const isCrystal = p.crystal && currSilence >= 30;
          ctx.fillStyle = isCrystal
            ? `rgba(224, 242, 254, ${(p.alpha * 0.85).toFixed(2)})`
            : currIntensity === 'high'
              ? `rgba(251, 146, 60, ${p.alpha.toFixed(2)})`
              : `rgba(229, 169, 60, ${(p.alpha * 0.75).toFixed(2)})`;

          if (isCrystal) {
            ctx.beginPath();
            ctx.moveTo(px, py - p.size * 1.4);
            ctx.lineTo(px + p.size, py);
            ctx.lineTo(px, py + p.size * 1.4);
            ctx.lineTo(px - p.size, py);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.arc(px, py, p.size, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      if (!prefersReducedMotion) {
        animId = requestAnimationFrame(drawFrame);
      }
    };

    animId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
    };
  }, []);

  return (
    <div
      className="relative w-full aspect-[16/9] max-h-[220px] sm:max-h-[260px] overflow-hidden border border-brass-400/30 bg-obsidian-900"
      data-testid="atmospheric-stage"
    >
      {!imageError ? (
        <img
          src={imageUrl}
          alt={locationName}
          referrerPolicy="no-referrer"
          onError={() => setImageError(true)}
          className="w-full h-full object-cover object-center transition-opacity duration-300 contrast-[1.04] saturate-[1.06]"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-obsidian-900 via-obsidian-850 to-obsidian-950 flex items-center justify-center">
          <span className="font-display text-lg text-brass-300 tracking-wide">
            {locationName}
          </span>
        </div>
      )}

      {/* Live pooled particle & silence-frost canvas overlay */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      />

      {/* Subtle architectural brass corner brackets */}
      <div className="pointer-events-none absolute top-2 left-2 w-3.5 h-3.5 border-t border-l border-brass-300/60" aria-hidden="true" />
      <div className="pointer-events-none absolute top-2 right-2 w-3.5 h-3.5 border-t border-r border-brass-300/60" aria-hidden="true" />

      {/* Measured contrast scrim for crisp caption readability (no backdrop-blur over canvas) */}
      <div
        className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-obsidian-950 via-obsidian-950/82 to-transparent pointer-events-none"
        aria-hidden="true"
      />

      <div className="absolute inset-x-0 bottom-0 px-4 sm:px-5 py-3 flex flex-col gap-0.5">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-xs font-mono">
          <span className="text-brass-300/95 tracking-wide">{actBadge}</span>
          <span
            className={
              intensity === 'high'
                ? 'text-rose-300 font-medium whitespace-nowrap'
                : intensity === 'medium'
                  ? 'text-amber-300 font-medium whitespace-nowrap'
                  : 'text-slate-300 whitespace-nowrap'
            }
          >
            {intensityLabel}
          </span>
        </div>
        <h2 className="font-display text-base sm:text-xl font-semibold text-slate-100 leading-snug">
          {locationName}
        </h2>
      </div>
    </div>
  );
};

export default AtmosphericStage;
