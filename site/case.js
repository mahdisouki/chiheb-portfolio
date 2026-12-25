/* A project's own page, built like the hero: its name in the big letters, one floating object, black and orange until you look closer. */
{
const dlg = document.querySelector('#case'), root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const light = h => { const n = parseInt(h.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 105; };
let S = null, id = 0, mx = 0, my = 0, tx = 0, ty = 0, prev = 0, q = 0;

// the name; with a gap, it opens in the middle so the object can stand between the halves
function nameSvg(text, gap, W, H) {
  const plain = word(text), chars = [...text], cut = Math.ceil(chars.length / 2), a = word(chars.slice(0, cut).join('')), b = word(chars.slice(cut).join(''));
  const k = gap ? Math.min(H / 444, (W - gap) / (2 * Math.max(a.width, b.width))) : Math.min(H / 444, W / plain.width), g = gap / k;
  const body = gap ? `<g class="l"><g transform="translate(${-g / 2 - a.width} 0)">${a.paths}</g></g><g class="r"><g transform="translate(${g / 2} 0)">${b.paths}</g></g>` : `<g class="l"><g transform="translate(${-plain.width / 2} 0)">${plain.paths}</g></g>`;
  return `<svg class="name" aria-hidden="true"><g transform="translate(${innerWidth / 2} ${(H - 444 * k) / 2}) scale(${k}) translate(0 -196)" fill="none" stroke="url(#wn)" stroke-width="64" stroke-linejoin="round">${body}</g></svg>`;
}
const slab = (layers, step, faces) => { const d = document.createElement('div'); d.className = 'dev'; for (let i = layers; i > 0; i--) { const e = document.createElement('i'); e.style.transform = `translateZ(${-i * step}px)`; d.append(e); } d.append(...faces); return d; };

function build(i) {
  const p = PROJECTS[i], n = (i + 1) % PROJECTS.length, nx = PROJECTS[n], shot = drawScreen(p), wide = shot.width > shot.height, vw = innerWidth, vh = innerHeight, tall = vw <= vh, pad = parseFloat(getComputedStyle(document.querySelector('nav')).left);
  const sh = tall ? (wide ? vw * .84 / 2 : vh * .46) : wide ? Math.min(vh * .41, vw * .235) : vh * .74, sw = sh * shot.width / shot.height;
  dlg.classList.toggle('still', calm);
  dlg.innerHTML = `<div class="page" tabindex="-1"><div class="bar"><span></span><button class="x">Close</button></div>
  <div class="film"><div class="set">${nameSvg(p.big, wide || tall || calm ? 0 : sw + vw * .035, vw - pad * 2, vh * (tall ? .13 : wide ? .25 : .40))}<div class="sh"></div>
  <div class="t a"><h2 id="ct">${esc(p.line)}</h2></div><div class="t k"><b>${esc(p.name)}</b>${esc(p.kind)}${p.credit ? '<br>' + esc(p.credit) : ''}</div>
  <div class="t b"><h2>${esc(p.screenTitle)}</h2><p>${esc(p.screen)}</p></div></div></div>
  <section class="big"><p>${esc(p.brief)}</p>${p.credit ? `<p class="by">${esc(p.credit)}</p>` : ''}</section>
  <section class="two"><div><h2>The mark</h2><p>${esc(p.mark)}</p></div><div class="mk"></div></section>
  <section class="cols"><div class="fan">${p.palette.map(c => `<div style="background:${c[1]};color:${light(c[1]) ? '#15171a' : '#fff'}"><b>${esc(c[0])}</b>${c[1]}</div>`).join('')}</div></section>
  <section class="gal">${p.gallery.map(([f, t, s, r], n) => { const l = p.gallery.slice(0, n).filter(g => g[2] === 'h').length % 2; return `<div class="${s}"><figure class="${s}" data-side="${l}"><img src="work/${f}.webp" alt="${esc(p.name + ', ' + t.toLowerCase())}" style="aspect-ratio:${r}" loading="lazy" decoding="async"><figcaption>${esc(t)}</figcaption></figure></div>`; }).join('')}</section>
  <section class="why">${p.choices.map(c => `<div><h3>${esc(c[0])}</h3><p>${esc(c[1])}</p></div>`).join('')}</section>
  <button class="next" aria-label="Next project, ${esc(nx.name)}">${nameSvg(nx.big, 0, vw - pad * 2, vh * (tall ? .15 : .33))}<span class="pic"></span><span class="btn">Next project</span></button></div><div class="flash"></div>`;
  const $ = s => dlg.querySelector(s), hue = shot; hue.className = 'hue'; const dev = slab(9, 2.6, [shade(shot, p), hue, document.createElement('u')]);
  dev.style.width = sw + 'px'; dev.style.height = sh + 'px'; dev.style.setProperty('--r', wide ? '3%/6%' : '9%/4.5%'); $('.sh').after(dev); if (calm) dev.style.setProperty('--c', '120%');
  // the mark, cut from a thick plate
  const mk = drawMark(p.id, 640), dark = document.createElement('canvas'), c = dark.getContext('2d'); dark.width = dark.height = 640; c.drawImage(mk, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#0c0d0f'; c.fillRect(0, 0, 640, 640);
  const m = document.createElement('div'); m.className = 'dev'; for (let k = 11; k > 0; k--) { const e = document.createElement('canvas'); e.width = e.height = 320; e.getContext('2d').drawImage(dark, 0, 0, 320, 320); e.style.transform = `translateZ(${-k * 3}px)`; m.append(e); } m.append(mk); $('.mk').append(m);
  const po = drawPoster(nx, n, 1200), ph = drawPoster(nx, n, 1200); ph.className = 'hue'; $('.pic').append(shade(po, nx), ph);
  $('.x').onclick = close; $('.next').onclick = e => go(n, e);
  S = { page: $('.page'), film: $('.film'), name: $('.set .name'), l: $('.set .l'), r: $('.set .r'), dev, sh: $('.sh'), a: $('.t.a'), k: $('.t.k'), b: $('.t.b'), m, mk: $('.mk'), figs: [...dlg.querySelectorAll('.gal figure')], sw, shh: sh, wide, tall, vw, vh, i }; q = 0; S.page.focus({ preventScroll: true });
}
function frame(now) {
  id = 0; if (!S || !dlg.open) return; const dt = Math.min(.05, (now - prev) / 1000 || .016), T = now / 1000, e = 1 - Math.exp(-dt * 5); prev = now; mx += (tx - mx) * e; my += (ty - my) * e;
  const { vw, vh, tall, wide } = S, top = S.page.scrollTop, t = clamp(top / (S.film.offsetHeight - vh)); q = mix(q, t, 1 - Math.exp(-dt * 10));
  if (!calm) {
    const move = ss(.44, .74, q), out = ss(.30, .62, q), X = tall ? vw / 2 : mix(vw * (wide ? .63 : .5), vw * (wide ? .28 : .29), move), Y = tall ? mix(vh * .50, vh * .36, move) : mix(vh * (wide ? .60 : .53), vh * .5, move), bob = Math.sin(T * .9) * 8, k = tall ? mix(1, .84, move) : 1;
    S.dev.style.transform = `translate(${X - S.sw / 2}px,${Y - S.shh / 2 + bob}px) scale(${k}) rotateX(${mix(8, 3, q) - my * 6}deg) rotateY(${mix(mix(-26, 0, ss(0, .40, q)), tall ? 10 : wide ? 13 : 20, move) + mx * 11 + Math.sin(T * .5) * 3}deg)`; S.dev.style.setProperty('--c', ss(.08, .42, q) * 125 + '%');
    S.sh.style.width = S.sw * 1.1 + 'px'; S.sh.style.transform = `translate(${X - S.sw * .55}px,${Y + S.shh * k / 2 + vh * .012}px)`;
    if (S.l) S.l.style.transform = `translateX(${(S.r ? -out * 900 : 0) - mx * 14}px)`; if (S.r) S.r.style.transform = `translateX(${out * 900 - mx * 14}px)`; S.name.style.opacity = 1 - ss(.36, .62, q);
    const show = (el, o, y) => { el.style.opacity = o; el.style.visibility = o > .01 ? 'visible' : 'hidden'; el.style.transform = y; };
    show(S.a, 1 - ss(.26, .42, q), `translateY(${-ss(.26, .42, q) * 40}px)`); show(S.k, 1 - ss(.26, .42, q), 'none'); const o = ss(.62, .82, q); show(S.b, o, tall ? `translateY(${(1 - o) * 40}px)` : `translateY(calc(-50% + ${(1 - o) * 50}px))`);
    for (const f of S.figs) { const b = f.parentNode.getBoundingClientRect(); if (b.top > vh * 1.3 || b.bottom < -vh * .3) continue; const u = 1 - ss(.02, .62, (vh - b.top) / vh), d = f.classList.contains('h') ? (f.dataset.side - .5) * 2 : 0; f.style.transform = `translateY(${u * 90}px) rotateX(${u * 24 - my * 2}deg) rotateY(${d * u * 14 + mx * 2.5}deg)`; }
    const b = S.mk.getBoundingClientRect(), u = clamp((vh - b.top) / (vh + b.height)); S.m.style.transform = `translateY(${Math.sin(T * .8) * 8}px) rotateX(${8 - my * 8}deg) rotateY(${mix(-62, 34, u) + mx * 12}deg)`;
  }
  if (!document.hidden) wake();
}
function wake() { if (!id) id = requestAnimationFrame(frame); }
// in and out through the same orange as the glasses
function flash(e, then) {
  const f = dlg.querySelector('.flash'), x = e?.clientX || innerWidth / 2, y = e?.clientY || innerHeight / 2; if (calm || !f?.animate) return then();
  f.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)` }], { duration: 430, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' }).finished.then(() => { then(); const g = dlg.querySelector('.flash'); if (g && dlg.open) { g.style.clipPath = 'none'; g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, easing: 'ease-out', fill: 'forwards' }); } });
}
window.openCase = (i, e) => { if (dlg.open) return; dlg.innerHTML = '<div class="flash"></div>'; dlg.showModal(); root.style.overflow = 'hidden'; flash(e, () => { build(i); wake(); }); };
const go = (i, e) => flash(e, () => { build(i); wake(); });
let shut = false;
function close() { if (shut) return; const done = () => { dlg.close(); dlg.style.opacity = ''; shut = false; }; if (calm) return done(); shut = true; dlg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-in' }).finished.then(done); }
dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
dlg.addEventListener('close', () => { root.style.overflow = ''; S = null; dlg.innerHTML = ''; });
dlg.addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
document.addEventListener('visibilitychange', () => { if (S) wake(); });
let rt; addEventListener('resize', () => { clearTimeout(rt); if (S) rt = setTimeout(() => { if (!S) return; const top = S.page.scrollTop / S.page.scrollHeight; build(S.i); S.page.scrollTop = top * S.page.scrollHeight; wake(); }, 200); });
}
