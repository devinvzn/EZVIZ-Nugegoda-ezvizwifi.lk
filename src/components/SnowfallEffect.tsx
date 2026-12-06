import { useEffect, useRef, useState } from 'react';
import { ENABLE_CHRISTMAS_SNOW, SNOWFALL_CONFIG } from '../config/seasonal';
import {
  createSnowfallField,
  getSnowflakeCountForViewport,
  reconcileSnowfallField,
  type SnowflakeParticle,
  stepSnowflake,
} from '../utils/snowfallLogic';

interface SnowfallEffectProps {
  /** Toggle seasonal snowfall on/off. Defaults to `ENABLE_CHRISTMAS_SNOW` in `src/config/seasonal.ts`. */
  enabled?: boolean;
}

/**
 * Pre-renders a soft feathered glowing snowflake sprite once so per-frame drawing
 * uses fast GPU-accelerated `drawImage` blits with zero gradient allocations per frame.
 */
function createFlakeSprite(rgb: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const size = 32;
  const sprite = document.createElement('canvas');
  sprite.width = size;
  sprite.height = size;
  const ctx = sprite.getContext('2d');
  if (!ctx) return null;

  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, `rgba(${rgb}, 1)`);
  grad.addColorStop(0.42, `rgba(${rgb}, 0.72)`);
  grad.addColorStop(0.75, `rgba(${rgb}, 0.22)`);
  grad.addColorStop(1, `rgba(${rgb}, 0)`);

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return sprite;
}

export function SnowfallEffect({
  enabled = ENABLE_CHRISTMAS_SNOW,
}: SnowfallEffectProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(
    () => {
      if (typeof window === 'undefined' || !window.matchMedia) return false;
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
  );
  const [particleCount, setParticleCount] = useState<number>(() => {
    if (typeof window === 'undefined') {
      return SNOWFALL_CONFIG.desktopParticleCount;
    }
    return getSnowflakeCountForViewport(window.innerWidth);
  });

  // Subscribe to OS/browser reduced-motion changes live
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => setPrefersReducedMotion(mediaQuery.matches);
    handleChange();

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  const isActive = enabled && !prefersReducedMotion;

  useEffect(() => {
    if (!isActive) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const pureWhiteSprite = createFlakeSprite('255, 255, 255');
    const iceTintSprite = createFlakeSprite('224, 242, 254');

    let viewportW = Math.max(1, window.innerWidth);
    let viewportH = Math.max(1, window.innerHeight);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const configureCanvas = () => {
      viewportW = Math.max(1, window.innerWidth);
      viewportH = Math.max(1, window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(viewportW * dpr);
      canvas.height = Math.round(viewportH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    configureCanvas();
    const initialCount = getSnowflakeCountForViewport(viewportW);
    setParticleCount(initialCount);
    let flakes: SnowflakeParticle[] = createSnowfallField(
      viewportW,
      viewportH,
      initialCount
    );

    let rafId = 0;
    let lastTimeMs = performance.now();
    let elapsedSec = 0;
    let resizeRafId = 0;
    let hidden = document.hidden;

    const renderFrame = (nowMs: number) => {
      if (hidden) return;
      rafId = window.requestAnimationFrame(renderFrame);

      const dtSec = Math.min(0.05, Math.max(0.001, (nowMs - lastTimeMs) / 1000));
      lastTimeMs = nowMs;
      elapsedSec += dtSec;

      ctx.clearRect(0, 0, viewportW, viewportH);

      for (let i = 0; i < flakes.length; i += 1) {
        const flake = stepSnowflake(
          flakes[i],
          dtSec,
          viewportW,
          viewportH,
          elapsedSec
        );

        const sprite = flake.coolTint ? iceTintSprite : pureWhiteSprite;
        ctx.globalAlpha = flake.opacity;
        if (sprite) {
          const drawSize = flake.radius * 3.1;
          ctx.drawImage(
            sprite,
            flake.x - drawSize * 0.5,
            flake.y - drawSize * 0.5,
            drawSize,
            drawSize
          );
        } else {
          ctx.fillStyle = flake.coolTint ? '#E0F2FE' : '#FFFFFF';
          ctx.beginPath();
          ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
    };

    const handleResize = () => {
      if (resizeRafId) window.cancelAnimationFrame(resizeRafId);
      resizeRafId = window.requestAnimationFrame(() => {
        configureCanvas();
        const nextCount = getSnowflakeCountForViewport(viewportW);
        setParticleCount(nextCount);
        flakes = reconcileSnowfallField(flakes, viewportW, viewportH, nextCount);
      });
    };

    const handleVisibilityChange = () => {
      hidden = document.hidden;
      if (hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        lastTimeMs = performance.now();
        if (!rafId) {
          rafId = window.requestAnimationFrame(renderFrame);
        }
      }
    };

    window.addEventListener('resize', handleResize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (!hidden) {
      rafId = window.requestAnimationFrame(renderFrame);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeRafId) window.cancelAnimationFrame(resizeRafId);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      ctx.clearRect(0, 0, viewportW, viewportH);
    };
  }, [isActive]);

  if (!isActive) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="christmas-snowfall-canvas"
      data-particle-count={particleCount}
      className="fixed inset-0 z-40 h-full w-full pointer-events-none select-none"
    />
  );
}
