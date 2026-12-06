import assert from 'node:assert/strict';
import test from 'node:test';
import { ENABLE_CHRISTMAS_SNOW, SNOWFALL_CONFIG } from '../config/seasonal';
import {
  createSnowfallField,
  createSnowflake,
  getSnowflakeCountForViewport,
  reconcileSnowfallField,
  stepSnowflake,
} from './snowfallLogic';

function makeSeededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

test('ENABLE_CHRISTMAS_SNOW defaults to true and viewport counts stay within performance budgets', () => {
  assert.equal(ENABLE_CHRISTMAS_SNOW, true);
  const desktopCount = getSnowflakeCountForViewport(1440);
  const mobileCount = getSnowflakeCountForViewport(390);
  assert.ok(desktopCount >= 50 && desktopCount <= 70);
  assert.ok(mobileCount >= 25 && mobileCount <= 35);
});

test('createSnowfallField produces subtle low-opacity small snowflakes within configured bounds', () => {
  const rand = makeSeededRandom(20261225);
  const flakes = createSnowfallField(1440, 900, 60, rand);
  assert.equal(flakes.length, 60);

  for (const flake of flakes) {
    assert.ok(
      flake.radius >= SNOWFALL_CONFIG.minRadiusPx &&
        flake.radius <= SNOWFALL_CONFIG.maxRadiusPx,
      `radius out of bounds: ${flake.radius}`
    );
    assert.ok(
      flake.opacity >= SNOWFALL_CONFIG.minOpacity &&
        flake.opacity <= SNOWFALL_CONFIG.maxOpacity,
      `opacity out of bounds: ${flake.opacity}`
    );
    assert.ok(flake.x >= 0 && flake.x <= 1440);
    assert.ok(flake.y >= 0 && flake.y <= 900);
    assert.ok(flake.fallSpeed > 0);
  }
});

test('stepSnowflake moves downward with gentle horizontal drift and wraps cleanly at viewport edges', () => {
  const rand = makeSeededRandom(42);
  const flake = createSnowflake(1000, 800, rand, false);
  flake.x = 500;
  flake.y = 400;
  const initialY = flake.y;

  stepSnowflake(flake, 0.032, 1000, 800, 1.5, rand);
  assert.ok(flake.y > initialY);

  // Force below bottom edge -> respawns cleanly above top edge
  flake.y = 850;
  stepSnowflake(flake, 0.032, 1000, 800, 2.0, rand);
  assert.ok(flake.y < 0);

  // Force past right edge -> wraps cleanly to left edge
  flake.x = 1040;
  stepSnowflake(flake, 0.032, 1000, 800, 2.5, rand);
  assert.ok(flake.x <= 0);
});

test('reconcileSnowfallField adapts smoothly when resizing between desktop and mobile viewports', () => {
  const rand = makeSeededRandom(99);
  const desktop = createSnowfallField(1440, 900, 60, rand);
  const mobile = reconcileSnowfallField(desktop, 390, 844, 30, rand);
  assert.equal(mobile.length, 30);
  for (const flake of mobile) {
    assert.ok(flake.x <= 390);
    assert.ok(flake.y <= 844);
  }

  const expanded = reconcileSnowfallField(mobile, 1440, 900, 60, rand);
  assert.equal(expanded.length, 60);
});
