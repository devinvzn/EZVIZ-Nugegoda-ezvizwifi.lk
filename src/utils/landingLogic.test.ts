import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADVANTAGE_CARDS,
  getAdvantagePair,
  getShowcaseProductHref,
  getVisibleReviewWindow,
  INTERACTIVE_FEATURES,
  isAccessoryOrStorageProduct,
  LUXURY_BUYER_REVIEWS,
  resolveShowcaseProduct,
  SPOTLIGHT_MATCHERS,
  stepCircularIndex,
  validateNewsletterEmail,
} from './landingLogic';
import { Product, ProductCategory } from '../data/products';

function makeShopifyProduct(overrides: {
  handle: string;
  name: string;
  category: ProductCategory;
  productType?: string;
  price?: number;
  inStock?: boolean;
}): Product {
  return {
    id: `shopify-${overrides.handle}`,
    sku: `SHOP-${overrides.handle.toUpperCase()}`,
    name: overrides.name,
    category: overrides.category,
    categoryLabel: overrides.productType ?? 'EZVIZ Security',
    shopifyProductType: overrides.productType,
    shortSpec: overrides.productType ?? 'EZVIZ Security',
    tagline: overrides.name,
    description: overrides.name,
    basePrice: overrides.price ?? 15000,
    image: `https://cdn.shopify.com/${overrides.handle}.png`,
    inStock: overrides.inStock ?? true,
    warranty: '2-Year Local Warranty',
    featuredRank: 1,
    installationEligible: overrides.category !== 'nvr-storage',
    variants: [],
    specs: [],
    shopifyHandle: overrides.handle,
    shopifySynced: true,
  };
}

const REALISTIC_SHOPIFY_CATALOG: Product[] = [
  // products[0] mirrors the live store where Kingston 64GB MicroSD is first
  makeShopifyProduct({
    handle: 'memory-kingston-original-64gb-micro-sd-100mb-s',
    name: 'MEMORY KINGSTON ORIGINAL 64GB MICRO SD 100MB/S',
    category: 'nvr-storage',
    productType: 'Accessories',
    price: 7000,
    inStock: false,
  }),
  makeShopifyProduct({
    handle: 'x6-16w-4g',
    name: 'X6-16W 4G',
    category: 'nvr-storage',
    productType: 'EZVIZ NVR',
    price: 64169,
    inStock: false,
  }),
  makeShopifyProduct({
    handle: 'h8c-pro-8mp',
    name: 'H8C PRO (8MP)',
    category: 'outdoor-ptz',
    productType: 'Outdoor PT Camera',
    price: 21414,
    inStock: false,
  }),
  makeShopifyProduct({
    handle: 'h8c-pro-5mp',
    name: 'H8C PRO (5MP)',
    category: 'outdoor-ptz',
    productType: 'Outdoor PT Camera',
    price: 17086,
    inStock: false,
  }),
  makeShopifyProduct({
    handle: 'h8c-pro-3mp',
    name: 'H8C PRO (3MP)',
    category: 'outdoor-ptz',
    productType: 'Outdoor PT Camera',
    price: 14095,
    inStock: true,
  }),
  makeShopifyProduct({
    handle: 'h80x',
    name: 'H80X',
    category: 'dual-bullet',
    productType: 'Dual Lens PT Camera',
    price: 26673,
    inStock: true,
  }),
  makeShopifyProduct({
    handle: 'h90-5mp-5mp',
    name: 'H90 (5MP+5MP)',
    category: 'dual-bullet',
    productType: 'Dual Lens PT Camera',
    price: 28290,
    inStock: false,
  }),
  makeShopifyProduct({
    handle: 'h9c-3mp-3mp',
    name: 'H9C (3MP+3MP)',
    category: 'dual-bullet',
    productType: 'Dual Lens PT Camera',
    price: 21144,
    inStock: true,
  }),
  makeShopifyProduct({
    handle: 'eb5-4k-black',
    name: 'EB5 4K Black',
    category: 'solar-battery',
    productType: 'Battery & Solar PT Camera',
    price: 41466,
    inStock: false,
  }),
  makeShopifyProduct({
    handle: 'hb8c-sp-6mp-4g-wifi',
    name: 'HB8c/SP 6MP 4G+WIFI',
    category: 'solar-battery',
    productType: 'Battery & Solar PT Camera',
    price: 36521,
    inStock: true,
  }),
];

test('stepCircularIndex wraps positively and negatively without out-of-bounds', () => {
  assert.equal(stepCircularIndex(0, 1, 5), 1);
  assert.equal(stepCircularIndex(4, 1, 5), 0);
  assert.equal(stepCircularIndex(0, -1, 5), 4);
  assert.equal(stepCircularIndex(1, -3, 5), 3);
  assert.equal(stepCircularIndex(2, 1, 0), 0);
});

test('getAdvantagePair returns distinct 2-card pairs and wraps circularly', () => {
  const firstPair = getAdvantagePair(0, ADVANTAGE_CARDS);
  assert.equal(firstPair.length, 2);
  assert.equal(firstPair[0].id, 'panoramic-360');
  assert.equal(firstPair[1].id, 'color-night-ai');

  const secondPair = getAdvantagePair(1, ADVANTAGE_CARDS);
  assert.equal(secondPair[0].id, 'solar-24-7');
  assert.equal(secondPair[1].id, 'active-defense');

  // Wrapping around slide 2 returns slide 0
  const wrappedPair = getAdvantagePair(2, ADVANTAGE_CARDS);
  assert.equal(wrappedPair[0].id, firstPair[0].id);
  assert.equal(wrappedPair[1].id, firstPair[1].id);
});

test('getVisibleReviewWindow returns left, center, right circular neighbors', () => {
  const win0 = getVisibleReviewWindow(0, LUXURY_BUYER_REVIEWS);
  assert.ok(win0);
  assert.equal(win0.center.index, 0);
  assert.equal(win0.left.index, LUXURY_BUYER_REVIEWS.length - 1);
  assert.equal(win0.right.index, 1);

  const win1 = getVisibleReviewWindow(1, LUXURY_BUYER_REVIEWS);
  assert.ok(win1);
  assert.equal(win1.left.index, 0);
  assert.equal(win1.center.index, 1);
  assert.equal(win1.right.index, 2);
});

test('validateNewsletterEmail rejects blank/invalid addresses and normalizes valid emails', () => {
  const emptyRes = validateNewsletterEmail('   ');
  assert.equal(emptyRes.valid, false);
  assert.ok(emptyRes.error);

  const badRes = validateNewsletterEmail('not-an-email');
  assert.equal(badRes.valid, false);
  assert.ok(badRes.error);

  const okRes = validateNewsletterEmail('  Buyer@EZVIZWifi.LK ');
  assert.equal(okRes.valid, true);
  assert.equal(okRes.normalizedEmail, 'buyer@ezvizwifi.lk');
  assert.equal(okRes.error, undefined);
});

test('interactive features dataset contains the 4 required tabs starting with Video Clarity', () => {
  assert.deepEqual(
    INTERACTIVE_FEATURES.map((f) => f.label),
    ['Video Clarity', 'Night Vision', 'Weatherproof', 'Smart Connectivity']
  );
});

test('isAccessoryOrStorageProduct filters out memory cards and NVRs while preserving cameras', () => {
  assert.equal(isAccessoryOrStorageProduct(REALISTIC_SHOPIFY_CATALOG[0]), true);
  assert.equal(isAccessoryOrStorageProduct(REALISTIC_SHOPIFY_CATALOG[1]), true);
  assert.equal(isAccessoryOrStorageProduct(REALISTIC_SHOPIFY_CATALOG[2]), false);
  assert.equal(isAccessoryOrStorageProduct(REALISTIC_SHOPIFY_CATALOG[5]), false);
});

test('resolveShowcaseProduct resolves every Advantage card, Feature tab, and Spotlight slot to live Shopify cameras (never memory card)', () => {
  const advExpected: Record<string, string> = {
    'panoramic-360': 'h8c-pro-8mp',
    'color-night-ai': 'h90-5mp-5mp',
    'solar-24-7': 'eb5-4k-black',
    'active-defense': 'h8c-pro-5mp',
  };
  for (const card of ADVANTAGE_CARDS) {
    const resolved = resolveShowcaseProduct(REALISTIC_SHOPIFY_CATALOG, {
      preferredHandles: card.preferredHandles,
      matchKeywords: card.matchKeywords,
      fallbackCategories: [card.fallbackCategory],
    });
    assert.ok(resolved, `Expected match for advantage card ${card.id}`);
    assert.equal(resolved?.shopifyHandle, advExpected[card.id]);
    assert.notEqual(
      resolved?.shopifyHandle,
      'memory-kingston-original-64gb-micro-sd-100mb-s'
    );
  }

  const featureExpected: Record<string, string> = {
    'video-clarity': 'h8c-pro-8mp',
    'night-vision': 'h80x',
    weatherproof: 'h90-5mp-5mp',
    'smart-connectivity': 'eb5-4k-black',
  };
  for (const tab of INTERACTIVE_FEATURES) {
    const resolved = resolveShowcaseProduct(REALISTIC_SHOPIFY_CATALOG, {
      preferredHandles: tab.preferredHandles,
      matchKeywords: tab.matchKeywords,
      fallbackCategories: [tab.fallbackCategory],
    });
    assert.ok(resolved, `Expected match for feature tab ${tab.id}`);
    assert.equal(resolved?.shopifyHandle, featureExpected[tab.id]);
  }

  const dualSpotlight = resolveShowcaseProduct(
    REALISTIC_SHOPIFY_CATALOG,
    SPOTLIGHT_MATCHERS.dualLens
  );
  const panTiltSpotlight = resolveShowcaseProduct(
    REALISTIC_SHOPIFY_CATALOG,
    SPOTLIGHT_MATCHERS.panTilt
  );
  assert.equal(dualSpotlight?.shopifyHandle, 'h90-5mp-5mp');
  assert.equal(panTiltSpotlight?.shopifyHandle, 'h8c-pro-8mp');
});

test('resolveShowcaseProduct never falls back to memory card when no camera matches', () => {
  const memoryOnlyCatalog = [REALISTIC_SHOPIFY_CATALOG[0], REALISTIC_SHOPIFY_CATALOG[1]];
  const resolved = resolveShowcaseProduct(memoryOnlyCatalog, {
    preferredHandles: ['h8c-pro-8mp'],
    matchKeywords: ['h8c pro 8mp', '4g'],
    fallbackCategories: ['outdoor-ptz'],
  });
  assert.equal(resolved, null);
  assert.equal(
    getShowcaseProductHref(resolved, 'outdoor-ptz'),
    '#/products?category=outdoor-ptz'
  );
  assert.equal(
    getShowcaseProductHref(REALISTIC_SHOPIFY_CATALOG[2], 'outdoor-ptz'),
    '#/products/h8c-pro-8mp'
  );
});
