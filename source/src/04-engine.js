/* ===================== РУШІЙ БОЮ ===================== */
const T_FLOOR = 0, T_WALL = 1, T_WATER = 2, T_BUSH = 3, T_GOAL = 4;
const DX8 = [1, -1, 0, 0, 1, 1, -1, -1], DY8 = [0, 0, 1, -1, 1, -1, 1, -1];
const TEAM_COLORS = ['#38b6ff', '#ff4867'];
let G = null;
let UID = 1;

function expandMap(m) {
  if (m.full) return m.full.slice();
  const q = m.q, share = m.share !== false;
  const rows = q.map((r) => { const rev = r.split('').reverse().join(''); return share ? r + rev.slice(1) : r + rev; });
  const swap = { 2: '1', S: 's', g: 'h' };
  const bottom = (share ? rows.slice(0, -1) : rows.slice()).reverse().map((r) => r.replace(/[2Sg]/g, (c) => swap[c]));
  return rows.concat(bottom);
}
function parseMap(def) {
  const rows = expandMap(def);
  const h = rows.length, w = rows[0].length;
  const tiles = new Uint8Array(w * h);
  const o = { w, h, tiles, spawns: [[], []], P: [], boxes: [], D: [], M: [], Tt: [], mine: null, ball: null, zone: null, star: null, safes: [null, null] };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ch = rows[y][x] || '.'; let t = T_FLOOR; const p = { x: x + 0.5, y: y + 0.5 };
      switch (ch) {
        case '#': t = T_WALL; break;
        case '~': t = T_WATER; break;
        case 'b': t = T_BUSH; break;
        case 'g': case 'h': t = T_GOAL; break;
        case '1': o.spawns[0].push(p); break;
        case '2': o.spawns[1].push(p); break;
        case 'G': o.mine = p; break;
        case 'O': o.ball = p; break;
        case 'Z': o.zone = p; break;
        case '*': o.star = p; break;
        case 's': o.safes[0] = p; break;
        case 'S': o.safes[1] = p; break;
        case 'x': o.boxes.push(p); break;
        case 'P': o.P.push(p); break;
        case 'D': o.D.push(p); break;
        case 'M': o.M.push(p); break;
        case 'T': o.Tt.push(p); break;
        default: break;
      }
      tiles[y * w + x] = t;
    }
  }
  return o;
}

/* ---- плитки ---- */
function tAt(tx, ty) { if (tx < 0 || ty < 0 || tx >= G.w || ty >= G.h) return -1; return G.tiles[ty * G.w + tx]; }
function tileAt(x, y) { return tAt(Math.floor(x), Math.floor(y)); }
function blocksMove(tx, ty) { const t = tAt(tx, ty); return t === -1 || t === T_WALL || t === T_WATER || t === T_GOAL; }
function blocksShot(tx, ty) { const t = tAt(tx, ty); return t === -1 || t === T_WALL; }
function blocked(tx, ty) { return blocksMove(tx, ty) || G.occ[ty * G.w + tx] > 0; }
function losClear(x0, y0, x1, y1) {
  let tx = Math.floor(x0), ty = Math.floor(y0); const ex = Math.floor(x1), ey = Math.floor(y1);
  const dx = x1 - x0, dy = y1 - y0; const stepX = dx > 0 ? 1 : -1, stepY = dy > 0 ? 1 : -1;
  const tDX = dx !== 0 ? Math.abs(1 / dx) : Infinity, tDY = dy !== 0 ? Math.abs(1 / dy) : Infinity;
  let tMX = dx !== 0 ? (dx > 0 ? tx + 1 - x0 : x0 - tx) * tDX : Infinity;
  let tMY = dy !== 0 ? (dy > 0 ? ty + 1 - y0 : y0 - ty) * tDY : Infinity;
  let n = 0;
  while ((tx !== ex || ty !== ey) && n++ < 120) {
    if (tMX < tMY) { tMX += tDX; tx += stepX; } else { tMY += tDY; ty += stepY; }
    if (blocksShot(tx, ty)) return false;
  }
  return true;
}
function rayLen(x0, y0, ang, max) {
  const c = Math.cos(ang), s = Math.sin(ang);
  for (let d = 0.3; d < max; d += 0.12) { if (blocksShot(Math.floor(x0 + c * d), Math.floor(y0 + s * d))) return d; }
  return max;
}
function walkClear(x0, y0, x1, y1, r) {
  const d = Math.hypot(x1 - x0, y1 - y0); const n = Math.max(1, Math.ceil(d / 0.3)); r *= 0.92;
  for (let i = 1; i <= n; i++) {
    const k = i / n, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k;
    if (blocked(Math.floor(x - r), Math.floor(y - r)) || blocked(Math.floor(x + r), Math.floor(y - r)) || blocked(Math.floor(x - r), Math.floor(y + r)) || blocked(Math.floor(x + r), Math.floor(y + r))) return false;
  }
  return true;
}
function nearestFreeIdx(tx, ty) {
  if (tx >= 0 && ty >= 0 && tx < G.w && ty < G.h && !blocked(tx, ty)) return ty * G.w + tx;
  for (let r = 1; r < 8; r++) {
    let best = -1, bd = 1e9;
    for (let y = ty - r; y <= ty + r; y++) for (let x = tx - r; x <= tx + r; x++) {
      if (Math.max(Math.abs(x - tx), Math.abs(y - ty)) !== r) continue;
      if (x < 0 || y < 0 || x >= G.w || y >= G.h || blocked(x, y)) continue;
      const d = (x - tx) ** 2 + (y - ty) ** 2; if (d < bd) { bd = d; best = y * G.w + x; }
    }
    if (best >= 0) return best;
  }
  return -1;
}
function freeSpotNear(x, y) {
  const i = nearestFreeIdx(Math.floor(x), Math.floor(y));
  if (i < 0) return { x, y };
  return { x: (i % G.w) + 0.5, y: Math.floor(i / G.w) + 0.5 };
}
function findPath(sx, sy, gx, gy) {
  const w = G.w, h = G.h, N = w * h;
  const s = Math.floor(sy) * w + Math.floor(sx);
  const g = nearestFreeIdx(Math.floor(gx), Math.floor(gy));
  if (g < 0 || s < 0 || s >= N) return null;
  if (s === g) return [];
  if (!G._as || G._as.n !== N) G._as = { n: N, gs: new Float32Array(N), from: new Int32Array(N), stamp: new Uint32Array(N), closed: new Uint32Array(N), cur: 0 };
  const A = G._as; const st = ++A.cur;
  const gx0 = g % w, gy0 = (g / w) | 0;
  const heur = (i) => { const dx = Math.abs((i % w) - gx0), dy = Math.abs(((i / w) | 0) - gy0); return dx + dy - 0.586 * Math.min(dx, dy); };
  const heap = new MinHeap();
  A.gs[s] = 0; A.stamp[s] = st; A.from[s] = -1; heap.push(s, heur(s));
  let exp = 0;
  while (heap.size) {
    const cur = heap.pop();
    if (cur === g) break;
    if (A.closed[cur] === st) continue; A.closed[cur] = st;
    if (++exp > 2600) break;
    const cx = cur % w, cy = (cur / w) | 0;
    for (let k = 0; k < 8; k++) {
      const nx = cx + DX8[k], ny = cy + DY8[k];
      if (nx < 0 || ny < 0 || nx >= w || ny >= h || blocked(nx, ny)) continue;
      if (k >= 4 && (blocked(cx + DX8[k], cy) || blocked(cx, cy + DY8[k]))) continue;
      const ni = ny * w + nx; if (A.closed[ni] === st) continue;
      const ng = A.gs[cur] + (k >= 4 ? 1.414 : 1);
      if (A.stamp[ni] !== st || ng < A.gs[ni]) { A.stamp[ni] = st; A.gs[ni] = ng; A.from[ni] = cur; heap.push(ni, ng + heur(ni)); }
    }
  }
  if (A.stamp[g] !== st) return null;
  const path = []; let c = g, guard = 0;
  while (c !== s && c >= 0 && guard++ < N) { path.push({ x: (c % w) + 0.5, y: ((c / w) | 0) + 0.5 }); c = A.from[c]; }
  path.reverse();
  return path;
}

/* ---- бійці ---- */
function makeFighter(def, o) {
  const lvl = o.level || 1, m = 1 + 0.1 * (lvl - 1);
  const sm = o.star && def.star ? def.star.mods || {} : {};
  const f = {
    kind: 'fighter', id: UID++, def, look: lookOf(def.id, o.skin), skin: o.skin || 'base', name: o.name || def.name, team: o.team,
    isPlayer: !!o.isPlayer, bot: o.bot ? makeAI(o.skill == null ? 0.5 : o.skill) : null, friend: !!o.friend, dummy: o.dummy || null,
    level: lvl, lvlMul: m, x: o.x, y: o.y, px: o.x, py: o.y, vx: 0, vy: 0, z: 0, r: def.id === 'burmylo' ? 0.44 : 0.38,
    maxHp: def.hp * m, hp: def.hp * m, ammo: def.ammo, maxAmmo: def.ammo, reloadT: def.reload * (sm.reload || 1),
    superC: 0, hyperC: 0, hyperT: 0, hasStar: !!o.star, hasGad: !!o.gad, hasHyp: !!o.hyp, mods: sm, gadLeft: o.gad ? 3 : 0, gadCd: 0,
    atkCd: 0, lastAtk: -9, lastHurt: -9, regenAcc: 0, bushAcc: 0, dead: false, respawnT: 0, invuln: 0,
    inBush: false, revealT: 0, invisT: 0, slowT: 0, slowF: 1, stunT: 0, shieldT: 0, boostT: 0, boostF: 1, kbx: 0, kby: 0,
    dash: null, leap: null, burst: null, moveX: 0, moveY: 0, facing: o.team === 0 ? -Math.PI / 2 : Math.PI / 2,
    moving: false, walk: 0, flash: 0, recoil: 0, emote: null, emoteT: 0, aimT: 0,
    gems: 0, bounty: 2, cubes: 0, hasBall: false, ballCd: 0, vis: [], spawn: { x: o.x, y: o.y },
    st: { dmg: 0, kills: 0, deaths: 0, heal: 0, supers: 0, gems: 0, boxes: 0, goals: 0 },
  };
  return f;
}
function dmgMul(f) { if (!f || f.kind !== 'fighter') return 1; let m = f.lvlMul * (1 + 0.1 * f.cubes); if (f.hyperT > 0) m *= 1.15; return m; }
function speedOf(f) { let s = f.def.speed; if (f.slowT > 0) s *= f.slowF; if (f.boostT > 0) s *= f.boostF; if (f.hyperT > 0) s *= 1.22; return s; }
function atkRange(f) { const a = f.def.attack; if (a.kind === 'dash') return a.range + 0.5; return a.range; }
function canAct(f) { return f && !f.dead && f.stunT <= 0 && !f.dash && !f.leap && G.state === 'play'; }
function sfxVol(f) { const p = G.player; if (!p || f === p) return 1; const d = dist(f.x, f.y, p.x, p.y); return clamp(1 - d / 15, 0, 1) * 0.75; }
function shake(a, x, y) { const p = G.player; if (!p || S.settings.shake === false) return; const d = x == null ? 0 : dist(x, y, p.x, p.y); if (d < 12) G.cam.shake = Math.max(G.cam.shake, a * (1 - d / 12)); }
function afterAttack(f) { f.lastAtk = G.time; f.revealT = Math.max(f.revealT, 1.0); f.invisT = 0; f.recoil = 1; f.muzzle = 0.09; }

function useAttack(f, ang, d) {
  if (!canAct(f)) return false;
  if (f.atkCd > 0) { if (f.isPlayer && f.atkCd < 0.3) f.atkBuf = { ang, d, t: 0.3 }; return false; }
  f.atkBuf = null;
  if (f.hasBall) { kickBall(f, ang, false); f.atkCd = 0.35; return true; }
  if (f.ammo < 1) { if (f.isPlayer) Sound.play('empty'); return false; }
  f.ammo -= 1; f.atkCd = f.def.attack.kind === 'melee' ? 0.42 : 0.34;
  afterAttack(f);
  fireAbility(f, f.def.attack, ang, d, false, false);
  return true;
}
function useSuper(f, ang, d) {
  if (!canAct(f) || f.superC < 1) return false;
  if (f.hasBall) { kickBall(f, ang, true); f.superC = 0; return true; }
  const hyper = f.hyperT > 0;
  f.superC = 0; f.st.supers++; afterAttack(f);
  fireAbility(f, f.def.super, ang, d, true, hyper);
  if (f.isPlayer) vibrate(25);
  return true;
}
function useGadget(f) {
  if (!canAct(f) || !f.hasGad || f.gadLeft <= 0 || f.gadCd > 0) return false;
  f.gadLeft--; f.gadCd = 5;
  const lm = f.lvlMul;
  switch (f.def.gadget.fx) {
    case 'dash': { const ang = Math.hypot(f.moveX, f.moveY) > 0.1 ? Math.atan2(f.moveY, f.moveX) : f.facing; f.dash = { ang, left: 3, sp: 20, dmg: 0, hit: new Set(), sph: 0, ls: 0 }; break; }
    case 'push':
      for (const t of G.fighters) { if (t.dead || t.team === f.team) continue; if (dist(t.x, t.y, f.x, f.y) < 2.8) { knockback(t, f.x, f.y, 2.4); t.slowT = 1.5; t.slowF = 0.6; } }
      addFx({ k: 'ring', x: f.x, y: f.y, r0: 0.4, r1: 2.8, life: 0.35, col: '#dfe8f5', w: 0.14 });
      break;
    case 'wall': buildWall(f, f.x + Math.cos(f.facing) * 1.4, f.y + Math.sin(f.facing) * 1.4, f.facing, 3); break;
    case 'heal': heal(f, 1500 * lm, f); addFx({ k: 'ring', x: f.x, y: f.y, r0: 0.3, r1: 1.2, life: 0.4, col: '#5dff7a', w: 0.1 }); break;
    case 'roar': f.shieldT = 3; f.boostT = 3; f.boostF = 1.2; addFx({ k: 'ring', x: f.x, y: f.y, r0: 0.4, r1: 2.2, life: 0.4, col: '#ffc531', w: 0.16 }); break;
    case 'invis': f.invisT = 3; burstFx(f.x, f.y, 14, '#9aa6c2', { smax: 2.5, life: 0.6, sizeMax: 0.2 }); break;
    case 'healAura':
      for (const m of G.fighters) if (!m.dead && m.team === f.team && dist(m.x, m.y, f.x, f.y) < 4) heal(m, 900 * lm, f);
      addFx({ k: 'ring', x: f.x, y: f.y, r0: 0.4, r1: 4, life: 0.5, col: '#5dff7a', w: 0.12 });
      break;
    case 'reload': f.ammo = f.maxAmmo; addFx({ k: 'ring', x: f.x, y: f.y, r0: 0.3, r1: 1.1, life: 0.3, col: '#ffa318', w: 0.1 }); break;
    case 'boost': f.boostT = 3; f.boostF = 1.45; break;
    default: break;
  }
  Sound.play('gadget', sfxVol(f));
  if (f.isPlayer) vibrate(15);
  return true;
}
function useHyper(f) {
  if (!canAct(f) || !f.hasHyp || f.hyperC < 1 || f.hyperT > 0) return false;
  f.hyperC = 0; f.hyperT = 5; f.superC = 1;
  Sound.play('hyper', sfxVol(f));
  addFx({ k: 'ring', x: f.x, y: f.y, r0: 0.3, r1: 2.4, life: 0.5, col: '#b45cff', w: 0.18 });
  burstFx(f.x, f.y, 18, '#c98bff', { smax: 4, life: 0.7 });
  return true;
}
function emote(f, pin) { if (!f || f.dead) return; f.emote = pin; f.emoteT = 2.4; if (f.isPlayer) Sound.play('emote'); }

function fireAbility(f, ab, ang, d, isSuper, hyper) {
  f.facing = ang; f.aimT = 0.45;
  const dmg = (ab.dmg || 0) * dmgMul(f);
  if (ab.sfx) Sound.play(ab.sfx, sfxVol(f));
  switch (ab.kind) {
    case 'spread': {
      let n = ab.count, sp = ab.spread;
      if (hyper && f.def.id === 'klepka') { n = 14; sp *= 1.3; }
      if (hyper && f.def.id === 'iskra') { n = 5; sp *= 1.4; }
      const mid = !isSuper && n > 1 && n % 2 === 0 ? (Math.random() < 0.5 ? 1 : -1) * sp / (n - 1) / 2 : 0; /* парна кількість: одна куля завжди летить точно в приціл */
      for (let i = 0; i < n; i++) { const a = ang + mid + (n === 1 ? 0 : (i / (n - 1) - 0.5) * sp) + rand(-0.02, 0.02); makeBullet(f, f.team, f.x, f.y, a, ab, dmg, isSuper, hyper); }
      if (isSuper) shake(0.18, f.x, f.y);
      break;
    }
    case 'bullet': makeBullet(f, f.team, f.x, f.y, ang, ab, dmg, isSuper, hyper); break;
    case 'burst': f.burst = { n: ab.count, t: 0, ang, ab, dmg, isSuper }; break;
    case 'rockets': {
      const n = hyper ? 9 : ab.count;
      for (let i = 0; i < n; i++) { const a = ang + (i / (n - 1) - 0.5) * ab.spread; const b = makeBullet(f, f.team, f.x, f.y, a, ab, dmg, isSuper, hyper); const s = ab.speed * rand(0.82, 1.12); b.vx = Math.cos(a) * s; b.vy = Math.sin(a) * s; }
      break;
    }
    case 'lob': { const dd = clamp(d, 0.8, ab.range); spawnLob(f, f.x + Math.cos(ang) * dd, f.y + Math.sin(ang) * dd, ab, dmg, isSuper, hyper); break; }
    case 'melee': meleeHit(f, ang, ab, dmg); break;
    case 'dash': f.dash = { ang, left: ab.range, sp: isSuper ? 17 : 15, dmg, hit: new Set(), sph: isSuper ? 0 : ab.sph || 0, ls: (ab.lifesteal || 0) * (hyper ? 2 : 1) }; break;
    case 'leap': { const dd = clamp(d, 1.2, ab.range); startLeap(f, f.x + Math.cos(ang) * dd, f.y + Math.sin(ang) * dd, ab, dmg, hyper); break; }
    case 'zone': { const dd = clamp(d, 0, ab.range); spawnZone(f, f.x + Math.cos(ang) * dd, f.y + Math.sin(ang) * dd, ab, hyper); break; }
    case 'turret': { const dd = clamp(d, 0.9, ab.range); spawnTurret(f, f.x + Math.cos(ang) * dd, f.y + Math.sin(ang) * dd, hyper); break; }
    case 'vortex': { const dd = clamp(d, 0, ab.range); G.zones.push({ kind: 'vortex', team: f.team, owner: f, x: clamp(f.x + Math.cos(ang) * dd, 0.5, G.w - 0.5), y: clamp(f.y + Math.sin(ang) * dd, 0.5, G.h - 0.5), r: ab.zr, t: ab.zt * (hyper ? 1.4 : 1), max: ab.zt * (hyper ? 1.4 : 1), heal: 0, dps: ab.dps * dmgMul(f) * ((f.mods && f.mods.vortexDmg) || 1), pull: ab.pull * (hyper ? 1.4 : 1), tick: 0.1 }); break; }
    case 'wall': { const dd = clamp(d, 1.5, ab.range); buildWall(f, f.x + Math.cos(ang) * dd, f.y + Math.sin(ang) * dd, ang, hyper ? 7 : ab.len); break; }
    default: break;
  }
}

function makeBullet(owner, team, x, y, ang, ab, dmg, isSuper, hyper) {
  const sp = ab.speed || 14;
  let r = ab.r || 0.15; if (hyper && owner && owner.def && owner.def.id === 'sova' && isSuper) r *= 2;
  const b = {
    t: 'b', owner, team, x: x + Math.cos(ang) * 0.3, y: y + Math.sin(ang) * 0.3, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, ang,
    range: ab.range, trav: 0, r, dmg, pierce: !!ab.pierce, hit: ab.pierce ? new Set() : null, wallBreak: !!ab.wallBreak, knock: ab.knock || 0,
    explode: ab.explode || 0, sph: isSuper ? 0 : ab.sph || 0, isSuper, shape: ab.shape || 'dot', far: (owner && owner.mods && owner.mods.far) || 0, life: 0, dead: false,
    bounce: ab.bounce || 0, bdm: (owner && owner.mods && owner.mods.bounceDmg) || 0, healAlly: ab.healAlly ? ab.healAlly * ((owner && owner.mods && owner.mods.allyHeal) || 1) * (owner && owner.lvlMul || 1) : 0, healed: ab.healAlly ? new Set() : null, slowHit: ab.slowHit || 0, pullHit: ab.pullHit || 0,
  };
  G.projs.push(b); return b;
}
function spawnLob(f, tx, ty, ab, dmg, isSuper, hyper) {
  tx = clamp(tx, 0.3, G.w - 0.3); ty = clamp(ty, 0.3, G.h - 0.3);
  const d = dist(f.x, f.y, tx, ty);
  let splash = ab.splash * ((f.mods && f.mods.splash) || 1); if (hyper) splash *= 1.3;
  G.projs.push({
    t: 'l', owner: f, team: f.team, sx: f.x, sy: f.y, tx, ty, x: f.x, y: f.y, el: 0, dur: ab.flight * (0.55 + (0.45 * d) / ab.range), h: 1.0 + d * 0.17, z: 0,
    dmg: dmg * (hyper ? 1.2 : 1), splash, wallBreak: !!ab.wallBreak, puddle: ab.puddle ? Object.assign({}, ab.puddle, hyper ? { r: ab.puddle.r * 1.35 } : {}) : null,
    sph: isSuper ? 0 : ab.sph || 0, isSuper, shape: ab.shape || 'pie', dead: false, ang: Math.atan2(ty - f.y, tx - f.x), spin: 0,
  });
}
function eachTarget(fn) { for (const t of G.fighters) if (!t.dead) fn(t); for (const o of G.objs) if (!o.dead) fn(o); }
function meleeHit(f, ang, ab, dmg) {
  eachTarget((t) => {
    if (t.team === f.team || t.leap) return;
    const dx = t.x - f.x, dy = t.y - f.y; const d = Math.hypot(dx, dy) - (t.r || 0.4);
    if (d > ab.range) return;
    if (d > 0.35 && Math.abs(angDiff(ang, Math.atan2(dy, dx))) > ab.arc / 2) return;
    if (!losClear(f.x, f.y, t.x, t.y)) return;
    dealDamage(t, dmg, f, { sph: t.kind === 'fighter' ? ab.sph : ab.sph * 0.5 });
    hitSpark(t.x, t.y, '#ffffff');
  });
  addFx({ k: 'slash', x: f.x, y: f.y, ang, arc: ab.arc, r: ab.range, life: 0.2, col: '#ffffff' });
}
function startLeap(f, tx, ty, ab, dmg, hyper) {
  tx = clamp(tx, 0.6, G.w - 0.6); ty = clamp(ty, 0.6, G.h - 0.6);
  if (f.hasBall) dropBall(f);
  f.leap = { sx: f.x, sy: f.y, tx, ty, el: 0, dur: ab.flight, dmg, splash: ab.splash, knock: ab.knock || 0, stun: hyper ? 1 : 0, wb: !!ab.wallBreak };
}
function updateLeap(f, dt) {
  const L = f.leap; L.el += dt; const k = Math.min(1, L.el / L.dur);
  f.x = lerp(L.sx, L.tx, k); f.y = lerp(L.sy, L.ty, k); f.z = Math.sin(Math.PI * k) * 2.2;
  f.moving = false;
  if (k < 1) return;
  f.z = 0; f.leap = null;
  if (L.wb) breakRadius(f.x, f.y, L.splash * 0.72);
  unstick(f);
  eachTarget((t) => {
    if (t.team === f.team || t === f) return;
    if (dist(f.x, f.y, t.x, t.y) < L.splash + (t.r || 0.4) * 0.5) dealDamage(t, L.dmg, f, { sph: 0, knock: t.kind === 'fighter' ? L.knock : 0, kx: f.x, ky: f.y, stun: L.stun });
  });
  addFx({ k: 'ring', x: f.x, y: f.y, r0: 0.4, r1: L.splash, life: 0.4, col: '#ffe9b0', w: 0.2 });
  burstFx(f.x, f.y, 16, G.theme.floorB, { smax: 4.5, life: 0.6, sizeMax: 0.16, g: 12 });
  shake(0.45, f.x, f.y);
  Sound.play('slam', sfxVol(f));
}
function updateDash(f, dt) {
  const D = f.dash; const step = Math.min(D.left, D.sp * dt);
  const ox = f.x, oy = f.y;
  moveCollide(f, Math.cos(D.ang) * step, Math.sin(D.ang) * step);
  const moved = Math.hypot(f.x - ox, f.y - oy);
  D.left -= step; f.facing = D.ang; f.moving = true; f.walk += dt * 20;
  if (D.dmg > 0) {
    eachTarget((t) => {
      if (t.team === f.team || D.hit.has(t.id) || t.leap) return;
      const rr = f.r + (t.r || 0.4) + 0.2;
      if (dist2(f.x, f.y, t.x, t.y) < rr * rr) { D.hit.add(t.id); const got = dealDamage(t, D.dmg, f, { sph: D.sph }); hitSpark(t.x, t.y, '#ffffff'); if (D.ls && got > 0) heal(f, got * D.ls, f); }
    });
  }
  addFx({ k: 'ghost', x: f.x, y: f.y, life: 0.22, col: f.look.fur || '#ffffff', f });
  if (D.left <= 0.001 || moved < step * 0.35) f.dash = null;
}
function spawnZone(f, x, y, ab, hyper) {
  G.zones.push({ kind: 'heal', team: f.team, owner: f, x: clamp(x, 0, G.w), y: clamp(y, 0, G.h), r: ab.zr * (hyper ? 1.3 : 1), t: ab.zt, max: ab.zt, heal: ab.heal * f.lvlMul * (hyper ? 1.4 : 1), dps: ab.dps * dmgMul(f), tick: 0.1, slow: ab.slow || 0 });
}
function spawnTurret(f, x, y, hyper) {
  for (const o of G.objs) if (o.kind === 'turret' && o.owner === f) o.dead = true;
  let tx = clamp(x, 0.5, G.w - 0.5), ty = clamp(y, 0.5, G.h - 0.5);
  if (blocked(Math.floor(tx), Math.floor(ty))) { tx = f.x; ty = f.y; }
  const m = (f.mods && f.mods.turret) || 1; const hp = 3000 * f.lvlMul * m;
  G.objs.push({ kind: 'turret', id: UID++, team: f.team, owner: f, x: tx, y: ty, r: 0.36, hp, maxHp: hp, cd: 0.7, rate: m > 1 ? 0.45 : 0.6, range: 7, dmg: 260 * f.lvlMul, double: hyper, ang: f.facing, born: G.time, dead: false, flash: 0 });
  addFx({ k: 'ring', x: tx, y: ty, r0: 0.2, r1: 1, life: 0.3, col: '#5ff7ff', w: 0.1 });
}

/* ---- шкода й лікування ---- */
function dealDamage(t, amount, src, o) {
  o = o || {};
  if (!t || t.dead || amount <= 0) return 0;
  if (t.kind === 'fighter') {
    if (t.invuln > 0 || t.leap || G.state !== 'play') return 0;
    let m = 1;
    if (t.mods && t.mods.taken) m *= t.mods.taken;
    if (t.shieldT > 0) m *= 0.6;
    if (t.hyperT > 0) m *= 0.85;
    amount *= m;
    t.lastHurt = G.time; t.revealT = Math.max(t.revealT, 0.7); t.flash = 0.14;
    if (t.isPlayer && !o.gas) vibrate(10);
  } else t.flash = 0.12;
  t.hp -= amount;
  const s = src && src.kind === 'fighter' ? src : null;
  if (s) {
    s.st.dmg += amount;
    if (o.sph) {
      const before = s.superC; s.superC = Math.min(1, s.superC + o.sph * (G.cfg.event ? 2 : 1));
      if (before < 1 && s.superC >= 1 && s.isPlayer) { Sound.play('super'); vibrate(20); }
    }
    if (s.hasHyp && s.hyperT <= 0 && t.kind === 'fighter') s.hyperC = Math.min(1, s.hyperC + (o.sph || 0.08) * 0.32);
  }
  if (t.kind === 'fighter') {
    if (o.knock) knockback(t, o.kx, o.ky, o.knock);
    if (o.stun) t.stunT = Math.max(t.stunT, o.stun);
  }
  damageNumber(t, amount, src);
  if (t.hp <= 0) kill(t, src);
  return amount;
}
function damageNumber(t, amount, src) {
  if (!S.settings.dmgNums || !G.player) return;
  const P = G.player; let col = null;
  if (t === P) col = '#ff5a6e';
  else if (src === P || (src && src.owner === P)) col = '#ffffff';
  if (col) addNum(t, amount, col);
}
function addNum(t, v, col) {
  for (const n of G.nums) if (n.tgt === t && n.col === col && n.age < 0.18) { n.v += v; n.pop = 1; return; }
  G.nums.push({ tgt: t, x: t.x + rand(-0.25, 0.25), y: t.y, v, col, age: 0, pop: 1 });
}
function heal(t, amount, src) {
  if (!t || t.dead || amount <= 0) return 0;
  const before = t.hp; t.hp = Math.min(t.maxHp, t.hp + amount); const got = t.hp - before;
  if (got > 0) {
    if (src && src.st) src.st.heal += got;
    if (S.settings.dmgNums && G.player && t.team === G.player.team && t.kind === 'fighter') addNum(t, got, '#5dff7a');
  }
  return got;
}
function knockback(t, fx, fy, power) {
  if (fx == null) return;
  let dx = t.x - fx, dy = t.y - fy; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
  t.kbx = dx * power * 7; t.kby = dy * power * 7; t.stunT = Math.max(t.stunT, 0.25);
  if (t.hasBall) dropBall(t);
}
function kill(t, src) {
  if (t.kind !== 'fighter') {
    t.dead = true; t.hp = 0;
    if (t.kind === 'box') {
      const i = Math.floor(t.y) * G.w + Math.floor(t.x); if (G.occ[i] > 0) G.occ[i]--;
      spawnPickup('orb', t.x, t.y, 0, 0);
      const k = src && src.kind === 'fighter' ? src : src && src.owner; if (k && k.st) k.st.boxes++;
      burstFx(t.x, t.y, 14, '#c98a4a', { smax: 4, life: 0.7, sizeMax: 0.16, g: 12 });
      Sound.play('break', G.player ? clamp(1 - dist(t.x, t.y, G.player.x, G.player.y) / 14, 0, 1) : 0.5);
    } else if (t.kind === 'safe') {
      burstFx(t.x, t.y, 40, '#ffc531', { smax: 6, life: 1, sizeMax: 0.2 }); shake(0.8, t.x, t.y); Sound.play('boom');
    } else burstFx(t.x, t.y, 10, '#9aa6c2', { smax: 3, life: 0.5 });
    return;
  }
  t.dead = true; t.hp = 0; t.st.deaths++; t.dash = null; t.leap = null; t.burst = null; t.z = 0; t.emote = null;
  const killer = src && src.kind === 'fighter' ? src : src && src.owner ? src.owner : null;
  if (killer && killer !== t && killer.team !== t.team) {
    killer.st.kills++;
    if (killer.mods && killer.mods.killHeal && !killer.dead) heal(killer, killer.mods.killHeal * killer.lvlMul, killer);
    if (killer.bot && Math.random() < 0.35) emote(killer, pick(['😎', '😂', '🔥', '👍']));
  }
  G.feed.unshift({ k: killer, v: t, t: G.time }); if (G.feed.length > 4) G.feed.pop();
  burstFx(t.x, t.y, 16, t.team === (G.player ? G.player.team : 0) ? '#7fd3ff' : '#ff8d9e', { smax: 4, life: 0.8, sizeMax: 0.14 });
  addFx({ k: 'ring', x: t.x, y: t.y, r0: 0.2, r1: 1.4, life: 0.4, col: '#ffffff', w: 0.12 });
  Sound.play('ko', sfxVol(t));
  if (t.hasBall) dropBall(t);
  const ML = MODE_LOGIC[G.modeId]; if (ML && ML.onKill) ML.onKill(t, killer);
  const rs = G.mode.respawn || 0;
  if (G.modeId === 'duo') {
    const mate = G.fighters.find((f) => f !== t && f.team === t.team && !f.dead);
    if (mate) t.respawnT = rs; else { for (const f of G.fighters) if (f.team === t.team) f.respawnT = 0; }
    checkSurvival(t.team);
  } else if (G.modeId === 'solo') { t.respawnT = 0; checkSurvival(t.team); }
  else t.respawnT = rs;
  if (t.isPlayer) vibrate(60);
}
function respawn(f) {
  let sp = f.spawn;
  if (G.modeId === 'duo') {
    const mate = G.fighters.find((m) => m !== f && m.team === f.team && !m.dead);
    if (!mate) return;
    sp = freeSpotNear(mate.x + 0.6, mate.y);
  }
  f.x = f.px = sp.x; f.y = f.py = sp.y; f.dead = false; f.hp = f.maxHp; f.ammo = f.maxAmmo; f.invuln = 2;
  f.kbx = f.kby = 0; f.stunT = 0; f.slowT = 0; f.revealT = 0; f.gems = 0; f.hasBall = false; f.dash = f.leap = f.burst = null;
  if (f.bot) { f.bot.path = null; f.bot.target = null; f.bot.think = 0; }
}
function breakTile(tx, ty) {
  const t = tAt(tx, ty); if (t !== T_WALL && t !== T_BUSH) return;
  G.tiles[ty * G.w + tx] = T_FLOOR; G.mapVer++;
  if (t === T_WALL) {
    G.rubble.push({ x: tx, y: ty, s: Math.random() });
    burstFx(tx + 0.5, ty + 0.5, 7, G.theme.wallSide, { smax: 3.5, life: 0.6, sizeMax: 0.16, g: 12, z: 0.5 });
    const p = G.player; Sound.play('break', p ? clamp(1 - dist(tx, ty, p.x, p.y) / 14, 0, 1) * 0.8 : 0.4);
  } else burstFx(tx + 0.5, ty + 0.5, 6, G.theme.bushA, { smax: 2.5, life: 0.6, sizeMax: 0.12, z: 0.4 });
}
function buildWall(f, cx, cy, ang, len) {
  const px = -Math.sin(ang), py = Math.cos(ang); let n = 0;
  for (let i = 0; i < len; i++) {
    const o = i - (len - 1) / 2, x = cx + px * o, y = cy + py * o, tx = Math.floor(x), ty = Math.floor(y);
    if (tx < 1 || ty < 1 || tx >= G.w - 1 || ty >= G.h - 1) continue;
    const tl = tAt(tx, ty); if (tl !== T_FLOOR && tl !== T_BUSH) continue;
    if (G.fighters.some((e) => !e.dead && Math.abs(e.x - (tx + 0.5)) < 0.5 + e.r && Math.abs(e.y - (ty + 0.5)) < 0.5 + e.r)) continue;
    if (G.goals && G.goals.some((g) => dist(g.x, g.y, tx + 0.5, ty + 0.5) < 2)) continue;
    if (G.ball && dist(G.ball.x, G.ball.y, tx + 0.5, ty + 0.5) < 0.9) continue;
    G.tiles[ty * G.w + tx] = T_WALL; n++;
    burstFx(tx + 0.5, ty + 0.5, 6, '#d9a35a', { smax: 2, life: 0.4, sizeMax: 0.12, z: 0.5 });
  }
  if (n) { G.mapVer++; Sound.play('break', 0.5); if (f.mods && f.mods.buildHeal) heal(f, f.mods.buildHeal, f); }
  return n;
}
function breakRadius(x, y, r) {
  for (let ty = Math.floor(y - r); ty <= Math.floor(y + r); ty++) for (let tx = Math.floor(x - r); tx <= Math.floor(x + r); tx++) if (dist2(tx + 0.5, ty + 0.5, x, y) <= r * r) breakTile(tx, ty);
}

/* ---- рух і зіткнення ---- */
function collideTiles(e) {
  const r = e.r;
  const x0 = Math.floor(e.x - r), x1 = Math.floor(e.x + r), y0 = Math.floor(e.y - r), y1 = Math.floor(e.y + r);
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) {
      if (!blocksMove(tx, ty)) continue;
      const cx = clamp(e.x, tx, tx + 1), cy = clamp(e.y, ty, ty + 1);
      const dx = e.x - cx, dy = e.y - cy; const d2 = dx * dx + dy * dy;
      if (d2 >= r * r) continue;
      if (d2 > 1e-9) { const d = Math.sqrt(d2), push = r - d; e.x += (dx / d) * push; e.y += (dy / d) * push; }
      else {
        const l = e.x - tx, rr = tx + 1 - e.x, tp = e.y - ty, bt = ty + 1 - e.y; const m = Math.min(l, rr, tp, bt);
        if (m === l) e.x = tx - r; else if (m === rr) e.x = tx + 1 + r; else if (m === tp) e.y = ty - r; else e.y = ty + 1 + r;
      }
    }
  }
}
function collideObjs(e) {
  for (const o of G.objs) {
    if (o.dead || !o.solid) continue;
    const rr = e.r + o.r, dx = e.x - o.x, dy = e.y - o.y, d2 = dx * dx + dy * dy;
    if (d2 < rr * rr && d2 > 1e-9) { const d = Math.sqrt(d2), push = rr - d; e.x += (dx / d) * push; e.y += (dy / d) * push; }
  }
}
function moveCollide(e, dx, dy) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 0.2));
  for (let i = 0; i < n; i++) { e.x += dx / n; e.y += dy / n; collideObjs(e); collideTiles(e); }
}
function unstick(f) {
  const tx = Math.floor(f.x), ty = Math.floor(f.y);
  if (!blocked(tx, ty)) { collideTiles(f); return; }
  const s = freeSpotNear(f.x, f.y); f.x = s.x; f.y = s.y;
}

/* ---- оновлення бійця ---- */
function updateFighter(f, dt) {
  if (f.dead) { if (f.respawnT > 0) { f.respawnT -= dt; if (f.respawnT <= 0) respawn(f); } return; }
  f.px = f.x; f.py = f.y;
  if (f.atkCd > 0) f.atkCd -= dt;
  if (f.atkBuf) { f.atkBuf.t -= dt; if (f.atkBuf.t <= 0 || f.dead) f.atkBuf = null; else if (f.atkCd <= 0 && f.ammo >= 1) { const b = f.atkBuf; f.atkBuf = null; useAttack(f, b.ang, b.d); } } if (f.invuln > 0) f.invuln -= dt; if (f.revealT > 0) f.revealT -= dt; if (f.invisT > 0) f.invisT -= dt;
  if (f.slowT > 0) f.slowT -= dt; if (f.stunT > 0) f.stunT -= dt; if (f.shieldT > 0) f.shieldT -= dt; if (f.boostT > 0) f.boostT -= dt;
  if (f.gadCd > 0) f.gadCd -= dt; if (f.emoteT > 0) f.emoteT -= dt; if (f.ballCd > 0) f.ballCd -= dt; if (f.aimT > 0) f.aimT -= dt;
  if (f.hyperT > 0) f.hyperT = Math.max(0, f.hyperT - dt);
  f.flash = Math.max(0, f.flash - dt); f.recoil = Math.max(0, f.recoil - dt * 5); if (f.muzzle > 0) f.muzzle -= dt;
  if (f.ammo < f.maxAmmo) f.ammo = Math.min(f.maxAmmo, f.ammo + dt / f.reloadT);
  if (f.dummy) updateDummy(f, dt);
  else if (G.time - Math.max(f.lastAtk, f.lastHurt) > 3 && f.hp < f.maxHp) {
    f.regenAcc += dt;
    if (f.regenAcc >= 1) { f.regenAcc -= 1; heal(f, f.maxHp * 0.13 * ((f.mods && f.mods.regen) || 1), null); }
  } else f.regenAcc = 0;
  if (f.mods && f.mods.bushHeal && f.inBush) { f.bushAcc += dt; if (f.bushAcc >= 1) { f.bushAcc -= 1; heal(f, f.mods.bushHeal * f.lvlMul, f); } }
  if (f.burst) {
    f.burst.t -= dt;
    while (f.burst && f.burst.t <= 0) {
      const B = f.burst; makeBullet(f, f.team, f.x, f.y, B.ang + rand(-0.035, 0.035), B.ab, B.dmg, B.isSuper, false);
      f.recoil = 1; B.n--; B.t += B.ab.delay || 0.08; if (B.n <= 0) f.burst = null;
    }
  }
  if (f.leap) { updateLeap(f, dt); return; }
  if (f.dash) { updateDash(f, dt); f.vx = (f.x - f.px) / dt; f.vy = (f.y - f.py) / dt; return; }
  if (Math.abs(f.kbx) + Math.abs(f.kby) > 0.05) { moveCollide(f, f.kbx * dt, f.kby * dt); const k = Math.exp(-8 * dt); f.kbx *= k; f.kby *= k; } else { f.kbx = 0; f.kby = 0; }
  let mx = f.moveX, my = f.moveY;
  if (f.stunT > 0 || G.state !== 'play') { mx = 0; my = 0; }
  const ml = Math.hypot(mx, my);
  if (ml > 0.08) {
    if (ml > 1) { mx /= ml; my /= ml; }
    const sp = speedOf(f);
    moveCollide(f, mx * sp * dt, my * sp * dt);
    f.moving = true; f.walk += dt * sp * 3.3;
    if (f.aimT <= 0) f.facing = Math.atan2(my, mx);
  } else f.moving = false;
  f.vx = (f.x - f.px) / dt; f.vy = (f.y - f.py) / dt;
}
function updateDummy(f, dt) {
  const D = f.dummy;
  if (G.time - f.lastHurt > 2.5 && f.hp < f.maxHp) f.hp = f.maxHp;
  if (D.kind === 'move') { if (D.dir == null) D.dir = 1; f.moveX = D.dir * 0.7; f.moveY = 0; if (f.x > f.spawn.x + 3) D.dir = -1; if (f.x < f.spawn.x - 3) D.dir = 1; }
  if (D.kind === 'shoot') {
    D.cd = (D.cd == null ? 2 : D.cd) - dt;
    const p = G.player;
    if (D.cd <= 0) {
      D.cd = 2.4;
      if (p && !p.dead && dist(p.x, p.y, f.x, f.y) < 8 && losClear(f.x, f.y, p.x, p.y) && p.vis[f.team]) {
        const a = Math.atan2(p.y - f.y, p.x - f.x); f.facing = a; f.aimT = 0.5;
        makeBullet(f, f.team, f.x, f.y, a, f.def.attack, 250, false, false); Sound.play('pew', 0.6);
      }
    }
  }
}

/* ---- видимість ---- */
function computeVis() {
  const nT = G.teams.length;
  for (const f of G.fighters) f.inBush = !f.dead && !f.leap && tAt(Math.floor(f.x), Math.floor(f.y)) === T_BUSH;
  for (const e of G.fighters) for (let T = 0; T < nT; T++) e.vis[T] = visibleTo(e, T);
}
function visibleTo(e, T) {
  if (e.dead) return false;
  if (e.team === T) return true;
  const hidden = e.invisT > 0 || (e.inBush && e.revealT <= 0);
  if (!hidden) return true;
  const rr = e.invisT > 0 ? 1.7 : 2.4;
  for (const f of G.fighters) if (!f.dead && f.team === T && dist2(f.x, f.y, e.x, e.y) < rr * rr) return true;
  return false;
}

/* ---- снаряди ---- */
function updateProjs(dt) {
  for (const p of G.projs) {
    if (p.dead) continue;
    if (p.t === 'l') {
      p.el += dt; p.spin += dt * 8; const k = Math.min(1, p.el / p.dur);
      p.x = lerp(p.sx, p.tx, k); p.y = lerp(p.sy, p.ty, k); p.z = Math.sin(Math.PI * k) * p.h;
      if (k >= 1) { p.dead = true; explodeAt(p.owner, p.team, p.tx, p.ty, p.splash, p.dmg, p.sph, p.wallBreak, p.puddle, p.isSuper); }
      continue;
    }
    p.life += dt;
    const sp = Math.hypot(p.vx, p.vy), total = sp * dt;
    const steps = Math.max(1, Math.ceil(total / 0.18));
    const sx = (p.vx * dt) / steps, sy = (p.vy * dt) / steps, sl = total / steps;
    for (let i = 0; i < steps && !p.dead; i++) {
      p.x += sx; p.y += sy; p.trav += sl;
      const tx = Math.floor(p.x), ty = Math.floor(p.y), tl = tAt(tx, ty);
      if ((tl === -1 || (tl === T_WALL && !p.wallBreak)) && p.bounce > 0) {
        p.x -= sx; p.y -= sy;
        const bx = tAt(Math.floor(p.x + sx), Math.floor(p.y)), by = tAt(Math.floor(p.x), Math.floor(p.y + sy));
        const hx = bx === -1 || bx === T_WALL, hy = by === -1 || by === T_WALL;
        if (hx || !hy) p.vx = -p.vx; if (hy || !hx) p.vy = -p.vy;
        p.bounce--; p.ang = Math.atan2(p.vy, p.vx); if (p.bdm) p.dmg *= 1 + p.bdm; if (p.hit) p.hit.clear();
        hitSpark(p.x, p.y, '#fff36b'); break;
      }
      if (tl === -1) { endBullet(p, true); break; }
      if (tl === T_WALL) { if (p.wallBreak) breakTile(tx, ty); else { endBullet(p, true); break; } }
      else if (tl === T_BUSH && p.wallBreak) breakTile(tx, ty);
      if (bulletHit(p) && !p.pierce) { endBullet(p, false); break; }
      if (p.trav >= p.range) { endBullet(p, false); break; }
    }
  }
  let j = 0; for (let i = 0; i < G.projs.length; i++) if (!G.projs[i].dead) G.projs[j++] = G.projs[i]; G.projs.length = j;
}
function bulletHit(p) {
  let any = false;
  if (p.healAlly) for (const a of G.fighters) {
    if (a.dead || a.team !== p.team || a === p.owner || p.healed.has(a.id)) continue;
    const rr = a.r + p.r; if (dist2(p.x, p.y, a.x, a.y) < rr * rr) { p.healed.add(a.id); heal(a, p.healAlly, p.owner); addFx({ k: 'ring', x: a.x, y: a.y, r0: 0.2, r1: 0.8, life: 0.3, col: '#5dff7a', w: 0.08 }); }
  }
  for (const t of G.fighters) {
    if (t.dead || t.team === p.team || t.leap) continue;
    if (p.hit && p.hit.has(t.id)) continue;
    const rr = t.r + p.r;
    if (dist2(p.x, p.y, t.x, t.y) < rr * rr) {
      if (p.explode) { p.dead = true; explodeAt(p.owner, p.team, p.x, p.y, p.explode, p.dmg, p.sph, p.wallBreak, null, p.isSuper); return true; }
      let dmg = p.dmg; if (p.far) dmg *= 1 + p.far * clamp(p.trav / p.range, 0, 1);
      dealDamage(t, dmg, p.owner, { sph: p.sph, knock: p.knock, kx: p.x - p.vx * 0.05, ky: p.y - p.vy * 0.05 });
      if (p.slowHit && !t.dead) { t.slowT = Math.max(t.slowT || 0, 1.0); t.slowF = p.slowHit; }
      if (p.pullHit && !t.dead && p.owner && t.kind === 'fighter') { const dx = p.owner.x - t.x, dy = p.owner.y - t.y, d = Math.hypot(dx, dy); if (d > 1.2) moveCollide(t, dx / d * Math.min(p.pullHit, d - 1), dy / d * Math.min(p.pullHit, d - 1)); }
      if (p.hit) p.hit.add(t.id);
      hitSpark(p.x, p.y, p.isSuper ? '#ffd23f' : '#ffffff');
      if (!p.pierce) return true; any = true;
    }
  }
  for (const o of G.objs) {
    if (o.dead || o.team === p.team) continue;
    if (p.hit && p.hit.has(o.id)) continue;
    const rr = o.r + p.r;
    if (dist2(p.x, p.y, o.x, o.y) < rr * rr) {
      if (p.explode) { p.dead = true; explodeAt(p.owner, p.team, p.x, p.y, p.explode, p.dmg, p.sph, p.wallBreak, null, p.isSuper); return true; }
      dealDamage(o, p.dmg, p.owner, { sph: p.sph * 0.5 });
      if (p.hit) p.hit.add(o.id);
      hitSpark(p.x, p.y, '#ffe9b0');
      if (!p.pierce) return true; any = true;
    }
  }
  return any;
}
function endBullet(p, wall) {
  p.dead = true;
  if (p.explode) { explodeAt(p.owner, p.team, p.x - p.vx * 0.01, p.y - p.vy * 0.01, p.explode, p.dmg, p.sph, p.wallBreak, null, p.isSuper); return; }
  if (wall) hitSpark(p.x - p.vx * 0.012, p.y - p.vy * 0.012, '#fff3c4');
}
function explodeAt(owner, team, x, y, radius, dmg, sph, wallBreak, puddle, isSuper) {
  for (const t of G.fighters) if (!t.dead && t.team !== team && !t.leap && dist(x, y, t.x, t.y) < radius + t.r * 0.6) dealDamage(t, dmg, owner, { sph });
  for (const o of G.objs) if (!o.dead && o.team !== team && dist(x, y, o.x, o.y) < radius + o.r * 0.6) dealDamage(o, dmg, owner, { sph: sph * 0.5 });
  if (wallBreak) breakRadius(x, y, Math.max(0.75, radius * 0.6));
  if (puddle) G.zones.push({ kind: 'puddle', team, owner, x, y, r: puddle.r, t: puddle.t, max: puddle.t, slow: puddle.slow, dps: puddle.dps * dmgMul(owner), heal: 0, tick: 0.2 });
  addFx({ k: 'ring', x, y, r0: 0.2, r1: radius, life: 0.32, col: isSuper ? '#ffd23f' : '#fff3c4', w: 0.16 });
  addFx({ k: 'flash', x, y, r: radius * 0.9, life: 0.2, col: '#ffb35c' });
  burstFx(x, y, Math.round(8 + radius * 5), '#ff9a3d', { smax: 3 + radius * 1.5, life: 0.55, sizeMax: 0.14 });
  shake(isSuper ? 0.35 : 0.14, x, y);
  const p = G.player; Sound.play('boom', p ? clamp(1 - dist(x, y, p.x, p.y) / 15, 0, 1) * (isSuper ? 1 : 0.6) : 0.4);
}
function updateZones(dt) {
  for (const z of G.zones) {
    z.t -= dt; z.tick -= dt;
    if (z.kind === 'vortex') for (const t of G.fighters) {
      if (t.dead || t.leap || t.team === z.team) continue;
      const dx = z.x - t.x, dy = z.y - t.y, d = Math.hypot(dx, dy);
      if (d < z.r && d > 0.15) { const k = Math.min(d, z.pull * dt * (0.5 + d / z.r)); moveCollide(t, (dx / d) * k, (dy / d) * k); }
    }
    if (z.tick > 0) continue;
    z.tick = 0.5;
    for (const t of G.fighters) {
      if (t.dead || t.leap || dist2(t.x, t.y, z.x, z.y) > z.r * z.r) continue;
      if (t.team === z.team) { if (z.heal) heal(t, z.heal * 0.5, z.owner); }
      else {
        if (z.dps) dealDamage(t, z.dps * 0.5, z.owner, { sph: 0 });
        if (z.kind === 'puddle' || (z.slow && z.team !== t.team)) { t.slowT = Math.max(t.slowT, 0.65); t.slowF = z.slow; }
      }
    }
  }
  G.zones = G.zones.filter((z) => z.t > 0);
}
function updateObjs(dt) {
  for (const o of G.objs) {
    if (o.dead) continue;
    o.flash = Math.max(0, (o.flash || 0) - dt);
    if (o.kind !== 'turret') continue;
    o.cd -= dt;
    if (o.cd > 0) continue;
    let best = null, bd = o.range * o.range;
    for (const e of G.fighters) {
      if (e.dead || e.team === o.team || e.leap || !e.vis[o.team]) continue;
      const d2 = dist2(o.x, o.y, e.x, e.y); if (d2 < bd && losClear(o.x, o.y, e.x, e.y)) { bd = d2; best = e; }
    }
    if (best) {
      const a = Math.atan2(best.y - o.y, best.x - o.x); o.ang = a;
      const ab = { speed: 15, range: o.range + 0.5, r: 0.14, sph: 0, shape: 'nut' };
      makeBullet(o.owner, o.team, o.x, o.y, a, ab, o.dmg, false, false);
      if (o.double) makeBullet(o.owner, o.team, o.x, o.y, a + 0.1, ab, o.dmg, false, false);
      o.cd = o.rate; Sound.play('pew', G.player ? clamp(1 - dist(o.x, o.y, G.player.x, G.player.y) / 12, 0, 1) * 0.5 : 0.3);
    } else o.cd = 0.25;
  }
  let j = 0; for (let i = 0; i < G.objs.length; i++) if (!G.objs[i].dead || G.objs[i].kind === 'safe') G.objs[j++] = G.objs[i]; G.objs.length = j;
}

/* ---- предмети ---- */
function spawnPickup(kind, x, y, vx, vy) {
  const a = rand(0, TAU), s = rand(1.4, 2.6);
  G.pickups.push({ kind, x, y, vx: vx != null ? vx : Math.cos(a) * s, vy: vy != null ? vy : Math.sin(a) * s, z: 0.3, vz: 3.2, age: 0, dead: false, id: UID++ });
}
function updatePickups(dt) {
  for (const p of G.pickups) {
    p.age += dt;
    if (Math.abs(p.vx) + Math.abs(p.vy) > 0.01) {
      const nx = p.x + p.vx * dt, ny = p.y + p.vy * dt;
      if (!blocksMove(Math.floor(nx), Math.floor(p.y))) p.x = nx; else p.vx = -p.vx * 0.3;
      if (!blocksMove(Math.floor(p.x), Math.floor(ny))) p.y = ny; else p.vy = -p.vy * 0.3;
      const k = Math.exp(-3.5 * dt); p.vx *= k; p.vy *= k;
    }
    p.z += p.vz * dt; p.vz -= 14 * dt; if (p.z < 0) { p.z = 0; p.vz = Math.abs(p.vz) > 1 ? -p.vz * 0.35 : 0; }
    if (blocksMove(Math.floor(p.x), Math.floor(p.y))) { const s = freeSpotNear(p.x, p.y); p.x = s.x; p.y = s.y; p.vx = p.vy = 0; }
    if (p.age < 0.35) continue;
    for (const f of G.fighters) {
      if (f.dead || f.leap || f.dummy) continue;
      if (dist2(f.x, f.y, p.x, p.y) < (0.45 + f.r) ** 2) { collect(f, p); break; }
    }
  }
  G.pickups = G.pickups.filter((p) => !p.dead);
}
function collect(f, p) {
  p.dead = true;
  const v = sfxVol(f);
  if (p.kind === 'gem') { f.gems++; f.st.gems++; Sound.play('gem', v); addFx({ k: 'ring', x: p.x, y: p.y, r0: 0.1, r1: 0.7, life: 0.25, col: '#c98bff', w: 0.08 }); }
  else if (p.kind === 'orb') { f.cubes++; f.maxHp += 420; f.hp += 420; Sound.play('orb', v); addFx({ k: 'txt', x: f.x, y: f.y - 1.6, txt: '+1', col: '#ffb43c', life: 0.8 }); }
  else if (p.kind === 'bstar') { G.teams[f.team].score += 1; Sound.play('gem', v); }
}

/* ---- м'яч ---- */
function ballBlocked(x, y) {
  const r = 0.22;
  for (let i = 0; i < 4; i++) { const t = tAt(Math.floor(x + (i & 1 ? r : -r)), Math.floor(y + (i & 2 ? r : -r))); if (t === -1 || t === T_WALL) return true; }
  return false;
}
function updateBall(dt) {
  const b = G.ball; if (!b) return;
  b.cd = Math.max(0, b.cd - dt);
  if (b.carrier) {
    const c = b.carrier;
    if (c.dead || c.leap) { dropBall(c); return; }
    b.x = c.x + Math.cos(c.facing) * 0.42; b.y = c.y + Math.sin(c.facing) * 0.42 + 0.02; b.z = 0; b.vx = b.vy = 0; if (c.moving) b.spin += dt * 8;
    return;
  }
  const spd = Math.hypot(b.vx, b.vy); const n = Math.max(1, Math.ceil((spd * dt) / 0.15));
  for (let i = 0; i < n; i++) {
    const nx = b.x + (b.vx * dt) / n, ny = b.y + (b.vy * dt) / n;
    if (ballBlocked(nx, b.y)) b.vx = -b.vx * 0.6; else b.x = nx;
    if (ballBlocked(b.x, ny)) b.vy = -b.vy * 0.6; else b.y = ny;
  }
  const k = Math.exp(-1.5 * dt); b.vx *= k; b.vy *= k; if (Math.hypot(b.vx, b.vy) < 0.05) { b.vx = 0; b.vy = 0; }
  b.z += b.vz * dt; b.vz -= 18 * dt; if (b.z <= 0) { b.z = 0; b.vz = Math.abs(b.vz) > 1.5 ? -b.vz * 0.45 : 0; }
  b.spin += spd * dt * 2;
  if (tAt(Math.floor(b.x), Math.floor(b.y)) === T_GOAL) { scoreGoal(b.y < G.h / 2 ? 0 : 1); return; }
  if (b.z < 0.6) {
    for (const f of G.fighters) {
      if (f.dead || f.leap || f.dash || f.ballCd > 0 || f.stunT > 0) continue;
      if (dist2(f.x, f.y, b.x, b.y) < (f.r + 0.32) ** 2) { b.carrier = f; f.hasBall = true; b.last = f; Sound.play('kick', sfxVol(f) * 0.5); break; }
    }
  }
}
function kickBall(f, ang, strong) {
  const b = G.ball; if (!b || b.carrier !== f) return;
  b.carrier = null; f.hasBall = false; f.ballCd = 0.45; b.last = f;
  b.x = f.x + Math.cos(ang) * 0.45; b.y = f.y + Math.sin(ang) * 0.45;
  if (ballBlocked(b.x, b.y)) { b.x = f.x; b.y = f.y; }
  const sp = strong ? 19 : 13; b.vx = Math.cos(ang) * sp; b.vy = Math.sin(ang) * sp; b.vz = strong ? 3 : 4.5; b.z = 0.1;
  f.facing = ang; f.aimT = 0.4; f.recoil = 1; f.lastAtk = G.time; f.revealT = 1;
  Sound.play('kick', sfxVol(f));
  if (strong) addFx({ k: 'ring', x: b.x, y: b.y, r0: 0.2, r1: 0.9, life: 0.25, col: '#ffd23f', w: 0.1 });
}
function dropBall(f) {
  const b = G.ball; if (!b || b.carrier !== f) return;
  b.carrier = null; f.hasBall = false; f.ballCd = 0.6; b.vx = rand(-1.5, 1.5); b.vy = rand(-1.5, 1.5); b.vz = 3;
}
function scoreGoal(team) {
  if (G.state !== 'play') return;
  const b = G.ball; G.teams[team].score++;
  const sc = b.last && b.last.team === team ? b.last : null; if (sc) sc.st.goals++;
  Sound.play('goal'); vibrate(40);
  burstFx(b.x, b.y, 40, team === 0 ? '#7fd3ff' : '#ff8d9e', { smax: 7, life: 1.1, sizeMax: 0.16 });
  setBanner(team === G.player.team ? 'ГОЛ!' : 'ГОЛ СУПЕРНИКІВ', team === G.player.team ? 'good' : 'bad', 2);
  if (G.teams[team].score >= 2 || G.overtime) { endMatchTeams(team); return; }
  G.state = 'pause'; G.pauseT = 2.6; G.afterPause = resetPositions;
}
function resetPositions() {
  for (const f of G.fighters) {
    f.dead = false; f.hp = f.maxHp; f.ammo = f.maxAmmo; f.x = f.px = f.spawn.x; f.y = f.py = f.spawn.y; f.kbx = f.kby = 0; f.dash = f.leap = f.burst = null;
    f.z = 0; f.hasBall = false; f.stunT = 0; f.slowT = 0; f.invuln = 1; f.respawnT = 0; f.gems = 0; f.facing = f.team === 0 ? -Math.PI / 2 : Math.PI / 2;
    if (f.bot) { f.bot.path = null; f.bot.target = null; }
  }
  G.projs.length = 0; G.zones.length = 0;
  for (const o of G.objs) if (o.kind === 'turret') o.dead = true;
  if (G.ball) { const b = G.ball; b.x = b.home.x; b.y = b.home.y; b.vx = b.vy = 0; b.z = 0; b.vz = 0; b.carrier = null; }
}

/* ---- отрута ---- */
function makeGas(delay, max) { return { start: G.time + delay, inset: 0, max, speed: 0.1, dps: 1000, tick: 0, warned: false }; }
function inGas(x, y) { const g = G.gas; if (!g || G.time < g.start || g.inset <= 0) return false; return x < g.inset || y < g.inset || x > G.w - g.inset || y > G.h - g.inset; }
function updateGas(dt) {
  const g = G.gas; if (!g) return;
  if (G.time < g.start) { if (!g.warned && g.start - G.time < 5) { g.warned = true; setBanner('Отрута наближається!', 'warn', 2); Sound.play('warn'); } return; }
  g.inset = Math.min(g.max, g.inset + g.speed * dt);
  g.tick -= dt;
  if (g.tick <= 0) {
    g.tick = 1; const lvl = Math.floor((G.time - g.start) / 15);
    for (const f of G.fighters) if (!f.dead && !f.dummy && inGas(f.x, f.y)) dealDamage(f, g.dps + lvl * 250, null, { gas: true });
  }
}

/* ---- логіка режимів ---- */
function teamGems(team) { let n = 0; for (const f of G.fighters) if (f.team === team && !f.dead) n += f.gems; return n; }
function aliveCount(team) { let n = 0; for (const f of G.fighters) if (f.team === team && !f.dead) n++; return n; }
function compareScores() { const a = G.teams[0].score, b = G.teams[1].score; return a > b ? 0 : b > a ? 1 : -1; }
const MODE_LOGIC = {
  gem: {
    setup() { G.mine = { x: G.pm.mine.x, y: G.pm.mine.y, t: 4 }; },
    update(dt) {
      const m = G.mine; m.t -= dt;
      if (m.t <= 0) { m.t = 7; const a = rand(0, TAU); spawnPickup('gem', m.x, m.y, Math.cos(a) * rand(1.3, 2.4), Math.sin(a) * rand(1.3, 2.4)); }
      const g0 = teamGems(0), g1 = teamGems(1); G.teams[0].score = g0; G.teams[1].score = g1;
      let lead = -1; if (g0 >= 10 && g0 > g1) lead = 0; else if (g1 >= 10 && g1 > g0) lead = 1;
      if (lead >= 0) {
        if (!G.gemCd || G.gemCd.team !== lead) { G.gemCd = { team: lead, t: 15 }; Sound.play('warn'); }
        else { const before = Math.ceil(G.gemCd.t); G.gemCd.t -= dt; if (Math.ceil(G.gemCd.t) !== before && G.gemCd.t < 5) Sound.play('count'); if (G.gemCd.t <= 0) endMatchTeams(lead); }
      } else G.gemCd = null;
    },
    onKill(v) { for (let i = 0; i < v.gems; i++) spawnPickup('gem', v.x, v.y); v.gems = 0; },
    timeout() { endMatchTeams(compareScores()); },
  },
  ball: {
    setup() { const p = G.pm.ball; G.ball = { x: p.x, y: p.y, vx: 0, vy: 0, z: 0, vz: 0, carrier: null, home: { x: p.x, y: p.y }, last: null, cd: 0, spin: 0 }; G.goals = [{ x: G.w / 2, y: G.h - 0.5 }, { x: G.w / 2, y: 0.5 }]; },
    update(dt) { updateBall(dt); },
    timeout() {
      const w = compareScores();
      if (w === -1 && !G.overtime) {
        G.overtime = true; G.clock = 60; G.warned10 = false;
        for (let i = 0; i < G.tiles.length; i++) if (G.tiles[i] === T_WALL) { G.tiles[i] = T_FLOOR; if (Math.random() < 0.5) G.rubble.push({ x: i % G.w, y: Math.floor(i / G.w), s: Math.random() }); }
        G.mapVer++; shake(0.5); setBanner('ДОДАТКОВИЙ ЧАС', 'warn', 2.2); Sound.play('warn');
        return;
      }
      endMatchTeams(w);
    },
  },
  bounty: {
    setup() { if (G.pm.star) G.pickups.push({ kind: 'bstar', x: G.pm.star.x, y: G.pm.star.y, vx: 0, vy: 0, z: 0, vz: 0, age: 1, dead: false, id: UID++ }); },
    onKill(v, k) { if (k && k.team !== v.team) { G.teams[k.team].score += v.bounty; k.bounty = Math.min(7, k.bounty + 1); } v.bounty = 2; },
    timeout() { endMatchTeams(compareScores()); },
  },
  zone: {
    setup() { G.zone = { x: G.pm.zone.x, y: G.pm.zone.y, r: 2.6, owner: -1 }; },
    update(dt) {
      const z = G.zone; let c0 = 0, c1 = 0;
      for (const f of G.fighters) if (!f.dead && dist2(f.x, f.y, z.x, z.y) < z.r * z.r) { if (f.team === 0) c0++; else c1++; }
      z.owner = c0 && !c1 ? 0 : c1 && !c0 ? 1 : c0 && c1 ? -2 : -1;
      if (z.owner >= 0) {
        const n = z.owner === 0 ? c0 : c1; const T = G.teams[z.owner];
        T.score = Math.min(100, T.score + dt * (1.6 + 0.5 * (n - 1)));
        if (T.score >= 100) endMatchTeams(z.owner);
      }
    },
    timeout() { endMatchTeams(compareScores()); },
  },
  heist: {
    setup() {
      G.safes = [];
      for (let team = 0; team < 2; team++) {
        const p = G.pm.safes[team]; const s = { kind: 'safe', id: UID++, team, x: p.x, y: p.y, r: 0.95, hp: 40000, maxHp: 40000, solid: true, dead: false, flash: 0 };
        G.objs.push(s); G.safes.push(s); G.occ[Math.floor(p.y) * G.w + Math.floor(p.x)]++; G.teams[team].score = 100;
      }
    },
    update() {
      G.teams[0].score = Math.max(0, Math.round((G.safes[0].hp / G.safes[0].maxHp) * 100));
      G.teams[1].score = Math.max(0, Math.round((G.safes[1].hp / G.safes[1].maxHp) * 100));
      if (G.safes[0].dead || G.safes[0].hp <= 0) endMatchTeams(1); else if (G.safes[1].dead || G.safes[1].hp <= 0) endMatchTeams(0);
    },
    timeout() { const a = G.safes[0].hp / G.safes[0].maxHp, b = G.safes[1].hp / G.safes[1].maxHp; endMatchTeams(Math.abs(a - b) < 0.001 ? -1 : a > b ? 0 : 1); },
  },
  knockout: {
    setup() { G.roundWins = [0, 0]; G.round = 1; G.roundT = 0; G.gas = makeGas(40, Math.min(G.w, G.h) / 2 - 2.5); },
    update(dt) {
      G.roundT += dt;
      const a0 = aliveCount(0), a1 = aliveCount(1);
      if (!a0 || !a1) { koRoundEnd(a0 ? 0 : a1 ? 1 : -1); return; }
      if (G.roundT > 100) {
        const hp = (t) => G.fighters.filter((f) => f.team === t && !f.dead).reduce((s, f) => s + f.hp / f.maxHp, 0);
        const h0 = hp(0), h1 = hp(1); koRoundEnd(h0 > h1 ? 0 : h1 > h0 ? 1 : -1);
      }
    },
  },
  solo: { setup: survivalSetup },
  duo: { setup: survivalSetup },
  training: { setup() {} },
};
function survivalSetup() {
  for (const b of G.pm.boxes) { G.objs.push({ kind: 'box', id: UID++, team: -1, x: b.x, y: b.y, r: 0.46, hp: 3600, maxHp: 3600, solid: true, dead: false, flash: 0 }); G.occ[Math.floor(b.y) * G.w + Math.floor(b.x)]++; }
  G.gas = makeGas(26, Math.min(G.w, G.h) / 2 - 2.5);
}
function koRoundEnd(winner) {
  if (G.state !== 'play') return;
  if (winner < 0) { setBanner('НІЧИЯ В РАУНДІ', 'warn', 2); }
  else {
    G.roundWins[winner]++;
    const mine = winner === G.player.team;
    setBanner(mine ? 'РАУНД ВИГРАНО' : 'РАУНД ПРОГРАНО', mine ? 'good' : 'bad', 2.4);
    if (G.roundWins[winner] >= 2) { endMatchTeams(winner); return; }
  }
  G.state = 'pause'; G.pauseT = 2.8; G.round++;
  G.afterPause = () => { resetPositions(); G.roundT = 0; G.gas = makeGas(40, Math.min(G.w, G.h) / 2 - 2.5); setBanner('РАУНД ' + G.round, 'info', 1.4); };
}
function countAliveTeams() { const s = new Set(); for (const f of G.fighters) if (!f.dead) s.add(f.team); return s.size; }
function checkSurvival(team) {
  if (G.state !== 'play') return;
  const pending = G.fighters.some((f) => f.team === team && (!f.dead || f.respawnT > 0));
  if (!pending && !G.teams[team].rank) {
    G.teams[team].rank = countAliveTeams() + 1;
    if (team === G.player.team) { endSurvival(G.teams[team].rank); return; }
  }
  const alive = countAliveTeams();
  if (alive <= 1) {
    const last = G.fighters.find((f) => !f.dead);
    const lt = last ? last.team : G.player.team; G.teams[lt].rank = 1;
    if (lt === G.player.team) endSurvival(1);
  }
}

/* ---- старт і завершення матчу ---- */
function randomSkin(def) { if (Math.random() < 0.7) return 'base'; return pick(def.skins).id; }
function startMatch(cfg) {
  const def = MAPS[cfg.mapId]; const M = cfg.modeId;
  G = {
    cfg, modeId: M, mode: MODES[M], mapId: cfg.mapId, map: def, theme: THEMES[def.theme], w: 0, h: 0, tiles: null, occ: null, pm: null,
    fighters: [], objs: [], projs: [], fx: [], nums: [], pickups: [], zones: [], rubble: [], feed: [], teams: [],
    time: 0, clock: MODES[M].time || 0, state: 'vs', cd: 3.2, lastCd: 4, pauseT: 0, endT: 0, outcome: null, over: false, afterPause: null,
    player: null, cam: { x: 0, y: 0, shake: 0 }, slow: 1, gas: null, ball: null, mine: null, zone: null, gemCd: null, round: 1, roundWins: [0, 0],
    banner: null, mapVer: 0, warned10: false, paused: false,
  };
  const pm = parseMap(def); G.pm = pm; G.w = pm.w; G.h = pm.h; G.tiles = pm.tiles; G.occ = new Uint8Array(pm.w * pm.h);
  const used = new Set([S.name]);
  const botName = () => { let n, g = 0; do { n = pick(BOT_NAMES); } while (used.has(n) && g++ < 60); used.add(n); return n; };
  const skill = cfg.skill, lvl = cfg.level;
  const botLevel = () => clamp(lvl + randi(-1, 1), 1, MAX_LVL);
  const gear = (L) => ({ gad: L >= 7 && Math.random() < 0.85, star: L >= 9 && Math.random() < 0.7, hyp: L >= 11 && Math.random() < 0.5 });
  const pickDef = (ex) => { const pool = BRAWLERS.filter((b) => !ex.has(b.id)); return pick(pool.length ? pool : BRAWLERS); };
  const me = { def: BR[cfg.brawler], name: S.name, level: cfg.level, skin: cfg.skin, gad: cfg.gad, star: cfg.star, hyp: cfg.hyp, isPlayer: true };
  const add = (m, team, x, y) => {
    const g = m.isPlayer ? m : Object.assign({}, gear(m.level), m);
    const f = makeFighter(m.def, { name: m.name, level: m.level, skin: m.isPlayer ? m.skin : m.skin || randomSkin(m.def), gad: g.gad, star: g.star, hyp: g.hyp, team, x, y, isPlayer: !!m.isPlayer, bot: !m.isPlayer, skill: clamp(skill + rand(-0.08, 0.08), 0.05, 0.97), friend: m.friend });
    G.fighters.push(f); if (m.isPlayer) G.player = f; return f;
  };
  if (TEAM_MODES.includes(M)) {
    G.teams = [{ id: 0, score: 0 }, { id: 1, score: 0 }];
    for (let team = 0; team < 2; team++) {
      const sp = pm.spawns[team].slice().sort((a, b) => a.x - b.x);
      const ex = new Set(); const mem = [];
      if (team === 0) {
        mem.push(me); ex.add(me.def.id);
        for (const fr of cfg.friends || []) { if (mem.length >= 3) break; const d = BR[fr.brawler] && !ex.has(fr.brawler) ? BR[fr.brawler] : pickDef(ex); ex.add(d.id); mem.push({ def: d, name: fr.name, level: botLevel(), friend: true }); }
      }
      while (mem.length < 3) { const d = pickDef(ex); ex.add(d.id); mem.push({ def: d, name: botName(), level: botLevel() }); }
      const order = [1, 0, 2];
      mem.forEach((m, i) => { const s = sp[order[i] % sp.length]; add(m, team, s.x, s.y); });
    }
  } else if (M === 'solo' || M === 'duo') {
    const nT = M === 'solo' ? 10 : 5, size = M === 'solo' ? 1 : 2;
    const sp = shuffle(pm.P.slice()).slice(0, nT);
    for (let team = 0; team < nT; team++) {
      G.teams.push({ id: team, score: 0, rank: 0 });
      const s = sp[team];
      for (let k = 0; k < size; k++) {
        let m;
        if (team === 0 && k === 0) m = me;
        else if (team === 0 && k === 1 && cfg.friends && cfg.friends[0]) { const fr = cfg.friends[0]; m = { def: BR[fr.brawler] && fr.brawler !== me.def.id ? BR[fr.brawler] : pickDef(new Set([me.def.id])), name: fr.name, level: botLevel(), friend: true }; }
        else m = { def: pickDef(new Set(team === 0 ? [me.def.id] : [])), name: botName(), level: botLevel() };
        const pos = k === 0 ? s : freeSpotNear(s.x + 1, s.y);
        add(m, team, pos.x, pos.y);
      }
    }
  } else {
    G.teams = [{ id: 0, score: 0 }, { id: 1, score: 0 }];
    const s = pm.spawns[0][0]; add(me, 0, s.x, s.y);
    const mk = (p, kind) => { const f = makeFighter(DUMMY_DEF, { name: kind === 'shoot' ? 'Стрілець' : kind === 'move' ? 'Бігун' : 'Манекен', level: 1, team: 1, x: p.x, y: p.y, dummy: { kind } }); G.fighters.push(f); };
    pm.D.forEach((p) => mk(p, 'static')); pm.M.forEach((p) => mk(p, 'move')); pm.Tt.forEach((p) => mk(p, 'shoot'));
  }
  const ML = MODE_LOGIC[M]; if (ML && ML.setup) ML.setup();
  if (M === 'ball' || M === 'heist') for (let team = 0; team < 2; team++) { const bots = G.fighters.filter((f) => f.team === team && f.bot); bots.forEach((f, i) => { f.bot.role = i === bots.length - 1 ? 'def' : 'atk'; }); }
  G.cam.x = G.player.x; G.cam.y = G.player.y;
  for (const f of G.fighters) f.vis = new Array(G.teams.length).fill(true);
  return G;
}
function beginCountdown() { if (!G) return; G.state = 'countdown'; G.cd = 3.2; G.lastCd = 4; }
function endMatchTeams(win) {
  if (G.state === 'end') return;
  const pt = G.player.team;
  G.outcome = { result: win === -1 ? 'draw' : win === pt ? 'win' : 'lose', winTeam: win };
  finishMatch();
}
function endSurvival(rank) {
  if (G.state === 'end') return;
  const duo = G.modeId === 'duo';
  G.outcome = { result: rank <= (duo ? 2 : 4) ? 'win' : 'lose', rank, winTeam: rank === 1 ? G.player.team : -2 };
  finishMatch();
}
function finishMatch() {
  G.state = 'end'; G.endT = 2.4; G.slow = 0.35;
  let best = null, bs = -1;
  for (const f of G.fighters) {
    if (f.dummy) continue;
    const sc = f.st.kills * 900 + f.st.dmg * 0.12 + f.st.heal * 0.1 + f.st.goals * 3000 + f.st.gems * 250 + (G.outcome.winTeam === f.team ? 2000 : 0) + (G.teams[f.team] && G.teams[f.team].rank === 1 ? 2000 : 0);
    if (sc > bs) { bs = sc; best = f; }
  }
  G.outcome.mvp = best;
  const r = G.outcome.result;
  if (G.outcome.rank) setBanner(G.outcome.rank === 1 ? 'ПЕРЕМОГА!' : '#' + G.outcome.rank + ' МІСЦЕ', r === 'win' ? 'good' : 'bad', 3);
  else setBanner(r === 'win' ? 'ПЕРЕМОГА!' : r === 'lose' ? 'ПОРАЗКА' : 'НІЧИЯ', r === 'win' ? 'good' : r === 'lose' ? 'bad' : 'warn', 3);
  Sound.play(r === 'win' ? 'win' : 'lose');
  for (const f of G.fighters) if (f.bot && !f.dead && Math.random() < 0.5) emote(f, G.outcome.winTeam === f.team ? pick(['😎', '🔥', '😂']) : pick(['😭', '😡', '🤔']));
}
function setBanner(txt, kind, t) { G.banner = { txt, kind: kind || 'info', t: t || 1.6, max: t || 1.6 }; }

/* ---- ефекти ---- */
function addFx(p) { p.age = 0; if (G.fx.length > 420) G.fx.splice(0, 40); G.fx.push(p); return p; }
function burstFx(x, y, n, col, o) {
  o = o || {};
  if (S.settings.quality === 'low') n = Math.ceil(n / 2);
  for (let i = 0; i < n; i++) {
    const a = rand(0, TAU), s = rand(o.smin || 0.8, o.smax || 3.5);
    addFx({ k: 'p', x, y, z: o.z == null ? 0.4 : o.z, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.7, vz: rand(1, 4.5), g: o.g == null ? 9 : o.g, size: rand(o.sizeMin || 0.05, o.sizeMax || 0.12), col, life: rand(0.3, o.life || 0.7) });
  }
}
function hitSpark(x, y, col) { for (let i = 0; i < 4; i++) { const a = rand(0, TAU), s = rand(2, 5); addFx({ k: 'p', x, y, z: 0.45, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.7, vz: rand(0.5, 2.5), g: 6, size: rand(0.04, 0.08), col, life: rand(0.15, 0.3) }); } }
function updateFx(dt) {
  for (const p of G.fx) {
    p.age += dt;
    if (p.k === 'p') {
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= p.g * dt;
      if (p.z < 0) { p.z = 0; p.vz = -p.vz * 0.3; p.vx *= 0.6; p.vy *= 0.6; }
    }
  }
  let j = 0; for (let i = 0; i < G.fx.length; i++) if (G.fx[i].age < G.fx[i].life) G.fx[j++] = G.fx[i]; G.fx.length = j;
  for (const n of G.nums) { n.age += dt; n.pop = Math.max(0, n.pop - dt * 6); }
  G.nums = G.nums.filter((n) => n.age < 0.95);
  if (G.banner) { G.banner.t -= dt; if (G.banner.t <= 0) G.banner = null; }
}

/* ---- головне оновлення ---- */
function updateMatch(dtReal) {
  if (!G || G.paused) return;
  let dt = Math.min(dtReal, 0.05);
  if (G.state === 'end') { G.endT -= dt; dt *= G.slow; }
  G.time += dt;
  updateFx(dt);
  if (G.state === 'vs') return;
  if (G.state === 'countdown') {
    G.cd -= dt; const c = Math.ceil(G.cd);
    if (c !== G.lastCd && c > 0) { G.lastCd = c; Sound.play('count'); setBanner(String(c), 'count', 0.9); }
    if (G.cd <= 0) { G.state = 'play'; setBanner('БІЙ!', 'go', 1); Sound.play('go'); }
    return;
  }
  if (G.state === 'pause') {
    G.pauseT -= dt;
    if (G.pauseT <= 0) { G.state = 'play'; const fn = G.afterPause; G.afterPause = null; if (fn) fn(); }
    for (const f of G.fighters) { f.flash = Math.max(0, f.flash - dt); }
    return;
  }
  const steps = dt > 0.026 ? 2 : 1; const sdt = dt / steps;
  for (let s = 0; s < steps; s++) stepPlay(sdt);
  if (G.state === 'end' && G.endT <= 0 && !G.over) { G.over = true; if (typeof onMatchOver === 'function') onMatchOver(G.outcome); }
}
function stepPlay(dt) {
  if (G.state !== 'play' && G.state !== 'end') return;
  if (G.state === 'play' && G.mode.time > 0) {
    G.clock -= dt;
    if (G.clock <= 10 && !G.warned10) { G.warned10 = true; Sound.play('warn'); }
    if (G.clock <= 0) { G.clock = 0; const ML = MODE_LOGIC[G.modeId]; if (ML.timeout) ML.timeout(); }
  }
  computeVis();
  if (G.state === 'play') applyPlayerInput(dt);
  for (const f of G.fighters) if (f.bot && !f.dead && G.state === 'play') aiUpdate(f, dt);
  for (const f of G.fighters) updateFighter(f, dt);
  updateObjs(dt);
  updateProjs(dt);
  updateZones(dt);
  updatePickups(dt);
  if (G.state === 'play') { const ML = MODE_LOGIC[G.modeId]; if (ML && ML.update) ML.update(dt); updateGas(dt); }
}
function autoTarget(f, range) {
  let best = null, bd = (range + 0.6) ** 2;
  for (const e of G.fighters) {
    if (e.dead || e.team === f.team || e.leap || !e.vis[f.team]) continue;
    const d2 = dist2(f.x, f.y, e.x, e.y); if (d2 < bd) { bd = d2; best = e; }
  }
  if (!best) for (const o of G.objs) { if (o.dead || o.team === f.team) continue; const d2 = dist2(f.x, f.y, o.x, o.y); if (d2 < bd) { bd = d2; best = o; } }
  return best;
}
function applyPlayerInput() {
  const p = G.player; if (!p || p.dead || p.bot) { if (typeof Input !== 'undefined') Input.actions.length = 0; return; }
  p.moveX = Input.move.x; p.moveY = Input.move.y;
  if (Input.aim && Input.aim.active) { p.facing = Input.aim.ang; p.aimT = Math.max(p.aimT, 0.08); }
  for (const a of Input.actions) {
    if (a.type === 'gadget') { useGadget(p); continue; }
    if (a.type === 'hyper') { useHyper(p); continue; }
    const ab = a.type === 'super' ? p.def.super : p.def.attack;
    let ang = a.ang, d = a.mag * (ab.range || 3);
    if (a.auto) {
      const r = p.hasBall ? 9 : ab.kind === 'turret' ? 7 : ab.kind === 'zone' ? ab.range + 1 : ab.range || 4;
      const t = p.hasBall ? null : autoTarget(p, r);
      if (p.hasBall && G.goals) { const g = G.goals[1 - p.team]; ang = Math.atan2(g.y - p.y, g.x - p.x); d = 6; }
      else if (t) { ang = Math.atan2(t.y - p.y, t.x - p.x); d = dist(p.x, p.y, t.x, t.y); }
      else { ang = p.facing; d = ab.kind === 'zone' || ab.kind === 'turret' ? 1.2 : ab.range || 3; }
      if (ab.kind === 'zone' && !t) d = 0;
    }
    if (a.type === 'super') useSuper(p, ang, d); else useAttack(p, ang, d);
  }
  Input.actions.length = 0;
}
