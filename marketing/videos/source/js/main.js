import { V, W, H, FPS, clamp, prog, q } from './lib.js';
const name = new URLSearchParams(location.search).get('film') || 'guide';
const { scenes, TTL } = await import(`./${name}.js`);
const $ = id => document.getElementById(id), VO = [], EV = [], SC = [];
let DUR = 0;
window.render = t => {
  t = clamp(t, 0, DUR - 1e-6);
  for (const s of SC) { const on = t >= s.a && t < s.b; s.el.style.visibility = on ? 'visible' : 'hidden';
    if (on) { s.el.style.opacity = s.last ? 1 : 1 - prog(t, s.b - .14, s.b - 1 / FPS); s.up(s.el, t, s.m, s.a, s.b, s.e); } }
  const L = VO.find(l => t >= l.start - .04 && t < l.subEnd); $('sub').textContent = L ? L.text : '';
  $('bg').innerHTML = [[.15, .1, 620, '#d9ccff', 0], [.9, .2, 760, '#efd9f7', 2], [.55, 1, 820, '#dcd3ff', 4]].map(([x, y, r, c, p]) => `<div class="blob" style="left:${x * W - r + 60 * Math.sin(t * .25 + p)}px;top:${y * H - r + 50 * Math.cos(t * .22 + p)}px;width:${2 * r}px;height:${2 * r}px;background:radial-gradient(closest-side,${c},transparent)"></div>`).join('');
  $('prog').style.width = TTL.bar ? 100 * t / DUR + '%' : 0;
  $('fade').style.opacity = prog(t, DUR - .45, DUR - 1 / FPS);
};
window.ready = (async () => {
  document.body.classList.add(V ? 'v' : 'h', name); Object.assign($('stage').style, { width: W + 'px', height: H + 'px' });
  const txt = (await (await fetch('/lines.json')).json())[name], dur = (await (await fetch('/vo/dur.json')).json())[name];
  let t = 0;
  for (const s of scenes) {
    const m = {}, e = {}, a = t; t += s.pre ?? .25;
    (s.lines || []).forEach((i, j) => { if (j) t += s.gap ?? .25; m[i] = t; t += dur[i - 1]; e[i] = t; VO.push({ i, text: txt[i - 1], start: m[i], dur: dur[i - 1] }); });
    t += s.post ?? .3; t = Math.round(t * FPS) / FPS;
    const el = document.createElement('div'); el.className = 'scene'; el.innerHTML = s.html; $('scenes').append(el);
    SC.push({ ...s, a, b: t, m, e, el }); EV.push({ t: a, type: 'cut' }); (s.ev?.(m, a, t, e) || []).forEach(([x, type]) => EV.push({ t: x, type }));
  }
  DUR = t; SC.at(-1).last = true;
  VO.forEach((l, j) => { const end = l.start + l.dur, sc = SC.find(s => s.m[l.i] === l.start); l.subEnd = Math.min(end + .35, VO[j + 1] ? VO[j + 1].start - .1 : 1e9, sc.b - .05); });
  // fonts load lazily: ask for every face used
  await Promise.all(['500 16px "Inter Tight"', '600 16px "Inter Tight"', '700 16px "Inter Tight"', '400 16px Inter', '500 16px Inter', '600 16px Inter', '700 16px Inter', 'italic 500 16px "EB Garamond"', '600 16px Caveat'].map(f => document.fonts.load(f)));
  await document.fonts.ready;
  await Promise.all([...document.images].map(i => i.decode()));
  window.FILM = { FPS, DUR, VO, EVENTS: EV.sort((a, b) => a.t - b.t), SC: SC.map(s => [s.id, s.a, s.b]) };
  return true;
})();
