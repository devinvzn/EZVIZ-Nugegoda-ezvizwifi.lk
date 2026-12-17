import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeHeroProgressRatio,
  findMatchingShopifyProductForSlide,
  getHeroPriceDisplayState,
  HERO_AUTOPLAY_INTERVAL_MS,
  HeroCameraSlide,
  resolveHeroSlide,
  stepHeroSlideIndex,
} from './heroShowcaseLogic';
import { Product } from '../data/products';

const MOCK_ACCENT = {
  id: 'cyan' as const,
  topLeftGlow: 'rgba(34, 211, 238, 0.2)',
  topRightGlow: 'rgba(59, 130, 246, 0.2)',
  centerAura: 'rgba(56, 189, 248, 0.24)',
  connectorStart: '#67E8F9',
  connectorMid: '#E0F2FE',
  ringBorder: 'rgba(103, 232, 249, 0.85)',
  ringGlow: 'rgba(34, 211, 238, 0.95)',
  progressFill: 'linear-gradient(90deg, #22D3EE 0%, #67E8F9 100%)',
  progressGlow: 'rgba(34, 211, 238, 0.75)',
  labelText: '#67E8F9',
};

const SAMPLE_SLIDE: HeroCameraSlide = {
  id: 'h9c-pro-3k',
  word: 'Protected',
  model: 'EZVIZ H9c Pro 3K',
  tagline: 'Dual-Lens 360° Smart Outdoor Security',
  fallbackPrice: 24500,
  image: new URL('../assets/images/official/h9c-dual-3k.png', import.meta.url).href,
  handle: 'ezviz-h9c-pro-3k',
  matchKeywords: ['h9c pro 3k', 'h9c 3k', 'h9c'],
  accent: MOCK_ACCENT,
};

const MOCK_LIVE_PRODUCTS: Product[] = [
  {
    id: 'shopify-h9c-3k',
    sku: 'CS-H9C-3K',
    name: 'EZVIZ H9c 3K Dual Lens Pan & Tilt Camera',
    category: 'dual-bullet',
    categoryLabel: 'Dual-Lens',
    shortSpec: '3K Dual-Lens',
    tagline: 'Dual-lens outdoor tracking',
    description: 'Live Shopify listing',
    basePrice: 26900,
    image: 'https://cdn.shopify.com/h9c.png',
    inStock: true,
    warranty: '2-Year Local Warranty',
    featuredRank: 1,
    installationEligible: true,
    variants: [],
    specs: [],
    shopifyHandle: 'ezviz-h9c-3k-dual',
    shopifySynced: true,
  },
];

test('stepHeroSlideIndex wraps circularly both forward and backward', () => {
  assert.equal(stepHeroSlideIndex(0, 1, 4), 1);
  assert.equal(stepHeroSlideIndex(3, 1, 4), 0);
  assert.equal(stepHeroSlideIndex(0, -1, 4), 3);
  assert.equal(stepHeroSlideIndex(2, -1, 4), 1);
  assert.equal(stepHeroSlideIndex(0, 1, 0), 0);
});

test('computeHeroProgressRatio clamps elapsed progress cleanly within 0..1 for 6s autoplay', () => {
  assert.equal(HERO_AUTOPLAY_INTERVAL_MS, 6000);
  assert.equal(computeHeroProgressRatio(-200, 6000), 0);
  assert.equal(computeHeroProgressRatio(0, 6000), 0);
  assert.equal(computeHeroProgressRatio(3000, 6000), 0.5);
  assert.equal(computeHeroProgressRatio(7200, 6000), 1);
});

test('resolveHeroSlide syncs live Shopify LKR price and handle when matched, and falls back cleanly otherwise', () => {
  const matched = findMatchingShopifyProductForSlide(
    SAMPLE_SLIDE,
    MOCK_LIVE_PRODUCTS
  );
  assert.ok(matched);
  assert.equal(matched?.shopifyHandle, 'ezviz-h9c-3k-dual');

  const resolvedLive = resolveHeroSlide(SAMPLE_SLIDE, MOCK_LIVE_PRODUCTS);
  assert.equal(resolvedLive.displayPrice, 26900);
  assert.equal(resolvedLive.targetHandle, 'ezviz-h9c-3k-dual');
  assert.equal(resolvedLive.isLiveShopifyPrice, true);
  assert.equal(resolvedLive.displayImage, SAMPLE_SLIDE.image);

  const resolvedFallback = resolveHeroSlide(SAMPLE_SLIDE, []);
  assert.equal(resolvedFallback.displayPrice, 24500);
  assert.equal(resolvedFallback.targetHandle, 'ezviz-h9c-pro-3k');
  assert.equal(resolvedFallback.isLiveShopifyPrice, false);
});

test('findMatchingShopifyProductForSlide excludes NVRs and memory cards even on broad 4G keywords', () => {
  const slide4g: HeroCameraSlide = {
    ...SAMPLE_SLIDE,
    id: 'ezviz-eb8-4g',
    model: 'EZVIZ EB8 4G',
    handle: 'ezviz-eb8-4g',
    matchKeywords: ['eb8 4g', 'hb8c sp 6mp 4g', '4g'],
  };
  const productsWithNvrFirst: Product[] = [
    {
      ...MOCK_LIVE_PRODUCTS[0],
      id: 'shopify-x6-16w-4g',
      name: 'X6-16W 4G',
      category: 'nvr-storage',
      shopifyProductType: 'EZVIZ NVR',
      shopifyHandle: 'x6-16w-4g',
    },
    {
      ...MOCK_LIVE_PRODUCTS[0],
      id: 'shopify-hb8c-sp-6mp-4g-wifi',
      name: 'HB8c/SP 6MP 4G+WIFI',
      category: 'solar-battery',
      shopifyProductType: 'Battery & Solar PT Camera',
      shopifyHandle: 'hb8c-sp-6mp-4g-wifi',
    },
  ];
  const matched = findMatchingShopifyProductForSlide(slide4g, productsWithNvrFirst);
  assert.equal(matched?.shopifyHandle, 'hb8c-sp-6mp-4g-wifi');
});

test('getHeroPriceDisplayState suppresses fallback price while Shopify catalog is loading', () => {
  assert.equal(
    getHeroPriceDisplayState({ isLoading: true, isLiveShopifyPrice: false }),
    'loading'
  );
  assert.equal(
    getHeroPriceDisplayState({ isLoading: true, isLiveShopifyPrice: true }),
    'live'
  );
  assert.equal(
    getHeroPriceDisplayState({ isLoading: false, isLiveShopifyPrice: true }),
    'live'
  );
  assert.equal(
    getHeroPriceDisplayState({ isLoading: false, isLiveShopifyPrice: false }),
    'fallback'
  );
});
