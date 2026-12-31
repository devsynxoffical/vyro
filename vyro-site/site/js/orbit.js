// Education: throw a moon across a sheet of space that the planet bends.
// Real gravity on a plane, drawn in 3D, so a wrong throw teaches as much as a right one.
window.Play = window.Play || {};
Play.education = {
  title: 'Throw a moon into orbit',
  async start(stage, ui) {
    await LIB(THREE_URL);
    const T = THREE, TAU = Math.PI * 2, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, R = new T.WebGLRenderer({ antialias: true, alpha: true }), cv = R.domElement; stage.append(cv); cv.setAttribute('aria-label', 'A planet bending a grid of space. Press, drag and let go to throw a moon.');
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.15;
    const sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 100), env = Gloss.studio(R, T), RP = 1, GM = 4 * Math.PI ** 2 * 2.6 ** 3 / 25, FAR = 9.5; sc.environment = env;
    const sun = new T.DirectionalLight('#fff', 2.4); sun.position.set(-6, 9, 6); sc.add(sun); const pk = new T.PointLight('#ff3df0', 40, 30); pk.position.set(-6, 1, 4); sc.add(pk);
    const gloss = (c, e = 0) => new T.MeshPhysicalMaterial({ color: c, roughness: .5, clearcoat: .4, clearcoatRoughness: .3, emissive: c, emissiveIntensity: e });
    // planet
    const tex = Gloss.world(T); const planet = new T.Mesh(new T.SphereGeometry(RP, 80, 56), new T.MeshPhysicalMaterial({ map: tex, emissiveMap: tex, emissive: '#fff', emissiveIntensity: .12, roughness: .6, clearcoat: .25, clearcoatRoughness: .5 })); planet.rotation.z = -.3; sc.add(planet);
    // the bent sheet
    let heavy = 1, mass = 1; const dip = r => -mass * 1.75 / (r + .35), RINGS = 17, SEG = 96, SP = 36, pos = [], col = [], rad = [], push = (r, a) => { pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); rad.push(r); const f = Math.max(0, 1 - r / FAR) ** 1.1, k = Math.min(1, r / 5); col.push((.95 - k * .6) * f, (.22 + k * .3) * f, (1 - k * .05) * f); };
    const rr = i => .75 + (i / RINGS) ** 1.35 * (FAR - .75); for (let i = 0; i <= RINGS; i++) for (let j = 0; j < SEG; j++) { push(rr(i), j / SEG * TAU); push(rr(i), (j + 1) / SEG * TAU); } for (let j = 0; j < SP; j++) for (let i = 0; i < 40; i++) { const f = n => .75 + (n / 40) ** 1.35 * (FAR - .75); push(f(i), j / SP * TAU); push(f(i + 1), j / SP * TAU); }
    const sheet = new T.BufferGeometry(); sheet.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); sheet.setAttribute('color', new T.Float32BufferAttribute(col, 3)); sc.add(new T.LineSegments(sheet, new T.LineBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })));
    const bend = () => { const p = sheet.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, dip(rad[i])); p.needsUpdate = true; planet.position.y = dip(.9) + .55; planet.scale.setScalar(.86 + .14 * mass); }; bend();
    // stars
    { const p = []; for (let i = 0; i < 260; i++) p.push((i * 733 % 997 / 997 - .5) * 44, (i * 389 % 991 / 991 - .62) * 26, -8 - i * 71 % 14); const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(p, 3)); sc.add(new T.Points(b, new T.PointsMaterial({ color: '#d9c6ff', size: .06, transparent: true, opacity: .75 }))); }
    const TONE = ['#e6a6dc', '#9fcdf2', '#a893ea', '#efe9f7', '#d9b3c6'], NT = 260, ball = new T.SphereGeometry(1, 40, 28), Y = (x, z) => dip(Math.hypot(x, z)) + .2; let moons = [], fx = [], thrown = 0, aim = null, touched = false, firstWin = false;
    const pull = (m, dt) => { const d2 = m.x * m.x + m.z * m.z, d = Math.sqrt(d2), a = -GM * mass / (d2 * d); m.vx += m.x * a * dt; m.vz += m.z * a * dt; m.x += m.vx * dt; m.z += m.vz * dt; return d; };
    function launch(x, z, vx, vz) {
      if (moons.length > 5) drop(moons[0]); const color = TONE[thrown % 5], size = .17 + thrown % 3 * .05, mesh = new T.Mesh(ball, gloss(color, .25)); mesh.scale.setScalar(size); sc.add(mesh);
      const b = new T.BufferGeometry(), ix = []; b.setAttribute('position', new T.BufferAttribute(new Float32Array(NT * 6), 3)); b.setAttribute('color', new T.BufferAttribute(new Float32Array(NT * 6), 3)); for (let i = 0; i < NT - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } b.setIndex(ix);
      const tail = new T.Mesh(b, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false })); tail.frustumCulled = false; sc.add(tail);
      moons.push({ x, z, vx, vz, mesh, tail, size, c: new T.Color(color), path: [], turn: 0, a: Math.atan2(z, x), ok: false }); thrown++; touched = true;
    }
    const drop = m => { sc.remove(m.mesh, m.tail); m.tail.geometry.dispose(); moons.splice(moons.indexOf(m), 1); };
    const pulse = (x, z, color, to) => { const m = new T.Mesh(new T.RingGeometry(.93, 1, 72).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color, transparent: true, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false })); m.position.set(x, x || z ? Y(x, z) + .1 : -.7, z); sc.add(m); fx.push({ m, t: 0, to }); };
    const count = () => moons.filter(m => m.ok).length;
    // aiming
    const dots = new T.InstancedMesh(ball, new T.MeshBasicMaterial({ color: '#8ff0ff', toneMapped: false }), 34); dots.count = 0; dots.frustumCulled = false; sc.add(dots); const ghost = new T.Mesh(ball, gloss('#ffffff', .4)); ghost.scale.setScalar(.2); ghost.visible = false; sc.add(ghost);
    const ray = new T.Raycaster(), flat = new T.Plane(new T.Vector3(0, 1, 0), .35), hit = new T.Vector3(), at = e => { const r = cv.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); return ray.ray.intersectPlane(flat, hit) ? [hit.x, hit.z] : null; };
    const vel = () => [(aim.b[0] - aim.a[0]) * 1.6, (aim.b[1] - aim.a[1]) * 1.6];
    cv.onpointerdown = e => { const p = at(e); if (!p) return; cv.setPointerCapture(e.pointerId); const d = Math.hypot(...p), k = d < 1.7 ? 1.7 / (d || 1) : d > 7 ? 7 / d : 1; aim = { a: d < .01 ? [0, 1.7] : [p[0] * k, p[1] * k], b: p }; aim.b = [...aim.a]; aim.o = [aim.a[0] - p[0], aim.a[1] - p[1]]; touched = true; };
    cv.onpointermove = e => { if (!aim) return; const p = at(e); if (p) aim.b = [p[0] + aim.o[0], p[1] + aim.o[1]]; };
    cv.onpointerup = () => { if (!aim) return; const v = vel(); if (Math.hypot(...v) > .5) { launch(...aim.a, ...v); Sound.string(.4, .6); } else ui.say('Press, drag, then let go. The longer the drag, the faster the throw.'); aim = null; }; cv.onpointercancel = () => aim = null;
    const auto = () => { const k = thrown, a = -2.2 + k * 1.45, r = 2.3 + k % 4 * .55, v = Math.sqrt(GM * mass / r) * (1 + k % 3 * .06) * (k % 4 === 3 ? -1 : 1); launch(Math.cos(a) * r, Math.sin(a) * r, -Math.sin(a) * v, Math.cos(a) * v); };
    ui.controls('<label class="range">Gravity <input type="range" id="grav" min="40" max="220" value="100"></label><button class="btn" id="auto">Throw one for me</button>'); ui.$('#grav').oninput = e => heavy = e.target.value / 100; ui.$('#auto').onclick = auto; ui.say('Press anywhere on the grid, drag sideways, and let go.');
    let W, H; const size = () => { W = stage.clientWidth; H = stage.clientHeight; R.setSize(W, H); cam.aspect = W / H; const k = Math.max(1, 1.5 / cam.aspect) ** .85; cam.position.set(0, 7.6 * k, 12.4 * k); cam.lookAt(0, -.55, 0); cam.updateProjectionMatrix(); }; new ResizeObserver(size).observe(stage); size();
    const M4 = new T.Matrix4(); let demo = 1.2;
    const pace = Pace(R, size); return Loop((dt, t) => { pace(dt);
      if (Math.abs(heavy - mass) > .002) { mass += (heavy - mass) * (1 - Math.exp(-dt * 6)); bend(); } if (!calm) planet.rotation.y = t * .25;
      if (!touched && !calm) { demo -= dt; if (demo < 0) { auto(); touched = true; } }
      for (const m of [...moons]) {
        let d; for (let k = 0; k < 6; k++) { d = pull(m, dt / 6); if (d < RP * .95) break; }
        const a = Math.atan2(m.z, m.x); let da = a - m.a; if (da > Math.PI) da -= TAU; if (da < -Math.PI) da += TAU; m.turn += da; m.a = a; const y = Y(m.x, m.z); m.mesh.position.set(m.x, y, m.z);
        const L = Math.hypot(m.vx, m.vz) || 1; m.path.push([m.x, y, m.z, -m.vz / L, m.vx / L]); if (m.path.length > NT) m.path.shift();
        const p = m.tail.geometry.attributes.position, q = m.tail.geometry.attributes.color, n = m.path.length; for (let i = 0; i < NT; i++) { const s = m.path[Math.min(i, n - 1)], f = i < n ? i / n : 1, w = m.size * .5 * f; p.setXYZ(i * 2, s[0] + s[3] * w, s[1], s[2] + s[4] * w); p.setXYZ(i * 2 + 1, s[0] - s[3] * w, s[1], s[2] - s[4] * w); const b = f * f * .9; q.setXYZ(i * 2, m.c.r * b, m.c.g * b, m.c.b * b); q.setXYZ(i * 2 + 1, m.c.r * b, m.c.g * b, m.c.b * b); } p.needsUpdate = q.needsUpdate = true;
        if (d < RP * .95) { drop(m); pulse(m.x, m.z, '#ff5fe6', 1.6); Sound.low(); ui.say('It fell in. Throw a little harder, and sideways.'); }
        else if (d > FAR + 2) { drop(m); ui.say('Too fast, so it left for good. Ease off a little.'); }
        else if (!m.ok && Math.abs(m.turn) > TAU) { m.ok = true; pulse(0, 0, '#5fe0ff', 7); Sound.chord(); const n = count(); ui.say(n > 1 ? 'Moons in orbit: {n}. Move the gravity slider and watch every path answer.' : 'That is an orbit: always falling, always missing. Now throw your own, or change the gravity.', { n }); }
      }
      fx = fx.filter(f => { f.t += dt; const k = f.t / 1.1; f.m.scale.setScalar(.3 + f.to * k); f.m.material.opacity = Math.max(0, 1 - k); if (k > 1) sc.remove(f.m); return k <= 1; });
      ghost.visible = !!aim; dots.count = 0; if (aim) { const v = vel(), s = { x: aim.a[0], z: aim.a[1], vx: v[0], vz: v[1] }; ghost.position.set(s.x, Y(s.x, s.z), s.z); let n = 0; for (let i = 0; i < 170; i++) { if (pull(s, 1 / 60) < RP) break; if (i % 5 === 4 && n < 34) { const z = .075 * (1 - n / 40); M4.makeScale(z, z, z); M4.setPosition(s.x, Y(s.x, s.z), s.z); dots.setMatrixAt(n++, M4); } } dots.count = n; dots.instanceMatrix.needsUpdate = true; }
      R.render(sc, cam);
    });
  }
};
