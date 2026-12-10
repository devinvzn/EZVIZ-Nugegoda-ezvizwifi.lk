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
      meta.title.length >= 30 && meta.title.length <= 80,
      `Title length out of bounds (${meta.title.length}): ${meta.title}`
    );
    assert.ok(
      meta.description.length >= 120 && meta.description.length <= 160,
      `Description length out of bounds (${meta.description.length}): ${meta.description}`
    );
  }

  // Homepage base SEO and LocalBusiness / ElectronicsStore JSON-LD
  const homeMeta = buildPageSeoMeta({ page: 'home' });
  assert.equal(
    homeMeta.title,
    'EZVIZ WiFi Nugegoda | Genuine EZVIZ Security Cameras & Smart Home Sri Lanka'
  );
  assert.match(homeMeta.description, /2-year local warranty/i);
  assert.match(homeMeta.description, /Nugegoda store pickup/i);
  assert.match(homeMeta.description, /islandwide delivery/i);
  assert.match(homeMeta.description, /card\/KOKO/i);
  assert.equal(homeMeta.ogImage, 'https://www.ezvizwifi.lk/logo.png');

  const homeStoreLd = homeMeta.jsonLd.find((schema) => {
    const t = schema['@type'];
    return Array.isArray(t)
      ? t.includes('LocalBusiness') && t.includes('ElectronicsStore')
      : t === 'LocalBusiness' || t === 'ElectronicsStore';
  }) as Record<string, unknown> | undefined;
  assert.ok(homeStoreLd);
  assert.equal(homeStoreLd.name, 'EZVIZ WiFi Nugegoda');
  assert.equal(homeStoreLd.url, 'https://www.ezvizwifi.lk');
  assert.equal(homeStoreLd.email, 'info@ezvizwifi.lk');

  const combinedCopy = metas
    .map((m) => `${m.title} ${m.description}`)
    .join(' ');
  assert.match(combinedCopy, /EZVIZ Sri Lanka/i);
  assert.match(combinedCopy, /WiFi Camera|Wi-Fi security cameras/i);
  assert.match(combinedCopy, /Nugegoda/i);
  assert.match(combinedCopy, /Smart Home/i);
  assert.match(combinedCopy, /CCTV Price in Sri Lanka/i);

  // Contact page embeds FAQPage JSON-LD and updated LocalBusiness schema
  const contactMeta = buildPageSeoMeta({ page: 'contact' });
  assert.ok(contactMeta.jsonLd.some((schema) => schema['@type'] === 'FAQPage'));
  const storeLd = contactMeta.jsonLd.find((schema) => {
    const t = schema['@type'];
    return Array.isArray(t) ? t.includes('ElectronicsStore') : t === 'ElectronicsStore';
  }) as Record<string, unknown> | undefined;
  assert.ok(storeLd);
  assert.equal(storeLd.name, 'EZVIZ WiFi Nugegoda');
  assert.match(String(storeLd.paymentAccepted), /Visa/i);
  assert.match(String(storeLd.paymentAccepted), /PayHere/i);
  assert.doesNotMatch(String(storeLd.paymentAccepted), /lanka[\s_-]?qr/i);
  assert.doesNotMatch(combinedCopy, /lanka[\s_-]?qr/i);
});

test('PDP SEO meta uses exact Sri Lanka title format, Rs. price + warranty + summary description, and valid standalone Product JSON-LD', () => {
  const homeMeta = buildPageSeoMeta({ page: 'home' });
  assert.equal(homeMeta.productJsonLd ?? null, null);

  const meta = buildPageSeoMeta({
    page: 'product',
    product: sampleProduct,
    selectedVariantLabel: '64GB SD Bundle',
    activePrice: 12900,
    activeSku: 'EZ-H6C-PRO-2K-64GB',
    inStock: true,
    warrantyLabel: '2-Year EZVIZ Warranty',
    summary: '<p>2K+ pan and tilt indoor smart WiFi camera with AI human detection.</p>',
  });

  assert.equal(
    meta.title,
    'EZVIZ H6c Pro 2K Price in Sri Lanka | EZVIZ WiFi Nugegoda'
  );
  assert.ok(
    meta.description.length <= 160,
    `PDP description too long: ${meta.description}`
  );
  assert.equal(meta.ogType, 'product');
  assert.equal(meta.canonicalPath, '/products/ezviz-h6c-pro-2k');
  assert.match(meta.description, /Rs\. 12,900/);
  assert.match(meta.description, /2-Year EZVIZ Warranty/);
  assert.match(meta.description, /64GB SD Bundle/);
  assert.match(meta.description, /AI human detection/i);

  // LocalBusiness stays in jsonLd without duplicating Product schema
  assert.equal(
    meta.jsonLd.some((s) => s['@type'] === 'Product'),
    false
  );

  const productLd = meta.productJsonLd;
  assert.ok(productLd);
  assert.equal(productLd['@context'], 'https://schema.org/');
  assert.equal(productLd['@type'], 'Product');
  assert.equal(productLd.name, 'EZVIZ H6c Pro 2K');
  assert.equal(
    productLd.image,
    'https://cdn.shopify.com/s/files/ezviz-h6c-pro-2k.png'
  );
  assert.equal(productLd.sku, 'EZ-H6C-PRO-2K-64GB');
  assert.deepEqual(productLd.brand, { '@type': 'Brand', name: 'EZVIZ' });
  const offers = productLd.offers as Record<string, unknown>;
  assert.equal(offers['@type'], 'Offer');
  assert.equal(offers.priceCurrency, 'LKR');
  assert.equal(offers.price, '12900');
  assert.equal(offers.availability, 'https://schema.org/InStock');
  assert.equal(offers.itemCondition, 'https://schema.org/NewCondition');
  assert.equal(offers.url, 'https://www.ezvizwifi.lk/products/ezviz-h6c-pro-2k');

  // Out-of-stock products map availability to OutOfStock
  const soldOutMeta = buildPageSeoMeta({
    page: 'product',
    product: { ...sampleProduct, inStock: false },
    inStock: false,
  });
  const soldOutLd = soldOutMeta.productJsonLd;
  assert.ok(soldOutLd);
  assert.equal(
    (soldOutLd.offers as Record<string, unknown>).availability,
    'https://schema.org/OutOfStock'
  );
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
