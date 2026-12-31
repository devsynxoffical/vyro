// Loader, a shared animation loop that rests off screen, and the live logo that travels with the story.
window.LIB = src => (LIB.m ||= {})[src] ||= (async () => { const all = LIB.alt[src] || [src]; for (const [i, u] of all.entries()) try { await new Promise((ok, no) => { const s = document.createElement('script'), t = setTimeout(no, 14000); s.src = u; s.onload = () => { clearTimeout(t); ok(); }; s.onerror = () => { clearTimeout(t); s.remove(); no(new Error('Could not load ' + u)); }; document.head.append(s); }); return; } catch (e) { if (i === all.length - 1) { delete LIB.m[src]; throw e; } } })();
// three.js is served from this site (faster, and nothing depends on an outside network); the CDN is only a fallback.
window.THREE_URL = 'js/vendor/three-0.160.0.min.js';
LIB.alt = { [THREE_URL]: [THREE_URL, 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js'] };
// Pace: if frames arrive slowly on this device, draw fewer pixels rather than fewer frames.
window.Pace = (R, redo, floor = .8) => { const c = R.domElement; let asleep = false; Pace.of.set(c, { sleep() { if (!asleep) { asleep = true; c.width = c.height = 1; } }, wake() { if (asleep) { asleep = false; redo(p); } } }); let p = R.getPixelRatio(), sum = 0, n = 0; return dt => { if (p <= floor) return; sum += dt; if (++n < 50) return; const ms = sum / n * 1000; sum = n = 0; if (ms > 25) { p = Math.max(floor, p * .78); R.setPixelRatio(p); redo(p); } }; };
// a scene far off screen gives back the memory of its picture, and gets it again just before it returns
Pace.of = new WeakMap();
window.Rest = (box, canvas) => { const s = Pace.of.get(canvas); if (!s || !window.IntersectionObserver) return { disconnect() {} }; const o = new IntersectionObserver(e => e[e.length - 1].isIntersecting ? s.wake() : s.sleep(), { rootMargin: '90% 0px' }); o.observe(box); return o; };
window.Loop = fn => { let raf = 0, on = false, last = 0; const f = n => { raf = 0; if (!on) return; const dt = Math.max(.001, Math.min(.04, (n - last) / 1000)); last = n; fn(dt, n / 1000); raf = requestAnimationFrame(f); }; return { run(v) { on = v; if (v && !raf) { last = performance.now(); raf = requestAnimationFrame(f); } } }; };
// where(): 0, 1, 2 for each chapter of the story
window.Hero = async (stage, where) => {
  await LIB(THREE_URL);
  // the mark is drawn at no less than 1.5 pixels per screen pixel, so its edges and highlights stay clean
  const clear = Math.min(2, Math.max(1.5, devicePixelRatio || 1));
  const T = THREE, still = matchMedia('(prefers-reduced-motion: reduce)'), R = new T.WebGLRenderer({ antialias: true, alpha: true }), el = R.domElement;
  R.setPixelRatio(clear); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; el.setAttribute('aria-hidden', 'true');
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .1, 100), mark = Gloss.mark(T), root = new T.Group(), pocket = mark.userData.front, front = document.createElement('canvas'), g = front.getContext('2d'), mid = document.createElement('div'), lama = Lama(mid, { manual: true, mood: 'peek' }); mid.className = 'inv'; front.className = 'frt'; for (const e of [front, mid]) e.setAttribute('aria-hidden', 'true'); root.add(mark); scene.add(root); scene.environment = Gloss.suite(R, T); cam.position.set(0, .2, 14.5); cam.lookAt(0, .2, 0);
  const sun = new T.DirectionalLight('#fff6ff', 2.1); sun.position.set(-3.4, 8, 8.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 24 }); sun.shadow.radius = 7; sun.shadow.bias = -.0004; sun.shadow.normalBias = .025; scene.add(sun, sun.target);
  scene.add(new T.HemisphereLight('#cfd8ff', '#ff3df0', .7)); const rim = new T.DirectionalLight('#7fdcff', 1.5); rim.position.set(7, 3, -4); scene.add(rim);
  // glass beads that drift around the mark
  const beads = Array.from({ length: 5 }, (_, i) => { const m = new T.Mesh(new T.SphereGeometry(.055 + (i * 37 % 10) / 110, 48, 36), new T.MeshPhysicalMaterial({ color: ['#e9c3ea', '#8f7be0', '#b9d4f7'][i % 3], metalness: .85, roughness: .16, clearcoat: 1 })); root.parent.add(m); return m; });
  // a piece can be left out of a pass and still cast its shadow
  const back = [...mark.children.filter(c => c !== pocket), ...beads], veil = (o, v) => (Array.isArray(o) ? o : [o]).forEach(r => r.traverse(m => { if (m.isMesh) m.material.colorWrite = m.material.depthWrite = v; }));
  // chapter: [x, y (fractions of the view), size, turns]
  const WIDE = [[-.25, 0, .6, 0], [.25, 0, .6, 1], [-.25, 0, .6, 2], [-.25, 0, .6, 2]], TALL = [[0, .21, .44, 0], [0, .21, .44, 1], [0, .21, .44, 2], [0, .21, .44, 2]];
  let W, H, px = 0, py = 0, rx = 0, ry = -.2, sp = 0, vs = 0, drag = null, w = 0, up = 0, uv = 0, side = 0, asked = false; const v3 = new T.Vector3(), at = (x, y, z) => { v3.set(x, y, z).applyMatrix4(mark.matrixWorld).project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; };
  const size = () => { W = stage.clientWidth; H = stage.clientHeight; R.setSize(W, H); cam.aspect = W / H; cam.updateProjectionMatrix(); };
  addEventListener('pointermove', e => { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; if (drag !== null) { vs = (e.clientX - drag) * .5; sp += (e.clientX - drag) * .011; drag = e.clientX; } }, { passive: true });
  el.onpointerdown = e => drag = e.clientX; addEventListener('pointerup', () => drag = null); addEventListener('pointercancel', () => drag = null); el.onclick = () => { if (Math.abs(vs) < .6) vs = 13; Sound.chord(); };
  const pace = Pace(R, () => size(), 1.5), loop = Loop((dt, t) => { pace(dt);
    const q = still.matches, k = q ? 1 : 1 - Math.exp(-dt * 5); w += (where() - w) * (q ? 1 : 1 - Math.exp(-dt * 7)); const tall = W < 820 && W < H * 1.2, P = tall ? TALL : WIDE, i = Math.min(2, Math.floor(w)), f = w - i, s = f * f * (3 - 2 * f), v = [0, 1, 2, 3].map(j => P[i][j] + (P[i + 1][j] - P[i][j]) * s);
    const vh = 2 * 14.5 * Math.tan(12 * Math.PI / 180), vw = vh * W / H, fit = Math.min(1, vw / (tall ? 3.6 : 11));
    if (drag === null) { sp += vs * dt; vs *= Math.exp(-dt * 1.9); if (Math.abs(vs) < 1.6) sp += (Math.round(sp / 6.2832) * 6.2832 - sp) * (1 - Math.exp(-dt * 3)); }
    ry += ((q ? -.2 : px * .5 - .1) - ry) * k; rx += ((q ? .05 : py * .28) - rx) * k; const arc = Math.sin(s * Math.PI);
    root.position.set(v[0] * vw, .2 + v[1] * vh + (q ? 0 : Math.sin(t * 1.1) * .08), -arc * 2.4); root.scale.setScalar(v[2] * fit); root.rotation.set(rx + arc * .25, ry + sp + v[3] * 6.2832, arc * .2);
    const d = mark.userData.dot; if (!q) d.position.set(1.74 + px * .14, 1.68 - py * .12, .32 + .05 * Math.sin(t * 2));
    beads.forEach((m, n) => { const a = n * 2.4 + (q ? 0 : t * (.12 + n % 3 * .05)) + v[3] * 2.2, r = (2.6 + n % 4 * .42) * v[2] * fit; m.position.set(root.position.x + Math.cos(a) * r * .98, root.position.y + Math.sin(a * 1.3 + n) * r * .72, Math.sin(a) * 1.8 - 1); });
    // Lam'a hides in the V: the arms are drawn behind her, the pocket in front. She ducks while the V turns.
    root.updateMatrixWorld(true); const a0 = root.rotation.y / 6.2832, flat = Math.abs(a0 - Math.round(a0)) < .11 && arc < .5, want = asked && flat ? 1 : 0, X = [0, -.78, .7][side % 3], Y = [-.3, -.2, -.14][side % 3]; if (q) up = want; else { uv += ((want - up) * 120 - uv * 13) * dt; up += uv * dt; }
    const a = at(X, Y - (1 - up) * 1.2, .15), b = at(X, Y + 1 - (1 - up) * 1.2, .15), u = Math.hypot(a[0] - b[0], a[1] - b[1]) * (tall ? .0052 : .0036), shown = up > .1 && flat; mid.style.transform = `translate(${a[0].toFixed(1)}px,${a[1].toFixed(1)}px) scale(${u.toFixed(4)})`; mid.style.visibility = shown ? '' : 'hidden'; if (shown ? front.width !== el.width || front.height !== el.height : front.width > 1) { front.width = shown ? el.width : 1; front.height = shown ? el.height : 1; } else if (shown) g.clearRect(0, 0, front.width, front.height);
    sun.target.position.copy(root.position); sun.position.set(root.position.x - 3.4, root.position.y + 8, 8.5); R.shadowMap.needsUpdate = true; // one shadow map serves both passes
    if (shown) { veil(back, false); R.render(scene, cam); g.drawImage(el, 0, 0); veil(back, true); veil(pocket, false); R.render(scene, cam); veil(pocket, true); } else R.render(scene, cam);
  });
  const s = Peek.add({ id: 'home', lama, box: () => { const u = mid.firstChild.getBoundingClientRect(); return { left: u.left, top: u.top, width: u.width, height: u.height * .6 }; }, where: () => { if (s.gone) return false; const r = stage.getBoundingClientRect(); return r.top < innerHeight * .4 && r.bottom > innerHeight * .6; }, show(v) { asked = v; if (v) side++; } });
  mid.addEventListener('click', e => { if (e.target.closest('.hit')) s.press(); });
  const watch = new ResizeObserver(() => stage.clientWidth && size()); watch.observe(stage); size(); stage.append(el, mid, front); stage.classList.add('live'); const nap = Rest(stage.parentNode, el);
  // phones sometimes take the graphics away from a page in the background: show the still logo, then build it again
  el.addEventListener('webglcontextlost', e => { e.preventDefault(); loop.run(false); lama.run(false); watch.disconnect(); nap.disconnect(); s.gone = true; stage.classList.remove('live'); [el, mid, front].forEach(n => n.remove()); stage.dispatchEvent(new Event('lost')); });
  return { run(v) { lama.run(v); loop.run(v); } };
};
