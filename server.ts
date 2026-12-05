import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildShopifyCartLines,
  DEFAULT_SHOPIFY_STORE_DOMAIN,
  isPrivateShopifyToken,
  isSafeCheckoutUrl,
  isSafeImageUrl,
  isValidPublicStorefrontToken,
  isValidShopifyCartGid,
  isValidShopifyCartLineGid,
  isValidShopifyHandle,
  isValidShopifyVariantGid,
  mapShopifyCartResponse,
  mapShopifyProductToStoreProduct,
  normalizeSafeVideoEmbedUrl,
  normalizeShopifyApiVersion,
  normalizeShopifyDomain,
  normalizeSkuKey,
  ShopifyProductDetailMedia,
  ShopifyProductDetailVariant,
  ShopifyRawCart,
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
  privateTokenRejected: boolean;
}

function getShopifyConfig(): ShopifyConfig {
  const envDomain = normalizeShopifyDomain(process.env.SHOPIFY_STORE_DOMAIN);
  const domain = envDomain || normalizeShopifyDomain(DEFAULT_SHOPIFY_STORE_DOMAIN);
  const rawToken =
    process.env.SHOPIFY_STOREFRONT_TOKEN?.trim() ||
    process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN?.trim() ||
    '';
  const apiVersion = normalizeShopifyApiVersion(process.env.SHOPIFY_API_VERSION);

  const missingKeys: string[] = [];
  if (!rawToken) missingKeys.push('SHOPIFY_STOREFRONT_TOKEN');

  const invalidDomain = !domain;
  const privateTokenRejected = isPrivateShopifyToken(rawToken);
  const token = isValidPublicStorefrontToken(rawToken) ? rawToken : null;

  return {
    configured: Boolean(domain && token && !privateTokenRejected),
    domain,
    token,
    apiVersion,
    missingKeys,
    invalidDomain,
    privateTokenRejected,
  };
}

async function shopifyGraphql<T>(
  config: ShopifyConfig,
  query: string,
  variables?: Record<string, unknown>
): Promise<{ data?: T; errors?: Array<{ message: string }> }> {
  if (!config.domain || !config.token || config.privateTokenRejected) {
    throw new Error('Shopify public Storefront API configuration is incomplete.');
  }

  const endpoint = `https://${config.domain}/api/${config.apiVersion}/graphql.json`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    // Strictly use only the public Storefront API access token header (never a private token)
    'X-Shopify-Storefront-Access-Token': config.token,
  };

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
    images?: { nodes: Array<{ url: string; altText?: string | null }> };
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
        apiVersion: config.apiVersion,
        error:
          'SHOPIFY_STORE_DOMAIN must be a valid Shopify domain such as ezviz-wifi-hub-s54mx-bbz82ev0.myshopify.com.',
      });
      return;
    }

    if (config.privateTokenRejected) {
      res.status(200).json({
        configured: false,
        connected: false,
        storeDomain: config.domain,
        apiVersion: config.apiVersion,
        privateTokenRejected: true,
        error:
          'Private Shopify tokens are not permitted. Set SHOPIFY_STOREFRONT_TOKEN to your public Storefront API access token.',
      });
      return;
    }

    if (!config.configured) {
      res.status(200).json({
        configured: false,
        connected: false,
        storeDomain: config.domain,
        apiVersion: config.apiVersion,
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
          apiVersion: config.apiVersion,
          error: 'Unable to authenticate with Shopify Storefront API.',
        });
        return;
      }

      const shop = result.data?.shop;
      res.status(200).json({
        configured: true,
        connected: Boolean(shop),
        storeDomain: config.domain,
        apiVersion: config.apiVersion,
        shopName: shop?.name,
        currencyCode: shop?.paymentSettings?.currencyCode ?? 'LKR',
        shopUrl: shop?.primaryDomain?.url,
      });
    } catch {
      res.status(200).json({
        configured: true,
        connected: false,
        storeDomain: config.domain,
        apiVersion: config.apiVersion,
        error: 'Could not reach Shopify Storefront API. Verify your SHOPIFY_STOREFRONT_TOKEN.',
      });
    }
  });

  app.get('/api/shopify/products', async (_req: Request, res: Response) => {
    const config = getShopifyConfig();
    if (config.privateTokenRejected) {
      res.status(200).json({
        configured: false,
        connected: false,
        storeDomain: config.domain,
        apiVersion: config.apiVersion,
        privateTokenRejected: true,
        products: [],
        error:
          'Private Shopify tokens are not permitted. Set SHOPIFY_STOREFRONT_TOKEN to your public Storefront API access token.',
      });
      return;
    }

    if (!config.configured) {
      res.status(200).json({
        configured: false,
        connected: false,
        storeDomain: config.domain,
        apiVersion: config.apiVersion,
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
          apiVersion: config.apiVersion,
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
        apiVersion: config.apiVersion,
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
        apiVersion: config.apiVersion,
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
          const mp4Source = (item.sources ?? []).find(
            (s) =>
              typeof s.url === 'string' &&
              s.url.startsWith('https://') &&
              (!s.mimeType || /mp4|webm/i.test(s.mimeType))
          );
          if (mp4Source?.url) {
            pushMedia({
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
            pushMedia({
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

      // Include any product images not already returned in media.nodes
      for (const img of node.images?.nodes ?? []) {
        if (isSafeImageUrl(img.url)) {
          pushMedia({
            id: `img-${media.length}`,
            kind: 'image',
            url: img.url,
            alt: img.altText || node.title,
          });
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
        message: config.privateTokenRejected
          ? 'Private Shopify tokens are not permitted. Set SHOPIFY_STOREFRONT_TOKEN to your public Storefront API access token.'
          : 'Shopify Storefront API token is not configured yet. Add SHOPIFY_STOREFRONT_TOKEN in Secrets.',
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

  // --- LIVE SHOPIFY STOREFRONT CART API PROXY ROUTES ---
  const CART_FIELDS_FRAGMENT = /* GraphQL */ `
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
              quantityAvailable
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

  const CART_FETCH_QUERY = /* GraphQL */ `
    ${CART_FIELDS_FRAGMENT}
    query LuxuryCartFetch($cartId: ID!) {
      cart(id: $cartId) {
        ...LuxuryCartFields
      }
    }
  `;

  const CART_CREATE_FULL_MUTATION = /* GraphQL */ `
    ${CART_FIELDS_FRAGMENT}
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

  const CART_LINES_ADD_MUTATION = /* GraphQL */ `
    ${CART_FIELDS_FRAGMENT}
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

  const CART_LINES_UPDATE_MUTATION = /* GraphQL */ `
    ${CART_FIELDS_FRAGMENT}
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

  const CART_LINES_REMOVE_MUTATION = /* GraphQL */ `
    ${CART_FIELDS_FRAGMENT}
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

  const sanitizeAddLines = (
    rawLines: unknown
  ): Array<{ merchandiseId: string; quantity: number }> | null => {
    if (!Array.isArray(rawLines) || rawLines.length === 0 || rawLines.length > 50) {
      return null;
    }
    const clean: Array<{ merchandiseId: string; quantity: number }> = [];
    for (const item of rawLines) {
      if (!item || typeof item !== 'object') return null;
      const rec = item as Record<string, unknown>;
      const qty = Number(rec.quantity);
      if (
        !isValidShopifyVariantGid(rec.merchandiseId) ||
        !Number.isInteger(qty) ||
        qty < 1 ||
        qty > 20
      ) {
        return null;
      }
      clean.push({ merchandiseId: rec.merchandiseId.trim(), quantity: qty });
    }
    return clean;
  };

  app.get('/api/shopify/cart', async (req: Request, res: Response) => {
    const config = getShopifyConfig();
    if (!config.configured) {
      res.status(200).json({ ok: false, configured: false, connected: false, cart: null });
      return;
    }
    const rawCartId = typeof req.query.cartId === 'string' ? req.query.cartId.trim() : '';
    if (!isValidShopifyCartGid(rawCartId)) {
      res.status(400).json({
        ok: false,
        configured: true,
        connected: false,
        code: 'INVALID_CART_ID',
        message: 'Invalid Shopify cart identifier.',
      });
      return;
    }
    try {
      const gqlRes = await shopifyGraphql<{ cart: ShopifyRawCart | null }>(
        config,
        CART_FETCH_QUERY,
        { cartId: rawCartId }
      );
      if (gqlRes.errors && gqlRes.errors.length > 0) {
        res.status(502).json({
          ok: false,
          configured: true,
          connected: false,
          code: 'SHOPIFY_API_ERROR',
          message: 'Could not fetch cart from Shopify.',
        });
        return;
      }
      const mapped = mapShopifyCartResponse(gqlRes.data?.cart, config.domain);
      res.status(200).json({
        ok: true,
        configured: true,
        connected: true,
        cart: mapped,
      });
    } catch {
      res.status(502).json({
        ok: false,
        configured: true,
        connected: false,
        code: 'SHOPIFY_API_ERROR',
        message: 'Could not reach Shopify Storefront API.',
      });
    }
  });

  app.post('/api/shopify/cart/create', async (req: Request, res: Response) => {
    const config = getShopifyConfig();
    if (!config.configured) {
      res.status(200).json({
        ok: false,
        configured: false,
        connected: false,
        code: 'SHOPIFY_NOT_CONFIGURED',
      });
      return;
    }
    const lines = sanitizeAddLines(req.body?.lines);
    if (!lines) {
      res.status(400).json({
        ok: false,
        configured: true,
        connected: false,
        code: 'INVALID_PAYLOAD',
        message: 'Valid Shopify variant lines are required to create a cart.',
      });
      return;
    }
    try {
      const gqlRes = await shopifyGraphql<{
        cartCreate: {
          cart: ShopifyRawCart | null;
          userErrors: Array<{ field?: string[]; message: string }>;
        };
      }>(config, CART_CREATE_FULL_MUTATION, {
        input: {
          lines,
          attributes: [{ key: 'Storefront', value: 'ezvizwifi.lk' }],
        },
      });
      const userErrors = gqlRes.data?.cartCreate?.userErrors ?? [];
      if ((gqlRes.errors && gqlRes.errors.length > 0) || userErrors.length > 0) {
        res.status(400).json({
          ok: false,
          configured: true,
          connected: true,
          code: 'SHOPIFY_USER_ERROR',
          message: userErrors[0]?.message || 'Unable to create Shopify cart.',
        });
        return;
      }
      const mapped = mapShopifyCartResponse(
        gqlRes.data?.cartCreate?.cart,
        config.domain
      );
      if (!mapped) {
        res.status(502).json({
          ok: false,
          configured: true,
          connected: true,
          code: 'UNSAFE_CHECKOUT_URL',
          message: 'Shopify returned an invalid cart response.',
        });
        return;
      }
      res.status(200).json({
        ok: true,
        configured: true,
        connected: true,
        cart: mapped,
      });
    } catch {
      res.status(502).json({
        ok: false,
        configured: true,
        connected: false,
        code: 'SHOPIFY_API_ERROR',
        message: 'Could not reach Shopify Storefront API.',
      });
    }
  });

  app.post('/api/shopify/cart/lines/add', async (req: Request, res: Response) => {
    const config = getShopifyConfig();
    if (!config.configured) {
      res.status(200).json({
        ok: false,
        configured: false,
        connected: false,
        code: 'SHOPIFY_NOT_CONFIGURED',
      });
      return;
    }
    const cartId = typeof req.body?.cartId === 'string' ? req.body.cartId.trim() : '';
    const lines = sanitizeAddLines(req.body?.lines);
    if (!isValidShopifyCartGid(cartId) || !lines) {
      res.status(400).json({
        ok: false,
        configured: true,
        connected: false,
        code: 'INVALID_PAYLOAD',
        message: 'Valid cartId and line items are required.',
      });
      return;
    }
    try {
      const gqlRes = await shopifyGraphql<{
        cartLinesAdd: {
          cart: ShopifyRawCart | null;
          userErrors: Array<{ field?: string[]; message: string }>;
        };
      }>(config, CART_LINES_ADD_MUTATION, { cartId, lines });
      const userErrors = gqlRes.data?.cartLinesAdd?.userErrors ?? [];
      if ((gqlRes.errors && gqlRes.errors.length > 0) || userErrors.length > 0) {
        res.status(400).json({
          ok: false,
          configured: true,
          connected: true,
          code: 'SHOPIFY_USER_ERROR',
          message: userErrors[0]?.message || 'Unable to add item to Shopify cart.',
        });
        return;
      }
      const mapped = mapShopifyCartResponse(
        gqlRes.data?.cartLinesAdd?.cart,
        config.domain
      );
      res.status(200).json({
        ok: Boolean(mapped),
        configured: true,
        connected: true,
        cart: mapped,
      });
    } catch {
      res.status(502).json({
        ok: false,
        configured: true,
        connected: false,
        code: 'SHOPIFY_API_ERROR',
        message: 'Could not reach Shopify Storefront API.',
      });
    }
  });

  app.post('/api/shopify/cart/lines/update', async (req: Request, res: Response) => {
    const config = getShopifyConfig();
    if (!config.configured) {
      res.status(200).json({
        ok: false,
        configured: false,
        connected: false,
        code: 'SHOPIFY_NOT_CONFIGURED',
      });
      return;
    }
    const cartId = typeof req.body?.cartId === 'string' ? req.body.cartId.trim() : '';
    const rawLines = req.body?.lines;
    if (
      !isValidShopifyCartGid(cartId) ||
      !Array.isArray(rawLines) ||
      rawLines.length === 0 ||
      rawLines.length > 50
    ) {
      res.status(400).json({
        ok: false,
        configured: true,
        connected: false,
        code: 'INVALID_PAYLOAD',
        message: 'Valid cartId and line updates are required.',
      });
      return;
    }
    const cleanUpdates: Array<{ id: string; quantity: number }> = [];
    for (const entry of rawLines) {
      if (!entry || typeof entry !== 'object') {
        res.status(400).json({
          ok: false,
          configured: true,
          connected: false,
          code: 'INVALID_PAYLOAD',
          message: 'Invalid cart line update entry.',
        });
        return;
      }
      const rec = entry as Record<string, unknown>;
      const qty = Number(rec.quantity);
      if (
        !isValidShopifyCartLineGid(rec.id) ||
        !Number.isInteger(qty) ||
        qty < 1 ||
        qty > 20
      ) {
        res.status(400).json({
          ok: false,
          configured: true,
          connected: false,
          code: 'INVALID_PAYLOAD',
          message: 'Each update requires a valid CartLine ID and quantity between 1 and 20.',
        });
        return;
      }
      cleanUpdates.push({ id: rec.id.trim(), quantity: qty });
    }
    try {
      const gqlRes = await shopifyGraphql<{
        cartLinesUpdate: {
          cart: ShopifyRawCart | null;
          userErrors: Array<{ field?: string[]; message: string }>;
        };
      }>(config, CART_LINES_UPDATE_MUTATION, { cartId, lines: cleanUpdates });
      const userErrors = gqlRes.data?.cartLinesUpdate?.userErrors ?? [];
      if ((gqlRes.errors && gqlRes.errors.length > 0) || userErrors.length > 0) {
        res.status(400).json({
          ok: false,
          configured: true,
          connected: true,
          code: 'SHOPIFY_USER_ERROR',
          message: userErrors[0]?.message || 'Unable to update item quantity.',
        });
        return;
      }
      const mapped = mapShopifyCartResponse(
        gqlRes.data?.cartLinesUpdate?.cart,
        config.domain
      );
      res.status(200).json({
        ok: Boolean(mapped),
        configured: true,
        connected: true,
        cart: mapped,
      });
    } catch {
      res.status(502).json({
        ok: false,
        configured: true,
        connected: false,
        code: 'SHOPIFY_API_ERROR',
        message: 'Could not reach Shopify Storefront API.',
      });
    }
  });

  app.post('/api/shopify/cart/lines/remove', async (req: Request, res: Response) => {
    const config = getShopifyConfig();
    if (!config.configured) {
      res.status(200).json({
        ok: false,
        configured: false,
        connected: false,
        code: 'SHOPIFY_NOT_CONFIGURED',
      });
      return;
    }
    const cartId = typeof req.body?.cartId === 'string' ? req.body.cartId.trim() : '';
    const rawIds = req.body?.lineIds;
    if (
      !isValidShopifyCartGid(cartId) ||
      !Array.isArray(rawIds) ||
      rawIds.length === 0 ||
      rawIds.length > 50 ||
      !rawIds.every((id) => isValidShopifyCartLineGid(id))
    ) {
      res.status(400).json({
        ok: false,
        configured: true,
        connected: false,
        code: 'INVALID_PAYLOAD',
        message: 'Valid cartId and lineIds are required.',
      });
      return;
    }
    try {
      const gqlRes = await shopifyGraphql<{
        cartLinesRemove: {
          cart: ShopifyRawCart | null;
          userErrors: Array<{ field?: string[]; message: string }>;
        };
      }>(config, CART_LINES_REMOVE_MUTATION, {
        cartId,
        lineIds: rawIds.map((id: string) => id.trim()),
      });
      const userErrors = gqlRes.data?.cartLinesRemove?.userErrors ?? [];
      if ((gqlRes.errors && gqlRes.errors.length > 0) || userErrors.length > 0) {
        res.status(400).json({
          ok: false,
          configured: true,
          connected: true,
          code: 'SHOPIFY_USER_ERROR',
          message: userErrors[0]?.message || 'Unable to remove item from cart.',
        });
        return;
      }
      const mapped = mapShopifyCartResponse(
        gqlRes.data?.cartLinesRemove?.cart,
        config.domain
      );
      res.status(200).json({
        ok: Boolean(mapped),
        configured: true,
        connected: true,
        cart: mapped,
      });
    } catch {
      res.status(502).json({
        ok: false,
        configured: true,
        connected: false,
        code: 'SHOPIFY_API_ERROR',
        message: 'Could not reach Shopify Storefront API.',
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
