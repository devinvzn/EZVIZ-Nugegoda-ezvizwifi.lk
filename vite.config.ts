import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';

import sitemapHandler from './api/sitemap.js';
import {
  extractSafeProductHandle,
  fetchShopifyProductForSeo,
  injectProductSeoIntoHtml,
} from './api/product-page.js';

const PRIVATE_SHOPIFY_TOKEN_PATTERN = /^shp(?:at|ss|ca)_/i;

function pickPublicToken(...candidates: Array<string | undefined>): {
  token: string;
  privateTokenDetected: boolean;
} {
  let privateTokenDetected = false;
  for (const candidate of candidates) {
    const trimmed = candidate?.trim();
    if (!trimmed) continue;
    if (PRIVATE_SHOPIFY_TOKEN_PATTERN.test(trimmed)) {
      privateTokenDetected = true;
      continue;
    }
    return { token: trimmed, privateTokenDetected: false };
  }
  return { token: '', privateTokenDetected };
}

export default defineConfig(({ mode }) => {
  const fileEnv = loadEnv(mode, process.cwd(), '');
  const env: Record<string, string | undefined> = {
    ...fileEnv,
    ...process.env,
  };

  // Expose AI Studio Secrets with VITE_SHOPIFY_* fallbacks (never hardcode access tokens)
  const resolvedDomain =
    env.SHOPIFY_STORE_DOMAIN?.trim() ||
    env.VITE_SHOPIFY_STORE_DOMAIN?.trim() ||
    '';
  const resolvedApiVersion =
    env.SHOPIFY_API_VERSION?.trim() ||
    env.VITE_SHOPIFY_API_VERSION?.trim() ||
    '2026-10';
  const { token: resolvedPublicToken, privateTokenDetected } = pickPublicToken(
    env.SHOPIFY_STOREFRONT_ACCESS_TOKEN,
    env.VITE_SHOPIFY_STOREFRONT_TOKEN,
    env.VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN,
    env.SHOPIFY_STOREFRONT_TOKEN
  );

  const define: Record<string, string> = {
    'import.meta.env.SHOPIFY_API_VERSION': JSON.stringify(resolvedApiVersion),
    'import.meta.env.VITE_SHOPIFY_API_VERSION':
      JSON.stringify(resolvedApiVersion),
  };

  if (resolvedDomain) {
    define['import.meta.env.SHOPIFY_STORE_DOMAIN'] =
      JSON.stringify(resolvedDomain);
    define['import.meta.env.VITE_SHOPIFY_STORE_DOMAIN'] =
      JSON.stringify(resolvedDomain);
  }

  if (resolvedPublicToken) {
    define['import.meta.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN'] =
      JSON.stringify(resolvedPublicToken);
    define['import.meta.env.VITE_SHOPIFY_STOREFRONT_TOKEN'] =
      JSON.stringify(resolvedPublicToken);
    define['import.meta.env.VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN'] =
      JSON.stringify(resolvedPublicToken);
  } else if (privateTokenDetected) {
    // Signal client diagnostics without ever exposing the private token value
    define['import.meta.env.__SHOPIFY_PRIVATE_TOKEN_BLOCKED__'] =
      JSON.stringify('true');
  }

  return {
    define,
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'dev-sitemap-endpoint',
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            const urlPath = (req.url || '').split('?')[0];
            if (urlPath !== '/sitemap.xml' && urlPath !== '/api/sitemap') {
              return next();
            }
            // Populate env vars from Vite loadEnv for local dev parity with Vercel process.env
            for (const key of [
              'SHOPIFY_STORE_DOMAIN',
              'VITE_SHOPIFY_STORE_DOMAIN',
              'SHOPIFY_STOREFRONT_ACCESS_TOKEN',
              'VITE_SHOPIFY_STOREFRONT_TOKEN',
              'VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN',
              'SHOPIFY_STOREFRONT_TOKEN',
              'SHOPIFY_API_VERSION',
              'VITE_SHOPIFY_API_VERSION',
            ]) {
              if (!process.env[key] && env[key]) {
                process.env[key] = env[key];
              }
            }
            await sitemapHandler(req, res);
          });
        },
      },
      {
        name: 'dev-product-jsonld-ssr',
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            const method = (req.method || 'GET').toUpperCase();
            if (method !== 'GET' && method !== 'HEAD') {
              return next();
            }
            const urlPath = (req.url || '').split('?')[0];
            const match = urlPath.match(/^\/products?\/([^/?#]+)\/?$/i);
            if (!match?.[1]) {
              return next();
            }
            // Skip static asset requests like .js/.css/.png
            if (/\.[a-z0-9]{2,5}$/i.test(match[1])) {
              return next();
            }
            const handle = extractSafeProductHandle(match[1]);
            if (!handle) {
              return next();
            }
            try {
              const rawHtml = fs.readFileSync(
                path.resolve(__dirname, 'index.html'),
                'utf8'
              );
              const transformedHtml = await server.transformIndexHtml(
                req.url || urlPath,
                rawHtml
              );
              const shopifyProduct = await fetchShopifyProductForSeo(handle, env);
              const finalHtml = shopifyProduct
                ? injectProductSeoIntoHtml(transformedHtml, shopifyProduct)
                : transformedHtml;

              res.statusCode = 200;
              res.setHeader('Content-Type', 'text/html; charset=utf-8');
              res.end(method === 'HEAD' ? undefined : finalHtml);
            } catch {
              next();
            }
          });
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
