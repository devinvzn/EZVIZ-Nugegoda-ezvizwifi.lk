import test from 'node:test';
import assert from 'node:assert/strict';
import { Product } from '../data/products';
import {
  buildPageSeoMeta,
  buildProductImageAltText,
  clampSeoLength,
} from './seoLogic';

const sampleProduct: Product = {
  id: 'shopify-ezviz-h6c-pro-2k',
  sku: 'EZ-H6C-PRO-2K',
  name: 'EZVIZ H6c Pro 2K',
  vendor: 'EZVIZ',
  currencyCode: 'LKR',
  category: 'indoor',
  categoryLabel: 'Indoor Pan & Tilt',
  shortSpec: '2K+ Indoor Patrol Wi-Fi',
  tagline: 'Smart Indoor Patrol & Two-Way Call',
  description: '2K+ pan and tilt indoor smart WiFi camera.',
  basePrice: 10444,
  image: 'https://cdn.shopify.com/s/files/ezviz-h6c-pro-2k.png',
  images: [
    {
      url: 'https://cdn.shopify.com/s/files/ezviz-h6c-pro-2k.png',
      alt: 'EZVIZ H6c Pro 2K',
    },
  ],
  inStock: true,
  warranty: '1-Year EZVIZ Local Warranty',
  featuredRank: 1,
  installationEligible: true,
  variants: [],
  specs: [],
  shopifyHandle: 'ezviz-h6c-pro-2k',
};

test('every static route has unique SEO title <= 60 chars, description <= 160 chars, and Sri Lankan local keywords', () => {
  const routes = [
    'home',
    'products',
    'about',
    'contact',
    'refund-policy',
    'privacy-policy',
    'terms',
  ] as const;
  const metas = routes.map((page) => buildPageSeoMeta({ page }));

  const uniqueTitles = new Set(metas.map((m) => m.title));
  const uniqueDescriptions = new Set(metas.map((m) => m.description));
  assert.equal(uniqueTitles.size, routes.length);
  assert.equal(uniqueDescriptions.size, routes.length);

  for (const meta of metas) {
    assert.ok(
      meta.title.length >= 30 && meta.title.length <= 60,
      `Title length out of bounds (${meta.title.length}): ${meta.title}`
    );
    assert.ok(
      meta.description.length >= 120 && meta.description.length <= 160,
      `Description length out of bounds (${meta.description.length}): ${meta.description}`
    );
  }

  const combinedCopy = metas
    .map((m) => `${m.title} ${m.description}`)
    .join(' ');
  assert.match(combinedCopy, /EZVIZ Sri Lanka/i);
  assert.match(combinedCopy, /WiFi Camera/i);
  assert.match(combinedCopy, /Nugegoda/i);
  assert.match(combinedCopy, /Smart Home Security/i);
  assert.match(combinedCopy, /CCTV Price in Sri Lanka/i);

  // Contact page embeds FAQPage JSON-LD and updated LocalBusiness schema
  const contactMeta = buildPageSeoMeta({ page: 'contact' });
  assert.ok(contactMeta.jsonLd.some((schema) => schema['@type'] === 'FAQPage'));
  const storeLd = contactMeta.jsonLd.find(
    (schema) => schema['@type'] === 'ElectronicsStore'
  ) as Record<string, unknown> | undefined;
  assert.ok(storeLd);
  assert.equal(storeLd.name, 'EZVIZWIFI Nugegoda');
  assert.match(String(storeLd.paymentAccepted), /Visa/i);
  assert.match(String(storeLd.paymentAccepted), /PayHere/i);
  assert.doesNotMatch(String(storeLd.paymentAccepted), /lanka[\s_-]?qr/i);
  assert.doesNotMatch(combinedCopy, /lanka[\s_-]?qr/i);
});

test('PDP SEO meta enforces <= 60 char title, <= 160 char description, live LKR price, and Product JSON-LD', () => {
  const meta = buildPageSeoMeta({
    page: 'product',
    product: sampleProduct,
    selectedVariantLabel: '64GB SD Bundle',
    activePrice: 12900,
  });

  assert.ok(meta.title.length <= 60, `PDP title too long: ${meta.title}`);
  assert.ok(
    meta.description.length <= 160,
    `PDP description too long: ${meta.description}`
  );
  assert.equal(meta.ogType, 'product');
  assert.match(meta.description, /Rs\. 12,900/);
  assert.match(meta.description, /64GB SD Bundle/);

  const productLd = meta.jsonLd.find((s) => s['@type'] === 'Product') as
    | Record<string, unknown>
    | undefined;
  assert.ok(productLd);
  assert.equal(productLd.name, 'EZVIZ H6c Pro 2K');

  // Very long Shopify title still stays <= 60 chars
  const longMeta = buildPageSeoMeta({
    page: 'product',
    product: {
      ...sampleProduct,
      name: 'EZVIZ H90 Dual-Lens Ultra-HD 4K 360 Pan Tilt Smart Outdoor WiFi Camera Kit',
    },
  });
  assert.ok(longMeta.title.length <= 60);
});

test('buildProductImageAltText assigns descriptive alt text based on product title, variant, and view angle', () => {
  assert.equal(
    buildProductImageAltText({
      title: 'EZVIZ H6c Pro 2K',
      category: 'indoor',
    }),
    'EZVIZ H6c Pro 2K Smart Indoor Security Camera'
  );

  // Ignores Shopify "Default Title" variant
  assert.equal(
    buildProductImageAltText({
      title: 'EZVIZ H6c Pro 2K',
      variant: 'Default Title',
      category: 'indoor',
    }),
    'EZVIZ H6c Pro 2K Smart Indoor Security Camera'
  );

  // Includes meaningful variant and gallery view index
  assert.equal(
    buildProductImageAltText({
      title: 'EZVIZ H9c Pro 3K',
      variant: '128GB Bundle',
      category: 'dual-bullet',
      viewIndex: 2,
    }),
    'EZVIZ H9c Pro 3K (128GB Bundle) Dual-Lens Outdoor WiFi Security Camera — View 3'
  );

  // Avoids duplicating "Security Camera" if title already has it
  assert.equal(
    buildProductImageAltText({
      title: 'EZVIZ H8c Pro 2K+ Outdoor Security Camera',
      category: 'outdoor-ptz',
    }),
    'EZVIZ H8c Pro 2K+ Outdoor Security Camera'
  );

  assert.ok(clampSeoLength('A '.repeat(120), 158).length <= 158);
});
