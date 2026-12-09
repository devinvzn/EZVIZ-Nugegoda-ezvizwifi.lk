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
  USABLE_CAPACITY_RATIO,
} from './storageCalculatorLogic';

function findCatalogProduct(id: string): Product {
  const found = PRODUCTS.find((p) => p.id === id);
  assert.ok(found, `Expected catalog product ${id}`);
  return found;
}

function makeMockCamera(overrides: Partial<Product>): Product {
  return {
    ...findCatalogProduct('ezviz-h1c-1080p'),
    id: 'mock-cam',
    sku: 'CS-MOCK',
    name: 'EZVIZ Smart Camera',
    shortSpec: 'Smart Wi-Fi Camera',
    tagline: 'Reliable home security',
    description: 'Compact indoor camera for homes and offices.',
    specs: [],
    shopifyTags: [],
    shopifyProductType: 'Smart Security Camera',
    shopifyCollections: [],
    ...overrides,
  };
}

test('detectCameraStorageProfile matches all 5 EZVIZ H.265 bitrate tiers accurately', () => {
  // 1. Dual-Lens -> 5.5 Mbps (~59.4 GB/day)
  const h9c = detectCameraStorageProfile(findCatalogProduct('ezviz-h9c-dual-lens'));
  assert.equal(h9c.tierId, 'dual-lens');
  assert.equal(h9c.bitrateMbps, 5.5);
  assert.equal(h9c.isDualLens, true);

  const h90 = detectCameraStorageProfile(findCatalogProduct('ezviz-h90-dual-5mp'));
  assert.equal(h90.tierId, 'dual-lens');
  assert.equal(h90.bitrateMbps, 5.5);
  assert.equal(h90.detectedTierLabel, 'Dual-Lens / 3K H.265');

  const c3x = detectCameraStorageProfile(
    makeMockCamera({ name: 'EZVIZ C3X Outdoor Camera' })
  );
  assert.equal(c3x.tierId, 'dual-lens');
  assert.equal(c3x.bitrateMbps, 5.5);

  const twoLenses = detectCameraStorageProfile(
    makeMockCamera({
      name: 'EZVIZ Patrol Pro',
      description: 'Equipped with two lenses for simultaneous wide and close-up views.',
    })
  );
  assert.equal(twoLenses.tierId, 'dual-lens');
  assert.equal(twoLenses.bitrateMbps, 5.5);

  // 2. 4K / 8MP -> 4.5 Mbps (~48.6 GB/day)
  const h8c4k = detectCameraStorageProfile(findCatalogProduct('ezviz-h8c-pro-4k'));
  assert.equal(h8c4k.tierId, '4k-8mp');
  assert.equal(h8c4k.bitrateMbps, 4.5);
  assert.equal(h8c4k.detectedTierLabel, '4K / 8MP H.265');

  // 3. 3K / 5MP / 6MP / H80x -> 3.5 Mbps (~37.8 GB/day)
  const h8c5mp = detectCameraStorageProfile(findCatalogProduct('ezviz-h8c-pro-5mp'));
  assert.equal(h8c5mp.tierId, '3k-5mp-6mp');
  assert.equal(h8c5mp.bitrateMbps, 3.5);
  assert.equal(h8c5mp.detectedTierLabel, '3K / 5MP H.265');

  const h80xSingle = detectCameraStorageProfile(
    makeMockCamera({ name: 'EZVIZ H80x ColorX Outdoor Camera' })
  );
  assert.equal(h80xSingle.tierId, '3k-5mp-6mp');
  assert.equal(h80xSingle.bitrateMbps, 3.5);

  // 4. 2K / 2K+ / 3MP / 4MP / QHD -> 2.5 Mbps (~27.0 GB/day)
  const h8c3mp = detectCameraStorageProfile(findCatalogProduct('ezviz-h8c-pro-3mp'));
  assert.equal(h8c3mp.tierId, '2k-3mp-4mp');
  assert.equal(h8c3mp.bitrateMbps, 2.5);

  const hb8 = detectCameraStorageProfile(findCatalogProduct('ezviz-hb8-wirefree'));
  assert.equal(hb8.tierId, '2k-3mp-4mp');
  assert.equal(hb8.bitrateMbps, 2.5);

  const qhdCam = detectCameraStorageProfile(
    makeMockCamera({ name: 'EZVIZ C6W', shopifyTags: ['QHD', 'indoor'] })
  );
  assert.equal(qhdCam.tierId, '2k-3mp-4mp');
  assert.equal(qhdCam.bitrateMbps, 2.5);

  // 5. 1080p / 2MP / FHD or default fallback -> 1.5 Mbps (~16.2 GB/day)
  const h1c = detectCameraStorageProfile(findCatalogProduct('ezviz-h1c-1080p'));
  assert.equal(h1c.tierId, '1080p-2mp');
  assert.equal(h1c.bitrateMbps, 1.5);

  const genericFallback = detectCameraStorageProfile(
    makeMockCamera({ name: 'EZVIZ C6N Indoor Wi-Fi Camera' })
  );
  assert.equal(genericFallback.tierId, '1080p-2mp');
  assert.equal(genericFallback.bitrateMbps, 1.5);
});

test('detectCameraStorageProfile scans tags and descriptions without false-positive dual-band Wi-Fi matches', () => {
  const fromTags = detectCameraStorageProfile(
    makeMockCamera({
      name: 'EZVIZ Outdoor Pan Tilt',
      shopifyTags: ['outdoor', '4K', 'color-night'],
    })
  );
  assert.equal(fromTags.tierId, '4k-8mp');
  assert.equal(fromTags.bitrateMbps, 4.5);

  const fromDescriptionWithDualBandWifi = detectCameraStorageProfile(
    makeMockCamera({
      name: 'EZVIZ H6c Pro',
      description:
        'Features crisp 2K+ 4MP clarity, dual-band Wi-Fi connectivity, dual spotlights, and dual storage support.',
    })
  );
  assert.equal(fromDescriptionWithDualBandWifi.tierId, '2k-3mp-4mp');
  assert.equal(fromDescriptionWithDualBandWifi.bitrateMbps, 2.5);
  assert.equal(fromDescriptionWithDualBandWifi.isDualLens, false);
});

test('detectMaxSupportedCapacityGb respects 256GB vs 512GB camera slot limits', () => {
  const bm1 = findCatalogProduct('ezviz-bm1-baby-monitor');
  assert.equal(detectMaxSupportedCapacityGb(bm1), 256);

  const h8c4k = findCatalogProduct('ezviz-h8c-pro-4k');
  assert.equal(detectMaxSupportedCapacityGb(h8c4k), 512);
});

test('isCameraStorageCalculable excludes memory cards, accessories, sensors, and standalone solar panels', () => {
  const memoryCard = makeMockCamera({
    id: 'kingston-128gb',
    name: 'Kingston Canvas Select Plus 128GB microSDXC',
    category: 'memory-cards',
    categoryLabel: 'Memory Cards',
  });
  const sensor = makeMockCamera({
    id: 'ezviz-t1c',
    name: 'EZVIZ T1C PIR Motion Sensor',
    category: 'sensors',
    categoryLabel: 'Sensors',
  });
  const bracket = makeMockCamera({
    id: 'ezviz-bracket',
    name: 'EZVIZ Universal Wall Mount Bracket',
    shopifyProductType: 'Accessories',
  });
  const standaloneSolarPanel = makeMockCamera({
    id: 'ezviz-solar-panel-c',
    name: 'EZVIZ Solar Panel Type-C 4.2W',
    shopifyProductType: 'Accessories',
  });
  const solarCameraKit = makeMockCamera({
    id: 'ezviz-eb8-solar-kit',
    name: 'EZVIZ EB8 4G Camera with Solar Panel',
    category: 'solar-battery',
    shopifyProductType: 'Battery Cameras',
  });

  assert.equal(isCameraStorageCalculable(memoryCard), false);
  assert.equal(isCameraStorageCalculable(sensor), false);
  assert.equal(isCameraStorageCalculable(bracket), false);
  assert.equal(isCameraStorageCalculable(standaloneSolarPanel), false);
  assert.equal(isCameraStorageCalculable(solarCameraKit), true);
  assert.equal(isCameraStorageCalculable(findCatalogProduct('ezviz-h8c-pro-4k')), true);
  assert.equal(isCameraStorageCalculable(null), false);
});

test('calculateContinuousRecordingEstimate uses 90% usable storage and 3x Motion Detection multiplier', () => {
  assert.equal(USABLE_CAPACITY_RATIO, 0.9);

  // Verify strict monotonic increase across all 5 capacities
  const results = MEMORY_CARD_CAPACITIES.map((capacityGb) =>
    calculateContinuousRecordingEstimate({
      bitrateMbps: 2.5,
      capacityGb,
      maxSupportedCapacityGb: 512,
      recordingMode: 'continuous',
    })
  );

  for (let i = 1; i < results.length; i += 1) {
    assert.ok(
      results[i].totalDays > results[i - 1].totalDays,
      `Expected ${results[i].capacityGb}GB (${results[i].totalDays}d) > ${results[i - 1].capacityGb}GB (${results[i - 1].totalDays}d)`
    );
  }

  // 128GB * 0.90 = 115.2 GB usable; 2.5 Mbps * 10.8 = 27.0 GB/day -> 4.266... => 4.3 days
  const continuous128 = results.find((r) => r.capacityGb === 128)!;
  assert.equal(continuous128.usableCapacityGb, 115.2);
  assert.equal(continuous128.gbPerDay, 27.0);
  assert.equal(continuous128.totalDays, 4.3);

  // Motion Detection (Smart) multiplies estimated duration by 3x -> 12.8 days
  const motion128 = calculateContinuousRecordingEstimate({
    bitrateMbps: 2.5,
    capacityGb: 128,
    maxSupportedCapacityGb: 512,
    recordingMode: 'motion',
  });
  assert.equal(motion128.usableCapacityGb, 115.2);
  assert.equal(motion128.totalDays, 12.8);
  assert.equal(motion128.gbPerDay, 9.0);
  assert.ok(Math.abs(motion128.totalDays / continuous128.totalDays - 3) < 0.05);

  // Dual-Lens (5.5 Mbps) vs 1080p (1.5 Mbps) produce very different days on 128GB
  const dual128 = calculateContinuousRecordingEstimate({
    bitrateMbps: 5.5,
    capacityGb: 128,
  });
  const fhd128 = calculateContinuousRecordingEstimate({
    bitrateMbps: 1.5,
    capacityGb: 128,
  });
  assert.equal(dual128.gbPerDay, 59.4);
  assert.equal(dual128.totalDays, 1.9);
  assert.equal(fhd128.gbPerDay, 16.2);
  assert.equal(fhd128.totalDays, 7.1);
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
  assert.equal(presets.length, 5);

  const active = findCatalogProduct('ezviz-h8c-pro-4k');
  const merged = buildCalculatorCameraOptions(PRODUCTS, active);
  assert.equal(merged[0].id, active.id);
  assert.equal(merged[0].isAutoDetected, true);
  const ids = new Set(merged.map((m) => m.id));
  assert.equal(ids.size, merged.length);
});
