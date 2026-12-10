import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const CANONICAL_SITE_ORIGIN = 'https://www.ezvizwifi.lk';
const DEFAULT_SHOPIFY_DOMAIN = 'ezviz-wifi-hub-s54mx-bbz82ev0.myshopify.com';
const DEFAULT_API_VERSION = '2026-10';

const PRIVATE_TOKEN_REGEX = /^shp(?:at|ss|ca)_/i;
const VALID_MYSHOPIFY_DOMAIN_REGEX =
  /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.myshopify\.com$/i;
const VALID_API_VERSION_REGEX = /^\d{4}-\d{2}$/;
const VALID_HANDLE_REGEX = /^[a-z0-9][a-z0-9._-]{0,199}$/i;

const PRODUCT_SEO_QUERY = `
  query ProductStructuredDataByHandle($handle: String!) {
    product(handle: $handle) {
      id
      handle
      title
      vendor
      description
      availableForSale
      featuredImage {
        url
        altText
      }
      images(first: 5) {
        nodes {
          url
        }
      }
      variants(first: 10) {
        nodes {
          id
          title
          sku
          availableForSale
          price {
            amount
            currencyCode
          }
        }
      }
    }
  }
`;

export function escapeHtmlAttr(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function serializeJsonLdSafe(data) {
  return JSON.stringify(data, null, 2)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function stripHtml(raw) {
  return String(raw ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function clampLength(text, maxLength) {
  const normalized = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLength) return normalized;
  const slice = normalized.slice(0, maxLength - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const cut = lastSpace > maxLength * 0.6 ? slice.slice(0, lastSpace) : slice;
  return `${cut.replace(/[,.;:|\-–—\s]+$/, '')}.`;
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

export function extractSafeProductHandle(rawHandle) {
  if (!rawHandle) return null;
  let decoded = String(rawHandle).trim();
  try {
    decoded = decodeURIComponent(decoded).trim();
  } catch {
    decoded = String(rawHandle).trim();
  }
  if (!decoded || !VALID_HANDLE_REGEX.test(decoded)) {
    return null;
  }
  return decoded;
}

function resolveProductBrand(vendor, title) {
  const cleanVendor = String(vendor ?? '').trim();
  if (!cleanVendor || /ezviz/i.test(cleanVendor)) {
    if (title && /\bkingston\b/i.test(title)) return 'Kingston';
    if (title && /\blexar\b/i.test(title)) return 'Lexar';
    return 'EZVIZ';
  }
  return cleanVendor;
}

function formatSchemaPrice(amount) {
  const num = Number.parseFloat(String(amount ?? ''));
  if (!Number.isFinite(num) || num <= 0) return '0';
  return Number.isInteger(num) ? String(num) : num.toFixed(2);
}

/**
 * Builds the Schema.org Product JSON-LD object dynamically from a live
 * Shopify Storefront API product + primary variant object.
 */
export function buildProductJsonLd(
  shopifyProduct,
  origin = CANONICAL_SITE_ORIGIN
) {
  const cleanOrigin = String(origin || CANONICAL_SITE_ORIGIN).replace(/\/+$/, '');
  const variants = Array.isArray(shopifyProduct?.variants?.nodes)
    ? shopifyProduct.variants.nodes
    : [];
  const primaryVariant =
    variants.find((v) => v && v.availableForSale) || variants[0] || null;

  const title = String(shopifyProduct?.title || 'EZVIZ Security Camera')
    .replace(/\s+/g, ' ')
    .trim();
  const handle = String(shopifyProduct?.handle || '').trim();
  const canonicalUrl = `${cleanOrigin}/products/${encodeURIComponent(handle)}`;
  const featuredImageUrl =
    shopifyProduct?.featuredImage?.url ||
    shopifyProduct?.images?.nodes?.[0]?.url ||
    `${cleanOrigin}/logo.png`;
  const cleanDescription =
    stripHtml(shopifyProduct?.description) ||
    `Buy genuine ${title} at EZVIZ WiFi Nugegoda with 2-Year local warranty and islandwide Sri Lanka delivery.`;
  const sku = String(primaryVariant?.sku || handle || '').trim();
  const priceAmount = formatSchemaPrice(primaryVariant?.price?.amount);
  const priceCurrency =
    String(primaryVariant?.price?.currencyCode || 'LKR').trim() || 'LKR';
  const isAvailable =
    typeof primaryVariant?.availableForSale === 'boolean'
      ? primaryVariant.availableForSale && Number.parseFloat(priceAmount) > 0
      : Boolean(shopifyProduct?.availableForSale);

  return {
    '@context': 'https://schema.org/',
    '@type': 'Product',
    name: title,
    image: featuredImageUrl,
    description: clampLength(cleanDescription, 500),
    sku,
    brand: {
      '@type': 'Brand',
      name: resolveProductBrand(shopifyProduct?.vendor, title),
    },
    offers: {
      '@type': 'Offer',
      url: canonicalUrl,
      priceCurrency,
      price: priceAmount,
      availability: isAvailable
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
  };
}

function replaceOrInsertHeadTag(html, regex, replacementTag) {
  if (regex.test(html)) {
    return html.replace(regex, replacementTag);
  }
  return html.replace('</head>', `    ${replacementTag}\n  </head>`);
}

/**
 * Injects dynamic Product JSON-LD and matching <title>, meta description,
 * canonical, OpenGraph, and Twitter tags directly into HTML <head> server-side.
 */
export function injectProductSeoIntoHtml(
  html,
  shopifyProduct,
  origin = CANONICAL_SITE_ORIGIN
) {
  if (!html || !shopifyProduct) return html;

  const productJsonLd = buildProductJsonLd(shopifyProduct, origin);
  const pageTitle = `${productJsonLd.name} Price in Sri Lanka | EZVIZ WiFi Nugegoda`;
  const priceNumber = Number.parseFloat(productJsonLd.offers.price);
  const formattedRs =
    Number.isFinite(priceNumber) && priceNumber > 0
      ? `Rs. ${Math.round(priceNumber).toLocaleString('en-LK')}`
      : '';
  const metaDescription = clampLength(
    `${productJsonLd.name}${formattedRs ? ` — ${formattedRs}` : ''} | 2-Year EZVIZ Warranty. ${productJsonLd.description}`,
    160
  );
  const canonicalUrl = productJsonLd.offers.url;
  const ogImage = productJsonLd.image;

  let output = html;

  output = replaceOrInsertHeadTag(
    output,
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtmlAttr(pageTitle)}</title>`
  );
  output = replaceOrInsertHeadTag(
    output,
    /<meta\s+name="description"[\s\S]*?\/?>/i,
    `<meta name="description" content="${escapeHtmlAttr(metaDescription)}" />`
  );
  output = replaceOrInsertHeadTag(
    output,
    /<link\s+rel="canonical"[\s\S]*?\/?>/i,
    `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`
  );
  output = replaceOrInsertHeadTag(
    output,
    /<meta\s+property="og:type"[\s\S]*?\/?>/i,
    `<meta property="og:type" content="product" />`
  );
  output = replaceOrInsertHeadTag(
    output,
    /<meta\s+property="og:url"[\s\S]*?\/?>/i,
    `<meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`
  );
  output = replaceOrInsertHeadTag(
    output,
    /<meta\s+property="og:title"[\s\S]*?\/?>/i,
    `<meta property="og:title" content="${escapeHtmlAttr(pageTitle)}" />`
  );
  output = replaceOrInsertHeadTag(
    output,
    /<meta\s+property="og:description"[\s\S]*?\/?>/i,
    `<meta property="og:description" content="${escapeHtmlAttr(metaDescription)}" />`
  );
  output = replaceOrInsertHeadTag(
    output,
    /<meta\s+property="og:image"[\s\S]*?\/?>/i,
    `<meta property="og:image" content="${escapeHtmlAttr(ogImage)}" />`
  );
  output = replaceOrInsertHeadTag(
    output,
    /<meta\s+name="twitter:title"[\s\S]*?\/?>/i,
    `<meta name="twitter:title" content="${escapeHtmlAttr(pageTitle)}" />`
  );
  output = replaceOrInsertHeadTag(
    output,
    /<meta\s+name="twitter:description"[\s\S]*?\/?>/i,
    `<meta name="twitter:description" content="${escapeHtmlAttr(metaDescription)}" />`
  );
  output = replaceOrInsertHeadTag(
    output,
    /<meta\s+name="twitter:image"[\s\S]*?\/?>/i,
    `<meta name="twitter:image" content="${escapeHtmlAttr(ogImage)}" />`
  );

  // Inject dedicated standalone Product JSON-LD script block into <head>
  const productScriptTag = `<script type="application/ld+json" id="ezviz-product-jsonld">\n${serializeJsonLdSafe(productJsonLd)}\n    </script>`;
  output = output.replace(
    /<script\s+type="application\/ld\+json"\s+id="ezviz-product-jsonld">[\s\S]*?<\/script>/i,
    ''
  );
  output = output.replace('</head>', `    ${productScriptTag}\n  </head>`);

  return output;
}

export async function fetchShopifyProductForSeo(
  rawHandle,
  env = process.env,
  fetchImpl = fetch,
  timeoutMs = 6000
) {
  const handle = extractSafeProductHandle(rawHandle);
  const token = resolvePublicToken(env);
  if (!handle || !token) {
    return null;
  }

  const domain = resolveShopifyDomain(env);
  const apiVersion = resolveApiVersion(env);
  const endpoint = `https://${domain}/api/${apiVersion}/graphql.json`;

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
        query: PRODUCT_SEO_QUERY,
        variables: { handle },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return null;
    }

    const payload = await response.json();
    return payload?.data?.product || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function readIndexHtmlFromDisk() {
  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [
    path.resolve(process.cwd(), 'dist/index.html'),
    path.resolve(currentDir, '../dist/index.html'),
    path.resolve(process.cwd(), 'index.html'),
    path.resolve(currentDir, '../index.html'),
  ];
  for (const filePath of candidates) {
    try {
      if (fs.existsSync(filePath)) {
        return fs.readFileSync(filePath, 'utf8');
      }
    } catch {
      // continue checking fallback candidates
    }
  }
  return null;
}

function extractHandleFromRequest(req) {
  const rawUrl = String(req?.url || '/');
  try {
    const parsed = new URL(rawUrl, CANONICAL_SITE_ORIGIN);
    const queryHandle = parsed.searchParams.get('handle');
    if (queryHandle) return extractSafeProductHandle(queryHandle);
    const match = parsed.pathname.match(/^\/products?\/([^/?#]+)/i);
    if (match?.[1]) return extractSafeProductHandle(match[1]);
  } catch {
    // ignore malformed URL
  }
  return null;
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

  let baseHtml = readIndexHtmlFromDisk();
  if (!baseHtml) {
    // Fallback: fetch deployed index.html from canonical origin if disk bundle unavailable
    try {
      const fallbackRes = await fetch(`${CANONICAL_SITE_ORIGIN}/index.html`);
      if (fallbackRes.ok) {
        baseHtml = await fallbackRes.text();
      }
    } catch {
      baseHtml = null;
    }
  }

  if (!baseHtml) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Template unavailable');
    return;
  }

  const handle = extractHandleFromRequest(req);
  let finalHtml = baseHtml;

  if (handle) {
    try {
      const shopifyProduct = await fetchShopifyProductForSeo(handle, process.env);
      if (shopifyProduct) {
        finalHtml = injectProductSeoIntoHtml(
          baseHtml,
          shopifyProduct,
          CANONICAL_SITE_ORIGIN
        );
      }
    } catch {
      finalHtml = baseHtml;
    }
  }

  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader(
    'Cache-Control',
    'public, s-maxage=300, stale-while-revalidate=3600'
  );
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (method === 'HEAD') {
    res.end();
    return;
  }

  res.end(finalHtml);
}
