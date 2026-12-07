import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS, Product } from '../data/products';
import {
  extractQuickSpecs,
  filterAndSortShopProducts,
  formatShopRs,
  getShopCategoryTag,
  isProductAvailable,
  mapProductCategoryToShopFilter,
  mapShopFilterToProductCategory,
  matchesShopCategory,
  paginateShopProducts,
  SHOP_FILTER_TABS,
} from './shopLogic';

test('formatShopRs formats Sri Lankan Rupee amounts cleanly', () => {
  assert.equal(formatShopRs(24500), 'Rs. 24,500');
  assert.equal(formatShopRs(17020), 'Rs. 17,020');
  assert.equal(formatShopRs(-100), 'Rs. 0');
});

test('SHOP_FILTER_TABS defines all 10 EZVIZ catalog categories starting with All Products and round-trips cleanly', () => {
  assert.deepEqual(
    SHOP_FILTER_TABS.map((t) => t.label),
    [
      'All Products',
      'Outdoor',
      'Indoor',
      'Dual-Lens',
      'Battery & 4G',
      'Smart Entry',
      'Smart Cleaning',
      'Smart Home',
      'Sensors',
      'NVR & Accessories',
    ]
  );

  for (const tab of SHOP_FILTER_TABS) {
    const productCategory = mapShopFilterToProductCategory(tab.id);
    assert.equal(mapProductCategoryToShopFilter(productCategory), tab.id);
  }
  assert.equal(mapProductCategoryToShopFilter('poe-4g'), 'battery-4g');
  assert.equal(mapProductCategoryToShopFilter('doorbell'), 'smart-entry');
});

test('matchesShopCategory accurately filters Shopify products by productType, tags, collections, and model keywords', () => {
  const baseSample: Product = {
    ...PRODUCTS[0],
    category: 'outdoor-ptz',
    categoryLabel: 'Outdoor',
    shortSpec: 'EZVIZ',
    tagline: 'EZVIZ smart device',
    description: 'Genuine EZVIZ hardware',
    shopifyProductType: undefined,
    shopifyTags: undefined,
    shopifyCollections: undefined,
  };

  const smartEntryLock: Product = {
    ...baseSample,
    id: 'shopify-dl05',
    name: 'EZVIZ DL05 Smart Fingerprint Lock',
    category: 'smart-locks',
    shopifyProductType: 'Smart Entry',
    shopifyTags: ['smart-lock', 'smart-entry'],
  };
  const smartVacuum: Product = {
    ...baseSample,
    id: 'shopify-re4-plus',
    name: 'EZVIZ RE4 Plus Robot Vacuum & Mop',
    category: 'smart-cleaning',
    shopifyCollections: [{ handle: 'smart-cleaning', title: 'Smart Cleaning' }],
  };
  const smartHomePlug: Product = {
    ...baseSample,
    id: 'shopify-t30',
    name: 'EZVIZ T30 Smart Wi-Fi Plug',
    category: 'smart-home',
    shopifyTags: ['Smart Home'],
  };
  const motionSensor: Product = {
    ...baseSample,
    id: 'shopify-t1c',
    name: 'EZVIZ T1C PIR Motion Sensor',
    category: 'sensors',
    shopifyProductType: 'Sensors',
  };
  const nvrBox: Product = {
    ...baseSample,
    id: 'shopify-x6-16w',
    name: 'EZVIZ X6-16W 4G NVR',
    category: 'nvr-storage',
    shopifyProductType: 'NVR',
  };

  assert.equal(matchesShopCategory(smartEntryLock, 'smart-entry'), true);
  assert.equal(matchesShopCategory(smartEntryLock, 'outdoor'), false);

  assert.equal(matchesShopCategory(smartVacuum, 'smart-cleaning'), true);
  assert.equal(matchesShopCategory(smartVacuum, 'indoor'), false);

  assert.equal(matchesShopCategory(smartHomePlug, 'smart-home'), true);
  assert.equal(matchesShopCategory(smartHomePlug, 'sensors'), false);

  assert.equal(matchesShopCategory(motionSensor, 'sensors'), true);
  assert.equal(matchesShopCategory(motionSensor, 'smart-entry'), false);

  assert.equal(matchesShopCategory(nvrBox, 'nvr-accessories'), true);
  assert.equal(matchesShopCategory(nvrBox, 'battery-4g'), false);
  assert.equal(matchesShopCategory(nvrBox, 'all'), true);
});

test('filterAndSortShopProducts filters by category, search query, and sorts including Newest', () => {
  const dualOnly = filterAndSortShopProducts(PRODUCTS, {
    filter: 'dual-lens',
    query: '',
    sort: 'featured',
  });
  assert.ok(dualOnly.length > 0);
  assert.ok(
    dualOnly.some((p) => p.name.toLowerCase().includes('h9c'))
  );

  const searchH8c = filterAndSortShopProducts(PRODUCTS, {
    filter: 'all',
    query: 'H8c Pro',
    sort: 'price-asc',
  });
  assert.ok(searchH8c.length >= 2);
  for (let i = 1; i < searchH8c.length; i += 1) {
    const prev = searchH8c[i - 1].basePrice || Number.MAX_SAFE_INTEGER;
    const curr = searchH8c[i].basePrice || Number.MAX_SAFE_INTEGER;
    assert.ok(prev <= curr);
  }

  const datedSamples: Product[] = [
    { ...PRODUCTS[0], id: 'old', createdAt: '2025-01-10T00:00:00Z' },
    { ...PRODUCTS[1], id: 'new', createdAt: '2026-11-20T00:00:00Z' },
  ];
  const newestFirst = filterAndSortShopProducts(datedSamples, {
    filter: 'all',
    query: '',
    sort: 'newest',
  });
  assert.equal(newestFirst[0].id, 'new');
});

test('isProductAvailable reflects Shopify availableForSale / inStock and price > 0', () => {
  assert.equal(
    isProductAvailable({ ...PRODUCTS[0], inStock: true, basePrice: 17020 }),
    true
  );
  assert.equal(
    isProductAvailable({ ...PRODUCTS[0], inStock: false, basePrice: 17020 }),
    false
  );
  assert.equal(
    isProductAvailable({ ...PRODUCTS[0], inStock: true, basePrice: 0 }),
    false
  );
});

test('extractQuickSpecs and getShopCategoryTag return clean uppercase tags and max 3 quick specs', () => {
  const h9c = PRODUCTS.find((p) => p.id.includes('h9c')) ?? PRODUCTS[0];
  const specs = extractQuickSpecs(h9c);
  assert.ok(specs.length >= 2 && specs.length <= 3);
  assert.equal(getShopCategoryTag(h9c), 'DUAL-LENS OUTDOOR');
});

test('paginateShopProducts slices smoothly and computes remaining items accurately', () => {
  const page1 = paginateShopProducts(PRODUCTS, 12);
  assert.equal(page1.visible.length, 12);
  assert.equal(page1.hasMore, PRODUCTS.length > 12);
  assert.equal(page1.remainingCount, Math.max(0, PRODUCTS.length - 12));

  const allLoaded = paginateShopProducts(PRODUCTS, PRODUCTS.length + 12);
  assert.equal(allLoaded.visible.length, PRODUCTS.length);
  assert.equal(allLoaded.hasMore, false);
  assert.equal(allLoaded.remainingCount, 0);
});
