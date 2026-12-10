import { useEffect } from 'react';
import {
  buildPageSeoMeta,
  BuildPageSeoInput,
  CANONICAL_ORIGIN,
} from './seoLogic';

function upsertMetaTag(
  attr: 'name' | 'property',
  key: string,
  content: string
): void {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(
    `meta[${attr}="${key}"]`
  ) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(href: string): void {
  if (typeof document === 'undefined') return;
  let link = document.head.querySelector(
    'link[rel="canonical"]'
  ) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertJsonLdScript(schemas: Record<string, unknown>[]): void {
  if (typeof document === 'undefined') return;
  const scriptId = 'ezviz-seo-jsonld';
  let script = document.getElementById(scriptId) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  const payload =
    schemas.length === 1
      ? schemas[0]
      : {
          '@context': 'https://schema.org',
          '@graph': schemas.map((entry) => {
            const rest = { ...entry };
            delete rest['@context'];
            return rest;
          }),
        };
  script.textContent = JSON.stringify(payload);
}

function upsertProductJsonLdScript(
  productSchema?: Record<string, unknown> | null
): void {
  if (typeof document === 'undefined') return;
  const scriptId = 'ezviz-product-jsonld';
  let script = document.getElementById(scriptId) as HTMLScriptElement | null;
  if (!productSchema) {
    if (script) {
      script.remove();
    }
    return;
  }
  if (!script) {
    script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(productSchema, null, 2);
}

/**
 * Synchronizes document title, meta description, OpenGraph/Twitter preview tags,
 * clean canonical URL (without hash), and Schema.org JSON-LD dynamically on every route or PDP change.
 */
export function useSeoMetadata(input: BuildPageSeoInput, enabled = true): void {
  const {
    page,
    product,
    productTitle,
    selectedVariantLabel,
    activePrice,
    activeSku,
    inStock,
    warrantyLabel,
    summary,
  } = input;

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const canonicalOrigin = CANONICAL_ORIGIN;
    const meta = buildPageSeoMeta({
      page,
      product,
      productTitle,
      selectedVariantLabel,
      activePrice,
      activeSku,
      inStock,
      warrantyLabel,
      summary,
      origin: canonicalOrigin,
    });

    const canonicalUrl = `${canonicalOrigin}${meta.canonicalPath}`;
    const absoluteOgImage = /^https?:\/\//i.test(meta.ogImage)
      ? meta.ogImage
      : `${canonicalOrigin}${meta.ogImage.startsWith('/') ? meta.ogImage : `/${meta.ogImage}`}`;

    document.title = meta.title;
    upsertMetaTag('name', 'description', meta.description);
    upsertMetaTag('property', 'og:type', meta.ogType);
    upsertMetaTag('property', 'og:locale', 'en_LK');
    upsertMetaTag('property', 'og:title', meta.ogTitle);
    upsertMetaTag('property', 'og:description', meta.ogDescription);
    upsertMetaTag('property', 'og:site_name', meta.ogSiteName);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('property', 'og:image', absoluteOgImage);
    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', meta.ogTitle);
    upsertMetaTag('name', 'twitter:description', meta.ogDescription);
    upsertMetaTag('name', 'twitter:image', absoluteOgImage);
    upsertCanonicalLink(canonicalUrl);
    upsertJsonLdScript(meta.jsonLd);
    upsertProductJsonLdScript(meta.productJsonLd);
  }, [
    enabled,
    page,
    product?.id,
    product?.sku,
    product?.name,
    product?.basePrice,
    product?.inStock,
    product?.image,
    product?.shopifyHandle,
    product?.warranty,
    product?.description,
    productTitle,
    selectedVariantLabel,
    activePrice,
    activeSku,
    inStock,
    warrantyLabel,
    summary,
  ]);
}
