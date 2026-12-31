// Page behaviour: the story that scrolls with the logo, the experiences set into the page, and booking a meeting.
{
const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion: reduce)'), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* the sentence that dissolves; the pointer brings it back. Arabic letters join, so there it goes word by word */
{ const p = $('#fade'), src = p.textContent; p.dataset.own = ''; p.setAttribute('role', 'text'); let L = [], ptr = null, on = false, raf = 0;
  const cut = () => { const text = src; p.setAttribute('aria-label', text); p.innerHTML = text.split(' ').map(w => `<span aria-hidden="true">${[...w].map(c => `<b>${c}</b>`).join('')}</span>`).join(' '); const b = [...p.querySelectorAll('b')]; L = b.map((e, i) => ({ e, f: Math.pow(i / (b.length - 1), 2.2) , i, h: 0 })); }; cut();
  const paint = t => { raf = 0; const box = ptr && L.map(l => l.e.getBoundingClientRect()); L.forEach((l, i) => { let near = 0; if (box) { const r = box[i], d = Math.hypot(ptr[0] - r.left - r.width / 2, ptr[1] - r.top - r.height / 2); near = Math.max(0, 1 - d / 210); } l.h += (Math.min(1, near * 1.7) - l.h) * .09; const f = l.f * (1 - l.h), w = calm.matches ? 0 : Math.sin(t / 900 + i * .5); l.e.style.filter = f > .03 ? `blur(${(f * .075).toFixed(3)}em)` : ''; l.e.style.transform = `translate(${(f * .16).toFixed(3)}em,${(f * (.06 + w * .1)).toFixed(3)}em) rotate(${(f * (14 + w * 9)).toFixed(1)}deg)`; l.e.style.opacity = 1 - f * .3; }); if (on && !calm.matches) raf = requestAnimationFrame(paint); };
  addEventListener('pointermove', e => ptr = [e.clientX, e.clientY], { passive: true }); addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') ptr = null; });
  new IntersectionObserver(e => { on = e[0].isIntersecting; if (on && !raf) raf = requestAnimationFrame(paint); }).observe(p); paint(0); }

/* services: the object behind each line follows the pointer */
{ const box = $('#services'), pic = document.createElement('div'); pic.className = 'float'; pic.setAttribute('aria-hidden', 'true'); pic.innerHTML = all('#services li').map(l => `<img src="img/${l.dataset.pic}.webp" alt="" loading="lazy">`).join(''); box.append(pic); let x = 0, y = 0, tx = 0, ty = 0, vx = 0, on = false, raf = 0;
  const go = () => { const ox = x; x += (tx - x) * .13; y += (ty - y) * .13; vx += (x - ox - vx) * .2; pic.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${clamp(vx * .7, -12, 12).toFixed(2)}deg)`; raf = on || Math.abs(tx - x) > .5 ? requestAnimationFrame(go) : 0; };
  all('#services li').forEach((l, i) => { l.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse' || calm.matches) return; [...pic.children].forEach((c, k) => c.classList.toggle('on', k === i)); }); });
  const ul = box.querySelector('.sect'); ul.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || calm.matches) return; const b = box.getBoundingClientRect(); tx = e.clientX - b.left; ty = e.clientY - b.top; if (!on) { on = true; x = tx; y = ty; pic.classList.add('on'); } if (!raf) raf = requestAnimationFrame(go); }); ul.addEventListener('pointerleave', () => { on = false; pic.classList.remove('on'); }); }

/* story: the logo's position and the words both follow the scroll */
const chs = all('.ch'), where = () => { const m = innerHeight / 2; let v = 0; chs.forEach((c, i) => { if (!i) return; const r = c.getBoundingClientRect(); v += 1 - clamp((r.top - innerHeight * .16) / (innerHeight * .62), 0, 1); }); return v; };
let says = []; const words = all('.say').map(p => { p.dataset.own = ''; p.setAttribute('role', 'text'); return [p, p.textContent]; });
const split = () => says = words.map(([p, src]) => { const t = src; p.setAttribute('aria-label', t); p.innerHTML = t.split(' ').map(w => `<b aria-hidden="true">${w}</b>`).join(' '); return [p, [...p.children]]; }); split();
const light = () => { for (const [p, w] of says) { const r = p.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) continue; const k = calm.matches ? 1 : clamp((innerHeight - r.top) / (innerHeight * .3 + r.height * .3), 0, 1); w.forEach((b, i) => b.style.opacity = i / w.length < k * 1.05 ? 1 : .32); } };
// data saver or very little memory: keep the still pictures and let the visitor choose
const frugal = navigator.connection?.saveData || navigator.deviceMemory <= 2;
let tries = 0; const raise = () => Hero($('#sky'), where).then(h => { hero = h; h.run(heroOn); }, () => {}); $('#sky').addEventListener('lost', () => { hero = null; if (tries++ < 3) setTimeout(raise, 900); });
let hero = null, heroOn = false, asked = frugal; new IntersectionObserver(e => { heroOn = e[0].isIntersecting; hero?.run(heroOn); if (heroOn && !asked) { asked = true; raise(); } }, { rootMargin: '60% 0px' }).observe($('#story'));

/* the light behind the page */
const a1 = $('#a1'), a2 = $('#a2'); let ax = .1, ay = .8, bx = .1, by = .8;
Loop((dt, t) => { const k = 1 - Math.exp(-dt * 2.2); ax += (bx - ax) * k; ay += (by - ay) * k; const q = calm.matches ? 0 : 1; a1.style.transform = `translate(${((ax * .7 + .02 + q * Math.sin(t * .2) * .07) * innerWidth).toFixed(0)}px,${((ay * .6 + .3) * innerHeight).toFixed(0)}px)`; a2.style.transform = `translate(${((1 - ax * .45 + q * Math.cos(t * .17) * .06) * innerWidth).toFixed(0)}px,${((.62 - ay * .5) * innerHeight).toFixed(0)}px)`; }).run(true);
addEventListener('pointermove', e => { if (calm.matches || e.pointerType !== 'mouse') return; bx = e.clientX / innerWidth; by = e.clientY / innerHeight; }, { passive: true });
const hue = (a, b) => { a1.style.backgroundColor = a; a2.style.backgroundColor = b; };

/* the four examples live in the page */
const EXP = [
  ['education', 'Make learning more <span class="g">enjoyable.</span>', 'Education', '#241c78', '#10386b'],
  ['heritage', 'Make every visit <span class="g">memorable.</span>', 'Tourism & Heritage', '#6a3346', '#2c1d5c'],
  ['retail', 'Make shopping more <span class="g">engaging.</span>', 'Retail & E-commerce', '#4a2358', '#221f66'],
  ['cinema', '<span class="g">Experience it</span> before you book it.', 'Interactive Customer Experiences', '#571a52', '#2a1c66']];
$('#exps').innerHTML = EXP.map(([id, h, name]) => `<section class="exp${id === 'retail' ? ' lt' : ''}" id="${id}"><h2>${h}</h2><p class="demo">${name.replace('&', '&amp;')} <span>Interactive Demo</span></p><div class="stage"><img class="still" src="img/still-${id}.webp" width="1300" height="620" alt="" loading="lazy" decoding="async"></div><div class="hud"><div class="txt"><p class="now" data-own aria-live="polite"></p><p class="note"></p></div><div class="ctl"></div></div></section>`).join('');
for (const [id] of EXP) {
  const sec = $('#' + id), stage = sec.querySelector('.stage'), now = sec.querySelector('.now'), ctl = sec.querySelector('.ctl'); let api = null, on = false, busy = false, lost = 0, nap = null, msg = ['Getting the live version ready.'];
  const paint = () => now.textContent = msg[0].replace(/\{(\w+)\}/g, (_, k) => String(msg[1][k]));
  const ui = { root: ctl, $: s => sec.querySelector(s), say: (t, v) => { msg = [t, v]; paint(); }, note: t => sec.querySelector('.note').textContent = t, controls: h => { ctl.innerHTML = h; } }; paint();
  const offer = (text, label) => { ui.note(''); ui.say(text); ui.controls(`<button class="line" data-retry>${label}</button>`); ctl.onclick = e => { if (e.target.closest('[data-retry]')) { ctl.onclick = null; ui.controls(''); ui.say('Getting the live version ready.'); begin(); } }; };
  const clear = () => { nap?.disconnect(); nap = null; api?.run(false); api = null; busy = false; stage.classList.remove('live'); stage.querySelectorAll('canvas,.tip,.pin,.lens,.place').forEach(e => e.remove()); }, rest = () => { clear(); offer('This is a picture of the example. The live version needs 3D graphics, which did not start on this device.', 'Try the live version again'); };
  const begin = async () => { if (busy || api) return; busy = true; let late; try { const got = await Promise.race([Play[id].start(stage, ui), new Promise((_, no) => late = setTimeout(() => no(new Error('timed out')), 30000))]); clearTimeout(late); api = got; const cv = stage.querySelector('canvas'); nap = Rest(stage, cv); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (lost++ < 2) { clear(); ui.controls(''); ui.say('Getting the live version ready.'); setTimeout(begin, 900); } else rest(); }); api.run(on); requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.add('live'))); } catch (e) { clearTimeout(late); console.warn(id, e); rest(); } };
  if (frugal) offer('This is a picture of the example. Start the live version when you like.', 'Start the live version');
  else new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); begin(); } }, { rootMargin: '80% 0px' }).observe(stage);
  new IntersectionObserver(e => { on = e[e.length - 1].isIntersecting; api?.run(on); }, { rootMargin: '12% 0px' }).observe(stage);
}

/* the light changes colour with the section in view */
const TONES = [['#home', '#0f0518', '#0f0518'], ['#story', '#5c1a5c', '#2a1c6e'], ['#told', '#4a1a56', '#33206e'], ['#services', '#3a1f5e', '#201d5c'], ['#choose', '#3f1c5e', '#1f1c5e'], ...EXP.map(e => ['#' + e[0], e[3], e[4]]), ['#work', '#3a1f5e', '#201d5c'], ['#contact', '#5e1a5a', '#271d6c']].map(([s, a, b]) => [$(s), a, b]); let tone = null;
window.relight = () => tone?.[0].id === 'home' && hue(...Sky);
const look = () => { const m = innerHeight * .55, t = TONES.filter(x => x[0].getBoundingClientRect().top < m).pop() || TONES[0]; if (t !== tone) { tone = t; t[0].id === 'home' ? hue(...Sky) : hue(t[1], t[2]); } light(); }; addEventListener('scroll', look, { passive: true }); addEventListener('resize', look); look();

$('#fyear').textContent = new Date().getFullYear();
$('#snd').onclick = e => e.currentTarget.setAttribute('aria-pressed', Sound.toggle());
}
