/* ===================== ДИКИЙ СВІТ 3: МЕНЮ, КІРКА, РЮКЗАК, ІНВЕНТАР, БУДІВНИЦТВО, ТВАРИНИ, МОРСЬКІ БОСИ ===================== */
const PICKS = [
  { name: 'Дерев’яна кірка', dmg: 520, cost: null, col: '#b07a3a' },
  { name: 'Кам’яна кірка', dmg: 820, cost: { wood: 25, stone: 15 }, col: '#9aa6bb' },
  { name: 'Залізна кірка', dmg: 1250, cost: { stone: 40, iron: 20 }, col: '#d9dee8' },
  { name: 'Золота кірка', dmg: 1800, cost: { iron: 35, gold: 20 }, col: '#ffc531' },
  { name: 'Кришталева кірка', dmg: 2600, cost: { gold: 35, crystal: 15 }, col: '#7ff0ff' },
];
const BAGS = [
  { name: 'Торбинка', cap: 40, cost: null },
  { name: 'Рюкзак', cap: 80, cost: { wood: 30, meat: 10 } },
  { name: 'Мандрівний рюкзак', cap: 160, cost: { wood: 60, meat: 20, iron: 10 } },
  { name: 'Рюкзак дослідника', cap: 320, cost: { iron: 40, gold: 15, meat: 30 } },
  { name: 'Бездонний рюкзак', cap: 999, cost: { gold: 40, crystal: 20 } },
];
const RES_ICON = { wood: '🪵', stone: '🪨', iron: '⛓️', gold: '🪙', crystal: '💎', berry: '🫐', meat: '🥩', fish: '🐟' };
const RES_NAME = { wood: 'Дерево', stone: 'Камінь', iron: 'Залізо', gold: 'Золото', crystal: 'Кристал', berry: 'Ягоди', meat: 'Шкури й м’ясо', fish: 'Риба' };
function wSave() { if (!S.wild) S.wild = { inv: {}, pick: 0, bag: 0, lands: 0, bosses: 0 }; for (const k in RES_ICON) if (S.wild.inv[k] == null) S.wild.inv[k] = 0; return S.wild; }
function wCap() { return BAGS[wSave().bag].cap; }
function wPay(c) { const I = wSave().inv; for (const k in c) if ((I[k] || 0) < c[k]) return false; for (const k in c) I[k] -= c[k]; saveSoon(); return true; }
function costTxt(c) { return Object.keys(c).map((k) => RES_ICON[k] + c[k]).join(' '); }
/* нові ресурси: руди */
RES.iron = { hp: 4200, r: 0.48, give: { stone: 1, iron: 2 } };
RES.gold = { hp: 6500, r: 0.48, give: { gold: 2 } };
RES.crystal = { hp: 9000, r: 0.45, give: { crystal: 1 } };
BIOMES.meadow.res = { tree: 0.07, rock: 0.025, iron: 0.008, berry: 0.02 };
BIOMES.forest.res = { tree: 0.13, rock: 0.02, iron: 0.01, berry: 0.025 };
BIOMES.desert.res = { cactus: 0.05, rock: 0.03, gold: 0.012, iron: 0.012 };
BIOMES.snow.res = { pine: 0.09, rock: 0.03, iron: 0.012, crystal: 0.006 };
BIOMES.swamp.res = { tree: 0.05, berry: 0.05, mush: 0.03, crystal: 0.008 };
const _drawResW3 = drawRes;
drawRes = function (ctx, e, x, y, ts) {
  if (e.res === 'iron' || e.res === 'gold' || e.res === 'crystal') {
    _drawResW3(ctx, Object.assign({}, e, { res: 'rock' }), x, y, ts);
    const c = e.res === 'iron' ? '#e8c8a8' : e.res === 'gold' ? '#ffc531' : '#7ff0ff';
    ctx.fillStyle = c; ctx.strokeStyle = INK; ctx.lineWidth = ts * 0.03;
    for (const [dx, dy] of [[-0.2, -0.15], [0.12, -0.3], [0.2, 0], [-0.05, 0.05]]) { ctx.beginPath(); ctx.moveTo(x + dx * ts, y + (dy - 0.07) * ts); ctx.lineTo(x + (dx + 0.06) * ts, y + dy * ts); ctx.lineTo(x + dx * ts, y + (dy + 0.07) * ts); ctx.lineTo(x + (dx - 0.06) * ts, y + dy * ts); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    if (e.flash > 0) e.flash -= 0.016; return;
  }
  return _drawResW3(ctx, e, x, y, ts);
};
/* ---- тварини й боси ---- */
const ANIMALS = {
  deer: { name: 'Олень', hp: 1800, look: ANIMAL_LOOK, give: { meat: 2 }, speed: 2.2 },
  rabbit: { name: 'Заєць', hp: 700, look: { type: 'deer', body: '#c9b8a0', belly: '#ffffff', horn: '#c9b8a0' }, give: { meat: 1 }, speed: 3.4, small: true },
  boar: { name: 'Кабан', hp: 3200, look: { type: 'deer', body: '#5a3a2a', belly: '#8a6a5a', horn: '#f4efe2' }, give: { meat: 3 }, speed: 2.6, hostile: 260 },
  bear: { name: 'Ведмідь', hp: 6500, look: { type: 'deer', body: '#3a2a1a', belly: '#6a4a3a', horn: '#3a2a1a' }, give: { meat: 5 }, speed: 2.4, hostile: 450, big: true },
  serpent: { name: 'Морський змій', hp: 30000, look: { type: 'serpent', body: '#1a6a7a', belly: '#9ff6ff', eye: '#ff2a3c' }, give: { crystal: 5, gold: 6 }, speed: 2.8, hostile: 600, boss: true },
};
CHAR_DRAW.serpent = function (ctx, P) {
  const { C, L, t } = P; ctx.lineWidth = 0.06; ctx.strokeStyle = INK;
  for (let i = 4; i >= 0; i--) { const x = -0.5 + i * 0.22, y = -0.3 + Math.sin(t * 3 + i) * 0.12; circPath(ctx, x, y, 0.2 - i * 0.02); fs(ctx, C(i % 2 ? L.body : shade(L.body, 0.15))); }
  ctx.beginPath(); ctx.ellipse(0.5, -0.65, 0.3, 0.24, -0.4, 0, TAU); fs(ctx, C(L.body));
  ctx.beginPath(); ctx.moveTo(0.58, -0.88); ctx.lineTo(0.7, -1.15); ctx.lineTo(0.42, -0.9); ctx.closePath(); fs(ctx, C(L.belly));
  ctx.fillStyle = L.eye; circPath(ctx, 0.6, -0.7, 0.06); ctx.fill(); ctx.fillStyle = '#fff'; circPath(ctx, 0.62, -0.72, 0.02); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0.7, -0.55); ctx.lineTo(0.82, -0.5); ctx.lineTo(0.72, -0.48); ctx.fillStyle = '#fff'; ctx.fill();
};
MODEL3.serpent = (L) => [0, 1, 2, 3, 4].map((i) => P3('sph', i % 2 ? L.body : shade(L.body, 0.15), [0, 0.25 + Math.sin(i) * 0.08, -0.5 + i * 0.22], [0.2 - i * 0.02, 0.2 - i * 0.02, 0.2 - i * 0.02])).concat([
  P3('sph', L.body, [0, 0.75, 0.55], [0.28, 0.24, 0.32]), P3('cone', L.belly, [0, 1.05, 0.5], [0.08, 0.16, 0.08]),
  P3('sph', L.eye, [-0.12, 0.82, 0.8], [0.05, 0.05, 0.03], { em: 1, ol: 0 }), P3('sph', L.eye, [0.12, 0.82, 0.8], [0.05, 0.05, 0.03], { em: 1, ol: 0 }),
]);
function spawnAnimal(kind, x, y) {
  const A = ANIMALS[kind];
  const a = makeFighter(DUMMY_DEF, { name: __t(__UK.indexOf(A.name)) || A.name, level: 1, team: 1, x, y, dummy: { kind: A.hostile ? 'hunt' : 'move' } });
  a.look = Object.assign({}, A.look); a.animal = kind; a.maxHp = a.hp = A.hp; a.vis = new Array(G.teams.length).fill(true);
  if (A.big) a.r = 0.55; if (A.small) a.r = 0.3;
  if (A.boss) { a.r = 0.7; a.boss = true; }
  G.fighters.push(a); return a;
}
const _wildPopulateW3 = wildPopulate;
wildPopulate = function () {
  _wildPopulateW3();
  const W = G.wild, bi = W.biome;
  G.fighters = G.fighters.filter((f) => !f.animal);
  const pool = { meadow: ['deer', 'rabbit', 'rabbit', 'boar'], forest: ['deer', 'boar', 'bear', 'rabbit'], desert: ['rabbit', 'boar'], snow: ['deer', 'bear', 'rabbit'], swamp: ['boar', 'rabbit'] }[bi] || ['deer'];
  const cnt = 3 + Math.floor(wHash(W.cx, W.cy, 9) * 4);
  for (let i = 0; i < cnt; i++) {
    const p = freeSpotNear(3 + wHash(W.cx, W.cy, 20 + i) * (G.w - 6), 3 + wHash(W.cx, W.cy, 40 + i) * (G.h - 6));
    if (G.tiles[Math.floor(p.y) * G.w + Math.floor(p.x)] !== T_FLOOR || dist(p.x, p.y, G.player.x, G.player.y) < 5) continue;
    spawnAnimal(pool[Math.floor(wHash(W.cx, W.cy, 60 + i) * pool.length)], p.x, p.y);
  }
  /* морський бос у відкритому морі */
  let water = 0; for (let i = 0; i < G.tiles.length; i++) if (G.tiles[i] === T_WATER) water++;
  const key = W.cx + ',' + W.cy; W.bossDone = W.bossDone || {};
  if (water / G.tiles.length > 0.7 && !W.bossDone[key] && wHash(W.cx, W.cy, 77) < 0.45) {
    for (let k = 0; k < 40; k++) { const x = 4 + Math.random() * (G.w - 8), y = 4 + Math.random() * (G.h - 8); if (G.tiles[Math.floor(y) * G.w + Math.floor(x)] === T_WATER && dist(x, y, G.player.x, G.player.y) > 7) { const b = spawnAnimal('serpent', x, y); b.bossKey = key; setBanner(__t(__UK.indexOf('МОРСЬКИЙ ЗМІЙ!')) || 'МОРСЬКИЙ ЗМІЙ!', 'bad', 2); break; } }
  }
};
/* поведінка хижаків і боса */
const _updateDummyW3 = updateDummy;
updateDummy = function (f, dt) {
  if (!f.animal || !G.wild) return _updateDummyW3(f, dt);
  const A = ANIMALS[f.animal], p = G.player;
  if (G.time - f.lastHurt > 4 && f.hp < f.maxHp) f.hp = Math.min(f.maxHp, f.hp + dt * f.maxHp * 0.05);
  if (A.hostile && p && !p.dead) {
    const d = dist(f.x, f.y, p.x, p.y);
    if (d < (A.boss ? 11 : 6.5)) {
      f.facing = Math.atan2(p.y - f.y, p.x - f.x);
      if (A.boss) {
        f.bossCd = (f.bossCd || 1.5) - dt;
        if (f.bossCd <= 0) { f.bossCd = 1.2; for (let i = -1; i <= 1; i++) makeBullet(f, f.team, f.x, f.y, f.facing + i * 0.25, { range: 10, speed: 13, dmg: 700, r: 0.25, sph: 0, shape: 'glow' }, 700, false, false); Sound.play('pew', 0.7); }
        const want = d > 5 ? 1 : -0.4; const s = A.speed * dt * want; const nx = f.x + Math.cos(f.facing) * s, ny = f.y + Math.sin(f.facing) * s;
        if (tAt(Math.floor(nx), Math.floor(ny)) === T_WATER) { f.x = nx; f.y = ny; }
      } else {
        if (d > 0.9) { const s = A.speed * dt; moveCollide(f, Math.cos(f.facing) * s, Math.sin(f.facing) * s); f.moving = true; f.walk = (f.walk || 0) + dt * 10; }
        else { f.biteCd = (f.biteCd || 0) - dt; if (f.biteCd <= 0) { f.biteCd = 0.8; dealDamage(p, A.hostile, f, {}); } }
      }
      return;
    }
  }
  f.wT = (f.wT || 0) - dt;
  if (f.wT <= 0) { f.wT = 1.5 + Math.random() * 2.5; f.wA = Math.random() * TAU; f.wGo = Math.random() < 0.6; }
  if (f.wGo && !A.boss) { const s = A.speed * 0.45 * dt; moveCollide(f, Math.cos(f.wA) * s, Math.sin(f.wA) * s); f.facing = f.wA; f.moving = true; f.walk = (f.walk || 0) + dt * 8; } else f.moving = false;
};
/* ---- нагороди за видобуток і полювання з урахуванням рюкзака ---- */
const _killW3 = kill;
kill = function (t, src) {
  if (G && G.wild && t.animal) {
    const A = ANIMALS[t.animal]; const r = _killW3(t, src);
    t.respawnT = 1e9; G.wild.inv.meat = Math.max(0, (G.wild.inv.meat || 0) - 2);
    const I = wSave().inv, cap = wCap(); let got = [];
    for (const k in A.give) { const n = Math.min(A.give[k], Math.max(0, cap - I[k])); I[k] += n; if (n) got.push(RES_ICON[k] + '+' + n); }
    if (A.boss) { wSave().bosses++; G.wild.bossDone[t.bossKey] = true; setBanner(__t(__UK.indexOf('БОСА ПЕРЕМОЖЕНО!')) || 'БОСА ПЕРЕМОЖЕНО!', 'good', 2.5); Sound.play('win'); }
    if (got.length) toast(got.join(' ')); saveSoon(); wildUI(); return r;
  }
  if (G && G.wild && t.res) {
    const g = RES[t.res].give, I = wSave().inv, cap = wCap(); const before = {}; for (const k in g) before[k] = I[k];
    const r = _killW3(t, src);
    let full = false; for (const k in g) { const add = (G.wild.inv[k] || 0) - (before[k] || 0); void add; }
    for (const k in g) { if (k === 'water') continue; if (I[k] > cap) { I[k] = cap; full = true; } }
    if (full) toast(__t(__UK.indexOf('Рюкзак повний! Покращ його в меню світу')) || 'Рюкзак повний! Покращ його в меню світу', 'bad');
    saveSoon(); return r;
  }
  return _killW3(t, src);
};
/* ---- кірка замість зброї ---- */
const _startMatchW3 = startMatch;
startMatch = function (cfg) {
  const r = _startMatchW3(cfg);
  if (G && G.wild) {
    const Wd = wSave(); G.wild.inv = Wd.inv; G.wild.boat = !!S.sailor; G.wild.hun = G.wild.thi = 100;
    const pk = PICKS[Wd.pick], p = G.player;
    p.def = Object.assign({}, p.def, {
      attack: { name: pk.name, desc: '', kind: 'melee', range: 1.5, arc: 1.7, dmg: pk.dmg, sph: 0.2, sfx: 'punch' },
      super: { name: 'Могутній удар', desc: '', kind: 'melee', range: 2.4, arc: 3.4, dmg: pk.dmg * 3, sph: 0, sfx: 'slam' },
    });
    p.reload = 0.45; p.pick = Wd.pick;
    G.zones.push({ kind: 'pick', team: 0, owner: p, x: p.x, y: p.y, r: 0, t: 1e9, max: 1e9, heal: 0, dps: 0, tick: 99 });
  }
  return r;
};
const _drawWildZoneW3 = window.drawWildZone;
window.drawWildZone = function (ctx, z, X, Y, ts) {
  if (z.kind === 'pick') {
    const p = G.player; if (!p || p.dead) return true;
    const pk = PICKS[p.pick || 0], sw = (p.recoil || 0), a = p.facing + (Math.cos(p.facing) < 0 ? 1 : -1) * (0.9 - sw * 1.8);
    const cx = X(p.x) + Math.cos(p.facing) * ts * 0.35, cy = Y(p.y) - ts * 0.55 + Math.sin(p.facing) * ts * 0.15;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
    ctx.strokeStyle = INK; ctx.lineWidth = ts * 0.05; rrPath(ctx, 0, -ts * 0.04, ts * 0.6, ts * 0.08, ts * 0.03); ctx.fillStyle = '#8a5a34'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ts * 0.5, -ts * 0.3); ctx.quadraticCurveTo(ts * 0.72, 0, ts * 0.5, ts * 0.3); ctx.lineTo(ts * 0.6, 0); ctx.closePath(); ctx.fillStyle = pk.col; ctx.fill(); ctx.stroke();
    ctx.restore(); return true;
  }
  return _drawWildZoneW3 ? _drawWildZoneW3(ctx, z, X, Y, ts) : false;
};
/* кірка малюється поверх, тож переносимо зону в кінець списку */
const _renderBattleW3 = renderBattle;
renderBattle = function (dt) { if (G && G.wild) { const i = G.zones.findIndex((z) => z.kind === 'pick'); if (i >= 0 && i !== G.zones.length - 1) G.zones.push(G.zones.splice(i, 1)[0]); } return _renderBattleW3(dt); };

/* ---- без системи їжі: голод і спрага вимкнено ---- */
const _updateMatchW3 = updateMatch;
updateMatch = function (dt) { if (G && G.wild) { G.wild.hun = 100; G.wild.thi = 100; } _updateMatchW3(dt); if (G && G.wild) { G.wild.hun = 100; G.wild.thi = 100; } };

/* ---- корабель: просте керування — куди тягнеш джойстик, туди й пливеш ---- */
const _applyPlayerInputW3 = applyPlayerInput;
applyPlayerInput = function () {
  _applyPlayerInputW3();
  if (!G || !G.wild || !G.wild.sailing) return;
  const p = G.player, W = G.wild, dt = Math.min(0.05, R.dt || 0.016);
  const mx = Input.move.x, my = Input.move.y, mag = Math.min(1, Math.hypot(mx, my));
  if (mag > 0.15) { const tgt = Math.atan2(my, mx); const df = Math.atan2(Math.sin(tgt - W.head), Math.cos(tgt - W.head)); const turn = clamp(df, -2.6 * dt, 2.6 * dt); W.head += turn; W.wheel = clamp(df * 1.5, -3, 3); }
  else W.wheel *= Math.exp(-4 * dt);
  const target = mag > 0.15 ? mag * 5 : 0; W.spd += (target - W.spd) * Math.min(1, dt * 2);
  const sp = speedOf(p) || 2.7; p.moveX = Math.cos(W.head) * W.spd / sp; p.moveY = Math.sin(W.head) * W.spd / sp; p.facing = W.head;
};

/* ---- панель у грі: інвентар і будівництво ---- */
const BUILDS = [
  { id: 'fire', ico: '🔥', name: 'Багаття', cost: { wood: 5 } },
  { id: 'torch', ico: '🕯️', name: 'Смолоскип', cost: { wood: 2 } },
  { id: 'fence', ico: '🪵', name: 'Паркан', cost: { wood: 4 } },
  { id: 'wall', ico: '🧱', name: 'Кам’яна стіна', cost: { stone: 4 } },
  { id: 'fort', ico: '🏰', name: 'Форт', cost: { stone: 20, wood: 10 } },
  { id: 'boat', ico: '⛵', name: 'Корабель', cost: { wood: 25, stone: 10, iron: 3 } },
];
wildUI = function () {
  if (!G || !G.wild || !HUD.el) return;
  let el = document.getElementById('wildUI');
  if (!el) { el = document.createElement('div'); el.id = 'wildUI'; HUD.el.appendChild(el); const lb = HUD.el.querySelector('.sc-lbl'); if (lb) lb.textContent = __t(__UK.indexOf('ДИКИЙ СВІТ')) || 'ДИКИЙ СВІТ'; }
  const I = wSave().inv, cap = wCap();
  const inv = Object.keys(RES_ICON).filter((k) => I[k] > 0).map((k) => '<span>' + RES_ICON[k] + I[k] + '</span>').join('') || '<span class="muted">🎒 0/' + cap + '</span>';
  const can = (c) => Object.keys(c).every((k) => (I[k] || 0) >= c[k]);
  const btns = BUILDS.filter((b) => !(b.id === 'boat' && G.wild.boat)).map((b) => '<button class="wbtn' + (can(b.cost) ? '' : ' off') + '" data-act="wildBuild" data-arg="' + b.id + '">' + b.ico + '<small>' + costTxt(b.cost) + '</small></button>').join('');
  el.innerHTML = '<div class="winv">🎒 ' + inv + '</div><div class="wbtns">' + btns + '</div>';
};
ACT.wildBuild = function (id) {
  const W = G && G.wild; if (!W) return;
  const b = BUILDS.find((x) => x.id === id); if (!b) return;
  if (!wPay(b.cost)) { toast(__t(__UK.indexOf('Не вистачає ресурсів')) || 'Не вистачає ресурсів', 'bad'); return; }
  const p = G.player, x = p.x + Math.cos(p.facing) * 1.3, y = p.y + Math.sin(p.facing) * 1.3, key = W.cx + ',' + W.cy;
  if (id === 'fire' || id === 'torch') { (W.fires[key] = W.fires[key] || []).push({ x, y }); G.zones.push({ kind: 'fire', team: 0, owner: null, x, y, r: id === 'torch' ? 0.9 : 1.6, t: 1e9, max: 1e9, heal: 0, dps: 0, tick: 99 }); Sound.play('bloom'); }
  else if (id === 'fence' || id === 'wall') buildWall(p, x, y, p.facing, 1);
  else if (id === 'fort') { for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) buildWall(p, p.x + Math.cos(a) * 2.5, p.y + Math.sin(a) * 2.5, a, 5); }
  else if (id === 'boat') { W.boat = true; S.sailor = true; if (typeof colSync === 'function') { colSync(); if (!S.col.titles.includes('Моряк')) S.col.titles.push('Моряк'); } setBanner(__t(__UK.indexOf('ТИ МОРЯК!')) || 'ТИ МОРЯК!', 'good', 2); Sound.play('win'); }
  saveSoon(); wildUI();
};
document.addEventListener('pointerdown', (e) => { const b = e.target.closest && e.target.closest('#wildUI .wbtn'); if (!b) return; e.preventDefault(); e.stopPropagation(); Sound.play('click'); const f = ACT[b.dataset.act]; if (f) f(b.dataset.arg); }, true);
/* відкриті землі */
const _wildChunkW3 = wildChunk;
wildChunk = function (dx, dy) { _wildChunkW3(dx, dy); const Wd = wSave(), k = G.wild.cx + ',' + G.wild.cy; Wd.seen = Wd.seen || {}; if (!Wd.seen[k]) { Wd.seen[k] = 1; Wd.lands = (Wd.lands || 0) + 1; saveSoon(); } };

/* ---- меню світу перед грою ---- */
ACT.wildPlay = (function (start) { return function () { closeModal(); UI.show('wildmenu'); ACT._wildStart = start; }; })(ACT.wildPlay);
ACT.wildGo = function () { ACT._wildStart(); };
SCREENS.wildmenu = function () {
  const Wd = wSave(), I = Wd.inv, pk = PICKS[Wd.pick], nx = PICKS[Wd.pick + 1], bg = BAGS[Wd.bag], nb = BAGS[Wd.bag + 1];
  const can = (c) => c && Object.keys(c).every((k) => (I[k] || 0) >= c[k]);
  const card = (ic, title, sub, next, act) => '<div class="wm-card panel"><div class="wm-ic">' + ic + '</div><b class="o2 fit">' + title + '</b><small>' + sub + '</small>' + (next ? B((__t(__UK.indexOf('Покращити')) || 'Покращити') + ': ' + costTxt(next.cost), act, { c: can(next.cost) ? 'green' : 'dark', cls: 'sm' }) : '<span class="muted">MAX</span>') + '</div>';
  const inv = Object.keys(RES_ICON).map((k) => '<div class="wm-it"><span>' + RES_ICON[k] + '</span><b>' + (I[k] || 0) + '</b><small class="fit">' + esc(__t(__UK.indexOf(RES_NAME[k])) || RES_NAME[k]) + '</small></div>').join('');
  return header('Дикий світ') + '<div class="body"><div class="wm">' +
    '<div class="wm-left">' + card('⛏️', esc(pk.name), (__t(__UK.indexOf('Сила удару')) || 'Сила удару') + ': ' + pk.dmg, nx, 'wildPick') + card('🎒', esc(bg.name), (__t(__UK.indexOf('Місткість')) || 'Місткість') + ': ' + bg.cap, nb, 'wildBag') + '</div>' +
    '<div class="wm-mid panel"><div class="h3 o2">Інвентар</div><div class="wm-inv">' + inv + '</div><div class="wm-stats">🗺️ ' + (Wd.lands || 0) + ' · 🐉 ' + (Wd.bosses || 0) + (S.sailor ? ' · ⛵' : '') + '</div></div>' +
    '<div class="wm-right">' + B('Досліджувати', 'wildGo', { c: 'yellow', cls: 'wm-go', ico: 'swords' }) + '<p class="muted">' + 'Добувай кіркою дерево, камінь і руду. Натисни 🔨, щоб будувати багаття, намети, капкани й стіни. Полюй на звірів, а на кораблі вирушай до морських босів.' + '</p></div>' +
    '</div></div>';
};
ACT.wildPick = function () { const Wd = wSave(), nx = PICKS[Wd.pick + 1]; if (!nx) return; if (!wPay(nx.cost)) { toast(__t(__UK.indexOf('Не вистачає ресурсів')) || 'Не вистачає ресурсів', 'bad'); return; } Wd.pick++; saveSoon(); Sound.play('win'); toast('⛏️ ' + (__t(__UK.indexOf(nx.name)) || nx.name), 'good'); UI.render('wildmenu'); };
ACT.wildBag = function () { const Wd = wSave(), nb = BAGS[Wd.bag + 1]; if (!nb) return; if (!wPay(nb.cost)) { toast(__t(__UK.indexOf('Не вистачає ресурсів')) || 'Не вистачає ресурсів', 'bad'); return; } Wd.bag++; saveSoon(); Sound.play('win'); toast('🎒 ' + (__t(__UK.indexOf(nb.name)) || nb.name), 'good'); UI.render('wildmenu'); };
/* вихід зі світу — назад у меню світу, без перетворення на монети */
const _exitBattleW3 = UI.exitBattle;
UI.exitBattle = function (again) {
  const W = G && G.wild;
  if (W) { const keep = W.inv; W.inv = {}; W.best = 0; const r = _exitBattleW3.call(this, again); W.inv = keep; setTimeout(() => { closeModal(); this.show('wildmenu'); }, 250); return r; }
  return _exitBattleW3.call(this, again);
};
(function () { const st = document.createElement('style'); st.textContent = '#wildUI .wbars{display:none}.winv{display:flex;flex-wrap:wrap;gap:8px;max-width:420px}.wbtn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-width:56px;height:54px;font-size:20px}.wbtn small{font:800 10px/1 var(--font-body)}.wbtns{flex-wrap:wrap;max-width:420px}' +
  '.wm{display:flex;gap:14px;height:100%;min-height:0}.wm-left{display:flex;flex-direction:column;gap:12px;flex:0 0 300px}.wm-card{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px;text-align:center;flex:1 1 0}.wm-ic{font-size:44px;line-height:1}.wm-card b{font:900 20px/1.1 var(--font-display);max-width:100%}.wm-card small{font:700 14px/1.2 var(--font-body);color:#cfc3f5}.wm-card .btn{max-width:100%}.wm-mid{flex:1 1 auto;min-width:0;padding:12px;display:flex;flex-direction:column;gap:10px}.wm-inv{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.wm-it{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px;border-radius:12px;background:rgba(18,9,40,.55);border:3px solid #160c2c;min-width:0}.wm-it span{font-size:28px;line-height:1}.wm-it b{font:900 20px/1 var(--font-body)}.wm-it small{font:700 11px/1 var(--font-body);color:#cfc3f5;max-width:100%}.wm-stats{font:800 18px/1 var(--font-body)}.wm-right{flex:0 0 260px;display:flex;flex-direction:column;gap:12px;justify-content:center}.wm-go{height:110px}.wm-right p{font:600 15px/1.35 var(--font-body);margin:0}'; document.head.appendChild(st); })();
