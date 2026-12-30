/**
 * Google Analytics 4. Active only when a measurement id (G-XXXXXXXXXX) is set
 * at build time (repository variable GA_MEASUREMENT_ID). Only the public
 * website is measured: the client portal, the admin console and the widget
 * embedded on client stores are left out.
 */
const GA_ID = (import.meta.env.VITE_GA_ID || '').trim();
const PRIVATE_PATHS = /^\/(login|register|portal|admin|embed)(\/|$)/;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let started = false;

function start() {
  if (started || !/^G-[A-Z0-9]+$/.test(GA_ID)) return started;
  started = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag('js', new Date());
  // Page views are sent by trackPageView on every route change.
  window.gtag('config', GA_ID, { send_page_view: false, anonymize_ip: true });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);
  return true;
}

export function trackPageView(pathname: string) {
  if (PRIVATE_PATHS.test(pathname) || !start()) return;
  // Wait a moment so the page title for the new route is in place.
  window.setTimeout(() => {
    window.gtag?.('event', 'page_view', {
      page_path: pathname,
      page_location: window.location.origin + pathname,
      page_title: document.title,
    });
  }, 0);
}

export function trackEvent(name: string, params: Record<string, string | number | boolean> = {}) {
  if (PRIVATE_PATHS.test(window.location.pathname) || !start()) return;
  window.gtag?.('event', name, params);
}

/** Records clicks on contact links, "Book a meeting" and the try-on demo, wherever they are. */
export function trackEngagementClicks() {
  document.addEventListener(
    'click',
    (e) => {
      const el = (e.target as Element | null)?.closest?.('a, button');
      if (!el) return;
      const href = el.getAttribute('href') || '';
      const text = (el.textContent || '').trim().slice(0, 60);
      if (href.includes('wa.me')) trackEvent('contact_click', { method: 'whatsapp' });
      else if (href.includes('instagram.com')) trackEvent('contact_click', { method: 'instagram' });
      else if (href.startsWith('mailto:')) trackEvent('contact_click', { method: 'email' });
      else if (href.startsWith('tel:')) trackEvent('contact_click', { method: 'phone' });
      else if (/book a meeting/i.test(text)) trackEvent('meeting_form_open', { label: text });
      else if (href === '/try-on') trackEvent('try_on_open', { label: text });
    },
    { capture: true, passive: true },
  );
}
