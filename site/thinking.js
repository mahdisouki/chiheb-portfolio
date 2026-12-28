/* Design thinking: a map on the floor. The user (orange) travels it, and the UX tools stand up at each stop. */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const spring = (a, b, x) => { const t = clamp((x - a) / (b - a)) - 1; return 1 + 2.1 * t * t * t + 1.1 * t * t; };   // stands up a little too far, then settles
const sec = $('#thinking'), room = $('#field'), world = $('#world'), legs = $$('#field .leg'), words = $('#uxwords'), jump = $('#uxjump');
const plain = document.documentElement.classList.contains('plain'), STAGES = ['Empathise', 'Define', 'Ideate', 'Prototype', 'Test'], N = 6, GAP = 1150, TILT = 56;

words.innerHTML = ['User first', ...STAGES].map(n => { const w = word(n); return `<svg viewBox="0 196 ${w.width} 444" preserveAspectRatio="xMinYMin meet"><g fill="none" stroke="url(#wg)" stroke-width="64" stroke-linejoin="round">${w.paths}</g></svg>`; }).join('');
const big = [...words.children];
jump.innerHTML = STAGES.map(n => `<button>${n}</button>`).join(''); const tabs = [...jump.children];
const track = $('#track');
tabs.forEach((b, i) => b.onclick = () => scrollTo({ top: track.offsetTop + (track.offsetHeight - room.clientHeight) * __film.map((i + 1.6) / N), behavior: 'smooth' }));

if (!plain) {
const add = (cls, html = '', style = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; e.style.cssText = style; world.append(e); return e; };
const grid = add('grid'), sy = i => i % 2 ? 90 : 0;
// the road: one drawing per stretch, so only the one being travelled is redrawn
const road = Array.from({ length: N - 1 }, (_, i) => {
  const d = `M0 ${sy(i)}C${GAP / 2} ${sy(i)} ${GAP / 2} ${sy(i + 1)} ${GAP} ${sy(i + 1)}`, e = add('', `<svg width="${GAP}" height="120"><path d="${d}" fill="none" stroke="#fff" stroke-width="34" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#15171a" stroke-width="5" stroke-dasharray="4 22" stroke-linecap="round"/><path d="${d}" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="1" fill="none" stroke="#ff5a0a" stroke-width="16"/></svg>`);
  e.style.transform = `translate3d(${i * GAP}px,0,1px)`; return { p: e.querySelectorAll('path')[2], v: -1 };
});
const stops = Array.from({ length: N }, (_, i) => { const e = add('stop'); e.style.transform = `translate3d(${i * GAP}px,${sy(i)}px,2px)`; return e; });
const cards = [];
const stand = (stop, x, y, w, h, cls, html, at) => { const s = add(w > 60 ? 'shade' : '', '', `width:${w * 1.12}px;height:90px;margin:-45px 0 0 ${-w * .56}px`), e = add('prop ' + cls, html, `width:${w}px;height:${h}px;margin:${-h}px 0 0 ${-w / 2}px`); cards.push({ e, s, X: stop * GAP + x, Y: sy(stop) + y, a: stop ? stop - .16 + at : at - .9, stop, k: -1 }); return e; };

// 0 the five stages, like dominoes
const ICON = ['<path d="M22 38C6 27 4 18 8 12S20 8 22 15C24 8 32 6 36 12S38 27 22 38Z"/>','<circle cx="22" cy="22" r="16"/><circle cx="22" cy="22" r="6"/>','<path d="M15 30C8 24 8 6 22 6S36 24 29 30ZM16 38H28"/>','<rect x="11" y="4" width="22" height="36" rx="5"/><path d="M19 33H25"/>','<path d="M6 23L17 34L38 10"/>'];
STAGES.forEach((n, i) => stand(0, -306 + i * 153, -330 + i * 48, 172, 186, i % 2 ? 'k' : '', `<svg width="58" height="58" viewBox="0 0 44 44" fill="none" stroke="${i % 2 ? '#ff5a0a' : '#15171a'}" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round">${ICON[i]}</svg><h3 style="margin-top:42px;font-size:25px">${n}</h3>`, .1 + i * .1));
// 1 who is it for
stand(1, -245, -150, 260, 350, 'k', '<svg width="212" height="126" viewBox="0 12 212 126" style="overflow:hidden;border-radius:12px"><rect width="212" height="150" rx="12" fill="#2b2e33"/><path d="M50 150C50 112 78 100 106 100S162 112 162 150Z" fill="#ff5a0a"/><circle cx="106" cy="66" r="31" fill="#eef0f2"/><path d="M73 66C70 30 90 24 108 26C136 26 144 44 139 70C134 52 122 48 106 47C92 47 78 50 73 66Z" fill="#08090a"/></svg><h3 style="margin-top:14px">Sara, office worker</h3><p style="margin:8px 0 0;font-size:20px;color:#c9ced3">Example persona. She wants a coffee before work, with no waiting.</p>', 0);
stand(1, 135, -210, 450, 372, '', '<h3>Empathy map</h3><div class="four"><div><b>Says</b>“I have five minutes.”</div><div><b>Thinks</b>“Is it open now?”</div><div><b>Does</b>Looks at three apps, then walks in.</div><div><b>Feels</b>In a hurry, a little lost.</div></div>', .12);
// 2 where it hurts
const JX = [70, 205, 340, 475, 610], JY = [96, 132, 226, 176, 78];
const jc = stand(2, 0, -190, 700, 390, '', `<h3>User journey map</h3><svg width="680" height="330" viewBox="0 0 680 330" style="position:absolute;left:10px;top:52px;font-size:20px" fill="#15171a"><path d="M20 160H660" stroke="#c9ced3" stroke-width="2" stroke-dasharray="3 8"/><path class="mood" pathLength="1" stroke-dasharray="1" d="M70 96C120 96 155 116 205 132S290 226 340 226S425 200 475 176S560 78 610 78" fill="none" stroke="#15171a" stroke-width="6" stroke-linecap="round"/>${JX.map((x, i) => `<circle cx="${x}" cy="${JY[i]}" r="${i === 2 ? 17 : 10}" fill="${i === 2 ? '#ff5a0a' : '#15171a'}"/>`).join('')}<g text-anchor="middle">${['Find', 'Choose', 'Pay', 'Wait', 'Collect'].map((t, i) => `<text x="${JX[i]}" y="290">${t}</text>`).join('')}</g><g font-size="19" fill="#54595f" text-anchor="middle"><text x="205" y="104">many options</text><text x="424" y="158">no news</text><text x="596" y="50">happy</text></g></svg>`, 0), mood = jc.querySelector('.mood');
stand(2, -215, -40, 290, 96, 'o', '<h3 style="font-size:24px">She must make an account to pay</h3>', .34);
// 3 the shortest path
const box = (x, y, t, f = '#fff', c = '#15171a', w = 120) => `<rect x="${x}" y="${y}" width="${w}" height="58" rx="12" fill="${f}"/><text x="${x + w / 2}" y="${y + 36}" fill="${c}" text-anchor="middle">${t}</text>`;
const fc = stand(3, 20, -210, 700, 322, 'k', `<h3>User flow</h3><svg width="700" height="310" viewBox="0 0 700 310" style="position:absolute;left:0;top:62px;font-size:21px"><g fill="none" stroke="#7b8188" stroke-width="3" stroke-dasharray="4 8"><path d="M320 88V200H380"/><path d="M540 200H590V120"/></g><path class="way" pathLength="1" stroke-dasharray="1" d="M80 88H620" fill="none" stroke="#ff5a0a" stroke-width="7"/>${box(28, 59, 'Home')}${box(204, 59, 'Menu', '#fff', '#15171a', 130)}${box(388, 59, 'Pay')}${box(556, 59, 'Done', '#ff5a0a')}${box(368, 171, 'Make account', '#2b2e33', '#c9ced3', 176)}<path d="M360 200H552" stroke="#ff5a0a" stroke-width="4"/></svg>`, 0), way = fc.querySelector('.way');
stand(3, -205, -40, 300, 118, 'o', '<h3 style="font-size:24px">How can she order in less than one minute?</h3>', .3);
// 4 screens people can tap
const row = (y, t, on) => `<div class="row${on ? ' on' : ''}" style="top:${y}px"><i></i>${t}</div>`;
[['<b style="top:22px;font-weight:500;font-size:24px">Menu</b>' + row(66, 'Espresso') + row(124, 'Latte', 1) + row(182, 'Filter') + '<div class="btn">Choose</div>', -230], ['<b style="top:22px;font-weight:500;font-size:24px">Latte</b><svg style="top:70px" width="130" height="150" viewBox="0 0 130 150"><path d="M22 26H108L98 146H32Z" fill="#fff"/><path d="M16 12H114V28H16Z" fill="#15171a"/><path d="M26 66H104L100 110H30Z" fill="#ff5a0a"/></svg><div class="btn">Pay</div>', 0], ['<svg style="top:66px;left:29px" width="100" height="100" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#15171a"/><path d="M28 52L44 68L74 34" fill="none" stroke="#ff5a0a" stroke-width="9"/></svg><b style="top:190px;font-weight:500;font-size:24px;text-align:center">Ready soon</b><div class="btn" style="background:#15171a;color:#fff">Map</div>', 230]].forEach(([h, x], i) => stand(4, x, -190 + i * 25, 172, 340, 'bare', `<div class="ph"><div>${h}</div></div>`, i * .12));
[-115, 115].forEach((x, i) => stand(4, x, -150 + i * 25, 50, 200, 'bare', '<svg width="50" height="40" viewBox="0 0 50 40"><path d="M2 20H44M30 6L45 20L30 34" fill="none" stroke="#ff5a0a" stroke-width="6"/></svg>', .4 + i * .08));
// 5 try it, learn, go again
const tick = '<svg width="26" height="26" viewBox="0 0 26 26" style="flex:none"><path d="M4 14L11 21L23 6" fill="none" stroke="#15171a" stroke-width="4"/></svg>';
stand(5, -195, -190, 360, 372, '', `<h3>Usability test</h3>${['Find a coffee', 'Pay for it', 'Know where to collect it'].map((t, i) => `<div style="display:flex;gap:12px;align-items:center;height:54px;border-bottom:2px solid #eef0f2;${i ? '' : 'margin-top:12px'}">${i < 2 ? tick : '<i style="flex:none;width:20px;height:20px;margin:0 3px;border-radius:50%;background:#ff5a0a"></i>'}${t}</div>`).join('')}<div style="margin-top:20px;background:#ff5a0a;border-radius:12px;padding:15px 16px">“Where do I go now?”<br>Fix this, then test again</div>`, 0);
const P5 = (r, i) => { const a = (i * 72 - 90) * Math.PI / 180; return [180 + r * Math.cos(a), 180 + r * Math.sin(a)]; };
const lc = stand(5, 195, -150, 360, 372, 'k', `<svg width="360" height="360" viewBox="0 0 360 360" style="position:absolute;left:0;top:6px;font-size:20px"><circle cx="180" cy="180" r="98" fill="none" stroke="#3a3e44" stroke-width="8"/><circle class="turn" cx="180" cy="180" r="98" pathLength="1" stroke-dasharray="1" fill="none" stroke="#ff5a0a" stroke-width="8" transform="rotate(-90 180 180)"/>${STAGES.map((n, i) => { const [x, y] = P5(98, i), t = [[180, 52, 'middle'], [306, 128, 'middle'], [272, 304, 'middle'], [92, 304, 'middle'], [56, 128, 'middle']][i]; return `<circle cx="${x}" cy="${y}" r="15" fill="#fff"/><text x="${t[0]}" y="${t[1]}" text-anchor="${t[2]}" fill="#fff">${n}</text>`; }).join('')}<text x="180" y="176" text-anchor="middle" fill="#fff" font-size="23">Then</text><text x="180" y="203" text-anchor="middle" fill="#fff" font-size="23">again</text></svg>`, .14), turn = lc.querySelector('.turn');

const ballShade = add('shade', '', 'width:130px;height:90px;margin:-45px 0 0 -65px'), ball = add('ball', '<div class="tag">Your user</div>', 'margin:-84px 0 0 -42px');
let vw, vh, tall, sc, fx, fy, S = { q: 0, come: 0, leave: 0 }, id = 0, on = false, prev = 0, mx = 0, my = 0, tx = 0, ty = 0, now_ = -1;
function layout() {
  vw = room.clientWidth; vh = innerHeight && room.clientHeight; tall = vw <= vh;
  sc = tall ? Math.min((vw - 28) / 760, vh * .5 / 560) : Math.min(vh / (vh < 500 ? 1010 : 860), vw * .56 / 790); fx = tall ? vw / 2 : vw * .685; fy = tall ? vh * .61 : vh * (vh < 500 ? .69 : .665);
  $('#cam').style.perspectiveOrigin = `${fx}px ${vh * .42}px`; wake();
}
function draw(u, T) {
  // travel between stops, then rest there
  let i = clamp(Math.floor(u + .34), 0, N - 1), go = i ? ss(i - .34, i + .06, u) : 0; const from = Math.max(0, i - 1);
  const t = go, x = i ? from * GAP + GAP * (1.5 * t * (1 - t) * (1 - t) + 1.5 * t * t * (1 - t) + t * t * t) : 0, y = i ? mix(sy(from), sy(i), t * t * (3 - 2 * t)) : 0;
  const rest = 1 - Math.sin(Math.PI * clamp(go)), cx = x, hop = Math.abs(Math.sin(T * 1.7)) * 12 * rest;
  const rx = TILT - my * 2.5, rz = mx * 3;
  world.style.transform = `translate(${fx}px,${fy}px) scale(${sc}) rotateX(${rx}deg) rotateZ(${rz}deg) translate(${-cx}px,${-y * .5}px)`;
  grid.style.transform = `translate3d(${Math.round(cx / 100) * 100}px,0,0)`;
  road.forEach((r, k) => { const v = k < i - 1 ? 1 : k === i - 1 ? go : 0; if (v !== r.v) { r.v = v; r.p.style.strokeDashoffset = 1 - v; r.p.style.opacity = v ? 1 : 0; } });
  stops.forEach((e, k) => { e.style.visibility = Math.abs(k * GAP - cx) < 1900 ? 'visible' : 'hidden'; });
  cards.forEach(c => {
    const up = spring(c.a, c.a + .3, u) * (1 - ss(c.stop + .78, c.stop + 1, c.stop === N - 1 ? 0 : u)), near = Math.abs(c.stop * GAP - cx) < 1500 && up > .004; c.e.style.visibility = c.s.style.visibility = near ? 'visible' : 'hidden'; if (!near) return;
    c.e.style.transform = `translate3d(${c.X}px,${c.Y}px,3px) rotateX(${-(rx) * up}deg)`; c.e.style.opacity = clamp(up * 4); c.s.style.transform = `translate3d(${c.X}px,${c.Y + 8}px,2px)`; c.s.style.opacity = clamp(up);
  });
  mood.style.strokeDashoffset = 1 - ss(2.02, 2.4, u); way.style.strokeDashoffset = 1 - ss(3.05, 3.4, u); turn.style.strokeDashoffset = 1 - ss(5.1, 5.75, u);
  ball.style.transform = `translate3d(${x}px,${y}px,${4 + hop}px) rotateX(${-rx}deg)`; ballShade.style.transform = `translate3d(${x}px,${y + 6}px,3px) scale(${1 - hop * .012})`;
}
function frame(now) {
  id = 0; const dt = Math.min(.05, (now - prev) / 1000 || .016); prev = now; mx = mix(mx, tx, 1 - Math.exp(-dt * 5)); my = mix(my, ty, 1 - Math.exp(-dt * 5));
  const q = S.q, u = q * N; draw(q > 0 ? u : (ss(.35, 1, S.come) - 1) * .9, now / 1000);
  legs.forEach((el, i) => { const inn = i ? ss(i - .06, i + .14, u) : 1, out = i < N - 1 ? ss(i + .8, i + .96, u) : 0, o = inn * (1 - out); el.style.opacity = o; el.style.visibility = o > .01 ? 'visible' : 'hidden'; el.style.transform = `translateY(${(1 - inn) * 46 - out * 46}px)`; });
  big.forEach((el, i) => { const inn = i ? ss(i - .14, i + .16, u) : 1, out = i < N - 1 ? ss(i + .74, i + 1, u) : 0, o = inn * (1 - out); el.style.opacity = o; el.style.visibility = o > .01 ? 'visible' : 'hidden'; el.style.transform = `translateX(${(1 - inn) * vw * .2 - out * vw * .2 - mx * 7}px)`; });
  const k = Math.min(N - 1, Math.floor(u + .04)); if (k !== now_) { now_ = k; tabs.forEach((b, i) => i === k - 1 ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')); }
  if (on && !document.hidden) wake();
}
function wake() { if (!id) id = requestAnimationFrame(frame); }
// scene.js says where we are: it arrives behind the words DESIGN THINKING, then it opens up to the projects
window.uxSync = s => {
  S = s; const o = ss(.3, .8, s.come) * (1 - s.leave); on = o > 0; sec.style.visibility = on ? 'visible' : 'hidden'; sec.style.opacity = o;
  sec.style.transform = s.leave ? `scale(${1 + s.leave * .35})` : s.come < 1 ? `scale(${.86 + .14 * ss(.2, 1, s.come)})` : 'none'; jump.style.pointerEvents = s.come > .9 && !s.leave ? 'auto' : 'none'; if (on) wake();
};
addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
addEventListener('resize', layout); document.addEventListener('visibilitychange', () => { if (on) wake(); });
layout();
}
}
