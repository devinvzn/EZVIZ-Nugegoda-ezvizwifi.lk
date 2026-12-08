import test from 'node:test';
import assert from 'node:assert/strict';
import { Product } from '../data/products';
import {
  HEADER_CATEGORY_ITEMS,
  searchHeaderProducts,
} from './headerNavLogic';
import { mapProductCategoryToShopFilter } from './shopLogic';

function makeProduct(overrides: Partial<Product>): Product {
  return {
    id: overrides.id ?? 'p-1',
    sku: overrides.sku ?? 'CS-H8C',
    name: overrides.name ?? 'EZVIZ H8c Pro 3K',
    category: overrides.category ?? 'outdoor-ptz',
    categoryLabel: overrides.categoryLabel ?? 'Outdoor Pan & Tilt',
    shortSpec: overrides.shortSpec ?? '3K Pan & Tilt',
    tagline: overrides.tagline ?? 'Smart outdoor Wi-Fi security camera.',
    description: overrides.description ?? 'Smart outdoor Wi-Fi camera.',
    basePrice: overrides.basePrice ?? 24500,
    image: overrides.image ?? 'https://cdn.shopify.com/h8c.png',
    inStock: overrides.inStock ?? true,
    warranty: overrides.warranty ?? '2-Year EZVIZ Warranty',
    featuredRank: overrides.featuredRank ?? 10,
    installationEligible: overrides.installationEligible ?? true,
    variants: overrides.variants ?? [],
    specs: overrides.specs ?? [],
    ...overrides,
  };
}

test('HEADER_CATEGORY_ITEMS contains all 11 EZVIZ catalog categories including Memory Cards and maps uniquely to Shop filters', () => {
  assert.equal(HEADER_CATEGORY_ITEMS.length, 11);
  assert.deepEqual(
    HEADER_CATEGORY_ITEMS.map((c) => c.label),
    [
      'All Products',
      'Outdoor Cameras',
      'Indoor Cameras',
      'Dual-Lens',
      'Battery & 4G',
      'Smart Entry',
      'Smart Cleaning',
      'Smart Home',
      'Sensors',
      'Memory Cards',
      'NVR & Accessories',
    ]
  );

  // Every header category maps uniquely onto the 11 Shop filter tabs
  const mappedShopFilters = HEADER_CATEGORY_ITEMS.map((item) =>
    mapProductCategoryToShopFilter(item.category)
  );
  assert.equal(new Set(mappedShopFilters).size, 11);
});

test('searchHeaderProducts matches live Shopify products by title and model SKU and ranks exact/prefix matches first', () => {
  const catalog: Product[] = [
    makeProduct({
      id: 'h8c-pro',
      name: 'EZVIZ H8c Pro 3K Outdoor Camera',
      sku: 'CS-H8C-PRO-3K',
      basePrice: 24500,
      inStock: true,
    }),
    makeProduct({
      id: 'hp7',
      name: 'VIDEO PHONE HP7 (3MP)',
      sku: 'CS-HP7-3MP',
      category: 'smart-locks',
      basePrice: 44098,
      inStock: true,
    }),
    makeProduct({
      id: 'h80x',
      name: 'EZVIZ H80x Dual 4K',
      sku: 'CS-H80X-4K',
      category: 'dual-bullet',
      basePrice: 36500,
      inStock: true,
    }),
    makeProduct({
      id: 'oos-h8c',
      name: 'H8c 2MP Legacy',
      sku: 'CS-H8C-2MP',
      basePrice: 14500,
      inStock: false,
    }),
  ];

  // Search by model number
  const byModel = searchHeaderProducts(catalog, 'CS-HP7');
  assert.equal(byModel.length, 1);
  assert.equal(byModel[0].id, 'hp7');

  // Search by title + multi-token
  const byTitle = searchHeaderProducts(catalog, 'H8c Pro');
  assert.equal(byTitle.length, 1);
  assert.equal(byTitle[0].id, 'h8c-pro');

  // Empty query returns up to 4 curated in-stock suggestions (excluding out-of-stock)
  const suggestions = searchHeaderProducts(catalog, '');
  assert.equal(suggestions.length, 3);
  assert.equal(
    suggestions.some((p) => p.id === 'oos-h8c'),
    false
  );
});
