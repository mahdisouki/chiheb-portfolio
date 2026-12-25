/* Smoke that follows the pointer: a small fluid simulation, drawn under the portrait, the objects and the text. */
{
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const VS = `#version 300 es
in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}`, H = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D A,B;uniform vec2 px;uniform float dt,k,asp,cool;`;
const FS = {
  move: H + 'void main(){vec2 u=v-dt*texture(B,v).xy*vec2(1./asp,1.);o=texture(A,u)*k;o.y*=1.-cool;}',
  splat: H + 'uniform vec2 p,q;uniform vec4 c;uniform float r;void main(){vec2 w=(v-p)*vec2(asp,1.),e=(q-p)*vec2(asp,1.);float h=clamp(dot(w,e)/max(dot(e,e),1e-7),0.,1.);w-=e*h;o=texture(A,v)+c*exp(-dot(w,w)/r);}',
  curl: H + 'void main(){float l=texture(A,v-vec2(px.x,0)).y,r=texture(A,v+vec2(px.x,0)).y,b=texture(A,v-vec2(0,px.y)).x,t=texture(A,v+vec2(0,px.y)).x;o=vec4(r-l-t+b,0,0,1);}',
  swirl: H + 'void main(){float l=abs(texture(B,v-vec2(px.x,0)).x),r=abs(texture(B,v+vec2(px.x,0)).x),b=abs(texture(B,v-vec2(0,px.y)).x),t=abs(texture(B,v+vec2(0,px.y)).x),c=texture(B,v).x;vec2 f=vec2(t-b,l-r);f/=length(f)+1e-4;vec4 q=texture(A,v);o=vec4(q.xy+f*c*k*dt+vec2(0,.05)*dt,0,1);}',
  lift: H + 'void main(){vec2 d=texture(B,v).xy;o=texture(A,v)+vec4(0.,(min(d.x,1.6)*.11+d.y*.13)*dt,0.,0.);}',
  div: H + 'void main(){o=vec4(.5*(texture(A,v+vec2(px.x,0)).x-texture(A,v-vec2(px.x,0)).x+texture(A,v+vec2(0,px.y)).y-texture(A,v-vec2(0,px.y)).y),0,0,1);}',
  press: H + 'void main(){o=vec4((texture(A,v-vec2(px.x,0)).x+texture(A,v+vec2(px.x,0)).x+texture(A,v-vec2(0,px.y)).x+texture(A,v+vec2(0,px.y)).x-texture(B,v).x)*.25,0,0,1);}',
  free: H + 'void main(){o=vec4(texture(A,v).xy-.5*vec2(texture(B,v+vec2(px.x,0)).x-texture(B,v-vec2(px.x,0)).x,texture(B,v+vec2(0,px.y)).x-texture(B,v-vec2(0,px.y)).x),0,1);}',
  // x is smoke, y is heat. Heat glows orange in the core and along the folds.
  show: H + `void main(){vec2 d=texture(A,v).xy;float l=texture(A,v-vec2(px.x,0)).x,r=texture(A,v+vec2(px.x,0)).x,b=texture(A,v-vec2(0,px.y)).x,t=texture(A,v+vec2(0,px.y)).x;
    vec2 g=vec2(r-l,t-b);float s=1.-exp(-d.x*1.5),fold=clamp(length(g)*3.,0.,1.),shade=clamp(.5+dot(g,vec2(-.75,.95)),0.,1.);
    float hot=1.-exp(-d.y*(1.35+1.8*fold));vec3 smoke=mix(vec3(.10,.105,.115),vec3(.46,.48,.505),shade);
    float a=s*.66;vec3 c=smoke*a;vec3 e=mix(vec3(1.,.31,.02),vec3(1.,.62,.18),hot*hot);float ha=hot*.9;c=c*(1.-ha)+e*ha;a=a+ha*(1.-a);
    a+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)*.012*step(.01,a);o=vec4(c,clamp(a,0.,1.));}`
};
if (!calm) document.querySelectorAll('.smoke').forEach(cv => {
  const box = cv.parentNode; let gl = null, dead = false, P = {}, V, D, C, Q, W, w, h, id = 0, prev = 0, last = null, queue = [], until = 0;
  function start() {
    gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) return dead = true;
    gl.getExtension('OES_texture_float_linear');
    for (const n in FS) {
      const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS[n]]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.error(n, gl.getShaderInfoLog(o)); return dead = true; } gl.attachShader(p, o); }
      gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const x = gl.getActiveUniform(p, i).name; u[x] = gl.getUniformLocation(p, x); } P[n] = { p, u };
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); size();
  }
  const tex = (x, y) => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, x, y, 0, gl.RGBA, gl.HALF_FLOAT, null); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return { t, f, x, y }; };
  const two = (x, y) => ({ a: tex(x, y), b: tex(x, y), flip() { [this.a, this.b] = [this.b, this.a]; } });
  function size() {
    w = cv.clientWidth; h = cv.clientHeight; if (!gl || dead) return; for (const s of [V, D, Q]) if (s) for (const t of [s.a, s.b]) { gl.deleteTexture(t.t); gl.deleteFramebuffer(t.f); } for (const t of [C, W]) if (t) { gl.deleteTexture(t.t); gl.deleteFramebuffer(t.f); }
    const r = w / h, n = 192, m = Math.min(900, Math.round(h)); cv.width = w; cv.height = h; V = two(Math.round(n * r), n); Q = two(Math.round(n * r), n); D = two(Math.round(m * r), m); C = tex(V.a.x, n); W = tex(V.a.x, n);
  }
  function run(n, out, A, B, set = {}) {
    const { p, u } = P[n]; gl.useProgram(p); gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.f : null); gl.viewport(0, 0, out ? out.x : cv.width, out ? out.y : cv.height);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A.t); if (u.A) gl.uniform1i(u.A, 0); if (B) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, B.t); if (u.B) gl.uniform1i(u.B, 1); }
    if (u.px) gl.uniform2f(u.px, 1 / A.x, 1 / A.y); if (u.asp) gl.uniform1f(u.asp, w / h); for (const k in set) if (u[k]) { const x = set[k]; x.length ? gl['uniform' + x.length + 'fv'](u[k], x) : gl.uniform1f(u[k], x); } gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function frame(now) {
    id = 0; const dt = Math.min(.033, (now - prev) / 1000 || .016); prev = now;
    run('lift', V.b, V.a, D.a, { dt }); V.flip(); run('curl', C, V.a); run('swirl', V.b, V.a, C, { k: 1.6, dt }); V.flip();
    for (const s of queue) {
      const f = 1 + Math.sin(now / 160) * .18, side = Math.sin(now / 420) * .10 * s.e; run('splat', V.b, V.a, null, { p: s.p, q: s.q, c: [s.v[0] - s.v[1] * side, s.v[1] + s.v[0] * side, 0, 0], r: .0002 }); V.flip();
      run('splat', D.b, D.a, null, { p: s.p, q: s.q, c: [.62 * s.e * f, 0, 0, 0], r: .000133 }); D.flip(); run('splat', D.b, D.a, null, { p: s.p, q: s.q, c: [0, .40 * s.e, 0, 0], r: .000016 }); D.flip();
    } queue = [];
    run('div', W, V.a); for (let i = 0; i < 16; i++) { run('press', Q.b, Q.a, W); Q.flip(); } run('free', V.b, V.a, Q.a); V.flip();
    run('move', V.b, V.a, V.a, { dt, k: Math.exp(-dt * .7), cool: 0 }); V.flip(); run('move', D.b, D.a, V.a, { dt, k: Math.exp(-dt * 1.35), cool: 1 - Math.exp(-dt * 1.3) }); D.flip();
    run('show', null, D.a);
    if (now < until) id = requestAnimationFrame(frame); else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); for (const t of [V.a, D.a, Q.a]) { gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); gl.clear(gl.COLOR_BUFFER_BIT); } }
  }
  box.addEventListener('pointermove', e => {
    if (dead) return; if (!gl) { start(); if (dead) return; } const b = box.getBoundingClientRect(), x = (e.clientX - b.left) / w, y = 1 - (e.clientY - b.top) / h, now = performance.now();
    if (last && now - last[2] < 200) { const t = Math.max(8, now - last[2]) / 1000, vx = (x - last[0]) * w / h, vy = y - last[1], sp = Math.hypot(vx, vy); if (sp > .0008) { const lim = Math.min(1, 1.5 / (sp / t)); queue.push({ p: [last[0], last[1]], q: [x, y], v: [vx / t * lim * .20, vy / t * lim * .20], e: Math.min(1, .3 + sp * 22) }); if (queue.length > 6) queue.shift(); } }
    last = [x, y, now]; until = now + 5200; if (!id) { prev = now; id = requestAnimationFrame(frame); }
  }, { passive: true });
  box.addEventListener('pointerleave', () => { last = null; });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(size, 150); }); size();
  setTimeout(() => (window.requestIdleCallback || setTimeout)(() => { if (!gl && matchMedia('(hover:hover)').matches) start(); }), 1200);
});
}
