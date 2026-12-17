import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS, Product } from '../data/products';
import {
  DEFAULT_SHOP_SORT,
  extractQuickSpecs,
  filterAndSortShopProducts,
  formatShopRs,
  getShopCategorySectionMeta,
  getShopCategoryTag,
  getShopEffectivePrice,
  groupShopProductsByCategory,
  isMemoryCardProduct,
  isProductAvailable,
  mapProductCategoryToShopFilter,
  mapShopFilterToProductCategory,
  matchesShopCategory,
  paginateShopProducts,
  resolvePrimaryShopCategory,
  SHOP_CATEGORY_SECTIONS,
  SHOP_FILTER_TABS,
  shouldTriggerCatalogFetchOnMount,
} from './shopLogic';

test('formatShopRs formats Sri Lankan Rupee amounts cleanly', () => {
  assert.equal(formatShopRs(24500), 'Rs. 24,500');
  assert.equal(formatShopRs(17020), 'Rs. 17,020');
  assert.equal(formatShopRs(-100), 'Rs. 0');
});

test('SHOP_FILTER_TABS defines all 11 EZVIZ catalog categories including Memory Cards and round-trips cleanly', () => {
  assert.deepEqual(
    SHOP_FILTER_TABS.map((t) => t.label),
    [
      'All Products',
      'Indoor',
      'Outdoor',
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

  for (const tab of SHOP_FILTER_TABS) {
    const productCategory = mapShopFilterToProductCategory(tab.id);
    assert.equal(mapProductCategoryToShopFilter(productCategory), tab.id);
  }
  assert.equal(mapProductCategoryToShopFilter('poe-4g'), 'battery-4g');
  assert.equal(mapProductCategoryToShopFilter('doorbell'), 'smart-entry');
  assert.equal(mapProductCategoryToShopFilter('memory-cards'), 'memory-cards');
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

test('isProductAvailable reflects Shopify availableForSale / inStock, price > 0, and variant stock', () => {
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
  assert.equal(
    isProductAvailable({
      ...PRODUCTS[0],
      inStock: true,
      basePrice: 17020,
      variants: [
        {
          id: 'v1',
          label: 'Default',
          priceDelta: 0,
          availableForSale: false,
          note: 'Out of stock',
        },
      ],
    }),
    false
  );
});

test('DEFAULT_SHOP_SORT is price-asc and filterAndSortShopProducts always pushes out-of-stock items to the bottom while sorting in-stock items lowest to highest price', () => {
  assert.equal(DEFAULT_SHOP_SORT, 'price-asc');

  const makeItem = (overrides: Partial<Product> & { id: string }): Product => ({
    ...PRODUCTS[0],
    variants: [
      {
        id: 'v1',
        label: 'Standard',
        priceDelta: 0,
        availableForSale: overrides.inStock ?? true,
        note: 'Standard unit',
      },
    ],
    compareAtPrice: undefined,
    createdAt: '2026-01-01T00:00:00Z',
    featuredRank: 10,
    ...overrides,
  });

  const mixedCatalog: Product[] = [
    makeItem({
      id: 'oos-cheapest',
      name: 'Cheap Out of Stock Camera',
      inStock: false,
      basePrice: 4500,
      featuredRank: 1,
      createdAt: '2026-12-05T00:00:00Z',
    }),
    makeItem({
      id: 'in-stock-premium',
      name: 'Flagship In Stock Camera',
      inStock: true,
      basePrice: 38500,
      featuredRank: 2,
      createdAt: '2026-06-01T00:00:00Z',
    }),
    makeItem({
      id: 'oos-zero-price',
      name: 'Coming Soon Camera',
      inStock: true,
      basePrice: 0,
      featuredRank: 3,
    }),
    makeItem({
      id: 'in-stock-budget',
      name: 'Budget In Stock Camera',
      inStock: true,
      basePrice: 9900,
      featuredRank: 5,
      createdAt: '2026-03-01T00:00:00Z',
    }),
    makeItem({
      id: 'in-stock-mid',
      name: 'Midrange In Stock Camera',
      inStock: true,
      basePrice: 18500,
      featuredRank: 4,
      createdAt: '2026-11-01T00:00:00Z',
    }),
    makeItem({
      id: 'oos-all-variants-sold',
      name: 'Variants Sold Out Camera',
      inStock: true,
      basePrice: 7500,
      featuredRank: 2,
      variants: [
        {
          id: 'v1',
          label: 'Standard',
          priceDelta: 0,
          availableForSale: false,
          note: 'Sold out',
        },
      ],
    }),
  ];

  // Default price-asc: all in-stock sorted lowest -> highest, then all out-of-stock at the bottom
  const asc = filterAndSortShopProducts(mixedCatalog, {
    filter: 'all',
    query: '',
    sort: DEFAULT_SHOP_SORT,
  });
  assert.deepEqual(
    asc.map((p) => p.id),
    [
      'in-stock-budget',
      'in-stock-mid',
      'in-stock-premium',
      'oos-cheapest',
      'oos-all-variants-sold',
      'oos-zero-price',
    ]
  );
  // Verify effective prices of in-stock items are strictly ascending
  const inStockSlice = asc.filter((p) => isProductAvailable(p));
  for (let i = 1; i < inStockSlice.length; i += 1) {
    assert.ok(
      getShopEffectivePrice(inStockSlice[i - 1]) <=
        getShopEffectivePrice(inStockSlice[i])
    );
  }

  // Price high-to-low STILL keeps out-of-stock items pushed to the bottom
  const desc = filterAndSortShopProducts(mixedCatalog, {
    filter: 'all',
    query: '',
    sort: 'price-desc',
  });
  assert.deepEqual(desc.slice(0, 3).map((p) => p.id), [
    'in-stock-premium',
    'in-stock-mid',
    'in-stock-budget',
  ]);
  assert.equal(isProductAvailable(desc[3]), false);
  assert.equal(isProductAvailable(desc[4]), false);
  assert.equal(isProductAvailable(desc[5]), false);

  // Featured & Newest STILL keep out-of-stock items pushed to the bottom
  const featured = filterAndSortShopProducts(mixedCatalog, {
    filter: 'all',
    query: '',
    sort: 'featured',
  });
  assert.deepEqual(featured.slice(0, 3).map((p) => p.id), [
    'in-stock-premium',
    'in-stock-mid',
    'in-stock-budget',
  ]);
  assert.equal(isProductAvailable(featured[3]), false);

  const newest = filterAndSortShopProducts(mixedCatalog, {
    filter: 'all',
    query: '',
    sort: 'newest',
  });
  assert.equal(newest[0].id, 'in-stock-mid');
  assert.equal(isProductAvailable(newest[3]), false);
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

test('groupShopProductsByCategory orders groups starting Indoor -> Outdoor -> Dual-Lens -> Battery & 4G with zero duplicates and in-stock prioritized within every group', () => {
  assert.deepEqual(
    SHOP_CATEGORY_SECTIONS.slice(0, 4).map((s) => s.id),
    ['indoor', 'outdoor', 'dual-lens', 'battery-4g']
  );
  assert.equal(getShopCategorySectionMeta('indoor').fullTitle, 'Indoor Cameras');

  const base = PRODUCTS[0];
  const make = (overrides: Partial<Product> & { id: string; name: string }): Product => ({
    ...base,
    sku: overrides.id.toUpperCase(),
    variants: [
      {
        id: `${overrides.id}-v1`,
        label: 'Standard',
        priceDelta: 0,
        availableForSale: overrides.inStock ?? true,
        note: 'Standard',
      },
    ],
    compareAtPrice: undefined,
    shopifyProductType: undefined,
    shopifyTags: undefined,
    shopifyCollections: undefined,
    shortSpec: 'EZVIZ Wi-Fi',
    tagline: 'EZVIZ Smart Device',
    description: 'Genuine EZVIZ hardware',
    ...overrides,
  });

  const sampleCatalog: Product[] = [
    make({
      id: 'outdoor-oos-cheap',
      name: 'EZVIZ H8c 1080p Outdoor Camera',
      category: 'outdoor-ptz',
      inStock: false,
      basePrice: 8000,
    }),
    make({
      id: 'outdoor-in-high',
      name: 'EZVIZ H8c Pro 4K Outdoor PTZ',
      category: 'outdoor-ptz',
      inStock: true,
      basePrice: 28000,
    }),
    make({
      id: 'outdoor-in-low',
      name: 'EZVIZ H3c 2K Outdoor Bullet',
      category: 'outdoor-ptz',
      inStock: true,
      basePrice: 14500,
    }),
    make({
      id: 'indoor-oos',
      name: 'EZVIZ C6N Indoor Camera',
      category: 'indoor',
      inStock: false,
      basePrice: 6500,
    }),
    make({
      id: 'indoor-in',
      name: 'EZVIZ H6c Pro 2K Indoor Pan & Tilt',
      category: 'indoor',
      shortSpec: '2K+ · microSD 512GB',
      inStock: true,
      basePrice: 11500,
    }),
    make({
      id: 'dual-in',
      name: 'EZVIZ H9c Dual-Lens 3K',
      category: 'dual-bullet',
      inStock: true,
      basePrice: 24500,
    }),
    make({
      id: 'battery-in',
      name: 'EZVIZ EB8 4G Battery Camera',
      category: 'poe-4g',
      inStock: true,
      basePrice: 39500,
    }),
    make({
      id: 'entry-in',
      name: 'EZVIZ HP7 Video Doorphone',
      category: 'doorbell',
      inStock: true,
      basePrice: 44098,
    }),
    make({
      id: 'mc-in',
      name: 'Kingston 128GB MicroSD Card',
      category: 'nvr-storage',
      inStock: true,
      basePrice: 3500,
    }),
    make({
      id: 'acc-in',
      name: 'EZVIZ Solar Panel Type-C',
      category: 'nvr-storage',
      inStock: true,
      basePrice: 9500,
    }),
  ];

  // Indoor camera mentioning microSD in shortSpec stays in Indoor, not Memory Cards or NVR & Accessories
  assert.equal(resolvePrimaryShopCategory(sampleCatalog[4]), 'indoor');

  const groups = groupShopProductsByCategory(sampleCatalog, {
    query: '',
    sort: DEFAULT_SHOP_SORT,
  });

  // Exact sequential order with empty groups (smart-cleaning, smart-home, sensors) omitted
  assert.deepEqual(
    groups.map((g) => g.meta.id),
    [
      'indoor',
      'outdoor',
      'dual-lens',
      'battery-4g',
      'smart-entry',
      'memory-cards',
      'nvr-accessories',
    ]
  );

  // Every product appears exactly once across all groups
  const flattenedIds = groups.flatMap((g) => g.products.map((p) => p.id));
  assert.equal(flattenedIds.length, sampleCatalog.length);
  assert.equal(new Set(flattenedIds).size, sampleCatalog.length);

  // Inside Indoor group: in-stock item appears ahead of cheaper out-of-stock item
  const indoorGroup = groups[0];
  assert.deepEqual(
    indoorGroup.products.map((p) => p.id),
    ['indoor-in', 'indoor-oos']
  );
  assert.equal(indoorGroup.inStockCount, 1);
  assert.equal(indoorGroup.outOfStockCount, 1);

  // Inside Outdoor group: in-stock items sorted lowest-to-highest, then out-of-stock at bottom
  const outdoorGroup = groups[1];
  assert.deepEqual(
    outdoorGroup.products.map((p) => p.id),
    ['outdoor-in-low', 'outdoor-in-high', 'outdoor-oos-cheap']
  );
  assert.equal(outdoorGroup.inStockCount, 2);
  assert.equal(outdoorGroup.outOfStockCount, 1);

  // Search query returns only groups with matching products
  const h8cGroups = groupShopProductsByCategory(sampleCatalog, {
    query: 'H8c',
    sort: 'price-desc',
  });
  assert.deepEqual(
    h8cGroups.map((g) => g.meta.id),
    ['outdoor']
  );
  assert.deepEqual(
    h8cGroups[0].products.map((p) => p.id),
    ['outdoor-in-high', 'outdoor-oos-cheap']
  );

  // Regression: single-lens H3C bullet camera with synthesized categoryLabel "Dual-Lens & Bullet" stays in Outdoor,
  // while Smoke Sensor and Home Gateway Controller land in Sensors / Smart Home even when Shopify maps them to nvr-storage
  const h3cBullet = make({
    id: 'h3c-2mp',
    name: 'H3C (2MP) COLOR',
    category: 'dual-bullet',
    categoryLabel: 'Dual-Lens & Bullet',
    shortSpec: 'Outdoor Bullet Camera',
    inStock: true,
    basePrice: 12000,
  });
  const smokeSensor = make({
    id: 'smoke-sensor',
    name: 'SMOKE SENSOR',
    category: 'nvr-storage',
    categoryLabel: 'NVR & Accessories',
    shortSpec: 'Smart Home Sensor',
    inStock: false,
    basePrice: 13020,
  });
  const homeGateway = make({
    id: 'home-gateway',
    name: 'Home Gateway Controller',
    category: 'nvr-storage',
    categoryLabel: 'NVR & Accessories',
    shortSpec: 'Smart Home Sensor',
    inStock: false,
    basePrice: 17400,
  });

  assert.equal(resolvePrimaryShopCategory(h3cBullet), 'outdoor');
  assert.equal(resolvePrimaryShopCategory(smokeSensor), 'sensors');
  assert.equal(resolvePrimaryShopCategory(homeGateway), 'smart-home');
});

test('isMemoryCardProduct isolates Kingston, Lexar, microSD, and Memory Cards collection/type/tag items from camera categories and generates storage quick specs', () => {
  const base = PRODUCTS[0];
  const make = (
    overrides: Partial<Product> & { id: string; name: string }
  ): Product => ({
    ...base,
    sku: overrides.id.toUpperCase(),
    category: 'outdoor-ptz',
    categoryLabel: 'Outdoor',
    shortSpec: '',
    tagline: '',
    description: 'High endurance CCTV storage.',
    shopifyProductType: undefined,
    shopifyTags: undefined,
    shopifyCollections: undefined,
    variants: [
      {
        id: `${overrides.id}-v1`,
        label: 'Standard',
        priceDelta: 0,
        availableForSale: overrides.inStock ?? true,
        note: 'Standard',
      },
    ],
    ...overrides,
  });

  const kingstonTitleOnly = make({
    id: 'kingston-64',
    name: 'MEMORY KINGSTON ORIGINAL 64GB MICRO SD 100MB/S',
    category: 'nvr-storage',
    basePrice: 3200,
    inStock: true,
  });
  const kingstonCanvas = make({
    id: 'kingston-canvas-128',
    name: 'Kingston Canvas Select Plus 128GB microSDXC UHS-I',
    category: 'memory-cards',
    basePrice: 4800,
    inStock: true,
  });
  const lexar633x = make({
    id: 'lexar-633x-128',
    name: 'Lexar High-Performance 633x 128GB microSDXC U3 V30',
    category: 'outdoor-ptz',
    basePrice: 4500,
    inStock: false,
  });
  const byCollection = make({
    id: 'collection-card',
    name: 'EZVIZ High Endurance 256GB',
    category: 'nvr-storage',
    shopifyCollections: [{ handle: 'memory-cards', title: 'Memory Cards' }],
    basePrice: 8900,
    inStock: true,
  });
  const byProductType = make({
    id: 'type-card',
    name: 'Storage Media 32GB Class 10',
    category: 'nvr-storage',
    shopifyProductType: 'Memory Cards',
    basePrice: 2100,
    inStock: true,
  });
  const byTag = make({
    id: 'tag-card',
    name: 'Surveillance 64GB Card',
    category: 'nvr-storage',
    shopifyTags: ['Memory Cards', 'microSDXC'],
    basePrice: 2900,
    inStock: true,
  });
  const cameraWithMicroSdDesc = make({
    id: 'cam-h8c',
    name: 'EZVIZ H8c Pro 3K Outdoor Pan & Tilt Camera',
    category: 'outdoor-ptz',
    shortSpec: '3K · Supports microSD up to 512GB',
    description: 'Supports Kingston or Lexar microSDXC memory card up to 512GB.',
    basePrice: 24500,
    inStock: true,
  });

  const allMemoryCards = [
    kingstonTitleOnly,
    kingstonCanvas,
    lexar633x,
    byCollection,
    byProductType,
    byTag,
  ];

  for (const card of allMemoryCards) {
    assert.equal(isMemoryCardProduct(card), true, `Expected ${card.id} to be a memory card`);
    assert.equal(resolvePrimaryShopCategory(card), 'memory-cards');
    assert.equal(matchesShopCategory(card, 'memory-cards'), true);
    assert.equal(matchesShopCategory(card, 'all'), true);
    // Must NEVER leak into camera or NVR categories
    assert.equal(matchesShopCategory(card, 'indoor'), false);
    assert.equal(matchesShopCategory(card, 'outdoor'), false);
    assert.equal(matchesShopCategory(card, 'dual-lens'), false);
    assert.equal(matchesShopCategory(card, 'battery-4g'), false);
    assert.equal(matchesShopCategory(card, 'nvr-accessories'), false);
    assert.equal(getShopCategoryTag(card), 'MEMORY CARDS');
  }

  // Camera mentioning microSD / Kingston in description must NOT be classified as memory card
  assert.equal(isMemoryCardProduct(cameraWithMicroSdDesc), false);
  assert.equal(matchesShopCategory(cameraWithMicroSdDesc, 'memory-cards'), false);
  assert.equal(resolvePrimaryShopCategory(cameraWithMicroSdDesc), 'outdoor');

  // Grouped ordering prioritizes in-stock memory cards lowest->highest and pushes out-of-stock Lexar to bottom
  const groups = groupShopProductsByCategory(
    [lexar633x, kingstonCanvas, kingstonTitleOnly, cameraWithMicroSdDesc],
    { query: '', sort: DEFAULT_SHOP_SORT }
  );
  const mcGroup = groups.find((g) => g.meta.id === 'memory-cards');
  assert.ok(mcGroup);
  assert.deepEqual(
    mcGroup.products.map((p) => p.id),
    ['kingston-64', 'kingston-canvas-128', 'lexar-633x-128']
  );
  assert.equal(mcGroup.inStockCount, 2);
  assert.equal(mcGroup.outOfStockCount, 1);

  // Quick specs for memory cards reflect capacity & speed, never bogus camera tags like 4G LTE / Wire-Free Solar
  const kingstonSpecs = extractQuickSpecs(kingstonTitleOnly);
  assert.ok(kingstonSpecs.includes('64GB'));
  assert.ok(kingstonSpecs.includes('100MB/s'));
  assert.equal(kingstonSpecs.some((s) => /\b4g\b|solar|\bai\b/i.test(s)), false);

  const lexarSpecs = extractQuickSpecs(lexar633x);
  assert.ok(lexarSpecs.includes('128GB'));
  assert.ok(lexarSpecs.includes('633x High-Speed'));
});

test('shouldTriggerCatalogFetchOnMount triggers only when empty, idle, and not yet attempted for the route', () => {
  assert.equal(
    shouldTriggerCatalogFetchOnMount({
      productCount: 0,
      isLoading: false,
      hasAttemptedForRoute: false,
    }),
    true
  );
  assert.equal(
    shouldTriggerCatalogFetchOnMount({
      productCount: 12,
      isLoading: false,
      hasAttemptedForRoute: false,
    }),
    false
  );
  assert.equal(
    shouldTriggerCatalogFetchOnMount({
      productCount: 0,
      isLoading: true,
      hasAttemptedForRoute: false,
    }),
    false
  );
  assert.equal(
    shouldTriggerCatalogFetchOnMount({
      productCount: 0,
      isLoading: false,
      hasAttemptedForRoute: true,
    }),
    false
  );
});



