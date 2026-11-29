/* ===================== 3D-БІЙЦІ (власний мініатюрний WebGL-рендер) ===================== */
const G3 = { gl: null, cv: null, ok: null, prog: null, meshes: {}, size: 512, models: new Map(), yaw: 0, drag: null };
function m4() { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }
function m4mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }
function m4t(x, y, z) { const m = m4(); m[12] = x; m[13] = y; m[14] = z; return m; }
function m4s(x, y, z) { const m = m4(); m[0] = x; m[5] = y; m[10] = z; return m; }
function m4rx(a) { const c = Math.cos(a), s = Math.sin(a), m = m4(); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; }
function m4ry(a) { const c = Math.cos(a), s = Math.sin(a), m = m4(); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; }
function m4rz(a) { const c = Math.cos(a), s = Math.sin(a), m = m4(); m[0] = c; m[1] = s; m[4] = -s; m[5] = c; return m; }
function hex3(h) { const n = parseInt(String(h || '#888888').slice(1, 7), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; }

function g3Init() {
  if (G3.ok !== null) return G3.ok;
  G3.ok = false;
  try {
    const cv = document.createElement('canvas'); cv.width = cv.height = G3.size;
    const gl = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true, depth: true });
    if (!gl) return false;
    const vs = 'attribute vec3 p;attribute vec3 n;uniform mat4 M;uniform mat4 VP;uniform float ow;varying vec3 vn;void main(){vec4 w=M*vec4(p,1.0);vec3 wn=normalize(mat3(M)*n);w.xyz+=wn*ow;vn=wn;gl_Position=VP*w;}';
    const fs = 'precision mediump float;varying vec3 vn;uniform vec3 col;uniform float fl;uniform float ol;uniform float em;uniform float al;void main(){if(ol>0.5){gl_FragColor=vec4(0.086,0.047,0.17,1.0)*al;return;}vec3 L=normalize(vec3(-0.45,0.85,0.55));float d=dot(normalize(vn),L);float s=d>0.45?1.0:(d>-0.05?0.8:0.62);float rim=pow(1.0-max(normalize(vn).z,0.0),3.0)*0.12;vec3 c=em>0.5?col:col*s+rim;c=mix(c,vec3(1.0),fl);gl_FragColor=vec4(c*al,al);}';
    const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link');
    gl.useProgram(pr);
    G3.loc = { p: gl.getAttribLocation(pr, 'p'), n: gl.getAttribLocation(pr, 'n'), M: gl.getUniformLocation(pr, 'M'), VP: gl.getUniformLocation(pr, 'VP'), ow: gl.getUniformLocation(pr, 'ow'), col: gl.getUniformLocation(pr, 'col'), fl: gl.getUniformLocation(pr, 'fl'), ol: gl.getUniformLocation(pr, 'ol'), em: gl.getUniformLocation(pr, 'em'), al: gl.getUniformLocation(pr, 'al') };
    G3.gl = gl; G3.cv = cv; G3.prog = pr;
    G3.meshes = { sph: g3Mesh(g3Sphere(16, 24)), box: g3Mesh(g3Box()), cyl: g3Mesh(g3Cyl(16)), cone: g3Mesh(g3Cone(16)) };
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.CULL_FACE);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); G3.ok = false; });
    G3.ok = true;
  } catch (e) { G3.ok = false; }
  return G3.ok;
}
function g3Mesh(d) {
  const gl = G3.gl, vb = gl.createBuffer(), ib = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d.v), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(d.i), gl.STATIC_DRAW);
  return { vb, ib, n: d.i.length };
}
function g3Sphere(la, lo) {
  const v = [], i = [];
  for (let a = 0; a <= la; a++) { const th = (a / la) * Math.PI; for (let b = 0; b <= lo; b++) { const ph = (b / lo) * TAU; const x = Math.sin(th) * Math.cos(ph), y = Math.cos(th), z = Math.sin(th) * Math.sin(ph); v.push(x, y, z, x, y, z); } }
  for (let a = 0; a < la; a++) for (let b = 0; b < lo; b++) { const p = a * (lo + 1) + b, q = p + lo + 1; i.push(p, p + 1, q, q, p + 1, q + 1); }
  return { v, i };
}
function g3Box() {
  const v = [], i = []; const F = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  for (const n of F) {
    const u = n[0] ? [0, 1, 0] : [1, 0, 0], w = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]]; const b = v.length / 6;
    for (const [su, sw] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) v.push(n[0] + u[0] * su + w[0] * sw, n[1] + u[1] * su + w[1] * sw, n[2] + u[2] * su + w[2] * sw, n[0], n[1], n[2]);
    i.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  return { v, i };
}
function g3Cyl(s) {
  const v = [], i = [];
  for (let k = 0; k <= s; k++) { const a = (k / s) * TAU, x = Math.cos(a), z = Math.sin(a); v.push(x, -1, z, x, 0, z, x, 1, z, x, 0, z); }
  for (let k = 0; k < s; k++) { const p = k * 2; i.push(p, p + 2, p + 1, p + 1, p + 2, p + 3); }
  for (const y of [1, -1]) { const c = v.length / 6; v.push(0, y, 0, 0, y, 0); for (let k = 0; k <= s; k++) { const a = (k / s) * TAU; v.push(Math.cos(a), y, Math.sin(a), 0, y, 0); } for (let k = 0; k < s; k++) { if (y > 0) i.push(c, c + 2 + k, c + 1 + k); else i.push(c, c + 1 + k, c + 2 + k); } }
  return { v, i };
}
function g3Cone(s) {
  const v = [], i = [];
  for (let k = 0; k <= s; k++) { const a = (k / s) * TAU, x = Math.cos(a), z = Math.sin(a); const ny = 0.5, l = Math.hypot(1, ny); v.push(x, -1, z, x / l, ny / l, z / l, 0, 1, 0, x / l, ny / l, z / l); }
  for (let k = 0; k < s; k++) { const p = k * 2; i.push(p, p + 1, p + 2); }
  const c = v.length / 6; v.push(0, -1, 0, 0, -1, 0); for (let k = 0; k <= s; k++) { const a = (k / s) * TAU; v.push(Math.cos(a), -1, Math.sin(a), 0, -1, 0); } for (let k = 0; k < s; k++) i.push(c, c + 1 + k, c + 2 + k);
  return { v, i };
}

/* ---- моделі бійців з простих фігур ---- */
function P3(m, c, pos, size, o) { return Object.assign({ m, c, p: pos, s: size }, o || {}); }
const INK3 = '#160c2c';
function humanoid(L, o) {
  o = o || {};
  const skin = L.skin || '#ffd2ad', body = o.body || L.body || '#888', legs = o.legs || '#3a2a55';
  const out = [
    P3('cyl', legs, [-0.09, 0.15, 0], [0.068, 0.15, 0.068], { g: 'legL' }), P3('cyl', legs, [0.09, 0.15, 0], [0.068, 0.15, 0.068], { g: 'legR' }),
    P3('sph', o.shoe || INK3, [-0.09, 0.03, 0.03], [0.08, 0.045, 0.1], { g: 'legL' }), P3('sph', o.shoe || INK3, [0.09, 0.03, 0.03], [0.08, 0.045, 0.1], { g: 'legR' }),
    P3('sph', body, [0, 0.5, 0], o.bodyS || [0.22, 0.22, 0.18]),
    P3('sph', o.head || skin, [0, 0.92, 0], o.headS || [0.25, 0.25, 0.25]),
    P3('sph', o.hand || skin, [-0.25, 0.43, 0.04], [0.068, 0.068, 0.068], { g: 'armL' }),
    P3('cyl', o.sleeve || body, [0.2, 0.52, 0.1], [0.055, 0.11, 0.055], { g: 'arm', r: [Math.PI / 2, 0, 0] }),
    P3('sph', o.hand || skin, [0.2, 0.52, 0.22], [0.07, 0.07, 0.07], { g: 'arm' }),
  ];
  if (!o.noEyes) { const ey = o.eyeY || 0.94, ez = o.eyeZ || 0.21, ex = o.eyeX || 0.09; out.push(P3('sph', '#ffffff', [-ex, ey, ez], [0.06, 0.07, 0.035], { em: 1 }), P3('sph', '#ffffff', [ex, ey, ez], [0.06, 0.07, 0.035], { em: 1 }), P3('sph', o.iris || INK3, [-ex, ey, ez + 0.025], [0.032, 0.042, 0.02], { em: 1, ol: 0 }), P3('sph', o.iris || INK3, [ex, ey, ez + 0.025], [0.032, 0.042, 0.02], { em: 1, ol: 0 }), P3('sph', '#ffffff', [-ex + 0.012, ey + 0.016, ez + 0.042], [0.011, 0.011, 0.006], { em: 1, ol: 0 }), P3('sph', '#ffffff', [ex + 0.012, ey + 0.016, ez + 0.042], [0.011, 0.011, 0.006], { em: 1, ol: 0 }), P3('box', o.brow || INK3, [-ex, ey + 0.085, ez - 0.01], [0.045, 0.011, 0.012], { r: [0, 0, 0.12], ol: 0 }), P3('box', o.brow || INK3, [ex, ey + 0.085, ez - 0.01], [0.045, 0.011, 0.012], { r: [0, 0, -0.12], ol: 0 }), P3('box', '#b0475a', [0, ey - 0.12, ez - 0.005], [0.04, 0.01, 0.01], { ol: 0 })); }
  return out;
}
const MODEL3 = {
  klepka: (L) => humanoid(L, { legs: '#3a2a55' }).concat([
    P3('sph', L.hair, [0, 0.88, -0.06], [0.275, 0.26, 0.24]),
    P3('sph', L.hat, [0, 1.04, 0], [0.27, 0.17, 0.27]), P3('cyl', L.hat, [0, 1.0, 0.02], [0.31, 0.025, 0.31]),
    P3('cyl', '#fff6c2', [0, 1.1, 0.24], [0.05, 0.02, 0.05], { r: [Math.PI / 2, 0, 0], em: 1 }),
    P3('box', L.shirt, [0, 0.5, 0.17], [0.12, 0.1, 0.02]),
    P3('box', L.metal, [0.2, 0.52, 0.36], [0.07, 0.07, 0.15], { g: 'arm' }), P3('cyl', L.accent, [0.2, 0.52, 0.45], [0.08, 0.03, 0.08], { g: 'arm', r: [Math.PI / 2, 0, 0] }),
  ]),
  sova: (L) => humanoid(L, { head: L.body, body: L.body, bodyS: [0.26, 0.28, 0.22], legs: '#ffb020', noEyes: true, hand: L.body }).concat([
    P3('sph', L.face, [0, 0.93, 0.15], [0.21, 0.18, 0.1]),
    P3('sph', '#ffffff', [-0.085, 0.96, 0.23], [0.075, 0.075, 0.04], { em: 1 }), P3('sph', '#ffffff', [0.085, 0.96, 0.23], [0.075, 0.075, 0.04], { em: 1 }),
    P3('sph', L.eye, [-0.085, 0.96, 0.26], [0.045, 0.045, 0.02], { em: 1, ol: 0 }), P3('sph', L.eye, [0.085, 0.96, 0.26], [0.045, 0.045, 0.02], { em: 1, ol: 0 }),
    P3('cone', '#ffb020', [0, 0.87, 0.26], [0.035, 0.05, 0.035], { r: [Math.PI, 0, 0] }),
    P3('cone', L.body, [-0.15, 1.18, 0], [0.06, 0.09, 0.06], { r: [0, 0, 0.4] }), P3('cone', L.body, [0.15, 1.18, 0], [0.06, 0.09, 0.06], { r: [0, 0, -0.4] }),
    P3('cyl', L.scarf, [0, 0.72, 0], [0.22, 0.04, 0.2]),
    P3('box', L.wood, [0.2, 0.52, 0.36], [0.03, 0.03, 0.17], { g: 'arm' }), P3('box', L.metal, [0.2, 0.52, 0.46], [0.17, 0.02, 0.025], { g: 'arm' }),
  ]),
  pyrizhok: (L) => humanoid(L, { legs: L.pants }).concat([
    P3('box', L.apron, [0, 0.47, 0.17], [0.14, 0.15, 0.02]),
    P3('cyl', L.hat, [0, 1.17, 0], [0.16, 0.1, 0.16]), P3('sph', L.hat, [0, 1.3, 0], [0.21, 0.12, 0.21]),
    P3('box', L.mustache, [0, 0.85, 0.235], [0.12, 0.025, 0.03]),
    P3('sph', '#e8a64a', [0.2, 0.58, 0.3], [0.13, 0.06, 0.12], { g: 'arm' }),
  ]),
  burmylo: (L) => humanoid(L, { head: L.fur, body: L.hood, bodyS: [0.29, 0.28, 0.24], legs: L.pants, hand: L.glove, headS: [0.27, 0.26, 0.26] }).concat([
    P3('sph', L.fur, [-0.19, 1.13, 0], [0.08, 0.08, 0.06]), P3('sph', L.fur, [0.19, 1.13, 0], [0.08, 0.08, 0.06]),
    P3('sph', L.muzzle, [0, 0.86, 0.21], [0.12, 0.09, 0.08]), P3('sph', INK3, [0, 0.9, 0.29], [0.04, 0.03, 0.03], { ol: 0 }),
    P3('sph', L.fur, [0, 0.52, 0.12], [0.16, 0.17, 0.1]),
    P3('sph', L.glove, [0.2, 0.52, 0.24], [0.12, 0.12, 0.12], { g: 'arm' }), P3('sph', L.glove, [-0.27, 0.43, 0.04], [0.11, 0.11, 0.11], { g: 'armL' }),
  ]),
  vykhor: (L) => humanoid(L, { head: L.fur, body: L.suit, legs: L.suit, hand: L.fur }).concat([
    P3('cone', L.fur, [-0.15, 1.17, 0], [0.08, 0.12, 0.05], { r: [0, 0, 0.3] }), P3('cone', L.fur, [0.15, 1.17, 0], [0.08, 0.12, 0.05], { r: [0, 0, -0.3] }),
    P3('cone', L.muzzle, [0, 0.86, 0.26], [0.09, 0.1, 0.07], { r: [Math.PI / 2, 0, 0] }), P3('sph', INK3, [0, 0.86, 0.36], [0.025, 0.025, 0.025], { ol: 0 }),
    P3('cyl', L.scarf, [0, 0.72, 0], [0.2, 0.04, 0.18]),
    P3('cone', L.fur, [0, 0.38, -0.28], [0.09, 0.2, 0.09], { r: [-1.0, 0, 0] }), P3('cone', L.muzzle, [0, 0.27, -0.45], [0.05, 0.06, 0.05], { r: [-1.0, 0, 0] }),
    P3('box', L.blade, [0.2, 0.52, 0.4], [0.015, 0.045, 0.18], { g: 'arm' }),
  ]),
  kulbaba: (L) => {
    const out = humanoid(L, { body: L.dress, legs: L.stem, bodyS: [0.2, 0.2, 0.17] });
    out.push(P3('cone', L.dress, [0, 0.42, 0], [0.26, 0.18, 0.24]));
    for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU; out.push(P3('sph', L.petal, [Math.cos(a) * 0.3, 0.92 + Math.sin(a) * 0.3, -0.06], [0.11, 0.06, 0.04], { r: [0, 0, a] })); }
    out.push(P3('cyl', L.stem, [0.2, 0.52, 0.36], [0.02, 0.16, 0.02], { g: 'arm', r: [Math.PI / 2, 0, 0] }), P3('sph', L.puff, [0.2, 0.52, 0.55], [0.12, 0.12, 0.12], { g: 'arm' }));
    return out;
  },
  hayka: (L) => humanoid(L, { body: L.metal, legs: L.dark, head: L.dark, hand: L.metal, noEyes: true, bodyS: [0.21, 0.2, 0.17] }).concat([
    P3('box', L.dark, [0, 0.93, 0], [0.22, 0.19, 0.19]), P3('box', L.screen, [0, 0.93, 0.18], [0.17, 0.13, 0.02]),
    P3('sph', L.led, [-0.07, 0.95, 0.2], [0.04, 0.04, 0.02], { em: 1, ol: 0 }), P3('sph', L.led, [0.07, 0.95, 0.2], [0.04, 0.04, 0.02], { em: 1, ol: 0 }),
    P3('cyl', L.metal, [0, 1.17, 0], [0.015, 0.06, 0.015]), P3('sph', L.accent, [0, 1.25, 0], [0.045, 0.045, 0.045], { em: 1 }),
    P3('box', L.metal, [0.2, 0.52, 0.36], [0.08, 0.08, 0.16], { g: 'arm' }), P3('box', L.accent, [0.2, 0.52, 0.5], [0.06, 0.06, 0.02], { g: 'arm' }),
  ]),
  kometa: (L) => humanoid(L, { body: L.suit, legs: L.suit, hand: '#ffffff' }).concat([
    P3('sph', L.hair, [0, 0.88, -0.07], [0.27, 0.25, 0.22]), P3('sph', L.hair, [0, 1.08, 0.05], [0.2, 0.08, 0.18]),
    P3('box', L.metal, [0, 0.55, -0.22], [0.14, 0.17, 0.07]),
    P3('sph', L.star, [0, 0.52, 0.18], [0.05, 0.05, 0.02], { em: 1 }),
    P3('box', L.metal, [0.2, 0.52, 0.34], [0.06, 0.07, 0.14], { g: 'arm' }), P3('sph', L.hair, [0.2, 0.52, 0.5], [0.05, 0.05, 0.05], { g: 'arm', em: 1 }),
    P3('sph', L.glass, [0, 0.92, 0], [0.36, 0.36, 0.36], { a: 0.28, ol: 0 }),
  ]),
  iskra: (L) => humanoid(L, { legs: '#1e3a4a', hand: L.glove }).concat([
    P3('sph', L.hair, [0, 0.88, -0.07], [0.27, 0.25, 0.22]),
    P3('cone', L.hair, [-0.12, 1.16, 0], [0.06, 0.12, 0.06], { r: [0, 0, 0.35] }), P3('cone', L.hair, [0.12, 1.16, 0], [0.06, 0.12, 0.06], { r: [0, 0, -0.35] }), P3('cone', L.hair, [0, 1.2, -0.05], [0.06, 0.12, 0.06]),
    P3('cyl', L.goggle, [-0.09, 1.04, 0.2], [0.06, 0.02, 0.06], { r: [Math.PI / 2, 0, 0], em: 1 }), P3('cyl', L.goggle, [0.09, 1.04, 0.2], [0.06, 0.02, 0.06], { r: [Math.PI / 2, 0, 0], em: 1 }),
    P3('box', L.bolt, [0, 0.52, 0.18], [0.04, 0.08, 0.015], { r: [0, 0, 0.4], em: 1 }),
    P3('sph', L.glove, [0.2, 0.52, 0.26], [0.1, 0.1, 0.1], { g: 'arm' }), P3('sph', L.bolt, [0.2, 0.52, 0.4], [0.07, 0.07, 0.07], { g: 'arm', em: 1, ol: 0 }),
  ]),
  teslia: (L) => humanoid(L, { legs: '#3a3a5a', bodyS: [0.24, 0.23, 0.19] }).concat([
    P3('sph', L.beard, [0, 0.8, 0.12], [0.2, 0.13, 0.13]),
    P3('sph', L.cap, [0, 1.03, 0], [0.26, 0.15, 0.26]), P3('box', L.cap, [0, 1.0, 0.24], [0.14, 0.015, 0.08]),
    P3('box', L.plank, [-0.12, 0.62, -0.22], [0.05, 0.32, 0.12], { r: [0, 0, 0.2] }),
    P3('cyl', '#8a5a34', [0.2, 0.52, 0.36], [0.022, 0.15, 0.022], { g: 'arm', r: [Math.PI / 2, 0, 0] }), P3('box', L.metal, [0.2, 0.52, 0.5], [0.12, 0.05, 0.05], { g: 'arm' }),
  ]),
  lykhtar: (L) => humanoid(L, { body: L.body, legs: L.frame, hand: L.frame, head: L.glass, noEyes: true, bodyS: [0.21, 0.21, 0.18] }).concat([
    P3('box', '#ff4867', [0, 0.44, 0], [0.215, 0.025, 0.185]), P3('box', '#ff4867', [0, 0.58, 0], [0.205, 0.025, 0.175]),
    P3('box', L.glass, [0, 0.94, 0], [0.2, 0.2, 0.2], { em: 1 }), P3('box', L.frame, [0, 0.72, 0], [0.24, 0.035, 0.24]),
    P3('cone', L.frame, [0, 1.24, 0], [0.26, 0.1, 0.26]), P3('sph', L.glow, [0, 1.36, 0], [0.05, 0.05, 0.05], { em: 1 }),
    P3('sph', L.eye, [-0.07, 0.97, 0.2], [0.04, 0.045, 0.02], { em: 1, ol: 0 }), P3('sph', L.eye, [0.07, 0.97, 0.2], [0.04, 0.045, 0.02], { em: 1, ol: 0 }),
    P3('sph', L.glass, [0.2, 0.52, 0.34], [0.09, 0.09, 0.09], { g: 'arm', em: 1 }),
  ]),
  mahnit: (L) => humanoid(L, { legs: L.boots }).concat([
    P3('sph', L.hair, [0, 1.0, -0.03], [0.275, 0.2, 0.27]), P3('sph', L.hair, [0, 0.9, -0.08], [0.27, 0.24, 0.22]),
    P3('box', L.hair, [0, 0.84, 0.235], [0.1, 0.02, 0.025]),
    P3('box', L.mag, [0.13, 0.52, 0.4], [0.04, 0.04, 0.12], { g: 'arm' }), P3('box', L.mag, [0.27, 0.52, 0.4], [0.04, 0.04, 0.12], { g: 'arm' }), P3('box', L.mag, [0.2, 0.52, 0.3], [0.11, 0.04, 0.035], { g: 'arm' }),
    P3('box', L.tip, [0.13, 0.52, 0.53], [0.042, 0.042, 0.025], { g: 'arm' }), P3('box', L.tip, [0.27, 0.52, 0.53], [0.042, 0.042, 0.025], { g: 'arm' }),
  ]),
  zhar: (L) => humanoid(L, { legs: L.body, brow: L.hair }).concat([
    P3('sph', L.hair, [0, 0.95, -0.06], [0.275, 0.26, 0.25]), P3('cone', L.hair, [0, 1.22, -0.04], [0.09, 0.14, 0.09], { r: [-0.3, 0, 0] }), P3('cone', L.tip, [0, 1.3, -0.09], [0.05, 0.08, 0.05], { r: [-0.4, 0, 0], em: 1 }),
    P3('cone', L.hair, [0, 0.72, -0.25], [0.12, 0.22, 0.06], { r: [-2.6, 0, 0] }),
    P3('sph', L.wing, [-0.3, 0.62, -0.14], [0.26, 0.1, 0.05], { r: [0, 0.5, 0.5] }), P3('sph', L.wing, [0.3, 0.62, -0.14], [0.26, 0.1, 0.05], { r: [0, -0.5, -0.5] }),
    P3('sph', L.tip, [-0.5, 0.75, -0.18], [0.1, 0.05, 0.03], { r: [0, 0.5, 0.6], em: 1 }), P3('sph', L.tip, [0.5, 0.75, -0.18], [0.1, 0.05, 0.03], { r: [0, -0.5, -0.6], em: 1 }),
    P3('sph', L.tip, [0.2, 0.52, 0.32], [0.07, 0.07, 0.07], { g: 'arm', em: 1, ol: 0 }),
  ]),
  kryhobor: (L) => humanoid(L, { body: L.metal, legs: L.metal, hand: L.metal, bodyS: [0.25, 0.24, 0.2], brow: '#ffffff' }).concat([
    P3('sph', L.metal, [0, 1.0, -0.02], [0.27, 0.2, 0.27]), P3('box', L.metal, [0, 1.12, 0], [0.03, 0.12, 0.2]), P3('cone', L.ice, [0, 1.28, 0], [0.04, 0.08, 0.04], { em: 1 }),
    P3('box', L.cape, [0, 0.52, -0.22], [0.22, 0.3, 0.025], { r: [0.12, 0, 0] }),
    P3('box', L.ice, [0, 0.52, 0.19], [0.08, 0.1, 0.02], { em: 1 }),
    P3('box', L.ice, [0.2, 0.52, 0.5], [0.025, 0.04, 0.26], { g: 'arm', em: 1 }), P3('box', L.metal, [0.2, 0.52, 0.24], [0.09, 0.02, 0.02], { g: 'arm' }),
    P3('cyl', L.metal, [-0.3, 0.5, 0.1], [0.15, 0.025, 0.15], { g: 'armL', r: [0, 0, Math.PI / 2] }), P3('cyl', L.ice, [-0.33, 0.5, 0.1], [0.08, 0.01, 0.08], { g: 'armL', r: [0, 0, Math.PI / 2], em: 1 }),
  ]),
  khvylia: (L) => humanoid(L, { body: L.coat, legs: L.hat }).concat([
    P3('sph', L.hair, [0, 0.88, -0.07], [0.275, 0.26, 0.24]), P3('cone', L.hair, [-0.15, 0.62, -0.12], [0.07, 0.2, 0.07], { r: [0.3, 0, 0.3] }),
    P3('cyl', L.hat, [0, 1.06, 0], [0.36, 0.025, 0.3]), P3('cyl', L.hat, [0, 1.15, 0], [0.2, 0.1, 0.2]), P3('sph', '#ffc531', [0, 1.15, 0.2], [0.04, 0.04, 0.02], { em: 1 }),
    P3('box', L.body, [0, 0.5, 0.17], [0.06, 0.18, 0.02]),
    P3('cyl', '#8a5a34', [0.2, 0.52, 0.42], [0.02, 0.22, 0.02], { g: 'arm', r: [Math.PI / 2, 0, 0] }), P3('cone', L.metal, [0.2, 0.52, 0.68], [0.045, 0.07, 0.045], { g: 'arm', r: [Math.PI / 2, 0, 0] }),
  ]),
  pufyk: (L) => humanoid(L, { body: L.body, head: L.body, legs: shade(L.body, -0.2), hand: L.body, eyeY: 0.62, eyeZ: 0.17, bodyS: [0.2, 0.26, 0.18], headS: [0.01, 0.01, 0.01] }).concat([
    P3('sph', L.cap, [0, 0.95, 0], [0.42, 0.24, 0.42]), P3('sph', L.spot, [-0.2, 1.05, 0.22], [0.07, 0.05, 0.05], { ol: 0 }), P3('sph', L.spot, [0.18, 1.1, 0.18], [0.08, 0.05, 0.05], { ol: 0 }), P3('sph', L.spot, [0, 1.17, -0.1], [0.07, 0.05, 0.07], { ol: 0 }),
    P3('sph', '#b8f07a', [0.2, 0.52, 0.32], [0.08, 0.08, 0.08], { g: 'arm', em: 1, a: 0.7, ol: 0 }),
  ]),
  dummy: (L) => [
    P3('cyl', '#8a5a34', [0, 0.25, 0], [0.04, 0.25, 0.04]), P3('box', '#8a5a34', [0, 0.62, 0], [0.4, 0.04, 0.04]),
    P3('box', L.cloth || '#d9b27a', [0, 0.56, 0], [0.24, 0.24, 0.12]), P3('cyl', '#ffffff', [0, 0.56, 0.12], [0.14, 0.01, 0.14], { r: [Math.PI / 2, 0, 0] }), P3('cyl', L.target || '#ff4867', [0, 0.56, 0.13], [0.08, 0.01, 0.08], { r: [Math.PI / 2, 0, 0] }),
    P3('sph', L.cloth || '#d9b27a', [0, 0.95, 0], [0.18, 0.18, 0.18]),
  ],
};
function g3Model(L) {
  const key = JSON.stringify(L); let m = G3.models.get(key);
  if (m) return m;
  const fn = MODEL3[L.type]; if (!fn) return null;
  m = fn(L).map((p) => {
    let M = m4t(p.p[0], p.p[1], p.p[2]);
    if (p.r) M = m4mul(M, m4mul(m4ry(p.r[1]), m4mul(m4rx(p.r[0]), m4rz(p.r[2]))));
    M = m4mul(M, m4s(p.s[0], p.s[1], p.s[2]));
    return { mesh: p.m, col: hex3(p.c), M, g: p.g || '', em: p.em ? 1 : 0, ol: p.ol === 0 ? 0 : 1, a: p.a || 1 };
  });
  m.sort((a, b) => b.a - a.a);
  G3.models.set(key, m); if (G3.models.size > 120) G3.models.delete(G3.models.keys().next().value);
  return m;
}
/* Малює 3D-бійця в 2D-контекст. Повертає false, якщо 3D недоступне */
function drawChar3D(ctx, L, x, y, s, o) {
  if (!g3Init()) return false;
  const model = g3Model(L); if (!model) return false;
  const gl = G3.gl, loc = G3.loc;
  const tr = ctx.getTransform ? ctx.getTransform() : { a: 1 }; const k = Math.abs(tr.a) || 1;
  const SPAN = 1.9; let n = Math.ceil(s * SPAN * k); n = n <= 96 ? 96 : n <= 160 ? 160 : n <= 256 ? 256 : n <= 384 ? 384 : 512;
  const t = o.t || 0, aim = o.aim == null ? 0.3 : o.aim;
  const yaw = Math.atan2(Math.cos(aim), Math.sin(aim)) + (o.yaw || 0);
  const moving = !!o.moving, ph = o.walk || 0, sw = moving ? Math.sin(ph) : 0;
  const bob = moving ? Math.abs(Math.sin(ph)) * 0.045 : Math.sin(t * 2.4) * 0.012;
  const rec = o.recoil || 0;
  /* камера: ортографічна, трохи згори */
  const view = m4rx(0.5);
  const P = new Float32Array([2 / SPAN, 0, 0, 0, 0, 2 / SPAN, 0, 0, 0, 0, -1 / 3, 0, 0, -(1.55 + -0.35) / SPAN, 0, 1]);
  const VP = m4mul(P, view);
  gl.viewport(0, 0, n, n); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, n, n);
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.SCISSOR_TEST);
  gl.uniformMatrix4fv(loc.VP, false, VP);
  const root = m4mul(m4t(0, bob + (o.z || 0), 0), m4ry(yaw));
  const groups = {
    '': root,
    legL: m4mul(root, m4mul(m4t(0, 0.3, 0), m4mul(m4rx(sw * 0.6), m4t(0, -0.3, 0)))),
    legR: m4mul(root, m4mul(m4t(0, 0.3, 0), m4mul(m4rx(-sw * 0.6), m4t(0, -0.3, 0)))),
    armL: m4mul(root, m4t(0, sw * 0.02, -sw * 0.05)),
    arm: m4mul(root, m4t(0, 0, -rec * 0.08)),
  };
  const fl = o.flash || 0;
  gl.uniform1f(loc.fl, fl);
  for (const pass of [0, 1]) {
    gl.cullFace(pass === 0 ? gl.FRONT : gl.BACK);
    gl.uniform1f(loc.ol, pass === 0 ? 1 : 0); gl.uniform1f(loc.ow, pass === 0 ? 0.028 : 0);
    for (const p of model) {
      if (pass === 0 && (!p.ol || p.a < 1)) continue;
      const me = G3.meshes[p.mesh];
      gl.bindBuffer(gl.ARRAY_BUFFER, me.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, me.ib);
      gl.enableVertexAttribArray(loc.p); gl.vertexAttribPointer(loc.p, 3, gl.FLOAT, false, 24, 0);
      gl.enableVertexAttribArray(loc.n); gl.vertexAttribPointer(loc.n, 3, gl.FLOAT, false, 24, 12);
      gl.uniformMatrix4fv(loc.M, false, m4mul(groups[p.g] || root, p.M));
      gl.uniform3fv(loc.col, p.col); gl.uniform1f(loc.em, p.em); gl.uniform1f(loc.al, p.a);
      if (p.a < 1) gl.depthMask(false);
      gl.drawElements(gl.TRIANGLES, me.n, gl.UNSIGNED_SHORT, 0);
      if (p.a < 1) gl.depthMask(true);
    }
  }
  ctx.save();
  if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  if (!o.noShadow) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellPath(ctx, x, y, 0.36 * s, 0.13 * s); ctx.fill(); }
  ctx.drawImage(G3.cv, 0, G3.size - n, n, n, x - (SPAN / 2) * s, y - 1.55 * s, SPAN * s, SPAN * s);
  ctx.restore();
  return true;
}
function use3D() { return S && S.settings && S.settings.g3d !== false && S.settings.quality !== 'low'; }
/* У бою кешуємо готові кадри: 24 напрямки × фаза кроку, щоб слабкі телефони не гальмували */
const G3C = { map: new Map(), max: 360 };
function drawChar3DCached(ctx, L, x, y, s, o) {
  const tr = ctx.getTransform(); const k = Math.abs(tr.a) || 1; const n = Math.min(256, Math.ceil(s * 1.9 * k));
  const aim = o.aim == null ? 0.3 : o.aim, yb = Math.round((((aim % TAU) + TAU) % TAU) / TAU * 24) % 24;
  const wb = o.moving ? 1 + (Math.floor((((o.walk || 0) % TAU) + TAU) % TAU / TAU * 6) % 6) : 0;
  const rb = (o.recoil || 0) > 0.4 ? 1 : 0, fb = (o.flash || 0) > 0 ? 1 : 0;
  const key = (L._k || (L._k = JSON.stringify(L))) + '|' + n + '|' + yb + '|' + wb + '|' + rb + '|' + fb;
  let c = G3C.map.get(key);
  if (!c) {
    if (!g3Init()) return false;
    c = document.createElement('canvas'); c.width = c.height = n; const x2 = c.getContext('2d');
    const sc = n / 1.9; x2.setTransform(1, 0, 0, 1, 0, 0);
    if (!drawChar3D(x2, L, n / 2, 1.55 * sc, sc, { aim: (yb / 24) * TAU, moving: !!wb, walk: wb ? ((wb - 1) / 6) * TAU + 0.5 : 0, recoil: rb, flash: fb ? 0.75 : 0, noShadow: true, t: 0 })) return false;
    G3C.map.set(key, c); if (G3C.map.size > G3C.max) G3C.map.delete(G3C.map.keys().next().value);
  } else { G3C.map.delete(key); G3C.map.set(key, c); }
  const bob = o.moving ? Math.abs(Math.sin(o.walk || 0)) * 0.045 : Math.sin((o.t || 0) * 2.4) * 0.012;
  ctx.save(); if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  if (!o.noShadow) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellPath(ctx, x, y, 0.36 * s, 0.13 * s); ctx.fill(); }
  ctx.drawImage(c, x - 0.95 * s, y - 1.55 * s - (bob + (o.z || 0)) * s, 1.9 * s, 1.9 * s);
  ctx.restore(); return true;
}
const _drawChar2D = drawChar;
drawChar = function (ctx, L, x, y, s, o) {
  o = o || {};
  if (use3D() && !o.flat && MODEL3[L.type]) {
    if (UI.cur === 'battle' && ctx === R.ctx && !o.yaw ? drawChar3DCached(ctx, L, x, y, s, o) : drawChar3D(ctx, L, x, y, s, o)) return;
  }
  _drawChar2D(ctx, L, x, y, s, o);
};
/* портрети лишаються плоскими: їх кешуємо як картинки */
const _portraitURL0 = portraitURL;
portraitURL = function (id, skin, size) { const keep = S && S.settings ? S.settings.g3d : undefined; if (S && S.settings) S.settings.g3d = false; try { return _portraitURL0(id, skin, size); } finally { if (S && S.settings) S.settings.g3d = keep; } };

/* ---- обертання моделі пальцем у меню ---- */
G3.spin = { yaw: 0, vel: 0, drag: null, idle: 0 };
function spinYaw(dt) {
  const sp = G3.spin;
  if (!sp.drag) { sp.yaw += sp.vel * dt; sp.vel *= Math.exp(-2.5 * dt); sp.idle += dt; if (sp.idle > 2 && Math.abs(sp.vel) < 0.3) sp.yaw += 0.55 * dt; }
  return sp.yaw;
}
function spinBind(el) {
  if (!el || el._spin) return; el._spin = true;
  el.style.touchAction = 'none';
  el.addEventListener('pointerdown', (e) => { G3.spin.drag = { id: e.pointerId, x: e.clientX, t: performance.now() }; G3.spin.vel = 0; G3.spin.idle = 0; try { el.setPointerCapture(e.pointerId); } catch (er) { /* */ } });
  el.addEventListener('pointermove', (e) => { const d = G3.spin.drag; if (!d || d.id !== e.pointerId) return; const dx = (SCALE.rot ? e.clientY - (d.y == null ? e.clientY : d.y) : e.clientX - d.x); const now = performance.now(), dt = Math.max(1, now - d.t) / 1000; const a = dx * 0.012; G3.spin.yaw += a; G3.spin.vel = a / dt; d.x = e.clientX; d.y = e.clientY; d.t = now; });
  const up = (e) => { const d = G3.spin.drag; if (d && d.id === e.pointerId) G3.spin.drag = null; };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
}
