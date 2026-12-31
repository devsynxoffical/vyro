// Booking window: a month, the free times of a day, a few details, then a ready message.
// Change your hours here. DAYS_OFF: 5 is Friday, 6 is Saturday. CLOSED: single dates such as '2027-03-20'.
{
const SLOTS = [[10, '10:00'], [12, '12:00'], [15, '3:00'], [17, '5:00']], DAYS_OFF = [5, 6], CLOSED = [], AHEAD = 60, NOTICE = 3; // days shown ahead, hours of notice
const TOPICS = [['education', 'Education'], ['heritage', 'Tourism & Heritage'], ['retail', 'Retail & E-commerce'], ['cinema', 'Interactive Customer Experiences'], ['web', 'Interactive Website Development'], ['other', 'Other / Custom Project']];
const $ = id => document.getElementById(id), box = $('meet'), HOUR = 36e5, DAY = 24 * HOUR;
let st = { step: 1, y: 0, m: 0, day: null, slot: null }, opener = null, stamp = '', sent = '';
// every date is a UTC midnight that stands for a day in Muscat, so a visitor's own time zone never shifts it
const muscat = () => new Date(Date.now() + 4 * HOUR), today = () => { const n = muscat(); return Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate()); };
const loc = () => 'en-GB', fmt = (d, o) => new Date(d).toLocaleDateString(loc(), { timeZone: 'UTC', ...o });
const free = d => { const t = today(), k = new Date(d); if (d < t || d > t + AHEAD * DAY || DAYS_OFF.includes(k.getUTCDay()) || CLOSED.includes(k.toISOString().slice(0, 10))) return []; return SLOTS.map((_, i) => i).filter(i => d + SLOTS[i][0] * HOUR >= muscat().getTime() + NOTICE * HOUR); };
const clock = i => SLOTS[i][1] + (SLOTS[i][0] < 12 ? ' am' : ' pm'), long = d => fmt(d, { weekday: 'long', day: 'numeric', month: 'long' }), when = () => `${long(st.day)}, ${clock(st.slot)}`;
const first = () => { for (let d = today(); ; d += DAY) if (free(d).length) return d; };
const BOOKABLE = SLOTS.length && DAYS_OFF.length < 7;

function month() {
  const a = Date.UTC(st.y, st.m, 1), n = new Date(Date.UTC(st.y, st.m + 1, 0)).getUTCDate(), lead = new Date(a).getUTCDay(), t = today(), now = new Date(t), end = new Date(t + AHEAD * DAY), focus = document.activeElement?.dataset?.d;
  $('mname').textContent = fmt(a, { month: 'long', year: 'numeric' }); $('mprev').disabled = st.y * 12 + st.m <= now.getUTCFullYear() * 12 + now.getUTCMonth(); $('mnext').disabled = st.y * 12 + st.m >= end.getUTCFullYear() * 12 + end.getUTCMonth();
  $('mgrid').innerHTML = Array.from({ length: 7 }, (_, i) => `<span aria-hidden="true">${fmt(Date.UTC(2023, 0, 1 + i), { weekday: 'short' })}</span>`).join('') + Array.from({ length: n }, (_, i) => { const d = a + i * DAY, ok = free(d).length; return `<button type="button" data-d="${d}" aria-label="${long(d)}" aria-pressed="${d === st.day}"${i ? '' : ` style="grid-column-start:${lead + 1}"`}${ok ? '' : ' disabled'}>${i + 1}</button>`; }).join('');
  if (focus) box.querySelector(`[data-d="${focus}"]`)?.focus();
}
function times() {
  $('mday').textContent = long(st.day); $('mslots').innerHTML = free(st.day).map(i => `<button type="button" data-s="${i}" aria-pressed="${i === st.slot}">${clock(i)}</button>`).join('');
  const ok = st.slot !== null; $('mgo').disabled = !ok; $('msum').textContent = $('msum2').textContent = ok ? when() : '';
}
function topics(v) { $('mtopic').innerHTML = TOPICS.map(([k, t]) => `<label><input type="radio" name="topic" id="t-${k}" value="${k}"${k === v ? ' checked' : ''}><span>${t}</span></label>`).join(''); }
const topic = () => box.querySelector('[name=topic]:checked')?.value || 'education';
const HINT = { 1: 'Suggest a day and a time. This is a request, and your meeting is set once VYRO confirms it.', 2: 'A few details, and your request is ready. We will confirm the time with you.' };
function step(n, focus = true) { st.step = n; for (const i of [1, 2, 3]) $('m' + i).hidden = i !== n; if (HINT[n]) $('mhint').textContent = HINT[n]; box.scrollTop = 0; if (focus) (n === 2 && matchMedia('(hover:hover)').matches ? $('mn') : $('mt')).focus({ preventScroll: true }); }
function draw() { if (st.day === null || !free(st.day).length) { st.day = first(); st.slot = null; const d = new Date(st.day); st.y = d.getUTCFullYear(); st.m = d.getUTCMonth(); } if (st.slot !== null && !free(st.day).includes(st.slot)) { st.slot = null; if (st.step === 2) step(1); } stamp = Math.floor(muscat().getTime() / 6e4); month(); times(); }
function open(about) { if (!BOOKABLE) return; draw(); topics(about || topic()); step(st.step === 2 ? 2 : 1, false); if (!box.open) { box.showModal ? box.showModal() : box.setAttribute('open', ''); document.documentElement.style.overflow = 'hidden'; } $('mt').focus({ preventScroll: true }); Sound.string(.6, .6); }
const close = () => { box.close ? box.close() : box.removeAttribute('open'); }, reset = () => { st = { ...st, step: 1, day: null, slot: null }; for (const i of ['mn', 'mc', 'md']) $(i).value = ''; $('mne').textContent = $('mce').textContent = ''; };
box.addEventListener('close', () => { document.documentElement.style.overflow = ''; if (st.step === 3) reset(); opener?.focus({ preventScroll: true }); });
box.addEventListener('pointerdown', e => { if (e.target !== box) return; const r = box.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close(); });
document.addEventListener('click', e => { const b = e.target.closest('[data-meet]'); if (b) { opener = b; open(b.dataset.meet); } });

$('mx').onclick = $('mdone').onclick = close; $('mprev').onclick = $('mnext').onclick = e => { const d = new Date(Date.UTC(st.y, st.m + (e.currentTarget.id === 'mnext' ? 1 : -1), 1)); st.y = d.getUTCFullYear(); st.m = d.getUTCMonth(); month(); };
$('mgrid').onclick = e => { const d = e.target.closest('[data-d]'); if (!d) return; st.day = +d.dataset.d; if (!free(st.day).includes(st.slot)) st.slot = null; month(); times(); Sound.string(.4, .5); };
$('mgrid').onkeydown = e => { const k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!k) return; e.preventDefault(); const all = [...$('mgrid').querySelectorAll('button')], s = Math.sign(k); let i = all.indexOf(document.activeElement) + k; while (all[i]?.disabled) i += s; all[i]?.focus(); };
$('mslots').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; st.slot = +b.dataset.s; times(); $('mslots').querySelector(`[data-s="${st.slot}"]`).focus(); Sound.string(.7, .6); };
$('mgo').onclick = () => { draw(); if (st.slot !== null) step(2); }; $('mback').onclick = () => { step(1); };

const text = () => { const l = ['Hi VYRO, I would like to request a meeting.', '', `${'Topic'}: ${TOPICS.find(t => t[0] === topic())[1]}`, `${'Suggested time'}: ${when()} (${'Muscat time'})`, `${'Name'}: ${$('mn').value.trim()}`, `${'Contact'}: ${$('mc').value.trim()}`], d = $('md').value.trim(); if (d) l.push(`${'Project'}: ${d}`); return l.join('\n'); };
const check = () => { const bad = [['mn', 'mne', v => v.length > 1, 'Please add your name.'], ['mc', 'mce', v => /\S+@\S+\.\S+/.test(v) || v.replace(/[^\d٠-٩]/g, '').length > 6, 'Add a phone number or an email so we can reply.']].filter(([i, e, ok, m]) => { const no = !ok($(i).value.trim()); $(i).setAttribute('aria-invalid', no); $(e).textContent = no ? m : ''; return no; }); if (bad[0]) $(bad[0][0]).focus(); return !bad[0]; };
// Every request is also emailed to VYRO by the site itself, so it arrives even if the visitor never presses send in WhatsApp or their mail app.
let mailed = '';
const mail = via => { if (sent === mailed) return; mailed = sent; try { fetch('/api/meeting', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: $('mn').value.trim(), contact: $('mc').value.trim(), goal: TOPICS.find(t => t[0] === topic())[1], when: when() + ' (Muscat time)', message: $('md').value.trim(), via, website: '' }) }).catch(() => {}); } catch { } window.vyroTrack?.('generate_lead', { method: via, topic: topic() }); };
const send = (e, link, href, note) => { draw(); if (st.step !== 2 || !check()) { e.preventDefault(); return; } sent = text(); mail(link.id === 'mwa' ? 'whatsapp' : 'email'); link.href = href(sent); $('ready').textContent = sent; $('mcopy').textContent = 'Copy the message'; Sound.chord(); setTimeout(() => { step(3); $('mhint').textContent = note; }, 60); };
$('mwa').onclick = e => send(e, $('mwa'), m => 'https://wa.me/96879677732?text=' + encodeURIComponent(m), 'One last step: press send in WhatsApp. Your meeting is set once we reply to confirm it.');
$('mem').onclick = e => send(e, $('mem'), m => `mailto:info@vyroes.tech?subject=${encodeURIComponent('Book a Meeting')}&body=${encodeURIComponent(m)}`, 'One last step: send this message to info@vyroes.tech. Your meeting is set once we reply to confirm it.');
$('m2').onsubmit = e => { e.preventDefault(); $('mwa').click(); }; for (const [i, e] of [['mn', 'mne'], ['mc', 'mce']]) $(i).oninput = () => { $(i).removeAttribute('aria-invalid'); $(e).textContent = ''; };
$('mcopy').onclick = async () => { try { await navigator.clipboard.writeText(sent); $('mcopy').textContent = 'Copied'; } catch { const r = document.createRange(); r.selectNodeContents($('ready')); getSelection().removeAllRanges(); getSelection().addRange(r); } };
setInterval(() => { if (box.open && st.step < 3 && Math.floor(muscat().getTime() / 6e4) !== stamp) draw(); }, 5000); // past times drop out while the window is open

// a new version of the site reloads open pages: put a half-written request back
const hot = window.claude?.hot, back = d => { if (!d?.open) return; for (const i of ['mn', 'mc', 'md']) $(i).value = d[i] || ''; st = { ...st, ...d.st }; open(d.about); };
hot?.snapshot?.(() => ({ open: box.open && st.step < 3, st, about: topic(), mn: $('mn').value, mc: $('mc').value, md: $('md').value })); if (hot?.ready) hot.ready(back); else back(hot?.data);
}
