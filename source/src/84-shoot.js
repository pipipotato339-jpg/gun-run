/* ===================== СТРІЛЬБА 2.0: СПАЛАХИ, ГІЛЬЗИ, ДИМ, СНАРЯДИ ЗА ЗБРОЄЮ ===================== */
/* Ефект пострілу народжується з кінчика зброї, яку боєць справді тримає в руках,
   а кинуті речі схожі на себе: бомба, колба, пиріг, спора, подарунок — а не завжди пиріжок. */
const HERO_WK = { klepka: 'shotgun', sova: 'crossbow', pyrizhok: 'pie', burmylo: 'glove', vykhor: 'dagger', kulbaba: 'puff', hayka: 'launcher', kometa: 'blaster', iskra: 'spark', teslia: 'hammer', lykhtar: 'lantern', mahnit: 'magnet', zhar: 'fire', kryhobor: 'sword', khvylia: 'crossbow', pufyk: 'spore', snowman: 'snow' };
function weaponOf(L) {
  if (!L) return 'pistol'; if (L._wk) return L._wk; let k = HERO_WK[L.type];
  if (L.type === 'gen') { const v = hashStr((L.body || '') + (L.wc || '') + (L.hair || '') + (L.hatc || '') + (L.skin || '')) >>> 0; k = L.weap || pickWeapon(L, (v >>> 3) % 97); }
  L._wk = k || 'pistol'; return L._wk;
}
const WK_FX = { gun: ['pistol', 'smg', 'shotgun', 'rifle', 'launcher'], ray: ['blaster', 'laser', 'spark', 'magnet', 'lantern', 'fire', 'orb', 'staffOrb', 'staffGem', 'staffStar', 'trident', 'puff'], str: ['bow', 'crossbow'] };
const WK_LEN = { pistol: 0.78, smg: 0.92, shotgun: 0.98, rifle: 1.05, launcher: 0.82, laser: 0.92, blaster: 0.88, crossbow: 0.86, magnet: 0.84, puff: 0.86, spark: 0.55, fire: 0.55 };
const SHFX = [];
function shotFx(e) {
  if (S.settings.quality === 'low') return; const wk = weaponOf(e.look), a = e.facing, len = WK_LEN[wk] || 0.6, col = (e.look && (e.look.wc || e.look.accent || e.look.tip || e.look.led)) || '#ffe46b';
  const x = e.x + Math.cos(a) * len * 0.92, y = e.y + Math.sin(a) * len * 0.62, z = 0.5, push = (o) => { if (SHFX.length < 160) SHFX.push(Object.assign({ x, y, z, a, t: 0, vx: 0, vy: 0, vz: 0 }, o)); };
  if (WK_FX.gun.includes(wk)) {
    const big = wk === 'shotgun' || wk === 'launcher'; push({ k: 'flash', l: 0.1, s: big ? 0.62 : 0.42 });
    for (let i = 0; i < (big ? 4 : 2); i++) push({ k: 'smoke', l: 0.45 + Math.random() * 0.25, s: 0.1 + Math.random() * 0.08, vx: Math.cos(a + (Math.random() - 0.5)) * 0.9, vy: Math.sin(a + (Math.random() - 0.5)) * 0.6, vz: 0.5 });
    if (wk !== 'launcher') push({ k: 'shell', x: e.x + Math.cos(a) * 0.25, y: e.y + Math.sin(a) * 0.2, l: 0.75, vx: Math.cos(a + 1.9) * (1 + Math.random()), vy: Math.sin(a + 1.9) * 0.8, vz: 2.6 + Math.random(), s: wk === 'shotgun' ? 1.4 : 1, col: wk === 'shotgun' ? '#ff4867' : '#ffcf4a' });
    for (let i = 0; i < 3; i++) { const q = a + (Math.random() - 0.5) * 0.7, v = 4 + Math.random() * 4; push({ k: 'spk', l: 0.16, vx: Math.cos(q) * v, vy: Math.sin(q) * v * 0.7, col: '#ffe46b' }); }
  } else if (WK_FX.ray.includes(wk)) { push({ k: 'ring', l: 0.24, s: 0.34, col }); push({ k: 'glow', l: 0.14, s: 0.36, col }); for (let i = 0; i < 4; i++) { const q = a + (Math.random() - 0.5) * 1.6, v = 1.5 + Math.random() * 2.5; push({ k: 'spk', l: 0.28, vx: Math.cos(q) * v, vy: Math.sin(q) * v * 0.7, vz: 0.6, col }); } }
  else if (WK_FX.str.includes(wk)) { push({ k: 'air', l: 0.16, s: 0.5, col: '#ffffff' }); }
  else push({ k: 'swoosh', x: e.x, y: e.y, l: 0.2, s: 0.8, col: '#ffffff' });
}
function drawShFx(ctx, X, Y, ts, dt) {
  for (let i = SHFX.length - 1; i >= 0; i--) {
    const p = SHFX[i]; p.t += dt; if (p.t >= p.l) { SHFX.splice(i, 1); continue; }
    if (p.k === 'shell') { p.vz -= 11 * dt; if (p.z <= 0.02 && p.vz < 0) { p.vz *= -0.35; p.vx *= 0.5; p.vy *= 0.5; } }
    p.x += p.vx * dt; p.y += p.vy * dt; p.z = Math.max(0, p.z + p.vz * dt);
    const k = p.t / p.l, x = X(p.x), y = Y(p.y) - p.z * ts; ctx.save(); ctx.translate(x, y);
    if (p.k === 'flash') { ctx.rotate(p.a); ctx.globalAlpha = 1 - k * 0.6; const s = p.s * ts * (0.7 + k * 0.5); for (const [c, m] of [['#ff8a1a', 1], ['#ffd34d', 0.72], ['#fffbe0', 0.42]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-s * 0.12, 0); for (const [u, w] of [[0.18, -0.26], [0.42, -0.5], [0.46, -0.16], [1.15, 0], [0.46, 0.16], [0.42, 0.5], [0.18, 0.26]]) ctx.lineTo(u * s * m, w * s * m); ctx.closePath(); ctx.fill(); } }
    else if (p.k === 'smoke') { ctx.globalAlpha = (1 - k) * 0.42; ctx.fillStyle = '#e8ecf4'; circPath(ctx, 0, 0, p.s * ts * (1 + k * 1.6)); ctx.fill(); }
    else if (p.k === 'shell') { ctx.rotate(p.t * 18); ctx.globalAlpha = k > 0.75 ? (1 - k) * 4 : 1; ctx.fillStyle = INK; ctx.fillRect(-ts * 0.05 * p.s, -ts * 0.028 * p.s, ts * 0.1 * p.s, ts * 0.056 * p.s); ctx.fillStyle = p.col; ctx.fillRect(-ts * 0.036 * p.s, -ts * 0.016 * p.s, ts * 0.072 * p.s, ts * 0.032 * p.s); }
    else if (p.k === 'spk') { ctx.globalAlpha = 1 - k; ctx.strokeStyle = p.col; ctx.lineWidth = ts * 0.035; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-p.vx * ts * 0.025, -p.vy * ts * 0.025); ctx.stroke(); }
    else if (p.k === 'ring') { ctx.rotate(p.a); ctx.globalAlpha = 1 - k; ctx.strokeStyle = p.col; ctx.lineWidth = ts * 0.06 * (1 - k * 0.6); ellPath(ctx, 0, 0, p.s * ts * (0.2 + k * 0.4), p.s * ts * (0.45 + k)); ctx.stroke(); }
    else if (p.k === 'glow') { ctx.globalAlpha = (1 - k) * 0.8; const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.s * ts); g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, p.col); g.addColorStop(1, rgba(p.col, 0)); ctx.fillStyle = g; circPath(ctx, 0, 0, p.s * ts); ctx.fill(); }
    else if (p.k === 'air') { ctx.rotate(p.a); ctx.globalAlpha = (1 - k) * 0.8; ctx.strokeStyle = p.col; ctx.lineWidth = ts * 0.03; for (const q of [-0.12, 0.12]) { ctx.beginPath(); ctx.moveTo(-p.s * ts * 0.3, q * ts); ctx.lineTo(p.s * ts * (0.2 + k), q * ts * 0.5); ctx.stroke(); } }
    else if (p.k === 'swoosh') { ctx.rotate(p.a); ctx.globalAlpha = (1 - k) * 0.55; ctx.fillStyle = p.col; const r = p.s * ts, e = -0.9 + k * 1.8; ctx.beginPath(); ctx.arc(0, 0, r, e - 0.7, e, false); ctx.arc(0, 0, r * 0.72, e, e - 0.7, true); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
}
const _deSH = drawEntity;
drawEntity = function (ctx, e, X, Y, ts) {
  if (e && e.kind === 'fighter' && !e.dummy) { const r = e.recoil || 0; if (r > (e._pr || 0) + 0.25) shotFx(e); e._pr = r; const m = e.muzzle; e.muzzle = 0; try { return _deSH(ctx, e, X, Y, ts); } finally { e.muzzle = m; } }
  return _deSH(ctx, e, X, Y, ts);
};
const _dfSH = drawFx;
drawFx = function (ctx, X, Y, ts) { _dfSH(ctx, X, Y, ts); if (SHFX.length) drawShFx(ctx, X, Y, ts, Math.min(0.05, R.dt || 0.016)); };
/* кинуті речі */
const LOB_DRAW = {
  bomb(c, r, t) { c.fillStyle = '#2e2e46'; circPath(c, 0, 0, r); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.45)'; ellPath(c, -r * 0.35, -r * 0.4, r * 0.25, r * 0.16, -0.6); c.fill(); c.fillStyle = '#8a93a8'; c.fillRect(-r * 0.25, -r * 1.2, r * 0.5, r * 0.3); c.strokeStyle = '#e8c890'; c.lineWidth = r * 0.16; c.beginPath(); c.moveTo(0, -r * 1.2); c.quadraticCurveTo(r * 0.5, -r * 1.7, r * 0.8, -r * 1.4); c.stroke(); c.fillStyle = '#ffe46b'; starPath(c, r * 0.8, -r * 1.4, r * (0.35 + 0.15 * Math.sin(t * 40)), r * 0.14, 6); c.fill(); },
  flask(c, r, t, col) { c.fillStyle = col; c.beginPath(); c.arc(0, r * 0.15, r * 0.95, -1.15, Math.PI + 1.15); c.lineTo(-r * 0.3, -r * 1.2); c.lineTo(r * 0.3, -r * 1.2); c.closePath(); c.fill(); c.stroke(); c.fillStyle = shade(col, 0.4); circPath(c, r * 0.3, r * 0.35, r * 0.18); c.fill(); circPath(c, -r * 0.2, r * 0.55, r * 0.12); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; ellPath(c, -r * 0.45, -r * 0.05, r * 0.16, r * 0.34, 0.4); c.fill(); c.fillStyle = '#8a5a34'; c.fillRect(-r * 0.34, -r * 1.42, r * 0.68, r * 0.32); },
  pie(c, r) { ellPath(c, 0, 0, r * 1.25, r * 0.8); c.fillStyle = '#e8a64a'; c.fill(); c.stroke(); c.strokeStyle = '#b06a22'; c.lineWidth = r * 0.16; for (const q of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo((q - 0.15) * r, -r * 0.4); c.lineTo((q + 0.15) * r, r * 0.2); c.stroke(); } c.fillStyle = 'rgba(255,255,255,.35)'; ellPath(c, -r * 0.4, -r * 0.4, r * 0.4, r * 0.12, -0.2); c.fill(); },
  cake(c, r) { rrPath(c, -r, -r * 0.4, r * 2, r * 1.2, r * 0.25); c.fillStyle = '#fff1d8'; c.fill(); c.stroke(); c.fillStyle = '#ff8ab8'; rrPath(c, -r, -r * 0.5, r * 2, r * 0.55, r * 0.25); c.fill(); for (const q of [-0.6, -0.1, 0.4]) { rrPath(c, q * r, -r * 0.2, r * 0.3, r * 0.6, r * 0.15); c.fill(); } c.fillStyle = '#ff2a4a'; circPath(c, 0, -r * 0.7, r * 0.26); c.fill(); c.stroke(); },
  spore(c, r, t) { c.fillStyle = 'rgba(184,240,122,.4)'; circPath(c, 0, 0, r * 1.5); c.fill(); c.fillStyle = '#b8f07a'; circPath(c, 0, 0, r); c.fill(); c.stroke(); c.fillStyle = '#e8ffc0'; for (let i = 0; i < 5; i++) { circPath(c, Math.cos(i * 1.26 + t * 4) * r * 0.55, Math.sin(i * 1.26 + t * 4) * r * 0.55, r * 0.17); c.fill(); } },
  snow(c, r) { c.fillStyle = '#ffffff'; circPath(c, 0, 0, r); c.fill(); c.stroke(); c.fillStyle = '#b8d8f4'; c.beginPath(); c.arc(0, 0, r * 0.92, 0.3, 2.2); c.quadraticCurveTo(r * 0.1, r * 0.4, r * 0.88, r * 0.27); c.fill(); },
  gift(c, r) { rrPath(c, -r, -r * 0.8, r * 2, r * 1.7, r * 0.2); c.fillStyle = '#ff3d55'; c.fill(); c.stroke(); c.fillStyle = '#ffe46b'; c.fillRect(-r * 0.2, -r * 0.8, r * 0.4, r * 1.7); c.fillRect(-r, -r * 0.15, r * 2, r * 0.35); c.lineWidth = r * 0.22; c.strokeStyle = '#ffe46b'; for (const s of [-1, 1]) { ellPath(c, s * r * 0.35, -r * 1.02, r * 0.32, r * 0.2, s * 0.5); c.stroke(); } },
};
const _dpSH = drawProj;
drawProj = function (ctx, p, X, Y, ts) {
  if (p && p.t === 'l') {
    const L = p.owner && p.owner.look, wk = L ? weaponOf(L) : 'bomb', big = p.shape === 'cake'; let k = big ? 'cake' : { flask: 'flask', bomb: 'bomb', pie: 'pie', spore: 'spore', snow: 'snow', gift: 'gift' }[wk] || (p.shape === 'pie' && wk !== 'pie' ? 'bomb' : 'bomb');
    const r = ts * (p.isSuper ? 0.3 : 0.19), x = X(p.x), y = Y(p.y) - p.z * ts - ts * 0.3; ctx.save(); ctx.translate(x, y); ctx.rotate((p.el || 0) * 7); ctx.lineWidth = ts * 0.045; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; LOB_DRAW[k](ctx, r, R.t, (L && L.wc) || '#7dff6a'); ctx.restore(); return;
  }
  if (p && p.t === 'b' && p.owner && p.owner.kind === 'fighter' && (p.trav || 0) < (WK_LEN[weaponOf(p.owner.look)] || 0.5) * 0.62) return; /* ще всередині ствола */
  if (p && p.shape === 'snow') { const x = X(p.x), y = Y(p.y); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ellPath(ctx, x, y, ts * p.r, ts * p.r * 0.45); ctx.fill(); ctx.save(); ctx.translate(x, y - ts * 0.45); ctx.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 1; i < 4; i++) { circPath(ctx, -p.vx / (Math.hypot(p.vx, p.vy) || 1) * ts * 0.16 * i, -p.vy / (Math.hypot(p.vx, p.vy) || 1) * ts * 0.16 * i, ts * p.r * (0.7 - i * 0.15)); ctx.fill(); } ctx.lineWidth = ts * 0.04; ctx.strokeStyle = INK; LOB_DRAW.snow(ctx, ts * p.r); ctx.restore(); return; }
  return _dpSH(ctx, p, X, Y, ts);
};
/* бійці в бою стали більшими — смужки над головою піднято, щоб не закривали капелюх */
const _dohSH = drawOverhead;
drawOverhead = function (ctx, f, x, y, ts) { return _dohSH(ctx, f, x, y - ts * 0.3, ts); };
