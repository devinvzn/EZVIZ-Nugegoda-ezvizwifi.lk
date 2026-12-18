import { Product } from '../data/products';
import {
  buildShopifyCartLines,
  extractServiceChargeVariantId,
  filterOutInternalFeeProducts,
  getShopifyRetryDelayMs,
  isInternalFeeProduct,
  isQuantityAvailableAccessError,
  isRetryableShopifyHttpStatus,
  isSafeImageUrl,
  isTransientShopifyFetchError,
  isValidShopifyCartGid,
  isValidShopifyCartLineGid,
  isValidShopifyHandle,
  isValidShopifyVariantGid,
  mapShopifyCartResponse,
  mapShopifyProductToStoreProduct,
  MAX_SERVICE_CHARGE_LINE_QTY,
  normalizeSafeVideoEmbedUrl,
  normalizeShopifyCheckoutUrl,
  normalizeSkuKey,
  resolveBrowserShopifyConfig,
  SERVICE_CHARGE_PRODUCT_HANDLE,
  ShopifyCartApiResponse,
  ShopifyCheckoutRequest,
  ShopifyCheckoutResponse,
  ShopifyProductByHandleResponse,
  ShopifyProductDetailMedia,
  ShopifyProductDetailVariant,
  ShopifyRawCart,
  ShopifyRawProductNode,
  ShopifyStoreStatus,
  validateCheckoutRequestBody,
} from '../shopify/shopifyUtils';

export interface CreateShopifyCartOptions {
  note?: string;
  attributes?: Array<{ key: string; value: string }>;
  serviceChargeVariantId?: string | null;
}

export interface ShopifyCatalogResponse extends ShopifyStoreStatus {
  products: Product[];
}

interface ShopQueryData {
  shop?: {
    name: string;
    primaryDomain?: { url: string; host: string };
    paymentSettings?: { currencyCode: string };
  };
}

interface ProductsQueryData extends ShopQueryData {
  products?: {
    pageInfo?: {
      hasNextPage: boolean;
      endCursor?: string | null;
    };
    nodes: ShopifyRawProductNode[];
  };
}

interface RawMediaNode {
  __typename?: string;
  id?: string;
  alt?: string | null;
  image?: { url?: string; altText?: string | null } | null;
  previewImage?: { url?: string } | null;
  sources?: Array<{ url?: string; mimeType?: string }>;
  embedUrl?: string | null;
}

interface ProductByHandleQueryData {
  product?: {
    id: string;
    handle: string;
    title: string;
    vendor?: string | null;
    productType?: string | null;
    tags?: string[] | null;
    collections?: {
      nodes: Array<{
        handle: string;
        title: string;
      }>;
    } | null;
    description: string;
    descriptionHtml?: string | null;
    availableForSale: boolean;
    priceRange?: {
      minVariantPrice?: { amount: string; currencyCode: string } | null;
      maxVariantPrice?: { amount: string; currencyCode: string } | null;
    } | null;
    images?: { nodes: Array<{ url: string; altText?: string | null }> };
    media?: { nodes: RawMediaNode[] };
    variants?: {
      nodes: Array<{
        id: string;
        title: string;
        sku?: string | null;
        availableForSale: boolean;
        quantityAvailable?: number | null;
        price: { amount: string; currencyCode: string };
        compareAtPrice?: { amount: string; currencyCode: string } | null;
      }>;
    };
  } | null;
}

interface ProductRecommendationsQueryData {
  productRecommendations?: ShopifyRawProductNode[] | null;
}

interface CartCreateSimpleData {
  cartCreate?: {
    cart?: {
      id: string;
      checkoutUrl: string;
      cost?: {
        totalAmount?: {
          amount: string;
          currencyCode: string;
        };
      };
    } | null;
    userErrors?: Array<{ field?: string[]; message: string }>;
  };
}

const MAX_SHOPIFY_CATALOG_PAGES = 10;

const SHOP_INFO_QUERY = `#graphql
  query StorefrontShopStatus {
    shop {
      name
      primaryDomain {
        url
        host
      }
      paymentSettings {
        currencyCode
      }
    }
  }
`;

const SERVICE_CHARGE_VARIANT_QUERY = `#graphql
  query StorefrontServiceChargeVariant($handle: String!) {
    product(handle: $handle) {
      id
      handle
      tags
      variants(first: 5) {
        nodes {
          id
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

function buildProductsQuery(includeQuantityAvailable: boolean): string {
  return `#graphql
  query StorefrontProducts($first: Int!, $after: String) {
    shop {
      name
      primaryDomain {
        url
        host
      }
      paymentSettings {
        currencyCode
      }
    }
    products(first: $first, after: $after, sortKey: BEST_SELLING) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        id
        handle
        title
        vendor
        description
        descriptionHtml
        createdAt
        productType
        tags
        collections(first: 10) {
          nodes {
            handle
            title
          }
        }
        availableForSale
        priceRange {
          minVariantPrice {
            amount
            currencyCode
          }
          maxVariantPrice {
            amount
            currencyCode
          }
        }
        featuredImage {
          url
          altText
        }
        images(first: 10) {
          nodes {
            url
            altText
          }
        }
        variants(first: 25) {
          nodes {
            id
            title
            sku
            availableForSale
            ${includeQuantityAvailable ? 'quantityAvailable' : ''}
            price {
              amount
              currencyCode
            }
            compareAtPrice {
              amount
              currencyCode
            }
          }
        }
      }
    }
  }
`;
}

function buildProductByHandleQuery(includeQuantityAvailable: boolean): string {
  return `#graphql
  query StorefrontProductByHandle($handle: String!) {
    product(handle: $handle) {
      id
      handle
      title
      vendor
      productType
      tags
      collections(first: 10) {
        nodes {
          handle
          title
        }
      }
      description
      descriptionHtml
      availableForSale
      priceRange {
        minVariantPrice {
          amount
          currencyCode
        }
        maxVariantPrice {
          amount
          currencyCode
        }
      }
      images(first: 12) {
        nodes {
          url
          altText
        }
      }
      media(first: 12) {
        nodes {
          __typename
          alt
          ... on MediaImage {
            id
            image {
              url
              altText
            }
          }
          ... on Video {
            id
            previewImage {
              url
            }
            sources {
              url
              mimeType
            }
          }
          ... on ExternalVideo {
            id
            embedUrl
            previewImage {
              url
            }
          }
        }
      }
      variants(first: 25) {
        nodes {
          id
          title
          sku
          availableForSale
          ${includeQuantityAvailable ? 'quantityAvailable' : ''}
          price {
            amount
            currencyCode
          }
          compareAtPrice {
            amount
            currencyCode
          }
        }
      }
    }
  }
`;
}

const PRODUCT_RECOMMENDATIONS_QUERY = `#graphql
  query StorefrontProductRecommendations($productId: ID!) {
    productRecommendations(productId: $productId) {
      id
      handle
      title
      vendor
      description
      createdAt
      productType
      tags
      availableForSale
      featuredImage {
        url
        altText
      }
      variants(first: 8) {
        nodes {
          id
          title
          sku
          availableForSale
          price {
            amount
            currencyCode
          }
          compareAtPrice {
            amount
            currencyCode
          }
        }
      }
    }
  }
`;

const CART_CREATE_CHECKOUT_MUTATION = `#graphql
  mutation StorefrontCartCreateCheckout($input: CartInput!) {
    cartCreate(input: $input) {
      cart {
        id
        checkoutUrl
        cost {
          totalAmount {
            amount
            currencyCode
          }
        }
      }
      userErrors {
        field
        message
      }
    }
  }
`;

function buildCartFieldsFragment(includeQuantityAvailable: boolean): string {
  return `#graphql
  fragment LuxuryCartFields on Cart {
    id
    checkoutUrl
    totalQuantity
    cost {
      subtotalAmount {
        amount
        currencyCode
      }
      totalAmount {
        amount
        currencyCode
      }
    }
    lines(first: 50) {
      nodes {
        id
        quantity
        cost {
          totalAmount {
            amount
            currencyCode
          }
          amountPerQuantity {
            amount
            currencyCode
          }
        }
        merchandise {
          ... on ProductVariant {
            id
            title
            sku
            availableForSale
            ${includeQuantityAvailable ? 'quantityAvailable' : ''}
            price {
              amount
              currencyCode
            }
            image {
              url
              altText
            }
            product {
              id
              handle
              title
              featuredImage {
                url
                altText
              }
            }
          }
        }
      }
    }
  }
`;
}

function buildCartFetchQuery(includeQuantityAvailable: boolean): string {
  return `#graphql
  ${buildCartFieldsFragment(includeQuantityAvailable)}
  query LuxuryCartFetch($cartId: ID!) {
    cart(id: $cartId) {
      ...LuxuryCartFields
    }
  }
`;
}

function buildCartCreateFullMutation(includeQuantityAvailable: boolean): string {
  return `#graphql
  ${buildCartFieldsFragment(includeQuantityAvailable)}
  mutation LuxuryCartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart {
        ...LuxuryCartFields
      }
      userErrors {
        field
        message
      }
    }
  }
`;
}

function buildCartLinesAddMutation(includeQuantityAvailable: boolean): string {
  return `#graphql
  ${buildCartFieldsFragment(includeQuantityAvailable)}
  mutation LuxuryCartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart {
        ...LuxuryCartFields
      }
      userErrors {
        field
        message
      }
    }
  }
`;
}

function buildCartLinesUpdateMutation(includeQuantityAvailable: boolean): string {
  return `#graphql
  ${buildCartFieldsFragment(includeQuantityAvailable)}
  mutation LuxuryCartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
    cartLinesUpdate(cartId: $cartId, lines: $lines) {
      cart {
        ...LuxuryCartFields
      }
      userErrors {
        field
        message
      }
    }
  }
`;
}

function buildCartLinesRemoveMutation(includeQuantityAvailable: boolean): string {
  return `#graphql
  ${buildCartFieldsFragment(includeQuantityAvailable)}
  mutation LuxuryCartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
      cart {
        ...LuxuryCartFields
      }
      userErrors {
        field
        message
      }
    }
  }
`;
}

interface ShopifyGraphqlErrorItem {
  message: string;
  extensions?: { code?: string };
}

interface ShopifyGraphqlResult<T> {
  data?: T;
  errors?: ShopifyGraphqlErrorItem[];
}

let quantityAvailableRestricted = false;
let loggedMissingConfigDiagnostic = false;
let cachedServiceChargeVariantId: string | null | undefined = undefined;
let serviceChargeFetchPromise: Promise<string | null> | null = null;

interface ServiceChargeVariantQueryData {
  product?: {
    id: string;
    handle: string;
    tags?: string[] | null;
    variants?: {
      nodes: Array<{
        id: string;
        availableForSale: boolean;
        price?: { amount: string; currencyCode: string };
      }>;
    };
  } | null;
}

export function getCachedServiceChargeVariantId(): string | null {
  return typeof cachedServiceChargeVariantId === 'string'
    ? cachedServiceChargeVariantId
    : null;
}

/**
 * Fetches and caches the Shopify ProductVariant GID for the hidden `service-charge`
 * product (Rs. 1.00 per unit). Returns `null` if unavailable or not found.
 */
export async function fetchServiceChargeVariantId(
  forceRefresh = false
): Promise<string | null> {
  if (!forceRefresh && cachedServiceChargeVariantId !== undefined) {
    return cachedServiceChargeVariantId;
  }
  if (!forceRefresh && serviceChargeFetchPromise) {
    return serviceChargeFetchPromise;
  }

  const config = getClientShopifyConfig();
  if (!config.configured) {
    return null;
  }

  const promise = (async () => {
    try {
      const res = await shopifyGraphql<ServiceChargeVariantQueryData>(
        SERVICE_CHARGE_VARIANT_QUERY,
        { handle: SERVICE_CHARGE_PRODUCT_HANDLE },
        {
          operationName: 'StorefrontServiceChargeVariant',
          maxRetries: 2,
          warnOnNetworkFailure: true,
        }
      );
      const node = res.data?.product;
      const resolvedId = node ? extractServiceChargeVariantId([node]) : null;
      cachedServiceChargeVariantId = resolvedId;
      return resolvedId;
    } catch {
      return null;
    } finally {
      serviceChargeFetchPromise = null;
    }
  })();

  serviceChargeFetchPromise = promise;
  return promise;
}

function getClientShopifyConfig() {
  const env = import.meta.env as Record<string, string | undefined>;
  return resolveBrowserShopifyConfig({
    SHOPIFY_STORE_DOMAIN: env.SHOPIFY_STORE_DOMAIN,
    VITE_SHOPIFY_STORE_DOMAIN: env.VITE_SHOPIFY_STORE_DOMAIN,
    SHOPIFY_API_VERSION: env.SHOPIFY_API_VERSION,
    VITE_SHOPIFY_API_VERSION: env.VITE_SHOPIFY_API_VERSION,
    SHOPIFY_STOREFRONT_ACCESS_TOKEN: env.SHOPIFY_STOREFRONT_ACCESS_TOKEN,
    VITE_SHOPIFY_STOREFRONT_TOKEN: env.VITE_SHOPIFY_STOREFRONT_TOKEN,
    VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN:
      env.VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN,
    __SHOPIFY_PRIVATE_TOKEN_BLOCKED__: env.__SHOPIFY_PRIVATE_TOKEN_BLOCKED__,
  });
}

function logConfigDiagnosticOnce(
  config: ReturnType<typeof getClientShopifyConfig>,
  operation: string
) {
  if (loggedMissingConfigDiagnostic) return;
  loggedMissingConfigDiagnostic = true;
  if (config.privateTokenRejected) {
    console.error('[Shopify Storefront] Private/Admin token blocked:', {
      operation,
      domain: config.domain,
      apiVersion: config.apiVersion,
      message:
        'A private Shopify token (shpat_/shpss_/shpca_) was detected and blocked from client use. Configure your public Headless Storefront Access Token in SHOPIFY_STOREFRONT_ACCESS_TOKEN.',
    });
  } else if (!config.configured) {
    console.error('[Shopify Storefront] Missing environment configuration:', {
      operation,
      domain: config.domain,
      apiVersion: config.apiVersion,
      missingVars: config.missingVars,
    });
  }
}

const SHOPIFY_CATALOG_FALLBACK_CACHE_KEY = 'ezviz_shopify_catalog_cache_v1';
const SHOPIFY_CATALOG_FALLBACK_TTL_MS = 10 * 60 * 1000;
let lastSuccessfulCatalogResponse: ShopifyCatalogResponse | null = null;

function saveCatalogFallbackCache(catalog: ShopifyCatalogResponse): void {
  lastSuccessfulCatalogResponse = catalog;
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(
      SHOPIFY_CATALOG_FALLBACK_CACHE_KEY,
      JSON.stringify({ savedAt: Date.now(), catalog })
    );
  } catch {
    // Ignore sessionStorage quota/privacy errors
  }
}

function readCatalogFallbackCache(): ShopifyCatalogResponse | null {
  if (lastSuccessfulCatalogResponse && lastSuccessfulCatalogResponse.products.length > 0) {
    return lastSuccessfulCatalogResponse;
  }
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(SHOPIFY_CATALOG_FALLBACK_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      savedAt?: number;
      catalog?: ShopifyCatalogResponse;
    };
    if (
      typeof parsed?.savedAt !== 'number' ||
      Date.now() - parsed.savedAt > SHOPIFY_CATALOG_FALLBACK_TTL_MS ||
      !parsed.catalog ||
      !Array.isArray(parsed.catalog.products) ||
      parsed.catalog.products.length === 0
    ) {
      return null;
    }
    const sanitizedProducts = filterOutInternalFeeProducts(parsed.catalog.products);
    if (sanitizedProducts.length === 0) return null;
    const restored: ShopifyCatalogResponse = {
      ...parsed.catalog,
      products: sanitizedProducts,
    };
    lastSuccessfulCatalogResponse = restored;
    return restored;
  } catch {
    return null;
  }
}

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

async function shopifyGraphql<T>(
  query: string,
  variables?: Record<string, unknown>,
  options?: {
    operationName?: string;
    suppressQuantityAccessErrorLog?: boolean;
    maxRetries?: number;
    warnOnNetworkFailure?: boolean;
  }
): Promise<ShopifyGraphqlResult<T>> {
  const operationName = options?.operationName ?? 'StorefrontRequest';
  const maxRetries =
    typeof options?.maxRetries === 'number' ? Math.max(0, options.maxRetries) : 2;
  const config = getClientShopifyConfig();
  if (!config.configured || !config.endpoint || !config.token) {
    logConfigDiagnosticOnce(config, operationName);
    throw new Error(
      config.privateTokenRejected
        ? 'Private Shopify token rejected. Provide a public Storefront Access Token.'
        : `Missing Shopify Storefront env vars: ${config.missingVars.join(', ')}`
    );
  }

  let lastError: unknown = null;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 14_000);

    try {
      const response = await fetch(config.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Storefront-Access-Token': config.token,
        },
        body: JSON.stringify({ query, variables }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const responseText = await response.text().catch(() => '');
        const snippet = responseText.trim().slice(0, 400);
        if (attempt < maxRetries && isRetryableShopifyHttpStatus(response.status)) {
          await waitMs(getShopifyRetryDelayMs(attempt));
          continue;
        }
        console.error('[Shopify Storefront] HTTP error response:', {
          operation: operationName,
          status: response.status,
          statusText: response.statusText,
          endpoint: config.endpoint,
          body: snippet || '(empty body)',
        });
        throw new Error(
          `Shopify Storefront API HTTP ${response.status}${
            response.statusText ? ` ${response.statusText}` : ''
          }${snippet ? `: ${snippet}` : ''}`
        );
      }

      const payload = (await response.json()) as ShopifyGraphqlResult<T>;
      if (payload.errors && payload.errors.length > 0) {
        const isRetryableInventoryError =
          options?.suppressQuantityAccessErrorLog &&
          isQuantityAvailableAccessError(payload.errors);
        if (!isRetryableInventoryError) {
          console.error('[Shopify Storefront] GraphQL errors:', {
            operation: operationName,
            endpoint: config.endpoint,
            errors: payload.errors.map((e) => ({
              message: e.message,
              code: e.extensions?.code,
            })),
          });
        }
      }
      return payload;
    } catch (err) {
      lastError = err;
      const isHttpError =
        err instanceof Error && err.message.startsWith('Shopify Storefront API HTTP');

      if (!isHttpError && attempt < maxRetries && isTransientShopifyFetchError(err)) {
        await waitMs(getShopifyRetryDelayMs(attempt));
        continue;
      }

      if (!isHttpError) {
        const logFn = options?.warnOnNetworkFailure ? console.warn : console.error;
        logFn('[Shopify Storefront] Request failed:', {
          operation: operationName,
          endpoint: config.endpoint,
          attempts: attempt + 1,
          error: err instanceof Error ? err.message : String(err),
        });
      }
      throw err;
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('Shopify Storefront request failed.');
}

async function shopifyGraphqlWithInventoryFallback<T>(
  operationName: string,
  buildQuery: (includeQuantityAvailable: boolean) => string,
  variables?: Record<string, unknown>,
  options?: {
    maxRetries?: number;
    warnOnNetworkFailure?: boolean;
  }
): Promise<ShopifyGraphqlResult<T>> {
  const tryWithInventory = !quantityAvailableRestricted;
  const firstResult = await shopifyGraphql<T>(
    buildQuery(tryWithInventory),
    variables,
    {
      operationName,
      suppressQuantityAccessErrorLog: tryWithInventory,
      maxRetries: options?.maxRetries,
      warnOnNetworkFailure: options?.warnOnNetworkFailure,
    }
  );

  if (
    tryWithInventory &&
    firstResult.errors &&
    isQuantityAvailableAccessError(firstResult.errors)
  ) {
    quantityAvailableRestricted = true;
    console.warn(
      '[Shopify Storefront] `quantityAvailable` is restricted by current Storefront token scopes; retrying without inventory counts.',
      { operation: operationName }
    );
    return shopifyGraphql<T>(buildQuery(false), variables, {
      operationName: `${operationName}Fallback`,
      maxRetries: options?.maxRetries,
      warnOnNetworkFailure: options?.warnOnNetworkFailure,
    });
  }

  return firstResult;
}

async function fetchAllShopifyProductNodes(): Promise<{
  shop?: ShopQueryData['shop'];
  nodes: ShopifyRawProductNode[];
  error?: string;
}> {
  const allNodes: ShopifyRawProductNode[] = [];
  let cursor: string | null = null;
  let shopInfo: ShopQueryData['shop'];

  for (let page = 0; page < MAX_SHOPIFY_CATALOG_PAGES; page += 1) {
    const result: ShopifyGraphqlResult<ProductsQueryData> =
      await shopifyGraphqlWithInventoryFallback<ProductsQueryData>(
        'StorefrontProducts',
        buildProductsQuery,
        {
          first: 100,
          after: cursor,
        },
        {
          maxRetries: 2,
          warnOnNetworkFailure: true,
        }
      );

    if (result.errors && result.errors.length > 0) {
      const firstMsg = result.errors[0]?.message;
      return {
        shop: shopInfo,
        nodes: allNodes,
        error: firstMsg
          ? `Shopify Storefront API error: ${firstMsg}`
          : 'Shopify Storefront API rejected the catalog query.',
      };
    }

    if (!shopInfo && result.data?.shop) {
      shopInfo = result.data.shop;
    }

    const batch = result.data?.products?.nodes ?? [];
    allNodes.push(...batch);

    const pageInfo:
      | { hasNextPage: boolean; endCursor?: string | null }
      | undefined = result.data?.products?.pageInfo;
    if (!pageInfo?.hasNextPage || !pageInfo.endCursor || batch.length === 0) {
      break;
    }
    cursor = pageInfo.endCursor;
  }

  return { shop: shopInfo, nodes: allNodes };
}

function sanitizeAddLines(
  rawLines: Array<{ merchandiseId: string; quantity: number }>,
  serviceChargeVariantId?: string | null
): Array<{ merchandiseId: string; quantity: number }> | null {
  if (!Array.isArray(rawLines) || rawLines.length === 0 || rawLines.length > 50) {
    return null;
  }
  const normalizedServiceChargeId = serviceChargeVariantId?.trim() || null;
  const clean: Array<{ merchandiseId: string; quantity: number }> = [];
  for (const item of rawLines) {
    const qty = Number(item?.quantity);
    if (!isValidShopifyVariantGid(item?.merchandiseId)) {
      return null;
    }
    const trimmedId = item.merchandiseId.trim();
    const isServiceChargeLine =
      normalizedServiceChargeId !== null &&
      trimmedId === normalizedServiceChargeId;
    const maxQty = isServiceChargeLine ? MAX_SERVICE_CHARGE_LINE_QTY : 20;
    if (!Number.isInteger(qty) || qty < 1 || qty > maxQty) {
      return null;
    }
    clean.push({ merchandiseId: trimmedId, quantity: qty });
  }
  return clean;
}

export async function fetchShopifyStatus(): Promise<ShopifyStoreStatus> {
  const config = getClientShopifyConfig();

  if (config.privateTokenRejected) {
    logConfigDiagnosticOnce(config, 'StorefrontShopStatus');
    return {
      configured: false,
      connected: false,
      storeDomain: config.domain ?? undefined,
      apiVersion: config.apiVersion,
      privateTokenRejected: true,
      error:
        'Private Shopify tokens are not permitted. Set SHOPIFY_STOREFRONT_ACCESS_TOKEN (or VITE_SHOPIFY_STOREFRONT_TOKEN) to your public Storefront API access token.',
    };
  }

  if (!config.configured) {
    logConfigDiagnosticOnce(config, 'StorefrontShopStatus');
    return {
      configured: false,
      connected: false,
      storeDomain: config.domain ?? undefined,
      apiVersion: config.apiVersion,
      error: `Missing Shopify Storefront env vars: ${config.missingVars.join(', ')}`,
    };
  }

  try {
    const result = await shopifyGraphql<ShopQueryData>(
      SHOP_INFO_QUERY,
      undefined,
      { operationName: 'StorefrontShopStatus' }
    );
    if (result.errors && result.errors.length > 0) {
      return {
        configured: true,
        connected: false,
        storeDomain: config.domain ?? undefined,
        apiVersion: config.apiVersion,
        error:
          result.errors[0]?.message ||
          'Unable to authenticate with Shopify Storefront API.',
      };
    }

    const shop = result.data?.shop;
    return {
      configured: true,
      connected: Boolean(shop),
      storeDomain: config.domain ?? undefined,
      apiVersion: config.apiVersion,
      shopName: shop?.name,
      currencyCode: shop?.paymentSettings?.currencyCode ?? 'LKR',
      shopUrl: shop?.primaryDomain?.url,
    };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      storeDomain: config.domain ?? undefined,
      apiVersion: config.apiVersion,
      error:
        err instanceof Error && err.message
          ? err.message
          : 'Could not reach Shopify Storefront API. Verify your SHOPIFY_STOREFRONT_ACCESS_TOKEN.',
    };
  }
}

export async function fetchShopifyProducts(): Promise<ShopifyCatalogResponse> {
  const config = getClientShopifyConfig();

  if (config.privateTokenRejected) {
    logConfigDiagnosticOnce(config, 'StorefrontProducts');
    return {
      configured: false,
      connected: false,
      storeDomain: config.domain ?? undefined,
      apiVersion: config.apiVersion,
      privateTokenRejected: true,
      products: [],
      error:
        'Private Shopify tokens are not permitted. Set SHOPIFY_STOREFRONT_ACCESS_TOKEN (or VITE_SHOPIFY_STOREFRONT_TOKEN) to your public Storefront API access token.',
    };
  }

  if (!config.configured) {
    logConfigDiagnosticOnce(config, 'StorefrontProducts');
    return {
      configured: false,
      connected: false,
      storeDomain: config.domain ?? undefined,
      apiVersion: config.apiVersion,
      products: [],
      error: `Missing Shopify Storefront env vars: ${config.missingVars.join(', ')}`,
    };
  }

  try {
    const catalogResult = await fetchAllShopifyProductNodes();
    if (catalogResult.error) {
      return {
        configured: true,
        connected: false,
        storeDomain: config.domain ?? undefined,
        apiVersion: config.apiVersion,
        products: [],
        error: catalogResult.error,
      };
    }

    // Cache the hidden `service-charge` variantId (Rs. 1.00 per unit) before filtering
    // internal fee products out of the public storefront catalog.
    const discoveredServiceChargeId = extractServiceChargeVariantId(
      catalogResult.nodes
    );
    if (discoveredServiceChargeId) {
      cachedServiceChargeVariantId = discoveredServiceChargeId;
    }

    const visibleProductNodes = filterOutInternalFeeProducts(
      catalogResult.nodes
    );
    const mappedProducts = visibleProductNodes.map((node, idx) =>
      mapShopifyProductToStoreProduct(node, idx + 1)
    );

    const catalogResponse: ShopifyCatalogResponse = {
      configured: true,
      connected: true,
      storeDomain: config.domain ?? undefined,
      apiVersion: config.apiVersion,
      shopName: catalogResult.shop?.name,
      currencyCode: catalogResult.shop?.paymentSettings?.currencyCode ?? 'LKR',
      shopUrl: catalogResult.shop?.primaryDomain?.url,
      products: mappedProducts,
    };
    saveCatalogFallbackCache(catalogResponse);
    return catalogResponse;
  } catch (err) {
    const cachedFallback = readCatalogFallbackCache();
    if (cachedFallback) {
      return cachedFallback;
    }
    return {
      configured: true,
      connected: false,
      storeDomain: config.domain ?? undefined,
      apiVersion: config.apiVersion,
      products: [],
      error:
        err instanceof Error && err.message
          ? err.message
          : 'Unable to sync catalog from Shopify right now.',
    };
  }
}

export async function fetchShopifyProductByHandle(
  handle: string
): Promise<ShopifyProductByHandleResponse> {
  const cleaned = handle.trim().toLowerCase();
  if (!isValidShopifyHandle(cleaned)) {
    return { configured: false, connected: false, found: false };
  }

  const config = getClientShopifyConfig();
  if (!config.configured) {
    logConfigDiagnosticOnce(config, 'StorefrontProductByHandle');
    return { configured: false, connected: false, found: false };
  }

  try {
    const detailRes =
      await shopifyGraphqlWithInventoryFallback<ProductByHandleQueryData>(
        'StorefrontProductByHandle',
        buildProductByHandleQuery,
        { handle: cleaned }
      );

    if (detailRes.errors && detailRes.errors.length > 0) {
      return {
        configured: true,
        connected: false,
        found: false,
        error:
          detailRes.errors[0]?.message ||
          'Shopify Storefront API rejected the product query.',
      };
    }

    const node = detailRes.data?.product;
    if (!node) {
      return {
        configured: true,
        connected: true,
        found: false,
      };
    }

    if (isInternalFeeProduct(node)) {
      const hiddenVariantId = extractServiceChargeVariantId([node]);
      if (hiddenVariantId) {
        cachedServiceChargeVariantId = hiddenVariantId;
      }
      return {
        configured: true,
        connected: true,
        found: false,
      };
    }

    const media: ShopifyProductDetailMedia[] = [];
    const seenMediaUrls = new Set<string>();
    const pushMedia = (entry: ShopifyProductDetailMedia) => {
      if (!entry.url || seenMediaUrls.has(entry.url)) return;
      seenMediaUrls.add(entry.url);
      media.push(entry);
    };

    for (const item of node.media?.nodes ?? []) {
      const alt = item.image?.altText || item.alt || node.title;
      if (item.__typename === 'MediaImage' && isSafeImageUrl(item.image?.url)) {
        pushMedia({
          id: item.id || `img-${media.length}`,
          kind: 'image',
          url: item.image!.url!,
          alt,
        });
      } else if (item.__typename === 'Video') {
        const mp4 = item.sources?.find(
          (s) =>
            s.url &&
            isSafeImageUrl(s.url) &&
            (s.mimeType?.includes('mp4') || s.url.toLowerCase().includes('.mp4'))
        );
        if (mp4?.url) {
          pushMedia({
            id: item.id || `vid-${media.length}`,
            kind: 'video',
            url: mp4.url,
            previewUrl: isSafeImageUrl(item.previewImage?.url)
              ? item.previewImage!.url!
              : undefined,
            alt,
          });
        }
      } else if (item.__typename === 'ExternalVideo') {
        const safeEmbed = normalizeSafeVideoEmbedUrl(item.embedUrl);
        if (safeEmbed) {
          pushMedia({
            id: item.id || `ext-${media.length}`,
            kind: 'external_video',
            url: safeEmbed,
            previewUrl: isSafeImageUrl(item.previewImage?.url)
              ? item.previewImage!.url!
              : undefined,
            alt,
          });
        }
      }
    }

    for (const imgNode of node.images?.nodes ?? []) {
      if (isSafeImageUrl(imgNode.url)) {
        pushMedia({
          id: `prod-img-${media.length}`,
          kind: 'image',
          url: imgNode.url,
          alt: imgNode.altText || node.title,
        });
      }
    }

    const variants: ShopifyProductDetailVariant[] = (
      node.variants?.nodes ?? []
    ).map((v) => {
      const parsedPrice = Number.parseFloat(v.price?.amount ?? '0');
      const price = Number.isFinite(parsedPrice) && parsedPrice > 0 ? Math.round(parsedPrice) : 0;
      const parsedCompare = v.compareAtPrice?.amount
        ? Number.parseFloat(v.compareAtPrice.amount)
        : NaN;
      const compareAtPrice =
        Number.isFinite(parsedCompare) && parsedCompare > price
          ? Math.round(parsedCompare)
          : undefined;

      return {
        id: v.id,
        title:
          v.title && v.title !== 'Default Title' ? v.title : 'Standard Unit',
        sku: v.sku?.trim() || `SHOP-${node.handle.toUpperCase().slice(0, 18)}`,
        availableForSale: Boolean(v.availableForSale),
        quantityAvailable:
          typeof v.quantityAvailable === 'number' &&
          Number.isFinite(v.quantityAvailable)
            ? v.quantityAvailable
            : null,
        price,
        compareAtPrice,
        shopifyVariantId: isValidShopifyVariantGid(v.id) ? v.id : undefined,
      };
    });

    let relatedProducts: Product[] = [];
    try {
      const recRes = await shopifyGraphql<ProductRecommendationsQueryData>(
        PRODUCT_RECOMMENDATIONS_QUERY,
        { productId: node.id },
        { operationName: 'StorefrontProductRecommendations' }
      );
      const recNodes = filterOutInternalFeeProducts(
        recRes.data?.productRecommendations ?? []
      );
      relatedProducts = recNodes
        .slice(0, 6)
        .map((recNode, idx) => mapShopifyProductToStoreProduct(recNode, idx + 1));
    } catch {
      // Optional recommendations
    }

    return {
      configured: true,
      connected: true,
      found: true,
      product: {
        id: node.id,
        handle: node.handle,
        title: node.title.trim(),
        vendor: node.vendor?.trim() || 'EZVIZ SMART SECURITY',
        productType: node.productType?.trim() || 'Smart Security Camera',
        tags: Array.isArray(node.tags) ? node.tags.filter(Boolean) : [],
        collections: (node.collections?.nodes ?? []).map((c) => ({
          handle: c.handle,
          title: c.title,
        })),
        description: node.description?.trim() || '',
        descriptionHtml: node.descriptionHtml || '',
        availableForSale: Boolean(node.availableForSale),
        media,
        variants,
        relatedProducts,
      },
    };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      found: false,
      error:
        err instanceof Error && err.message
          ? err.message
          : 'Unable to fetch product details from Shopify right now.',
    };
  }
}

export async function createShopifyCheckout(
  payload: ShopifyCheckoutRequest
): Promise<ShopifyCheckoutResponse> {
  const validated = validateCheckoutRequestBody(payload);
  if (!validated.valid) {
    return {
      ok: false,
      code: 'INVALID_PAYLOAD',
      message: validated.message,
    };
  }

  const config = getClientShopifyConfig();
  if (!config.configured) {
    logConfigDiagnosticOnce(config, 'StorefrontCartCreateCheckout');
    return {
      ok: false,
      code: 'SHOPIFY_NOT_CONFIGURED',
      message: config.privateTokenRejected
        ? 'Private Shopify tokens are not permitted. Set SHOPIFY_STOREFRONT_ACCESS_TOKEN (or VITE_SHOPIFY_STOREFRONT_TOKEN) to your public Storefront API access token.'
        : 'Shopify Storefront API token is not configured yet. Add SHOPIFY_STOREFRONT_ACCESS_TOKEN.',
    };
  }

  const { items, deliveryZone, customer } = validated.data;

  try {
    const needsLookup = items.some((i) => !i.shopifyVariantId);
    const skuToVariant = new Map<string, string>();
    const titleToVariant = new Map<string, string>();

    if (needsLookup) {
      const lookupRes =
        await shopifyGraphqlWithInventoryFallback<ProductsQueryData>(
          'StorefrontProductsCheckoutLookup',
          buildProductsQuery,
          { first: 100, after: null }
        );
      const nodes = lookupRes.data?.products?.nodes ?? [];
      for (const node of nodes) {
        const firstAvailable =
          node.variants.nodes.find(
            (v) => v.availableForSale && isValidShopifyVariantGid(v.id)
          ) ?? node.variants.nodes.find((v) => isValidShopifyVariantGid(v.id));

        if (firstAvailable && isValidShopifyVariantGid(firstAvailable.id)) {
          titleToVariant.set(
            node.title.trim().toLowerCase(),
            firstAvailable.id
          );
          for (const variant of node.variants.nodes) {
            if (variant.sku && isValidShopifyVariantGid(variant.id)) {
              skuToVariant.set(normalizeSkuKey(variant.sku), variant.id);
            }
          }
        }
      }
    }

    const unmatchedItems: string[] = [];
    const resolvedItems = items
      .map((item) => {
        if (item.shopifyVariantId && isValidShopifyVariantGid(item.shopifyVariantId)) {
          return { ...item, resolvedVariantId: item.shopifyVariantId };
        }
        const bySku = skuToVariant.get(normalizeSkuKey(item.sku));
        const byTitle = titleToVariant.get(item.name.trim().toLowerCase());
        const matchedVariantId = bySku ?? byTitle;
        if (!matchedVariantId) {
          unmatchedItems.push(item.name);
          return null;
        }
        return {
          ...item,
          shopifyVariantId: matchedVariantId,
          resolvedVariantId: matchedVariantId,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

    const lines = buildShopifyCartLines(resolvedItems);
    if (lines.length === 0) {
      return {
        ok: false,
        code: 'NO_MATCHING_VARIANTS',
        message:
          'None of the selected items matched an active Shopify product variant.',
        unmatchedItems,
      };
    }

    const noteParts: string[] = ['Order via ezvizwifi.lk'];
    if (deliveryZone) noteParts.push(`Delivery: ${deliveryZone}`);
    if (customer?.fullName) noteParts.push(`Customer: ${customer.fullName}`);
    if (customer?.phone) noteParts.push(`Phone: ${customer.phone}`);
    if (customer?.district) noteParts.push(`District: ${customer.district}`);
    if (customer?.address) noteParts.push(`Address: ${customer.address}`);
    if (customer?.notes) noteParts.push(`Notes: ${customer.notes}`);

    const cartRes = await shopifyGraphql<CartCreateSimpleData>(
      CART_CREATE_CHECKOUT_MUTATION,
      {
        input: {
          lines,
          note: noteParts.join(' | ').slice(0, 500),
        },
      },
      { operationName: 'StorefrontCartCreateCheckout' }
    );

    const userErrors = cartRes.data?.cartCreate?.userErrors ?? [];
    if ((cartRes.errors && cartRes.errors.length > 0) || userErrors.length > 0) {
      return {
        ok: false,
        code: 'SHOPIFY_API_ERROR',
        message:
          userErrors[0]?.message ||
          cartRes.errors?.[0]?.message ||
          'Shopify could not create a checkout cart for these items.',
      };
    }

    const cart = cartRes.data?.cartCreate?.cart;
    const safeCheckoutUrl = cart
      ? normalizeShopifyCheckoutUrl(cart.checkoutUrl, config.domain)
      : null;
    if (!cart || !safeCheckoutUrl) {
      return {
        ok: false,
        code: 'UNSAFE_CHECKOUT_URL',
        message: 'Shopify returned an invalid checkout URL.',
      };
    }

    return {
      ok: true,
      cartId: cart.id,
      checkoutUrl: safeCheckoutUrl,
      totalAmount: cart.cost?.totalAmount?.amount ?? '0',
      currencyCode: cart.cost?.totalAmount?.currencyCode ?? 'LKR',
      matchedItemCount: resolvedItems.length,
      unmatchedItems,
    };
  } catch (err) {
    return {
      ok: false,
      code: 'SHOPIFY_API_ERROR',
      message:
        err instanceof Error && err.message
          ? err.message
          : 'Could not reach Shopify Checkout right now. Please try again.',
    };
  }
}

export async function fetchShopifyCart(
  cartId: string
): Promise<ShopifyCartApiResponse> {
  const config = getClientShopifyConfig();
  if (!config.configured) {
    logConfigDiagnosticOnce(config, 'LuxuryCartFetch');
    return { ok: false, configured: false, connected: false, cart: null };
  }

  const trimmed = cartId.trim();
  if (!isValidShopifyCartGid(trimmed)) {
    return {
      ok: false,
      configured: true,
      connected: false,
      code: 'INVALID_CART_ID',
      message: 'Invalid Shopify cart identifier.',
    };
  }

  try {
    const gqlRes = await shopifyGraphqlWithInventoryFallback<{
      cart: ShopifyRawCart | null;
    }>('LuxuryCartFetch', buildCartFetchQuery, { cartId: trimmed });
    if (gqlRes.errors && gqlRes.errors.length > 0) {
      return {
        ok: false,
        configured: true,
        connected: false,
        code: 'SHOPIFY_API_ERROR',
        message:
          gqlRes.errors[0]?.message || 'Could not fetch cart from Shopify.',
      };
    }
    const mapped = mapShopifyCartResponse(gqlRes.data?.cart, config.domain);
    return {
      ok: true,
      configured: true,
      connected: true,
      cart: mapped,
    };
  } catch (err) {
    return {
      ok: false,
      configured: true,
      connected: false,
      code: 'SHOPIFY_API_ERROR',
      message:
        err instanceof Error && err.message
          ? err.message
          : 'Could not reach Shopify Storefront API.',
    };
  }
}

export async function createShopifyCart(
  lines: Array<{ merchandiseId: string; quantity: number }>,
  options?: CreateShopifyCartOptions
): Promise<ShopifyCartApiResponse> {
  const config = getClientShopifyConfig();
  if (!config.configured) {
    return {
      ok: false,
      configured: false,
      connected: false,
      code: 'SHOPIFY_NOT_CONFIGURED',
    };
  }

  const sanitized = sanitizeAddLines(lines, options?.serviceChargeVariantId);
  if (!sanitized) {
    return {
      ok: false,
      configured: true,
      connected: true,
      code: 'INVALID_PAYLOAD',
      message: 'Valid Shopify variant IDs and quantities are required.',
    };
  }

  const cartInput: Record<string, unknown> = { lines: sanitized };
  if (typeof options?.note === 'string' && options.note.trim()) {
    cartInput.note = options.note.trim().slice(0, 500);
  }
  if (Array.isArray(options?.attributes) && options.attributes.length > 0) {
    const cleanAttributes = options.attributes
      .filter((attr) => attr?.key?.trim() && attr?.value?.trim())
      .map((attr) => ({
        key: attr.key.trim().slice(0, 100),
        value: attr.value.trim().slice(0, 255),
      }));
    if (cleanAttributes.length > 0) {
      cartInput.attributes = cleanAttributes;
    }
  }

  try {
    const gqlRes = await shopifyGraphqlWithInventoryFallback<{
      cartCreate: {
        cart: ShopifyRawCart | null;
        userErrors: Array<{ field?: string[]; message: string }>;
      };
    }>('LuxuryCartCreate', buildCartCreateFullMutation, {
      input: cartInput,
    });

    const userErrors = gqlRes.data?.cartCreate?.userErrors ?? [];
    if ((gqlRes.errors && gqlRes.errors.length > 0) || userErrors.length > 0) {
      console.error('[Shopify Storefront] cartCreate returned errors:', {
        graphqlErrors: gqlRes.errors,
        userErrors,
      });
      return {
        ok: false,
        configured: true,
        connected: true,
        code: 'SHOPIFY_USER_ERROR',
        message:
          userErrors[0]?.message ||
          gqlRes.errors?.[0]?.message ||
          'Could not create Shopify cart.',
      };
    }

    const rawCart = gqlRes.data?.cartCreate?.cart;
    const mapped = mapShopifyCartResponse(rawCart, config.domain);
    if (!mapped) {
      console.error('[Shopify Storefront] cartCreate response could not be mapped:', {
        rawCartId: rawCart?.id,
        rawCheckoutUrl: rawCart?.checkoutUrl,
      });
    }
    return {
      ok: Boolean(mapped),
      configured: true,
      connected: true,
      cart: mapped,
    };
  } catch (err) {
    console.error('[Shopify Storefront] cartCreate failed with exception:', err);
    return {
      ok: false,
      configured: true,
      connected: false,
      code: 'SHOPIFY_API_ERROR',
      message:
        err instanceof Error && err.message
          ? err.message
          : 'Could not reach Shopify Storefront API.',
    };
  }
}

export async function addShopifyCartLines(
  cartId: string,
  lines: Array<{ merchandiseId: string; quantity: number }>
): Promise<ShopifyCartApiResponse> {
  const config = getClientShopifyConfig();
  if (!config.configured) {
    logConfigDiagnosticOnce(config, 'LuxuryCartLinesAdd');
    return {
      ok: false,
      configured: false,
      connected: false,
      code: 'SHOPIFY_NOT_CONFIGURED',
    };
  }

  const trimmedId = cartId.trim();
  const sanitized = sanitizeAddLines(lines);
  if (!isValidShopifyCartGid(trimmedId) || !sanitized) {
    return {
      ok: false,
      configured: true,
      connected: true,
      code: 'INVALID_PAYLOAD',
      message: 'Valid cartId and Shopify line items are required.',
    };
  }

  try {
    const gqlRes = await shopifyGraphqlWithInventoryFallback<{
      cartLinesAdd: {
        cart: ShopifyRawCart | null;
        userErrors: Array<{ field?: string[]; message: string }>;
      };
    }>('LuxuryCartLinesAdd', buildCartLinesAddMutation, {
      cartId: trimmedId,
      lines: sanitized,
    });

    const userErrors = gqlRes.data?.cartLinesAdd?.userErrors ?? [];
    if ((gqlRes.errors && gqlRes.errors.length > 0) || userErrors.length > 0) {
      return {
        ok: false,
        configured: true,
        connected: true,
        code: 'SHOPIFY_USER_ERROR',
        message:
          userErrors[0]?.message ||
          gqlRes.errors?.[0]?.message ||
          'Unable to add item to cart.',
      };
    }

    const mapped = mapShopifyCartResponse(
      gqlRes.data?.cartLinesAdd?.cart,
      config.domain
    );
    return {
      ok: Boolean(mapped),
      configured: true,
      connected: true,
      cart: mapped,
    };
  } catch (err) {
    return {
      ok: false,
      configured: true,
      connected: false,
      code: 'SHOPIFY_API_ERROR',
      message:
        err instanceof Error && err.message
          ? err.message
          : 'Could not reach Shopify Storefront API.',
    };
  }
}

export async function updateShopifyCartLines(
  cartId: string,
  lines: Array<{ id: string; quantity: number }>
): Promise<ShopifyCartApiResponse> {
  const config = getClientShopifyConfig();
  if (!config.configured) {
    logConfigDiagnosticOnce(config, 'LuxuryCartLinesUpdate');
    return {
      ok: false,
      configured: false,
      connected: false,
      code: 'SHOPIFY_NOT_CONFIGURED',
    };
  }

  const trimmedId = cartId.trim();
  if (
    !isValidShopifyCartGid(trimmedId) ||
    !Array.isArray(lines) ||
    lines.length === 0 ||
    lines.length > 50
  ) {
    return {
      ok: false,
      configured: true,
      connected: true,
      code: 'INVALID_PAYLOAD',
      message: 'Valid cartId and line updates are required.',
    };
  }

  const cleanLines: Array<{ id: string; quantity: number }> = [];
  for (const item of lines) {
    const qty = Number(item?.quantity);
    if (
      !isValidShopifyCartLineGid(item?.id) ||
      !Number.isInteger(qty) ||
      qty < 0 ||
      qty > 99
    ) {
      return {
        ok: false,
        configured: true,
        connected: true,
        code: 'INVALID_PAYLOAD',
        message: 'Each cart line update requires a valid line ID and quantity.',
      };
    }
    cleanLines.push({ id: item.id.trim(), quantity: qty });
  }

  try {
    const gqlRes = await shopifyGraphqlWithInventoryFallback<{
      cartLinesUpdate: {
        cart: ShopifyRawCart | null;
        userErrors: Array<{ field?: string[]; message: string }>;
      };
    }>('LuxuryCartLinesUpdate', buildCartLinesUpdateMutation, {
      cartId: trimmedId,
      lines: cleanLines,
    });

    const userErrors = gqlRes.data?.cartLinesUpdate?.userErrors ?? [];
    if ((gqlRes.errors && gqlRes.errors.length > 0) || userErrors.length > 0) {
      return {
        ok: false,
        configured: true,
        connected: true,
        code: 'SHOPIFY_USER_ERROR',
        message:
          userErrors[0]?.message ||
          gqlRes.errors?.[0]?.message ||
          'Unable to update cart quantity.',
      };
    }

    const mapped = mapShopifyCartResponse(
      gqlRes.data?.cartLinesUpdate?.cart,
      config.domain
    );
    return {
      ok: Boolean(mapped),
      configured: true,
      connected: true,
      cart: mapped,
    };
  } catch (err) {
    return {
      ok: false,
      configured: true,
      connected: false,
      code: 'SHOPIFY_API_ERROR',
      message:
        err instanceof Error && err.message
          ? err.message
          : 'Could not reach Shopify Storefront API.',
    };
  }
}

export async function removeShopifyCartLines(
  cartId: string,
  lineIds: string[]
): Promise<ShopifyCartApiResponse> {
  const config = getClientShopifyConfig();
  if (!config.configured) {
    logConfigDiagnosticOnce(config, 'LuxuryCartLinesRemove');
    return {
      ok: false,
      configured: false,
      connected: false,
      code: 'SHOPIFY_NOT_CONFIGURED',
    };
  }

  const trimmedId = cartId.trim();
  if (
    !isValidShopifyCartGid(trimmedId) ||
    !Array.isArray(lineIds) ||
    lineIds.length === 0 ||
    lineIds.length > 50 ||
    !lineIds.every((id) => isValidShopifyCartLineGid(id))
  ) {
    return {
      ok: false,
      configured: true,
      connected: true,
      code: 'INVALID_PAYLOAD',
      message: 'Valid cartId and lineIds are required.',
    };
  }

  try {
    const gqlRes = await shopifyGraphqlWithInventoryFallback<{
      cartLinesRemove: {
        cart: ShopifyRawCart | null;
        userErrors: Array<{ field?: string[]; message: string }>;
      };
    }>('LuxuryCartLinesRemove', buildCartLinesRemoveMutation, {
      cartId: trimmedId,
      lineIds: lineIds.map((id) => id.trim()),
    });

    const userErrors = gqlRes.data?.cartLinesRemove?.userErrors ?? [];
    if ((gqlRes.errors && gqlRes.errors.length > 0) || userErrors.length > 0) {
      return {
        ok: false,
        configured: true,
        connected: true,
        code: 'SHOPIFY_USER_ERROR',
        message:
          userErrors[0]?.message ||
          gqlRes.errors?.[0]?.message ||
          'Unable to remove item from cart.',
      };
    }

    const mapped = mapShopifyCartResponse(
      gqlRes.data?.cartLinesRemove?.cart,
      config.domain
    );
    return {
      ok: Boolean(mapped),
      configured: true,
      connected: true,
      cart: mapped,
    };
  } catch (err) {
    return {
      ok: false,
      configured: true,
      connected: false,
      code: 'SHOPIFY_API_ERROR',
      message:
        err instanceof Error && err.message
          ? err.message
          : 'Could not reach Shopify Storefront API.',
    };
  }
}
