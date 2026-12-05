import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';

const PRIVATE_SHOPIFY_TOKEN_PATTERN = /^shp(?:at|ss|ca)_/i;

function pickPublicToken(...candidates: Array<string | undefined>): string {
  for (const candidate of candidates) {
    const trimmed = candidate?.trim();
    if (trimmed && !PRIVATE_SHOPIFY_TOKEN_PATTERN.test(trimmed)) {
      return trimmed;
    }
  }
  return '';
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');

  // Prefer explicit VITE_SHOPIFY_* vars; safely fall back to non-private SHOPIFY_* public vars if set
  const resolvedDomain =
    env.VITE_SHOPIFY_STORE_DOMAIN?.trim() ||
    env.SHOPIFY_STORE_DOMAIN?.trim() ||
    'ezviz-wifi-hub-s54mx-bbz82ev0.myshopify.com';
  const resolvedApiVersion =
    env.VITE_SHOPIFY_API_VERSION?.trim() ||
    env.SHOPIFY_API_VERSION?.trim() ||
    '2026-10';
  const resolvedPublicToken = pickPublicToken(
    env.VITE_SHOPIFY_STOREFRONT_TOKEN,
    env.SHOPIFY_STOREFRONT_TOKEN,
    env.SHOPIFY_STOREFRONT_ACCESS_TOKEN
  );

  const define: Record<string, string> = {};
  if (!env.VITE_SHOPIFY_STORE_DOMAIN?.trim() && resolvedDomain) {
    define['import.meta.env.VITE_SHOPIFY_STORE_DOMAIN'] =
      JSON.stringify(resolvedDomain);
  }
  if (!env.VITE_SHOPIFY_API_VERSION?.trim() && resolvedApiVersion) {
    define['import.meta.env.VITE_SHOPIFY_API_VERSION'] =
      JSON.stringify(resolvedApiVersion);
  }
  if (!env.VITE_SHOPIFY_STOREFRONT_TOKEN?.trim() && resolvedPublicToken) {
    define['import.meta.env.VITE_SHOPIFY_STOREFRONT_TOKEN'] =
      JSON.stringify(resolvedPublicToken);
  }

  return {
    define,
    plugins: [
      react(),
      tailwindcss(),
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
