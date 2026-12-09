import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  generateDynamicSitemapXml,
  SITEMAP_SITE_ORIGIN,
} from '../src/utils/sitemapLogic';

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  const method = (req.method || 'GET').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') {
    res.statusCode = 405;
    res.setHeader('Allow', 'GET, HEAD');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Method Not Allowed');
    return;
  }

  const xml = await generateDynamicSitemapXml(process.env, {
    origin: SITEMAP_SITE_ORIGIN,
  });

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader(
    'Cache-Control',
    'public, s-maxage=3600, stale-while-revalidate=86400'
  );
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (method === 'HEAD') {
    res.end();
    return;
  }

  res.end(xml);
}
