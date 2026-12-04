import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildShopifyCartLines,
  isSafeCheckoutUrl,
  isValidShopifyVariantGid,
  mapShopifyProductToStoreProduct,
  normalizeShopifyApiVersion,
  normalizeShopifyDomain,
  normalizeSkuKey,
  ShopifyRawProductNode,
  validateCheckoutRequestBody,
} from './src/shopify/shopifyUtils';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface ShopifyConfig {
  configured: boolean;
  domain: string | null;
  token: string | null;
  apiVersion: string;
  missingKeys: string[];
  invalidDomain: boolean;
}

function getShopifyConfig(): ShopifyConfig {
  const rawDomain = process.env.SHOPIFY_STORE_DOMAIN?.trim() ?? '';
  const token = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN?.trim() ?? '';
  const apiVersion = normalizeShopifyApiVersion(process.env.SHOPIFY_API_VERSION);

  const missingKeys: string[] = [];
  if (!rawDomain) missingKeys.push('SHOPIFY_STORE_DOMAIN');
  if (!token) missingKeys.push('SHOPIFY_STOREFRONT_ACCESS_TOKEN');

  const domain = rawDomain ? normalizeShopifyDomain(rawDomain) : null;
  const invalidDomain = Boolean(rawDomain) && !domain;

  return {
    configured: Boolean(domain && token),
    domain,
    token: token || null,
    apiVersion,
    missingKeys,
    invalidDomain,
  };
}

async function shopifyGraphql<T>(
  config: ShopifyConfig,
  query: string,
  variables?: Record<string, unknown>
): Promise<{ data?: T; errors?: Array<{ message: string }> }> {
  if (!config.domain || !config.token) {
    throw new Error('Shopify configuration is incomplete.');
  }

  const endpoint = `https://${config.domain}/api/${config.apiVersion}/graphql.json`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };

  // Support standard Storefront public token or private delegate token
  if (config.token.startsWith('shpat_') || config.token.startsWith('shpss_')) {
    headers['Shopify-Storefront-Private-Token'] = config.token;
  } else {
    headers['X-Shopify-Storefront-Access-Token'] = config.token;
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(12_000),
  });

  if (!response.ok) {
    throw new Error(`Shopify Storefront API responded with HTTP ${response.status}`);
  }

  return (await response.json()) as {
    data?: T;
    errors?: Array<{ message: string }>;
  };
}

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

const PRODUCTS_QUERY = `#graphql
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
        description
        createdAt
        productType
        tags
        availableForSale
        featuredImage {
          url
          altText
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

const CART_CREATE_MUTATION = `#graphql
  mutation StorefrontCartCreate($input: CartInput!) {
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

const MAX_SHOPIFY_CATALOG_PAGES = 10;

async function fetchAllShopifyProducts(config: ShopifyConfig): Promise<{
  shop?: ShopQueryData['shop'];
  nodes: ShopifyRawProductNode[];
  error?: string;
}> {
  const allNodes: ShopifyRawProductNode[] = [];
  let cursor: string | null = null;
  let shopInfo: ShopQueryData['shop'];

  for (let page = 0; page < MAX_SHOPIFY_CATALOG_PAGES; page += 1) {
    const result: {
      data?: ProductsQueryData;
      errors?: Array<{ message: string }>;
    } = await shopifyGraphql<ProductsQueryData>(config, PRODUCTS_QUERY, {
      first: 100,
      after: cursor,
    });

    if (result.errors && result.errors.length > 0) {
      return {
        shop: shopInfo,
        nodes: allNodes,
        error: 'Shopify Storefront API rejected the catalog query.',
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

interface CartCreateData {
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

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/shopify/status', async (_req: Request, res: Response) => {
    const config = getShopifyConfig();

    if (config.invalidDomain) {
      res.status(200).json({
        configured: false,
        connected: false,
        error:
          'SHOPIFY_STORE_DOMAIN must be a valid Shopify domain such as your-store.myshopify.com.',
      });
      return;
    }

    if (!config.configured) {
      res.status(200).json({
        configured: false,
        connected: false,
      });
      return;
    }

    try {
      const result = await shopifyGraphql<ShopQueryData>(config, SHOP_INFO_QUERY);
      if (result.errors && result.errors.length > 0) {
        res.status(200).json({
          configured: true,
          connected: false,
          storeDomain: config.domain,
          error: 'Unable to authenticate with Shopify Storefront API.',
        });
        return;
      }

      const shop = result.data?.shop;
      res.status(200).json({
        configured: true,
        connected: Boolean(shop),
        storeDomain: config.domain,
        shopName: shop?.name,
        currencyCode: shop?.paymentSettings?.currencyCode ?? 'LKR',
        shopUrl: shop?.primaryDomain?.url,
      });
    } catch {
      res.status(200).json({
        configured: true,
        connected: false,
        storeDomain: config.domain,
        error: 'Could not reach Shopify Storefront API. Verify your domain and Storefront access token.',
      });
    }
  });

  app.get('/api/shopify/products', async (_req: Request, res: Response) => {
    const config = getShopifyConfig();
    if (!config.configured) {
      res.status(200).json({
        configured: false,
        connected: false,
        products: [],
      });
      return;
    }

    try {
      const catalogResult = await fetchAllShopifyProducts(config);

      if (catalogResult.error) {
        res.status(200).json({
          configured: true,
          connected: false,
          storeDomain: config.domain,
          products: [],
          error: catalogResult.error,
        });
        return;
      }

      const mappedProducts = catalogResult.nodes.map((node, idx) =>
        mapShopifyProductToStoreProduct(node, idx + 1)
      );

      res.status(200).json({
        configured: true,
        connected: true,
        storeDomain: config.domain,
        shopName: catalogResult.shop?.name,
        currencyCode: catalogResult.shop?.paymentSettings?.currencyCode ?? 'LKR',
        shopUrl: catalogResult.shop?.primaryDomain?.url,
        products: mappedProducts,
      });
    } catch {
      res.status(200).json({
        configured: true,
        connected: false,
        storeDomain: config.domain,
        products: [],
        error: 'Unable to sync catalog from Shopify right now.',
      });
    }
  });

  app.post('/api/shopify/checkout', async (req: Request, res: Response) => {
    const validated = validateCheckoutRequestBody(req.body);
    if (!validated.valid) {
      res.status(400).json({
        ok: false,
        code: 'INVALID_PAYLOAD',
        message: validated.message,
      });
      return;
    }

    const config = getShopifyConfig();
    if (!config.configured) {
      res.status(503).json({
        ok: false,
        code: 'SHOPIFY_NOT_CONFIGURED',
        message:
          'Shopify store credentials are not configured yet. Add SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_ACCESS_TOKEN in Secrets.',
      });
      return;
    }

    const { items, deliveryZone, customer } = validated.data;

    try {
      // If any item doesn't already have a validated Shopify variant GID, try matching by SKU or title from live Shopify catalog
      const needsLookup = items.some((i) => !i.shopifyVariantId);
      const skuToVariant = new Map<string, string>();
      const titleToVariant = new Map<string, string>();

      if (needsLookup) {
        const lookupRes = await shopifyGraphql<ProductsQueryData>(
          config,
          PRODUCTS_QUERY,
          { first: 100 }
        );
        const nodes = lookupRes.data?.products?.nodes ?? [];
        for (const node of nodes) {
          const firstAvailable =
            node.variants.nodes.find((v) => v.availableForSale && isValidShopifyVariantGid(v.id)) ??
            node.variants.nodes.find((v) => isValidShopifyVariantGid(v.id));

          if (firstAvailable && isValidShopifyVariantGid(firstAvailable.id)) {
            titleToVariant.set(normalizeSkuKey(node.title), firstAvailable.id);
          }

          for (const variant of node.variants.nodes) {
            if (variant.sku && isValidShopifyVariantGid(variant.id)) {
              skuToVariant.set(normalizeSkuKey(variant.sku), variant.id);
            }
          }
        }
      }

      const resolvedItems: Array<
        (typeof items)[number] & { resolvedVariantId: string }
      > = [];
      const unmatchedItems: string[] = [];

      for (const item of items) {
        const variantId =
          item.shopifyVariantId ??
          skuToVariant.get(normalizeSkuKey(item.sku)) ??
          titleToVariant.get(normalizeSkuKey(item.name));

        if (variantId && isValidShopifyVariantGid(variantId)) {
          resolvedItems.push({ ...item, resolvedVariantId: variantId });
        } else {
          unmatchedItems.push(item.name || item.sku);
        }
      }

      if (resolvedItems.length === 0) {
        res.status(422).json({
          ok: false,
          code: 'NO_MATCHING_VARIANTS',
          message:
            'None of the selected cart items matched a SKU or product title in your connected Shopify store yet.',
          unmatchedItems,
        });
        return;
      }

      const lines = buildShopifyCartLines(resolvedItems);
      const noteParts: string[] = ['Origin: EZVIZ Nugegoda (ezvizwifi.lk)'];
      if (deliveryZone) noteParts.push(`Delivery: ${deliveryZone}`);
      if (customer?.fullName) noteParts.push(`Name: ${customer.fullName}`);
      if (customer?.phone) noteParts.push(`Phone: ${customer.phone}`);
      if (customer?.district) noteParts.push(`District: ${customer.district}`);
      if (customer?.address) noteParts.push(`Address: ${customer.address}`);
      if (customer?.notes) noteParts.push(`Notes: ${customer.notes}`);

      const attributes: Array<{ key: string; value: string }> = [
        { key: 'Storefront', value: 'ezvizwifi.lk' },
      ];
      if (deliveryZone) {
        attributes.push({ key: 'Delivery Zone', value: deliveryZone });
      }
      if (customer?.phone) {
        attributes.push({ key: 'Customer Phone', value: customer.phone });
      }

      const mutationRes = await shopifyGraphql<CartCreateData>(
        config,
        CART_CREATE_MUTATION,
        {
          input: {
            lines,
            note: noteParts.join(' | ').slice(0, 1000),
            attributes,
          },
        }
      );

      const userErrors = mutationRes.data?.cartCreate?.userErrors ?? [];
      if (
        (mutationRes.errors && mutationRes.errors.length > 0) ||
        userErrors.length > 0
      ) {
        res.status(400).json({
          ok: false,
          code: 'SHOPIFY_API_ERROR',
          message:
            userErrors[0]?.message ||
            'Shopify could not create a checkout cart for these items.',
          unmatchedItems,
        });
        return;
      }

      const cart = mutationRes.data?.cartCreate?.cart;
      if (!cart || !isSafeCheckoutUrl(cart.checkoutUrl, config.domain)) {
        res.status(502).json({
          ok: false,
          code: 'UNSAFE_CHECKOUT_URL',
          message: 'Shopify returned an unexpected checkout URL.',
        });
        return;
      }

      res.status(200).json({
        ok: true,
        cartId: cart.id,
        checkoutUrl: cart.checkoutUrl,
        totalAmount: cart.cost?.totalAmount?.amount ?? '0',
        currencyCode: cart.cost?.totalAmount?.currencyCode ?? 'LKR',
        matchedItemCount: resolvedItems.length,
        unmatchedItems,
      });
    } catch {
      res.status(502).json({
        ok: false,
        code: 'SHOPIFY_API_ERROR',
        message: 'Could not reach Shopify Checkout right now. Please try again.',
      });
    }
  });

  // Catch unmatched /api/* routes cleanly before SPA fallback
  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ ok: false, message: 'API endpoint not found.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EZVIZ Nugegoda storefront server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err instanceof Error ? err.message : err);
  process.exit(1);
});
