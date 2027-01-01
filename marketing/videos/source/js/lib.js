// Shared helpers. Everything is a pure function of t.
const Q = new URLSearchParams(location.search);
export const V = Q.get('ar') === '9x16', W = V ? 1080 : 1920, H = V ? 1920 : 1080, FPS = 30;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
export const prog = (t, a, b) => (b <= a ? +(t >= b) : clamp((t - a) / (b - a)));
export const o3 = x => 1 - (1 - x) ** 3, io = x => (x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
export const back = x => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
export const q = (r, s) => r.querySelector(s), qa = (r, s) => [...r.querySelectorAll(s)];
/** fade + rise at time a; optional exit at b */
export const rise = (el, t, a, { dy = 36, d = .5, out = Infinity } = {}) => { const k = o3(prog(t, a, a + d)), x = prog(t, out, out + .2);
  el.style.opacity = k * (1 - x); el.style.transform = `translateY(${(1 - k) * dy}px)`; };
export const pop = (el, t, a, out = Infinity) => { const k = prog(t, a, a + .35); el.style.opacity = clamp(k * 3) * (1 - prog(t, out, out + .15)); el.style.transform = `scale(${lerp(.7, 1, back(k))})`; };
export const typed = (s, t, a, cps = 45) => s.slice(0, Math.max(0, Math.floor((t - a) * cps)));
export const LOGO = (s, c = '#285b55', m = '#fcfcfd') => `<svg viewBox="92 92 840 840" width="${s}" height="${s}" style="display:block"><path fill="${c}" d="M120 190 Q120 106 204 106 H820 Q904 106 904 190 V694 Q904 778 820 778 H428 L232 918 V778 H204 Q120 778 120 694 Z"/><path fill="${m}" d="M274 610 H358 V403.4 L482.3 527.7 A42 42 0 0 0 541.7 527.7 L666 403.4 V610 H750 V302 A42 42 0 0 0 678.3 272.3 L512 438.6 L345.7 272.3 A42 42 0 0 0 274 302 Z"/></svg>`;
export const CURSOR = `<div class="cursor"><svg viewBox="0 0 24 24" width="44" height="44"><path d="M4 2l15 11.5-6.8.9L16 21.8l-3 1.4-3.7-7.5L4.4 20z" fill="#1c1630" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg></div><div class="rip"></div>`;
/** keys: [arrive time, x, y]; a move takes up to .6 s and ends at its time */
export function cursor(root, t, keys, clicks = [], from = -1, to = 1e9) {
  const c = q(root, '.cursor'), r = q(root, '.rip'); let x = keys[0][1], y = keys[0][2];
  for (let i = 1; i < keys.length; i++) { const k = io(prog(t, Math.max(keys[i][0] - .6, keys[i - 1][0]), keys[i][0])); x = lerp(x, keys[i][1], k); y = lerp(y, keys[i][2], k); }
  const cl = clicks.filter(a => a <= t).pop(), p = cl === undefined ? 1 : prog(t, cl, cl + .45), s = 1 - .18 * (cl === undefined ? 0 : 1 - prog(t, cl, cl + .2));
  const op = prog(t, from, from + .2) * (1 - prog(t, to, to + .2));
  c.style.opacity = op; c.style.transform = `translate(${x - 7}px,${y - 4}px) scale(${s})`;
  const R = 12 + 46 * o3(p); r.style.cssText = `left:${x - R}px;top:${y - R}px;width:${2 * R}px;height:${2 * R}px;opacity:${p < 1 ? (1 - p) * op : 0}`;
}
/** app window with a camera: views [time, cx, cy, zoom] in 1200x800 app pixels */
export const winHTML = (id, imgs, x, y, w) => `<div class="win" data-w="${w}" id="${id}" style="left:${x}px;top:${y}px;width:${w}px;height:${w * 2 / 3}px"><div class="in">${imgs.map(i => `<img src="/ui/${i}.png">`).join('')}${CURSOR}</div></div>`;
export function camera(win, t, views) {
  const w = +win.dataset.w, b = w / 1200; let [, x, y, s] = views[0];
  for (const v of views.slice(1)) { const k = io(prog(t, v[0], v[0] + .85)); x = lerp(x, v[1], k); y = lerp(y, v[2], k); s = lerp(s, v[3], k); }
  x = clamp(x, 600 / s, 1200 - 600 / s); y = clamp(y, 400 / s, 800 - 400 / s);
  q(win, '.in').style.transform = `translate(${w / 2 - x * s * b}px,${w / 3 - y * s * b}px) scale(${s * b})`;
}
/** cross-cut images: [[time, index], ...] */
export const show = (win, t, list) => { const im = qa(win, 'img'); im.forEach((e, i) => { const a = list.find(l => l[1] === i); e.style.opacity = a ? prog(t, a[0], a[0] + .18) : 0; e.style.zIndex = a ? list.indexOf(a) : 0; }); qa(win, '.ring').forEach(e => e.style.zIndex = 20); };
export const ringHTML = (x, y, w, h) => `<div class="ring" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"></div>`;
export const ring = (el, t, a, b) => { const k = prog(t, a, a + .25); el.style.opacity = k * (1 - prog(t, b, b + .2)); el.style.transform = `scale(${lerp(1.12, 1, o3(k))})`; };
/** meeting overlay */
export const ovHTML = (id, x, y, s, acts = ['What to answer?', 'Clarify', 'Recap', 'Follow Up Question', 'Speak']) => `<div class="ov" id="${id}" style="left:${x}px;top:${y}px"><div style="transform:scale(${s});transform-origin:0 0;width:660px"><div class="ov-top"><span style="width:32px">${LOGO(19, '#3b3157')}</span><span style="padding:0 14px">Hide</span><span class="ov-sq" style="width:32px"><i></i></span></div>
<div class="ov-sh"><div class="ov-tr"></div><div class="ov-body"><div class="ov-lab"></div><div class="ov-ans"></div></div><div class="ov-acts">${acts.map(a => `<div class="ov-b">${a}</div>`).join('')}</div><div class="ov-in"></div></div></div></div>`;
export function overlay(el, { who = '', line = '', label = '', ans = '', input = '', press = -1, k = 0 }) {
  q(el, '.ov-tr').innerHTML = line ? `${who} &nbsp;<b>${line}</b>` : '<span style="opacity:.6">Listening…</span>';
  q(el, '.ov-lab').textContent = label; q(el, '.ov-ans').textContent = ans;
  const i = q(el, '.ov-in'); i.textContent = input || 'Ask anything on screen or conversation'; i.style.color = input ? '#2e2a38' : '#8a7f9e';
  qa(el, '.ov-b').forEach((b, j) => { const a = j === press ? 1 - k : 0; b.style.background = a > 0 ? `rgba(139,111,232,${.35 + .5 * a})` : '#ece6fb'; b.style.transform = `scale(${1 - .07 * a})`; });
}
export const av = (x, y, w, h, bg, c, n, name) => `<div class="tile" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${bg}"><div class="av" style="width:${h * .42}px;height:${h * .42}px;background:${c};font-size:${h * .17}px">${n}</div><div class="abs" style="left:18px;bottom:14px;color:#fff;font-size:20px;font-weight:500;opacity:.85">${name}</div></div>`;
export const notesHTML = (id, x, y, s, { date, title, body, tab = 0, h = '' }) => `<div class="abs" id="${id}" style="left:${x}px;top:${y}px"><div class="notes" style="transform:scale(${s});${h ? `height:${h}px` : ''}"><div class="n-date">${date}</div><div class="n-t">${title}</div><div class="n-tabs">${['Summary', 'Transcript', 'Usage'].map((a, i) => `<span class="${i === tab ? 'on' : ''}">${a}</span>`).join('')}</div>${body}</div></div>`;
