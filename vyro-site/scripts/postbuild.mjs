// After the build:
//  - the public website (the static page in site/) is copied to the web root,
//    with the site address and the Google Analytics id filled in;
//  - the app (try-on demo, embed widget, portal, admin) gets its HTML files;
//  - sitemap.xml and robots.txt are written.
import { cpSync, readFileSync, writeFileSync } from 'node:fs';

const dist = new URL('../dist/', import.meta.url);
const siteDir = new URL('../site/', import.meta.url);
const data = JSON.parse(readFileSync(new URL('../src/lib/seo-data.json', import.meta.url), 'utf8'));
const site = (process.env.VITE_SITE_URL || data.site).replace(/\/$/, '');
const gaId = (process.env.VITE_GA_ID || '').trim();
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// ---- the website
cpSync(siteDir, dist, { recursive: true });
let home = readFileSync(new URL('index.html', siteDir), 'utf8').replaceAll(data.site, site);
if (!home.includes('data-ga=""')) throw new Error('postbuild: analytics tag not found in site/index.html');
home = home.replace('data-ga=""', `data-ga="${/^G-[A-Z0-9]+$/.test(gaId) ? gaId : ''}"`);
// Scripts keep their names, so each address carries a version: a new deploy is
// picked up at once even though browsers keep the files for a day.
const version = Date.now().toString(36);
home = home.replace(/(<script src="js\/[a-z]+\.js)"/g, `$1?v=${version}"`);
writeFileSync(new URL('index.html', dist), home);

// ---- the app
const template = readFileSync(new URL('app.html', dist), 'utf8').replaceAll(data.site, site);
writeFileSync(new URL('app.html', dist), template.replace('content="index, follow"', 'content="noindex, nofollow"').replace(/\s*<link rel="canonical"[^>]*>/, ''));
// The widget shown inside client stores has its own file so the server can allow it to be framed.
writeFileSync(new URL('embed.html', dist), readFileSync(new URL('app.html', dist), 'utf8'));

function page(path, { title, description }) {
  const url = site + path;
  let html = template;
  const set = (pattern, value) => {
    if (!pattern.test(html)) throw new Error(`postbuild: ${pattern} not found in app.html`);
    html = html.replace(pattern, value);
  };
  set(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
  set(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${esc(description)}$2`);
  set(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`);
  set(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`);
  for (const key of ['og:title', 'twitter:title']) set(new RegExp(`(<meta (?:property|name)="${key}" content=")[^"]*(")`), `$1${esc(title)}$2`);
  for (const key of ['og:description', 'twitter:description']) set(new RegExp(`(<meta (?:property|name)="${key}" content=")[^"]*(")`), `$1${esc(description)}$2`);
  return html;
}

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${site}/</loc><lastmod>${today}</lastmod><priority>1.0</priority></url>`];
for (const [path, meta] of Object.entries(data.pages)) {
  writeFileSync(new URL(`${path.slice(1)}.html`, dist), page(path, meta));
  urls.push(`  <url><loc>${site}${path}</loc><lastmod>${today}</lastmod><priority>0.6</priority></url>`);
}
writeFileSync(new URL('sitemap.xml', dist), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
writeFileSync(
  new URL('robots.txt', dist),
  `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /uploads/\nDisallow: /portal\nDisallow: /admin\nDisallow: /login\nDisallow: /register\nDisallow: /embed\n\nSitemap: ${site}/sitemap.xml\n`,
);
// Fingerprinted build files never change: browsers may keep them for a year.
writeFileSync(new URL('assets/.htaccess', dist), '<IfModule mod_headers.c>\n  Header set Cache-Control "public, max-age=31536000, immutable"\n</IfModule>\n');
console.log(`postbuild: website + ${Object.keys(data.pages).length} app page(s), sitemap.xml, robots.txt`);
