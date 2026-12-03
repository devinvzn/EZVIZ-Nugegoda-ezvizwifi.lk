import assert from 'node:assert/strict';
import test from 'node:test';
import {
  azimuthRadToCompassDeg,
  computeResponsiveDistance,
  dampValue,
  ORBIT_PRESETS,
  resolveShowcaseModelId,
  shortestAngleDelta,
  sphericalToCartesian,
} from './cameraMath.ts';

test('resolveShowcaseModelId maps the 3 hero models and falls back safely', () => {
  assert.equal(
    resolveShowcaseModelId('ezviz-h8c-pro-4k'),
    'ezviz-h8c-pro-4k'
  );
  assert.equal(
    resolveShowcaseModelId('ezviz-h9c-dual-lens'),
    'ezviz-h9c-dual-lens'
  );
  assert.equal(
    resolveShowcaseModelId('ezviz-hb8-wirefree'),
    'ezviz-hb8-wirefree'
  );
  assert.equal(
    resolveShowcaseModelId('unknown-model'),
    'ezviz-h8c-pro-4k'
  );
});

test('azimuthRadToCompassDeg normalizes positive, negative, and multi-turn radians', () => {
  assert.equal(azimuthRadToCompassDeg(0), 0);
  assert.equal(azimuthRadToCompassDeg(Math.PI / 2), 90);
  assert.equal(azimuthRadToCompassDeg(Math.PI), 180);
  assert.equal(azimuthRadToCompassDeg(-Math.PI / 2), 270);
  assert.equal(azimuthRadToCompassDeg(Math.PI * 2), 0);
  assert.equal(azimuthRadToCompassDeg(-Math.PI * 2 - Math.PI / 4), 315);
});

test('shortestAngleDelta wraps cleanly across the -PI/PI boundary', () => {
  const delta = shortestAngleDelta(Math.PI * 0.95, -Math.PI * 0.95);
  assert.ok(Math.abs(delta - Math.PI * 0.1) < 1e-6);

  const reverse = shortestAngleDelta(-Math.PI * 0.95, Math.PI * 0.95);
  assert.ok(Math.abs(reverse + Math.PI * 0.1) < 1e-6);
});

test('sphericalToCartesian produces accurate front and side camera coordinates', () => {
  const front = sphericalToCartesian(4, Math.PI / 2, 0, 0.1);
  assert.ok(Math.abs(front.x) < 1e-6);
  assert.ok(Math.abs(front.y - 0.1) < 1e-6);
  assert.ok(Math.abs(front.z - 4) < 1e-6);

  const side = sphericalToCartesian(4, Math.PI / 2, Math.PI / 2, 0);
  assert.ok(Math.abs(side.x - 4) < 1e-6);
  assert.ok(Math.abs(side.z) < 1e-6);
});

test('computeResponsiveDistance pulls camera slightly back for portrait containers', () => {
  const wide = computeResponsiveDistance(ORBIT_PRESETS.hero.distance, 1.3);
  const portrait = computeResponsiveDistance(ORBIT_PRESETS.hero.distance, 0.7);
  assert.equal(wide, ORBIT_PRESETS.hero.distance);
  assert.ok(portrait > wide);
});

test('dampValue moves smoothly toward target without overshooting', () => {
  const step1 = dampValue(0, 10, 6, 0.016);
  assert.ok(step1 > 0 && step1 < 10);
  const clamped = dampValue(0, 10, 6, 5);
  assert.ok(clamped > step1 && clamped < 10);
});
