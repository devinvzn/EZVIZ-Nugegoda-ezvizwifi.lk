import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildShopifyCartLines,
  buildValidatedCartCreateLines,
  DEFAULT_SHOPIFY_API_VERSION,
  DEFAULT_SHOPIFY_STORE_DOMAIN,
  extractServiceChargeVariantId,
  filterOutInternalFeeProducts,
  getShopifyRetryDelayMs,
  isInternalFeeProduct,
  isPrivateShopifyToken,
  isQuantityAvailableAccessError,
  isRetryableShopifyHttpStatus,
  isSafeCheckoutUrl,
  isTransientShopifyFetchError,
  isValidPublicStorefrontToken,
  isValidShopifyVariantGid,
  mapShopifyCartResponse,
  mapShopifyProductToStoreProduct,
  mergeCatalogWithShopify,
  normalizeShopifyApiVersion,
  normalizeShopifyCheckoutUrl,
  normalizeShopifyDomain,
  resolveBrowserShopifyConfig,
  ShopifyRawProductNode,
  validateCheckoutRequestBody,
} from './shopifyUtils';
import { PRODUCTS } from '../data/products';

test('normalizeShopifyDomain accepts valid store domains and strips https cleanly', () => {
  assert.equal(
    normalizeShopifyDomain('ezviz-nugegoda.myshopify.com'),
    'ezviz-nugegoda.myshopify.com'
  );
  assert.equal(
    normalizeShopifyDomain('https://EZVIZ-Nugegoda.myshopify.com/'),
    'ezviz-nugegoda.myshopify.com'
  );
  assert.equal(normalizeShopifyDomain('shop.ezvizwifi.lk'), 'shop.ezvizwifi.lk');
});

test('normalizeShopifyDomain rejects localhost, private IPs, paths, and SSRF inputs', () => {
  assert.equal(normalizeShopifyDomain('localhost'), null);
  assert.equal(normalizeShopifyDomain('127.0.0.1'), null);
  assert.equal(normalizeShopifyDomain('169.254.169.254'), null);
  assert.equal(normalizeShopifyDomain('10.0.0.5'), null);
  assert.equal(normalizeShopifyDomain('192.168.1.10'), null);
  assert.equal(normalizeShopifyDomain('shop.myshopify.com/admin'), null);
  assert.equal(normalizeShopifyDomain('user@shop.myshopify.com'), null);
  assert.equal(normalizeShopifyDomain('shop.myshopify.com:8080'), null);
  assert.equal(normalizeShopifyDomain(''), null);
});

test('normalizeShopifyApiVersion enforces YYYY-MM format with latest stable 2026-10 fallback', () => {
  assert.equal(
    DEFAULT_SHOPIFY_STORE_DOMAIN,
    'ezviz-wifi-hub-s54mx-bbz82ev0.myshopify.com'
  );
  assert.equal(DEFAULT_SHOPIFY_API_VERSION, '2026-10');
  assert.equal(normalizeShopifyApiVersion(undefined), '2026-10');
  assert.equal(normalizeShopifyApiVersion('2026-10'), '2026-10');
  assert.equal(normalizeShopifyApiVersion('2025-13'), '2026-10');
  assert.equal(normalizeShopifyApiVersion('../admin'), '2026-10');
});

test('isValidPublicStorefrontToken accepts public tokens and strictly rejects private/admin tokens', () => {
  assert.equal(
    isValidPublicStorefrontToken('9b2f8d4e1a7c5e3f6a8b0c2d4e6f8a1b'),
    true
  );
  assert.equal(isPrivateShopifyToken('shpat_1234567890abcdef'), true);
  assert.equal(isPrivateShopifyToken('shpss_1234567890abcdef'), true);
  assert.equal(isValidPublicStorefrontToken('shpat_1234567890abcdef'), false);
  assert.equal(isValidPublicStorefrontToken('shpss_1234567890abcdef'), false);
  assert.equal(isValidPublicStorefrontToken(''), false);
  assert.equal(isValidPublicStorefrontToken('token with spaces'), false);
});

test('isValidShopifyVariantGid accepts only strict ProductVariant GIDs', () => {
  assert.equal(
    isValidShopifyVariantGid('gid://shopify/ProductVariant/44123456789012'),
    true
  );
  assert.equal(isValidShopifyVariantGid('gid://shopify/Product/12345'), false);
  assert.equal(isValidShopifyVariantGid('44123456789012'), false);
  assert.equal(isValidShopifyVariantGid('javascript:alert(1)'), false);
});

test('isSafeCheckoutUrl allows valid public HTTPS Shopify and custom checkout hosts while blocking unsafe URLs', () => {
  assert.equal(
    isSafeCheckoutUrl(
      'https://checkout.ezvizwifi.lk/cart/c/abc123?key=xyz',
      'ezviz-wifi-hub-s54mx-bbz82ev0.myshopify.com'
    ),
    true
  );
  assert.equal(
    isSafeCheckoutUrl(
      'https://ezviz-wifi-hub-s54mx-bbz82ev0.myshopify.com/cart/c/abc123',
      'ezviz-wifi-hub-s54mx-bbz82ev0.myshopify.com'
    ),
    true
  );
  assert.equal(
    isSafeCheckoutUrl('https://shop.app/checkout/123', 'ezviz-wifi-hub-s54mx-bbz82ev0.myshopify.com'),
    true
  );
  assert.equal(
    isSafeCheckoutUrl('javascript:alert(1)', 'ezviz-wifi-hub-s54mx-bbz82ev0.myshopify.com'),
    false
  );
  assert.equal(
    isSafeCheckoutUrl(
      'http://checkout.ezvizwifi.lk/cart/c/123',
      'ezviz-wifi-hub-s54mx-bbz82ev0.myshopify.com'
    ),
    false
  );
  assert.equal(
    isSafeCheckoutUrl(
      'https://localhost/cart/c/123',
      'ezviz-wifi-hub-s54mx-bbz82ev0.myshopify.com'
    ),
    false
  );
  assert.equal(
    isSafeCheckoutUrl(
      'https://user:pass@checkout.ezvizwifi.lk/cart/c/123',
      'ezviz-wifi-hub-s54mx-bbz82ev0.myshopify.com'
    ),
    false
  );
  assert.equal(
    isSafeCheckoutUrl(
      'https://ezviz-wifi.lovable.app/cart/c/abc123',
      'ezviz-wifi-hub-s54mx-bbz82ev0.myshopify.com'
    ),
    false
  );
  assert.equal(normalizeShopifyDomain('ezviz-wifi.lovable.app'), null);
});

test('normalizeShopifyCheckoutUrl allows custom checkout.ezvizwifi.lk and rewrites or rejects unsafe URLs', () => {
  const customCheckoutUrl =
    'https://checkout.ezvizwifi.lk/cart/c/tok123?key=abc';
  assert.equal(
    normalizeShopifyCheckoutUrl(customCheckoutUrl, DEFAULT_SHOPIFY_STORE_DOMAIN),
    customCheckoutUrl
  );

  const validStoreUrl =
    'https://ezviz-wifi-hub-s54mx-bbz82ev0.myshopify.com/cart/c/tok123?key=abc';
  assert.equal(
    normalizeShopifyCheckoutUrl(validStoreUrl, DEFAULT_SHOPIFY_STORE_DOMAIN),
    validStoreUrl
  );

  // If Shopify ever returns a valid checkout path under a legacy lovable.app domain,
  // rewrite strictly onto the target store domain
  assert.equal(
    normalizeShopifyCheckoutUrl(
      'https://ezviz-wifi-hub.lovable.app/cart/c/tok123?key=abc',
      DEFAULT_SHOPIFY_STORE_DOMAIN
    ),
    validStoreUrl
  );

  // Reject non-checkout paths on lovable.app completely
  assert.equal(
    normalizeShopifyCheckoutUrl(
      'https://ezviz-wifi-hub.lovable.app/dashboard',
      DEFAULT_SHOPIFY_STORE_DOMAIN
    ),
    null
  );

  // Reject non-HTTPS, javascript:, and local/private hosts
  assert.equal(
    normalizeShopifyCheckoutUrl(
      'http://checkout.ezvizwifi.lk/cart/c/tok123',
      DEFAULT_SHOPIFY_STORE_DOMAIN
    ),
    null
  );
  assert.equal(
    normalizeShopifyCheckoutUrl(
      'https://127.0.0.1/cart/c/tok123',
      DEFAULT_SHOPIFY_STORE_DOMAIN
    ),
    null
  );
  assert.equal(
    normalizeShopifyCheckoutUrl(
      'javascript:alert(1)',
      DEFAULT_SHOPIFY_STORE_DOMAIN
    ),
    null
  );
});

test('buildValidatedCartCreateLines keeps only strict ProductVariant GIDs and clamped integer quantities', () => {
  const lines = buildValidatedCartCreateLines([
    {
      merchandiseId: ' gid://shopify/ProductVariant/44123456789012 ',
      quantity: 2,
    },
    {
      merchandiseId: 'gid://shopify/ProductVariant/44123456789099',
      quantity: 45,
    },
    {
      merchandiseId: 'gid://shopify/Product/12345',
      quantity: 1,
    },
    {
      merchandiseId: undefined,
      quantity: 3,
    },
    {
      merchandiseId: 'gid://shopify/ProductVariant/44123456789013',
      quantity: 0,
    },
  ]);

  assert.deepEqual(lines, [
    {
      merchandiseId: 'gid://shopify/ProductVariant/44123456789012',
      quantity: 2,
    },
    {
      merchandiseId: 'gid://shopify/ProductVariant/44123456789099',
      quantity: 20,
    },
  ]);
});

test('mapShopifyProductToStoreProduct and mergeCatalogWithShopify enrich matching SKUs', () => {
  const sampleTarget = PRODUCTS[0];
  const rawNode: ShopifyRawProductNode = {
    id: 'gid://shopify/Product/999001',
    handle: 'ezviz-sample-synced',
    title: sampleTarget.name,
    description: 'Official Shopify listing',
    productType: 'Outdoor Pan & Tilt',
    tags: ['Best Seller'],
    availableForSale: true,
    featuredImage: {
      url: 'https://cdn.shopify.com/s/files/1/0001/camera.png',
      altText: sampleTarget.name,
    },
    images: {
      nodes: [
        {
          url: 'https://cdn.shopify.com/s/files/1/0001/camera.png',
          altText: sampleTarget.name,
        },
        {
          url: 'https://cdn.shopify.com/s/files/1/0001/camera-angle-2.png',
          altText: `${sampleTarget.name} side view`,
        },
      ],
    },
    variants: {
      nodes: [
        {
          id: 'gid://shopify/ProductVariant/888001',
          title: 'Camera Only',
          sku: sampleTarget.sku,
          availableForSale: true,
          price: { amount: '24900.00', currencyCode: 'LKR' },
          compareAtPrice: { amount: '27500.00', currencyCode: 'LKR' },
        },
      ],
    },
  };

  const extraNode: ShopifyRawProductNode = {
    id: 'gid://shopify/Product/999002',
    handle: 'ezviz-extra-accessory',
    title: 'EZVIZ Waterproof Junction Box',
    description: 'Weatherproof outdoor mounting junction box.',
    productType: 'Accessory',
    tags: ['Outdoor'],
    availableForSale: false,
    featuredImage: null,
    variants: {
      nodes: [
        {
          id: 'gid://shopify/ProductVariant/888002',
          title: 'Default Title',
          sku: 'EZ-JBOX-01',
          availableForSale: false,
          price: { amount: '2500.00', currencyCode: 'LKR' },
        },
      ],
    },
  };

  const mapped = [
    mapShopifyProductToStoreProduct(rawNode, 1),
    mapShopifyProductToStoreProduct(extraNode, 2),
  ];

  assert.equal(mapped[0].currencyCode, 'LKR');
  assert.equal(mapped[0].images?.length, 2);
  assert.equal(mapped[0].variants[0].price, 24900);
  assert.equal(mapped[0].variants[0].availableForSale, true);
  assert.equal(mapped[1].inStock, false);
  assert.equal(mapped[1].image, '');

  const merged = mergeCatalogWithShopify(PRODUCTS.slice(0, 3), mapped);

  assert.equal(merged.matchedCount, 1);
  assert.equal(merged.shopifyOnlyCount, 1);
  assert.equal(merged.products.length, 4);
  assert.equal(merged.products[0].basePrice, 24900);
  assert.equal(merged.products[0].shopifySynced, true);
  assert.equal(
    merged.products[0].variants[0].shopifyVariantId,
    'gid://shopify/ProductVariant/888001'
  );
  // Uses verified high-resolution Shopify CDN image when present
  assert.equal(
    merged.products[0].image,
    'https://cdn.shopify.com/s/files/1/0001/camera.png'
  );
});

test('validateCheckoutRequestBody validates quantities, SKUs, and GIDs strictly', () => {
  const valid = validateCheckoutRequestBody({
    items: [
      {
        sku: 'CS-H8C-PRO-3K',
        name: 'EZVIZ H8c Pro 3K',
        quantity: 2,
        shopifyVariantId: 'gid://shopify/ProductVariant/123456789',
        variantLabel: 'Camera Only',
        includeInstallation: true,
      },
    ],
    deliveryZone: 'colombo',
    customer: {
      fullName: 'Kasun Perera',
      phone: '0742854085',
    },
  });

  assert.equal(valid.valid, true);
  if (valid.valid) {
    const lines = buildShopifyCartLines([
      {
        ...valid.data.items[0],
        resolvedVariantId: valid.data.items[0].shopifyVariantId!,
      },
    ]);
    assert.equal(lines.length, 1);
    assert.equal(lines[0].quantity, 2);
    assert.equal(lines[0].attributes.length, 2);
  }

  assert.equal(validateCheckoutRequestBody({ items: [] }).valid, false);
  assert.equal(
    validateCheckoutRequestBody({
      items: [{ sku: 'X', name: 'X', quantity: 99 }],
    }).valid,
    false
  );
  assert.equal(
    validateCheckoutRequestBody({
      items: [
        {
          sku: 'X',
          name: 'X',
          quantity: 1,
          shopifyVariantId: 'bad-gid',
        },
      ],
    }).valid,
    false
  );
});

test('resolveBrowserShopifyConfig builds GraphQL endpoint from SHOPIFY_* and VITE_SHOPIFY_* vars and blocks private tokens', () => {
  const secretPrecedence = resolveBrowserShopifyConfig({
    SHOPIFY_STORE_DOMAIN: 'https://primary-secret-store.myshopify.com///',
    VITE_SHOPIFY_STORE_DOMAIN: 'fallback-vite-store.myshopify.com',
    SHOPIFY_API_VERSION: '2026-10',
    VITE_SHOPIFY_API_VERSION: '2025-01',
    SHOPIFY_STOREFRONT_ACCESS_TOKEN: 'aa11bb22cc33dd44ee55ff6677889900',
    VITE_SHOPIFY_STOREFRONT_TOKEN: '9b2f8d4e1a7c5e3f6a8b0c2d4e6f8a1b',
  });
  assert.equal(secretPrecedence.configured, true);
  assert.equal(secretPrecedence.privateTokenRejected, false);
  assert.equal(secretPrecedence.domain, 'primary-secret-store.myshopify.com');
  assert.equal(secretPrecedence.token, 'aa11bb22cc33dd44ee55ff6677889900');
  assert.equal(secretPrecedence.apiVersion, '2026-10');
  assert.equal(
    secretPrecedence.endpoint,
    'https://primary-secret-store.myshopify.com/api/2026-10/graphql.json'
  );
  assert.deepEqual(secretPrecedence.missingVars, []);

  const viteFallback = resolveBrowserShopifyConfig({
    VITE_SHOPIFY_STORE_DOMAIN: 'https://ezviz-wifi-hub-s54mx-bbz82ev0.myshopify.com/',
    VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN: '9b2f8d4e1a7c5e3f6a8b0c2d4e6f8a1b',
  });
  assert.equal(viteFallback.configured, true);
  assert.equal(viteFallback.domain, 'ezviz-wifi-hub-s54mx-bbz82ev0.myshopify.com');
  assert.equal(viteFallback.apiVersion, '2026-10');
  assert.equal(viteFallback.token, '9b2f8d4e1a7c5e3f6a8b0c2d4e6f8a1b');

  const rejected = resolveBrowserShopifyConfig({
    SHOPIFY_STORE_DOMAIN: 'ezviz-wifi-hub-s54mx-bbz82ev0.myshopify.com',
    SHOPIFY_STOREFRONT_ACCESS_TOKEN: 'shpat_secret_private_admin_token',
    SHOPIFY_API_VERSION: '2026-10',
  });
  assert.equal(rejected.configured, false);
  assert.equal(rejected.privateTokenRejected, true);
  assert.equal(rejected.token, null);

  const viteBlockedFlag = resolveBrowserShopifyConfig({
    __SHOPIFY_PRIVATE_TOKEN_BLOCKED__: 'true',
  });
  assert.equal(viteBlockedFlag.configured, false);
  assert.equal(viteBlockedFlag.privateTokenRejected, true);

  const defaults = resolveBrowserShopifyConfig({});
  assert.equal(defaults.configured, false);
  assert.equal(defaults.domain, DEFAULT_SHOPIFY_STORE_DOMAIN);
  assert.equal(defaults.apiVersion, DEFAULT_SHOPIFY_API_VERSION);
  assert.ok(defaults.missingVars.length > 0);
});

test('isQuantityAvailableAccessError detects inventory scope restriction errors without false positives', () => {
  assert.equal(
    isQuantityAvailableAccessError([
      {
        message:
          'Access denied for quantityAvailable field. Required access: `unauthenticated_read_product_inventory` access scope.',
        extensions: { code: 'ACCESS_DENIED' },
      },
    ]),
    true
  );
  assert.equal(
    isQuantityAvailableAccessError([
      { message: 'Field quantityAvailable does not exist on type ProductVariant' },
    ]),
    true
  );
  assert.equal(
    isQuantityAvailableAccessError([{ message: 'Invalid product handle' }]),
    false
  );
  assert.equal(isQuantityAvailableAccessError([]), false);
});

test('mapShopifyProductToStoreProduct maps Kingston, Lexar, and Memory Cards collection items to memory-cards without mixing cameras', () => {
  const kingstonNode: ShopifyRawProductNode = {
    id: 'gid://shopify/Product/777001',
    handle: 'kingston-canvas-select-plus-64gb',
    title: 'Kingston Canvas Select Plus 64GB microSDXC 100MB/s',
    description: 'Genuine high-speed microSDXC memory card for CCTV.',
    productType: 'Memory Cards',
    tags: ['Kingston', 'microSD'],
    collections: {
      nodes: [{ handle: 'memory-cards', title: 'Memory Cards' }],
    },
    availableForSale: true,
    featuredImage: {
      url: 'https://cdn.shopify.com/s/files/1/0001/kingston-64gb.png',
      altText: 'Kingston 64GB microSDXC',
    },
    variants: {
      nodes: [
        {
          id: 'gid://shopify/ProductVariant/777101',
          title: 'Default Title',
          sku: 'SDCS2-64GB',
          availableForSale: true,
          price: { amount: '3200.00', currencyCode: 'LKR' },
        },
      ],
    },
  };

  const lexarNode: ShopifyRawProductNode = {
    id: 'gid://shopify/Product/777002',
    handle: 'lexar-633x-128gb-microsd',
    title: 'Lexar 633x 128GB microSDXC Memory Card',
    description: 'Lexar High-Performance 633x UHS-I card.',
    productType: 'Accessories',
    tags: ['Lexar'],
    availableForSale: true,
    featuredImage: {
      url: 'https://cdn.shopify.com/s/files/1/0001/lexar-128gb.png',
      altText: 'Lexar 128GB microSDXC',
    },
    variants: {
      nodes: [
        {
          id: 'gid://shopify/ProductVariant/777102',
          title: 'Default Title',
          sku: 'LSDMI128BB633A',
          availableForSale: true,
          price: { amount: '4900.00', currencyCode: 'LKR' },
        },
      ],
    },
  };

  const mappedKingston = mapShopifyProductToStoreProduct(kingstonNode, 1);
  const mappedLexar = mapShopifyProductToStoreProduct(lexarNode, 2);

  assert.equal(mappedKingston.category, 'memory-cards');
  assert.equal(mappedKingston.categoryLabel, 'Memory Cards');
  assert.equal(mappedKingston.installationEligible, false);

  assert.equal(mappedLexar.category, 'memory-cards');
  assert.equal(mappedLexar.categoryLabel, 'Memory Cards');
  assert.equal(mappedLexar.installationEligible, false);
});

test('isInternalFeeProduct, filterOutInternalFeeProducts, and extractServiceChargeVariantId hide service-charge/internal-fee products and cache variantId', () => {
  const serviceChargeNode: ShopifyRawProductNode = {
    id: 'gid://shopify/Product/900001',
    handle: 'service-charge',
    title: 'Service Charge',
    description: 'Internal service charge line item (Rs. 1.00 per unit).',
    productType: 'Internal',
    tags: ['internal-fee'],
    availableForSale: true,
    variants: {
      nodes: [
        {
          id: 'gid://shopify/ProductVariant/900001001',
          title: 'Default Title',
          sku: 'SERVICE-CHARGE-1LKR',
          availableForSale: true,
          price: { amount: '1.00', currencyCode: 'LKR' },
        },
      ],
    },
  };

  const taggedInternalNode: ShopifyRawProductNode = {
    id: 'gid://shopify/Product/900002',
    handle: 'hidden-processing-item',
    title: 'Hidden Processing Fee',
    description: 'Internal fee item.',
    tags: ['Internal-Fee'],
    availableForSale: true,
    variants: {
      nodes: [
        {
          id: 'gid://shopify/ProductVariant/900002001',
          title: 'Default Title',
          availableForSale: true,
          price: { amount: '1.00', currencyCode: 'LKR' },
        },
      ],
    },
  };

  const cameraNode: ShopifyRawProductNode = {
    id: 'gid://shopify/Product/900003',
    handle: 'ezviz-h8c-pro-2k',
    title: 'EZVIZ H8c Pro 2K+',
    description: 'Outdoor Pan & Tilt camera.',
    tags: ['Outdoor', 'WiFi'],
    availableForSale: true,
    variants: {
      nodes: [
        {
          id: 'gid://shopify/ProductVariant/900003001',
          title: 'Default Title',
          availableForSale: true,
          price: { amount: '18500.00', currencyCode: 'LKR' },
        },
      ],
    },
  };

  assert.equal(isInternalFeeProduct(serviceChargeNode), true);
  assert.equal(isInternalFeeProduct(taggedInternalNode), true);
  assert.equal(isInternalFeeProduct(cameraNode), false);

  const visible = filterOutInternalFeeProducts([
    serviceChargeNode,
    taggedInternalNode,
    cameraNode,
  ]);
  assert.equal(visible.length, 1);
  assert.equal(visible[0].handle, 'ezviz-h8c-pro-2k');

  assert.equal(
    extractServiceChargeVariantId([cameraNode, taggedInternalNode, serviceChargeNode]),
    'gid://shopify/ProductVariant/900001001'
  );
  assert.equal(extractServiceChargeVariantId([cameraNode]), null);

  // Verify mapShopifyCartResponse preserves high quantity on service-charge checkout lines
  const mappedCart = mapShopifyCartResponse(
    {
      id: 'gid://shopify/Cart/Z2NwLXVzLWNlbnRyYWwxOjAxSjEyMw?key=tok999',
      checkoutUrl: 'https://checkout.ezvizwifi.lk/cart/c/tok999',
      totalQuantity: 2941,
      cost: {
        subtotalAmount: { amount: '27440.00', currencyCode: 'LKR' },
      },
      lines: {
        nodes: [
          {
            id: 'gid://shopify/CartLine/line-fee?cart=tok999',
            quantity: 2940,
            cost: {
              amountPerQuantity: { amount: '1.00', currencyCode: 'LKR' },
              totalAmount: { amount: '2940.00', currencyCode: 'LKR' },
            },
            merchandise: {
              id: 'gid://shopify/ProductVariant/900001001',
              title: 'Default Title',
              availableForSale: true,
              price: { amount: '1.00', currencyCode: 'LKR' },
              product: {
                id: 'gid://shopify/Product/900001',
                handle: 'service-charge',
                title: 'Service Charge',
              },
            },
          },
        ],
      },
    },
    DEFAULT_SHOPIFY_STORE_DOMAIN
  );
  assert.ok(mappedCart);
  assert.equal(mappedCart.lines[0].quantity, 2940);
});

test('transient Shopify fetch error detection and exponential backoff behave predictably', () => {
  assert.equal(
    isTransientShopifyFetchError(new TypeError('Failed to fetch')),
    true
  );
  assert.equal(
    isTransientShopifyFetchError(new Error('NetworkError when attempting to fetch resource.')),
    true
  );
  const abortErr = new Error('The user aborted a request.');
  abortErr.name = 'AbortError';
  assert.equal(isTransientShopifyFetchError(abortErr), true);
  assert.equal(
    isTransientShopifyFetchError(new Error('Shopify Storefront API HTTP 401 Unauthorized')),
    false
  );
  assert.equal(isTransientShopifyFetchError(null), false);

  assert.equal(isRetryableShopifyHttpStatus(429), true);
  assert.equal(isRetryableShopifyHttpStatus(503), true);
  assert.equal(isRetryableShopifyHttpStatus(502), true);
  assert.equal(isRetryableShopifyHttpStatus(401), false);
  assert.equal(isRetryableShopifyHttpStatus(404), false);

  assert.equal(getShopifyRetryDelayMs(0), 400);
  assert.equal(getShopifyRetryDelayMs(1), 1000);
  assert.equal(getShopifyRetryDelayMs(2), 2000);
  assert.equal(getShopifyRetryDelayMs(99), 2000);
});

