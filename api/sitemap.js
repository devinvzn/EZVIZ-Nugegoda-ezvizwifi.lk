const SITE_ORIGIN = 'https://ezvizwifi.lk';
const DEFAULT_SHOPIFY_DOMAIN = 'ezviz-wifi-hub-s54mx-bbz82ev0.myshopify.com';
const DEFAULT_API_VERSION = '2026-10';

const PRIVATE_TOKEN_REGEX = /^shp(?:at|ss|ca)_/i;
const VALID_MYSHOPIFY_DOMAIN_REGEX =
  /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.myshopify\.com$/i;
const VALID_API_VERSION_REGEX = /^\d{4}-\d{2}$/;

const STATIC_PAGES = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/products', changefreq: 'daily', priority: '0.9' },
  { path: '/about', changefreq: 'monthly', priority: '0.7' },
  { path: '/contact', changefreq: 'monthly', priority: '0.7' },
  { path: '/refund-policy', changefreq: 'monthly', priority: '0.4' },
  { path: '/privacy-policy', changefreq: 'monthly', priority: '0.4' },
  { path: '/terms', changefreq: 'monthly', priority: '0.4' },
];

const ACTIVE_PRODUCTS_QUERY = `
  query ActiveProductsForSitemap($cursor: String) {
    products(first: 250, after: $cursor, query: "status:active") {
      pageInfo {
        hasNextPage
        endCursor
      }
      edges {
        node {
          handle
          updatedAt
        }
      }
    }
  }
`;

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatDateOnly(input) {
  if (!input) return undefined;
  const parsed = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return parsed.toISOString().slice(0, 10);
}

function resolveShopifyDomain(env) {
  const raw =
    env.SHOPIFY_STORE_DOMAIN ||
    env.VITE_SHOPIFY_STORE_DOMAIN ||
    DEFAULT_SHOPIFY_DOMAIN;
  const cleaned = String(raw)
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/, '')
    .toLowerCase();
  return VALID_MYSHOPIFY_DOMAIN_REGEX.test(cleaned)
    ? cleaned
    : DEFAULT_SHOPIFY_DOMAIN;
}

function resolveApiVersion(env) {
  const raw =
    env.SHOPIFY_API_VERSION ||
    env.VITE_SHOPIFY_API_VERSION ||
    DEFAULT_API_VERSION;
  const cleaned = String(raw).trim();
  return VALID_API_VERSION_REGEX.test(cleaned) ? cleaned : DEFAULT_API_VERSION;
}

function resolvePublicToken(env) {
  const candidates = [
    env.SHOPIFY_STOREFRONT_ACCESS_TOKEN,
    env.VITE_SHOPIFY_STOREFRONT_TOKEN,
    env.VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN,
    env.SHOPIFY_STOREFRONT_TOKEN,
  ];
  for (const candidate of candidates) {
    const trimmed = typeof candidate === 'string' ? candidate.trim() : '';
    if (!trimmed || PRIVATE_TOKEN_REGEX.test(trimmed)) continue;
    return trimmed;
  }
  return '';
}

async function fetchActiveProductHandles(env, fetchImpl = fetch) {
  const token = resolvePublicToken(env);
  if (!token) {
    return [];
  }

  const domain = resolveShopifyDomain(env);
  const apiVersion = resolveApiVersion(env);
  const endpoint = `https://${domain}/api/${apiVersion}/graphql.json`;

  const products = [];
  let cursor = null;
  const maxPages = 10;

  for (let page = 0; page < maxPages; page++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    try {
      const response = await fetchImpl(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'X-Shopify-Storefront-Access-Token': token,
        },
        body: JSON.stringify({
          query: ACTIVE_PRODUCTS_QUERY,
          variables: { cursor },
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        break;
      }

      const payload = await response.json();
      const connection = payload?.data?.products;
      const edges = Array.isArray(connection?.edges) ? connection.edges : [];

      for (const edge of edges) {
        const handle = edge?.node?.handle ? String(edge.node.handle).trim() : '';
        if (handle) {
          products.push({
            handle,
            updatedAt: edge.node.updatedAt,
          });
        }
      }

      if (connection?.pageInfo?.hasNextPage && connection.pageInfo.endCursor) {
        cursor = connection.pageInfo.endCursor;
      } else {
        break;
      }
    } catch {
      break;
    } finally {
      clearTimeout(timer);
    }
  }

  return products;
}

export function buildSitemapXml(products = [], now = new Date()) {
  const today = formatDateOnly(now);
  const entries = STATIC_PAGES.map((page) => ({
    loc: page.path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${page.path}`,
    lastmod: today,
    changefreq: page.changefreq,
    priority: page.priority,
  }));

  const seenHandles = new Set();
  for (const item of products) {
    const cleanHandle = item?.handle ? String(item.handle).trim() : '';
    if (!cleanHandle) continue;
    const key = cleanHandle.toLowerCase();
    if (seenHandles.has(key)) continue;
    seenHandles.add(key);

    entries.push({
      loc: `${SITE_ORIGIN}/products/${encodeURIComponent(cleanHandle)}`,
      lastmod: formatDateOnly(item.updatedAt) || today,
      changefreq: 'daily',
      priority: '0.8',
    });
  }

  const urlBlocks = entries.map((entry) =>
    [
      '  <url>',
      `    <loc>${escapeXml(entry.loc)}</loc>`,
      entry.lastmod ? `    <lastmod>${escapeXml(entry.lastmod)}</lastmod>` : null,
      `    <changefreq>${escapeXml(entry.changefreq)}</changefreq>`,
      `    <priority>${escapeXml(entry.priority)}</priority>`,
      '  </url>',
    ]
      .filter(Boolean)
      .join('\n')
  );

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urlBlocks,
    '</urlset>',
  ].join('\n');
}

export default async function handler(req, res) {
  const method = String(req?.method || 'GET').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') {
    res.statusCode = 405;
    res.setHeader('Allow', 'GET, HEAD');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Method Not Allowed');
    return;
  }

  let products = [];
  try {
    products = await fetchActiveProductHandles(process.env);
  } catch {
    products = [];
  }

  const xml = buildSitemapXml(products);

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (method === 'HEAD') {
    res.end();
    return;
  }

  res.end(xml);
}
