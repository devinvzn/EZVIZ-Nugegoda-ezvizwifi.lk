import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildShopifyCartLines,
  isSafeCheckoutUrl,
  isSafeImageUrl,
  isValidShopifyHandle,
  isValidShopifyVariantGid,
  mapShopifyProductToStoreProduct,
  normalizeSafeVideoEmbedUrl,
  normalizeShopifyApiVersion,
  normalizeShopifyDomain,
  normalizeSkuKey,
  ShopifyProductDetailMedia,
  ShopifyProductDetailVariant,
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

const PRODUCT_BY_HANDLE_QUERY = `#graphql
  query StorefrontProductByHandle($handle: String!) {
    product(handle: $handle) {
      id
      handle
      title
      vendor
      productType
      description
      descriptionHtml
      availableForSale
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

const PRODUCT_RECOMMENDATIONS_QUERY = `#graphql
  query StorefrontProductRecommendations($productId: ID!) {
    productRecommendations(productId: $productId) {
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
    description: string;
    descriptionHtml?: string | null;
    availableForSale: boolean;
    media?: { nodes: RawMediaNode[] };
    variants?: {
      nodes: Array<{
        id: string;
        title: string;
        sku?: string | null;
        availableForSale: boolean;
        price: { amount: string; currencyCode: string };
        compareAtPrice?: { amount: string; currencyCode: string } | null;
      }>;
    };
  } | null;
}

interface ProductRecommendationsQueryData {
  productRecommendations?: ShopifyRawProductNode[] | null;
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

  app.get('/api/shopify/products/:handle', async (req: Request, res: Response) => {
    const rawHandle = typeof req.params.handle === 'string' ? req.params.handle : '';
    if (!isValidShopifyHandle(rawHandle)) {
      res.status(400).json({
        configured: false,
        connected: false,
        found: false,
        error: 'Invalid product handle.',
      });
      return;
    }

    const handle = rawHandle.trim().toLowerCase();
    const config = getShopifyConfig();
    if (!config.configured) {
      res.status(200).json({
        configured: false,
        connected: false,
        found: false,
      });
      return;
    }

    try {
      const detailRes = await shopifyGraphql<ProductByHandleQueryData>(
        config,
        PRODUCT_BY_HANDLE_QUERY,
        { handle }
      );

      if (detailRes.errors && detailRes.errors.length > 0) {
        res.status(200).json({
          configured: true,
          connected: false,
          found: false,
          error: 'Shopify Storefront API rejected the product query.',
        });
        return;
      }

      const node = detailRes.data?.product;
      if (!node) {
        res.status(200).json({
          configured: true,
          connected: true,
          found: false,
        });
        return;
      }

      const media: ShopifyProductDetailMedia[] = [];
      for (const item of node.media?.nodes ?? []) {
        const alt = item.image?.altText || item.alt || node.title;
        if (item.__typename === 'MediaImage' && isSafeImageUrl(item.image?.url)) {
          media.push({
            id: item.id || `img-${media.length}`,
            kind: 'image',
            url: item.image!.url!,
            alt,
          });
        } else if (item.__typename === 'Video') {
          const mp4Source = (item.sources ?? []).find(
            (s) =>
              typeof s.url === 'string' &&
              s.url.startsWith('https://') &&
              (!s.mimeType || /mp4|webm/i.test(s.mimeType))
          );
          if (mp4Source?.url) {
            media.push({
              id: item.id || `vid-${media.length}`,
              kind: 'video',
              url: mp4Source.url,
              previewUrl: isSafeImageUrl(item.previewImage?.url)
                ? item.previewImage!.url!
                : undefined,
              alt,
            });
          }
        } else if (item.__typename === 'ExternalVideo') {
          const safeEmbed = normalizeSafeVideoEmbedUrl(item.embedUrl);
          if (safeEmbed) {
            media.push({
              id: item.id || `extvid-${media.length}`,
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

      const variants: ShopifyProductDetailVariant[] = (
        node.variants?.nodes ?? []
      ).map((v, idx) => {
        const priceNum = Number.parseFloat(v.price?.amount ?? '0');
        const compareNum = v.compareAtPrice?.amount
          ? Number.parseFloat(v.compareAtPrice.amount)
          : 0;
        const price =
          Number.isFinite(priceNum) && priceNum >= 0 ? Math.round(priceNum) : 0;
        const compareAtPrice =
          Number.isFinite(compareNum) && compareNum > price
            ? Math.round(compareNum)
            : undefined;
        return {
          id: `shopify-v-${idx + 1}`,
          title:
            v.title && v.title !== 'Default Title' ? v.title : 'Standard Unit',
          sku: v.sku?.trim() || `SHOP-${node.handle.toUpperCase().slice(0, 18)}`,
          availableForSale: Boolean(v.availableForSale),
          price,
          compareAtPrice,
          shopifyVariantId: isValidShopifyVariantGid(v.id) ? v.id : undefined,
        };
      });

      let relatedProducts: ReturnType<typeof mapShopifyProductToStoreProduct>[] =
        [];
      try {
        const recRes = await shopifyGraphql<ProductRecommendationsQueryData>(
          config,
          PRODUCT_RECOMMENDATIONS_QUERY,
          { productId: node.id }
        );
        const recNodes = recRes.data?.productRecommendations ?? [];
        relatedProducts = recNodes
          .slice(0, 6)
          .map((recNode, idx) => mapShopifyProductToStoreProduct(recNode, idx + 1));
      } catch {
        // Related recommendations are optional; proceed with primary product detail
      }

      res.status(200).json({
        configured: true,
        connected: true,
        found: true,
        product: {
          id: node.id,
          handle: node.handle,
          title: node.title.trim(),
          vendor: node.vendor?.trim() || 'EZVIZ SMART SECURITY',
          productType: node.productType?.trim() || 'Smart Security Camera',
          description: node.description?.trim() || '',
          descriptionHtml: node.descriptionHtml || '',
          availableForSale: Boolean(node.availableForSale),
          media,
          variants,
          relatedProducts,
        },
      });
    } catch {
      res.status(200).json({
        configured: true,
        connected: false,
        found: false,
        error: 'Unable to fetch product details from Shopify right now.',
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
