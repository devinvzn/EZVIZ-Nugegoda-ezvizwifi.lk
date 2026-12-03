export interface FrameBlendState {
  primaryIndex: number;
  secondaryIndex: number;
  blendRatio: number;
  microYawDeg: number;
}

export function normalizeAngle(angleDeg: number): number {
  const mod = angleDeg % 360;
  return mod < 0 ? mod + 360 : mod === 0 ? 0 : mod;
}

export function smoothstep01(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped * clamped * (3 - 2 * clamped);
}

/**
 * Maps a continuous 0..360 degree turntable angle onto discrete multi-angle studio frames
 * with smooth cross-dissolve weighting and subtle micro-perspective yaw between keyframes.
 */
export function angleToFrameBlend(
  angleDeg: number,
  frameCount: number
): FrameBlendState {
  if (frameCount <= 1) {
    return {
      primaryIndex: 0,
      secondaryIndex: 0,
      blendRatio: 0,
      microYawDeg: 0,
    };
  }

  const normalized = normalizeAngle(angleDeg);
  const exactPos = (normalized / 360) * frameCount;
  const primaryIndex = Math.floor(exactPos) % frameCount;
  const secondaryIndex = (primaryIndex + 1) % frameCount;
  const rawFraction = exactPos - Math.floor(exactPos);

  // Keep each studio angle razor-sharp across most of its sector and cross-dissolve crisply at midpoint
  const blendWindow = smoothstep01((rawFraction - 0.34) / 0.32);

  // Subtle 3D perspective micro-yaw (-4deg..+4deg) that smoothly bridges adjacent studio keyframes
  const centeredOffset = rawFraction - 0.5;
  const microYawDeg = Number((-centeredOffset * 8).toFixed(2));

  return {
    primaryIndex,
    secondaryIndex,
    blendRatio: Number(blendWindow.toFixed(4)),
    microYawDeg,
  };
}

/**
 * Advances the current angle by a delta and snaps to clean degree precision.
 */
export function stepTurntableAngle(currentDeg: number, deltaDeg: number): number {
  return normalizeAngle(Math.round((currentDeg + deltaDeg) * 10) / 10);
}

/**
 * Exponential momentum decay step for flick-to-spin drag physics.
 */
export function advanceMomentum(
  angleDeg: number,
  velocityDegPerSec: number,
  dtSec: number,
  damping = 4.5
): { angleDeg: number; velocityDegPerSec: number } {
  const safeDt = Math.max(0, Math.min(dtSec, 0.05));
  const nextAngle = normalizeAngle(angleDeg + velocityDegPerSec * safeDt);
  const nextVelocity = velocityDegPerSec * Math.exp(-damping * safeDt);
  return {
    angleDeg: nextAngle,
    velocityDegPerSec: Math.abs(nextVelocity) < 0.8 ? 0 : nextVelocity,
  };
}

/**
 * Returns a concise human-readable camera angle direction label.
 */
export function getTurntableViewLabel(angleDeg: number): string {
  const a = normalizeAngle(angleDeg);
  if (a >= 337.5 || a < 22.5) return 'Front';
  if (a < 67.5) return 'Front-Right';
  if (a < 112.5) return 'Right Side';
  if (a < 157.5) return 'Rear-Right';
  if (a < 202.5) return 'Rear';
  if (a < 247.5) return 'Rear-Left';
  if (a < 292.5) return 'Left Side';
  return 'Front-Left';
}
