import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildShopifyCartLines,
  isSafeCheckoutUrl,
  isValidShopifyVariantGid,
  mapShopifyProductToStoreProduct,
  mergeCatalogWithShopify,
  normalizeShopifyApiVersion,
  normalizeShopifyDomain,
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

test('normalizeShopifyApiVersion enforces YYYY-MM format with safe fallback', () => {
  assert.equal(normalizeShopifyApiVersion('2025-01'), '2025-01');
  assert.equal(normalizeShopifyApiVersion('2026-04'), '2026-04');
  assert.equal(normalizeShopifyApiVersion('2025-13'), '2025-01');
  assert.equal(normalizeShopifyApiVersion('../admin'), '2025-01');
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

test('isSafeCheckoutUrl allows only HTTPS Shopify or configured store checkout hosts', () => {
  assert.equal(
    isSafeCheckoutUrl(
      'https://ezviz-nugegoda.myshopify.com/cart/c/abc123',
      'ezviz-nugegoda.myshopify.com'
    ),
    true
  );
  assert.equal(
    isSafeCheckoutUrl('https://shop.app/checkout/123', 'ezviz-nugegoda.myshopify.com'),
    true
  );
  assert.equal(
    isSafeCheckoutUrl(
      'https://checkout.ezvizwifi.lk/cart/c/123',
      'ezvizwifi.lk'
    ),
    true
  );
  assert.equal(
    isSafeCheckoutUrl('javascript:alert(1)', 'ezviz-nugegoda.myshopify.com'),
    false
  );
  assert.equal(
    isSafeCheckoutUrl(
      'http://ezviz-nugegoda.myshopify.com/cart/c/123',
      'ezviz-nugegoda.myshopify.com'
    ),
    false
  );
  assert.equal(
    isSafeCheckoutUrl('https://evil.example.com/phish', 'ezviz-nugegoda.myshopify.com'),
    false
  );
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
    availableForSale: true,
    featuredImage: null,
    variants: {
      nodes: [
        {
          id: 'gid://shopify/ProductVariant/888002',
          title: 'Default Title',
          sku: 'EZ-JBOX-01',
          availableForSale: true,
          price: { amount: '2500.00', currencyCode: 'LKR' },
        },
      ],
    },
  };

  const mapped = [
    mapShopifyProductToStoreProduct(rawNode, 1),
    mapShopifyProductToStoreProduct(extraNode, 2),
  ];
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
