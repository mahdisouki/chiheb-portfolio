/* The floating card in the hero: projects and years, counting up on separate layers at different depths.
   The two numbers live in ME at the top of work.js. Click it to go to the work. */
{
const btn = document.querySelector('#show'), slab = btn.querySelector('.slab'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const W = 400, H = 260;
const REST = { base: '#101113', hot: '#ff5a0a', ink: '#f4f5f6', soft: '#a3a8ae', off: '#33363b', print: '#15171a', pale: '#e9ebed' };
const REAL = { base: '#ff5a0a', hot: '#15171a', ink: '#15171a', soft: '#3a1a08', off: '#ff9a66', print: '#ffffff', pale: '#ffffff' };
for (let i = 9; i > 0; i--) { const e = document.createElement('span'); e.className = 'edge'; e.style.transform = `translateZ(${-i * 2}px)`; slab.append(e); }

const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const sweep = (c, w, h, t, a) => { const g = c.createLinearGradient(0, 0, w, h), k = ((t * .13) % 1.6) - .3, s = v => Math.max(0, Math.min(1, v)); g.addColorStop(s(k - .12), '#fff0'); g.addColorStop(s(k), a); g.addColorStop(s(k + .12), '#fff0'); c.fillStyle = g; c.fillRect(0, 0, w, h); };
// numbers in the same lettering as the big name
function big(c, text, x, y, high, color) {
  const k = high / 444; c.save(); c.translate(x, y); c.scale(k, k); c.translate(32, -196); c.strokeStyle = color; c.lineWidth = 64; c.lineJoin = 'round';
  for (const ch of text) { if (ch === '+') { c.stroke(new Path2D('M-14 418H154M70 334V502')); c.translate(200, 0); continue; } const g = GLYPHS[ch], d = Array.isArray(g) ? g[0] : g, w = Array.isArray(g) ? g[1] : 114; c.stroke(new Path2D(d)); c.translate(w + 98, 0); } c.restore();
}
let born = 0; const grow = (t, wait, long) => { if (calm) return 1; born ||= t; const u = Math.max(0, Math.min(1, (t - born - wait) / long)); return 1 - Math.pow(1 - u, 4); };
const LAYERS3 = [
  // the body, with a dial of one hundred marks, one for each project
  { x: 0, y: 0, w: W, h: H, z: 0, draw(c, p, t) {
    c.save(); rr(c, 0, 0, W, H, 22); c.clip(); c.fillStyle = p.base; c.fillRect(0, 0, W, H);
    const l = c.createRadialGradient(300, 112, 0, 300, 112, 210); l.addColorStop(0, p.hot + '40'); l.addColorStop(1, p.hot + '00'); c.fillStyle = l; c.fillRect(0, 0, W, H);
    sweep(c, W, H, t, '#ffffff1c'); c.strokeStyle = '#ffffff38'; c.lineWidth = 1.5; rr(c, .8, .8, W - 1.6, H - 1.6, 21); c.stroke(); c.restore();
  } },
  { x: 190, y: 2, w: 220, h: 220, z: 22, draw(c, p, t) {
    const n = ME.projects, on = grow(t, .4, 2.4) * n, lit = (t * 9) % (n * 1.6); c.translate(110, 110); c.rotate(t * .06); c.lineCap = 'round';
    for (let i = 0; i < n; i++) { const d = Math.abs(i - lit), up = d < 7 ? 1 - d / 7 : 0; c.save(); c.rotate(i / n * Math.PI * 2 - Math.PI / 2); c.strokeStyle = i < on ? p.hot : p.off; c.lineWidth = 2.6; c.beginPath(); c.moveTo(76, 0); c.lineTo(91 + up * 11, 0); c.stroke(); c.restore(); }
  } },
  // projects
  { x: 50, y: 26, w: 280, h: 124, z: 40, draw(c, p, t) { big(c, Math.round(grow(t, .4, 2.4) * ME.projects) + '+', 0, 2, 84, p.ink); c.fillStyle = p.soft; c.font = '500 19px "Inter Tight", Inter, system-ui, sans-serif'; c.fillText('projects', 1, 112); } },
  // years, nearest to you
  { x: 168, y: 152, w: 206, h: 86, z: 88, shadow: 1, draw(c, p, t) { c.save(); rr(c, 0, 0, 206, 86, 14); c.clip(); c.fillStyle = p.hot; c.fillRect(0, 0, 206, 86); big(c, Math.round(grow(t, .9, 1.6) * ME.years) + '+', 18, 18, 50, p.print); c.fillStyle = p.print; c.font = '600 17px "Inter Tight", Inter, system-ui, sans-serif'; c.fillText('years of', 88, 39); c.fillText('experience', 88, 60); sweep(c, 206, 86, t + 2, '#ffffff70'); c.restore(); } }
].map(l => {
  const cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.setAttribute('aria-hidden', 'true');
  Object.assign(cv.style, { left: l.x / W * 100 + '%', top: l.y / H * 100 + '%', width: l.w / W * 100 + '%', height: l.h / H * 100 + '%' }); if (l.shadow) { cv.style.borderRadius = '9%/16%'; cv.style.boxShadow = '0 18px 26px -10px #000000b0'; }
  slab.append(cv); return { ...l, cv, c };
});

let id = 0, on = false, mx = 0, my = 0, tx = 0, ty = 0, hue = 0, over = false, at = [W / 2, H / 2], prev = 0, last = 0;
function size() { const k = slab.clientWidth / W * Math.min(devicePixelRatio || 1, 2) * 1.25; for (const l of LAYERS3) { l.k = k; l.cv.width = l.w * k; l.cv.height = l.h * k; } last = 0; }
function frame(now) {
  id = 0; const dt = Math.min(.05, (now - prev) / 1000 || .016), t = calm ? 3 : now / 1000, e = 1 - Math.exp(-dt * 6); prev = now;
  mx += (tx - mx) * e; my += (ty - my) * e; hue += ((over ? 1 : 0) - hue) * (1 - Math.exp(-dt * 5)); if (hue < .002) hue = 0;
  slab.style.transform = `translateY(${calm ? 0 : Math.sin(t * .9) * 9}px) rotateX(${7 - my * 9 + (calm ? 0 : Math.sin(t * .6) * 2)}deg) rotateY(${-19 + mx * 13 + (calm ? 0 : Math.sin(t * .45) * 4)}deg) rotateZ(${calm ? 1 : 1 + Math.sin(t * .5)}deg)`;
  for (const l of LAYERS3) l.cv.style.transform = `translateZ(${l.z * slab.clientWidth / W * (1 + hue * .35)}px)`;
  if (now - last > 30) { last = now; for (const l of LAYERS3) { const c = l.c; c.setTransform(l.k, 0, 0, l.k, 0, 0); c.clearRect(0, 0, l.w, l.h); c.save(); l.draw(c, REST, t); c.restore(); if (hue) { c.save(); c.beginPath(); c.arc(at[0] - l.x, at[1] - l.y, hue * 480, 0, 7); c.clip(); c.clearRect(0, 0, l.w, l.h); l.draw(c, REAL, t); c.restore(); } } }
  if (on && !document.hidden && getComputedStyle(btn).visibility !== 'hidden' && (!calm || Math.abs(hue - (over ? 1 : 0)) > .002)) wake();
}
function wake() { if (!id) id = requestAnimationFrame(frame); }
new IntersectionObserver(e => { on = e[0].isIntersecting; if (on) { size(); wake(); } }).observe(btn);
btn.parentNode.addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
const enter = v => e => { over = v; if (v && e.clientX) { const b = slab.getBoundingClientRect(); at = [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H]; } wake(); };
btn.addEventListener('pointerenter', enter(true)); btn.addEventListener('pointerleave', enter(false)); let keys = false; addEventListener('keydown', () => { keys = true; }, true); addEventListener('pointerdown', () => { keys = false; }, true); btn.addEventListener('focus', e => { if (keys) enter(true)(e); }); btn.addEventListener('blur', enter(false));
btn.addEventListener('click', () => { over = false; document.querySelector('[data-go]').click(); });
addEventListener('resize', () => { if (on) { size(); wake(); } }); addEventListener('scroll', () => { if (on) wake(); }, { passive: true }); document.addEventListener('visibilitychange', () => { if (on) wake(); });
}
