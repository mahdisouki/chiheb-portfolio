/* About and Contact: the ring turns as you scroll, then you fly through it to the glasses. */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const tail = $('#tail'), room = $('#room'), ring = $('#ring'), hey = $('#hey'), specs = $('#specs'), words = $$('#words .big'), steps = $$('.step'), hello = $('#hey .big');
const plain = document.documentElement.classList.contains('plain');
const CUT = [0, .17, .33, .49, .64], HOLE = [.50, .315], FAR = 15;     // HOLE: the free part of the opening, as a share of the picture
// one object, many angles: draw the angle asked for, blending neighbours
function reel(el, frames) {
  const c = el.getContext('2d'), N = frames.length, im = []; let drawn = -1;
  const load = () => { if (!im.length) frames.forEach((u, i) => { const m = im[i] = new Image(); if (!i) m.onload = () => { el.width = m.naturalWidth; el.height = m.naturalHeight; drawn = -1; wake(); }; m.src = u; }); };
  return { N, load, show(k) { k = clamp(k, 0, N - 1); const a = Math.floor(k), f = Math.round(ss(.36, .64, k - a) * 12) / 12; k = a + f; const A = im[a], B = im[Math.min(N - 1, a + 1)]; if (k === drawn || !A?.naturalWidth || !B?.naturalWidth) return; c.globalCompositeOperation = 'copy'; c.globalAlpha = 1 - f; c.drawImage(A, 0, 0); if (f) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = f; c.drawImage(B, 0, 0); } c.globalAlpha = 1; drawn = k; } };
}
const R = reel(ring.firstElementChild, RING), S = reel(specs.firstElementChild, GLASSES);
let vw, vh, rw, rx, ry, q = -1, id = 0, on = false, prev = 0, mx = 0, tm = 0;
function layout() {
  vw = room.clientWidth; vh = innerHeight && room.clientHeight; const tall = vw <= vh; if (plain) return wake();
  rw = tall ? Math.min(vw * 1.16, vh * .74) : Math.min(vh * 1.12, vw * .7); ring.style.width = rw + 'px'; const rh = rw * 787 / 900;
  rx = (tall ? vw * .5 : vw * .64) - rw / 2; ry = (tall ? vh * .37 : vh * .53) - rh * .5; ring._h = rh; wake();
}
function frame(now) {
  id = 0; const dt = Math.min(.05, (now - prev) / 1000 || .016); prev = now; mx = mix(mx, tm, 1 - Math.exp(-dt * 5));
  if (plain) { R.show(6); S.show(12); if (on) setTimeout(wake, 400); return; }
  const b = tail.getBoundingClientRect(), t = clamp(-b.top / (b.height - vh)); q = q < 0 ? t : mix(q, t, 1 - Math.exp(-dt * 10)); if (Math.abs(q - t) < .00005) q = t;
  const T = now / 1000, turnT = clamp(q / .62), f = clamp((q - .65) / .23), e = f * f * (3 - 2 * f), s = Math.exp(Math.log(FAR) * (e * .5 + f * .5)), go = ss(0, .7, f), bob = Math.sin(T * .8) * 8 * (1 - go);
  // ring: a full look around while the text changes, then square on for the flight
  R.show(mix(mix(R.N - 3, 2, turnT) + mx * 2.2 + Math.sin(T * .55) * .7, (R.N - 1) / 2, ss(.60, .68, q)));
  const hx = rx + HOLE[0] * rw, hy = ry + HOLE[1] * ring._h, X = mix(hx, vw / 2, go), Y = mix(hy, vh / 2, go);
  ring.style.transform = `translate(${X - HOLE[0] * rw * s}px,${Y - HOLE[1] * ring._h * s + bob}px) scale(${s})`; ring.style.opacity = 1 - ss(.86, 1, f); ring.style.visibility = f < 1 ? 'visible' : 'hidden'; ring.style.setProperty('--sh', 1 - ss(0, .2, f));
  // words behind, text in front: one pair per step
  steps.forEach((el, i) => {
    const a = CUT[i], z = CUT[i + 1], inn = i ? ss(a - .012, a + .035, q) : 1, out = ss(z - .045, z - .008, q), o = inn * (1 - out);
    el.style.opacity = o; el.style.visibility = o > .01 ? 'visible' : 'hidden'; el.style.transform = `translateY(${(1 - inn) * 46 - out * 46}px)`;
    const w = words[i], wi = i ? ss(a - .03, a + .04, q) : 1, wo = ss(z - .05, z + .02, q); w.style.opacity = wi * (1 - wo); w.style.visibility = wi * (1 - wo) > .01 ? 'visible' : 'hidden'; w.style.transform = `translateX(${(1 - wi) * vw * .22 - wo * vw * .22 - clamp((q - a) / (z - a)) * vw * .012 - mx * 7}px)`;
  });
  // contact waits inside the ring, small, and grows into the room
  const h = ss(.04, .30, f), k = f < 1 ? s / FAR : 1; hey.style.visibility = h ? 'visible' : 'hidden'; hey.style.opacity = h; hey.style.transform = f < 1 ? `translate(${X - vw / 2}px,${Y - vh / 2}px) scale(${k})` : 'none'; hey.style.pointerEvents = f > .9 ? 'auto' : 'none';
  hello.style.transform = `translateX(${-mx * 8}px)`;
  S.show(mix(2, (S.N - 1) / 2, ss(.35, 1, f)) + (1 - ss(1, .6, f)) * (Math.sin(T * .5) * 5) - mx * 6); specs.firstElementChild.style.transform = `translateY(${Math.sin(T * .75) * 7}px)`;
  if (on && !document.hidden) wake();
}
function wake() { if (!id) id = requestAnimationFrame(frame); }
new IntersectionObserver(e => { on = e[0].isIntersecting; if (on) { R.load(); S.load(); wake(); } }, { rootMargin: '60% 0px' }).observe(tail);
addEventListener('pointermove', e => { tm = e.clientX / innerWidth * 2 - 1; }, { passive: true });
addEventListener('resize', layout); addEventListener('scroll', () => { if (on) wake(); }, { passive: true }); document.addEventListener('visibilitychange', () => { if (on) wake(); });
layout();
}
