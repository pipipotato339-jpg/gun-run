/* ===================== НОВІ СКЛАДНІ МЕХАНІКИ АТАК ===================== */
/* Ланцюгова блискавка, бумеранг, лазер, касетний постріл; у суперах — метеоритний дощ, повернення часу, двійник,
   дзеркальний щит, гравітаційна пастка, кружляючі леза. Легендарні й ультра бійці отримують найскладніші комбінації. */
const MX_ATK = {
  chain: { name: 'Ланцюгова блискавка', desc: 'Блискавка влучає в найближчого ворога й перескакує ще на трьох поруч.', range: 7, mk: (d) => ({ kind: 'chain', range: 7, dmg: Math.round(d * 0.95), jumps: 3, sfx: 'zap' }) },
  boomer: { name: 'Бумеранг', desc: 'Летить уперед і повертається назад, ранячи всіх на шляху двічі.', range: 7.5, mk: (d) => ({ kind: 'boomer', range: 7.5, speed: 15, dmg: Math.round(d * 0.7), r: 0.24, pierce: true, shape: 'shard', sph: 0.2, sfx: 'swish' }) },
  laser: { name: 'Промінь-лазер', desc: 'Миттєвий промінь пронизує всіх ворогів на лінії до стіни.', range: 9, mk: (d) => ({ kind: 'laser', range: 9, dmg: Math.round(d * 0.85), sph: 0.22, sfx: 'zap' }) },
  split: { name: 'Касетний постріл', desc: 'Снаряд у кінці польоту розлітається на шість осколків.', range: 7, mk: (d) => ({ kind: 'split', range: 6.5, speed: 13, dmg: Math.round(d * 0.6), r: 0.22, shape: 'glow', parts: 6, sph: 0.2, sfx: 'pew' }) },
};
const MX_SUP = {
  meteor: { name: 'Метеоритний дощ', desc: 'На ціль падають п’ять метеоритів. Червоні кола показують, куди влучить.', range: 8, mk: (d) => ({ kind: 'meteor', range: 8, dmg: Math.round(d * 0.75), n: 5, sfx: 'throw' }) },
  warp: { name: 'Повернення часу', desc: 'Повертає туди, де ти був 2,5 секунди тому, і лікує чверть здоров’я.', range: 6, mk: (d) => ({ kind: 'warp', range: 6, dmg: Math.round(d * 0.5), sfx: 'teleport' }) },
  clone: { name: 'Двійник', desc: 'Створює двійника, який 8 секунд б’ється разом з тобою.', range: 6, mk: (d) => ({ kind: 'clone', range: 6, dmg: d, sfx: 'teleport' }) },
  mirror: { name: 'Дзеркальний щит', desc: '3 секунди відбиває всі кулі назад у стрільців.', range: 6, mk: (d) => ({ kind: 'mirror', range: 6, dmg: d, t: 3, sfx: 'shield' }) },
  gravity: { name: 'Гравітаційна пастка', desc: 'Затягує ворогів у точку, а потім вибухає.', range: 7, mk: (d) => ({ kind: 'gravity', range: 7, dmg: Math.round(d * 1.1), r: 3.4, sfx: 'throw' }) },
  orbit: { name: 'Кружляючі леза', desc: 'Чотири леза 5 секунд кружляють навколо тебе й ріжуть усіх поруч.', range: 3, mk: (d) => ({ kind: 'orbit', range: 3, dmg: Math.round(d * 0.32), n: 4, t: 5, sfx: 'swish' }) },
};
/* суперздібності ультра-бійців: кілька механік разом */
const MX_ULTRA = [
  { name: 'Апокаліпсис', desc: 'Гравітаційна пастка стягує ворогів, і на них падає дощ із восьми метеоритів.', mk: (d) => ({ kind: 'ultra', combo: 'apoc', range: 8, dmg: d }) },
  { name: 'Злам часу', desc: 'Повертаєшся в минуле, а на старому місці лишається двійник.', mk: (d) => ({ kind: 'ultra', combo: 'time', range: 6, dmg: d }) },
  { name: 'Призма', desc: 'Дзеркальний щит і вісім лазерів на всі боки одразу.', mk: (d) => ({ kind: 'ultra', combo: 'prism', range: 9, dmg: d }) },
  { name: 'Буревій', desc: 'Блискавка б’є шістьох ворогів, а навколо тебе кружляють леза.', mk: (d) => ({ kind: 'ultra', combo: 'storm', range: 7, dmg: d }) },
  { name: 'Сингулярність', desc: 'Двійник і чорна діра, що вибухає з подвійною силою.', mk: (d) => ({ kind: 'ultra', combo: 'sing', range: 7, dmg: d }) },
];
(function mxAssign() {
  const AK = Object.keys(MX_ATK), SK = Object.keys(MX_SUP); let ui = 0;
  for (const d of BRAWLERS) {
    if (d.story || !d.attack || !d.super) continue;
    const h = hashStr('mx' + d.id) >>> 0, leg = d.rarity === 'legendary', ult = d.rarity === 'ultra', gen = /^g\d+$/.test(d.id);
    const ad = Math.max(500, (d.attack.dmg || 600) * (d.attack.count ? Math.min(d.attack.count, 4) * 0.7 : 1)), sd = Math.max(900, d.super.dmg || 1400);
    const swapA = ult || leg || (gen && (d.rarity === 'mythic' ? h % 10 < 6 : d.rarity === 'epic' ? h % 10 < 4 : h % 10 < 2));
    const swapS = ult || leg || (gen && (d.rarity === 'mythic' ? (h >>> 3) % 10 < 7 : d.rarity === 'epic' ? (h >>> 3) % 10 < 5 : (h >>> 3) % 10 < 3));
    if (swapA) { const k = AK[h % AK.length], A = MX_ATK[k], a = A.mk(ad * (ult ? 1.3 : leg ? 1.15 : 1)); a.name = stTxt(A.name); a.desc = stTxt(A.desc); if (ult) { a.jumps = 5; a.parts = 9; } a.orig = d.attack; d.attack = a; }
    if (ult) { const U = MX_ULTRA[ui++ % MX_ULTRA.length], s = U.mk(sd * 1.2); s.name = stTxt(U.name); s.desc = stTxt(U.desc); s.orig = d.super; d.super = s; }
    else if (swapS) { const k = SK[(h >>> 5) % SK.length], A = MX_SUP[k], s = A.mk(sd * (leg ? 1.15 : 1)); s.name = stTxt(A.name); s.desc = stTxt(A.desc); s.orig = d.super; d.super = s; }
  }
})();
function mxFoes(f) { return G.fighters.filter((e) => !e.dead && e.team !== f.team && !e.invuln && e.hp > 0); }
function mxLine(x1, y1, x2, y2, col, w, life) { (G.mxLines = G.mxLines || []).push({ x1, y1, x2, y2, col, w: w || 0.12, t: life || 0.25, max: life || 0.25 }); }
function mxChain(f, ang, ab, dmg, jumps) {
  let foes = mxFoes(f), cur = null, best = 1e9;
  for (const e of foes) { const d = Math.hypot(e.x - f.x, e.y - f.y); if (d > ab.range) continue; const da = Math.abs(((Math.atan2(e.y - f.y, e.x - f.x) - ang + Math.PI * 3) % TAU) - Math.PI); if (da > 0.8) continue; const sc = d + da * 3; if (sc < best) { best = sc; cur = e; } }
  if (!cur) { const tx = f.x + Math.cos(ang) * ab.range * 0.7, ty = f.y + Math.sin(ang) * ab.range * 0.7; mxLine(f.x, f.y, tx, ty, '#9fe0ff', 0.08, 0.15); return; }
  let px = f.x, py = f.y, dm = dmg; const hit = new Set();
  for (let j = 0; j <= jumps && cur; j++) {
    mxLine(px, py, cur.x, cur.y, j ? '#7ff0ff' : '#ffffff', 0.14, 0.3); dealDamage(cur, dm, f, {}); hit.add(cur); burstFx(cur.x, cur.y, 6, '#7ff0ff', { smax: 3, life: 0.3 });
    px = cur.x; py = cur.y; dm *= 0.75; let nx = null, nd = 3.4;
    for (const e of foes) { if (hit.has(e) || e.dead) continue; const d = Math.hypot(e.x - px, e.y - py); if (d < nd) { nd = d; nx = e; } }
    cur = nx;
  }
}
function mxLaser(f, ang, ab, dmg) {
  let ex = f.x, ey = f.y; const hit = new Set(), foes = mxFoes(f);
  for (let d = 0.3; d <= ab.range; d += 0.2) {
    const x = f.x + Math.cos(ang) * d, y = f.y + Math.sin(ang) * d; if (tAt(Math.floor(x), Math.floor(y)) === T_WALL || tAt(Math.floor(x), Math.floor(y)) === -1) break; ex = x; ey = y;
    for (const e of foes) if (!hit.has(e) && Math.hypot(e.x - x, e.y - y) < (e.r || 0.45) + 0.15) { hit.add(e); dealDamage(e, dmg, f, {}); burstFx(e.x, e.y, 5, '#ff4ad8', { smax: 2.5, life: 0.25 }); }
  }
  mxLine(f.x, f.y, ex, ey, '#ff4ad8', 0.22, 0.22); mxLine(f.x, f.y, ex, ey, '#ffffff', 0.08, 0.22);
}
function mxMeteors(f, cx, cy, n, dmg, spread) { G.mxMet = G.mxMet || []; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, r = i === 0 ? 0 : Math.random() * (spread || 2.2); G.mxMet.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, t: 0.75 + i * 0.16, max: 0.75 + i * 0.16, r: 1.3, dmg, owner: f, team: f.team }); } }
function mxGravity(f, x, y, ab, dmg, mul) { (G.mxGrav = G.mxGrav || []).push({ x, y, t: 1.3, r: ab.r || 3.4, dmg: dmg * (mul || 1), owner: f, team: f.team }); }
function mxClone(f, x, y) {
  const c = makeFighter(f.def, { name: (f.name || '') + ' ✦', level: f.level || 1, team: f.team, x, y, bot: true, skill: 0.6 });
  c.look = f.look; c.maxHp = c.hp = Math.round(f.maxHp * 0.4); c.decoyT = 8; c.decoy = true; c.vis = new Array(G.teams.length).fill(true); c.respawnT = 0; G.fighters.push(c);
  burstFx(x, y, 16, '#b45cff', { smax: 3, life: 0.5 });
}
function mxWarp(f) { const tr = f.mxTrail; if (!tr || !tr.length) return; const p = tr[0]; burstFx(f.x, f.y, 14, '#7ff0ff', { smax: 3, life: 0.4 }); f.x = p.x; f.y = p.y; f.mxTrail = []; heal(f, f.maxHp * 0.25, f); burstFx(f.x, f.y, 18, '#ffffff', { smax: 3, life: 0.5 }); if (f === G.player) { G.cam.x = f.x; G.cam.y = f.y; } }
const _fireMX = fireAbility;
fireAbility = function (f, ab, ang, d, isSuper, hyper) {
  if (!ab || !MX_KINDS[ab.kind]) return _fireMX(f, ab, ang, d, isSuper, hyper);
  f.facing = ang; f.aimT = 0.45; if (ab.sfx) Sound.play(ab.sfx, sfxVol(f));
  const dmg = (ab.dmg || 0) * dmgMul(f) * (hyper ? 1.3 : 1), dd = clamp(d || ab.range, 0.5, ab.range), tx = f.x + Math.cos(ang) * dd, ty = f.y + Math.sin(ang) * dd;
  switch (ab.kind) {
    case 'chain': mxChain(f, ang, ab, dmg, ab.jumps || 3); break;
    case 'laser': mxLaser(f, ang, ab, dmg); break;
    case 'boomer': { const b = makeBullet(f, f.team, f.x, f.y, ang, ab, dmg, isSuper, hyper); if (b) { b.mxBoom = 1; b.mxRange = ab.range; b.range = ab.range * 2.2; } break; }
    case 'split': { const b = makeBullet(f, f.team, f.x, f.y, ang, ab, dmg, isSuper, hyper); if (b) { b.mxSplit = ab.parts || 6; b.mxDmg = dmg * 0.55; } break; }
    case 'meteor': mxMeteors(f, tx, ty, ab.n || 5, dmg); break;
    case 'warp': mxWarp(f); break;
    case 'clone': mxClone(f, f.x + Math.cos(ang) * 1.2, f.y + Math.sin(ang) * 1.2); break;
    case 'mirror': f.mirrorT = ab.t || 3; break;
    case 'gravity': mxGravity(f, tx, ty, ab, dmg); break;
    case 'orbit': f.mxOrbit = { t: ab.t || 5, n: ab.n || 4, dmg, hit: {} }; break;
    case 'ultra': {
      if (ab.combo === 'apoc') { mxGravity(f, tx, ty, { r: 3.6 }, dmg * 0.6); setTimeout(() => { if (G) mxMeteors(f, tx, ty, 8, dmg * 0.55, 1.8); }, 500); }
      else if (ab.combo === 'time') { const ox = f.x, oy = f.y; mxWarp(f); mxClone(f, ox, oy); }
      else if (ab.combo === 'prism') { f.mirrorT = 3; for (let i = 0; i < 8; i++) mxLaser(f, ang + i * TAU / 8, { range: 8 }, dmg * 0.45); }
      else if (ab.combo === 'storm') { mxChain(f, ang, { range: 9 }, dmg * 0.7, 6); f.mxOrbit = { t: 4, n: 4, dmg: dmg * 0.25, hit: {} }; }
      else if (ab.combo === 'sing') { mxClone(f, f.x + Math.cos(ang) * 1.2, f.y + Math.sin(ang) * 1.2); mxGravity(f, tx, ty, { r: 4 }, dmg, 2); }
      shake(0.3, f.x, f.y); break;
    }
  }
};
const MX_KINDS = { chain: 1, laser: 1, boomer: 1, split: 1, meteor: 1, warp: 1, clone: 1, mirror: 1, gravity: 1, orbit: 1, ultra: 1 };
/* дзеркальний щит відбиває кулі */
const _dealMX = dealDamage;
dealDamage = function (t, amount, src, o) {
  if (t && t.mirrorT > 0 && src && src.t === 'b' && src.owner && src.owner !== t) { const a = Math.atan2(src.owner.y - t.y, src.owner.x - t.x); makeBullet(t, t.team, t.x, t.y, a, { speed: 17, range: 10, r: 0.2, shape: 'glow' }, amount, true, false); burstFx(t.x, t.y, 6, '#ffffff', { smax: 2, life: 0.2 }); return 0; }
  if (t && t.mirrorT > 0) amount *= 0.4;
  return _dealMX(t, amount, src, o);
};
const _stepMX = stepPlay;
stepPlay = function (dt) {
  const splits = G && G.projs ? G.projs.filter((b) => b.mxSplit && !b.dead).map((b) => ({ b, x: b.x, y: b.y })) : [];
  _stepMX(dt);
  if (!G || G.state !== 'play') return;
  if (G.net && !G.net.host) return;
  /* касетні снаряди розлітаються */
  for (const s of splits) { const b = s.b; if (!b.dead && G.projs.includes(b)) continue; const n = b.mxSplit, x = b.dead ? b.x : s.x, y = b.dead ? b.y : s.y; for (let i = 0; i < n; i++) makeBullet(b.owner, b.team, x, y, i * TAU / n + Math.random() * 0.2, { speed: 12, range: 2.6, r: 0.13, shape: 'spark' }, b.mxDmg || 200, false, false); burstFx(x, y, 10, '#ffe46b', { smax: 3, life: 0.3 }); }
  /* бумеранги повертаються */
  for (const b of G.projs) if (b.mxBoom === 1 && b.trav >= b.mxRange) { b.mxBoom = 2; const o = b.owner; const a = o ? Math.atan2(o.y - b.y, o.x - b.x) : b.ang + Math.PI; const sp = Math.hypot(b.vx, b.vy); b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp; b.ang = a; if (b.hit) b.hit.clear(); } else if (b.mxBoom === 2 && b.owner && !b.owner.dead) { const o = b.owner, a = Math.atan2(o.y - b.y, o.x - b.x), sp = Math.hypot(b.vx, b.vy); b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp; if (Math.hypot(o.x - b.x, o.y - b.y) < 0.5) b.dead = true; }
  /* метеорити */
  if (G.mxMet) { for (const m of G.mxMet) { m.t -= dt; if (m.t <= 0 && !m.done) { m.done = true; for (const e of G.fighters) if (!e.dead && e.team !== m.team && Math.hypot(e.x - m.x, e.y - m.y) < m.r + (e.r || 0.4)) dealDamage(e, m.dmg, m.owner, {}); burstFx(m.x, m.y, 22, '#ff8a1a', { smax: 5, life: 0.6 }); shake(0.15, m.x, m.y); Sound.play('blast', 0.4); } } G.mxMet = G.mxMet.filter((m) => !m.done); }
  /* гравітаційні пастки */
  if (G.mxGrav) { for (const g of G.mxGrav) { g.t -= dt; for (const e of G.fighters) { if (e.dead || e.team === g.team) continue; const dx = g.x - e.x, dy = g.y - e.y, d = Math.hypot(dx, dy); if (d < g.r && d > 0.3) moveCollide(e, dx / d * 4.5 * dt, dy / d * 4.5 * dt); } if (g.t <= 0 && !g.done) { g.done = true; for (const e of G.fighters) if (!e.dead && e.team !== g.team && Math.hypot(e.x - g.x, e.y - g.y) < g.r * 0.7) dealDamage(e, g.dmg, g.owner, {}); burstFx(g.x, g.y, 30, '#b45cff', { smax: 6, life: 0.7 }); shake(0.25, g.x, g.y); Sound.play('blast', 0.6); } } G.mxGrav = G.mxGrav.filter((g) => !g.done); }
  for (const f of G.fighters) {
    if (f.dead) continue;
    /* слід для «повернення часу» */
    if ((f.def.super && (f.def.super.kind === 'warp' || f.def.super.combo === 'time'))) { f.mxTT = (f.mxTT || 0) - dt; if (f.mxTT <= 0) { f.mxTT = 0.1; (f.mxTrail = f.mxTrail || []).push({ x: f.x, y: f.y }); if (f.mxTrail.length > 25) f.mxTrail.shift(); } }
    if (f.mirrorT > 0) f.mirrorT -= dt;
    if (f.decoyT > 0) { f.decoyT -= dt; if (f.decoyT <= 0) { f.dead = true; f.hp = 0; burstFx(f.x, f.y, 12, '#b45cff', { smax: 3, life: 0.4 }); } }
    if (f.mxOrbit) { const O = f.mxOrbit; O.t -= dt; if (O.t <= 0) { f.mxOrbit = null; continue; } for (let i = 0; i < O.n; i++) { const a = R.t * 5 + i * TAU / O.n, bx = f.x + Math.cos(a) * 1.3, by = f.y + Math.sin(a) * 1.3; for (const e of G.fighters) { if (e.dead || e.team === f.team) continue; if (Math.hypot(e.x - bx, e.y - by) < (e.r || 0.4) + 0.35 && (O.hit[e.id] || 0) <= G.time) { O.hit[e.id] = G.time + 0.35; dealDamage(e, O.dmg, f, {}); } } } }
  }
  G.fighters = G.fighters.filter((f) => !(f.decoy && f.dead));
  if (G.mxLines) { for (const l of G.mxLines) l.t -= dt; G.mxLines = G.mxLines.filter((l) => l.t > 0); }
};
const _rbMX = renderBattle;
renderBattle = function (dt) {
  _rbMX(dt);
  if (!G) return;
  const c = R.ctx, ts = R.ts, ox = R.W / 2 - G.cam.x * ts, oy = R.H / 2 - G.cam.y * ts, X = (x) => ox + x * ts, Y = (y) => oy + y * ts;
  c.save(); c.setTransform(R.k, 0, 0, R.k, 0, 0); c.lineCap = 'round';
  for (const l of G.mxLines || []) { c.globalAlpha = Math.max(0, l.t / l.max); c.strokeStyle = l.col; c.lineWidth = l.w * ts; c.beginPath(); const mx = (l.x1 + l.x2) / 2 + (Math.random() - 0.5) * 0.3, my = (l.y1 + l.y2) / 2 + (Math.random() - 0.5) * 0.3; c.moveTo(X(l.x1), Y(l.y1)); c.lineTo(X(mx), Y(my)); c.lineTo(X(l.x2), Y(l.y2)); c.stroke(); }
  c.globalAlpha = 1;
  for (const m of G.mxMet || []) { const k = 1 - m.t / m.max; c.strokeStyle = 'rgba(255,42,60,0.9)'; c.lineWidth = ts * 0.06; circPath(c, X(m.x), Y(m.y), m.r * ts); c.stroke(); c.fillStyle = 'rgba(255,42,60,' + (0.15 + k * 0.25) + ')'; circPath(c, X(m.x), Y(m.y), m.r * ts * k); c.fill(); if (k > 0.6) { c.fillStyle = '#ff8a1a'; circPath(c, X(m.x), Y(m.y) - (1 - k) * ts * 6, ts * 0.35); c.fill(); } }
  for (const g of G.mxGrav || []) { c.strokeStyle = 'rgba(180,92,255,0.8)'; c.lineWidth = ts * 0.06; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(X(g.x), Y(g.y), g.r * ts * (0.3 + i * 0.3), R.t * 4 + i, R.t * 4 + i + 4); c.stroke(); } c.fillStyle = '#000'; circPath(c, X(g.x), Y(g.y), ts * 0.35); c.fill(); }
  for (const f of G.fighters) {
    if (f.dead) continue;
    if (f.mirrorT > 0) { c.strokeStyle = 'rgba(200,240,255,' + (0.5 + Math.sin(R.t * 12) * 0.3) + ')'; c.lineWidth = ts * 0.08; circPath(c, X(f.x), Y(f.y) - ts * 0.3, ts * 0.85); c.stroke(); }
    if (f.mxOrbit) for (let i = 0; i < f.mxOrbit.n; i++) { const a = R.t * 5 + i * TAU / f.mxOrbit.n, bx = X(f.x + Math.cos(a) * 1.3), by = Y(f.y + Math.sin(a) * 1.3); c.save(); c.translate(bx, by); c.rotate(a * 3); c.fillStyle = '#e8eef8'; c.strokeStyle = INK; c.lineWidth = ts * 0.04; c.beginPath(); c.moveTo(0, -ts * 0.3); c.lineTo(ts * 0.1, 0); c.lineTo(0, ts * 0.3); c.lineTo(-ts * 0.1, 0); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    if (f.decoy) { c.fillStyle = 'rgba(180,92,255,0.25)'; circPath(c, X(f.x), Y(f.y), ts * 0.6); c.fill(); }
  }
  c.restore();
};

/* ---- онлайн: нові механіки працюють і в боях з людьми ----
   Хост рахує все сам, а гравцям надсилає ще й метеорити, пастки, промені та двійників. */
const _snapMX = netMakeSnap;
netMakeSnap = function () {
  const s = _snapMX();
  s.mx = { l: (G.mxLines || []).map((x) => primCopy(x, 0)), m: (G.mxMet || []).map((x) => primCopy(x, 0)), g: (G.mxGrav || []).map((x) => primCopy(x, 0)) };
  (s.f || []).forEach((sf, i) => { const f = G.fighters[i]; if (f && f.decoy) { sf.did = f.def.id; sf.decoy = true; } });
  return s;
};
const _gotMX = netGotSnap;
netGotSnap = function (s) {
  if (s && s.f && G && G.fighters) {
    const have = new Set(G.fighters.map((f) => f.id)), want = new Set(s.f.map((f) => f.id));
    for (const sf of s.f) if (sf.decoy && !have.has(sf.id) && BR[sf.did]) { const c = makeFighter(BR[sf.did], { name: sf.name || '', level: sf.level || 1, skin: sf.skin, team: sf.team, x: sf.x, y: sf.y }); c.nx = sf.x; c.ny = sf.y; (0); c.id = sf.id; c.decoy = true; c.vis = new Array(G.teams.length).fill(true); G.fighters.push(c); }
    G.fighters = G.fighters.filter((f) => !f.decoy || want.has(f.id));
  }
  _gotMX(s);
  if (s && s.mx && G) { G.mxLines = s.mx.l || []; G.mxMet = s.mx.m || []; G.mxGrav = s.mx.g || []; }
};
