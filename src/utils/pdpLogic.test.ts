import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../data/products';
import { getProductDetailProfile } from '../data/productDetailProfile';
import {
  isValidShopifyHandle,
  normalizeSafeVideoEmbedUrl,
} from '../shopify/shopifyUtils';
import {
  buildPdpMediaGallery,
  buildPdpSpecTable,
  buildPdpVariants,
  calculateSavingsPercent,
  findProductByHandleOrId,
  formatCleanProductSummary,
  getRelatedCameras,
  parseSafeHtmlBlocks,
  resolveProductDetailHandle,
} from './pdpLogic';

test('parseSafeHtmlBlocks parses Shopify HTML safely and strips scripts/iframes', () => {
  const maliciousHtml = `
    <h3>Dual-Lens Panoramic Guard</h3>
    <p>Covers wide driveways with <strong>3K clarity</strong> &amp; night vision.</p>
    <script>alert("xss")</script>
    <iframe src="https://evil.example/payload"></iframe>
    <ul>
      <li onclick="steal()">360&deg; Motorized Coverage</li>
      <li>IP67 Weatherproof Body</li>
    </ul>
  `;

  const blocks = parseSafeHtmlBlocks(maliciousHtml);
  assert.equal(blocks.length, 3);
  assert.deepEqual(blocks[0], {
    type: 'heading',
    text: 'Dual-Lens Panoramic Guard',
  });
  assert.deepEqual(blocks[1], {
    type: 'paragraph',
    text: 'Covers wide driveways with 3K clarity & night vision.',
  });
  assert.deepEqual(blocks[2], {
    type: 'list',
    items: ['360° Motorized Coverage', 'IP67 Weatherproof Body'],
  });
});

test('formatCleanProductSummary replaces block HTML tags with spaces and separates squished sentences', () => {
  const html =
    '<p>Smart Outdoor Wi-Fi Camera.</p><p>Model: CS-HB8c-R100-8G82WKFL</p><div>Specifications</div><ul><li>2.4 GHz Wi-Fi</li><li>F1.6 Lens</li></ul>';
  assert.equal(
    formatCleanProductSummary(html),
    'Smart Outdoor Wi-Fi Camera. Model: CS-HB8c-R100-8G82WKFL Specifications 2.4 GHz Wi-Fi F1.6 Lens'
  );

  // Also repairs Shopify pre-stripped plain text fallback without breaking domains or decimals
  const squishedPlain =
    'Dual-Lens Camera.Model: CS-HB8c-R100-8G82WKFLSpecifications 2.4GHz F1.6 ezvizwifi.lk';
  assert.equal(
    formatCleanProductSummary('', squishedPlain),
    'Dual-Lens Camera. Model: CS-HB8c-R100-8G82WKFL Specifications 2.4GHz F1.6 ezvizwifi.lk'
  );
});

test('calculateSavingsPercent returns valid discount percentages or null', () => {
  assert.equal(calculateSavingsPercent(24500, 30000), 18);
  assert.equal(calculateSavingsPercent(24500, 24500), null);
  assert.equal(calculateSavingsPercent(24500, undefined), null);
  assert.equal(calculateSavingsPercent(0, 15000), null);
});

test('isValidShopifyHandle and normalizeSafeVideoEmbedUrl enforce strict validation', () => {
  assert.equal(isValidShopifyHandle('ezviz-h9c-dual-3k'), true);
  assert.equal(isValidShopifyHandle('../etc/passwd'), false);
  assert.equal(isValidShopifyHandle('bad handle with spaces'), false);

  assert.equal(
    normalizeSafeVideoEmbedUrl('https://youtu.be/dQw4w9WgXcQ'),
    'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'
  );
  assert.equal(
    normalizeSafeVideoEmbedUrl('https://vimeo.com/123456789'),
    'https://player.vimeo.com/video/123456789'
  );
  assert.equal(
    normalizeSafeVideoEmbedUrl('javascript:alert(1)'),
    null
  );
  assert.equal(
    normalizeSafeVideoEmbedUrl('https://untrusted.example/embed/123'),
    null
  );
});

test('findProductByHandleOrId resolves catalog items by id, shopifyHandle, or SKU', () => {
  const sample = PRODUCTS[0];
  assert.equal(findProductByHandleOrId(PRODUCTS, sample.id)?.id, sample.id);
  assert.equal(findProductByHandleOrId(PRODUCTS, sample.sku)?.id, sample.id);
  assert.equal(findProductByHandleOrId(PRODUCTS, 'nonexistent-model'), undefined);
});

test('buildPdpSpecTable, buildPdpMediaGallery, buildPdpVariants, and getRelatedCameras produce complete PDP data', () => {
  const sample = PRODUCTS[0];
  const profile = getProductDetailProfile(sample);

  const specs = buildPdpSpecTable(sample, profile);
  const labels = specs.map((s) => s.label);
  for (const required of [
    'Resolution',
    'Night Vision',
    'Weatherproof Rating',
    'Pan / Tilt Angle',
    'Storage',
    'Audio',
    'Connectivity',
  ]) {
    assert.ok(labels.includes(required), `Missing spec row: ${required}`);
  }

  const gallery = buildPdpMediaGallery(sample, profile, null);
  assert.ok(gallery.length >= 1);

  const variants = buildPdpVariants(sample, null);
  assert.ok(variants.length >= 1);
  assert.ok(variants[0].price > 0);

  const related = getRelatedCameras(sample, PRODUCTS, []);
  assert.equal(related.length, 3);
  assert.ok(related.every((r) => r.id !== sample.id));
});

test('getProductDetailProfile prevents NVR fallback on proximity cards & accessories and restricts NVR strictly to NVR/X5S/recorder', () => {
  const base = PRODUCTS[0];

  // Smart Lock Proximity Card placed in nvr-storage bucket (reproduces live Shopify bug)
  const proximityCard = {
    ...base,
    id: 'shopify-card-cs-dl-ic-cpu-r200-gr',
    sku: 'CS-DL-IC-CPU-R200-GR',
    name: 'CARD CS-DL-IC-CPU-R200-GR',
    category: 'nvr-storage' as const,
    categoryLabel: 'NVR & Accessories',
    shopifyProductType: 'Accessories',
    shopifyTags: ['Smart Lock', '2 Years Warranty'],
    description: 'Encrypted CPU proximity card for EZVIZ smart locks. 2 Years Warranty.',
  };
  const cardProfile = getProductDetailProfile(proximityCard);
  assert.doesNotMatch(cardProfile.overviewHeading, /multi-camera recording|nvr/i);
  assert.match(cardProfile.overviewHeading, /tap-to-unlock|smart locks/i);
  assert.deepEqual(
    cardProfile.overviewFeatures.map((f) => f.title),
    [
      'Encrypted CPU Security',
      'Instant Tap-to-Unlock',
      'Easy EZVIZ App Management',
      'Durable Everyday Design',
      'Fits Compatible EZVIZ Smart Locks',
      'No Battery, No Charging',
    ]
  );

  // Generic non-NVR accessory in nvr-storage bucket must NEVER trigger NVR template
  const bracket = {
    ...base,
    id: 'shopify-wall-bracket',
    sku: 'CS-CMT-BRACKET',
    name: 'EZVIZ Outdoor Wall Mount Bracket',
    category: 'nvr-storage' as const,
    categoryLabel: 'NVR & Accessories',
    shopifyProductType: 'Accessories',
    shopifyTags: ['Accessories'],
  };
  const bracketProfile = getProductDetailProfile(bracket);
  assert.doesNotMatch(bracketProfile.overviewHeading, /multi-camera recording|nvr/i);
  assert.ok(
    bracketProfile.overviewFeatures.every((f) => !/SATA HDD|Wi-Fi NVR|HDMI/i.test(f.title))
  );

  // Explicit NVR ("X5S" / "NVR" / "Recorder") DOES trigger the NVR template
  const x5sNvr = {
    ...base,
    id: 'shopify-x5s-8',
    sku: 'CS-X5S-R100-8W',
    name: 'X5S-8',
    category: 'nvr-storage' as const,
    categoryLabel: 'NVR & Accessories',
    shopifyProductType: 'NVR',
    shopifyTags: ['NVR'],
  };
  const nvrProfile = getProductDetailProfile(x5sNvr);
  assert.match(nvrProfile.overviewHeading, /multi-camera recording/i);
  assert.ok(nvrProfile.overviewFeatures.some((f) => /8 TB SATA HDD/i.test(f.title)));
});

test('resolveProductWarrantyLabel reads Shopify tags/description and defaults to 2-Year EZVIZ Warranty', async () => {
  const { resolveProductWarrantyLabel } = await import('./pdpLogic');

  assert.equal(
    resolveProductWarrantyLabel({
      shopifyTags: ['2 Years Warranty', 'Smart Lock'],
      description: 'Official EZVIZ accessory.',
      tagline: '',
      specs: [],
      warranty: '1-Year EZVIZ Local Warranty',
    }),
    '2-Year EZVIZ Warranty'
  );

  assert.equal(
    resolveProductWarrantyLabel({
      shopifyTags: [],
      description: 'Backed by 3-Year Warranty from EZVIZ.',
      tagline: '',
      specs: [],
      warranty: '1-Year EZVIZ Local Warranty',
    }),
    '3-Year EZVIZ Warranty'
  );

  assert.equal(
    resolveProductWarrantyLabel({
      shopifyTags: [],
      description: 'Standard smart camera with night vision.',
      tagline: '',
      specs: [],
      warranty: '1-Year EZVIZ Local Warranty',
    }),
    '2-Year EZVIZ Warranty'
  );
});

test('resolveProductDetailHandle prioritizes normalized route handle for immediate mount fetch and falls back to product handle/id', () => {
  const sample = { id: 'ezviz-ty1-pro', shopifyHandle: 'ty1-pro-2mp' };
  assert.equal(resolveProductDetailHandle('  TY1-Pro-2MP  ', sample), 'ty1-pro-2mp');
  assert.equal(resolveProductDetailHandle('h9c-dual-3k', null), 'h9c-dual-3k');
  assert.equal(resolveProductDetailHandle(undefined, sample), 'ty1-pro-2mp');
  assert.equal(
    resolveProductDetailHandle('', { id: 'ezviz-h8c-pro-4k' }),
    'ezviz-h8c-pro-4k'
  );
  assert.equal(resolveProductDetailHandle(null, null), '');
});

