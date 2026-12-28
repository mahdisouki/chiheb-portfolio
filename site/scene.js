/* Portrait, machine underneath, flight into the lens, projects inside. Coordinates: the hero picture is a 2880 x 1620 board. */
{
const $ = s => document.querySelector(s), root = document.documentElement;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const stage = $('#stage'), track = $('#track'), cv = $('#gl'), word = $('#word'), inside = $('#inside'), intro = $('#intro'), flip = $('#flip'), nav = $('nav'), title = $('#inside h2');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, touch = matchMedia('(hover:none)').matches;
const BOX = [760, 270, 1600, 1350], LENS = LAYERS.lens, LEFT = LAYERS.lensLeft, HEADX = 1440;
const cen = LENS.reduce((a, p) => [a[0] + p[0] / LENS.length, a[1] + p[1] / LENS.length], [0, 0]);
const spot = el => el.addEventListener('pointermove', e => { const b = el.getBoundingClientRect(); el.style.setProperty('--x', (e.clientX - b.left) / b.width * 100 + '%'); el.style.setProperty('--y', (e.clientY - b.top) / b.height * 100 + '%'); }, { passive: true });

/* ---------- projects ---------- */
// each picture also exists in the hero's light: greys, and orange where the project's own accent was
const shade = window.shade = function (src, p) {
  const o = document.createElement('canvas'), c = o.getContext('2d'); o.width = src.width; o.height = src.height;
  const paint = () => { c.drawImage(src, 0, 0); let im; try { im = c.getImageData(0, 0, o.width, o.height); } catch { return; } const d = im.data, n = parseInt(p.accent.slice(1), 16), a = [n >> 16, n >> 8 & 255, n & 255], vivid = p.hot || Math.max(...a) > 150;
  for (let i = 0; i < d.length; i += 4) {
    const l = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255, g = 11 + 205 * Math.pow(l, 1.7) * .86, q = vivid ? Math.max(0, 1 - Math.hypot(d[i] - a[0], d[i + 1] - a[1], d[i + 2] - a[2]) / 130) : 0;
    d[i] = g + (255 - g) * q; d[i + 1] = g * 1.01 + (92 - g) * q; d[i + 2] = g * 1.03 + (12 - g) * q;
  }
  c.putImageData(im, 0, 0); };
  paint(); src.ready?.then(paint); return o;
};
const cards = PROJECTS.map((p, i) => {
  const b = document.createElement('button'); b.className = 'card'; const art = document.createElement('span'), hue = drawPoster(p, i, 1100); art.className = 'art'; hue.className = 'hue'; art.append(shade(hue, p), hue); b.append(art); spot(art);
  b.insertAdjacentHTML('beforeend', `<b>${p.name}</b><span>${p.kind}</span>`); b.setAttribute('aria-label', `${p.name}, ${p.kind}. Open the project`);
  b.onclick = e => openCase(i, e); inside.append(b); return b;
});

/* ---------- contact ---------- */
$('#mail').textContent = ME.email; $('#mail').href = 'mailto:' + ME.email;
$('#copy').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(ME.email); b.textContent = 'Copied'; } catch { getSelection().selectAllChildren($('#mail')); b.textContent = 'Selected, now copy it'; } setTimeout(() => b.textContent = 'Copy the address', 2200); };

/* ---------- drawing ---------- */
const VS = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;v.y=1.-v.y;gl_Position=vec4(a,0.,1.);}';
const FS = `precision highp float;varying vec2 v;uniform sampler2D me,bot,aux,trail;uniform vec2 res,off,mouse,ctr;uniform float k,t,portal,full,all,reveal,par,sh;uniform vec2 L[${LENS.length}],L2[${LEFT.length}];
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float lens(vec2 p){float d=1e9,s=1.;vec2 a=L[${LENS.length - 1}];for(int i=0;i<${LENS.length};i++){vec2 b=L[i],e=a-b,w=p-b;vec2 q=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(q,q));bvec3 c=bvec3(p.y>=b.y,p.y<a.y,e.x*w.y>e.y*w.x);if(all_(c)||none_(c))s=-s;a=b;}return s*sqrt(d);}
float lens2(vec2 p){float d=1e9,s=1.;vec2 a=L2[${LEFT.length - 1}];for(int i=0;i<${LEFT.length};i++){vec2 b=L2[i],e=a-b,w=p-b;vec2 q=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(q,q));bvec3 c=bvec3(p.y>=b.y,p.y<a.y,e.x*w.y>e.y*w.x);if(all_(c)||none_(c))s=-s;a=b;}return s*sqrt(d);}
void main(){
 vec2 px=v*res,q=(px-off)/k;                                   // board coordinates
 vec2 u0=(q-vec2(${BOX[0]}.,${BOX[1]}.))/vec2(${BOX[2]}.,${BOX[3]}.);
 vec4 ax=texture2D(aux,clamp(u0,0.,1.));
 vec2 sft=mouse*par*(ax.r-.25);vec2 q1=q-sft;vec2 u=(q1-vec2(${BOX[0]}.,${BOX[1]}.))/vec2(${BOX[2]}.,${BOX[3]}.);
 vec4 A=texture2D(me,u),B=texture2D(bot,u);
 float in_=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*smoothstep(1.002,1.,u.y);A*=in_;B*=in_;
 // what the pointer has uncovered, with a liquid edge
 vec2 w=v*vec2(res.x/res.y,1.);float nz=(n(w*7.+t*.35)-.5)*.16+(n(w*19.-t*.5)-.5)*.07;
 vec2 face=(q-ctr)/vec2(760.,900.);float grow=1.75*all-length(face)+nz*.9;
 float f=max(texture2D(trail,v).r*reveal+nz*step(.02,texture2D(trail,v).r)-.42,(all>.002)?grow*1.2:-1.);
 float m=smoothstep(-.012,.012,f);vec4 c=mix(A,B,m);
 float rim=exp(-abs(f)*46.)*max(A.a,B.a)*step(-.4,f);
 c.rgb+=vec3(1.,.36,.05)*rim*.95*(1.-portal);
 // light leaving the glasses
 float gl=ax.g*(1.-portal)*(.92+.08*sin(t*1.7));c.rgb+=vec3(1.,.34,.03)*gl*.30*(1.-c.rgb);c.a=max(c.a,gl*.18);
 // the lens turns from glass to a doorway
 if(portal>0.){vec2 lp=q-mouse*par*.62;float d=min(lens(lp),lens2(lp));float in2=smoothstep(.7/k,-.7/k,d);float edge=exp(min(d,0.)/9.)*(1.-full);
  vec3 o=mix(vec3(1.,.353,.039),vec3(1.,.62,.16),edge*.8);c=mix(c,vec4(o,1.),in2*portal);
  float ring=exp(-abs(d)/1.6)*(1.-full)*portal;c.rgb+=vec3(1.,.5,.12)*ring*.6;}
 c=mix(c,vec4(1.,.353,.039,1.),full);
 gl_FragColor=vec4(min(c.rgb,1.),clamp(c.a,0.,1.));}`.replaceAll('all_(c)', '(c.x&&c.y&&c.z)').replaceAll('none_(c)', '(!c.x&&!c.y&&!c.z)');
let gl, U = {}, ready = 0;
const tc = document.createElement('canvas'), tx = tc.getContext('2d', { willReadFrequently: true }); tc.width = 256; tc.height = 160;
function setup() {
  gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return false;
  const pr = gl.createProgram();
  for (const [ty, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(o)); return false; } gl.attachShader(pr, o); }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(pr)); return false; }
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  for (const n of ['me', 'bot', 'aux', 'trail', 'res', 'off', 'mouse', 'ctr', 'k', 't', 'portal', 'full', 'all', 'reveal', 'par', 'L', 'L2']) U[n] = gl.getUniformLocation(pr, n);
  gl.uniform2fv(U.L, new Float32Array(LENS.flat())); gl.uniform2fv(U.L2, new Float32Array(LEFT.flat())); gl.uniform2f(U.ctr, 1440, 900);
  ['me', 'bot', 'aux', 'trail'].forEach((n, i) => {
    gl.uniform1i(U[n], i); const tex = gl.createTexture(), put = src => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, i < 2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); };
    if (n === 'trail') { put(tc); return; }
    const im = new Image(); im.onload = () => { put(im); if (++ready === 3) { t0 = performance.now(); wake(); } }; im.src = LAYERS[n];
  });
  return true;
}
/* ---------- layout ---------- */
let vw, vh, k0, ox, oy, zEnd, L0, dpr, wk;
function layout() {
  vw = stage.clientWidth; vh = innerHeight && !plain ? stage.clientHeight : innerHeight; const tall = vw <= vh;
  // the name: one word on each side of his head on wide screens, closer together on phones
  const NAME = [1124, 1336], gapU = tall ? 130 : 2986 - 2460, span = NAME[0] + NAME[1] + gapU; word.setAttribute('viewBox', `0 196 ${span} 444`); $('#second').setAttribute('transform', `translate(${NAME[0] + gapU} 0)`);
  const pad = parseFloat(getComputedStyle(nav).left); wk = vw - pad * 2;
  k0 = tall ? Math.min(vh / 1700, vw / 700) : vh / 1620; let cx = tall ? vw / 2 : pad + wk * (NAME[0] + gapU / 2) / span - 19 * k0;
  if (!tall) { const need = intro.querySelector('h1').getBoundingClientRect().width + parseFloat(getComputedStyle(root).fontSize) * 4.5; cx += clamp(need - (cx + (930 - HEADX) * k0), 0, vw * .2); }
  ox = cx - HEADX * k0; oy = vh - 1620 * k0; L0 = [ox + cen[0] * k0, oy + cen[1] * k0];
  zEnd = Math.max(vw / 132, vh / 118) / k0;
  dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr); if (gl) gl.viewport(0, 0, cv.width, cv.height);
  word.style.width = wk + 'px';
  const wh = wk * 444 / span, headTop = oy + 292 * k0; word._x = pad; word._y = tall ? Math.max(78, headTop - wh * 1.04) : clamp(headTop - wh * .30, 78, 200);
  wake();
}
/* ---------- pointer ---------- */
let mx = 0, my = 0, tmx = 0, tmy = 0, P = null, Q = null, lastMove = -1e9, t0 = 0, allV = 0, allT = 0;
function stamp(x, y, r, a) { const X = x / vw * 256, Y = y / vh * 160, R = r / vh * 160; tx.save(); tx.translate(X, Y); tx.scale(256 / vw * vh / 160, 1); const g = tx.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(.45, `rgba(255,255,255,${a * .75})`); g.addColorStop(1, 'rgba(255,255,255,0)'); tx.fillStyle = g; tx.beginPath(); tx.arc(0, 0, R, 0, 7); tx.fill(); tx.restore(); }
const move = e => { const r = stage.getBoundingClientRect(); P = [e.clientX - r.left, e.clientY - r.top]; lastMove = performance.now(); tmx = P[0] / vw * 2 - 1; tmy = P[1] / vh * 2 - 1; wake(); };
stage.addEventListener('pointermove', move, { passive: true }); stage.addEventListener('pointerdown', move, { passive: true });
stage.addEventListener('pointerleave', () => { P = null; tmx = tmy = 0; });
flip.onclick = () => { allT = allT ? 0 : 1; flip.setAttribute('aria-pressed', !!allT); flip.textContent = allT ? 'Back to me' : 'Show the machine'; wake(); };

/* ---------- the word in the lens ---------- */
// Each letter is drawn by a glowing tip, one after the other. It starts only when the glass is close, and undoes itself on the way back.
{ // DESIGN over THINKING, both lines the same width
  const [a, b] = ['Design', 'Thinking'].map(t => window.lettering(t)), k = b.width / a.width, h = 444 * k + 40; $('#lens').innerHTML = `<svg class="big" viewBox="0 0 ${b.width} ${h + 444}" aria-hidden="true"><g fill="none" stroke="url(#wk)" stroke-width="64" stroke-linejoin="round"><g transform="scale(${k}) translate(0 -196)">${a.paths}</g><g transform="translate(0 ${h - 196})">${b.paths}</g></g></svg>`;
}
const cut = sel => [...document.querySelectorAll(sel)].map(el => { const tip = el.cloneNode(); el.after(tip); for (const e of [el, tip]) e.setAttribute('pathLength', 1); tip.setAttribute('class', 'tip'); return { el, tip, x: el.getAttribute('transform').match(/[\d.]+/)[0] }; });
const makeWord = (letters, time) => { let write = 0; return (go, p, dt, T) => {
  write = clamp(write + (go ? dt / time : -dt / .5)); if (p > FLY + HOLD * .8) write = Math.max(write, ss(FLY + HOLD * .8, FLY + HOLD, p));
  letters.forEach((l, i) => {
    const a = i * .51 / (letters.length - 1), d = ss(a, a + .49, write), up = 1 - ss(a, a + .40, write), y = up * 90 + Math.sin(T * 1.5 - i * .75) * 9 * d;
    l.el.style.strokeDasharray = '1 2'; l.el.style.strokeDashoffset = 1 - d; l.el.style.visibility = d > .002 ? 'visible' : 'hidden';
    l.tip.style.strokeDasharray = '.07 3'; l.tip.style.strokeDashoffset = .07 - d * 1.0; l.tip.style.opacity = d > .002 && d < .995 ? Math.min(1, d * 12, (1 - d) * 9) : 0;
    for (const e of [l.el, l.tip]) e.setAttribute('transform', `translate(${l.x} ${y})`);
  });
}; };
const writeWord = makeWord(cut('#inside h2 path'), 1.7), writeLens = makeWord(cut('#lens path'), 2.1);
/* ---------- frame ---------- */
// The scroll has three parts: into the glasses, the design thinking map (thinking.js), then the projects.
const FLY = .2162, HOLD = .0468, SPAN = 916, LAND = (FLY + HOLD + .04) * SPAN, IN = LAND + 80, MAP = 680, ALL = IN + MAP + (1 - FLY) * SPAN;
const raw = p => (IN + MAP + (p - FLY) * SPAN) / ALL;   // place of a project in the whole scroll
let work = 0; let cam_ = 0, raf = 0, prev = 0, sp = 0, plain = false;
const target = () => { const r = track.getBoundingClientRect(); return clamp(-r.top / (r.height - vh)); };
function frame(now) {
  raf = 0; const dt = Math.min(.05, (now - prev) / 1000 || .016); prev = now;
  const tp = plain ? 0 : target(); sp = Math.abs(tp - sp) < .00004 || calm ? tp : mix(sp, tp, 1 - Math.exp(-dt * 11));
  const Y = sp * ALL, p = Math.min(Y, LAND) / SPAN, past = clamp((Y - LAND) / 80), w = work = Math.max(0, Y - IN - MAP) / SPAN, wp = FLY + w, f = clamp(p / FLY), z = Math.exp(Math.log(zEnd) * (f * f * (3 - 2 * f) * .35 + f * .65)), go = ss(0, .72, f);
  const lx = mix(L0[0], vw / 2, go), ly = mix(L0[1], vh / 2, go), k = k0 * z, offx = lx - cen[0] * k, offy = ly - cen[1] * k;
  const T = (now - t0) / 1000, hero = 1 - ss(.03, .3, f);
  mx = mix(mx, tmx, 1 - Math.exp(-dt * 5)); my = mix(my, tmy, 1 - Math.exp(-dt * 5)); allV = calm ? allT : mix(allV, allT, 1 - Math.exp(-dt * 2.6)); if (Math.abs(allV - allT) < .001) allV = allT;
  // trail: fades, follows the pointer, and shows itself once if nobody has moved yet
  tx.globalCompositeOperation = 'destination-out'; tx.fillStyle = `rgba(0,0,0,${Math.min(1, dt * 1.9 + .006)})`; tx.fillRect(0, 0, 256, 160); tx.globalCompositeOperation = 'source-over';
  let q = P && now - lastMove < 2600 ? P : null; const idle = !calm && ready > 2 && (touch ? now - lastMove > 2500 : lastMove < 0) && T > 1.1 && (touch || T < 6.6);
  if (idle) { const a = (T - 1.1) * 1.15, hx = ox + HEADX * k0, hy = oy + 760 * k0; q = [hx + Math.sin(a * 1.25 - 1.3) * 250 * k0, hy + Math.sin(a * .8 - .9) * 330 * k0]; }
  if (q && hero > 0) { const R = Math.min(vh * .135, vw * .17) , s = Q || q, d = Math.hypot(q[0] - s[0], q[1] - s[1]), nn = Math.min(14, 1 + Math.floor(d / (R * .22))); for (let i = 1; i <= nn; i++) stamp(mix(s[0], q[0], i / nn), mix(s[1], q[1], i / nn), R, .34); }
  Q = q; const out = plain ? 0 : ss(FLY + HOLD * .7, FLY + HOLD + .04, p); cv.style.opacity = 1 - out;
  const flat = f >= 1 && out >= 1;
  if (gl && ready > 2) cv.style.visibility = flat ? 'hidden' : 'visible';
  if (gl && ready > 2 && !flat) {
    gl.activeTexture(gl.TEXTURE3); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tc);
    gl.uniform2f(U.res, vw, vh); gl.uniform2f(U.off, offx, offy); gl.uniform1f(U.k, k); gl.uniform1f(U.t, T % 1000); gl.uniform2f(U.mouse, mx, my); gl.uniform1f(U.par, (calm ? 0 : 17) * (1 - go));
    gl.uniform1f(U.portal, ss(.10, .46, f)); gl.uniform1f(U.full, ss(.86, .99, f)); gl.uniform1f(U.all, allV); gl.uniform1f(U.reveal, hero); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // the name drifts back more slowly than he comes forward
  const wz = Math.pow(z, .55); word.style.transform = `translate(${mix(word._x, vw / 2 - (vw / 2 - word._x) * wz, ss(0, .2, f)) - mx * 7}px,${word._y - (wz - 1) * 150 - my * 4}px) scale(${wz})`; word.style.opacity = 1 - ss(.35, .7, f);
  if (!plain) {
    const o = 1 - ss(.02, .16, f); intro.style.opacity = flip.style.opacity = o; intro.style.visibility = flip.style.visibility = o ? 'visible' : 'hidden'; { const no = Math.max(1 - ss(.10, .24, f), ss(.9, 1, f)); nav.style.opacity = no; nav.style.visibility = no ? 'visible' : 'hidden'; }
    // the floating card leaves with the picture: it slides past you as you move in
    { const e = $('#show'), ex = e.offsetLeft + e.offsetWidth / 2, ey = e.offsetTop + e.offsetHeight / 2, eo = 1 - ss(.10, .34, f); e.style.opacity = eo; e.style.visibility = eo ? 'visible' : 'hidden'; e.style.transform = `translate(${(ex - L0[0]) * (z - 1) + lx - L0[0]}px,${(ey - L0[1]) * (z - 1) + ly - L0[1]}px) scale(${Math.pow(z, .8)})`; }
    // projects: a tiny world in the lens first, then the room you are in
    const s = z / zEnd, io = w ? 1 : 0; inside.style.visibility = io ? 'visible' : 'hidden'; inside.style.opacity = io; inside.style.pointerEvents = io ? 'auto' : 'none';
    // the words in the glass: written on the way in, then you pass through them and the map is there
    { const e = $('#lens'), o = ss(.12, .34, f) * (1 - ss(.1, .62, past)); e.style.opacity = o; e.style.visibility = o ? 'visible' : 'hidden'; e.style.transform = f < 1 ? `translate(${lx - vw / 2}px,${ly - vh / 2}px) scale(${s})` : `scale(${1 + past * past * 3})`; if (o) writeLens(f > .6, p, dt, T); }
    window.uxSync?.({ q: clamp((Y - IN) / MAP), come: past, leave: ss(0, .032, w) });
    const gap = 1050, cam = -700 + clamp((wp - FLY - HOLD) / (1 - FLY - HOLD)) * (gap * cards.length + 1230), tall = vw <= vh;
    writeWord(w > .012, wp, dt, T);
    title.style.transform = `translateZ(${cam + 500}px)`; title.style.opacity = 1 - ss(250, 760, cam + 500);
    cards.forEach((c, i) => {
      const zz = (cam_ = cam) - 1500 - i * gap, side = i % 2 ? 1 : -1, near = ss(-900, 300, zz), on = zz > -3600 && zz < 380;
      c.style.visibility = on && io ? 'visible' : 'hidden'; if (!on) return;
      c.style.pointerEvents = wp > FLY + HOLD + .029 && zz < 200 && zz > -2300 ? 'auto' : 'none'; const x = side * vw * (tall ? .04 : .17), y = tall ? side * vh * .17 : (i % 3 - 1) * vh * .06;
      c.style.transform = `translate(-50%,-50%) translate3d(${x - mx * 18}px,${y - my * 12}px,${zz}px) rotateY(${-side * (tall ? 5 : 13) * (1 - near * .4)}deg)`;
      c.style.opacity = ss(FLY + HOLD + .0144, FLY + HOLD + .054, wp) * (tall ? ss(-1700, -1000, zz) : ss(-3000, -1500, zz)) * (1 - ss(60, 380, zz)); c.style.zIndex = 50 - i; if (touch) c.classList.toggle('on', zz > -420);
    });
  }
  const r = track.getBoundingClientRect(), seen = r.bottom > 0 && !document.hidden;
  if (seen && (!flat || (!plain && w > 0 && cam_ < 300) || (!plain && !w && past < .7) || Math.abs(tp - sp) > 0 || Math.abs(tmx - mx) + Math.abs(tmy - my) > .002)) wake();
}
function wake() { if (!raf) raf = requestAnimationFrame(frame); }
// a long jump fades out and in, so nobody is thrown through everything in between
const jumpTo = (r, hash) => { const y = track.offsetTop + (track.offsetHeight - vh) * r; history.replaceState(null, '', hash); if (Math.abs(y - scrollY) < vh * 1.5) return scrollTo({ top: y, behavior: 'smooth' }); stage.style.transition = 'opacity .22s'; stage.style.opacity = 0; setTimeout(() => { scrollTo({ top: y, behavior: 'instant' }); sp = target(); wake(); requestAnimationFrame(() => { stage.style.opacity = 1; }); }, 230); };
const goWork = e => { if (plain) return; e?.preventDefault(); jumpTo(raw(FLY + HOLD * .9), '#work'); };
const goMap = e => { if (plain) return; e?.preventDefault(); jumpTo((IN + MAP * .06) / ALL, '#thinking'); };
document.querySelectorAll('a[href="#thinking"]').forEach(a => a.onclick = goMap);
document.querySelectorAll('[data-go]').forEach(a => a.onclick = goWork);
// keyboard: tabbing to a project brings it in front of you
cards.forEach((c, i) => { c.addEventListener('focus', () => { if (!plain && c.matches(':focus-visible')) scrollTo({ top: track.offsetTop + (track.offsetHeight - vh) * at(i) }); }); });
const at = i => raw(FLY + HOLD + (1 - FLY - HOLD) * (1000 + 1500 + i * 1050 - 60 - 300) / (1050 * cards.length + 1230));

const ok = setup(); plain = calm || !ok; root.classList.toggle('plain', plain);
if (plain) inside.id = 'inside', $('#inside').insertAdjacentHTML('beforebegin', '<span id="work"></span>');
if (!ok) { const s = $('#still'); s.src = LAYERS.me; s.style.cssText = 'display:block;height:83.3svh;top:16.7svh;left:50%;transform:translateX(-46.9%)'; }
if (plain) { intro.style.cssText = 'top:auto;bottom:auto;'; const put = () => { intro.style.top = innerHeight - intro.offsetHeight - 40 + 'px'; flip.style.cssText = `top:${innerHeight - 90}px;bottom:auto`; }; put(); addEventListener('resize', put); }
layout(); addEventListener('resize', layout); addEventListener('scroll', wake, { passive: true }); document.addEventListener('visibilitychange', wake); document.fonts?.ready.then(layout);
if (location.hash === '#work' && !plain) goWork();
if (location.hash === '#thinking' && !plain) goMap();
window.__film = { at, FLY: FLY * SPAN / ALL, map: q => (IN + MAP * q) / ALL, raw };
}
