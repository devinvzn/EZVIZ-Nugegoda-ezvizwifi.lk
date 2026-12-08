import test from 'node:test';
import assert from 'node:assert/strict';
import { Product, PRODUCTS } from '../data/products';
import {
  buildCalculatorCameraOptions,
  calculateContinuousRecordingEstimate,
  detectCameraStorageProfile,
  detectMaxSupportedCapacityGb,
  isCameraStorageCalculable,
  MEMORY_CARD_CAPACITIES,
} from './storageCalculatorLogic';

function findCatalogProduct(id: string): Product {
  const found = PRODUCTS.find((p) => p.id === id);
  assert.ok(found, `Expected catalog product ${id}`);
  return found;
}

test('detectCameraStorageProfile accurately identifies single-lens resolution tiers', () => {
  const h1c = detectCameraStorageProfile(findCatalogProduct('ezviz-h1c-1080p'));
  assert.equal(h1c.tierId, '1080p-2mp');
  assert.equal(h1c.bitrateMbps, 1.5);
  assert.equal(h1c.isDualLens, false);

  const h8c3mp = detectCameraStorageProfile(findCatalogProduct('ezviz-h8c-pro-3mp'));
  assert.equal(h8c3mp.tierId, '2k-3mp');
  assert.equal(h8c3mp.bitrateMbps, 2.2);

  const hb8 = detectCameraStorageProfile(findCatalogProduct('ezviz-hb8-wirefree'));
  assert.equal(hb8.tierId, '2k-plus-4mp');
  assert.equal(hb8.bitrateMbps, 2.8);

  const h8c5mp = detectCameraStorageProfile(findCatalogProduct('ezviz-h8c-pro-5mp'));
  assert.equal(h8c5mp.tierId, '3k-5mp');
  assert.equal(h8c5mp.bitrateMbps, 3.5);

  const h8c4k = detectCameraStorageProfile(findCatalogProduct('ezviz-h8c-pro-4k'));
  assert.equal(h8c4k.tierId, '4k-8mp');
  assert.equal(h8c4k.bitrateMbps, 5.0);
});

test('detectCameraStorageProfile identifies dual-lens and triple-lens combined bitrates', () => {
  const h9c2k = detectCameraStorageProfile(findCatalogProduct('ezviz-h9c-dual-lens'));
  assert.equal(h9c2k.tierId, 'dual-2k');
  assert.equal(h9c2k.bitrateMbps, 4.2);
  assert.equal(h9c2k.isDualLens, true);

  const h903k = detectCameraStorageProfile(findCatalogProduct('ezviz-h90-dual-5mp'));
  assert.equal(h903k.tierId, 'dual-3k-4k');
  assert.equal(h903k.bitrateMbps, 6.0);
  assert.equal(h903k.isDualLens, true);

  const h80x4k = detectCameraStorageProfile(findCatalogProduct('ezviz-h80x-dual-4k'));
  assert.equal(h80x4k.tierId, 'dual-3k-4k');
  assert.equal(h80x4k.bitrateMbps, 6.0);
});

test('detectMaxSupportedCapacityGb respects 256GB vs 512GB camera slot limits', () => {
  const bm1 = findCatalogProduct('ezviz-bm1-baby-monitor');
  assert.equal(detectMaxSupportedCapacityGb(bm1), 256);

  const h8c4k = findCatalogProduct('ezviz-h8c-pro-4k');
  assert.equal(detectMaxSupportedCapacityGb(h8c4k), 512);
});

test('isCameraStorageCalculable excludes memory cards and non-camera accessories', () => {
  const memoryCard: Product = {
    ...findCatalogProduct('ezviz-h8c-pro-3mp'),
    id: 'kingston-128gb',
    name: 'Kingston Canvas Select Plus 128GB microSDXC',
    category: 'memory-cards',
    categoryLabel: 'Memory Cards',
  };
  assert.equal(isCameraStorageCalculable(memoryCard), false);
  assert.equal(isCameraStorageCalculable(findCatalogProduct('ezviz-h8c-pro-4k')), true);
  assert.equal(isCameraStorageCalculable(null), false);
});

test('calculateContinuousRecordingEstimate computes accurate 24/7 continuous days and scales monotonically', () => {
  const results = MEMORY_CARD_CAPACITIES.map((capacityGb) =>
    calculateContinuousRecordingEstimate({
      bitrateMbps: 2.2,
      capacityGb,
      maxSupportedCapacityGb: 512,
    })
  );

  // Verify strict monotonic increase as card capacity doubles
  for (let i = 1; i < results.length; i += 1) {
    assert.ok(
      results[i].totalDays > results[i - 1].totalDays,
      `Expected ${results[i].capacityGb}GB (${results[i].totalDays}d) > ${results[i - 1].capacityGb}GB (${results[i - 1].totalDays}d)`
    );
  }

  // 128GB * 0.93 = 119.0 GB usable; 2.2 Mbps * 10.8 = 23.76 GB/day -> ~5.0 days
  const est128 = results.find((r) => r.capacityGb === 128)!;
  assert.equal(est128.usableCapacityGb, 119);
  assert.equal(est128.gbPerDay, 23.8);
  assert.equal(est128.totalDays, 5.0);
  assert.equal(est128.exceedsMaxSupported, false);
  assert.equal(est128.recommendedCapacityGb, 256);
});

test('calculateContinuousRecordingEstimate flags capacities above camera max limit', () => {
  const est = calculateContinuousRecordingEstimate({
    bitrateMbps: 1.5,
    capacityGb: 512,
    maxSupportedCapacityGb: 256,
  });
  assert.equal(est.exceedsMaxSupported, true);
  assert.equal(est.recommendedCapacityGb, 128);
});

test('buildCalculatorCameraOptions places active camera first and falls back to presets when catalog is empty', () => {
  const presets = buildCalculatorCameraOptions([]);
  assert.ok(presets.length >= 6);

  const active = findCatalogProduct('ezviz-h8c-pro-4k');
  const merged = buildCalculatorCameraOptions(PRODUCTS, active);
  assert.equal(merged[0].id, active.id);
  assert.equal(merged[0].isAutoDetected, true);
  // Deduplicated
  const ids = new Set(merged.map((m) => m.id));
  assert.equal(ids.size, merged.length);
});
