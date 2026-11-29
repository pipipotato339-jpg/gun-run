/* ===================== ГЕНЕРАТОР ВИГЛЯДУ АТАК + МЕГА-УЛЬТИ ===================== */
/* 16 форм × 12 кольорів × 6 слідів = 1152 різні на вигляд атаки. Кожен боєць має свою.
   Ультра-бійці отримують величезні мега-ульти, а Боб — Чорне цунамі: хвиля накриває арену, і всі б’ються на човнах. */
const VFX_SHAPES = ['orb', 'star', 'shard', 'ring', 'arrow', 'flame', 'moon', 'cube', 'heart', 'skull', 'bolt', 'leaf', 'bubble', 'note', 'petal', 'gem'];
const VFX_PAL = [['#ffffff', '#7fd3ff'], ['#ffe46b', '#ff8a1a'], ['#ff4867', '#ff9ab0'], ['#7dff6a', '#2fe08f'], ['#b45cff', '#e0b0ff'], ['#38b6ff', '#9ff6ff'], ['#ff8ad8', '#ffd0f0'], ['#ff5a1a', '#ffd23f'], ['#160c2c', '#b45cff'], ['#c7d0e6', '#ffffff'], ['#2fe0c8', '#d0fff6'], ['#ffd23f', '#ffffff']];
const VFX_TRAIL = ['none', 'sparks', 'smoke', 'ribbon', 'glitter', 'rings'];
const VFX_TOTAL = VFX_SHAPES.length * VFX_PAL.length * VFX_TRAIL.length;
(function () { for (const d of BRAWLERS) { if (!d) continue; const h = hashStr('vfx' + d.id) >>> 0; d.vfxId = h % VFX_TOTAL; } })();
function vfxOf(id) { return { s: VFX_SHAPES[id % VFX_SHAPES.length], c: VFX_PAL[Math.floor(id / VFX_SHAPES.length) % VFX_PAL.length], t: VFX_TRAIL[Math.floor(id / (VFX_SHAPES.length * VFX_PAL.length)) % VFX_TRAIL.length] }; }
const _mbVFX = makeBullet;
makeBullet = function (owner, team, x, y, ang, ab, dmg, isSuper, hyper) { const b = _mbVFX(owner, team, x, y, ang, ab, dmg, isSuper, hyper); if (b && owner && owner.def && owner.def.vfxId != null && (!ab || !ab.shape || ab.shape === 'dot' || ab.shape === 'glow' || ab.shape === 'bullet')) { b.vfx = owner.def.vfxId; if (owner.def.rarity === 'ultra' || owner.def.rarity === 'legendary') b.vbig = 1; } return b; };
function vfxShape(ctx, s, r, t, c) {
  ctx.fillStyle = c[0]; ctx.strokeStyle = '#160c2c'; ctx.lineWidth = Math.max(1.5, r * 0.18);
  const star = (n, ri) => { ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, rr = i % 2 ? r * ri : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); };
  switch (s) {
    case 'star': ctx.rotate(t * 6); star(5, 0.45); ctx.fill(); ctx.stroke(); break;
    case 'shard': ctx.beginPath(); ctx.moveTo(r * 1.4, 0); ctx.lineTo(-r * 0.6, -r * 0.55); ctx.lineTo(-r * 0.3, 0); ctx.lineTo(-r * 0.6, r * 0.55); ctx.closePath(); ctx.fill(); ctx.stroke(); break;
    case 'ring': ctx.lineWidth = r * 0.45; ctx.strokeStyle = c[0]; ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, TAU); ctx.stroke(); break;
    case 'arrow': ctx.beginPath(); ctx.moveTo(r * 1.5, 0); ctx.lineTo(r * 0.3, -r * 0.6); ctx.lineTo(r * 0.3, -r * 0.2); ctx.lineTo(-r * 1.1, -r * 0.2); ctx.lineTo(-r * 1.1, r * 0.2); ctx.lineTo(r * 0.3, r * 0.2); ctx.lineTo(r * 0.3, r * 0.6); ctx.closePath(); ctx.fill(); ctx.stroke(); break;
    case 'flame': { const f = 1 + Math.sin(t * 30) * 0.15; ctx.fillStyle = c[1]; ctx.beginPath(); ctx.moveTo(r * 1.1, 0); ctx.quadraticCurveTo(0, -r * f, -r * 1.6 * f, 0); ctx.quadraticCurveTo(0, r * f, r * 1.1, 0); ctx.fill(); ctx.fillStyle = c[0]; circPath(ctx, r * 0.3, 0, r * 0.5); ctx.fill(); break; }
    case 'moon': ctx.beginPath(); ctx.arc(0, 0, r, -1.9, 1.9); ctx.arc(-r * 0.5, 0, r * 0.8, 1.3, -1.3, true); ctx.closePath(); ctx.fill(); ctx.stroke(); break;
    case 'cube': ctx.rotate(t * 5); ctx.fillRect(-r * 0.75, -r * 0.75, r * 1.5, r * 1.5); ctx.strokeRect(-r * 0.75, -r * 0.75, r * 1.5, r * 1.5); break;
    case 'heart': ctx.rotate(-Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, r * 0.9); ctx.bezierCurveTo(-r * 1.4, -r * 0.1, -r * 0.6, -r * 1.1, 0, -r * 0.4); ctx.bezierCurveTo(r * 0.6, -r * 1.1, r * 1.4, -r * 0.1, 0, r * 0.9); ctx.fill(); ctx.stroke(); break;
    case 'skull': ctx.rotate(-Math.PI / 2); ctx.fillStyle = '#efe6d8'; circPath(ctx, 0, -r * 0.1, r); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#160c2c'; circPath(ctx, -r * 0.35, -r * 0.15, r * 0.25); ctx.fill(); circPath(ctx, r * 0.35, -r * 0.15, r * 0.25); ctx.fill(); ctx.fillRect(-r * 0.3, r * 0.45, r * 0.6, r * 0.2); break;
    case 'bolt': ctx.beginPath(); ctx.moveTo(r * 1.4, 0); ctx.lineTo(r * 0.2, -r * 0.7); ctx.lineTo(r * 0.3, -r * 0.1); ctx.lineTo(-r * 1.3, 0); ctx.lineTo(-r * 0.2, r * 0.7); ctx.lineTo(-r * 0.3, r * 0.1); ctx.closePath(); ctx.fill(); ctx.stroke(); break;
    case 'leaf': ctx.rotate(Math.sin(t * 10) * 0.4); ctx.beginPath(); ctx.ellipse(0, 0, r * 1.3, r * 0.55, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-r * 1.2, 0); ctx.lineTo(r * 1.2, 0); ctx.stroke(); break;
    case 'bubble': ctx.globalAlpha = 0.7; ctx.fillStyle = c[1]; circPath(ctx, 0, 0, r * 1.1); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = c[0]; ctx.stroke(); ctx.fillStyle = '#fff'; circPath(ctx, -r * 0.35, -r * 0.35, r * 0.25); ctx.fill(); break;
    case 'note': ctx.rotate(-Math.PI / 2 - Math.sin(t * 8) * 0.3); circPath(ctx, -r * 0.3, r * 0.5, r * 0.55); ctx.fill(); ctx.stroke(); ctx.fillRect(r * 0.15, -r * 1, r * 0.22, r * 1.5); ctx.fillRect(r * 0.15, -r * 1, r * 0.8, r * 0.25); break;
    case 'petal': ctx.rotate(t * 8); for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? c[1] : c[0]; ctx.beginPath(); ctx.ellipse(Math.cos(i * 1.256) * r * 0.55, Math.sin(i * 1.256) * r * 0.55, r * 0.5, r * 0.3, i * 1.256, 0, TAU); ctx.fill(); } ctx.fillStyle = '#ffd23f'; circPath(ctx, 0, 0, r * 0.3); ctx.fill(); break;
    case 'gem': ctx.beginPath(); ctx.moveTo(r * 1.2, 0); ctx.lineTo(0, -r * 0.8); ctx.lineTo(-r * 1.2, 0); ctx.lineTo(0, r * 0.8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.moveTo(0, -r * 0.8); ctx.lineTo(r * 0.4, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill(); break;
    default: { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, c[0]); g.addColorStop(1, c[1]); ctx.fillStyle = g; circPath(ctx, 0, 0, r); ctx.fill(); ctx.stroke(); }
  }
}
const _dpVFX = drawProj;
drawProj = function (ctx, p, X, Y, ts) {
  if (!p || p.t === 'l' || p.vfx == null) return _dpVFX(ctx, p, X, Y, ts);
  const V = vfxOf(p.vfx), x = X(p.x), y = Y(p.y) - ts * 0.45, r = ts * Math.max(0.12, p.r || 0.15) * (p.vbig ? 1.6 : 1.15), t = R.t + (p.life || 0);
  const sp = Math.hypot(p.vx || 0, p.vy || 0) || 1, ux = -(p.vx || 0) / sp, uy = -(p.vy || 0) / sp;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ellPath(ctx, x, y + ts * 0.45, r * 0.9, r * 0.4); ctx.fill();
  ctx.fillStyle = rgba(V.c[1], 0.3); circPath(ctx, x, y, r * (p.vbig ? 2.2 : 1.6)); ctx.fill();
  /* слід */
  if (V.t === 'ribbon') { ctx.strokeStyle = rgba(V.c[1], 0.6); ctx.lineCap = 'round'; ctx.lineWidth = r * 1.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + ux * r * 5, y + uy * r * 5); ctx.stroke(); ctx.lineWidth = r * 0.5; ctx.strokeStyle = rgba(V.c[0], 0.8); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + ux * r * 3, y + uy * r * 3); ctx.stroke(); }
  else if (V.t === 'sparks') for (let i = 1; i <= 4; i++) { ctx.fillStyle = rgba(V.c[i % 2], 0.8 - i * 0.15); const j = Math.sin(t * 40 + i * 7) * r * 0.6; ctx.fillRect(x + ux * r * i * 1.2 - uy * j, y + uy * r * i * 1.2 + ux * j, r * 0.35, r * 0.35); }
  else if (V.t === 'smoke') for (let i = 1; i <= 3; i++) { ctx.fillStyle = 'rgba(160,160,180,' + (0.35 - i * 0.09) + ')'; circPath(ctx, x + ux * r * i * 1.6, y + uy * r * i * 1.6, r * (0.6 + i * 0.25)); ctx.fill(); }
  else if (V.t === 'glitter') for (let i = 1; i <= 5; i++) { if (Math.sin(t * 25 + i * 3) < 0) continue; ctx.fillStyle = '#ffffff'; const j = Math.cos(t * 13 + i) * r; ctx.fillRect(x + ux * r * i - uy * j, y + uy * r * i + ux * j, 2, 2); }
  else if (V.t === 'rings') for (let i = 1; i <= 3; i++) { ctx.strokeStyle = rgba(V.c[1], 0.6 - i * 0.15); ctx.lineWidth = 2; circPath(ctx, x + ux * r * i * 1.5, y + uy * r * i * 1.5, r * (0.5 + i * 0.2)); ctx.stroke(); }
  ctx.translate(x, y); ctx.rotate(Math.atan2(p.vy || 0, p.vx || 1));
  vfxShape(ctx, V.s, r, t, V.c);
  ctx.restore();
};
/* ---- мега-ульти ультра-бійців ---- */
const MEGA = {
  tsunami: ['Чорне цунамі', 'Величезна чорна хвиля змиває арену. Потім усі 10 секунд б’ються на човнах!'],
  iceage: ['Льодовиковий період', 'Усі вороги поруч замерзають, а арена вкривається кригою.'],
  laser: ['Небесний промінь', 'Через усю арену б’є гігантський промінь.'],
  quake: ['Землетрус', 'Три ударні хвилі розходяться колами й підкидають ворогів.'],
  dragon: ['Вогняний дракон', 'Величезний вогняний дракон летить уперед крізь усіх.'],
};
const MEGA_K = ['iceage', 'laser', 'quake', 'dragon'];
(function () {
  for (const d of BRAWLERS) {
    if (!d || d.rarity !== 'ultra' || !d.super) continue;
    const k = d.id === 'bob' ? 'tsunami' : MEGA_K[(hashStr('mega' + d.id) >>> 0) % MEGA_K.length];
    d.megaSuper = k; d.super.megaOrig = { name: d.super.name, desc: d.super.desc }; d.super.name = MEGA[k][0]; d.super.desc = MEGA[k][1];
  }
})();
const _faMEGA = fireAbility;
fireAbility = function (f, ab, ang, d, isSuper, hyper) {
  if (!isSuper || !f || !f.def || !f.def.megaSuper || !G || G.storyF || G.p2w) return _faMEGA(f, ab, ang, d, isSuper, hyper);
  f.facing = ang; f.aimT = 0.45; const k = f.def.megaSuper, lm = f.lvlMul || 1;
  G.mg = G.mg || { rings: [], beams: [] };
  if (k === 'tsunami') {
    const dir = f.x < G.w / 2 ? 1 : -1; G.mg.wave = { x: dir > 0 ? -2 : G.w + 2, dir, team: f.team, owner: f, hit: [], dmg: 2400 * lm };
    setBanner('🌊 ' + stTxt('ЧОРНЕ ЦУНАМІ!'), 'bad', 1.8); Sound.play('boom', 1); shake(1, f.x, f.y);
  } else if (k === 'iceage') {
    for (const e of G.fighters) if (!e.dead && e.team !== f.team && Math.hypot(e.x - f.x, e.y - f.y) < 7.5) { e.stunT = Math.max(e.stunT || 0, 2); e.slowT = Math.max(e.slowT || 0, 4.5); e.slowF = 0.5; dealDamage(e, 900 * lm, f, {}); burstFx(e.x, e.y, 14, '#9ff6ff', { smax: 3, life: 0.6 }); }
    G.mg.ice = 1.2; Sound.play('blast', 0.8); shake(0.5, f.x, f.y);
  } else if (k === 'laser') { G.mg.beams.push({ x: f.x, y: f.y, a: ang, t: 0, team: f.team, owner: f, dmg: 2800 * lm, done: false }); Sound.play('laser', 1); }
  else if (k === 'quake') { for (let i = 0; i < 3; i++) G.mg.rings.push({ x: f.x, y: f.y, t: -i * 0.35, team: f.team, owner: f, dmg: 950 * lm, hit: [] }); shake(1.2, f.x, f.y); Sound.play('slam', 1); }
  else if (k === 'dragon') { const b = makeBullet(f, f.team, f.x, f.y, ang, { speed: 8, range: 13, r: 0.75, pierce: true, knock: 1.2, sph: 0 }, 1700 * lm, true, hyper); if (b) { b.dragon = 1; b.vfx = null; } Sound.play('rocket', 1); }
  if (f.isPlayer) vibrate(40);
};
const _stepMEGA = stepPlay;
stepPlay = function (dt) {
  _stepMEGA(dt);
  const M = G && G.mg; if (!M || G.state !== 'play') return;
  const host = !G.net || G.net.host;
  if (M.ice > 0) M.ice -= dt;
  if (M.wave) {
    const W = M.wave; W.x += W.dir * 10 * dt;
    if (host) for (const e of G.fighters) if (!e.dead && e.team !== W.team && !W.hit.includes(e.id) && Math.abs(e.x - W.x) < 1.6) { W.hit.push(e.id); dealDamage(e, W.dmg, W.owner, {}); if (!e.dead) { knockback(e, e.x - W.dir, e.y, 2.5); e.stunT = Math.max(e.stunT || 0, 0.5); } }
    if (W.x > G.w + 3 || W.x < -3) { M.wave = null; M.flood = 10; setBanner('⛵ ' + stTxt('ВСІ НА ЧОВНИ!'), 'info', 1.6); }
  }
  if (M.flood > 0) { M.flood -= dt; if (M.flood <= 0) { M.flood = 0; for (const f of G.fighters) if (!f.dead && blocksMove(Math.floor(f.x), Math.floor(f.y))) unstick(f); } }
  for (const B of M.beams) { B.t += dt; if (B.t >= 0.6 && !B.done && host) { B.done = true; const c = Math.cos(B.a), s = Math.sin(B.a); for (const e of G.fighters) { if (e.dead || e.team === B.team) continue; const dx = e.x - B.x, dy = e.y - B.y, along = dx * c + dy * s, perp = Math.abs(-dx * s + dy * c); if (along > 0 && along < 16 && perp < 1.2) dealDamage(e, B.dmg, B.owner, {}); } shake(0.6, B.x, B.y); } }
  M.beams = M.beams.filter((B) => B.t < 1.1);
  for (const Q of M.rings) { Q.t += dt; const rr = Q.t * 8; if (host && Q.t > 0) for (const e of G.fighters) { if (e.dead || e.team === Q.team || Q.hit.includes(e.id)) continue; const d = Math.hypot(e.x - Q.x, e.y - Q.y); if (Math.abs(d - rr) < 0.8) { Q.hit.push(e.id); dealDamage(e, Q.dmg, Q.owner, {}); if (!e.dead) e.stunT = Math.max(e.stunT || 0, 0.35); } } }
  M.rings = M.rings.filter((Q) => Q.t < 0.9);
};
/* під час повені вода прохідна — усі пливуть на човнах */
const _bmMEGA = blocksMove;
blocksMove = function (tx, ty) { if (G && G.mg && G.mg.flood > 0 && tAt(tx, ty) === T_WATER) return false; return _bmMEGA(tx, ty); };
const _rbMEGA = renderBattle;
renderBattle = function (dt) {
  _rbMEGA(dt);
  const M = G && G.mg; if (!M) return;
  const c = R.ctx, ts = R.ts, sx = (x) => R.W / 2 + (x - G.cam.x) * ts, sy = (y) => R.H / 2 + (y - G.cam.y) * ts;
  c.save(); c.setTransform(R.k, 0, 0, R.k, 0, 0);
  if (M.wave) {
    const x = sx(M.wave.x), w = ts * 2.6, dir = M.wave.dir;
    const g = c.createLinearGradient(x - dir * w * 2, 0, x + dir * w * 0.3, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.7, 'rgba(5,5,15,0.92)'); g.addColorStop(1, 'rgba(5,5,15,0.98)');
    c.fillStyle = g; c.fillRect(Math.min(x - dir * w * 2, x + dir * w * 0.3), 0, w * 2.3, R.H);
    c.fillStyle = '#ffffff'; for (let y = 0; y < R.H; y += 14) { const fx = x + dir * (w * 0.25 + Math.sin(y * 0.08 + R.t * 9) * 8); circPath(c, fx, y, 6 + Math.sin(y + R.t * 7) * 2); c.fill(); }
  }
  for (const B of M.beams) { const x = sx(B.x), y = sy(B.y) - ts * 0.4, L = 16 * ts, wid = B.t < 0.6 ? 3 : ts * 2.2 * (1 - (B.t - 0.6) / 0.5); c.save(); c.translate(x, y); c.rotate(B.a); c.fillStyle = B.t < 0.6 ? 'rgba(255,72,103,0.6)' : 'rgba(255,255,255,0.95)'; c.fillRect(0, -wid / 2, L, wid); if (B.t >= 0.6) { c.fillStyle = 'rgba(127,240,255,0.6)'; c.fillRect(0, -wid, L, wid * 2); } c.restore(); }
  for (const Q of M.rings) { if (Q.t < 0) continue; c.strokeStyle = 'rgba(200,150,90,' + (1 - Q.t / 0.9) + ')'; c.lineWidth = ts * 0.4; circPath(c, sx(Q.x), sy(Q.y), Q.t * 8 * ts); c.stroke(); }
  if (M.ice > 0) { c.fillStyle = 'rgba(160,230,255,' + 0.35 * M.ice + ')'; c.fillRect(0, 0, R.W, R.H); }
  for (const p of G.projs) if (p.dragon) { const x = sx(p.x), y = sy(p.y) - ts * 0.5, a = Math.atan2(p.vy, p.vx); c.save(); c.translate(x, y); c.rotate(a); const u = ts;
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#ff8a1a' : '#ff2a3c'; circPath(c, -u * (0.5 + i * 0.45), Math.sin(R.t * 10 + i) * u * 0.25, u * (0.55 - i * 0.06)); c.fill(); }
    c.fillStyle = '#ff2a3c'; c.strokeStyle = '#160c2c'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, u * 0.75, u * 0.5, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#ffe46b'; c.beginPath(); c.moveTo(u * 0.6, -u * 0.1); c.lineTo(u * 1.2, 0); c.lineTo(u * 0.6, u * 0.15); c.fill(); c.fillStyle = '#fff'; circPath(c, u * 0.25, -u * 0.2, u * 0.1); c.fill();
    c.fillStyle = 'rgba(255,90,26,0.7)'; c.beginPath(); c.moveTo(-u * 0.2, -u * 0.3); c.lineTo(-u * 0.8, -u * 1.1 + Math.sin(R.t * 12) * u * 0.2); c.lineTo(-u * 1.1, -u * 0.3); c.fill(); c.beginPath(); c.moveTo(-u * 0.2, u * 0.3); c.lineTo(-u * 0.8, u * 1.1 - Math.sin(R.t * 12) * u * 0.2); c.lineTo(-u * 1.1, u * 0.3); c.fill(); c.restore(); }
  c.restore();
};
/* онлайн: гравці бачать хвилю, повінь, промені й кола */
const _snapMEGA = netMakeSnap;
netMakeSnap = function () { const s = _snapMEGA(); const M = G && G.mg; if (M) s.mg = { w: M.wave ? [Math.round(M.wave.x * 10) / 10, M.wave.dir] : 0, f: Math.round((M.flood || 0) * 10) / 10, i: Math.round((M.ice || 0) * 10) / 10, b: M.beams.map((B) => [B.x, B.y, B.a, B.t]), r: M.rings.map((Q) => [Q.x, Q.y, Q.t]) }; return s; };
const _gotMEGA = netGotSnap;
netGotSnap = function (s) { _gotMEGA(s); if (s && s.mg && G) { const m = s.mg; G.mg = { wave: m.w ? { x: m.w[0], dir: m.w[1], team: -1, hit: [] } : null, flood: m.f, ice: m.i, beams: (m.b || []).map((a) => ({ x: a[0], y: a[1], a: a[2], t: a[3], done: true })), rings: (m.r || []).map((a) => ({ x: a[0], y: a[1], t: a[2], hit: [] })) }; } };
/* повінь малюється під бійцями й стінами: непрозора вода, хвилі й човни */
const _decMEGA = drawModeDecals;
drawModeDecals = function (ctx, X, Y, ts) {
  _decMEGA(ctx, X, Y, ts);
  const M = G && G.mg; if (!M || !(M.flood > 0)) return;
  const a = Math.min(1, M.flood / 1.2, (10 - M.flood) / 0.6 + 0.2);
  ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, a));
  const x0 = X(0), y0 = Y(0), w = G.w * ts, h = G.h * ts;
  const g = ctx.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, '#1a4f9a'); g.addColorStop(1, '#0e2f66'); ctx.fillStyle = g; ctx.fillRect(x0, y0, w, h);
  ctx.strokeStyle = 'rgba(170,215,255,0.55)'; ctx.lineWidth = Math.max(2, ts * 0.05);
  for (let yy = 0; yy < G.h; yy += 1.2) { ctx.beginPath(); for (let xx = 0; xx <= G.w; xx += 0.5) { const py = Y(yy + 0.5) + Math.sin(xx * 1.3 + R.t * 3 + yy) * ts * 0.08; if (xx === 0) ctx.moveTo(X(xx), py); else ctx.lineTo(X(xx), py); } ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 40; i++) { const fx = ((i * 7.3 + R.t * 0.6) % G.w), fy = (i * 3.7) % G.h; ctx.fillRect(X(fx), Y(fy) + Math.sin(R.t * 4 + i) * 3, ts * 0.25, ts * 0.06); }
  for (const f of G.fighters) {
    if (f.dead || (f.invisT > 0 && G.player && f.team !== G.player.team)) continue;
    const x = X(f.x), y = Y(f.y) + ts * 0.12, bob = Math.sin(R.t * 3 + f.id) * ts * 0.04;
    ctx.fillStyle = '#8a5a2a'; ctx.strokeStyle = '#160c2c'; ctx.lineWidth = Math.max(2, ts * 0.05);
    ctx.beginPath(); ctx.moveTo(x - ts * 0.62, y - ts * 0.08 + bob); ctx.lineTo(x + ts * 0.62, y - ts * 0.08 + bob); ctx.lineTo(x + ts * 0.42, y + ts * 0.26 + bob); ctx.lineTo(x - ts * 0.42, y + ts * 0.26 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5a3a1a'; ctx.fillRect(x - ts * 0.5, y - ts * 0.08 + bob, ts, ts * 0.07);
  }
  ctx.restore();
};
