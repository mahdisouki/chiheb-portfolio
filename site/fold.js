/* The word behind him. It folds, strip by strip like an old departures board, into the next thing he does.
   Every word is redrawn to fill the same space, so the letters change shape and the stroke does not. */
{
const NS = 'http://www.w3.org/2000/svg', W = 1336, TOP = 196, MID = 418, END = 640, HALF = 222, N = 9, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const host = document.querySelector('#second'), words = ME.skills; document.querySelector('#does').textContent = words.slice(1).map(w => w.replace('/', ' ').toLowerCase()).join(', ');
// one line of letters, stretched to the full width and to the height between y0 and y1
function line(text, y0, y1, st) {
  const gap = st + (y1 - y0 > 300 ? 34 : 30), ch = [...text].map(c => c === ' ' ? [null, 0] : Array.isArray(GLYPHS[c]) ? GLYPHS[c] : [GLYPHS[c], 114]), spaces = ch.filter(c => !c[0]).length, body = ch.reduce((a, c) => a + c[1], 0);
  const sx = (W - st - (ch.length - 1 - spaces) * gap - spaces * 60) / body, fy = y => y <= 228 ? y0 + (y - TOP) / 32 * st / 2 : y >= 608 ? y1 - (END - y) / 32 * st / 2 : y0 + st / 2 + (y - 228) / 380 * (y1 - y0 - st);
  let x = st / 2, out = '';
  for (const [d, w] of ch) {
    if (!d) { x += 60; continue; }
    const fx = v => x + (v < 0 ? v / 32 * st / 2 : v > w ? w * sx + (v - w) / 32 * st / 2 : v * sx);
    out += d.replace(/([MLQHV])([^MLQHVZ]*)/g, (_, c, a) => { const n = a.match(/-?[\d.]+/g).map(Number); return c + n.map((v, i) => (c === 'V' || (c !== 'H' && i % 2) ? fy(v) : fx(v)).toFixed(1)).join(' '); }); x += w * sx + gap;
  }
  return `<path d="${out}" stroke-width="${st}"/>`;
}
const art = words.map(w => { const l = w.split('/'); return l.length > 1 ? line(l[0], TOP, 404, 44) + line(l[1], 432, END, 44) : line(w, TOP, END, w.length > 7 ? 50 : 64); });
let now = 0, id = 0, t0 = 0; const show = () => { host.innerHTML = art[now]; }; show();
const E = (tag, at, inner = '') => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); e.innerHTML = inner; return e; };
let S = null;
function begin() {
  const next = (now + 1) % words.length; host.innerHTML = ''; S = [];
  for (let i = 0; i < N; i++) {
    const x = -6 + (W + 12) * i / N, w = (W + 12) / N + .6, part = (img, ink) => { const cp = E('clipPath', { id: `f${i}${S.length}${img}${ink}` }), r = E('rect', { x, width: w, y: TOP, height: 0 }); cp.append(r); const g = E('g', { 'clip-path': `url(#${cp.id})` }, art[img]); if (ink) g.setAttribute('stroke', 'url(#wo)'); const o = E('g', {}); o.append(cp, g); host.append(o); return { o, r }; };
    S.push({ topNew: part(next, ''), botOld: part(now, ''), fall: part(now, 'a'), land: part(next, 'b') });
  }
  now = next; t0 = performance.now(); if (!id) id = requestAnimationFrame(step);
}
const span = (p, y, h) => { p.r.setAttribute('y', y); p.r.setAttribute('height', Math.max(0, h)); }, fold = (p, s) => p.o.setAttribute('transform', `translate(0 ${MID * (1 - s)}) scale(1 ${Math.max(.0001, s)})`);
function step(t) {
  id = 0; let busy = false;
  S.forEach((s, i) => {
    const u = Math.max(0, Math.min(1, (t - t0 - i * 75) / 620)); if (u < 1) busy = true;
    const a = Math.min(1, u * 2), b = Math.max(0, u * 2 - 1), c = Math.cos(a * a * Math.PI / 2), d = u <= .5 ? 0 : Math.sin((1 - (1 - b) * (1 - b)) * Math.PI / 2);
    span(s.topNew, TOP - 40, HALF * (1 - c) + 40 * (u > 0)); span(s.botOld, MID + HALF * d, HALF * (1 - d) + 40 * (u < 1));
    span(s.fall, TOP - 40, u < .5 ? HALF + 40 : 0); fold(s.fall, c); span(s.land, MID, u > .5 ? HALF + 40 : 0); fold(s.land, d);
    s.fall.o.firstChild.nextSibling.setAttribute('stroke', u > .02 ? 'url(#wo)' : 'url(#wn)'); s.land.o.firstChild.nextSibling.setAttribute('stroke', u < .97 ? 'url(#wo)' : 'url(#wn)');
  });
  if (busy) id = requestAnimationFrame(step); else show();
}
// a new word every few seconds, only while the hero is on screen
const near = () => !document.hidden && scrollY < innerHeight * .5;
setInterval(() => { if (!near() || id) return; if (calm) { now = (now + 1) % words.length; show(); } else begin(); }, 3400);
window.__fold = { begin, at: () => now };
}
