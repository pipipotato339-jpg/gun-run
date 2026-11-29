/* ===================== РЕЖИМ «ДИКИЙ СВІТ»: нескінченна мапа, ресурси, їжа, вода, багаття, тварини, човен ===================== */
const WILD = { W: 34, H: 24 };
function wHash(x, y, s) { let h = (x * 374761393 + y * 668265263 + (s || 0) * 982451653) | 0; h = (h ^ (h >>> 13)) * 1274126177; h = h ^ (h >>> 16); return ((h >>> 0) % 100000) / 100000; }
function wNoise(x, y) {
  const c = 7, gx = Math.floor(x / c), gy = Math.floor(y / c), fx = x / c - gx, fy = y / c - gy;
  const s = (t) => t * t * (3 - 2 * t), a = wHash(gx, gy, 1), b = wHash(gx + 1, gy, 1), d = wHash(gx, gy + 1, 1), e = wHash(gx + 1, gy + 1, 1);
  const top = a + (b - a) * s(fx), bot = d + (e - d) * s(fx);
  return top + (bot - top) * s(fy);
}
/* суша чи море: острови з морем між ними */
function wLand(wx, wy) {
  const dc = Math.hypot(wx - WILD.W / 2, wy - WILD.H / 2);
  const n = wNoise(wx, wy) * 0.75 + wNoise(wx * 2.3 + 50, wy * 2.3 + 50) * 0.25;
  return n > 0.5 - Math.max(0, 0.32 - dc / 80);
}
function wildRows(cx, cy) {
  const rows = [];
  for (let y = 0; y < WILD.H; y++) {
    let r = '';
    for (let x = 0; x < WILD.W; x++) {
      const wx = cx * WILD.W + x, wy = cy * WILD.H + y;
      if (!wLand(wx, wy)) { r += '~'; continue; }
      const h = wHash(wx, wy, 7);
      r += h < 0.05 ? 'b' : '.';
    }
    rows.push(r);
  }
  if (cx === 0 && cy === 0) { const mid = Math.floor(WILD.H / 2); for (let y = mid - 3; y <= mid + 3; y++) rows[y] = rows[y].slice(0, 13) + '........' + rows[y].slice(21); rows[mid] = rows[mid].slice(0, 17) + '1' + rows[mid].slice(18); }
  return rows;
}
MAPS.wild = { mode: 'training', name: 'Дикий світ', theme: 'meadow', full: wildRows(0, 0) };

/* ---- вигляд ресурсів і тварин ---- */
const RES = { tree: { hp: 1500, r: 0.5, give: { wood: 3 } }, rock: { hp: 2600, r: 0.48, give: { stone: 2 } }, berry: { hp: 700, r: 0.42, give: { berry: 3 } } };
function drawRes(ctx, e, x, y, ts) {
  const fl = e.flash > 0 ? 1.06 : 1, s = ts * fl;
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ellPath(ctx, x, y + ts * 0.3, ts * 0.45, ts * 0.14); ctx.fill();
  ctx.lineWidth = ts * 0.05; ctx.strokeStyle = INK;
  if (e.res === 'tree') {
    rrPath(ctx, x - s * 0.1, y - s * 0.35, s * 0.2, s * 0.65, s * 0.05); ctx.fillStyle = '#8a5a34'; ctx.fill(); ctx.stroke();
    for (const [dx, dy, r] of [[0, -1.05, 0.42], [-0.3, -0.75, 0.32], [0.3, -0.75, 0.32]]) { circPath(ctx, x + dx * s, y + dy * s, r * s); ctx.fillStyle = '#2f9a3a'; ctx.fill(); ctx.stroke(); }
    circPath(ctx, x - s * 0.12, y - s * 1.15, s * 0.12); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fill();
  } else if (e.res === 'rock') {
    ctx.beginPath(); ctx.moveTo(x - s * 0.45, y + s * 0.25); ctx.lineTo(x - s * 0.38, y - s * 0.3); ctx.lineTo(x - s * 0.05, y - s * 0.5); ctx.lineTo(x + s * 0.35, y - s * 0.35); ctx.lineTo(x + s * 0.47, y + s * 0.25); ctx.closePath(); ctx.fillStyle = '#9aa6bb'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - s * 0.15, y - s * 0.4); ctx.lineTo(x + s * 0.05, y - s * 0.1); ctx.lineTo(x + s * 0.3, y - s * 0.3); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.stroke();
  } else {
    circPath(ctx, x, y - s * 0.25, s * 0.42); ctx.fillStyle = '#1f7a2e'; ctx.fill(); ctx.stroke();
    for (const [dx, dy] of [[-0.18, -0.35], [0.15, -0.42], [0.05, -0.1], [-0.22, -0.05], [0.25, -0.15]]) { circPath(ctx, x + dx * s, y + dy * s, s * 0.08); ctx.fillStyle = '#e0245e'; ctx.fill(); }
  }
  if (e.flash > 0) e.flash -= 0.016;
}
const ANIMAL_LOOK = { type: 'deer', body: '#b0703a', belly: '#f2d2a8', horn: '#e8d8b8' };
CHAR_DRAW.deer = function (ctx, P) {
  const { C, L, t } = P; const wk = P.moving ? Math.sin(P.walk || t * 8) * 0.06 : 0;
  ctx.lineWidth = 0.05; ctx.strokeStyle = INK;
  for (const [lx, ph] of [[-0.25, 1], [-0.12, -1], [0.14, 1], [0.27, -1]]) { rrPath(ctx, lx - 0.04 + wk * ph, -0.32, 0.08, 0.32, 0.03); ctx.fillStyle = C(shade(L.body, -0.25)); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(0, -0.45, 0.38, 0.2, 0, 0, TAU); fs(ctx, C(L.body));
  ctx.beginPath(); ctx.ellipse(0, -0.38, 0.22, 0.08, 0, 0, TAU); ctx.fillStyle = C(L.belly); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0.38, -0.72, 0.13, 0.15, 0.3, 0, TAU); fs(ctx, C(L.body));
  ctx.beginPath(); ctx.moveTo(0.36, -0.85); ctx.lineTo(0.3, -1.05); ctx.moveTo(0.33, -0.97); ctx.lineTo(0.22, -1.02); ctx.moveTo(0.44, -0.85); ctx.lineTo(0.5, -1.05); ctx.moveTo(0.48, -0.97); ctx.lineTo(0.58, -1.0); ctx.lineWidth = 0.04; ctx.strokeStyle = C(L.horn); ctx.stroke();
  ctx.fillStyle = INK; circPath(ctx, 0.43, -0.74, 0.025); ctx.fill();
};
MODEL3.deer = (L) => [
  P3('sph', L.body, [0, 0.45, 0], [0.2, 0.18, 0.36]), P3('sph', L.belly, [0, 0.38, 0.05], [0.13, 0.08, 0.24]),
  P3('cyl', shade(L.body, -0.25), [-0.1, 0.18, 0.2], [0.035, 0.18, 0.035], { g: 'legL' }), P3('cyl', shade(L.body, -0.25), [0.1, 0.18, 0.2], [0.035, 0.18, 0.035], { g: 'legR' }),
  P3('cyl', shade(L.body, -0.25), [-0.1, 0.18, -0.2], [0.035, 0.18, 0.035], { g: 'legR' }), P3('cyl', shade(L.body, -0.25), [0.1, 0.18, -0.2], [0.035, 0.18, 0.035], { g: 'legL' }),
  P3('sph', L.body, [0, 0.72, 0.36], [0.12, 0.14, 0.14]), P3('sph', '#160c2c', [-0.06, 0.76, 0.47], [0.02, 0.02, 0.02], { ol: 0 }), P3('sph', '#160c2c', [0.06, 0.76, 0.47], [0.02, 0.02, 0.02], { ol: 0 }),
  P3('cyl', L.horn, [-0.07, 0.92, 0.33], [0.015, 0.1, 0.015], { r: [0, 0, 0.3] }), P3('cyl', L.horn, [0.07, 0.92, 0.33], [0.015, 0.1, 0.015], { r: [0, 0, -0.3] }),
];
/* ---- малювання: ресурси замість ящиків, багаття й човен у зонах ---- */
(function () {
  const p = '_drawEntityW';
  window[p] = drawEntity;
})();
drawEntity = function (ctx, e, X, Y, ts) { if (e.res) { drawRes(ctx, e, X(e.x), Y(e.y), ts); return; } return window._drawEntityW(ctx, e, X, Y, ts); };

/* ---- запуск ---- */
ACT.wildPlay = function () {
  closeModal();
  MAPS.wild.full = wildRows(0, 0);
  UI.wildNext = true; S.trainSide = 'bottom'; UI.launch('training', false);
};
const _startMatchW = startMatch;
startMatch = function (cfg) {
  const wild = cfg && cfg.modeId === 'training' && UI.wildNext;
  if (wild) { UI.wildNext = false; cfg.mapId = 'wild'; cfg.customMap = true; }
  const r = _startMatchW(cfg);
  if (wild && G) {
    G.custom = false;
    G.wild = { cx: 0, cy: 0, hun: 100, thi: 100, inv: { wood: 0, stone: 0, berry: 0, meat: 0, cooked: 0 }, boat: !!S.sailor, fires: {}, t: 0, best: 0, regen: 0 };
    G.fighters = G.fighters.filter((f) => !f.dummy);
    wildPopulate();
    setBanner(__t(__UK.indexOf('ДИКИЙ СВІТ')) || 'ДИКИЙ СВІТ', 'info', 1.6);
    setTimeout(wildUI, 50);
  }
  return r;
};
function wildPopulate() {
  const W = G.wild, sx = W.cx * WILD.W, sy = W.cy * WILD.H;
  G.objs = G.objs.filter((o) => !o.res);
  G.occ.fill(0);
  let n = 0;
  for (let y = 1; y < G.h - 1; y++) for (let x = 1; x < G.w - 1; x++) {
    if (G.tiles[y * G.w + x] !== T_FLOOR) continue;
    if (Math.abs(x + 0.5 - G.player.x) < 2.5 && Math.abs(y + 0.5 - G.player.y) < 2.5) continue;
    const h = wHash(sx + x, sy + y, 3);
    const kind = h < 0.075 ? 'tree' : h < 0.1 ? 'rock' : h < 0.115 ? 'berry' : null; if (!kind) continue;
    const R = RES[kind];
    G.objs.push({ kind: 'box', res: kind, id: UID++, team: -1, x: x + 0.5, y: y + 0.5, r: R.r, hp: R.hp, maxHp: R.hp, solid: true, dead: false, flash: 0 });
    G.occ[y * G.w + x]++; n++;
  }
  G.fighters = G.fighters.filter((f) => !f.animal);
  const cnt = 2 + Math.floor(wHash(W.cx, W.cy, 9) * 3);
  for (let i = 0; i < cnt; i++) {
    const p = freeSpotNear(3 + wHash(W.cx, W.cy, 20 + i) * (G.w - 6), 3 + wHash(W.cx, W.cy, 40 + i) * (G.h - 6));
    if (G.tiles[Math.floor(p.y) * G.w + Math.floor(p.x)] !== T_FLOOR) continue;
    const a = makeFighter(DUMMY_DEF, { name: __t(__UK.indexOf('Олень')) || 'Олень', level: 1, team: 1, x: p.x, y: p.y, dummy: { kind: 'move' } });
    a.look = Object.assign({}, ANIMAL_LOOK); a.animal = true; a.maxHp = a.hp = 1800; a.vis = new Array(G.teams.length).fill(true);
    G.fighters.push(a);
  }
  const key = W.cx + ',' + W.cy;
  G.zones = G.zones.filter((z) => z.kind !== 'fire');
  for (const f of W.fires[key] || []) G.zones.push({ kind: 'fire', team: 0, owner: null, x: f.x, y: f.y, r: 1.6, t: 1e9, max: 1e9, heal: 0, dps: 0, tick: 99 });
  G.mapVer++;
}
function wildChunk(dx, dy) {
  const W = G.wild, p = G.player;
  W.cx += dx; W.cy += dy;
  const rows = wildRows(W.cx, W.cy);
  const pm = parseMap({ full: rows }); G.pm = pm; G.tiles = pm.tiles; G.occ = new Uint8Array(pm.w * pm.h);
  G.rubble = []; G.projs = []; G.pickups = [];
  if (dx) p.x = dx > 0 ? 1.2 : G.w - 1.2; if (dy) p.y = dy > 0 ? 1.2 : G.h - 1.2;
  const t = G.tiles[Math.floor(p.y) * G.w + Math.floor(p.x)];
  if (t === T_WATER && !W.boat) { const s = freeSpotNear(p.x, p.y); p.x = s.x; p.y = s.y; }
  G.cam.x = p.x; G.cam.y = p.y;
  wildPopulate();
  const far = Math.abs(W.cx) + Math.abs(W.cy); if (far > W.best) W.best = far;
  toast((__t(__UK.indexOf('Нова земля')) || 'Нова земля') + ' ' + W.cx + ' : ' + W.cy, '');
}
/* вода не заважає моряку */
const _blocksMoveW = blocksMove;
let WILD_SAIL = false;
blocksMove = function (tx, ty) { if (WILD_SAIL) { const t = tAt(tx, ty); if (t === T_WATER) return false; } return _blocksMoveW(tx, ty); };
const _moveCollideW = moveCollide;
moveCollide = function (e, dx, dy) { WILD_SAIL = !!(G && G.wild && G.wild.boat && e === G.player); try { return _moveCollideW(e, dx, dy); } finally { WILD_SAIL = false; } };
const _unstickW = unstick;
unstick = function (f) { if (G && G.wild && G.wild.boat && f === G.player) return; return _unstickW(f); };
/* ---- руйнування ресурсів і полювання ---- */
const _killW = kill;
kill = function (t, src) {
  if (G && G.wild && t.res) {
    t.dead = true; t.hp = 0; const i = Math.floor(t.y) * G.w + Math.floor(t.x); if (G.occ[i] > 0) G.occ[i]--;
    const g = RES[t.res].give; for (const k in g) G.wild.inv[k] += g[k];
    burstFx(t.x, t.y, 12, t.res === 'tree' ? '#2f9a3a' : t.res === 'rock' ? '#9aa6bb' : '#e0245e', { smax: 4, life: 0.6, sizeMax: 0.14, g: 12 });
    Sound.play('break', 0.7); wildUI(); return;
  }
  const r = _killW(t, src);
  if (G && G.wild && t.animal) { G.wild.inv.meat += 2; t.respawnT = 1e9; wildUI(); toast('+2 🍖'); }
  return r;
};
/* ---- голод, спрага, багаття ---- */
const _updateMatchW = updateMatch;
updateMatch = function (dt) {
  _updateMatchW(dt);
  if (!G || !G.wild || G.paused) return;
  const W = G.wild, p = G.player; if (!p) return;
  W.t += dt;
  if (!p.dead) {
    W.hun = Math.max(0, W.hun - dt * 0.55); W.thi = Math.max(0, W.thi - dt * 0.75);
    if (W.hun <= 0 || W.thi <= 0) { W.starve = (W.starve || 0) + dt; if (W.starve > 1) { W.starve = 0; dealDamage(p, 300, null, { gas: true }); } }
    const m = 0.7;
    if (p.x < m) wildChunk(-1, 0); else if (p.x > G.w - m) wildChunk(1, 0); else if (p.y < m) wildChunk(0, -1); else if (p.y > G.h - m) wildChunk(0, 1);
    const fire = G.zones.find((z) => z.kind === 'fire' && dist(z.x, z.y, p.x, p.y) < 1.8);
    W.nearFire = !!fire;
    if (fire && W.inv.meat > 0) { W.cook = (W.cook || 0) + dt; if (W.cook > 2) { W.cook = 0; W.inv.meat--; W.inv.cooked++; toast('🍗 +1'); } }
    if (fire && p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + dt * 150);
  } else { W.hun = Math.max(W.hun, 60); W.thi = Math.max(W.thi, 60); }
  if (p.dead) W.deaths = (W.deaths || 0);
  W.uiT = (W.uiT || 0) - dt; if (W.uiT <= 0) { W.uiT = 0.25; wildUI(); }
};
function nearWater(p) { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (tAt(Math.floor(p.x + dx * 0.9), Math.floor(p.y + dy * 0.9)) === T_WATER) return true; } return false; }
/* ---- панель виживання ---- */
function wildUI() {
  if (!G || !G.wild || !HUD.el) return;
  let el = document.getElementById('wildUI');
  if (!el) { el = document.createElement('div'); el.id = 'wildUI'; HUD.el.appendChild(el); const lb = HUD.el.querySelector('.sc-lbl'); if (lb) lb.textContent = __t(__UK.indexOf('ДИКИЙ СВІТ')) || 'ДИКИЙ СВІТ'; }
  const W = G.wild, I = W.inv, p = G.player;
  const bar = (ic, v, c) => '<div class="wb"><span>' + ic + '</span><i><b style="width:' + Math.round(v) + '%;background:' + c + '"></b></i></div>';
  const btn = (act, label, on) => '<button class="wbtn' + (on ? '' : ' off') + '" data-act="' + act + '">' + label + '</button>';
  const water = nearWater(p);
  el.innerHTML = '<div class="wbars">' + bar('🍖', W.hun, '#ff8a1a') + bar('💧', W.thi, '#38b6ff') + '</div>' +
    '<div class="winv">🪵' + I.wood + ' 🪨' + I.stone + ' 🫐' + I.berry + ' 🥩' + I.meat + ' 🍗' + I.cooked + (W.boat ? ' ⛵' : '') + '</div>' +
    '<div class="wbtns">' + btn('wildEat', '🍽️', I.cooked + I.berry + I.meat > 0) + btn('wildDrink', '💧', water) + btn('wildFire', '🔥 5🪵', I.wood >= 5) + (W.boat ? '' : btn('wildBoat', '⛵ 20🪵 8🪨', I.wood >= 20 && I.stone >= 8)) + '</div>';
}
Object.assign(ACT, {
  wildEat() { const W = G && G.wild; if (!W) return; const I = W.inv; if (I.cooked) { I.cooked--; W.hun = Math.min(100, W.hun + 40); } else if (I.berry) { I.berry--; W.hun = Math.min(100, W.hun + 12); W.thi = Math.min(100, W.thi + 4); } else if (I.meat) { I.meat--; W.hun = Math.min(100, W.hun + 10); dealDamage(G.player, 200, null, { gas: true }); toast(__t(__UK.indexOf('Сире мʼясо шкодить. Приготуй на багатті!')) || 'Сире мʼясо шкодить. Приготуй на багатті!', 'bad'); } wildUI(); },
  wildDrink() { const W = G && G.wild; if (!W) return; if (!nearWater(G.player)) { toast(__t(__UK.indexOf('Підійди до води')) || 'Підійди до води', 'bad'); return; } W.thi = Math.min(100, W.thi + 35); burstFx(G.player.x, G.player.y, 8, '#38b6ff', { smax: 2, life: 0.4 }); wildUI(); },
  wildFire() { const W = G && G.wild; if (!W || W.inv.wood < 5) return; W.inv.wood -= 5; const p = G.player, x = p.x + Math.cos(p.facing) * 1.1, y = p.y + Math.sin(p.facing) * 1.1, key = W.cx + ',' + W.cy; (W.fires[key] = W.fires[key] || []).push({ x, y }); G.zones.push({ kind: 'fire', team: 0, owner: null, x, y, r: 1.6, t: 1e9, max: 1e9, heal: 0, dps: 0, tick: 99 }); Sound.play('bloom'); wildUI(); },
  wildBoat() {
    const W = G && G.wild; if (!W || W.inv.wood < 20 || W.inv.stone < 8) return;
    W.inv.wood -= 20; W.inv.stone -= 8; W.boat = true; S.sailor = true;
    if (typeof colSync === 'function') { colSync(); const T = __t(__UK.indexOf('Моряк')) || 'Моряк'; if (!S.col.titles.includes('Моряк')) S.col.titles.push('Моряк'); void T; }
    saveSoon(); setBanner(__t(__UK.indexOf('ТИ МОРЯК!')) || 'ТИ МОРЯК!', 'good', 2); Sound.play('win'); wildUI();
  },
});
if (typeof TITLES !== 'undefined' && !TITLES.includes('Моряк')) TITLES.push('Моряк');
/* швидкі дотики для кнопок виживання */
document.addEventListener('pointerdown', (e) => { const b = e.target.closest && e.target.closest('#wildUI .wbtn'); if (!b) return; e.preventDefault(); e.stopPropagation(); Sound.play('click'); const f = ACT[b.dataset.act]; if (f) f(); }, true);
document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('#wildUI .wbtn')) { e.stopPropagation(); e.preventDefault(); } }, true);
/* багаття й човен у рендері зон */
const _renderBattleW = renderBattle;
renderBattle = function (dt) {
  if (G && G.wild && G.player && G.wild.boat) {
    const p = G.player, onW = tAt(Math.floor(p.x), Math.floor(p.y)) === T_WATER;
    let b = G.zones.find((z) => z.kind === 'boat');
    if (onW) { if (!b) { b = { kind: 'boat', team: 0, owner: null, x: p.x, y: p.y, r: 0.6, t: 1e9, max: 1e9, heal: 0, dps: 0, tick: 99 }; G.zones.push(b); } b.x = p.x; b.y = p.y; b.a = p.facing; }
    else if (b) G.zones = G.zones.filter((z) => z !== b);
  }
  return _renderBattleW(dt);
};
/* ---- вихід: ресурси → монети ---- */
const _exitBattleW = UI.exitBattle;
UI.exitBattle = function (again) {
  const W = G && G.wild;
  const r = _exitBattleW.call(this, again);
  if (W) {
    const I = W.inv, coins = I.wood * 2 + I.stone * 3 + I.berry + I.meat * 4 + I.cooked * 6 + W.best * 10;
    if (coins > 0) { setTimeout(() => showRewards(grant({ coins }), __t(__UK.indexOf('Дикий світ')) || 'Дикий світ'), 200); }
  }
  return r;
};
/* картка режиму у виборі режимів */
const _modesW = SCREENS.modes;
SCREENS.modes = function () {
  const card = '<button class="mcard" data-act="wildPlay" style="--m1:#2f9a3a;--m2:#155a3a"><span class="mi">' + ico('mTrain') + '</span><span class="mt"><span class="chip">Виживання</span><span class="mname o2 fit">Дикий світ</span><span class="mmap o2 fit">Нескінченна мапа й острови</span><span class="mtime fit">Дрова, їжа, вода, човен</span></span></button>';
  const h = _modesW.call(this); const i = h.lastIndexOf('</div></div>'); return h.slice(0, i) + card + h.slice(i);
};
(function () {
  const st = document.createElement('style');
  st.textContent = '#wildUI{position:absolute;left:calc(var(--sl,0px) + 14px);top:calc(var(--st,0px) + 96px);display:flex;flex-direction:column;gap:6px;pointer-events:none;z-index:5}#wildUI .wbars{display:flex;flex-direction:column;gap:4px}.wb{display:flex;align-items:center;gap:6px}.wb span{font-size:20px;width:24px}.wb i{display:block;width:150px;height:14px;border-radius:7px;background:rgba(18,9,40,.7);border:3px solid #160c2c;overflow:hidden}.wb b{display:block;height:100%}.winv{font:800 17px/1.2 var(--font-body);color:#fff;text-shadow:0 2px 0 #160c2c;background:rgba(18,9,40,.55);padding:4px 8px;border-radius:10px}.wbtns{display:flex;gap:6px;pointer-events:auto}.wbtn{min-width:52px;height:46px;padding:0 8px;border-radius:12px;border:3px solid #160c2c;background:linear-gradient(#ffd34d,#f0a020);box-shadow:0 4px 0 #160c2c;font:900 15px/1 var(--font-body);color:#160c2c;white-space:nowrap}.wbtn.off{filter:grayscale(.8) brightness(.7)}.wbtn:active{transform:translateY(3px);box-shadow:0 1px 0 #160c2c}';
  document.head.appendChild(st);
})();
