// Quiet plucked notes, off until the visitor asks for them.
window.Sound = (() => {
  let ac, out, on = false, lastT = 0; const scale = [0, 2, 4, 7, 9];
  const note = (f, v, len = 1.6) => { if (!on) return; const t = ac.currentTime, a = ac.createGain(); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v * .16, t + .006); a.gain.exponentialRampToValueAtTime(.0001, t + len); a.connect(out);
    [[1, 'triangle', 1], [2.005, 'sine', .4]].forEach(([m, type, l]) => { const o = ac.createOscillator(), q = ac.createGain(); o.type = type; o.frequency.value = f * m; q.gain.value = l; o.connect(q).connect(a); o.start(t); o.stop(t + len); }); };
  return {
    toggle() { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (!out) { out = ac.createDynamicsCompressor(); out.connect(ac.destination); } ac.resume(); on = !on; if (on) note(330, .6); return on; },
    string(t, v) { if (!on || performance.now() - lastT < 45) return; lastT = performance.now(); const k = Math.round(t * 17); note(147 * 2 ** ((Math.floor(k / 5) * 12 + scale[k % 5]) / 12), v); },
    chord() { [0, 4, 7, 12].forEach((s, i) => setTimeout(() => note(294 * 2 ** (s / 12), .7, 2.4), i * 90)); }, low() { note(82, 1, .7); } };
})();
