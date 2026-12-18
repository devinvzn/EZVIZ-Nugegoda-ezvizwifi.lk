import { Product, ProductCategory, StorageVariant } from '../data/products';

export interface ShopifyMoney {
  amount: string;
  currencyCode: string;
}

export interface ShopifyRawVariantNode {
  id: string;
  title: string;
  sku?: string | null;
  availableForSale: boolean;
  quantityAvailable?: number | null;
  price: ShopifyMoney;
  compareAtPrice?: ShopifyMoney | null;
}

export const DEFAULT_SHOPIFY_STORE_DOMAIN =
  'ezviz-wifi-hub-s54mx-bbz82ev0.myshopify.com';
export const DEFAULT_SHOPIFY_API_VERSION = '2026-10';
export const SERVICE_CHARGE_PRODUCT_HANDLE = 'service-charge';
export const INTERNAL_FEE_PRODUCT_TAG = 'internal-fee';
export const MAX_SERVICE_CHARGE_LINE_QTY = 1_000_000;

export interface InternalFeeCheckableProduct {
  handle?: string | null;
  shopifyHandle?: string | null;
  productHandle?: string | null;
  tags?: ReadonlyArray<string> | null;
  shopifyTags?: ReadonlyArray<string> | null;
}

/**
 * Returns true if a Shopify product (raw node, mapped Product, or cart line)
 * represents an internal fee item that must stay hidden across the storefront.
 */
export function isInternalFeeProduct(
  product: InternalFeeCheckableProduct | null | undefined
): boolean {
  if (!product) return false;
  const handle = (
    product.handle ??
    product.shopifyHandle ??
    product.productHandle ??
    ''
  )
    .trim()
    .toLowerCase();
  if (handle === SERVICE_CHARGE_PRODUCT_HANDLE) {
    return true;
  }

  const tagList = [
    ...(Array.isArray(product.tags) ? product.tags : []),
    ...(Array.isArray(product.shopifyTags) ? product.shopifyTags : []),
  ];
  return tagList.some(
    (tag) =>
      typeof tag === 'string' &&
      tag.trim().toLowerCase() === INTERNAL_FEE_PRODUCT_TAG
  );
}

/**
 * Excludes any internal fee / service-charge products from storefront listings,
 * search results, related products, and catalog counts.
 */
export function filterOutInternalFeeProducts<
  T extends InternalFeeCheckableProduct,
>(products: readonly T[]): T[] {
  return products.filter((item) => !isInternalFeeProduct(item));
}

/**
 * Extracts the valid Shopify ProductVariant GID for the internal `service-charge`
 * product (Rs. 1.00 per unit) from raw Storefront product nodes.
 */
export function extractServiceChargeVariantId(
  nodes: ReadonlyArray<{
    handle?: string | null;
    variants?: {
      nodes?: ReadonlyArray<{
        id?: string | null;
        availableForSale?: boolean;
      }>;
    } | null;
  }>
): string | null {
  for (const node of nodes) {
    const handle = (node?.handle ?? '').trim().toLowerCase();
    if (handle !== SERVICE_CHARGE_PRODUCT_HANDLE) continue;
    const variantNodes = node.variants?.nodes ?? [];
    const available = variantNodes.find(
      (v) => v?.availableForSale !== false && isValidShopifyVariantGid(v?.id)
    );
    if (available && isValidShopifyVariantGid(available.id)) {
      return available.id.trim();
    }
    const fallback = variantNodes.find((v) => isValidShopifyVariantGid(v?.id));
    if (fallback && isValidShopifyVariantGid(fallback.id)) {
      return fallback.id.trim();
    }
  }
  return null;
}

const TRANSIENT_FETCH_ERROR_PATTERN =
  /failed to fetch|networkerror|load failed|network request failed|fetch failed|err_network|econnreset|etimedout|aborted/i;

/**
 * Returns true when a browser fetch exception indicates a transient network,
 * TLS, timeout, or connection-reset failure that should be retried automatically.
 */
export function isTransientShopifyFetchError(err: unknown): boolean {
  if (!err) return false;
  if (err instanceof Error) {
    if (err.name === 'AbortError') return true;
    if (TRANSIENT_FETCH_ERROR_PATTERN.test(err.message)) return true;
    if (err.name === 'TypeError' && /fetch/i.test(err.message)) return true;
  }
  if (typeof err === 'string') {
    return TRANSIENT_FETCH_ERROR_PATTERN.test(err);
  }
  return false;
}

/**
 * Returns true for transient HTTP statuses that warrant automatic retry.
 */
export function isRetryableShopifyHttpStatus(status: number): boolean {
  return (
    status === 408 ||
    status === 429 ||
    status === 500 ||
    status === 502 ||
    status === 503 ||
    status === 504
  );
}

/**
 * Returns a bounded exponential backoff delay (in ms) before retrying a
 * transient Shopify Storefront API request.
 */
export function getShopifyRetryDelayMs(attemptIndex: number): number {
  const safeAttempt = Number.isFinite(attemptIndex)
    ? Math.max(0, Math.floor(attemptIndex))
    : 0;
  const delays = [400, 1000, 2000];
  return delays[Math.min(safeAttempt, delays.length - 1)];
}

export interface ShopifyRawProductNode {
  id: string;
  handle: string;
  title: string;
  vendor?: string | null;
  description: string;
  descriptionHtml?: string | null;
  createdAt?: string | null;
  productType?: string | null;
  tags?: string[] | null;
  collections?: {
    nodes: Array<{
      handle: string;
      title: string;
    }>;
  } | null;
  availableForSale: boolean;
  priceRange?: {
    minVariantPrice?: ShopifyMoney | null;
    maxVariantPrice?: ShopifyMoney | null;
  } | null;
  featuredImage?: {
    url: string;
    altText?: string | null;
  } | null;
  images?: {
    nodes: Array<{
      url: string;
      altText?: string | null;
    }>;
  } | null;
  variants: {
    nodes: ShopifyRawVariantNode[];
  };
}

export interface ShopifyStoreStatus {
  configured: boolean;
  connected: boolean;
  storeDomain?: string;
  apiVersion?: string;
  shopName?: string;
  currencyCode?: string;
  shopUrl?: string;
  matchedCount?: number;
  shopifyProductCount?: number;
  privateTokenRejected?: boolean;
  error?: string;
}

export interface ShopifyCheckoutItemInput {
  sku: string;
  name: string;
  quantity: number;
  shopifyVariantId?: string;
  variantLabel?: string;
  includeInstallation?: boolean;
}

export interface ShopifyCheckoutCustomerInput {
  fullName?: string;
  phone?: string;
  district?: string;
  address?: string;
  notes?: string;
}

export interface ShopifyCheckoutRequest {
  items: ShopifyCheckoutItemInput[];
  deliveryZone?: 'pickup' | 'colombo' | 'islandwide';
  customer?: ShopifyCheckoutCustomerInput;
}

export interface ShopifyCheckoutSuccess {
  ok: true;
  cartId: string;
  checkoutUrl: string;
  totalAmount: string;
  currencyCode: string;
  matchedItemCount: number;
  unmatchedItems: string[];
}

export interface ShopifyCheckoutFailure {
  ok: false;
  code:
    | 'SHOPIFY_NOT_CONFIGURED'
    | 'INVALID_PAYLOAD'
    | 'NO_MATCHING_VARIANTS'
    | 'SHOPIFY_API_ERROR'
    | 'UNSAFE_CHECKOUT_URL';
  message: string;
  unmatchedItems?: string[];
}

export interface ShopifyProductDetailMedia {
  id: string;
  kind: 'image' | 'video' | 'external_video';
  url: string;
  previewUrl?: string;
  alt: string;
}

export interface ShopifyProductDetailVariant {
  id: string;
  title: string;
  sku: string;
  availableForSale: boolean;
  quantityAvailable?: number | null;
  price: number;
  compareAtPrice?: number;
  shopifyVariantId?: string;
}

export interface ShopifyProductDetailData {
  id: string;
  handle: string;
  title: string;
  vendor: string;
  productType: string;
  tags?: string[];
  collections?: Array<{ handle: string; title: string }>;
  description: string;
  descriptionHtml: string;
  availableForSale: boolean;
  media: ShopifyProductDetailMedia[];
  variants: ShopifyProductDetailVariant[];
  relatedProducts: Product[];
}

export interface ShopifyProductByHandleResponse {
  configured: boolean;
  connected: boolean;
  found: boolean;
  product?: ShopifyProductDetailData;
  error?: string;
}

export type ShopifyCheckoutResponse =
  | ShopifyCheckoutSuccess
  | ShopifyCheckoutFailure;

export interface ShopifyRawCartLineNode {
  id: string;
  quantity: number;
  cost?: {
    totalAmount?: ShopifyMoney | null;
    amountPerQuantity?: ShopifyMoney | null;
  } | null;
  merchandise?: {
    id?: string;
    title?: string | null;
    sku?: string | null;
    availableForSale?: boolean;
    quantityAvailable?: number | null;
    price?: ShopifyMoney | null;
    image?: {
      url: string;
      altText?: string | null;
    } | null;
    product?: {
      id?: string;
      handle?: string;
      title?: string;
      featuredImage?: {
        url: string;
        altText?: string | null;
      } | null;
    } | null;
  } | null;
}

export interface ShopifyRawCart {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost?: {
    subtotalAmount?: ShopifyMoney | null;
    totalAmount?: ShopifyMoney | null;
  } | null;
  lines?: {
    nodes: ShopifyRawCartLineNode[];
  } | null;
}

export interface ShopifyCartLineData {
  id: string;
  quantity: number;
  merchandiseId: string;
  productId: string;
  productHandle: string;
  title: string;
  variantTitle: string;
  sku: string;
  image: string;
  unitPrice: number;
  linePrice: number;
  currencyCode: string;
  availableForSale: boolean;
  quantityAvailable: number | null;
}

export interface ShopifyCartData {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  subtotal: number;
  currencyCode: string;
  lines: ShopifyCartLineData[];
}

export interface ShopifyCartApiResponse {
  ok: boolean;
  configured: boolean;
  connected: boolean;
  cart?: ShopifyCartData | null;
  code?: string;
  message?: string;
}

export function isValidShopifyHandle(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  const cleaned = raw.trim().toLowerCase();
  return /^[a-z0-9][a-z0-9_-]{0,120}$/.test(cleaned);
}

export function normalizeSafeVideoEmbedUrl(raw: string | undefined | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    // YouTube
    if (host === 'youtu.be') {
      const id = parsed.pathname.replace(/^\//, '').split('/')[0];
      if (/^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return `https://www.youtube-nocookie.com/embed/${id}`;
      }
      return null;
    }
    if (
      host === 'youtube.com' ||
      host === 'www.youtube.com' ||
      host === 'www.youtube-nocookie.com'
    ) {
      const vParam = parsed.searchParams.get('v');
      const embedMatch = parsed.pathname.match(/^\/embed\/([a-zA-Z0-9_-]{6,20})$/);
      const videoId = vParam || embedMatch?.[1];
      if (videoId && /^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
        return `https://www.youtube-nocookie.com/embed/${videoId}`;
      }
      return null;
    }
    // Vimeo
    if (host === 'vimeo.com' || host === 'www.vimeo.com' || host === 'player.vimeo.com') {
      const match = parsed.pathname.match(/\/(?:video\/)?(\d{5,14})/);
      if (match?.[1]) {
        return `https://player.vimeo.com/video/${match[1]}`;
      }
      return null;
    }
    return null;
  } catch {
    return null;
  }
}


const PRIVATE_OR_BLOCKED_HOST_PATTERNS = [
  /^localhost$/i,
  /\.local$/i,
  /\.internal$/i,
  /\.localhost$/i,
  /(?:^|\.)lovable\.app$/i,
  /^127\./,
  /^10\./,
  /^0\./,
  /^169\.254\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^\d+(?:\.\d+){3}$/,
];

/**
 * Validates and normalizes a Shopify store hostname to prevent SSRF or malformed URLs.
 * Accepts e.g. "my-shop.myshopify.com" or "https://my-shop.myshopify.com/".
 * Rejects loopback/private IPs, credentials, ports, paths, or invalid hostnames.
 */
export function normalizeShopifyDomain(raw: string | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null;

  let cleaned = raw.trim().toLowerCase();
  if (!cleaned || cleaned.length > 253) return null;

  // Allow users who pasted a full https:// URL without paths/queries
  if (cleaned.startsWith('https://')) {
    cleaned = cleaned.slice('https://'.length);
  } else if (cleaned.startsWith('http://')) {
    cleaned = cleaned.slice('http://'.length);
  }

  // Strip trailing slashes if pasted with a trailing slash
  cleaned = cleaned.replace(/\/+$/, '');

  // Reject path segments, credentials, ports, query strings, fragments, or whitespace
  if (/[/?#@:\s\\]/.test(cleaned) || cleaned.includes('..')) {
    return null;
  }

  for (const pattern of PRIVATE_OR_BLOCKED_HOST_PATTERNS) {
    if (pattern.test(cleaned)) {
      return null;
    }
  }

  // Must be a valid multi-label hostname with alphabetic TLD (2+ chars)
  const hostnameRegex =
    /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
  if (!hostnameRegex.test(cleaned)) {
    return null;
  }

  return cleaned;
}

/**
 * Validates Shopify Storefront API version string (YYYY-MM).
 * Defaults to latest stable version (2026-10).
 */
export function normalizeShopifyApiVersion(raw: string | undefined): string {
  if (!raw || typeof raw !== 'string') return DEFAULT_SHOPIFY_API_VERSION;
  const cleaned = raw.trim();
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(cleaned)
    ? cleaned
    : DEFAULT_SHOPIFY_API_VERSION;
}

/**
 * Ensures the token is a non-empty Shopify public Storefront access token
 * and explicitly rejects private/Admin tokens (shpat_*, shpss_*).
 */
export function isPrivateShopifyToken(raw: string | undefined | null): boolean {
  if (!raw || typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  return /^shp(?:at|ss|ca)_/i.test(trimmed);
}

export function isValidPublicStorefrontToken(
  raw: string | undefined | null
): raw is string {
  if (!raw || typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (trimmed.length < 8 || trimmed.length > 256) return false;
  if (/\s/.test(trimmed)) return false;
  if (isPrivateShopifyToken(trimmed)) return false;
  return true;
}

/**
 * Strictly checks Shopify Storefront ProductVariant GID format.
 */
export function isValidShopifyVariantGid(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^gid:\/\/shopify\/ProductVariant\/\d{1,30}$/.test(value.trim())
  );
}

const VALID_SHOPIFY_CHECKOUT_PATH_REGEX =
  /^\/(?:cart\/c\/|checkouts\/|checkout\/|[\w-]{2,12}\/checkouts\/)/i;

function isBlockedLegacyHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return lower === 'lovable.app' || lower.endsWith('.lovable.app');
}

/**
 * Validates and normalizes line items passed to Shopify's `cartCreate` mutation,
 * ensuring every entry has a valid ProductVariant GID and integer quantity (1..20).
 */
export function buildValidatedCartCreateLines(
  rawLines: ReadonlyArray<{
    merchandiseId?: string | null;
    quantity: number;
  }>
): Array<{ merchandiseId: string; quantity: number }> {
  const validated: Array<{ merchandiseId: string; quantity: number }> = [];
  for (const line of rawLines) {
    if (!isValidShopifyVariantGid(line?.merchandiseId)) continue;
    const rawQty = Number(line.quantity);
    if (!Number.isFinite(rawQty) || rawQty < 1) continue;
    const quantity = Math.max(1, Math.min(20, Math.round(rawQty)));
    validated.push({
      merchandiseId: line.merchandiseId.trim(),
      quantity,
    });
    if (validated.length >= 50) break;
  }
  return validated;
}

function isPrivateOrLocalHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return PRIVATE_OR_BLOCKED_HOST_PATTERNS.some((pattern) => pattern.test(lower));
}

/**
 * Normalizes a Shopify Storefront `checkoutUrl` returned by `cartCreate` or `cart`.
 * Accepts any valid public HTTPS checkout URL returned by Shopify (including custom
 * checkout domains such as `checkout.ezvizwifi.lk` as well as `.myshopify.com`,
 * `checkout.shopify.com`, and `shop.app`), while blocking unsafe protocols,
 * embedded credentials, private/local hosts, and legacy `lovable.app` redirects.
 */
export function normalizeShopifyCheckoutUrl(
  rawUrl: unknown,
  configuredDomain?: string | null
): string | null {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return null;

  const targetDomain =
    normalizeShopifyDomain(configuredDomain ?? undefined) ||
    DEFAULT_SHOPIFY_STORE_DOMAIN;

  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return null;
    if (parsed.username || parsed.password || parsed.port) return null;

    const host = parsed.hostname.toLowerCase();

    // Never allow redirects to legacy lovable.app domains.
    // If Shopify still returned a valid checkout path under a legacy primary domain,
    // rewrite the origin strictly onto the target store domain.
    if (isBlockedLegacyHost(host)) {
      if (!VALID_SHOPIFY_CHECKOUT_PATH_REGEX.test(parsed.pathname)) {
        return null;
      }
      return `https://${targetDomain}${parsed.pathname}${parsed.search}${parsed.hash}`;
    }

    // Reject loopback, private IP, or malformed hostnames
    if (isPrivateOrLocalHostname(host) || !normalizeShopifyDomain(host)) {
      return null;
    }

    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Verifies that a checkout URL returned by Shopify uses HTTPS, has no embedded
 * credentials, targets a valid public domain (such as `checkout.ezvizwifi.lk`
 * or `*.myshopify.com`), and never targets blocked legacy domains (`lovable.app`).
 */
export function isSafeCheckoutUrl(
  rawUrl: unknown,
  _configuredDomain?: string | null
): boolean {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return false;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password || parsed.port) return false;

    const host = parsed.hostname.toLowerCase();
    if (isBlockedLegacyHost(host)) return false;
    if (isPrivateOrLocalHostname(host)) return false;

    return Boolean(normalizeShopifyDomain(host));
  } catch {
    return false;
  }
}

export function isSafeImageUrl(url: string | undefined | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function inferEzvizCategory(
  productType: string | null | undefined,
  tags: string[] | null | undefined,
  title: string,
  collections?: Array<{ handle: string; title: string }> | null,
  vendor?: string | null
): { category: ProductCategory; categoryLabel: string } {
  const collectionTokens = (collections ?? []).flatMap((c) => [
    c.handle,
    c.title,
  ]);
  const haystack = [
    productType ?? '',
    ...(tags ?? []),
    ...collectionTokens,
    title,
  ]
    .join(' ')
    .toLowerCase();

  if (
    /(smart[\s-]?clean|robot[\s-]?vacuum|wet[\s-]?dry|vacuum|mop\b|scrubber|\bre4\b|\bre5\b|\brs2\b|\brs20\b|\brc3\b|\brh1\b|\brh2\b)/.test(
      haystack
    )
  ) {
    return { category: 'smart-cleaning', categoryLabel: 'Smart Cleaning' };
  }
  const memoryCardSurface = [
    productType ?? '',
    vendor ?? '',
    ...(tags ?? []),
    ...collectionTokens,
    title,
  ]
    .join(' ')
    .toLowerCase();
  if (
    /(memory[\s-]?cards?|micro[\s-]?sd(?:xc|hc)?|\bsd[\s-]?card\b|kingston|lexar|sandisk|canvas[\s-]?select|\b633x\b|high[\s-]?endurance)/.test(
      memoryCardSurface
    ) &&
    !/\b(camera|ptz|bullet|doorbell|doorphone|intercom|lock|vacuum|nvr|x5s|x5c|x6-)\b/.test(
      title.toLowerCase()
    )
  ) {
    return { category: 'memory-cards', categoryLabel: 'Memory Cards' };
  }
  if (
    /(nvr\b|storage|hdd|hard[\s-]?drive|x5s|x5c|x6-|bracket|mount|junction[\s-]?box|power[\s-]?adapter|cable|accessor|solar[\s-]?panel)/.test(
      haystack
    )
  ) {
    return { category: 'nvr-storage', categoryLabel: 'NVR & Accessories' };
  }
  if (
    /(sensor|alarm[\s-]?kit|pir\b|water[\s-]?leak|smoke[\s-]?detector|open[\s/-]?close|smart[\s-]?button|\bt1c\b|\bt2c\b|\bt3c\b|\bt4c\b|\bt6\b|\bt9c\b|\bt10c\b)/.test(
      haystack
    )
  ) {
    return { category: 'sensors', categoryLabel: 'Sensors' };
  }
  if (
    /(smart[\s-]?entry|smart[\s-]?lock|\block\b|deadbolt|dl0|dl5|l2s|y3000)/.test(
      haystack
    )
  ) {
    return { category: 'smart-locks', categoryLabel: 'Smart Entry' };
  }
  if (
    /(doorbell|doorphone|intercom|peephole|cp4|cp5|cp7|dp2|db1|db2|hp4|hp5|hp7|ep3x|ep7)/.test(
      haystack
    )
  ) {
    return { category: 'doorbell', categoryLabel: 'Smart Entry' };
  }
  if (
    /(smart[\s-]?home|smart[\s-]?plug|smart[\s-]?bulb|smart[\s-]?switch|air[\s-]?purifier|power[\s-]?station|home[\s-]?gateway|home[\s-]?screen|chime|\bt30\b|\bt31\b|\blb1\b|\bsd7\b|\ba3\b|\bps300\b|\bps600\b|\bps1300\b)/.test(
      haystack
    )
  ) {
    return { category: 'smart-home', categoryLabel: 'Smart Home' };
  }
  if (/(solar|battery|wire[\s-]?free|bc1|bc2|eb3|eb5|eb8|hb8|hb9|cb1|cb2|cb3|cb5|cb8)/.test(haystack)) {
    return { category: 'solar-battery', categoryLabel: 'Battery & 4G' };
  }
  if (/(\b4g\b|poe|lte|\bsim\b|h3c poe|h8c poe|eb8 4g|h8c 4g)/.test(haystack)) {
    return { category: 'poe-4g', categoryLabel: 'Battery & 4G' };
  }
  if (/(dual[\s-]?lens|triple[\s-]?lens|dual[\s-]?cam|\bh9c\b|\bh90\b|\bh7c\b|\bh80x\b|\bc3x\b|bullet|\bh3c\b|\bh3\b|\bc3n\b|\bc3tn\b|\bh4\b)/.test(haystack)) {
    return { category: 'dual-bullet', categoryLabel: 'Dual-Lens & Bullet' };
  }
  if (/(indoor|c6n|c6w|h6c|ty1|ty2|c1c|h1c|c2c|bm1|e6|\bh6\b)/.test(haystack)) {
    return { category: 'indoor', categoryLabel: 'Indoor' };
  }
  return { category: 'outdoor-ptz', categoryLabel: 'Outdoor' };
}

function parseMoneyAmount(amount: string | undefined | null): number {
  if (!amount) return 0;
  const parsed = Number.parseFloat(amount);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed) : 0;
}

export function normalizeSkuKey(raw: string | undefined | null): string {
  if (!raw) return '';
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/**
 * Converts Shopify `descriptionHtml` (or fallback plain-text description) into a
 * clean, properly spaced summary without run-together words after block tags or periods.
 */
export function formatCleanProductSummary(
  descriptionHtml?: string | null,
  fallbackPlainText?: string | null
): string {
  const source =
    (descriptionHtml && descriptionHtml.trim()) ||
    (fallbackPlainText && fallbackPlainText.trim()) ||
    '';
  if (!source) return '';

  const withoutDangerousBlocks = source
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, ' ')
    .replace(/<object\b[^>]*>[\s\S]*?<\/object>/gi, ' ')
    .replace(/<embed\b[^>]*>/gi, ' ');

  const withBlockSpaces = withoutDangerousBlocks
    .replace(
      /<\/?(?:p|br|div|li|ul|ol|h[1-6]|tr|td|th|table|blockquote|section|article|header|footer|hr)\b[^>]*\/?>/gi,
      ' '
    )
    .replace(/<[^>]*>/g, ' ');

  const decoded = withBlockSpaces
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&deg;/gi, '°')
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/&bull;/gi, '•')
    .replace(/&#(\d+);/g, (_match, dec) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) && code >= 32 && code <= 126
        ? String.fromCharCode(code)
        : '';
    });

  return decoded
    .replace(/\s+([.,;:!?])/g, '$1')
    .replace(
      /([A-Za-z]{2,})\.(?!(?:lk|com|net|org|io|co|gov|edu)\b)(?=[A-Za-z])/gi,
      '$1. '
    )
    .replace(/([A-Z0-9]{3,})(?=[A-Z][a-z]{3,})/g, '$1 ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function truncateProductSummary(text: string, maxLength = 120): string {
  const clean = text.trim();
  if (clean.length <= maxLength) return clean;
  const sliced = clean.slice(0, Math.max(20, maxLength - 3));
  const lastSpace = sliced.lastIndexOf(' ');
  const trimmed = lastSpace > maxLength * 0.55 ? sliced.slice(0, lastSpace) : sliced;
  return `${trimmed.replace(/[,;:\-\s]+$/, '')}...`;
}

/**
 * Converts a Shopify Storefront GraphQL Product node into the storefront's Product model.
 */
export function mapShopifyProductToStoreProduct(
  node: ShopifyRawProductNode,
  rank: number
): Product {
  const normalizedCollections = (node.collections?.nodes ?? [])
    .map((c) => ({
      handle: (c.handle ?? '').trim(),
      title: (c.title ?? '').trim(),
    }))
    .filter((c) => c.handle.length > 0 || c.title.length > 0);
  const { category, categoryLabel } = inferEzvizCategory(
    node.productType,
    node.tags,
    node.title,
    normalizedCollections,
    node.vendor
  );
  const rawVariants = node.variants?.nodes ?? [];
  const prices = rawVariants
    .map((v) => parseMoneyAmount(v.price?.amount))
    .filter((p) => p > 0);
  const priceRangeMin = parseMoneyAmount(
    node.priceRange?.minVariantPrice?.amount
  );
  const basePrice = prices.length > 0 ? Math.min(...prices) : priceRangeMin;

  const currencyCode =
    rawVariants.find((v) => v.price?.currencyCode)?.price.currencyCode ||
    node.priceRange?.minVariantPrice?.currencyCode ||
    'LKR';

  const firstCompare = rawVariants
    .map((v) => parseMoneyAmount(v.compareAtPrice?.amount))
    .find((p) => p > basePrice);

  const primarySku =
    rawVariants.find((v) => v.sku && v.sku.trim())?.sku?.trim() ||
    `SHOP-${node.handle.toUpperCase().slice(0, 18)}`;

  const variants: StorageVariant[] =
    rawVariants.length > 0
      ? rawVariants.map((v, idx) => {
          const variantPrice = parseMoneyAmount(v.price?.amount);
          const variantCompare = parseMoneyAmount(v.compareAtPrice?.amount);
          const label =
            v.title && v.title !== 'Default Title'
              ? v.title
              : 'Standard Unit';
          return {
            id: `shopify-v-${idx + 1}`,
            label,
            priceDelta: Math.max(0, variantPrice - basePrice),
            price: variantPrice,
            compareAtPrice:
              variantCompare > variantPrice ? variantCompare : undefined,
            availableForSale: Boolean(v.availableForSale && variantPrice > 0),
            note: v.availableForSale ? 'In stock on Shopify' : 'Currently out of stock',
            shopifyVariantId: isValidShopifyVariantGid(v.id) ? v.id : undefined,
          };
        })
      : [
          {
            id: 'standard',
            label: 'Standard Unit',
            priceDelta: 0,
            price: basePrice,
            availableForSale: Boolean(node.availableForSale && basePrice > 0),
            note: node.availableForSale
              ? 'In stock on Shopify'
              : 'Currently out of stock',
          },
        ];

  const cleanDesc =
    formatCleanProductSummary(node.descriptionHtml, node.description) ||
    `${node.title} — synced live from our Shopify store.`;

  // Collect all safe Shopify images (featuredImage first, followed by images.nodes)
  const collectedImages: Array<{ url: string; alt: string }> = [];
  const seenImageUrls = new Set<string>();
  const addImage = (url?: string | null, alt?: string | null) => {
    if (!isSafeImageUrl(url) || !url) return;
    if (seenImageUrls.has(url)) return;
    seenImageUrls.add(url);
    collectedImages.push({
      url,
      alt: alt?.trim() || node.title.trim(),
    });
  };
  addImage(node.featuredImage?.url, node.featuredImage?.altText);
  for (const img of node.images?.nodes ?? []) {
    addImage(img.url, img.altText);
  }

  const imageUrl = collectedImages[0]?.url ?? '';

  return {
    id: `shopify-${node.handle}`,
    sku: primarySku,
    name: node.title.trim(),
    vendor: node.vendor?.trim() || undefined,
    currencyCode,
    category,
    categoryLabel,
    shortSpec:
      node.productType?.trim() ||
      (node.tags && node.tags.length > 0
        ? node.tags.slice(0, 3).join(' · ')
        : 'EZVIZ Smart Security'),
    tagline: truncateProductSummary(cleanDesc, 120),
    description: cleanDesc,
    basePrice,
    compareAtPrice: firstCompare,
    image: imageUrl,
    images: collectedImages,
    inStock: Boolean(node.availableForSale),
    isBestSeller: (node.tags ?? []).some((t) =>
      /best[\s-]?seller|featured/i.test(t)
    ),
    warranty: '2-Year EZVIZ Warranty',
    featuredRank: rank,
    installationEligible:
      category !== 'nvr-storage' && category !== 'memory-cards',
    variants,
    specs: [
      { label: 'SKU', value: primarySku },
      { label: 'Category', value: categoryLabel },
      { label: 'Currency', value: currencyCode },
      {
        label: 'Availability',
        value: node.availableForSale ? 'In Stock' : 'Out of Stock',
      },
    ],
    shopifyProductId: node.id,
    shopifyHandle: node.handle,
    shopifyProductType: node.productType?.trim() || undefined,
    shopifyTags: (node.tags ?? []).map((t) => t.trim()).filter(Boolean),
    shopifyCollections:
      normalizedCollections.length > 0 ? normalizedCollections : undefined,
    shopifySynced: true,
    createdAt: node.createdAt ?? undefined,
  };
}

/**
 * Merges live Shopify products into the local EZVIZ catalog:
 * - Matching SKUs enrich local products with live Shopify price, stock, and variant GIDs
 *   while preserving official local photography and technical specs.
 * - Unmatched Shopify products are appended so the entire Shopify store inventory is shoppable.
 */
export function mergeCatalogWithShopify(
  localCatalog: Product[],
  shopifyProducts: Product[]
): {
  products: Product[];
  matchedCount: number;
  shopifyOnlyCount: number;
} {
  if (shopifyProducts.length === 0) {
    return {
      products: localCatalog,
      matchedCount: 0,
      shopifyOnlyCount: 0,
    };
  }

  const bySku = new Map<string, Product>();
  const byTitle = new Map<string, Product>();

  for (const sp of shopifyProducts) {
    const skuKey = normalizeSkuKey(sp.sku);
    if (skuKey) bySku.set(skuKey, sp);
    byTitle.set(normalizeSkuKey(sp.name), sp);
  }

  const consumedShopifyIds = new Set<string>();
  let matchedCount = 0;

  const mergedLocal = localCatalog.map((local) => {
    const match =
      bySku.get(normalizeSkuKey(local.sku)) ??
      byTitle.get(normalizeSkuKey(local.name));

    if (!match) return local;

    consumedShopifyIds.add(match.id);
    matchedCount += 1;

    const primaryShopifyVariantId = match.variants[0]?.shopifyVariantId;

    const hasLiveShopifyImage =
      isSafeImageUrl(match.image) && match.image.startsWith('https://');

    return {
      ...local,
      basePrice: match.basePrice > 0 ? match.basePrice : local.basePrice,
      compareAtPrice: match.compareAtPrice ?? local.compareAtPrice,
      image: hasLiveShopifyImage ? match.image : local.image,
      inStock: match.inStock,
      shopifyProductId: match.shopifyProductId,
      shopifyHandle: match.shopifyHandle,
      shopifySynced: true,
      createdAt: match.createdAt ?? local.createdAt,
      variants: local.variants.map((v, idx) => ({
        ...v,
        shopifyVariantId:
          match.variants[idx]?.shopifyVariantId ?? primaryShopifyVariantId,
      })),
    };
  });

  const shopifyOnly = shopifyProducts
    .filter((sp) => !consumedShopifyIds.has(sp.id))
    .map((sp, idx) => ({
      ...sp,
      featuredRank: localCatalog.length + idx + 1,
    }));

  return {
    products: [...mergedLocal, ...shopifyOnly],
    matchedCount,
    shopifyOnlyCount: shopifyOnly.length,
  };
}

/**
 * Validates and sanitizes incoming POST /api/shopify/checkout request bodies.
 */
export function validateCheckoutRequestBody(
  body: unknown
):
  | { valid: true; data: ShopifyCheckoutRequest }
  | { valid: false; message: string } {
  if (!body || typeof body !== 'object') {
    return { valid: false, message: 'Checkout payload must be a JSON object.' };
  }

  const raw = body as Record<string, unknown>;
  if (!Array.isArray(raw.items) || raw.items.length === 0) {
    return { valid: false, message: 'Cart must contain at least one item.' };
  }
  if (raw.items.length > 50) {
    return { valid: false, message: 'Cart exceeds maximum of 50 line items.' };
  }

  const sanitizedItems: ShopifyCheckoutItemInput[] = [];
  for (const entry of raw.items) {
    if (!entry || typeof entry !== 'object') {
      return { valid: false, message: 'Each cart item must be an object.' };
    }
    const item = entry as Record<string, unknown>;
    const sku = typeof item.sku === 'string' ? item.sku.trim().slice(0, 100) : '';
    const name =
      typeof item.name === 'string' ? item.name.trim().slice(0, 160) : sku;
    const quantity = Number(item.quantity);

    if (!sku) {
      return { valid: false, message: 'Every cart item must include a valid SKU.' };
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      return {
        valid: false,
        message: `Quantity for ${name || sku} must be an integer between 1 and 20.`,
      };
    }

    let shopifyVariantId: string | undefined;
    if (item.shopifyVariantId !== undefined && item.shopifyVariantId !== '') {
      if (!isValidShopifyVariantGid(item.shopifyVariantId)) {
        return {
          valid: false,
          message: `Invalid Shopify variant identifier for ${name || sku}.`,
        };
      }
      shopifyVariantId = item.shopifyVariantId.trim();
    }

    sanitizedItems.push({
      sku,
      name,
      quantity,
      shopifyVariantId,
      variantLabel:
        typeof item.variantLabel === 'string'
          ? item.variantLabel.trim().slice(0, 120)
          : undefined,
      includeInstallation: Boolean(item.includeInstallation),
    });
  }

  const allowedZones = new Set(['pickup', 'colombo', 'islandwide']);
  const deliveryZone =
    typeof raw.deliveryZone === 'string' && allowedZones.has(raw.deliveryZone)
      ? (raw.deliveryZone as 'pickup' | 'colombo' | 'islandwide')
      : undefined;

  let customer: ShopifyCheckoutCustomerInput | undefined;
  if (raw.customer && typeof raw.customer === 'object') {
    const c = raw.customer as Record<string, unknown>;
    customer = {
      fullName:
        typeof c.fullName === 'string' ? c.fullName.trim().slice(0, 120) : undefined,
      phone:
        typeof c.phone === 'string' ? c.phone.trim().slice(0, 40) : undefined,
      district:
        typeof c.district === 'string' ? c.district.trim().slice(0, 100) : undefined,
      address:
        typeof c.address === 'string' ? c.address.trim().slice(0, 280) : undefined,
      notes:
        typeof c.notes === 'string' ? c.notes.trim().slice(0, 300) : undefined,
    };
  }

  return {
    valid: true,
    data: {
      items: sanitizedItems,
      deliveryZone,
      customer,
    },
  };
}

/**
 * Builds the Shopify cartCreate line items array from resolved variant IDs.
 */
export function buildShopifyCartLines(
  items: Array<ShopifyCheckoutItemInput & { resolvedVariantId: string }>
): Array<{
  merchandiseId: string;
  quantity: number;
  attributes: Array<{ key: string; value: string }>;
}> {
  return items.map((item) => {
    const attributes: Array<{ key: string; value: string }> = [];
    if (item.variantLabel) {
      attributes.push({ key: 'Package', value: item.variantLabel });
    }
    if (item.includeInstallation) {
      attributes.push({ key: 'On-Site Installation', value: 'Requested (Nugegoda Team)' });
    }
    return {
      merchandiseId: item.resolvedVariantId,
      quantity: item.quantity,
      attributes,
    };
  });
}

/**
 * Strictly checks Shopify Storefront Cart GID format (supports Shopify's ?key=... suffix).
 */
export function isValidShopifyCartGid(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^gid:\/\/shopify\/Cart\/[A-Za-z0-9._~:/?&=+-]{6,220}$/.test(value.trim())
  );
}

/**
 * Strictly checks Shopify Storefront CartLine GID format (supports Shopify's ?cart=... suffix).
 */
export function isValidShopifyCartLineGid(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^gid:\/\/shopify\/CartLine\/[A-Za-z0-9._~:/?&=+-]{4,220}$/.test(
      value.trim()
    )
  );
}

/**
 * Safely normalizes a raw Shopify Storefront Cart response into typed frontend data,
 * validating checkoutUrl, image URLs, prices, and inventory quantityAvailable.
 */
export function mapShopifyCartResponse(
  raw: ShopifyRawCart | null | undefined,
  configuredDomain: string | null
): ShopifyCartData | null {
  if (!raw || !isValidShopifyCartGid(raw.id)) return null;
  const normalizedCheckoutUrl = normalizeShopifyCheckoutUrl(
    raw.checkoutUrl,
    configuredDomain
  );
  if (!normalizedCheckoutUrl) return null;

  const currencyCode =
    raw.cost?.subtotalAmount?.currencyCode ||
    raw.cost?.totalAmount?.currencyCode ||
    'LKR';

  const lines: ShopifyCartLineData[] = [];
  for (const node of raw.lines?.nodes ?? []) {
    if (!node || !isValidShopifyCartLineGid(node.id)) continue;
    const merch = node.merchandise;
    const merchId = merch?.id ?? '';
    const lineHandle = (merch?.product?.handle ?? '').trim().toLowerCase();
    const maxLineQty =
      lineHandle === SERVICE_CHARGE_PRODUCT_HANDLE
        ? MAX_SERVICE_CHARGE_LINE_QTY
        : 99;
    const qty = Number.isFinite(node.quantity)
      ? Math.max(1, Math.min(maxLineQty, Math.round(node.quantity)))
      : 1;
    const unitPrice =
      parseMoneyAmount(node.cost?.amountPerQuantity?.amount) ||
      parseMoneyAmount(merch?.price?.amount);
    const linePrice =
      parseMoneyAmount(node.cost?.totalAmount?.amount) || unitPrice * qty;
    const rawImg =
      merch?.image?.url || merch?.product?.featuredImage?.url || '';
    const image = isSafeImageUrl(rawImg) ? rawImg : '';

    const quantityAvailable =
      typeof merch?.quantityAvailable === 'number' &&
      Number.isFinite(merch.quantityAvailable)
        ? Math.max(0, Math.floor(merch.quantityAvailable))
        : null;

    lines.push({
      id: node.id,
      quantity: qty,
      merchandiseId: merchId,
      productId: merch?.product?.id || merchId,
      productHandle: merch?.product?.handle || '',
      title: merch?.product?.title?.trim() || 'EZVIZ Camera',
      variantTitle: merch?.title?.trim() || '',
      sku: merch?.sku?.trim() || '',
      image,
      unitPrice,
      linePrice,
      currencyCode:
        node.cost?.totalAmount?.currencyCode ||
        merch?.price?.currencyCode ||
        currencyCode,
      availableForSale: merch?.availableForSale !== false,
      quantityAvailable,
    });
  }

  const computedSubtotal = lines.reduce((sum, l) => sum + l.linePrice, 0);
  const subtotal =
    parseMoneyAmount(raw.cost?.subtotalAmount?.amount) || computedSubtotal;
  const computedTotalQty = lines.reduce((sum, l) => sum + l.quantity, 0);
  const totalQuantity = Number.isFinite(raw.totalQuantity)
    ? Math.max(0, Math.round(raw.totalQuantity))
    : computedTotalQty;

  return {
    id: raw.id,
    checkoutUrl: normalizedCheckoutUrl,
    totalQuantity,
    subtotal,
    currencyCode,
    lines,
  };
}

export interface BrowserShopifyEnvInput {
  SHOPIFY_STORE_DOMAIN?: string;
  VITE_SHOPIFY_STORE_DOMAIN?: string;
  SHOPIFY_API_VERSION?: string;
  VITE_SHOPIFY_API_VERSION?: string;
  SHOPIFY_STOREFRONT_ACCESS_TOKEN?: string;
  VITE_SHOPIFY_STOREFRONT_TOKEN?: string;
  VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN?: string;
  __SHOPIFY_PRIVATE_TOKEN_BLOCKED__?: string;
}

export interface BrowserShopifyConfig {
  configured: boolean;
  domain: string | null;
  token: string | null;
  apiVersion: string;
  endpoint: string | null;
  privateTokenRejected: boolean;
  missingVars: string[];
}

/**
 * Detects GraphQL errors triggered when a public Storefront access token lacks
 * the `unauthenticated_read_product_inventory` scope required for `quantityAvailable`.
 */
export function isQuantityAvailableAccessError(
  errors?: ReadonlyArray<{
    message?: string;
    extensions?: { code?: string };
  }>
): boolean {
  if (!Array.isArray(errors) || errors.length === 0) return false;
  return errors.some((err) => {
    const msg = typeof err?.message === 'string' ? err.message : '';
    return (
      /quantityAvailable/i.test(msg) ||
      /unauthenticated_read_product_inventory/i.test(msg)
    );
  });
}

/**
 * Resolves and validates browser-side Shopify Storefront API settings
 * from SHOPIFY_* and VITE_SHOPIFY_* environment variables.
 * Strictly blocks private/Admin tokens (shpat_*, shpss_*, shpca_*).
 */
export function resolveBrowserShopifyConfig(
  env: BrowserShopifyEnvInput
): BrowserShopifyConfig {
  const rawDomain =
    (typeof env.SHOPIFY_STORE_DOMAIN === 'string' &&
      env.SHOPIFY_STORE_DOMAIN.trim()) ||
    (typeof env.VITE_SHOPIFY_STORE_DOMAIN === 'string' &&
      env.VITE_SHOPIFY_STORE_DOMAIN.trim()) ||
    '';

  const domain =
    normalizeShopifyDomain(rawDomain) ||
    normalizeShopifyDomain(DEFAULT_SHOPIFY_STORE_DOMAIN);

  const tokenCandidates = [
    env.SHOPIFY_STOREFRONT_ACCESS_TOKEN,
    env.VITE_SHOPIFY_STOREFRONT_TOKEN,
    env.VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN,
  ];

  let rawToken = '';
  let privateTokenRejected = env.__SHOPIFY_PRIVATE_TOKEN_BLOCKED__ === 'true';

  for (const candidate of tokenCandidates) {
    if (typeof candidate !== 'string') continue;
    const trimmed = candidate.trim();
    if (!trimmed) continue;
    if (isPrivateShopifyToken(trimmed)) {
      privateTokenRejected = true;
      continue;
    }
    rawToken = trimmed;
    privateTokenRejected = false;
    break;
  }

  const rawApiVersion =
    (typeof env.SHOPIFY_API_VERSION === 'string' &&
      env.SHOPIFY_API_VERSION.trim()) ||
    (typeof env.VITE_SHOPIFY_API_VERSION === 'string' &&
      env.VITE_SHOPIFY_API_VERSION.trim()) ||
    undefined;

  const apiVersion = normalizeShopifyApiVersion(rawApiVersion);
  const token = isValidPublicStorefrontToken(rawToken) ? rawToken : null;
  const configured = Boolean(domain && token && !privateTokenRejected);

  const missingVars: string[] = [];
  if (!domain) {
    missingVars.push('SHOPIFY_STORE_DOMAIN / VITE_SHOPIFY_STORE_DOMAIN');
  }
  if (!token && !privateTokenRejected) {
    missingVars.push(
      'SHOPIFY_STOREFRONT_ACCESS_TOKEN / VITE_SHOPIFY_STOREFRONT_TOKEN / VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN'
    );
  }

  return {
    configured,
    domain,
    token,
    apiVersion,
    endpoint:
      domain ? `https://${domain}/api/${apiVersion}/graphql.json` : null,
    privateTokenRejected,
    missingVars,
  };
}
