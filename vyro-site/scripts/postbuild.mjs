// After the build: write one static HTML file per public page, each with its own
// title, description, canonical address and share tags, plus sitemap.xml. Search
// engines and link previews (WhatsApp, Instagram, LinkedIn) read these without
// running JavaScript; visitors still get the same single-page app.
import { readFileSync, writeFileSync } from 'node:fs';

const dist = new URL('../dist/', import.meta.url);
const data = JSON.parse(readFileSync(new URL('../src/lib/seo-data.json', import.meta.url), 'utf8'));
const site = (process.env.VITE_SITE_URL || data.site).replace(/\/$/, '');
const template = readFileSync(new URL('index.html', dist), 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function page(path, { title, description }) {
  const url = site + (path === '/' ? '/' : path);
  let html = template.replaceAll(data.site, site);
  const set = (pattern, value) => {
    if (!pattern.test(html)) throw new Error(`postbuild: ${pattern} not found in index.html`);
    html = html.replace(pattern, value);
  };
  set(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
  set(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${esc(description)}$2`);
  set(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`);
  set(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`);
  for (const key of ['og:title', 'twitter:title']) {
    set(new RegExp(`(<meta (?:property|name)="${key}" content=")[^"]*(")`), `$1${esc(title)}$2`);
  }
  for (const key of ['og:description', 'twitter:description']) {
    set(new RegExp(`(<meta (?:property|name)="${key}" content=")[^"]*(")`), `$1${esc(description)}$2`);
  }
  return html;
}

// The widget shown inside client stores gets its own file so the server can
// allow it to be framed; it is not a page for search results.
writeFileSync(
  new URL('embed.html', dist),
  template.replace('content="index, follow"', 'content="noindex, nofollow"').replace(/\s*<link rel="canonical"[^>]*>/, ''),
);

const today = new Date().toISOString().slice(0, 10);
const urls = [];
for (const [path, meta] of Object.entries(data.pages)) {
  const file = path === '/' ? 'index.html' : `${path.slice(1)}.html`;
  writeFileSync(new URL(file, dist), page(path, meta));
  urls.push(
    `  <url><loc>${site}${path === '/' ? '/' : path}</loc><lastmod>${today}</lastmod><priority>${path === '/' ? '1.0' : '0.8'}</priority></url>`,
  );
}
writeFileSync(
  new URL('sitemap.xml', dist),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
writeFileSync(
  new URL('robots.txt', dist),
  `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /uploads/\nDisallow: /portal\nDisallow: /admin\nDisallow: /login\nDisallow: /register\nDisallow: /embed\n\nSitemap: ${site}/sitemap.xml\n`,
);
console.log(`postbuild: ${urls.length} pages, sitemap.xml, robots.txt`);
