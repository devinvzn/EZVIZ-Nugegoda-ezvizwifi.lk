/**
 * Seasonal holiday feature flags for EZVIZ WiFi Nugegoda.
 * Set `ENABLE_CHRISTMAS_SNOW` to `false` after the holiday season to cleanly disable snowfall sitewide.
 */
export const ENABLE_CHRISTMAS_SNOW = true;

export interface SnowfallConfig {
  desktopParticleCount: number;
  mobileParticleCount: number;
  mobileBreakpointPx: number;
  minRadiusPx: number;
  maxRadiusPx: number;
  minOpacity: number;
  maxOpacity: number;
  minFallSpeedPxPerSec: number;
  maxFallSpeedPxPerSec: number;
  baseWindPxPerSec: number;
  minSwayAmplitudePx: number;
  maxSwayAmplitudePx: number;
  minSwaySpeedRadPerSec: number;
  maxSwaySpeedRadPerSec: number;
}

export const SNOWFALL_CONFIG: SnowfallConfig = {
  desktopParticleCount: 60,
  mobileParticleCount: 30,
  mobileBreakpointPx: 768,
  minRadiusPx: 1.0,
  maxRadiusPx: 3.5,
  minOpacity: 0.15,
  maxOpacity: 0.55,
  minFallSpeedPxPerSec: 16,
  maxFallSpeedPxPerSec: 44,
  baseWindPxPerSec: 6.5,
  minSwayAmplitudePx: 6,
  maxSwayAmplitudePx: 18,
  minSwaySpeedRadPerSec: 0.35,
  maxSwaySpeedRadPerSec: 0.95,
};
