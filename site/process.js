/* How I work: one board, five steps. Scrolling grows the logo from notes to finished files. */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const pop = (a, b, x) => { const t = clamp((x - a) / (b - a)) - 1; return 1 + 2.3 * t * t * t + 1.3 * t * t; };   // lands a little past its place, then settles
const sec = $('#process'), room = $('#bench'), table = $('#table'), sheet = $('#table .sheet'), says = $$('#bench .stage'), titles = $('#titles'), jump = $('#jump');
const plain = document.documentElement.classList.contains('plain'), NAMES = ['Listen', 'Sketch', 'Draw', 'Design', 'Hand over'], N = 6;

titles.innerHTML = ['How I work', ...NAMES].map(n => { const w = word(n); return `<svg viewBox="0 196 ${w.width} 444" preserveAspectRatio="xMinYMin meet"><g fill="none" stroke="url(#wg)" stroke-width="64" stroke-linejoin="round">${w.paths}</g></svg>`; }).join('');
const big = [...titles.children];
jump.innerHTML = NAMES.map(n => `<button>${n}</button>`).join(''); const tabs = [...jump.children];
tabs.forEach((b, i) => b.onclick = () => scrollTo({ top: sec.offsetTop + (sec.offsetHeight - room.clientHeight) * (i + 1.62) / N, behavior: 'smooth' }));

// everything that lies on the board
const add = (cls, html = '', style = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; e.style.cssText = style; sheet.append(e); return e; };
const put = (e, x, y, z = 0, s = 1, r = 0, o = 1) => { e.style.transform = `translate3d(${x}px,${y}px,${z}px) rotate(${r}deg) scale(${s})`; e.style.opacity = o; e.style.visibility = o > .01 && s > .01 ? 'visible' : 'hidden'; };
const HALF = 'M46.76 80.83A31 31 0 0 1 46.76 19.17', SOLID = 'M50 12A38 38 0 0 1 50 88V72.5A22.500 22.500 0 0 0 50 27.500Z';
const mark = `<svg viewBox="0 0 100 100" width="200" height="200"><path d="${HALF}" fill="none" stroke="#15171a" stroke-width="5"/><path d="${SOLID}" fill="#15171a"/><circle cx="50" cy="50" r="9.5" fill="#ff5a0a"/></svg>`;
add('floor'); add('back'); add('paper');
const notes = [['Brands and screens, made by one person', '#fff', '#15171a', 60, 62, -4], ['People remember the glasses', '#ff5a0a', '#15171a', 410, 104, 3], ['It must work very small too', '#15171a', '#fff', 112, 348, 3], ['Only one strong colour', '#c9ced3', '#15171a', 446, 392, -5]].map(([t, b, c, x, y, r]) => ({ e: add('note', t, `background:${b};color:${c}`), x, y, r }));
const dot = add('dot', '', 'width:60px;height:60px;border-radius:50%;background:#ff5a0a;margin:-30px 0 0 -30px');
const line = d => `<path d="${d}" pathLength="1" stroke-dasharray="1" fill="none" stroke="#15171a" stroke-width="3.500" stroke-linecap="round"/>`;
const sketches = [
  ['M6 30H42V60Q42 70 32 70H16Q6 70 6 60ZM58 30H94V60Q94 70 84 70H68Q58 70 58 60ZM42 42Q50 36 58 42', 76, 50, 195, 190],
  [HALF + 'M50 12A38 38 0 0 1 50 88V72.500A22.500 22.500 0 0 0 50 27.500Z', 50, 50, 560, 190],
  ['M74 28Q62 16 46 18Q18 22 18 50Q18 78 46 82Q62 84 74 72', 58, 50, 195, 492],
  ['M28 16V84H46Q80 84 80 50Q80 16 46 16Z', 52, 50, 560, 492]
].map(([d, cx, cy, x, y]) => { const e = add('rough', `<svg viewBox="0 0 100 100" width="200" height="200">${line(d)}<circle cx="${cx}" cy="${cy}" r="8" fill="#ff5a0a"/></svg>`, 'margin:-100px 0 0 -100px;width:200px'); return { e, p: e.querySelector('path'), x, y }; });
const loop = add('', `<svg viewBox="0 0 100 100" width="280" height="280"><path pathLength="1" stroke-dasharray="1" fill="none" stroke="#ff5a0a" stroke-width="2.600" stroke-linecap="round" d="M70 8C38 -4 4 18 4 50C4 84 34 98 60 94C88 90 100 62 94 38C88 16 66 6 44 12"/></svg>`, 'margin:-140px 0 0 -140px;width:280px'), loopP = loop.querySelector('path');
const guides = add('', `<svg viewBox="0 0 100 100" width="400" height="400"><g fill="none" stroke="#a33300" stroke-width=".45">${[38, 33.5, 28.5, 22.5, 9.5].map(r => `<circle cx="50" cy="50" r="${r}" pathLength="1" stroke-dasharray="1"/>`).join('')}<path d="M-20 50H120" pathLength="1" stroke-dasharray="1"/><path d="M50 -8V108" pathLength="1" stroke-dasharray="1"/><path d="M12 -8V108" pathLength="1" stroke-dasharray="1"/><path d="M88 -8V108" pathLength="1" stroke-dasharray="1"/></g></svg>`, 'margin:-200px 0 0 -200px;width:400px'), guideP = [...guides.querySelectorAll('circle,path')];
const swatches = [add('sw', '', 'background:#15171a'), add('sw', '', 'background:#ff5a0a'), add('sw', '', 'background:#d3d7db'), add('aa', 'Aa')];
const phone = add('phone', `<div class="scr wire"><i style="top:28px;width:70px"></i><i style="top:88px;left:54px;width:120px;height:120px;border-radius:50%"></i><i style="top:276px;width:186px"></i><i style="top:306px;width:150px"></i><i style="top:336px;width:170px"></i><i style="top:404px;width:146px;height:48px;border-radius:99px"></i></div><div class="scr full"><strong>I design brands and the screens they live on.</strong><em>See the work</em></div>`), full = phone.querySelector('.full');
const logo = $('.brand .logo').cloneNode(true), card = add('namecard'); logo.removeAttribute('role'); card.append(logo);
const files = [['Logo', 'SVG, PNG'], ['Icon', 'SVG, ICO'], ['Rules', 'Colour, type, sizes']].map(([a, b]) => add('file', `${a}<span>${b}</span>`));
const ready = add('pill', '<svg width="22" height="22" viewBox="0 0 22 22"><path d="M3 12L9 18L19 5" fill="none" stroke="#ff5a0a" stroke-width="3.500"/></svg>Ready to build');
const tall48 = add('size', '<svg width="34" height="48" style="display:inline-block;vertical-align:middle"><path d="M4 1H30M17 1V47M4 47H30" stroke="#ff5a0a" stroke-width="2.500" fill="none"/></svg> 48'), side = add('size', '<svg width="20" height="26" style="margin-bottom:2px"><path d="M1 2V24M19 2V24M1 13H19" stroke="#ff5a0a" stroke-width="2.500" fill="none"/></svg>20');
const logoMark = add('', mark, 'margin:-100px 0 0 -100px;width:200px');
const hand = add('hand', '<svg width="30" height="32" viewBox="0 0 30 32"><path d="M2 2L27 13L15 17L10 29Z" fill="#15171a" stroke="#fff" stroke-width="2"/></svg><b>Chiheb</b>');
const PATH = [[.2, 660, 640], [1, 300, 260], [1.6, 640, 330], [1.95, 420, 350], [2.35, 270, 400], [2.62, 655, 80], [2.88, 640, 330], [3.35, 560, 330], [3.75, 590, 610], [4.2, 330, 420], [4.55, 640, 470], [4.85, 590, 540], [5.2, 700, 430], [5.62, 250, 590], [6, 260, 600]];

let vw, vh, q = -1, id = 0, on = false, prev = 0, mx = 0, my = 0, tx = 0, ty = 0, now_ = -1, tall;
function layout() {
  vw = room.clientWidth; vh = innerHeight && room.clientHeight; tall = vw <= vh; let s, x, y;
  if (plain) { s = Math.min(1, room.querySelector('.say').clientWidth / 800); table.style.height = 760 * s + 'px'; x = 0; y = 20; }
  else if (tall) { s = Math.min((vw - 44) / 760, vh * .47 / 680); x = (vw - 760 * s) / 2; y = Math.max(120, vh * .25); }
  else { s = Math.min(vh * .73 / 680, vw * .56 / 760); x = vw - 760 * s - vw * .055; y = (vh - 680 * s) * .46; }
  table.style.transform = `translate(${x}px,${y}px) scale(${s})`; wake();
}
function draw(u) {
  // 1 notes fall on the board, then fold into one dot
  notes.forEach((n, i) => { const a = .04 + i * .16, inn = ss(a, a + .28, u), go = ss(1.68 + i * .03, 1.9 + i * .03, u); put(n.e, mix(n.x, 254, go), mix(n.y, 262, go), mix(330, 26 + i * 7, inn) + go * 30, mix(1, .06, go), n.r + (1 - inn) * 14 + go * 60, Math.min(ss(a, a + .12, u), 1 - ss(1.92, 1.98, u))); });
  put(dot, 380, 340, 40, pop(1.88, 2.06, u) * (1 - ss(2.1, 2.22, u)), 0, u > 1.86 ? 1 : 0);
  // 2 four sketches, one is chosen
  sketches.forEach((s, i) => { const k = ss(2.1, 2.34 + i * .03, u), best = i === 1, m = best ? ss(2.96, 3.24, u) : 0; put(s.e, mix(mix(380, s.x, k), 380, m), mix(mix(340, s.y, k), 272, m), 14 + m * 30, mix(.4 + .6 * k, 2, m), 0, Math.min(ss(2.08, 2.16, u), 1 - (best ? ss(3.08, 3.24, u) : ss(2.88, 3.02, u)))); s.p.style.strokeDashoffset = 1 - ss(2.2 + i * .05, 2.55 + i * .05, u); });
  put(loop, 560, 190, 30, 1, 0, u > 2.62 ? 1 - ss(2.92, 3.02, u) : 0); loopP.style.strokeDashoffset = 1 - ss(2.62, 2.86, u);
  // 3 the exact drawing; the same mark then travels into the screen
  const c = ss(2.96, 3.24, u), f = ss(4.02, 4.32, u);
  put(logoMark, mix(mix(560, 380, c), 544, f), mix(mix(190, 272, c), 246, f), mix(30, 72, f) + Math.sin(f * Math.PI) * 90, mix(mix(1, 2, c), .74, f), 0, ss(3.1, 3.26, u));
  put(guides, 380, 272, 36, 1, 0, u > 3.2 ? 1 - ss(3.92, 4.04, u) : 0); guideP.forEach((p, i) => p.style.strokeDashoffset = 1 - ss(3.22 + i * .035, 3.5 + i * .035, u));
  swatches.forEach((s, i) => put(s, 134 + i * 128, 536 + ss(3.92, 4.06, u) * 60, 30, pop(3.5 + i * .06, 3.68 + i * .06, u), 0, u > 3.5 ? 1 - ss(3.92, 4.06, u) : 0));
  // 4 a screen and a card, first grey, then in colour
  const p = ss(4.02, 4.36, u), n = ss(4.12, 4.44, u), up = ss(4.98, 5.2, u);
  put(phone, 422, mix(280, 86, p), mix(160, 52, p), 1, (1 - p) * 8, ss(4.02, 4.14, u)); full.style.clipPath = `circle(${ss(4.52, 4.82, u) * 125}% at 50% 86%)`;
  put(card, mix(-120, 66, n), mix(250, 84, up), mix(190, 44, n), 1, mix(mix(-22, -6, n), 0, up), ss(4.12, 4.24, u));
  // 5 sizes and files
  files.forEach((e, i) => { const k = ss(5.14 + i * .08, 5.34 + i * .08, u); put(e, mix(20, 66, k), 286 + i * 74, 34 + (1 - k) * 60, 1, 0, k); });
  put(ready, 66, 532, 60, pop(5.52, 5.7, u), 0, u > 5.52 ? 1 : 0);
  put(tall48, 676, 498, 54, 1, 0, ss(5.2, 5.32, u)); put(side, 430, 606, 54, 1, 0, ss(5.28, 5.4, u));
  let i = 0; while (i < PATH.length - 2 && u > PATH[i + 1][0]) i++; const A = PATH[i], B = PATH[i + 1], k = ss(A[0], B[0], u); put(hand, mix(A[1], B[1], k), mix(A[2], B[2], k), 130, 1, 0, 1);
}
function frame(now) {
  id = 0; const dt = Math.min(.05, (now - prev) / 1000 || .016); prev = now;
  if (plain) { sheet.style.transform = 'none'; draw(5.95); return; }
  mx = mix(mx, tx, 1 - Math.exp(-dt * 5)); my = mix(my, ty, 1 - Math.exp(-dt * 5));
  const b = sec.getBoundingClientRect(), raw = -b.top / (b.height - vh), t = clamp(raw); q = q < 0 ? t : mix(q, t, 1 - Math.exp(-dt * 10)); if (Math.abs(q - t) < .00005) q = t;
  const T = now / 1000, u = q * N, rise = clamp(-b.top / vh + 1);   // rise: the board stands up while the section comes in
  const w = tall ? .55 : 1; sheet.style.transform = `translateY(${Math.sin(T * .8) * 6 + (1 - rise) * 120}px) rotateX(${(7 + (1 - rise) * 38) * w - my * 4}deg) rotateY(${(-15 + ss(0, N, u) * 9) * w + mx * 6}deg) rotateZ(${.8 * w}deg)`;
  draw(u);
  says.forEach((el, i) => { const inn = i ? ss(i - .06, i + .14, u) : 1, out = i < N - 1 ? ss(i + .84, i + .98, u) : 0, o = inn * (1 - out); el.style.opacity = o; el.style.visibility = o > .01 ? 'visible' : 'hidden'; el.style.transform = `translateY(${(1 - inn) * 46 - out * 46}px)`; });
  big.forEach((el, i) => { const inn = i ? ss(i - .14, i + .16, u) : 1, out = i < N - 1 ? ss(i + .8, i + 1.1, u) : 0, o = inn * (1 - out); el.style.opacity = o; el.style.visibility = o > .01 ? 'visible' : 'hidden'; el.style.transform = `translateX(${(1 - inn) * vw * .2 - out * vw * .2 - mx * 7}px)`; });
  const k = Math.min(N - 1, Math.floor(u + .04)); if (k !== now_) { now_ = k; tabs.forEach((b, i) => i === k - 1 ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')); }
  if (on && !document.hidden) wake();
}
function wake() { if (!id) id = requestAnimationFrame(frame); }
new IntersectionObserver(e => { on = e[0].isIntersecting; if (on) wake(); }).observe(sec);
addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
addEventListener('resize', layout); document.addEventListener('visibilitychange', () => { if (on) wake(); });
layout();
}
