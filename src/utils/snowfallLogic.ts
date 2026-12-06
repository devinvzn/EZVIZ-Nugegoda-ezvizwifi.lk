import { SNOWFALL_CONFIG, type SnowfallConfig } from '../config/seasonal';

export interface SnowflakeParticle {
  x: number;
  y: number;
  radius: number;
  opacity: number;
  fallSpeed: number;
  windBias: number;
  swayAmplitude: number;
  swaySpeed: number;
  swayPhase: number;
  coolTint: boolean;
}

export type RandomFn = () => number;

function lerp(min: number, max: number, t: number): number {
  return min + (max - min) * t;
}

/**
 * Selects an optimal particle count for smooth performance across desktop and mobile viewports.
 */
export function getSnowflakeCountForViewport(
  viewportWidth: number,
  config: SnowfallConfig = SNOWFALL_CONFIG
): number {
  if (!Number.isFinite(viewportWidth) || viewportWidth <= 0) {
    return config.mobileParticleCount;
  }
  return viewportWidth < config.mobileBreakpointPx
    ? config.mobileParticleCount
    : config.desktopParticleCount;
}

/**
 * Creates a single subtle, depth-scaled snowflake particle.
 * Smaller particles drift slightly slower and softer for a natural luxury depth illusion.
 */
export function createSnowflake(
  width: number,
  height: number,
  random: RandomFn = Math.random,
  spawnAtTop = false,
  config: SnowfallConfig = SNOWFALL_CONFIG
): SnowflakeParticle {
  const safeW = Math.max(1, width);
  const safeH = Math.max(1, height);

  // Depth factor 0..1 correlates size, opacity, and fall speed naturally
  const depth = Math.min(1, Math.max(0, random()));
  const radius = Number(
    lerp(config.minRadiusPx, config.maxRadiusPx, depth).toFixed(2)
  );
  const opacityJitter = (random() - 0.5) * 0.08;
  const opacity = Number(
    Math.min(
      config.maxOpacity,
      Math.max(
        config.minOpacity,
        lerp(config.minOpacity, config.maxOpacity, depth) + opacityJitter
      )
    ).toFixed(3)
  );

  const fallSpeed = lerp(
    config.minFallSpeedPxPerSec,
    config.maxFallSpeedPxPerSec,
    0.25 + depth * 0.75
  );

  const windBias = config.baseWindPxPerSec * (0.45 + random() * 0.85);
  const swayAmplitude = lerp(
    config.minSwayAmplitudePx,
    config.maxSwayAmplitudePx,
    random()
  );
  const swaySpeed = lerp(
    config.minSwaySpeedRadPerSec,
    config.maxSwaySpeedRadPerSec,
    random()
  );
  const swayPhase = random() * Math.PI * 2;
  const coolTint = random() > 0.72;

  return {
    x: random() * safeW,
    y: spawnAtTop ? -radius - random() * 24 : random() * safeH,
    radius,
    opacity,
    fallSpeed,
    windBias,
    swayAmplitude,
    swaySpeed,
    swayPhase,
    coolTint,
  };
}

/**
 * Generates an evenly distributed initial field of snowflakes across the viewport.
 */
export function createSnowfallField(
  width: number,
  height: number,
  count: number,
  random: RandomFn = Math.random,
  config: SnowfallConfig = SNOWFALL_CONFIG
): SnowflakeParticle[] {
  const safeCount = Math.max(0, Math.floor(count));
  const flakes: SnowflakeParticle[] = [];
  for (let i = 0; i < safeCount; i += 1) {
    flakes.push(createSnowflake(width, height, random, false, config));
  }
  return flakes;
}

/**
 * Advances a single snowflake in-place with slow downward drift and gentle horizontal wind sway.
 */
export function stepSnowflake(
  flake: SnowflakeParticle,
  dtSec: number,
  width: number,
  height: number,
  elapsedSec: number,
  random: RandomFn = Math.random,
  config: SnowfallConfig = SNOWFALL_CONFIG
): SnowflakeParticle {
  const clampedDt = Math.max(0, Math.min(0.05, dtSec));
  const safeW = Math.max(1, width);
  const safeH = Math.max(1, height);

  const swayVelocity =
    Math.cos(elapsedSec * flake.swaySpeed + flake.swayPhase) *
    flake.swayAmplitude *
    flake.swaySpeed;

  flake.y += flake.fallSpeed * clampedDt;
  flake.x += (flake.windBias + swayVelocity) * clampedDt;

  const margin = flake.radius + 6;
  if (flake.y > safeH + margin) {
    const respawned = createSnowflake(safeW, safeH, random, true, config);
    flake.x = respawned.x;
    flake.y = respawned.y;
    flake.radius = respawned.radius;
    flake.opacity = respawned.opacity;
    flake.fallSpeed = respawned.fallSpeed;
    flake.windBias = respawned.windBias;
    flake.swayAmplitude = respawned.swayAmplitude;
    flake.swaySpeed = respawned.swaySpeed;
    flake.swayPhase = respawned.swayPhase;
    flake.coolTint = respawned.coolTint;
  }

  if (flake.x > safeW + margin) {
    flake.x = -margin;
  } else if (flake.x < -margin) {
    flake.x = safeW + margin;
  }

  return flake;
}

/**
 * Reconciles particle count and bounds cleanly when the viewport resizes between desktop and mobile.
 */
export function reconcileSnowfallField(
  existing: SnowflakeParticle[],
  nextWidth: number,
  nextHeight: number,
  targetCount: number,
  random: RandomFn = Math.random,
  config: SnowfallConfig = SNOWFALL_CONFIG
): SnowflakeParticle[] {
  const safeW = Math.max(1, nextWidth);
  const safeH = Math.max(1, nextHeight);
  const safeTarget = Math.max(0, Math.floor(targetCount));

  const next = existing.slice(0, safeTarget).map((flake) => ({
    ...flake,
    x: flake.x > safeW ? flake.x % safeW : flake.x,
    y: flake.y > safeH ? flake.y % safeH : flake.y,
  }));

  while (next.length < safeTarget) {
    next.push(createSnowflake(safeW, safeH, random, false, config));
  }

  return next;
}
