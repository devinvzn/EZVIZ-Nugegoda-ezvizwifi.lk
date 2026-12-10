import test from 'node:test';
import assert from 'node:assert/strict';
import handler, {
  buildProductJsonLd,
  extractSafeProductHandle,
  injectProductSeoIntoHtml,
  serializeJsonLdSafe,
} from '../../api/product-page.js';

const MOCK_BASE_HTML = `<!doctype html>
<html lang="en-LK">
  <head>
    <meta charset="UTF-8" />
    <title>EZVIZ WiFi Nugegoda | Genuine EZVIZ Security Cameras &amp; Smart Home Sri Lanka</title>
    <meta name="description" content="Default store description" />
    <link rel="canonical" href="https://www.ezvizwifi.lk/" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="https://www.ezvizwifi.lk/" />
    <meta property="og:title" content="Default OG Title" />
    <meta property="og:description" content="Default OG Description" />
    <meta property="og:image" content="https://www.ezvizwifi.lk/logo.png" />
    <meta name="twitter:title" content="Default Twitter Title" />
    <meta name="twitter:description" content="Default Twitter Description" />
    <meta name="twitter:image" content="https://www.ezvizwifi.lk/logo.png" />
  </head>
  <body><div id="root"></div></body>
</html>`;

const SAMPLE_SHOPIFY_PRODUCT = {
  id: 'gid://shopify/Product/123456',
  handle: 'h9c-3mp-3mp',
  title: 'EZVIZ H9c Dual 2K (3MP + 3MP) Outdoor Wi-Fi Camera',
  vendor: 'EZVIZ',
  description:
    'Dual-lens outdoor pan & tilt security camera with color night vision and AI human/vehicle detection.',
  availableForSale: true,
  featuredImage: {
    url: 'https://cdn.shopify.com/s/files/1/ezviz-h9c-dual.png',
    altText: 'EZVIZ H9c Dual 2K',
  },
  images: {
    nodes: [{ url: 'https://cdn.shopify.com/s/files/1/ezviz-h9c-dual.png' }],
  },
  variants: {
    nodes: [
      {
        id: 'gid://shopify/ProductVariant/98765',
        title: 'Default Title',
        sku: 'CS-H9c-R100-8H33WKFL',
        availableForSale: true,
        price: {
          amount: '25900.0',
          currencyCode: 'LKR',
        },
      },
    ],
  },
};

test('buildProductJsonLd produces the exact Schema.org Product structure from Shopify data', () => {
  const jsonLd = buildProductJsonLd(
    SAMPLE_SHOPIFY_PRODUCT,
    'https://www.ezvizwifi.lk'
  );

  assert.deepEqual(jsonLd, {
    '@context': 'https://schema.org/',
    '@type': 'Product',
    name: 'EZVIZ H9c Dual 2K (3MP + 3MP) Outdoor Wi-Fi Camera',
    image: 'https://cdn.shopify.com/s/files/1/ezviz-h9c-dual.png',
    description:
      'Dual-lens outdoor pan & tilt security camera with color night vision and AI human/vehicle detection.',
    sku: 'CS-H9c-R100-8H33WKFL',
    brand: {
      '@type': 'Brand',
      name: 'EZVIZ',
    },
    offers: {
      '@type': 'Offer',
      url: 'https://www.ezvizwifi.lk/products/h9c-3mp-3mp',
      priceCurrency: 'LKR',
      price: '25900',
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
  });
});

test('buildProductJsonLd maps sold-out variants to OutOfStock', () => {
  const soldOutProduct = {
    ...SAMPLE_SHOPIFY_PRODUCT,
    availableForSale: false,
    variants: {
      nodes: [
        {
          id: 'gid://shopify/ProductVariant/111',
          title: 'Default Title',
          sku: 'CS-DL-IC-CPU-R200-GR',
          availableForSale: false,
          price: {
            amount: '1500.0',
            currencyCode: 'LKR',
          },
        },
      ],
    },
  };

  const jsonLd = buildProductJsonLd(soldOutProduct, 'https://www.ezvizwifi.lk');
  assert.equal(jsonLd.sku, 'CS-DL-IC-CPU-R200-GR');
  assert.equal(jsonLd.offers.availability, 'https://schema.org/OutOfStock');
  assert.equal(jsonLd.offers.priceCurrency, 'LKR');
  assert.equal(jsonLd.offers.price, '1500');
  assert.equal(jsonLd.offers.itemCondition, 'https://schema.org/NewCondition');
});

test('serializeJsonLdSafe blocks </script> XSS breakout while remaining valid JSON', () => {
  const hostile = {
    name: 'Camera </script><script>alert(1)</script> & Test',
  };
  const serialized = serializeJsonLdSafe(hostile);
  assert.equal(serialized.includes('</script>'), false);
  assert.ok(serialized.includes('\\u003c/script\\u003e'));
  assert.deepEqual(JSON.parse(serialized), hostile);
});

test('extractSafeProductHandle allows valid Shopify handles and rejects traversal/injection', () => {
  assert.equal(extractSafeProductHandle('h9c-3mp-3mp'), 'h9c-3mp-3mp');
  assert.equal(
    extractSafeProductHandle('card-cs-dl-ic-cpu-r200-gr'),
    'card-cs-dl-ic-cpu-r200-gr'
  );
  assert.equal(extractSafeProductHandle('../etc/passwd'), null);
  assert.equal(extractSafeProductHandle('foo<script>'), null);
  assert.equal(extractSafeProductHandle(''), null);
});

test('injectProductSeoIntoHtml embeds Product JSON-LD script and updates head tags server-side', () => {
  const html = injectProductSeoIntoHtml(
    MOCK_BASE_HTML,
    SAMPLE_SHOPIFY_PRODUCT,
    'https://www.ezvizwifi.lk'
  );

  assert.match(
    html,
    /<title>EZVIZ H9c Dual 2K \(3MP \+ 3MP\) Outdoor Wi-Fi Camera Price in Sri Lanka \| EZVIZ WiFi Nugegoda<\/title>/
  );
  assert.match(
    html,
    /<link rel="canonical" href="https:\/\/www\.ezvizwifi\.lk\/products\/h9c-3mp-3mp" \/>/
  );
  assert.match(html, /<meta property="og:type" content="product" \/>/);
  assert.match(
    html,
    /<meta property="og:image" content="https:\/\/cdn\.shopify\.com\/s\/files\/1\/ezviz-h9c-dual\.png" \/>/
  );

  const match = html.match(
    /<script type="application\/ld\+json" id="ezviz-product-jsonld">([\s\S]*?)<\/script>/
  );
  assert.ok(match, 'Expected standalone #ezviz-product-jsonld script in <head>');
  const parsed = JSON.parse(match[1]);
  assert.equal(parsed['@type'], 'Product');
  assert.equal(parsed.name, SAMPLE_SHOPIFY_PRODUCT.title);
  assert.equal(parsed.sku, 'CS-H9c-R100-8H33WKFL');
  assert.equal(parsed.offers.price, '25900');
  assert.equal(parsed.offers.priceCurrency, 'LKR');
  assert.equal(parsed.offers.availability, 'https://schema.org/InStock');
});

test('product-page serverless handler rejects non-GET/HEAD methods with 405 and returns 200 HTML for GET', async () => {
  const headers: Record<string, string> = {};
  let body = '';
  const postRes = {
    statusCode: 0,
    setHeader(k: string, v: string) {
      headers[k.toLowerCase()] = v;
    },
    end(chunk?: string) {
      body = chunk ?? '';
    },
  };

  await handler({ method: 'POST', url: '/products/h9c-3mp-3mp' }, postRes);
  assert.equal(postRes.statusCode, 405);
  assert.equal(headers.allow, 'GET, HEAD');
  assert.equal(body, 'Method Not Allowed');

  const getHeaders: Record<string, string> = {};
  let getBody = '';
  const getRes = {
    statusCode: 0,
    setHeader(k: string, v: string) {
      getHeaders[k.toLowerCase()] = v;
    },
    end(chunk?: string) {
      getBody = chunk ?? '';
    },
  };

  // Unknown handle degrades gracefully to valid base HTML
  await handler({ method: 'GET', url: '/products/non-existent-handle-xyz' }, getRes);
  assert.equal(getRes.statusCode, 200);
  assert.match(getHeaders['content-type'], /text\/html/i);
  assert.match(getBody, /<!doctype html>/i);
});
