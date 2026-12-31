// The hero. The "o" in "more" is a small planet, and it belongs to the visitor: drag it and it spins,
// pass a hand over it and that part of the world lights up, press it and a wave runs all the way round.
// Scrolling flies into it and out to the rest of the page. The maps are in earth.js.
{
const $ = s => document.querySelector(s), home = $('#home'), pin = $('#home .page'), cv = $('#world'), slot = $('#home .o'), calm = matchMedia('(prefers-reduced-motion: reduce)'), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = v => v * v * (3 - 2 * v);
const UP = $('#home .l1'), M = $('#home .m'), AFTER = [$('#home .re'), $('#home .l3')], DOWN = [$('#home .low'), $('#home .cue')], HW = 256, HH = 128;
window.Sky = ['#7a2288', '#33309c']; // the light behind the page while the hero is in view (read by site.js)
const FRAG = `#version 300 es
precision highp float;
uniform vec2 c; uniform float r, t, alpha; uniform mat3 rot; uniform vec4 pulse[4]; uniform vec4 moon; uniform sampler2D heat, shore, relief, tone, lights; out vec4 color;
vec3 hx(float a, float b, float d){ return vec3(a, b, d) / 255.; }
float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float ns(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
const vec3 L = vec3(-.541, .512, .667); const float PI = 3.14159265;
float cloud(vec3 d){ vec3 k = d * vec3(2.3, 3.4, 2.3) + vec3(t * .010, 0., t * .006); float w = ns(k * 1.6 + 4.); k += (w - .5) * 1.5; float f = ns(k) * .50 + ns(k * 2.2) * .26 + ns(k * 4.6) * .15 + ns(k * 9.4) * .09; return smoothstep(.54, .80, f); }
vec4 planet(vec2 p, float px){
  float z = sqrt(max(0., 1. - dot(p, p))); vec3 n = vec3(p, z), d = rot * n, sun = rot * L; float lat = asin(clamp(d.y, -1., 1.)), lon = atan(d.x, d.z), cl = max(.06, cos(lat)); vec2 uv = vec2(lon / (2. * PI) + .5, .5 - lat / PI);
  float lod = max(0., log2(2048. * px / (2. * PI) / max(z, .22)) - .35), sd = textureLod(shore, uv, max(0., lod - 1.)).r - .5, aa = clamp(px * 4.5, .010, .2) / max(z, .3), land = smoothstep(-aa, aa, sd), hot = texture(heat, uv).r, ring = 0.;
  for (int i = 0; i < 4; i++) if (pulse[i].w > 0.) { float a = acos(clamp(dot(d, pulse[i].xyz), -1., 1.)), e = a - pulse[i].w * 1.0; ring += exp(-e * e * 60.) * exp(-pulse[i].w * .8); }
  hot = clamp(hot + ring * .7, 0., 1.1);
  // the ground really rises and falls: slopes from the height map tilt the surface towards or away from the light
  float s = max(1.6 / 2048., px / (2. * PI)); vec2 e = vec2(s, s * 2.); float hE = textureLod(relief, uv + vec2(e.x / cl, 0.), lod).r - textureLod(relief, uv - vec2(e.x / cl, 0.), lod).r, hN = textureLod(relief, uv - vec2(0., e.y), lod).r - textureLod(relief, uv + vec2(0., e.y), lod).r, hi = textureLod(relief, uv, lod).r;
  vec3 east = normalize(vec3(d.z, 0., -d.x) + vec3(1e-5, 0., 0.)), north = cross(d, east); float up = .010 / s * .55; vec3 b = normalize(d - (east * hE + north * hN) * up * land);
  float flatL = dot(d, sun), df = mix(flatL, dot(b, sun), .85), day = smoothstep(-.16, .42, flatL), key = max(0., df);
  // sea: night plum into deep violet blue, a little lighter over the shelf
  vec3 sea = mix(hx(27., 18., 92.), hx(42., 34., 150.), smoothstep(-.5, -.10, sd)); sea = mix(sea, hx(64., 88., 206.), smoothstep(-.09, .0, sd) * .5);
  // land: real surface tone, read through the brand colours from plum to magenta to blush
  float to = textureLod(tone, uv, lod).r; vec3 soil = mix(hx(74., 22., 128.), hx(168., 44., 190.), smoothstep(.08, .38, to)); soil = mix(soil, hx(226., 106., 218.), smoothstep(.34, .66, to)); soil = mix(soil, hx(250., 208., 238.), smoothstep(.66, .95, to)); soil = mix(soil, soil * 1.12 + .03, smoothstep(.2, .7, hi));
  vec3 col = mix(sea, soil, land); col = mix(col, col * 1.22 + hx(46., 18., 60.) * land, hot * .8);
  vec3 lit = col * (hx(255., 244., 250.) * key * 1.45 + hx(96., 84., 190.) * (.40 + .16 * n.y)); // warm key, cool fill
  vec3 hv = normalize(L + vec3(0., 0., 1.)); float gl = pow(max(0., dot(n, hv)), 90.) * .42 + pow(max(0., dot(n, hv)), 14.) * .13; lit += hx(214., 206., 255.) * gl * (1. - land);
  // thin cloud with its own shadow; it opens under the hand
  float open = 1. - min(1., hot * 1.25), cv = cloud(d) * open, sh = cloud(normalize(d + sun * .028)) * open; lit *= 1. - sh * .30 * day * (1. - cv); lit = mix(lit, hx(240., 230., 252.) * (.10 + 1.02 * max(0., flatL + .06)), cv * .62);
  // after dark the cities are on, and where a hand has passed they come on by day too
  float ci = textureLod(lights, uv, max(0., lod - .6)).r; lit += hx(255., 206., 226.) * ci * land * (1. - day) * 1.5 * (1. - cv * .7);
  float rows = 48., la = lat / PI * rows, ro = floor(la), cols = max(4., floor(cos((ro + .5) / rows * PI) * rows * 2.)); vec2 g = vec2(lon / (2. * PI) * cols, la), id = vec2(floor(g.x), ro), f = fract(g) - .5; f.x *= cl * rows * 2. / cols; float rnd = h3(vec3(id, 3.)), on = smoothstep(.14, .8, hot * (.6 + .75 * rnd)), rad = .07 + .16 * on, w = px * rows / PI * 1.1, pt = smoothstep(rad + w, rad - w * .6, length(f)) * land * smoothstep(.12, .5, z);
  lit = mix(lit, mix(hx(255., 226., 246.), hx(190., 226., 255.), rnd), pt * on * (.74 + .16 * sin(t * 3.2 + rnd * 40.))); lit += (hx(120., 110., 255.) * (1. - land) * .16 + hx(255., 190., 240.) * land * .16) * ring;
  // Muscat, marked with the dot from the logo
  float me = acos(clamp(dot(d, vec3(.7806, .4003, .4802)), -1., 1.)), beat = fract(t * .32); lit = mix(lit, hx(141., 226., 250.), smoothstep(.022 + px, .022 - px, me)); lit += hx(141., 226., 250.) * smoothstep(.007 + px, 0., abs(me - .022 - beat * .10)) * (1. - beat) * .55;
  // the air: a thin veil that thickens towards the edge, on the lit side only
  float fr = pow(1. - z, 3.2); lit = mix(lit, mix(hx(214., 122., 236.), hx(120., 150., 255.), smoothstep(-.6, .8, p.x - p.y * .2)), fr * (.30 + .45 * smoothstep(-.35, .8, flatL)));
  lit = lit / (1. + max(vec3(0.), lit - .82) * .9); return vec4(lit, 1.);
}
vec4 ball(vec2 p, float px){ vec2 q = (p - moon.xy) / moon.w; float s = dot(q, q); if (s > 1.4) return vec4(0.); vec3 n = vec3(q, sqrt(max(0., 1. - s))); float l = max(0., dot(n, L)), k = ns(n * 3.1 + 7.) * .6 + ns(n * 7.3) * .4; vec3 col = mix(hx(78., 96., 178.), hx(168., 214., 246.), k) * (l * 1.15 + .13) + pow(max(0., dot(n, normalize(L + vec3(0., 0., 1.)))), 40.) * .22; return vec4(col, 1.) * smoothstep(1. + px / moon.w, 1. - px / moon.w, sqrt(s)); }
void main(){
  vec2 p = (gl_FragCoord.xy - c) / r; float px = 1. / r, d = length(p); vec4 o = vec4(0.);
  float face = smoothstep(-.9, .9, dot(p / max(d, .001), normalize(L.xy))), air = exp(-max(0., d - 1.) * 21.) * (.08 + .34 * face) * smoothstep(1.5, 1.1, d); o = vec4(mix(hx(120., 130., 255.), hx(214., 130., 240.), face) * air, air * .6);
  vec4 mo = ball(p, px); if (moon.z < 0.) o = mo + o * (1. - mo.a);
  float body = smoothstep(1. + px, 1. - px, d); if (body > 0.) { vec4 s = planet(p / max(1., d + .0001), px); if (moon.z >= 0.) { vec2 sp = p - moon.xy - vec2(.05, -.05); s.rgb *= 1. - .35 * smoothstep(moon.w * 1.5, moon.w * .5, length(sp)); } o = mix(o, s, body); }
  if (moon.z >= 0.) o = mo + o * (1. - mo.a);
  color = o * alpha;
}`;

let gl = null, U = {}, scale = 1, ready = false; const heat = new Float32Array(HW * HH), bytes = new Uint8Array(HW * HH);
const boot = () => { gl = cv.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) return false;
  const pr = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, '#version 300 es\nin vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }'], [gl.FRAGMENT_SHADER, FRAG]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) { console.warn(gl.getShaderInfoLog(o)); gl = null; return false; } gl.attachShader(pr, o); }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { gl = null; return false; } gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0); gl.clearColor(0, 0, 0, 0);
  for (const n of ['c', 'r', 't', 'alpha', 'rot', 'pulse', 'moon']) U[n] = gl.getUniformLocation(pr, n); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const NAMES = ['heat', 'shore', 'relief', 'tone', 'lights'], fine = gl.getExtension('EXT_texture_filter_anisotropic'); NAMES.forEach((n, u) => { gl.uniform1i(gl.getUniformLocation(pr, n), u); gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, u ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (u && fine) gl.texParameterf(gl.TEXTURE_2D, fine.TEXTURE_MAX_ANISOTROPY_EXT, 8); });
  gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, HW, HH, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, bytes);
  Promise.all(NAMES.slice(1).map((n, u) => { const im = new Image(); im.src = EARTH[n]; return im.decode().then(() => { if (!gl) return; gl.activeTexture(gl.TEXTURE1 + u); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); }); })).then(() => { if (gl) { ready = true; pin.classList.remove('still'); pin.classList.add('live'); } }, () => pin.classList.add('still')); return true; };

// layout: where the planet rests, and how far everything moves as we fly in
let VW = 0, VH = 0, P0 = null, cur = null;
const measure = () => { VW = pin.clientWidth; VH = pin.clientHeight; const p = pin.getBoundingClientRect(); slot.style.transform = ''; let x = slot.offsetWidth / 2, y = slot.offsetHeight / 2; for (let e = slot; e && e !== pin; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } P0 = { x, y, r: slot.offsetWidth / 2 }; if (gl) { const d = Math.min(devicePixelRatio || 1, 2) * scale; cv.width = Math.round(VW * d); cv.height = Math.round(VH * d); } };
const progress = () => { const s = -home.getBoundingClientRect().top / VH; return [ease(clamp(s / .72, 0, 1)), ease(clamp((s - .42) / .36, 0, 1))]; };

let yaw = 1.42, pitch = .34, vy = 0, vp = 0, lx = 0, ly = 0, gx = 0, gy = 0, drag = null, last = -9, now = 0, born = 0, pi = 0, over = false; const pulses = new Float32Array(16), rot = new Float32Array(9);
const turn = () => { const a = Math.cos(yaw + lx), b = Math.sin(yaw + lx), c = Math.cos(pitch + ly), d = Math.sin(pitch + ly); rot.set([a, 0, -b, -b * d, c, -a * d, b * c, d, a * c]); };
const point = (x, y) => { const s = x * x + y * y; if (s > 1) return null; const z = Math.sqrt(1 - s); return [rot[0] * x + rot[3] * y + rot[6] * z, rot[1] * x + rot[4] * y + rot[7] * z, rot[2] * x + rot[5] * y + rot[8] * z]; };
const warm = (d, size, k) => { const lat = Math.asin(clamp(d[1], -1, 1)), j0 = Math.max(0, Math.floor((.5 - (lat + size) / Math.PI) * HH)), j1 = Math.min(HH - 1, Math.ceil((.5 - (lat - size) / Math.PI) * HH)), cut = Math.cos(size); for (let j = j0; j <= j1; j++) { const la = (.5 - (j + .5) / HH) * Math.PI, y = Math.sin(la), q = Math.cos(la); for (let i = 0; i < HW; i++) { const lo = ((i + .5) / HW - .5) * 6.28318, m = d[0] * q * Math.sin(lo) + d[1] * y + d[2] * q * Math.cos(lo); if (m > cut) { const v = (m - cut) / (1 - cut), o = j * HW + i; heat[o] = Math.min(1, heat[o] + v * k); } } } };
const wave = d => { pulses.set([d[0], d[1], d[2], .001], pi++ % 4 * 4); };
const local = e => { const b = pin.getBoundingClientRect(); return [(e.clientX - b.left - cur.x) / cur.r, -(e.clientY - b.top - cur.y) / cur.r]; };

const paint = (dt, t) => {
  now = t; born ||= t; const [open, out] = progress(), full = Math.hypot(VW, VH) * .6, grow = 1 - Math.pow(1 - clamp((t - born) / 1.1, 0, 1), 3), r = P0.r * Math.pow(full / P0.r, open), x = P0.x + (VW / 2 - P0.x) * open, y = P0.y + (VH / 2 - P0.y) * open; cur = { x, y, r };
  const go = (e, a, b) => { const l = Array.isArray(e) ? e : [e]; for (const q of l) q.style.transform = open ? `translate(${a.toFixed(1)}px,${b.toFixed(1)}px)` : ''; }; go(UP, 0, (y - r) - (P0.y - P0.r)); go(M, (x - r) - (P0.x - P0.r), 0); go(AFTER, (x + r) - (P0.x + P0.r), 0); go(DOWN, 0, (y + r) - (P0.y + P0.r)); for (const e of DOWN) e.style.visibility = open > .7 ? 'hidden' : '';
  if (!gl) { slot.style.transform = open ? `translate(${x - P0.x}px,${y - P0.y}px) scale(${r / P0.r})` : ''; slot.style.opacity = 1 - out; return; } if (!ready) return;
  if (!drag) { const idle = calm.matches ? 0 : -.10; vy += (idle - vy) * (1 - Math.exp(-dt * 1.1)); vp += ((.34 - pitch) * .5 - vp) * (1 - Math.exp(-dt * 1.4)); yaw += vy * dt; pitch += vp * dt; }
  { const k = 1 - Math.exp(-dt * 4); lx += (gx - lx) * k; ly += (gy - ly) * k; } turn(); const cool = Math.exp(-dt * .42);
  if (!calm.matches && !drag && t - last > 2.2) { const p = point(.62 * Math.sin(t * .83), .5 * Math.sin(t * 1.27 + 1)); warm(p, .30, dt * 3.2); } // while nobody touches it, it shows what it can do
  let any = 0; for (let i = 0; i < heat.length; i++) { const h = heat[i]; if (h > .003) { heat[i] = h * cool; bytes[i] = heat[i] * 255; any = 1; } else if (bytes[i]) { heat[i] = bytes[i] = 0; any = 1; } } if (any) { gl.activeTexture(gl.TEXTURE0); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, HW, HH, gl.LUMINANCE, gl.UNSIGNED_BYTE, bytes); }
  for (let i = 0; i < 4; i++) if (pulses[i * 4 + 3]) { pulses[i * 4 + 3] += dt; if (pulses[i * 4 + 3] > 4.5) pulses[i * 4 + 3] = 0; }
  const d = cv.width / VW, R = r * d * (.55 + .45 * grow), cx = x * d, cy = (VH - y) * d, e = R * 1.95, a = t * .42, mo = [1.2 * Math.cos(a), .44 * Math.cos(a) + .26 * Math.sin(a), 1.3 * Math.sin(a)];
  gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.SCISSOR_TEST); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.max(0, Math.floor(cx - e)), Math.max(0, Math.floor(cy - e)), Math.ceil(e * 2), Math.ceil(e * 2));
  gl.uniform2f(U.c, cx, cy); gl.uniform1f(U.r, R); gl.uniform1f(U.t, t % 1000); gl.uniform1f(U.alpha, (1 - out) * grow); gl.uniformMatrix3fv(U.rot, false, rot); gl.uniform4fv(U.pulse, pulses); gl.uniform4f(U.moon, mo[0], mo[1], mo[2], .09 * (1 + mo[2] * .12)); gl.drawArrays(gl.TRIANGLES, 0, 3);
};
let slow = 0, n = 0;
const loop = Loop((dt, t) => { if (!VH) return; if (gl && ready && scale > .5) { slow += dt; if (++n === 45) { if (slow / n > .026) { scale *= .8; measure(); } slow = n = 0; } } paint(dt, t); });

pin.addEventListener('pointermove', e => { if (!cur || !gl) return; const p = local(e);
  if (drag) { const dx = (e.clientX - drag[0]) / cur.r, dy = (e.clientY - drag[1]) / cur.r, h = Math.max(.008, (e.timeStamp - drag[2]) / 1000); yaw -= dx; pitch = clamp(pitch + dy, -1.1, 1.1); vy = clamp(-dx / h, -9, 9); vp = clamp(dy / h, -4, 4); drag = [e.clientX, e.clientY, e.timeStamp]; }
  if (e.pointerType === 'mouse' && !drag) { gx = clamp(p[0], -4, 4) * .05; gy = clamp(p[1], -4, 4) * .05; }
  turn(); const s = p[0] * p[0] + p[1] * p[1]; if (s < 1.25) { const f = s > .96 ? Math.sqrt(.96 / s) : 1, d = point(p[0] * f, p[1] * f); warm(d, .34, .30); last = now; Sound.string(.3 + p[1] * .3, .5); if (!over) { over = true; wave(d); } } else over = false; }, { passive: true });
slot.addEventListener('pointerdown', e => { if (!cur || !gl) return; drag = [e.clientX, e.clientY, e.timeStamp]; vy = vp = 0; slot.setPointerCapture(e.pointerId); slot.style.cursor = 'grabbing'; const p = local(e), s = Math.hypot(...p), f = s > .97 ? .97 / s : 1, d = point(p[0] * f, p[1] * f); warm(d, .5, .9); wave(d); last = now; Sound.string(.8, .8); });
for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) slot.addEventListener(k, () => { drag = null; slot.style.cursor = ''; });
new ResizeObserver(measure).observe(pin); document.fonts?.ready.then(measure); document.fonts?.addEventListener?.('loadingdone', measure);
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; ready = false; pin.classList.remove('live'); pin.classList.add('still'); });
cv.addEventListener('webglcontextrestored', () => { slot.style.transform = slot.style.opacity = ''; if (boot()) measure(); });
if (!boot()) pin.classList.add('still'); measure(); new IntersectionObserver(e => { const v = e[e.length - 1].isIntersecting; if (v && cv.width < 2) measure(); loop.run(v); if (!v && gl) cv.width = cv.height = 1; }, { rootMargin: '5% 0px' }).observe(home); // out of sight, it holds no memory
}
