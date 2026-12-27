/* ===================== 3D-БІЙЦІ 2.0: НОВИЙ РЕНДЕР І НОВІ МОДЕЛІ ===================== */
/* Стара версія мала вивернуті циліндри (тому ноги й руки були чорні) і прості фігури.
   Тепер модель «запікається» в один буфер на кожну рухому частину: швидше й дозволяє набагато більше деталей. */
const M3 = { geo: new Map(), max: 40 };
function gFin(d) { /* правильний бік трикутників + згладжені нормалі для контуру */
  const v = d.v, i = d.i, n = v.length / 6, on = new Float32Array(n * 3), mp = new Map();
  for (let k = 0; k < i.length; k += 3) {
    const a = i[k] * 6, b = i[k + 1] * 6, c = i[k + 2] * 6, ux = v[b] - v[a], uy = v[b + 1] - v[a + 1], uz = v[b + 2] - v[a + 2], wx = v[c] - v[a], wy = v[c + 1] - v[a + 1], wz = v[c + 2] - v[a + 2];
    const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
    if (nx * (v[a + 3] + v[b + 3] + v[c + 3]) + ny * (v[a + 4] + v[b + 4] + v[c + 4]) + nz * (v[a + 5] + v[b + 5] + v[c + 5]) < 0) { const q = i[k + 1]; i[k + 1] = i[k + 2]; i[k + 2] = q; }
  }
  const key = (k) => Math.round(v[k] * 500) + ',' + Math.round(v[k + 1] * 500) + ',' + Math.round(v[k + 2] * 500);
  for (let k = 0; k < n; k++) { const q = key(k * 6); let s = mp.get(q); if (!s) mp.set(q, s = { x: 0, y: 0, z: 0, l: [] }); const nx = v[k * 6 + 3], ny = v[k * 6 + 4], nz = v[k * 6 + 5]; if (!s.l.some((e) => e[0] * nx + e[1] * ny + e[2] * nz > 0.98)) { s.l.push([nx, ny, nz]); s.x += nx; s.y += ny; s.z += nz; } }
  for (let k = 0; k < n; k++) { const s = mp.get(key(k * 6)), l = Math.hypot(s.x, s.y, s.z) || 1; on[k * 3] = s.x / l; on[k * 3 + 1] = s.y / l; on[k * 3 + 2] = s.z / l; }
  d.on = on; return d;
}
/* тіло обертання за профілем [[радіус, висота], …] */
function gLathe(pr, seg) {
  if (pr[0][1] > pr[pr.length - 1][1]) pr = pr.slice().reverse();
  const v = [], i = [], N = [];
  for (let k = 0; k < pr.length; k++) { const a = pr[Math.max(0, k - 1)], b = pr[Math.min(pr.length - 1, k + 1)]; const dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy) || 1; N.push([-dy / l * -1, -dr / l]); }
  for (let k = 0; k < pr.length; k++) for (let s = 0; s <= seg; s++) { const a = s / seg * TAU, c = Math.cos(a), q = Math.sin(a); v.push(c * pr[k][0], pr[k][1], q * pr[k][0], c * N[k][0], N[k][1], q * N[k][0]); }
  const w = seg + 1; for (let k = 0; k < pr.length - 1; k++) for (let s = 0; s < seg; s++) { const p = k * w + s, q = p + w; i.push(p, q, p + 1, p + 1, q, q + 1); }
  return { v, i };
}
/* «м’який куб»: е=1 — куля, е→0 — коробка */
function gSuper(e, la, lo) {
  const v = [], i = [], f = (w, m) => Math.sign(w) * Math.pow(Math.abs(w), m), g = 2 - e;
  for (let a = 0; a <= la; a++) { const th = a / la * Math.PI - Math.PI / 2, ct = Math.cos(th), st = Math.sin(th); for (let b = 0; b <= lo; b++) { const ph = b / lo * TAU, cp = Math.cos(ph), sp = Math.sin(ph); const x = f(ct, e) * f(cp, e), y = f(st, e), z = f(ct, e) * f(sp, e); let nx = f(ct, g) * f(cp, g), ny = f(st, g), nz = f(ct, g) * f(sp, g); const l = Math.hypot(nx, ny, nz) || 1; v.push(x, y, z, nx / l, ny / l, nz / l); } }
  for (let a = 0; a < la; a++) for (let b = 0; b < lo; b++) { const p = a * (lo + 1) + b, q = p + lo + 1; i.push(p, q, p + 1, p + 1, q, q + 1); }
  return { v, i };
}
/* видавлена плоска фігура (клинки, зірки, силуети зброї); скошений край ловить світло */
function gExt(pts, d, bev) {
  let A = 0; for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length]; A += a[0] * b[1] - b[0] * a[1]; }
  if (A < 0) pts = pts.slice().reverse();
  const n = pts.length, v = [], i = [], b = bev == null ? Math.min(d * 0.7, 0.02) : bev;
  const nrm = (k) => { const a = pts[(k + n - 1) % n], c = pts[k], e = pts[(k + 1) % n]; let x1 = c[1] - a[1], y1 = a[0] - c[0], x2 = e[1] - c[1], y2 = c[0] - e[0]; const l1 = Math.hypot(x1, y1) || 1, l2 = Math.hypot(x2, y2) || 1; x1 /= l1; y1 /= l1; x2 /= l2; y2 /= l2; const x = x1 + x2, y = y1 + y2, l = Math.max(0.6, (x * x + y * y) / 2); return [x / l, y / l]; };
  const inn = pts.map((p, k) => { const q = nrm(k); return [p[0] - q[0] * b, p[1] - q[1] * b]; });
  const tri = earcut2(inn);
  for (const s of [1, -1]) { const o = v.length / 6; for (const p of inn) v.push(p[0], p[1], s * d, 0, 0, s); for (const t of tri) i.push(o + t); }
  for (let k = 0; k < n; k++) {
    const e = (k + 1) % n, p = pts[k], q = pts[e], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l;
    for (const s of [1, -1]) { const o = v.length / 6, z = s * (d - b), R = 0.7071; v.push(p[0], p[1], z, nx * R, ny * R, s * R, q[0], q[1], z, nx * R, ny * R, s * R, inn[k][0], inn[k][1], s * d, nx * R, ny * R, s * R, inn[e][0], inn[e][1], s * d, nx * R, ny * R, s * R); i.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    const o = v.length / 6; v.push(p[0], p[1], d - b, nx, ny, 0, q[0], q[1], d - b, nx, ny, 0, p[0], p[1], b - d, nx, ny, 0, q[0], q[1], b - d, nx, ny, 0); i.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
  }
  return { v, i };
}
function earcut2(p) {
  const idx = p.map((_, k) => k), out = []; let g = 0;
  const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  while (idx.length > 3 && g++ < 400) {
    let ok = false;
    for (let k = 0; k < idx.length; k++) {
      const a = idx[(k + idx.length - 1) % idx.length], b = idx[k], c = idx[(k + 1) % idx.length]; if (cr(p[a], p[b], p[c]) <= 1e-9) continue;
      if (idx.some((q) => q !== a && q !== b && q !== c && cr(p[a], p[b], p[q]) >= 0 && cr(p[b], p[c], p[q]) >= 0 && cr(p[c], p[a], p[q]) >= 0)) continue;
      out.push(a, b, c); idx.splice(k, 1); ok = true; break;
    }
    if (!ok) { idx.splice(0, 1); }
  }
  if (idx.length === 3) out.push(idx[0], idx[1], idx[2]); return out;
}
function gTorus(r, arc, a0) {
  const v = [], i = [], A = 24, B = 8; arc = arc || TAU; a0 = a0 || 0;
  for (let a = 0; a <= A; a++) { const p = a0 + a / A * arc, c = Math.cos(p), s = Math.sin(p); for (let b = 0; b <= B; b++) { const q = b / B * TAU, cq = Math.cos(q), sq = Math.sin(q); v.push(c * (1 + r * cq), s * (1 + r * cq), r * sq, c * cq, s * cq, sq); } }
  for (let a = 0; a < A; a++) for (let b = 0; b < B; b++) { const p = a * (B + 1) + b, q = p + B + 1; i.push(p, q, p + 1, p + 1, q, q + 1); }
  return { v, i };
}
/* голова людини: череп, вилиці, щелепа, підборіддя, ніс, надбрів’я — а не кулька */
function headSurf(x, y, z) {
  const g = (cx, cy, wx, wy) => z > 0 ? Math.exp(-((x - cx) * (x - cx)) / (wx * wx) - ((y - cy) * (y - cy)) / (wy * wy)) : 0, dn = Math.max(0, -y), up = Math.max(0, y);
  let X = x * (1 - 0.36 * dn * dn - 0.06 * dn) * (1 + 0.05 * up), Y = y, Z = z;
  if (z < 0) Z = z * (1.06 - 0.42 * dn * dn); else Z = z * (0.93 + 0.12 * dn);
  X = Math.sign(X) * Math.pow(Math.abs(X), 0.92);
  const ch = g(-0.52, -0.16, 0.24, 0.2) + g(0.52, -0.16, 0.24, 0.2), so = g(-0.36, 0.06, 0.2, 0.15) + g(0.36, 0.06, 0.2, 0.15);
  Z += 0.26 * g(0, -0.2, 0.13, 0.13) + 0.13 * g(0, 0.0, 0.1, 0.22) + 0.06 * g(0, 0.25, 0.55, 0.1) + 0.05 * ch - 0.09 * so + 0.11 * g(0, -0.86, 0.3, 0.2) + 0.05 * g(0, -0.52, 0.24, 0.09);
  X += Math.sign(x) * 0.03 * ch; if (dn > 0.7) Y *= 1.0; return [X, Y, Z];
}
function gSurf(fn, A, B) {
  const v = [], i = [], P = (a, b) => fn(a / A, b / B), e = 0.02;
  for (let a = 0; a <= A; a++) for (let b = 0; b <= B; b++) { const p = P(a, b), q = P(Math.min(A, a + e), b), r = P(Math.max(0, a - e), b), s = P(a, b + e), t = P(a, b - e), u = [q[0] - r[0], q[1] - r[1], q[2] - r[2]], w = [s[0] - t[0], s[1] - t[1], s[2] - t[2]]; let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-9) { n = p; l = Math.hypot(p[0], p[1], p[2]) || 1; } n = n.map((k) => k / l); if (n[0] * p[0] + n[1] * p[1] + n[2] * p[2] < 0) n = n.map((k) => -k); v.push(p[0], p[1], p[2], n[0], n[1], n[2]); }
  for (let a = 0; a < A; a++) for (let b = 0; b < B; b++) { const p = a * (B + 1) + b, q = p + B + 1; i.push(p, q, p + 1, p + 1, q, q + 1); }
  return { v, i };
}
/* волосся облягає череп і має лінію росту: спереду, з боків, ззаду */
function gHairShell(f, sd, bk, lift) {
  const line = (a) => { const c = Math.cos(a), k = Math.abs(a) / Math.PI; return k < 0.32 ? f + (sd - f) * Math.pow(k / 0.32, 3) : k < 0.45 ? sd : sd + (bk - sd) * Math.min(1, (k - 0.45) / 0.2); void c; };
  return gSurf((u, w) => { const a = (w - 0.5) * TAU, lo = line(a), t = Math.min(1, u / 0.9), y = Math.PI / 2 - 0.001 - (Math.PI / 2 - 0.001 - lo) * t, c = Math.cos(y), q = headSurf(Math.sin(a) * c, Math.sin(y), Math.cos(a) * c), k = u > 0.9 ? 1 + lift * (1 - (u - 0.9) / 0.1 * 1.4) : 1 + lift * (0.95 + 0.2 * Math.sin(a * 13 + y * 2) * Math.min(1, c * 1.3) * (c > 0.25 ? 1 : c * 4)); return [q[0] * k, q[1] * k, q[2] * k]; }, 20, 44);
}
/* звірина голова: широкий лоб і витягнута морда */
function gBeast(m) { return gSurf((u, w) => { const y = u * Math.PI - PI_2, a = (w - 0.5) * TAU, c = Math.cos(y); let x = Math.sin(a) * c, z = Math.cos(a) * c, Y = Math.sin(y); if (z > 0) { const g = Math.exp(-x * x / 0.13 - (Y + 0.25) * (Y + 0.25) / 0.09); z += m * g; } x *= 1 - 0.2 * Math.max(0, -Y); return [Math.sign(x) * Math.pow(Math.abs(x), 0.9), Y * (Y > 0 ? 0.94 : 1), z]; }, 22, 32); }
const PI_2 = Math.PI / 2;
/* тулуб: широкі плечі, груди, вужча талія */
function gTorso() { return gSurf((u, w) => { const y = u * Math.PI - PI_2, a = (w - 0.5) * TAU, f = (q, m) => Math.sign(q) * Math.pow(Math.abs(q), m), Y = f(Math.sin(y), 0.72), c = f(Math.cos(y), 0.62), k = 0.8 + 0.2 * Y + 0.09 * Math.max(0, Y), x = f(Math.sin(a), 0.8) * c * k; let z = f(Math.cos(a), 0.85) * c * (0.86 + 0.13 * Y); if (z > 0) z += 0.12 * Math.exp(-(Y - 0.35) * (Y - 0.35) / 0.12) * c * Math.max(0, 1 - Math.abs(x)); return [x, Y, z]; }, 18, 28); }
/* вигнутий конус: пасма волосся, роги, хвости, пір’я */
function gTuft(bend, fat) {
  const v = [], i = [], A = 8, B = 10;
  for (let a = 0; a <= A; a++) { const t = a / A, r = Math.pow(1 - t, fat || 0.7) * (0.9 + 0.35 * Math.sin(t * Math.PI)), z0 = bend * t * t, y0 = t; for (let b = 0; b <= B; b++) { const q = b / B * TAU, c = Math.cos(q), s = Math.sin(q); const ny = 0.35, l = Math.hypot(1, ny); v.push(c * r, y0, s * r + z0 * 1, c / l, ny / l, s / l); } }
  for (let a = 0; a < A; a++) for (let b = 0; b < B; b++) { const p = a * (B + 1) + b, q = p + B + 1; i.push(p, q, p + 1, p + 1, q, q + 1); }
  const c = v.length / 6; v.push(0, 0, 0, 0, -1, 0); for (let b = 0; b < B; b++) i.push(c, b, b + 1);
  return { v, i };
}
const GEO = {
  sph: () => g3Sphere(14, 20), box: () => g3Box(), cyl: () => g3Cyl(18), cone: () => g3Cone(18),
  sq: () => gSuper(0.45, 14, 20), sb: () => gSuper(0.22, 14, 20), sm: () => gSuper(0.75, 14, 20),
  dome: () => { const p = []; for (let k = 0; k <= 9; k++) { const a = k / 9 * Math.PI / 2; p.push([Math.cos(a), Math.sin(a)]); } p.unshift([0.001, 0], [0.98, 0]); return gLathe(p, 22); },
  tor: () => gTorus(0.16), tort: () => gTorus(0.09), smile: () => gTorus(0.13, Math.PI * 0.72, Math.PI * 1.14), frown: () => gTorus(0.13, Math.PI * 0.6, Math.PI * 0.2),
  arc: () => gTorus(0.09, Math.PI * 0.84, -Math.PI * 0.42),
  boot: () => gSuper(0.6, 10, 16),
  bell: () => gLathe([[0.001, 1], [0.5, 1], [0.62, 0.7], [0.72, 0.2], [0.86, -0.4], [1, -0.9], [0.98, -1], [0.001, -0.96]], 20),
  brim: () => gLathe([[0.001, 0.1], [0.6, 0.12], [0.85, 0.02], [1, 0.12], [1, 0.02], [0.85, -0.08], [0.001, -0.06]], 24),
  barrel: () => gLathe([[0.55, 1], [0.95, 1], [1, 0.9], [1, -0.9], [0.95, -1], [0.001, -1]], 16),
  flask: () => gLathe([[0.001, 1.45], [0.34, 1.45], [0.34, 1.3], [0.24, 1.25], [0.24, 0.85], [0.55, 0.7], [0.9, 0.3], [1, -0.15], [0.85, -0.65], [0.5, -0.95], [0.001, -1]], 18),
  gem: () => { const g = gLathe([[0.001, 1], [0.75, 0.25], [0.75, 0.1], [0.001, -1]], 6); return g; },
  petal: () => gSuper(1, 8, 12),
  head: () => gSurf((u, w) => { const y = u * Math.PI - PI_2, a = (w - 0.5) * TAU, c = Math.cos(y); return headSurf(Math.sin(a) * c, Math.sin(y), Math.cos(a) * c); }, 34, 48),
  bst: () => gBeast(0.55), bst2: () => gBeast(0.85), bst0: () => gBeast(0.12), torso: () => gTorso(),
  t0: () => gTuft(0, 0.8), t1: () => gTuft(0.9, 0.7), t2: () => gTuft(2.2, 0.6), t3: () => gTuft(-1.6, 0.6),
};
const EXT = {
  star: [], bolt: [[0.35, 1], [-0.45, -0.1], [-0.02, -0.1], [-0.3, -1], [0.5, 0.2], [0.08, 0.2]], heart: [[0, -0.9], [-0.9, 0], [-0.95, 0.5], [-0.55, 0.85], [0, 0.45], [0.55, 0.85], [0.95, 0.5], [0.9, 0]],
  gear: [], blade: [[0, -0.09], [0, 0.09], [0.82, 0.09], [1, 0], [0.82, -0.09]], katana: [[0, -0.05], [0, 0.05], [0.5, 0.085], [0.85, 0.16], [1.02, 0.25], [0.9, 0.08], [0.5, -0.02]],
  dagger: [[0, -0.13], [0, 0.13], [0.45, 0.12], [1, 0], [0.45, -0.12]], axe: [[-0.12, 0.2], [0.12, 0.2], [0.5, 0.72], [0, 0.88], [-0.5, 0.72]], scythe: [[0, 0], [0.05, 0.16], [0.5, 0.3], [1, 0.08], [0.55, 0.12], [0.2, 0]],
  arrow: [[1, 0], [0.3, 0.55], [0.3, 0.2], [-1, 0.2], [-1, -0.2], [0.3, -0.2], [0.3, -0.55]], boom: [[0, 0.16], [0.95, 0.85], [1.05, 0.6], [0.28, -0.12], [0.28, -0.12], [-0.28, -0.12], [-1.05, 0.6], [-0.95, 0.85]],
  crown: [[-1, -0.6], [-1.05, 0.55], [-0.5, 0], [0, 0.85], [0.5, 0], [1.05, 0.55], [1, -0.6]], tie: [[0, 1], [0.3, 0.8], [0.14, 0.55], [0.36, -0.7], [0, -1], [-0.36, -0.7], [-0.14, 0.55], [-0.3, 0.8]],
  wing: [[0, 0.1], [0.5, 0.65], [1.1, 0.8], [0.98, 0.5], [1.05, 0.3], [0.82, 0.15], [0.85, -0.08], [0.55, -0.1], [0.5, -0.35], [0.1, -0.25]],
  gunA: [[-0.1, 0.05], [-0.1, -0.06], [-0.03, -0.07], [-0.07, -0.2], [0.02, -0.22], [0.06, -0.08], [0.34, -0.07], [0.36, 0.05], [0.3, 0.08], [0, 0.08]],
  gunR: [[-0.3, 0.02], [-0.32, -0.13], [-0.24, -0.14], [-0.12, -0.05], [-0.06, -0.06], [-0.09, -0.18], [-0.01, -0.19], [0.04, -0.07], [0.4, -0.06], [0.42, 0.05], [0.1, 0.075], [-0.12, 0.06]],
  hook: [[0, 0], [0.12, 0.3], [0.5, 0.42], [0.78, 0.15], [0.7, 0.1], [0.45, 0.28], [0.22, 0.2], [0.12, 0]],
};
for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + Math.PI / 2, r = k % 2 ? 0.45 : 1; EXT.star.push([Math.cos(a) * r, Math.sin(a) * r]); }
for (let k = 0; k < 32; k++) { const a = k / 32 * TAU, r = (k % 4) < 2 ? 1 : 0.76; EXT.gear.push([Math.cos(a) * r, Math.sin(a) * r]); }
function geoOf(m) {
  let g = M3.geo.get(m); if (g) return g; const q = m.split(':');
  if (q[0] === 'x') g = gExt(EXT[q[1]], +q[2], q[3] ? +q[3] : null);
  else if (q[0] === 'hs') g = gHairShell(+q[1], +q[2], +q[3], +(q[4] || 0.09));
  else if (q[0] === 'cap') { const r0 = +q[1], r1 = +q[2], h = +q[3], p = []; for (let k = 0; k <= 5; k++) { const a = -Math.PI / 2 + k / 5 * Math.PI / 2; p.push([Math.max(0.0005, Math.cos(a) * r0), Math.sin(a) * r0]); } for (let k = 0; k <= 5; k++) { const a = k / 5 * Math.PI / 2; p.push([Math.max(0.0005, Math.cos(a) * r1), h + Math.sin(a) * r1]); } g = gLathe(p, 14); }
  else g = (GEO[m] || GEO.sph)();
  M3.geo.set(m, gFin(g)); return g;
}
/* частина між двома точками (руки, ноги, стволи) */
function sg(c, a, b, r0, r1, o) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], h = Math.hypot(d[0], d[1], d[2]) || 0.001, y = d.map((q) => q / h);
  let x = Math.abs(y[1]) > 0.95 ? [1, 0, 0] : [y[2], 0, -y[0]]; const l = Math.hypot(x[0], x[1], x[2]); x = x.map((q) => q / l);
  const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  const M = new Float32Array([x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, a[0], a[1], a[2], 1]);
  return Object.assign({ m: 'cap:' + r0.toFixed(3) + ':' + (r1 == null ? r0 : r1).toFixed(3) + ':' + h.toFixed(3), c, M }, o || {});
}
function at(parts, M, g) { for (const p of parts) { p.pre = p.pre ? m4mul(M, p.pre) : M; if (g != null) p.g = g; } return parts; }
function XT(c, n, d, pos, s, o) { return P3('x:' + n + ':' + d, c, pos, s, o); }

/* ---- шейдер: м’який «мульт»-світ, теплі світла й холодні тіні, блик, контур у колір деталі ---- */
g3Init = function () {
  if (G3.ok !== null) return G3.ok; G3.ok = false;
  try {
    const cv = document.createElement('canvas'); cv.width = cv.height = G3.size;
    const gl = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true, depth: true }); if (!gl) return false;
    const vs = 'attribute vec3 p;attribute vec3 n;attribute vec3 o;attribute vec4 c;attribute vec2 m;uniform mat4 M;uniform mat4 VP;uniform float ow;varying vec3 vn;varying vec4 vc;varying vec2 vm;varying float vy;void main(){vec4 w=M*vec4(p,1.0);vec3 q=normalize(mat3(M)*(o*2.0-1.0));w.xyz+=q*ow;vn=mat3(M)*(n*2.0-1.0);vc=c;vm=m;vy=p.y;gl_Position=VP*w;}';
    const fs = 'precision mediump float;varying vec3 vn;varying vec4 vc;varying vec2 vm;varying float vy;uniform float ol;uniform float fl;uniform vec3 tint;void main(){vec3 c=vc.rgb;float al=vc.a;' +
      'if(ol>0.5){gl_FragColor=vec4(mix(c*0.2,vec3(0.07,0.04,0.15),0.55),1.0);return;}' +
      'vec3 N=normalize(vn);vec3 L=normalize(vec3(-0.5,0.8,0.62));vec3 V=vec3(0.0,0.479,0.878);float d=dot(N,L)*0.5+0.5;' +
      'float s=smoothstep(0.40,0.50,d)*0.72+smoothstep(0.74,0.86,d)*0.28;vec3 lit=c*(0.98+0.16*smoothstep(0.7,1.0,d))+vec3(0.03,0.02,0.0);vec3 sh=c*vec3(0.60,0.56,0.76)+vec3(0.0,0.0,0.025);vec3 r=mix(sh,lit,s);' +
      'r*=mix(0.80,1.0,smoothstep(0.0,0.42,vy));float nv=clamp(dot(N,V),0.0,1.0);float rim=pow(1.0-nv,2.6)*smoothstep(-0.2,0.7,N.y);r+=rim*vec3(0.55,0.62,0.75)*0.55;' +
      'vec3 H=normalize(L+V);float sp=pow(clamp(dot(N,H),0.001,1.0),mix(14.0,60.0,vm.y));r+=smoothstep(0.3,0.9,sp)*vm.y*vm.y*0.65;' +
      'if(vm.x>0.5)r=c*(0.94+0.12*nv);r=mix(r,r*tint,0.0);r=mix(r,vec3(1.0),fl);gl_FragColor=vec4(r*al,al);}';
    const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link');
    gl.useProgram(pr); G3.loc = {}; for (const a of ['p', 'n', 'o', 'c', 'm']) { G3.loc[a] = gl.getAttribLocation(pr, a); gl.enableVertexAttribArray(G3.loc[a]); } for (const u of ['M', 'VP', 'ow', 'ol', 'fl']) G3.loc['u' + u] = gl.getUniformLocation(pr, u);
    G3.gl = gl; G3.cv = cv; G3.prog = pr; gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    /* контекст міг загубитися (згорнули гру) — тоді спокійно створюємо новий, а не лишаємось без 3D */
    cv.addEventListener('webglcontextlost', () => { G3.ok = null; G3.models.clear(); });
    G3.ok = true;
  } catch (e) { G3.ok = false; }
  return G3.ok;
};
function g3Free(m) { try { for (const b of m.b) { G3.gl.deleteBuffer(b.vb); G3.gl.deleteBuffer(b.ib); } } catch (e) { /* */ } }
g3Model = function (L) {
  const key = L._k3 || JSON.stringify(L, (k, v) => (k[0] === '_' ? undefined : v)); let m = G3.models.get(key);
  if (m) { G3.models.delete(key); G3.models.set(key, m); return m; }
  const fn = MODEL3[L.type]; if (!fn) return null; let parts = fn(L); if (typeof accessory3 === 'function') parts = accessory3(parts, L);
  const by = {};
  for (const p of parts) {
    if (!p) continue; const geo = geoOf(p.m); let M = p.M;
    if (!M) { M = m4t(p.p[0], p.p[1], p.p[2]); if (p.r) M = m4mul(M, m4mul(m4ry(p.r[1]), m4mul(m4rx(p.r[0]), m4rz(p.r[2])))); M = m4mul(M, m4s(p.s[0], p.s[1], p.s[2])); }
    if (p.pre) M = m4mul(p.pre, M);
    const l0 = M[0] * M[0] + M[1] * M[1] + M[2] * M[2] || 1, l1 = M[4] * M[4] + M[5] * M[5] + M[6] * M[6] || 1, l2 = M[8] * M[8] + M[9] * M[9] + M[10] * M[10] || 1;
    const col = hex3(p.c), a = p.a || 1, em = p.em ? 1 : 0, gs = p.gl || 0, ol = p.ol === 0 || a < 1 ? 0 : 1, k = (p.g || '') + '|' + (a < 1 ? 2 : ol), arr = by[k] || (by[k] = []), V = geo.v, O = geo.on, I = geo.i, det = M[0] * (M[5] * M[10] - M[6] * M[9]) - M[4] * (M[1] * M[10] - M[2] * M[9]) + M[8] * (M[1] * M[6] - M[2] * M[5]) < 0;
    let B_ = arr[arr.length - 1]; const nv = V.length / 6; if (!B_ || B_.n + nv > 65000) arr.push(B_ = { n: 0, p: [], q: [], i: [] }); const base = B_.n; B_.n += nv; const cr = Math.round(col[0] * 255), cg = Math.round(col[1] * 255), cb = Math.round(col[2] * 255), ca = Math.round(a * 255), ge = em * 255, gg = Math.round(gs * 255);
    const nq = (nx, ny, nz) => { const A = nx / l0, B = ny / l1, C = nz / l2, rx = M[0] * A + M[4] * B + M[8] * C, ry = M[1] * A + M[5] * B + M[9] * C, rz = M[2] * A + M[6] * B + M[10] * C, l = Math.hypot(rx, ry, rz) || 1; B_.q.push(Math.round((rx / l * 0.5 + 0.5) * 255), Math.round((ry / l * 0.5 + 0.5) * 255), Math.round((rz / l * 0.5 + 0.5) * 255), 0); };
    for (let q = 0; q < nv; q++) { const x = V[q * 6], y = V[q * 6 + 1], z = V[q * 6 + 2]; B_.p.push(M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14]); nq(V[q * 6 + 3], V[q * 6 + 4], V[q * 6 + 5]); nq(O[q * 3], O[q * 3 + 1], O[q * 3 + 2]); B_.q.push(cr, cg, cb, ca, ge, gg, 0, 0); }
    for (let q = 0; q < I.length; q += 3) { if (det) B_.i.push(base + I[q], base + I[q + 2], base + I[q + 1]); else B_.i.push(base + I[q], base + I[q + 1], base + I[q + 2]); }
  }
  /* пакуємо щільно: 28 байтів на вершину замість 60 + індекси */
  const gl = G3.gl; m = { b: [], hold: parts.hold || 'gun', piv: parts.piv || null };
  for (const k in by) for (const Q of by[k]) { const [g, t] = k.split('|'), buf = new ArrayBuffer(Q.n * 28), f = new Float32Array(buf), u = new Uint8Array(buf); for (let v = 0; v < Q.n; v++) { f[v * 7] = Q.p[v * 3]; f[v * 7 + 1] = Q.p[v * 3 + 1]; f[v * 7 + 2] = Q.p[v * 3 + 2]; for (let j = 0; j < 16; j++) u[v * 28 + 12 + j] = Q.q[v * 16 + j]; } const vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(Q.i), gl.STATIC_DRAW); m.b.push({ g, t: +t, vb, ib, n: Q.i.length }); m.sz = (m.sz || 0) + Q.n * 28 + Q.i.length * 2; }
  m.b.sort((a, b) => (a.t === 2) - (b.t === 2)); G3.models.set(key, m);
  if (G3.models.size > M3.max) { const f = G3.models.keys().next().value; g3Free(G3.models.get(f)); G3.models.delete(f); }
  return m;
};
/* рух руки залежить від зброї: постріл відкидає ствол, меч рубає, кидок замахується, лук натягується */
function armPose(hold, rec, t, sw) {
  const e = rec * rec * (3 - 2 * rec), id = Math.sin(t * 2.2);
  switch (hold) {
    case 'swing': return { rx: -0.75 + e * 1.75 + id * 0.04, ry: -0.35 + e * 0.75, dz: e * 0.1, body: e * 0.28 };
    case 'fist': return { rx: id * 0.05, ry: 0, dz: e * 0.3, body: e * 0.2 };
    case 'stab': return { rx: 0.1 + id * 0.04, ry: -0.2 + e * 0.2, dz: -0.05 + e * 0.28, body: e * 0.22 };
    case 'staff': return { rx: e * 0.7 + id * 0.03, ry: 0, dz: e * 0.08, body: e * 0.08 };
    case 'throw': return { rx: -0.35 + e * 1.35 + id * 0.05, ry: 0, dz: e * 0.12, body: e * 0.25 };
    case 'bow': return { rx: id * 0.015, ry: 0, dz: -e * 0.03, body: -e * 0.05 };
    case 'cast': return { rx: -0.1 + id * 0.06 - e * 0.15, ry: 0, dz: e * 0.16, body: e * 0.08 };
    default: return { rx: -e * 0.24 + id * 0.015, ry: 0, dz: -e * 0.11, body: -e * 0.1 };
  }
}
const VIEW3 = m4rx(0.46);
drawChar3D = function (ctx, L, x, y, s, o) {
  if (!g3Init()) return false; const model = g3Model(L); if (!model) return false;
  const gl = G3.gl, loc = G3.loc, tr = ctx.getTransform ? ctx.getTransform() : { a: 1, b: 0 }, k = Math.hypot(tr.a, tr.b) || 1, SPAN = 1.9; let n = Math.ceil(s * SPAN * k); n = n <= 96 ? 96 : n <= 160 ? 160 : n <= 256 ? 256 : n <= 384 ? 384 : 512;
  const t = o.t || 0, aim = o.aim == null ? 0.3 : o.aim, yaw = Math.atan2(Math.cos(aim), Math.sin(aim)) + (o.yaw || 0), mv = !!o.moving, ph = o.walk || 0, sw = mv ? Math.sin(ph) : 0, cw = mv ? Math.cos(ph) : 0, rec = Math.max(0, Math.min(1, o.recoil || 0));
  const bob = mv ? Math.abs(cw) * 0.05 : Math.sin(t * 2.4) * 0.008, br = mv ? 1 : 1 + Math.sin(t * 2.4) * 0.014, ap = armPose(model.hold, rec, t, sw);
  const VP = m4mul(new Float32Array([2 / SPAN, 0, 0, 0, 0, 2 / SPAN, 0, 0, 0, 0, -1 / 3, 0, 0, -1.2 / SPAN, 0, 1]), VIEW3);
  gl.viewport(0, 0, n, n); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, n, n); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.SCISSOR_TEST);
  gl.uniformMatrix4fv(loc.uVP, false, VP);
  const root = m4mul(m4t(0, bob + (o.z || 0), 0), m4ry(yaw)), pv = (M, a, b, c, R) => m4mul(M, m4mul(m4t(a, b, c), m4mul(R, m4t(-a, -b, -c))));
  const body = pv(root, 0, 0.3, 0, m4mul(m4mul(m4ry(sw * 0.1), m4rx((mv ? 0.1 : 0) + ap.body)), m4s(2 - br, br, 2 - br)));
  const head = pv(body, 0, 0.74, 0, m4mul(m4rz(mv ? sw * 0.04 : Math.sin(t * 1.1) * 0.025), m4rx((mv ? -0.06 : 0) - ap.body * 0.6))), pvA = model.piv || [0, 0.58, 0];
  const G_ = {
    '': body, head, base: root,
    eye: (t % 3.7 < 0.12 && t > 0.2) ? pv(head, 0, HY + 0.012, 0, m4s(1, 0.12, 1)) : head,
    legL: pv(root, -0.09, 0.37, 0, m4rx(sw * 0.75)), legR: pv(root, 0.09, 0.37, 0, m4rx(-sw * 0.75)),
    armL: pv(body, -0.21, 0.65, 0, m4rx(mv ? sw * -0.7 : Math.sin(t * 2.2) * 0.05)),
    arm: m4mul(pv(body, pvA[0], pvA[1], pvA[2], m4mul(m4ry(ap.ry), m4rx(ap.rx))), m4t(0, mv ? Math.abs(cw) * 0.012 : 0, ap.dz)),
    tail: pv(body, 0, 0.42, -0.12, m4mul(m4ry(mv ? sw * 0.25 : Math.sin(t * 2.6) * 0.16), m4rx(mv ? 0.28 + Math.abs(cw) * 0.12 : Math.sin(t * 1.7) * 0.05))),
    spin: pv(body, 0, 0, 0, m4ry(t * 1.5)),
  };
  gl.uniform1f(loc.ufl, o.flash || 0);
  for (const pass of [0, 1]) {
    gl.cullFace(pass ? gl.BACK : gl.FRONT); gl.uniform1f(loc.uol, pass ? 0 : 1); gl.uniform1f(loc.uow, pass ? 0 : n <= 160 ? 0.024 : 0.018);
    for (const b of model.b) {
      if (!pass && b.t !== 1) continue; gl.bindBuffer(gl.ARRAY_BUFFER, b.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ib);
      gl.vertexAttribPointer(loc.p, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(loc.n, 3, gl.UNSIGNED_BYTE, true, 28, 12); gl.vertexAttribPointer(loc.o, 3, gl.UNSIGNED_BYTE, true, 28, 16); gl.vertexAttribPointer(loc.c, 4, gl.UNSIGNED_BYTE, true, 28, 20); gl.vertexAttribPointer(loc.m, 2, gl.UNSIGNED_BYTE, true, 28, 24);
      gl.uniformMatrix4fv(loc.uM, false, G_[b.g] || body); if (b.t === 2) gl.depthMask(false); gl.drawElements(gl.TRIANGLES, b.n, gl.UNSIGNED_SHORT, 0); if (b.t === 2) gl.depthMask(true);
    }
  }
  ctx.save(); if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  if (!o.noShadow) { ctx.fillStyle = 'rgba(10,6,30,0.28)'; ellPath(ctx, x, y, 0.36 * s, 0.14 * s); ctx.fill(); }
  ctx.drawImage(G3.cv, 0, G3.size - n, n, n, x - SPAN / 2 * s, y - 1.55 * s, SPAN * s, SPAN * s); ctx.restore(); return true;
};
/* кеш кадрів у бою: 24 напрямки, 8 фаз кроку, 4 фази пострілу */
G3C.max = 420;
drawChar3DCached = function (ctx, L, x, y, s, o) {
  const tr = ctx.getTransform(), k = Math.hypot(tr.a, tr.b) || 1; let n = Math.min(256, Math.ceil(s * 1.9 * k / 16) * 16); const aim = o.aim == null ? 0.3 : o.aim, yb = Math.round((((aim % TAU) + TAU) % TAU) / TAU * 24) % 24;
  const wb = o.moving ? 1 + Math.floor((((o.walk || 0) % TAU) + TAU) % TAU / TAU * 8) % 8 : 0, r = o.recoil || 0, rb = r > 0.8 ? 3 : r > 0.45 ? 2 : r > 0.12 ? 1 : 0, fb = (o.flash || 0) > 0 ? 1 : 0;
  const lk = L._k3 || (L._k3 = JSON.stringify(L, (q, v) => (q[0] === '_' ? undefined : v))), key = lk + '|' + n + '|' + yb + '|' + wb + '|' + rb + '|' + fb; let c = G3C.map.get(key);
  if (!c) {
    if (!g3Init()) return false; c = document.createElement('canvas'); c.width = c.height = n; const x2 = c.getContext('2d'), sc = n / 1.9;
    if (!drawChar3D(x2, L, n / 2, 1.55 * sc, sc, { aim: yb / 24 * TAU, moving: !!wb, walk: wb ? (wb - 0.5) / 8 * TAU : 0, recoil: [0, 0.35, 0.7, 1][rb], flash: fb ? 0.75 : 0, noShadow: true, t: 0 })) return false;
    G3C.map.set(key, c); if (G3C.map.size > G3C.max) G3C.map.delete(G3C.map.keys().next().value);
  } else { G3C.map.delete(key); G3C.map.set(key, c); }
  const br = o.moving ? 0 : Math.sin((o.t || 0) * 2.4) * 0.012;
  ctx.save(); if (o.alpha != null) ctx.globalAlpha *= o.alpha; if (!o.noShadow) { ctx.fillStyle = 'rgba(10,6,30,0.28)'; ellPath(ctx, x, y, 0.36 * s, 0.14 * s); ctx.fill(); }
  ctx.translate(x, y - (o.z || 0) * s); ctx.scale(1 - br, 1 + br); ctx.drawImage(c, -0.95 * s, -1.55 * s, 1.9 * s, 1.9 * s); ctx.restore(); return true;
};
/* ---- портрети: ті самі нові моделі, крупним планом ---- */
function portrait3(id, skin, size) {
  size = size || 180; const cv = document.createElement('canvas'); cv.width = cv.height = size; const c = cv.getContext('2d'); if (!g3Init()) return '';
  const k = size / 0.92; if (!drawChar3D(c, lookOf(id, skin || 'base'), size * 0.5, size * 0.5 + 0.84 * k, k, { t: 0.6, aim: 1.05, noShadow: true })) return ''; return cv.toDataURL('image/png');
}
const _purl81 = portraitURL, P3U = new Map();
portraitURL = function (id, skin, size) {
  const L = BR[id]; if (!L || !use3D() || !MODEL3[(L.look || {}).type]) return _purl81(id, skin, size); const sz = (size || 180) > 100 ? 160 : 96, k = id + ':' + (skin || 'base') + ':' + sz; let u = P3U.get(k); if (u) return u;
  if (PORTRAIT_LAZY) return _purl81(id, skin, size);
  try { u = portrait3(id, skin, sz); } catch (e) { u = ''; } if (!u) return _purl81(id, skin, size); P3U.set(k, u); if (P3U.size > 1400) P3U.delete(P3U.keys().next().value); return u;
};
