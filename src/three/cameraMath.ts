export type ShowcaseCameraModelId =
  | 'ezviz-h8c-pro-4k'
  | 'ezviz-h9c-dual-lens'
  | 'ezviz-hb8-wirefree';

export interface OrbitSphericalPreset {
  id: 'hero' | 'front' | 'profile' | 'rear' | 'optics';
  label: string;
  azimuthRad: number;
  polarRad: number;
  distance: number;
}

export const SHOWCASE_MODEL_IDS: readonly ShowcaseCameraModelId[] = [
  'ezviz-h8c-pro-4k',
  'ezviz-h9c-dual-lens',
  'ezviz-hb8-wirefree',
] as const;

export const ORBIT_PRESETS: Record<
  OrbitSphericalPreset['id'],
  OrbitSphericalPreset
> = {
  hero: {
    id: 'hero',
    label: '3/4 Hero',
    azimuthRad: 0.44,
    polarRad: 1.44,
    distance: 5.25,
  },
  front: {
    id: 'front',
    label: 'Front',
    azimuthRad: 0,
    polarRad: 1.5,
    distance: 5.15,
  },
  profile: {
    id: 'profile',
    label: 'Side',
    azimuthRad: Math.PI / 2,
    polarRad: 1.48,
    distance: 5.35,
  },
  rear: {
    id: 'rear',
    label: 'Mount',
    azimuthRad: Math.PI,
    polarRad: 1.46,
    distance: 5.3,
  },
  optics: {
    id: 'optics',
    label: 'Optics',
    azimuthRad: 0.14,
    polarRad: 1.56,
    distance: 3.9,
  },
};

/**
 * Resolves any catalog product ID into one of the three realistic 3D hero camera models.
 */
export function resolveShowcaseModelId(
  productId: string
): ShowcaseCameraModelId {
  if (productId === 'ezviz-h9c-dual-lens') return 'ezviz-h9c-dual-lens';
  if (productId === 'ezviz-hb8-wirefree') return 'ezviz-hb8-wirefree';
  return 'ezviz-h8c-pro-4k';
}

/**
 * Converts an OrbitControls azimuth angle (radians) into a clean 0..359 integer compass degree.
 */
export function azimuthRadToCompassDeg(azimuthRad: number): number {
  const raw = Math.round((azimuthRad * 180) / Math.PI);
  return ((raw % 360) + 360) % 360;
}

/**
 * Computes shortest signed angular delta (radians) from current angle to target angle.
 */
export function shortestAngleDelta(currentRad: number, targetRad: number): number {
  const twoPi = Math.PI * 2;
  let delta = ((targetRad - currentRad) % twoPi + twoPi) % twoPi;
  if (delta > Math.PI) delta -= twoPi;
  return delta;
}

/**
 * Converts spherical camera coordinates (relative to target) to Cartesian XYZ coordinates.
 */
export function sphericalToCartesian(
  radius: number,
  polarRad: number,
  azimuthRad: number,
  targetY = 0
): { x: number; y: number; z: number } {
  const clampedPolar = Math.max(0.25, Math.min(Math.PI - 0.25, polarRad));
  const sinPhi = Math.sin(clampedPolar);
  return {
    x: radius * sinPhi * Math.sin(azimuthRad),
    y: targetY + radius * Math.cos(clampedPolar),
    z: radius * sinPhi * Math.cos(azimuthRad),
  };
}

/**
 * Computes responsive camera distance so the 3D device fills the stage nicely on both narrow and wide containers.
 */
export function computeResponsiveDistance(
  baseDistance: number,
  aspect: number
): number {
  const safeAspect = Number.isFinite(aspect) && aspect > 0 ? aspect : 1.2;
  if (safeAspect < 0.85) {
    return Number((baseDistance * (0.95 / safeAspect) * 0.94).toFixed(3));
  }
  if (safeAspect < 1.05) {
    return Number((baseDistance * 1.06).toFixed(3));
  }
  return baseDistance;
}

/**
 * Smooth exponential damping factor independent of frame rate.
 */
export function dampValue(
  current: number,
  target: number,
  lambda: number,
  deltaSec: number
): number {
  const clampedDt = Math.max(0, Math.min(0.1, deltaSec));
  const t = 1 - Math.exp(-lambda * clampedDt);
  return current + (target - current) * t;
}
