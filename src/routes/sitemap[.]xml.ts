import { createFileRoute } from '@tanstack/react-router';

type PassportRow = { qr_id: string; sku: string; stock: number; updated_at?: string | null };

function escapeXml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function buildSitemap(origin: string, rows: PassportRow[]) {
  const base = origin.replace(/\/$/, '');
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    `  <url>\n    <loc>${escapeXml(base + '/')}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>`,
    ...rows
      .filter((row) => row.qr_id && row.stock > 0)
      .map((row) => {
        const lastmod = row.updated_at && /^\d{4}-\d{2}-\d{2}/.test(row.updated_at) ? row.updated_at.slice(0, 10) : today;
        return `  <url>\n    <loc>${escapeXml(base + '/p/' + encodeURIComponent(row.qr_id))}</loc>\n    <lastmod>${escapeXml(lastmod)}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.8</priority>\n  </url>`;
      }),
  ];
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = new URL(request.url).origin;
        let rows: PassportRow[] = [];
        try {
          const { createClient } = await import('@supabase/supabase-js');
          const key = process.env['SUPABASE_PUBLISHABLE_KEY'] ?? '';
          const client = createClient(process.env['SUPABASE_URL'] ?? '', key, {
            auth: { persistSession: false, autoRefreshToken: false },
            global: {
              fetch: (input: any, init: any) => {
                const headers = new Headers(init?.headers);
                if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
                headers.set('apikey', key);
                return fetch(input, { ...init, headers });
              },
            },
          });
          const result = await client
            .from('products')
            .select('qr_id, sku, stock, updated_at')
            .eq('archived', false)
            .gt('stock', 0)
            .order('created_at', { ascending: true })
            .limit(1000);
          if (!result.error && Array.isArray(result.data)) rows = result.data as PassportRow[];
        } catch {
          rows = [];
        }
        const body = buildSitemap(origin, rows);
        return new Response(body, {
          headers: {
            'Content-Type': 'application/xml; charset=utf-8',
            'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
          },
        });
      },
    },
  },
});
