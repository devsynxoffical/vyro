// Lam'a, hidden. She looks out from behind something for a few seconds, then she is gone.
// She never speaks. If someone catches her she is delighted, and hides.
window.Peek = (() => {
  const $ = s => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)'), phone = () => innerWidth < 821, now = () => performance.now() / 1000;
  const SPOTS = [['choose', '#choose .four', [.875, .625], [.76]], ['services', '#services .sect', [.8, .55], [.8]], ['heritage', '#heritage .hud', [.15, .84], [.8]], ['retail', '#retail .hud', [.86, .6], [.8]], ['contact', '#contact .two', [.84, .2], [.8]], ['education', '#education .hud', [.62, .1], [.24]], ['cinema', '#cinema .hud', [.36, .9], [.3]], ['footer', 'footer', [.5, .72], [.86]], ['meet', '#meet .end', [.44, .56], [.82]]], MOODS = ['wow', 'joy', 'wink', 'love', 'shy'], list = []; let m = 0, quiet = 0;
  function hider({ id, where, show, lama, far = () => 0, stay }) {
    const s = { id, out: false, next: now() + 2.5, till: 0, n: 0, caught: 0, seen: false };
    s.set = (v, wait = 0) => { s.out = v; if (v) { s.till = now() + 4.5 + Math.random() * 3; lama.set('peek'); } else { s.next = now() + wait; quiet = now() + 4; } show(v); };
    s.tick = t => { const ok = where(); if (ok && !s.seen) s.next = Math.max(s.next, t + 3.5 + Math.random() * 6); s.seen = ok; if (s.out && !ok) s.set(false, 2); else if (s.out) { stay?.(); if (t > s.till) s.set(false, 10 + Math.random() * 14); } else if (ok && t > s.next && t > quiet) s.set(true); };
    s.press = () => { if (!s.out || s.caught > now()) return; s.n++; s.caught = now() + 1.6; s.till = now() + 1.5; lama.set(MOODS[m++ % MOODS.length], 1.6); Sound.string(.35 + m % 4 * .16, .7); };
    s.far = far; return s;
  }
  for (const [id, sel, wide, tall] of SPOTS) {
    const host = document.getElementById(id) || $(sel), at = $(sel), b = document.createElement('button'); b.className = 'peek'; b.type = 'button'; b.tabIndex = -1; b.setAttribute('aria-label', 'Lam’a'); b.innerHTML = '<span></span>'; host.append(b); const lama = Lama(b.firstChild, { mood: 'peek' }); let k = 0;
    const edge = () => { const h = host.getBoundingClientRect(), r = at.getBoundingClientRect(); return { x: r.left - h.left, w: r.width, y: r.top, top: r.top - h.top }; };
    const s = hider({ id, lama, far: () => Math.abs(edge().y - innerHeight * .55), stay: () => b.style.top = edge().top - 92 + 'px', where: () => { const y = edge().y; return y > 180 && y < innerHeight - 40; },
      show(v) { if (v) { const e = edge(), f = phone() ? tall : wide; b.style.left = e.x + e.w * f[k++ % f.length] - 42 + 'px'; b.style.top = e.top - 92 + 'px'; } b.classList.toggle('up', v); } });
    b.onclick = s.press; list.push(s);
  }
  // the less likely ones: round the side of the screen, and upside down from the menu bar. [name, host, turn, where on it, when]
  const view = (sel, a, b) => () => { const r = $(sel).getBoundingClientRect(); return r.top < innerHeight * a && r.bottom > innerHeight * b; };
  const ODD = [
    ['home-side', '#home .page', -90, () => ({ right: -4, top: innerHeight * (phone() ? .95 : .3) - 46 }), () => { const y = $('#home').getBoundingClientRect().top; return y > -innerHeight * .12; }],
    ['told-side', '#told', 90, () => ({ left: -4, top: $('#told').clientHeight * (phone() ? .16 : .42) - 46 }), view('#told', .35, .5)],
    ['bar-work', 'header', 180, () => ({ left: $('header').clientWidth * (phone() ? .3 : .24) - 42, top: $('header').clientHeight - 2 }), view('#work', .1, .9)],
    ['bar-services', 'header', 180, () => ({ left: $('header').clientWidth * (phone() ? .5 : .3) - 42, top: $('header').clientHeight - 2 }), view('#services', .05, .8)]];
  for (const [id, sel, turn, place, when] of ODD) {
    const host = $(sel), b = document.createElement('button'); b.className = 'peek odd'; b.type = 'button'; b.tabIndex = -1; b.setAttribute('aria-label', 'Lam’a'); b.innerHTML = '<span></span>'; b.style.rotate = turn + 'deg'; host.append(b); const lama = Lama(b.firstChild, { mood: 'peek' });
    const s = hider({ id, lama, far: () => innerHeight * .3, where: () => !$('#meet').open && when(), show(v) { if (v) { b.style.left = b.style.right = 'auto'; for (const [k, n] of Object.entries(place())) b.style[k] = n + 'px'; } b.classList.toggle('up', v); } });
    b.onclick = s.press; list.push(s);
  }
  addEventListener('resize', () => list.forEach(s => s.out && s.set(false, 1)));
  setInterval(() => { if (document.hidden || calm.matches && list.some(s => s.out && s.id !== 'home')) return; const t = now(), out = list.find(s => s.out); if (out) out.tick(t); else for (const s of [...list].sort((a, b) => a.far() - b.far())) { s.tick(t); if (s.out) break; } }, 250);
  return { add(o) { const s = hider(o); list.unshift(s); return s; }, list };
})();
