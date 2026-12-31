// Commerce and retail: try a watch on a sculpted hand.
// three.js and the hand are fetched only when this experience opens.
window.Play = window.Play || {};
(() => {
const SET = [
  { n: 'Steel', metal: '#dfe3ee', dial: '#16255f', mark: '#ffffff', strap: '#5a3324', rough: .7 },
  { n: 'Gold', metal: '#e9b765', dial: '#fff7e6', mark: '#3b2412', strap: '#a8622d', rough: .75 },
  { n: 'Night', metal: '#2b2b36', dial: '#0d0d14', mark: '#7fe4ff', strap: '#15151c', rough: .45 },
  { n: 'Magenta', metal: '#f0b7a8', dial: '#c400d4', mark: '#ffffff', strap: '#2b1167', rough: .55 }];
const ASK = [['A gift for my father', 1, 'I would go with Gold. A cream dial with dark hands is the easiest of the four to read, and tan leather suits a white cuff.'],
  ['Something for every day', 0, 'Steel. The navy dial works with formal and casual clothes, and steel hides small scratches best.'],
  ['I want to be noticed', 3, 'Magenta, no question. The dial does the talking, so the violet strap stays quiet.'],
  ['Mostly evenings', 2, 'Night. Black on black, with bright markers you can still read in low light.']];
Play.retail = {
  title: 'Try on a watch',
  async start(stage, ui) { await Promise.all([LIB(THREE_URL), LIB('js/hand.js')]); return run(stage, ui); }
};
function run(stage, ui) {
  const T = THREE, bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
  const R = new T.WebGLRenderer({ antialias: true, alpha: true }); stage.append(R.domElement); const el = R.domElement; el.setAttribute('aria-label', 'A violet hand wearing a watch. Drag to turn it.'); el.tabIndex = 0;
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.08; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 1, 200);
  { // soft-box studio for reflections
    const s = new T.Scene(), box = (x, y, z, w, h, d, c, i) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); s.add(m); };
    s.background = new T.Color('#8f86c8'); box(0, 12, 0, 12, .1, 7, '#ffffff', 9); box(-12, 3, 5, .1, 9, 5, '#ffd9ff', 5); box(12, 3, -3, .1, 9, 8, '#a8ecff', 5); box(0, -9, 0, 30, .1, 30, '#3a1f8a', 1); box(3, 4, 13, 7, 5, .1, '#ffffff', 2.4);
    const p = new T.PMREMGenerator(R); scene.environment = p.fromScene(s, .03).texture; p.dispose(); }
  const sun = new T.DirectionalLight('#ffffff', 2.1); sun.position.set(-9, 22, 9); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 16, bottom: -16, far: 60 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; scene.add(sun);
  const std = (c, r, m = 0, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o }), body = new T.Group(), arm = new T.Group(), watch = new T.Group(), root = new T.Group(); root.add(body); body.add(arm, watch); scene.add(root);
  const add = (p, geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  { const q = new Int16Array(bytes(HAND.v)), v = new Float32Array(q.length); for (let i = 0; i < v.length; i++) v[i] = q[i] / 1000; const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(v, 3)); geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes(HAND.t)), 1)); geo.computeVertexNormals();
    add(arm, geo, new T.MeshPhysicalMaterial({ color: '#7a5cc8', roughness: .58, clearcoat: .22, clearcoatRoughness: .45, side: T.DoubleSide })); }
  { // white cuff
    const pts = [[4.7, -30], [4.6, -12], [4.45, -8.2], [4.4, -7.1], [4.3, -6.9], [4.15, -7], [4.1, -8], [4.1, -12]].map(p => new T.Vector2(...p)), geo = new T.LatheGeometry(pts, 64), a = geo.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), t = Math.atan2(z, x), f = 1 + .02 * Math.sin(t * 5 + y * .5) * Math.min(1, (-y - 6.9) / 4); a.setXYZ(i, y, x * f * .86, z * f); } geo.computeVertexNormals(); add(arm, geo, std('#ffffff', .95, 0, { side: T.DoubleSide })); }
  // the watch, face towards +y, strap round the x axis
  const metal = std('#fff', .2, 1), strap = std('#532', .7), dial = std('#124', .55, 0, { envMapIntensity: .4 }), mark = std('#fff', .3, .1), thin = std('#fff', .3, .1); watch.position.set(-3.7, 0, 0);
  { const f = new T.Group(); f.position.y = 2.3; watch.add(f);
    add(f, new T.LatheGeometry([[0, 0], [1.75, 0], [2.02, .14], [2.12, .42], [2.08, .62], [1.98, .74], [1.84, .82], [1.74, .8], [1.7, .68]].map(p => new T.Vector2(...p)), 96), metal);
    add(f, new T.CylinderGeometry(1.72, 1.72, .04, 72), dial, 0, .64);
    const crown = add(f, new T.CylinderGeometry(.24, .24, .4, 24), metal, 2.28, .4); crown.rotation.z = Math.PI / 2;
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, L = i % 3 ? .24 : .4, m = add(f, new T.BoxGeometry(i % 3 ? .07 : .12, .05, L), mark, Math.sin(a) * (1.56 - L / 2), .69, -Math.cos(a) * (1.56 - L / 2)); m.rotation.y = -a; }
    const hand = (w, l, y) => { const h = new T.Group(); h.position.y = y; add(h, new T.BoxGeometry(w, .04, l), mark, 0, 0, -l / 2 + .2); f.add(h); return h; }; watch.userData.hands = [hand(.14, 1.05, .74), hand(.1, 1.5, .79), hand(.035, 1.65, .83)]; add(f, new T.CylinderGeometry(.11, .11, .22, 20), mark, 0, .76);
    const gl = add(f, new T.CylinderGeometry(1.74, 1.74, .04, 64), new T.MeshPhysicalMaterial({ color: '#fff', transparent: true, opacity: .035, roughness: .03, clearcoat: 1 }), 0, .9); gl.castShadow = false;
    // 12 o'clock points away from the visitor's left, as on a real left wrist
    f.rotation.y = 0;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = add(f, new T.CapsuleGeometry(.2, .75, 6, 12), metal, sx * 1.12, .2, sz * 1.86); l.rotation.x = Math.PI / 2 + sz * .5; }
    const n = 80, v = [], ix = []; for (let i = 0; i <= n; i++) { const t = .62 + i / n * (6.2832 - 1.24), w = 1.0 - .16 * Math.sin((t - .62) / 5.04 * Math.PI), c = Math.cos(t), s = Math.sin(t); for (const [x, o] of [[-w, 0], [-w, .2], [-w * .86, .3], [w * .86, .3], [w, .2], [w, 0]]) v.push(x, c * (2.2 + o), s * (2.98 + o)); }
    for (let i = 0; i < n; i++) for (let k = 0; k < 6; k++) { const a = i * 6 + k, b = i * 6 + (k + 1) % 6; ix.push(a, b, a + 6, b, b + 6, a + 6); } const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(v, 3)); geo.setIndex(ix); geo.computeVertexNormals(); strap.side = T.DoubleSide; add(watch, geo, strap); }
  let pick = 0, swap = null, rx = 0, ry = 0, tx = 0, ty = 0, drag = null, tried = new Set([0]), moved = false;
  const wear = i => { const s = SET[i]; pick = i; metal.color.set(s.metal); strap.color.set(s.strap); strap.roughness = s.rough; dial.color.set(s.dial); mark.color.set(s.mark); mark.emissive.set(i === 2 ? '#3fb9e0' : '#000'); };
  wear(0);
  const choose = i => { ui.root.querySelectorAll('[data-w]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.w === i)); if (i !== pick) swap = { t: 0, i, done: false }; tried.add(i); Sound.string(.3 + i * .15, .6); };
  ui.controls(`<div class="sw" role="group" aria-label="Watches">${SET.map((s, i) => `<button data-w="${i}" aria-pressed="${!i}" style="--d:${s.dial};--m:${s.metal}"><i></i>${s.n}</button>`).join('')}</div>
    <div class="ask" role="group" aria-label="Ask the assistant">${ASK.map((a, i) => `<button class="line" data-a="${i}">${a[0]}</button>`).join('')}</div>`);
  const hello = 'Drag to turn the hand, pick a watch, or tell the assistant who it is for.'; ui.say(hello); ui.note('Sample watches and scripted replies. A real one runs on your catalogue and an AI model.');
  ui.root.onclick = e => { const w = e.target.closest('[data-w]'), a = e.target.closest('[data-a]'); if (w) choose(+w.dataset.w); if (a) { const r = ASK[a.dataset.a]; choose(r[1]); ui.say(r[2]); } };
  el.onpointerdown = e => { el.setPointerCapture(e.pointerId); drag = [e.clientX, e.clientY]; moved = true; }; el.onpointerup = el.onpointercancel = () => drag = null;
  el.onpointermove = e => { if (!drag) return; const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; drag = [e.clientX, e.clientY]; ty += dx * .009; tx = Math.max(-.75, Math.min(.6, tx + dy * .007)); };
  el.onkeydown = e => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!k) return; e.preventDefault(); ty += k[0] * .15; tx = Math.max(-.75, Math.min(.6, tx + k[1] * .1)); moved = true; };
  let W, H, dist;
  const size = () => { W = stage.clientWidth; H = stage.clientHeight; if (!W || !H) return; R.setSize(W, H); cam.aspect = W / H; dist = W / H > 1.25 ? 40 : Math.min(84, 60 / (W / H) ** .8); cam.updateProjectionMatrix(); };
  const pace = Pace(R, () => size()), loop = Loop((dt, t) => { pace(dt);
    if (!moved) { ty = Math.sin(t * .6) * .22; tx = Math.sin(t * .43) * .06; } const k = 1 - Math.exp(-dt * 9); rx += (tx - rx) * k; ry += (ty - ry) * k;
    cam.position.set(0, dist * .74, dist * .67); cam.lookAt(0, 0, 0); root.position.set(0, 0, 0); root.scale.setScalar(1); root.rotation.set(rx, ry, 0); body.position.set(W < H ? .5 : -1.5, .8, -.5); body.rotation.set(.12, .3, .1);
    if (swap) { swap.t += dt / .55; const p = Math.min(1, swap.t), s = Math.abs(Math.cos(p * Math.PI)); if (p >= .5 && !swap.done) { wear(swap.i); swap.done = true; } watch.scale.setScalar(.35 + .65 * s); watch.rotation.x = p * p * (3 - 2 * p) * 6.2832; if (p >= 1) { swap = null; watch.rotation.x = 0; watch.scale.setScalar(1); } }
    const d = new Date(), s = d.getSeconds() + d.getMilliseconds() / 1000, m = d.getMinutes() + s / 60, h = d.getHours() % 12 + m / 60, [a, b, c] = watch.userData.hands; a.rotation.y = -h / 12 * 6.2832; b.rotation.y = -m / 60 * 6.2832; c.rotation.y = -s / 60 * 6.2832;
    R.render(scene, cam);
  });
  new ResizeObserver(size).observe(stage); size(); return loop;
}
})();
