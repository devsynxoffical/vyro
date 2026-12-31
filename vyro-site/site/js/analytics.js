// Google Analytics 4. Runs only when a measurement id (G-XXXXXXXXXX) was set when the site was built
// (repository variable GA_MEASUREMENT_ID). Counts page views, contact clicks, meeting requests and opened demos.
{
const id = document.currentScript?.dataset.ga || '';
if (/^G-[A-Z0-9]+$/.test(id)) {
  window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date()); gtag('config', id, { anonymize_ip: true });
  const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id; document.head.append(s);
  window.vyroTrack = (name, params) => gtag('event', name, params || {});
  document.addEventListener('click', e => {
    const el = e.target.closest?.('a, button'); if (!el) return; const href = el.getAttribute('href') || '';
    if (href.includes('wa.me')) vyroTrack('contact_click', { method: 'whatsapp' });
    else if (href.includes('instagram.com')) vyroTrack('contact_click', { method: 'instagram' });
    else if (href.includes('linkedin.com')) vyroTrack('contact_click', { method: 'linkedin' });
    else if (href.startsWith('tel:')) vyroTrack('contact_click', { method: 'phone' });
    else if (href.startsWith('mailto:')) vyroTrack('contact_click', { method: 'email' });
    else if (el.hasAttribute('data-meet')) vyroTrack('meeting_form_open');
    else if (/^#(education|heritage|retail|cinema)$/.test(href)) vyroTrack('experience_open', { experience: href.slice(1) });
  }, { capture: true, passive: true });
  // which chapters of the page people actually reach
  const seen = new Set(), io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting && !seen.has(x.target.id)) { seen.add(x.target.id); vyroTrack('section_view', { section: x.target.id }); } }), { threshold: .35 });
  addEventListener('load', () => document.querySelectorAll('section[id]').forEach(x => io.observe(x)));
}
}
