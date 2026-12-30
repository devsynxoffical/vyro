import data from './seo-data.json';

/**
 * Page titles and descriptions for search engines and link previews. The same
 * data is written into static HTML at build time (scripts/postbuild.mjs), so
 * crawlers that do not run JavaScript still see the right tags.
 */
const SITE = (import.meta.env.VITE_SITE_URL || data.site).replace(/\/$/, '');
const pages = data.pages as Record<string, { title: string; description: string }>;

function setMeta(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function applySeo(pathname: string) {
  const path = pathname.replace(/\/+$/, '') || '/';
  const page = pages[path];
  // Dashboards, the embedded widget and unknown addresses stay out of search results.
  setMeta('meta[name="robots"]', 'name', 'robots', page ? 'index, follow' : 'noindex, nofollow');
  if (!page) return;

  const url = SITE + (path === '/' ? '/' : path);
  document.title = page.title;
  setMeta('meta[name="description"]', 'name', 'description', page.description);
  setMeta('meta[property="og:title"]', 'property', 'og:title', page.title);
  setMeta('meta[property="og:description"]', 'property', 'og:description', page.description);
  setMeta('meta[property="og:url"]', 'property', 'og:url', url);
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', page.title);
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', page.description);
  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = url;
}
