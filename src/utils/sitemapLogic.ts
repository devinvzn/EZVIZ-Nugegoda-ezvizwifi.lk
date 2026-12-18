export interface SitemapEntry {
  loc: string;
  lastmod?: string;
  changefreq?: 'daily' | 'weekly' | 'monthly';
  priority?: string;
}

export interface ShopifySitemapProduct {
  handle: string;
  updatedAt?: string;
}

export interface SitemapEnvConfig {
  SHOPIFY_STORE_DOMAIN?: string;
  VITE_SHOPIFY_STORE_DOMAIN?: string;
  SHOPIFY_STOREFRONT_ACCESS_TOKEN?: string;
  VITE_SHOPIFY_STOREFRONT_TOKEN?: string;
  VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN?: string;
  SHOPIFY_STOREFRONT_TOKEN?: string;
  SHOPIFY_API_VERSION?: string;
  VITE_SHOPIFY_API_VERSION?: string;
}

export const SITEMAP_SITE_ORIGIN = 'https://ezvizwifi.lk';
export const DEFAULT_SITEMAP_SHOPIFY_DOMAIN =
  'ezviz-wifi-hub-s54mx-bbz82ev0.myshopify.com';
export const DEFAULT_SITEMAP_API_VERSION = '2026-10';

const PRIVATE_TOKEN_REGEX = /^shp(?:at|ss|ca)_/i;
const VALID_MYSHOPIFY_DOMAIN_REGEX =
  /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.myshopify\.com$/i;
const VALID_API_VERSION_REGEX = /^\d{4}-\d{2}$/;

export const STATIC_SITEMAP_ROUTES: ReadonlyArray<{
  path: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
}> = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/products', changefreq: 'daily', priority: '0.9' },
  { path: '/about', changefreq: 'monthly', priority: '0.7' },
  { path: '/contact', changefreq: 'monthly', priority: '0.7' },
  { path: '/refund-policy', changefreq: 'monthly', priority: '0.4' },
  { path: '/privacy-policy', changefreq: 'monthly', priority: '0.4' },
  { path: '/terms', changefreq: 'monthly', priority: '0.4' },
] as const;

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function formatIsoDateOnly(input?: string | Date): string | undefined {
  if (!input) return undefined;
  const parsed = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return parsed.toISOString().slice(0, 10);
}

/**
 * Validates and normalizes the Shopify store domain to an explicit *.myshopify.com host
 * so server-side sitemap fetches can never be redirected to arbitrary or internal hosts.
 */
export function resolveSafeShopifyDomain(rawDomain?: string): string {
  const trimmed = (rawDomain || '')
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/, '')
    .toLowerCase();

  if (trimmed && VALID_MYSHOPIFY_DOMAIN_REGEX.test(trimmed)) {
    return trimmed;
  }
  return DEFAULT_SITEMAP_SHOPIFY_DOMAIN;
}

export function resolveSafeApiVersion(rawVersion?: string): string {
  const trimmed = (rawVersion || '').trim();
  if (trimmed && VALID_API_VERSION_REGEX.test(trimmed)) {
    return trimmed;
  }
  return DEFAULT_SITEMAP_API_VERSION;
}

export function resolvePublicStorefrontToken(env: SitemapEnvConfig): string {
  const candidates = [
    env.SHOPIFY_STOREFRONT_ACCESS_TOKEN,
    env.VITE_SHOPIFY_STOREFRONT_TOKEN,
    env.VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN,
    env.SHOPIFY_STOREFRONT_TOKEN,
  ];
  for (const candidate of candidates) {
    const trimmed = candidate?.trim();
    if (!trimmed) continue;
    if (PRIVATE_TOKEN_REGEX.test(trimmed)) continue;
    return trimmed;
  }
  return '';
}

export function buildSitemapEntries(
  products: readonly ShopifySitemapProduct[],
  origin: string = SITEMAP_SITE_ORIGIN,
  now: Date = new Date()
): SitemapEntry[] {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const today = formatIsoDateOnly(now);

  const entries: SitemapEntry[] = STATIC_SITEMAP_ROUTES.map((route) => ({
    loc: route.path === '/' ? `${cleanOrigin}/` : `${cleanOrigin}${route.path}`,
    lastmod: today,
    changefreq: route.changefreq,
    priority: route.priority,
  }));

  const seenHandles = new Set<string>();
  for (const item of products) {
    const cleanHandle = (item.handle || '').trim();
    if (!cleanHandle) continue;
    const normalizedKey = cleanHandle.toLowerCase();
    if (normalizedKey === 'service-charge') continue;
    if (seenHandles.has(normalizedKey)) continue;
    seenHandles.add(normalizedKey);

    entries.push({
      loc: `${cleanOrigin}/products/${encodeURIComponent(cleanHandle)}`,
      lastmod: formatIsoDateOnly(item.updatedAt) || today,
      changefreq: 'daily',
      priority: '0.8',
    });
  }

  return entries;
}

export function renderSitemapXml(entries: readonly SitemapEntry[]): string {
  const urlBlocks = entries.map((entry) => {
    const lines = [
      '  <url>',
      `    <loc>${escapeXml(entry.loc)}</loc>`,
    ];
    if (entry.lastmod) {
      lines.push(`    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`);
    }
    if (entry.changefreq) {
      lines.push(`    <changefreq>${escapeXml(entry.changefreq)}</changefreq>`);
    }
    if (entry.priority) {
      lines.push(`    <priority>${escapeXml(entry.priority)}</priority>`);
    }
    lines.push('  </url>');
    return lines.join('\n');
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urlBlocks,
    '</urlset>',
  ].join('\n');
}

const ACTIVE_PRODUCTS_SITEMAP_QUERY = /* GraphQL */ `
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

interface GraphQlSitemapResponse {
  data?: {
    products?: {
      pageInfo?: {
        hasNextPage?: boolean;
        endCursor?: string | null;
      };
      edges?: Array<{
        node?: {
          handle?: string;
          updatedAt?: string;
        };
      }>;
    };
  };
  errors?: Array<{ message?: string }>;
}

/**
 * Fetches all active product handles from the Shopify Storefront API using pagination.
 * Returns an empty array gracefully if credentials are missing or the upstream request fails.
 */
export async function fetchActiveShopifyHandles(
  env: SitemapEnvConfig,
  fetchImpl: typeof fetch = fetch,
  timeoutMs = 8000
): Promise<ShopifySitemapProduct[]> {
  const token = resolvePublicStorefrontToken(env);
  if (!token) {
    return [];
  }

  const domain = resolveSafeShopifyDomain(
    env.SHOPIFY_STORE_DOMAIN || env.VITE_SHOPIFY_STORE_DOMAIN
  );
  const apiVersion = resolveSafeApiVersion(
    env.SHOPIFY_API_VERSION || env.VITE_SHOPIFY_API_VERSION
  );
  const endpoint = `https://${domain}/api/${apiVersion}/graphql.json`;

  const collected: ShopifySitemapProduct[] = [];
  let cursor: string | null = null;
  const maxPages = 20;

  for (let page = 0; page < maxPages; page++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetchImpl(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'X-Shopify-Storefront-Access-Token': token,
        },
        body: JSON.stringify({
          query: ACTIVE_PRODUCTS_SITEMAP_QUERY,
          variables: { cursor },
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        break;
      }

      const json = (await response.json()) as GraphQlSitemapResponse;
      const connection = json.data?.products;
      const edges = connection?.edges ?? [];

      for (const edge of edges) {
        const handle = edge?.node?.handle?.trim();
        if (handle) {
          collected.push({
            handle,
            updatedAt: edge.node?.updatedAt,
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

  return collected;
}

export async function generateDynamicSitemapXml(
  env: SitemapEnvConfig,
  options?: {
    origin?: string;
    fetchImpl?: typeof fetch;
    now?: Date;
  }
): Promise<string> {
  const products = await fetchActiveShopifyHandles(
    env,
    options?.fetchImpl ?? fetch
  );
  const entries = buildSitemapEntries(
    products,
    options?.origin ?? SITEMAP_SITE_ORIGIN,
    options?.now ?? new Date()
  );
  return renderSitemapXml(entries);
}
