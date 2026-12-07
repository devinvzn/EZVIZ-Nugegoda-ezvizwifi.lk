import test from 'node:test';
import assert from 'node:assert/strict';
import { Product } from '../data/products';
import {
  formatOfferExcerpt,
  selectFeaturedOffers,
  splitOfferTitle,
  stepOfferIndex,
} from './featuredOfferLogic';

function makeProduct(overrides: Partial<Product>): Product {
  return {
    id: overrides.id ?? 'p-1',
    sku: overrides.sku ?? 'SKU-1',
    name: overrides.name ?? 'EZVIZ Camera',
    category: overrides.category ?? 'outdoor-ptz',
    categoryLabel: overrides.categoryLabel ?? 'Outdoor Pan & Tilt',
    shortSpec: overrides.shortSpec ?? '3K Pan & Tilt · Color Night Vision',
    tagline: overrides.tagline ?? 'Smart AI outdoor Wi-Fi security camera.',
    description:
      overrides.description ?? 'Smart AI outdoor Wi-Fi security camera with active defense.',
    basePrice: overrides.basePrice ?? 20000,
    compareAtPrice: overrides.compareAtPrice,
    image: overrides.image ?? 'https://cdn.shopify.com/sample.png',
    inStock: overrides.inStock ?? true,
    warranty: overrides.warranty ?? '2-Year EZVIZ Warranty',
    featuredRank: overrides.featuredRank ?? 10,
    installationEligible: overrides.installationEligible ?? true,
    variants: overrides.variants ?? [
      {
        id: 'v-1',
        label: 'Standard',
        priceDelta: 0,
        price: overrides.basePrice ?? 20000,
        compareAtPrice: overrides.compareAtPrice,
        availableForSale: overrides.inStock ?? true,
        note: 'In stock',
      },
    ],
    specs: overrides.specs ?? [],
    ...overrides,
  };
}

test('selectFeaturedOffers selects up to 3 in-stock discounted items sorted by highest savings percentage', () => {
  const catalog: Product[] = [
    makeProduct({
      id: 'oos-huge',
      name: 'EZVIZ Out of Stock Deal',
      basePrice: 10000,
      compareAtPrice: 30000, // 67% off, but out of stock!
      inStock: false,
    }),
    makeProduct({
      id: 'deal-10',
      name: 'EZVIZ C6N Indoor',
      basePrice: 9000,
      compareAtPrice: 10000, // 10% off
      inStock: true,
    }),
    makeProduct({
      id: 'deal-25',
      name: 'EZVIZ H8c Pro 3K',
      basePrice: 18000,
      compareAtPrice: 24000, // 25% off
      inStock: true,
    }),
    makeProduct({
      id: 'deal-17',
      name: 'EZVIZ H80x Dual 4K',
      basePrice: 29000,
      compareAtPrice: 35000, // 17% off
      inStock: true,
    }),
    makeProduct({
      id: 'deal-5',
      name: 'EZVIZ H3c Color',
      basePrice: 19000,
      compareAtPrice: 20000, // 5% off (4th — should be capped out)
      inStock: true,
    }),
  ];

  const offers = selectFeaturedOffers(catalog, 3);
  assert.equal(offers.length, 3);
  assert.deepEqual(
    offers.map((o) => o.product.id),
    ['deal-25', 'deal-17', 'deal-10']
  );
  assert.equal(offers[0].savingsPercent, 25);
  assert.equal(offers[0].kokoInstallmentLkr, 6000);
  assert.equal(offers[0].kokoInstallmentFormatted, 'Rs. 6,000');
  assert.equal(offers[0].isDiscounted, true);
  assert.equal(offers[1].savingsPercent, 17);
});

test('selectFeaturedOffers falls back to flagship in-stock camera (H8c Pro / H80x) when no items have compareAtPrice', () => {
  const catalog: Product[] = [
    makeProduct({
      id: 'sd-card',
      name: 'Kingston 64GB SD Card',
      category: 'nvr-storage',
      basePrice: 2500,
      inStock: true,
      featuredRank: 1,
    }),
    makeProduct({
      id: 'h80x-flagship',
      name: 'EZVIZ H80x Dual 4K',
      category: 'dual-bullet',
      basePrice: 34500,
      inStock: true,
      featuredRank: 5,
    }),
    makeProduct({
      id: 'h8c-pro-flagship',
      name: 'EZVIZ H8c Pro 3K',
      category: 'outdoor-ptz',
      basePrice: 24500,
      inStock: true,
      featuredRank: 8,
    }),
  ];

  const offers = selectFeaturedOffers(catalog, 3);
  assert.equal(offers.length, 1);
  assert.equal(offers[0].product.id, 'h8c-pro-flagship');
  assert.equal(offers[0].isDiscounted, false);
  assert.equal(offers[0].savingsPercent, null);
  assert.equal(offers[0].kokoInstallmentFormatted, 'Rs. 8,167');
});

test('splitOfferTitle creates clean two-tone editorial serif pairs', () => {
  assert.deepEqual(splitOfferTitle('EZVIZ H8c Pro 3K Outdoor Camera'), {
    primary: 'EZVIZ H8c Pro',
    secondary: '3K Outdoor Camera',
  });
  assert.deepEqual(splitOfferTitle('EZVIZ H80x Dual – ColorX Night Vision'), {
    primary: 'EZVIZ H80x Dual',
    secondary: 'ColorX Night Vision',
  });
});

test('formatOfferExcerpt strips HTML and never exposes COD references', () => {
  const p = makeProduct({
    tagline: '<p>2K+ pan-and-tilt camera with islandwide COD and fast setup.</p>',
  });
  const excerpt = formatOfferExcerpt(p);
  assert.equal(/cod|cash on delivery/i.test(excerpt), false);
  assert.equal(excerpt.includes('<p>'), false);
});

test('stepOfferIndex wraps circularly across carousel slides', () => {
  assert.equal(stepOfferIndex(0, 3, 1), 1);
  assert.equal(stepOfferIndex(2, 3, 1), 0);
  assert.equal(stepOfferIndex(0, 3, -1), 2);
  assert.equal(stepOfferIndex(0, 1, 1), 0);
});
