/* ===================== КОНСТРУКТОР МЕХАНІК: 15 × 5 × 14 × 10 = 10 500 комбінацій ===================== */
/* Кожен боєць отримує свою комбінацію: візерунок пострілу, траєкторію, ефект влучання й бонус.
   Деякі бійці ще й мають «експертну» механіку — дуже складну, але сильну, якщо нею вміти грати. */
const M2_P = [['none', 'Звичайний постріл', 'Одна куля, як завжди.'], ['twin', 'Подвійний', 'Дві паралельні кулі.'], ['tri', 'Трійний', 'Три кулі віялом.'], ['fan', 'Віяло', 'П’ять куль широким віялом.'],
  ['back', 'Назад-вперед', 'Друга куля летить тобі за спину.'], ['cross', 'Хрест', 'Кулі летять у чотири боки.'], ['pause', 'Пауза', 'Куля зависає посеред шляху й летить далі сильнішою.'], ['heavy', 'Важкий', 'Велика повільна куля, б’є сильніше.'],
  ['swift', 'Швидкий', 'Маленька дуже швидка куля.'], ['pierce', 'Наскрізний', 'Куля пролітає крізь ворогів.'], ['ricochet', 'Рикошет', 'Куля відбивається від стін.'], ['boomer', 'Бумеранг', 'Куля повертається назад.'],
  ['cluster', 'Касета', 'У кінці шляху куля розлітається на осколки.'], ['mine', 'Міна', 'Куля зупиняється і чекає ворога 4 секунди.'], ['echo', 'Луна', 'Через мить вилітає ще одна така сама куля.']];
const M2_T = [['line', 'Прямо', 'Летить рівно.'], ['accel', 'Розгін', 'Куля розганяється в польоті.'], ['zig', 'Зигзаг', 'Куля летить змійкою.'], ['curve', 'Дуга', 'Куля закручується вбік.'], ['home', 'Самонавід', 'Куля повертає до найближчого ворога.']];
const M2_E = [['burn', 'Підпал', 'Ворог горить ще 1,5 секунди.'], ['freeze', 'Заморозка', 'Ворог сповільнюється.'], ['stun', 'Оглушення', 'Ворог на мить не може діяти.'], ['knock', 'Відкидання', 'Ворога відштовхує.'],
  ['pull', 'Притягування', 'Ворога тягне до тебе.'], ['leech', 'Вампір', 'Ти лікуєшся від шкоди.'], ['chain', 'Ланцюг', 'Удар перескакує на ще одного ворога.'], ['poison', 'Отрута', 'Ворог довго втрачає здоров’я.'],
  ['blast', 'Вибух', 'Невеликий вибух навколо ворога.'], ['mark', 'Мітка', 'Наступний удар по ворогу сильніший.'], ['weak', 'Слабкість', 'Ворог 3 секунди б’є слабше.'], ['steal', 'Крадій ульти', 'Забирає частину ульти ворога.'],
  ['exec', 'Добивання', 'Сильніше по ворогах з малим здоров’ям.'], ['shard', 'Осколки', 'З ворога розлітаються осколки.']];
const M2_B = [['crit', 'Крит', 'Іноді удар удвічі сильніший.'], ['rush', 'Ривок', 'Влучання прискорює тебе.'], ['reap', 'Жнець', 'Перемога над ворогом лікує.'], ['refund', 'Запас', 'Іноді постріл не витрачає набій.'],
  ['charge', 'Заряд', 'Ульта заряджається швидше.'], ['snipe', 'Снайпер', 'Що далі ціль, то сильніше.'], ['brawl', 'Бійка', 'Сильніше впритул.'], ['stack', 'Серія', 'Кожне влучання поспіль сильніше.'],
  ['guard', 'Щит', 'Влучання дає короткий щит.'], ['luck', 'Удача', 'Іноді повністю перезаряджає.']];
const M2_X = { heat: ['Перегрів', 'Набої не скінчаться і б’єш сильніше, але після 5 пострілів поспіль зброя перегрівається на 2 секунди.'],
  combo: ['Комбо', '3 влучання за 2 секунди готують фінішер: наступний постріл б’є в 2,5 раза сильніше.'],
  blood: ['Кров', 'Кожен постріл коштує 4% здоров’я, зате б’є на 60% сильніше.'],
  delay: ['Відкладений удар', 'Шкода приходить не одразу, а через 1,4 секунди, зате в 1,5 раза більша.'],
  rhythm: ['Ритм', 'Стріляй у такт: якщо між пострілами 0,55–0,95 секунди, удар у 1,8 раза сильніший.'],
  glass: ['Скло', 'У тебе лише 60% здоров’я, але кожен удар на 70% сильніший.'],
  momentum: ['Інерція', 'У русі б’єш на 40% сильніше, а стоячи — на 35% слабше.'],
  last: ['Останній бій', 'Коли здоров’я менше 30%, б’єш удвічі сильніше. Коли більше 70% — слабше.'] };
const M2_XK = Object.keys(M2_X);
const M2 = { b: null, spawn: false, total: M2_P.length * M2_T.length * M2_E.length * M2_B.length };
function m2Assign() {
  for (const d of BRAWLERS) {
    if (!d || !d.attack || d.m2) continue;
    const h = hashStr('m2' + d.id) >>> 0;
    const gun = d.attack.kind === 'bullet' || d.attack.kind === 'burst' || d.attack.kind === 'spread';
    d.m2 = { gun, p: gun ? M2_P[h % M2_P.length][0] : 'none', t: gun ? M2_T[(h >>> 4) % M2_T.length][0] : 'line', e: M2_E[(h >>> 8) % M2_E.length][0], b: M2_B[(h >>> 13) % M2_B.length][0] };
    if (d.rarity === 'ultra' || d.rarity === 'legendary' ? (h >>> 18) % 2 === 0 : (h >>> 18) % 6 === 0) d.exp = M2_XK[(h >>> 21) % M2_XK.length];
  }
}
m2Assign();
function m2Name(list, k) { const r = list.find((x) => x[0] === k); return r ? r : list[0]; }
/* ---- постріл: візерунок і траєкторія ---- */
const M2_SINGLE = { bullet: 1, burst: 1 };
const _mbM2 = makeBullet;
makeBullet = function (owner, team, x, y, ang, ab, dmg, isSuper, hyper) {
  const m = owner && owner.def && owner.def.m2;
  if (!m || M2.spawn || !G || G.storyF) return _mbM2(owner, team, x, y, ang, ab, dmg, isSuper, hyper);
  const own = ab === owner.def.attack || ab === owner.def.super || (owner.def.attack && ab === owner.def.attack.orig);
  const P = own ? m.p : 'none';
  const one = (a, k, ab2) => { M2.spawn = true; let b; try { b = _mbM2(owner, team, x, y, a, ab2 || ab, dmg * k, isSuper, hyper); } finally { M2.spawn = false; } if (b) m2Tag(b, owner, m, P); return b; };
  const multi = M2_SINGLE[ab.kind] && own;
  if (multi && P === 'twin') { const nx = -Math.sin(ang) * 0.22, ny = Math.cos(ang) * 0.22; const a = one(ang, 0.65); if (a) { a.x += nx; a.y += ny; } const b = one(ang, 0.65); if (b) { b.x -= nx; b.y -= ny; } return a; }
  if (multi && P === 'tri') { one(ang - 0.2, 0.55); one(ang + 0.2, 0.55); return one(ang, 0.6); }
  if (multi && P === 'fan') { for (const o of [-0.5, -0.25, 0.25, 0.5]) one(ang + o, 0.36); return one(ang, 0.4); }
  if (multi && P === 'back') { one(ang + Math.PI, 0.6); return one(ang, 0.8); }
  if (multi && P === 'cross') { for (let i = 1; i < 4; i++) one(ang + i * Math.PI / 2, 0.45); return one(ang, 0.55); }
  if (multi && P === 'echo') { (G.m2q = G.m2q || []).push({ at: G.time + 0.25, f: () => { if (!owner.dead) one(owner.facing, 0.55); } }); return one(ang, 0.7); }
  if (P === 'heavy') return one(ang, 1.3, Object.assign({}, ab, { r: (ab.r || 0.15) * 1.9, speed: (ab.speed || 14) * 0.7 }));
  if (P === 'swift') return one(ang, 0.9, Object.assign({}, ab, { r: (ab.r || 0.15) * 0.65, speed: (ab.speed || 14) * 1.6 }));
  return one(ang, 1);
};
function m2Tag(b, owner, m, P) {
  b.m2 = 1; b.m2t = m.t; b.m2a = b.ang; b.m2sp = Math.hypot(b.vx, b.vy);
  if (m.t === 'curve' && owner && G) { /* дуга починається з відхилення, щоб повернутися точно в ціль */
    let D = (b.range || 6) * 0.7, bd = 1e9; for (const e of G.fighters) { if (e.dead || e.team === b.team) continue; const d = Math.hypot(e.x - b.x, e.y - b.y), q = Math.abs(((Math.atan2(e.y - b.y, e.x - b.x) - b.ang + Math.PI * 5) % TAU) - Math.PI); if (d < (b.range || 6) && q < 0.35 && d < bd) { bd = d; D = d; } }
    const a = b.ang - (owner.id % 2 ? 1 : -1) * 1.3 * D / (2 * (b.m2sp || 14)); b.vx = Math.cos(a) * b.m2sp; b.vy = Math.sin(a) * b.m2sp; b.ang = b.m2a = a;
  }
  if (P === 'pierce' && !b.pierce) { b.pierce = true; b.hit = new Set(); b.dmg *= 0.8; }
  else if (P === 'ricochet') b.bounce = Math.max(b.bounce || 0, 2);
  else if (P === 'boomer' && !b.mxBoom) { b.mxBoom = 1; b.mxRange = (b.range || 6) * 0.85; b.range = (b.range || 6) * 2.2; if (!b.hit) b.hit = new Set(); }
  else if (P === 'cluster' && !b.mxSplit) { b.mxSplit = 3; b.mxDmg = b.dmg * 0.4; }
  else if (P === 'mine') b.m2mine = 1;
  else if (P === 'pause') b.m2pause = 1;
}
const _upM2 = updateProjs;
updateProjs = function (dt) {
  if (G && G.projs) for (const p of G.projs) {
    if (!p.m2 || p.dead || p.t !== 'b') continue;
    if (p.m2pause === 1 && p.trav > (p.range || 6) * 0.45) { p.m2pause = 2; p.m2w = 0.45; p.m2v = [p.vx, p.vy]; p.vx = p.vy = 0; }
    if (p.m2pause === 2) { p.m2w -= dt; if (p.m2w <= 0) { p.m2pause = 3; p.vx = p.m2v[0] * 1.2; p.vy = p.m2v[1] * 1.2; p.dmg *= 1.4; burstFx(p.x, p.y, 6, '#ffe46b', { smax: 2, life: 0.3 }); } continue; }
    if (p.m2mine === 1 && p.trav >= (p.range || 6) - 0.4) { p.m2mine = 2; p.vx = p.vy = 0; p.range = 1e9; p.m2life = 4; }
    if (p.m2mine === 2) { p.m2life -= dt; if (p.m2life <= 0) p.dead = true; continue; }
    const sp = Math.hypot(p.vx, p.vy); if (sp < 0.01) continue;
    let a = Math.atan2(p.vy, p.vx), s = sp;
    if (p.m2t === 'accel') s = Math.min(p.m2sp * 2.1, sp * (1 + 1.6 * dt));
    else if (p.m2t === 'zig') { const o = Math.cos(p.life * 13) * 0.42 * Math.min(1, 14 / (p.m2sp || 14)); a = p.m2a + o; /* косинус: змійка тримається лінії прицілу, а не зносить убік */ }
    else if (p.m2t === 'curve') { a += dt * 1.3 * ((p.owner && p.owner.id) % 2 ? 1 : -1); p.m2a = a; }
    else if (p.m2t === 'home') { let best = null, bd = 36; for (const e of G.fighters) { if (e.dead || e.team === p.team || e.invisT > 0) continue; const d2 = dist2(e.x, e.y, p.x, p.y); if (d2 < bd) { bd = d2; best = e; } } if (best) { const want = Math.atan2(best.y - p.y, best.x - p.x); let df = want - a; while (df > Math.PI) df -= TAU; while (df < -Math.PI) df += TAU; a += clamp(df, -3.2 * dt, 3.2 * dt); p.m2a = a; } }
    else continue;
    p.vx = Math.cos(a) * s; p.vy = Math.sin(a) * s; p.ang = a;
  }
  return _upM2(dt);
};
const _bhM2 = bulletHit;
bulletHit = function (p) { const prev = M2.b; M2.b = p && p.m2 ? p : null; try { return _bhM2(p); } finally { M2.b = prev; } };
/* ---- шкода: ефекти, бонуси, експертні механіки ---- */
const _ddM2 = dealDamage;
dealDamage = function (t, amount, src, o) {
  o = o || {};
  if (!G || !t || t.dead) return _ddM2(t, amount, src, o);
  const s = src && src.kind === 'fighter' ? src : src && src.owner && src.owner.kind === 'fighter' ? src.owner : null;
  const b = M2.b; M2.b = null;
  let k = 1;
  if (s && s.m2weakT > 0) k *= 0.7;
  if (s && s.def && t.kind === 'fighter' && t.team !== s.team) {
    const X = s.def.exp, m = s.def.m2;
    if (X === 'heat') k *= 1.2; else if (X === 'blood') k *= 1.6; else if (X === 'glass') k *= 1.7;
    else if (X === 'momentum') k *= Math.hypot(s.moveX || 0, s.moveY || 0) > 0.3 ? 1.4 : 0.65;
    else if (X === 'last') { const r = s.hp / s.maxHp; k *= r < 0.3 ? 2 : r > 0.7 ? 0.8 : 1; }
    if (s.m2finT > 0) k *= 2.5; if (s.m2rhyT > 0) k *= 1.8;
    if (t.m2markT > 0 && t.m2markBy === s.team) { k *= 1.35; t.m2markT = 0; }
    const hitOk = b || (m && G.time < (s.m2win || 0));
    if (hitOk && m) {
      if (m.e === 'exec' && t.hp < t.maxHp * 0.35) k *= 1.5;
      if (m.b === 'crit' && Math.random() < 0.18) { k *= 1.9; hitSpark(t.x, t.y, '#ffd23f'); }
      if (m.b === 'snipe' && b) k *= 1 + 0.6 * clamp(b.trav / (b.range > 100 ? 6 : b.range || 6), 0, 1);
      if (m.b === 'brawl' && dist(s.x, s.y, t.x, t.y) < 2.6) k *= 1.4;
      if (m.b === 'stack') { if (s.m2stTgt === t.id && G.time - (s.m2stAt || 0) < 1.5) s.m2stN = Math.min(5, (s.m2stN || 0) + 1); else s.m2stN = 0; s.m2stTgt = t.id; s.m2stAt = G.time; k *= 1 + 0.12 * s.m2stN; }
      if (m.b === 'charge' && o.sph) o = Object.assign({}, o, { sph: o.sph * 1.5 });
    }
    if (X === 'delay' && !o.m2late) { (G.m2late = G.m2late || []).push({ t, amt: amount * k * 1.5, src, at: G.time + 1.4, o: Object.assign({}, o, { m2late: 1, knock: 0 }) }); t.m2lateT = 1.4; return 0; }
  }
  const got = _ddM2(t, amount * k, src, o);
  if (got > 0 && s && t.kind === 'fighter' && t.team !== s.team) {
    if (s.def && s.def.exp === 'combo') { if (G.time - (s.m2cAt || 0) < 2) s.m2c = (s.m2c || 0) + 1; else s.m2c = 1; s.m2cAt = G.time; }
    if ((b || G.time < (s.m2win || 0)) && s.def && s.def.m2 && !o.m2late) m2Hit(b || { x: s.x, y: s.y, vx: Math.cos(s.facing || 0), vy: Math.sin(s.facing || 0) }, s, t, got, s.def.m2);
  }
  return got;
};
function m2Hit(b, s, t, got, m) {
  const alive = !t.dead;
  switch (m.e) {
    case 'burn': if (alive) t.m2dot = { d: got * 0.1, n: 3, t: 0.5, src: s, col: '#ff8a1a' }; break;
    case 'poison': if (alive) t.m2dot = { d: got * 0.05, n: 8, t: 0.5, src: s, col: '#7dff6a' }; break;
    case 'freeze': if (alive) { t.slowT = Math.max(t.slowT || 0, 1.5); t.slowF = Math.min(t.slowF || 1, 0.55); burstFx(t.x, t.y, 6, '#9ff6ff', { smax: 2, life: 0.4 }); } break;
    case 'stun': if (alive) t.stunT = Math.max(t.stunT || 0, 0.35); break;
    case 'knock': if (alive) knockback(t, b.x - b.vx * 0.05, b.y - b.vy * 0.05, 1.6); break;
    case 'pull': if (alive) { const dx = s.x - t.x, dy = s.y - t.y, d = Math.hypot(dx, dy); if (d > 1.3) moveCollide(t, dx / d * Math.min(1, d - 1.2), dy / d * Math.min(1, d - 1.2)); } break;
    case 'leech': heal(s, got * 0.3, s); break;
    case 'chain': { let e2 = null, bd = 12.25; for (const e of G.fighters) { if (e === t || e.dead || e.team === s.team) continue; const d2 = dist2(e.x, e.y, t.x, t.y); if (d2 < bd) { bd = d2; e2 = e; } } if (e2) { (G.mxLines = G.mxLines || []).push({ x1: t.x, y1: t.y, x2: e2.x, y2: e2.y, col: '#7ff0ff', w: 0.1, t: 0.2, max: 0.2 }); _ddM2(e2, got * 0.5, s, {}); } break; }
    case 'blast': explodeAt(s, s.team, t.x, t.y, 1.2, got * 0.35, 0, false, null, false); break;
    case 'mark': if (alive) { t.m2markT = 3; t.m2markBy = s.team; } break;
    case 'weak': if (alive) t.m2weakT = 3; break;
    case 'steal': if (alive) { const v = Math.min(t.superC || 0, 0.12); t.superC -= v; s.superC = Math.min(1, s.superC + v * 0.5); } break;
    case 'shard': { M2.spawn = true; try { for (let i = 0; i < 3; i++) { const sb = makeBullet(s, s.team, t.x, t.y, Math.random() * TAU, { speed: 11, range: 2.4, r: 0.1, shape: 'dot' }, got * 0.25, false, false); if (sb) { sb.hit = new Set([t.id]); sb.pierce = true; } } } finally { M2.spawn = false; } break; }
    default: break;
  }
  switch (m.b) {
    case 'rush': s.boostT = Math.max(s.boostT || 0, 1); s.boostF = Math.max(s.boostF || 1, 1.25); break;
    case 'refund': if (Math.random() < 0.22) s.ammo = Math.min(s.maxAmmo || 3, (s.ammo || 0) + 1); break;
    case 'guard': s.shieldT = Math.max(s.shieldT || 0, 0.6); break;
    case 'luck': if (Math.random() < 0.06) { s.ammo = s.maxAmmo || 3; s.superC = Math.min(1, s.superC + 0.1); if (s.isPlayer) toast('🍀 ' + 'Удача!', 'good'); } break;
    default: break;
  }
}
const _killM2 = kill;
kill = function (t, src) {
  const s = src && src.kind === 'fighter' ? src : src && src.owner;
  const r = _killM2(t, src);
  if (s && s.def && s.def.m2 && s.def.m2.b === 'reap' && !s.dead && t && t.kind === 'fighter') heal(s, s.maxHp * 0.2, s);
  return r;
};
/* ---- експертні механіки на постріл ---- */
const _uaM2 = useAttack;
useAttack = function (f, ang, d) {
  const X = f && f.def && f.def.exp;
  if (!X || !G || G.storyF) { const ok0 = _uaM2(f, ang, d); if (ok0 && f && f.def && f.def.m2 && !f.def.m2.gun && G) f.m2win = G.time + 0.6; return ok0; }
  if (X === 'heat' && f.m2ovh > 0) { if (f.isPlayer && !(f.m2ovhMsg > 0)) { f.m2ovhMsg = 0.6; Sound.play('empty'); } return false; }
  if (X === 'heat') f.ammo = Math.max(f.ammo, 1);
  const fin = X === 'combo' && (f.m2c || 0) >= 3;
  const gap = G.time - (f.m2lastShot || -9);
  const ok = _uaM2(f, ang, d);
  if (!ok) return ok;
  f.m2lastShot = G.time; if (f.def.m2 && !f.def.m2.gun) f.m2win = G.time + 0.6;
  if (X === 'heat') { f.ammo = f.maxAmmo || 3; f.heat = (f.heat || 0) + 0.2; if (f.heat >= 0.999) { f.heat = 1; f.m2ovh = 2.2; if (f.isPlayer) { setBanner('ПЕРЕГРІВ!', 'bad', 1); Sound.play('deny'); } burstFx(f.x, f.y, 12, '#ff5a1a', { smax: 3, life: 0.5 }); } }
  if (X === 'blood' && f.hp > f.maxHp * 0.1) f.hp -= f.maxHp * 0.04;
  if (fin) { f.m2c = 0; f.m2finT = 0.9; if (f.isPlayer) setBanner('ФІНІШЕР!', 'go', 0.8); burstFx(f.x, f.y, 14, '#ffd23f', { smax: 3, life: 0.5 }); }
  if (X === 'rhythm') { if (gap >= 0.55 && gap <= 0.95) { f.m2rhyT = 0.7; burstFx(f.x, f.y, 8, '#b45cff', { smax: 2, life: 0.4 }); if (f.isPlayer) Sound.play('click'); } }
  return ok;
};
const _mfM2 = makeFighter;
makeFighter = function (def, o) { const f = _mfM2(def, o); if (def && def.exp === 'glass' && f) { f.maxHp = Math.round(f.maxHp * 0.6); f.hp = Math.min(f.hp, f.maxHp); } return f; };
const _stepM2 = stepPlay;
stepPlay = function (dt) {
  _stepM2(dt);
  if (!G || G.state !== 'play' || (G.net && !G.net.host)) return;
  if (G.m2q && G.m2q.length) { const now = G.time, due = G.m2q.filter((q) => q.at <= now); G.m2q = G.m2q.filter((q) => q.at > now); for (const q of due) q.f(); }
  if (G.m2late && G.m2late.length) { const now = G.time, due = G.m2late.filter((q) => q.at <= now); G.m2late = G.m2late.filter((q) => q.at > now); for (const q of due) if (!q.t.dead) { burstFx(q.t.x, q.t.y, 12, '#b45cff', { smax: 3, life: 0.5 }); _ddM2(q.t, q.amt, q.src, q.o); } }
  for (const f of G.fighters) {
    if (f.m2finT > 0) f.m2finT -= dt; if (f.m2rhyT > 0) f.m2rhyT -= dt; if (f.m2markT > 0) f.m2markT -= dt; if (f.m2weakT > 0) f.m2weakT -= dt; if (f.m2lateT > 0) f.m2lateT -= dt; if (f.m2ovhMsg > 0) f.m2ovhMsg -= dt;
    if (f.m2ovh > 0) { f.m2ovh -= dt; if (f.m2ovh <= 0) f.heat = 0; } else if (f.heat > 0) f.heat = Math.max(0, f.heat - dt * 0.3);
    const D = f.m2dot; if (D && !f.dead) { D.t -= dt; if (D.t <= 0) { D.t = 0.5; D.n--; _ddM2(f, D.d, D.src, {}); hitSpark(f.x, f.y, D.col); if (D.n <= 0) f.m2dot = null; } }
  }
};
/* індикатори над своїм бійцем: перегрів, комбо, мітка */
const _rbM2 = renderBattle;
renderBattle = function (dt) {
  _rbM2(dt);
  if (!G || !G.player || G.storyF) return; const p = G.player, X = p.def && p.def.exp; if (!X || p.dead) return;
  const c = R.ctx, ts = R.ts, x = R.W / 2 + (p.x - G.cam.x) * ts, y = R.H / 2 + (p.y - G.cam.y) * ts + ts * 0.75;
  c.save(); c.setTransform(R.k, 0, 0, R.k, 0, 0);
  const bar = (v, col) => { c.fillStyle = 'rgba(10,6,24,0.75)'; c.fillRect(x - 26, y, 52, 7); c.fillStyle = col; c.fillRect(x - 25, y + 1, 50 * clamp(v, 0, 1), 5); };
  if (X === 'heat') bar(p.heat || 0, p.m2ovh > 0 ? '#ff2a3c' : '#ff8a1a');
  else if (X === 'combo') bar((p.m2c || 0) / 3, (p.m2c || 0) >= 3 ? '#ffd23f' : '#b45cff');
  else if (X === 'rhythm') { const g = G.time - (p.m2lastShot || -9); bar(clamp(g / 0.95, 0, 1), g >= 0.55 && g <= 0.95 ? '#5dff7a' : '#7a6a9a'); }
  c.restore();
};
/* ---- опис механік у картці бійця ---- */
function m2InfoHTML(d) {
  if (!d || !d.m2) return '';
  const m = d.m2, P = m2Name(M2_P, m.p), T = m2Name(M2_T, m.t), E = m2Name(M2_E, m.e), Bn = m2Name(M2_B, m.b);
  const row = (ic, a) => '<div class="m2r"><b>' + ic + ' ' + esc(a[1]) + '</b><small>' + esc(a[2]) + '</small></div>';
  const x = d.exp ? '<div class="m2r m2x"><b>🧠 ' + 'ЕКСПЕРТ' + ': ' + esc(M2_X[d.exp][0]) + '</b><small>' + esc(M2_X[d.exp][1]) + '</small></div>' : '';
  return '<div class="m2box"><div class="o2 m2h">⚙️ ' + 'Механіки бійця' + '</div>' + (m.gun ? row('🎯', P) + row('〰️', T) : '') + row('💥', E) + row('⭐', Bn) + x + '</div>';
}
const _scrBrM2 = SCREENS.brawler;
SCREENS.brawler = function (id) { const h = _scrBrM2.call(this, id); return h.replace('<div class="bd-scroll scroller y">', '<div class="bd-scroll scroller y">' + m2InfoHTML(BR[id])); };
(function () { const st = document.createElement('style'); st.textContent = '.m2box{background:rgba(18,9,40,.55);border:3px solid #160c2c;border-radius:14px;padding:8px 10px;margin:0 0 10px;display:flex;flex-direction:column;gap:5px}.m2h{font:900 16px var(--font-display);color:#ffe46b}.m2r{display:flex;flex-direction:column;line-height:1.15}.m2r b{font-size:14px;color:#fff}.m2r small{font-size:12px;opacity:.8}.m2x b{color:#ff8ad8}'; document.head.appendChild(st); })();
