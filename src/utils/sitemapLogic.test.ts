import test from 'node:test';
import assert from 'node:assert/strict';
import sitemapHandler, { buildSitemapXml } from '../../api/sitemap.js';
import {
  buildSitemapEntries,
  DEFAULT_SITEMAP_SHOPIFY_DOMAIN,
  escapeXml,
  generateDynamicSitemapXml,
  renderSitemapXml,
  resolvePublicStorefrontToken,
  resolveSafeShopifyDomain,
} from './sitemapLogic';

test('escapeXml encodes special XML characters cleanly', () => {
  assert.equal(
    escapeXml(`https://ezvizwifi.lk/products/h9c&2k<"test">'1'`),
    'https://ezvizwifi.lk/products/h9c&amp;2k&lt;&quot;test&quot;&gt;&apos;1&apos;'
  );
});

test('resolveSafeShopifyDomain only allows *.myshopify.com hosts and rejects internal/arbitrary URLs', () => {
  assert.equal(
    resolveSafeShopifyDomain('https://ezviz-wifi-hub-s54mx-bbz82ev0.myshopify.com/'),
    'ezviz-wifi-hub-s54mx-bbz82ev0.myshopify.com'
  );
  assert.equal(
    resolveSafeShopifyDomain('http://127.0.0.1:8080'),
    DEFAULT_SITEMAP_SHOPIFY_DOMAIN
  );
  assert.equal(
    resolveSafeShopifyDomain('169.254.169.254'),
    DEFAULT_SITEMAP_SHOPIFY_DOMAIN
  );
  assert.equal(
    resolveSafeShopifyDomain('evil.com/api'),
    DEFAULT_SITEMAP_SHOPIFY_DOMAIN
  );
});

test('resolvePublicStorefrontToken blocks private shpat_/shpss_/shpca_ tokens', () => {
  assert.equal(
    resolvePublicStorefrontToken({
      SHOPIFY_STOREFRONT_ACCESS_TOKEN: 'shpat_private_admin_secret',
    }),
    ''
  );
  assert.equal(
    resolvePublicStorefrontToken({
      SHOPIFY_STOREFRONT_ACCESS_TOKEN: 'shpat_private_admin_secret',
      VITE_SHOPIFY_STOREFRONT_TOKEN: 'public-storefront-token-123',
    }),
    'public-storefront-token-123'
  );
});

test('buildSitemapEntries + renderSitemapXml outputs valid XML with static pages and deduplicated products', () => {
  const entries = buildSitemapEntries(
    [
      { handle: 'h9c-3mp-3mp', updatedAt: '2026-12-01T10:20:30Z' },
      { handle: 'H9C-3MP-3MP', updatedAt: '2026-12-02T10:20:30Z' },
      { handle: 'ty1-pro-2mp', updatedAt: '2026-12-05T08:00:00Z' },
    ],
    'https://ezvizwifi.lk',
    new Date('2026-12-09T00:00:00Z')
  );

  const xml = renderSitemapXml(entries);
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.match(xml, /<loc>https:\/\/ezvizwifi\.lk\/<\/loc>/);
  assert.match(xml, /<loc>https:\/\/ezvizwifi\.lk\/products<\/loc>/);
  assert.match(xml, /<loc>https:\/\/ezvizwifi\.lk\/refund-policy<\/loc>/);
  assert.match(xml, /<loc>https:\/\/ezvizwifi\.lk\/privacy-policy<\/loc>/);
  assert.match(xml, /<loc>https:\/\/ezvizwifi\.lk\/terms<\/loc>/);
  assert.match(xml, /<loc>https:\/\/ezvizwifi\.lk\/products\/h9c-3mp-3mp<\/loc>/);
  assert.match(xml, /<lastmod>2026-12-01<\/lastmod>/);
  assert.match(xml, /<loc>https:\/\/ezvizwifi\.lk\/products\/ty1-pro-2mp<\/loc>/);

  const h9cMatches = xml.match(/\/products\/h9c-3mp-3mp/gi) ?? [];
  assert.equal(h9cMatches.length, 1);
});

test('generateDynamicSitemapXml paginates active Shopify products and degrades safely when token is unset', async () => {
  let callCount = 0;
  const mockFetch = (async () => {
    callCount += 1;
    if (callCount === 1) {
      return new Response(
        JSON.stringify({
          data: {
            products: {
              pageInfo: { hasNextPage: true, endCursor: 'cursor-1' },
              edges: [{ node: { handle: 'eb8-4g-solar', updatedAt: '2026-12-08T12:00:00Z' } }],
            },
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    return new Response(
      JSON.stringify({
        data: {
          products: {
            pageInfo: { hasNextPage: false, endCursor: null },
            edges: [{ node: { handle: 'kingston-128gb', updatedAt: '2026-12-09T01:00:00Z' } }],
          },
        },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }) as unknown as typeof fetch;

  const xml = await generateDynamicSitemapXml(
    {
      SHOPIFY_STORE_DOMAIN: 'ezviz-wifi-hub-s54mx-bbz82ev0.myshopify.com',
      SHOPIFY_STOREFRONT_ACCESS_TOKEN: 'public-token-abc',
    },
    { fetchImpl: mockFetch, now: new Date('2026-12-09T00:00:00Z') }
  );

  assert.equal(callCount, 2);
  assert.match(xml, /https:\/\/ezvizwifi\.lk\/products\/eb8-4g-solar/);
  assert.match(xml, /https:\/\/ezvizwifi\.lk\/products\/kingston-128gb/);

  const fallbackXml = await generateDynamicSitemapXml(
    {},
    { now: new Date('2026-12-09T00:00:00Z') }
  );
  assert.match(fallbackXml, /<loc>https:\/\/ezvizwifi\.lk\/<\/loc>/);
  assert.match(fallbackXml, /<\/urlset>$/);
});

test('Vercel api/sitemap.js handler emits XML with required headers and rejects non-GET/HEAD', async () => {
  const xml = buildSitemapXml(
    [{ handle: 'h8c-pro-2k', updatedAt: '2026-12-08T00:00:00Z' }],
    new Date('2026-12-09T00:00:00Z')
  );
  assert.match(xml, /<loc>https:\/\/ezvizwifi\.lk\/<\/loc>/);
  assert.match(xml, /<loc>https:\/\/ezvizwifi\.lk\/products\/h8c-pro-2k<\/loc>/);

  const headers: Record<string, string> = {};
  let body = '';
  const mockRes = {
    statusCode: 0,
    setHeader(name: string, value: string) {
      headers[name.toLowerCase()] = value;
    },
    end(chunk?: string) {
      body = chunk || '';
    },
  };

  await sitemapHandler({ method: 'POST' }, mockRes);
  assert.equal(mockRes.statusCode, 405);

  await sitemapHandler({ method: 'GET' }, mockRes);
  assert.equal(mockRes.statusCode, 200);
  assert.equal(headers['content-type'], 'application/xml; charset=utf-8');
  assert.equal(headers['cache-control'], 's-maxage=3600, stale-while-revalidate');
  assert.match(body, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(body, /<loc>https:\/\/ezvizwifi\.lk\/<\/loc>/);
});
