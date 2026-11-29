/* ===================== ДИКИЙ СВІТ 2: БІОМИ, ПОГОДА, МОРЕ, КОРАБЕЛЬ ЗІ ШТУРВАЛОМ ===================== */
THEMES.snow = Object.assign({}, THEMES.forest, { floorA: '#eef4fb', floorB: '#e2ebf6', bushA: '#7fb8a0', bushB: '#5e9a84', water: '#5aa8e0', waterHi: '#e0f4ff', border: '#9fb4cc' });
THEMES.swamp = Object.assign({}, THEMES.forest, { floorA: '#7a9a5a', floorB: '#6e8e50', bushA: '#4a7a3a', bushB: '#3a6a2e', water: '#4a8a7a', waterHi: '#a0d8c8', border: '#3a4a2a' });
const BIOMES = {
  meadow: { name: 'Луки', res: { tree: 0.07, rock: 0.025, berry: 0.02 }, animal: 'deer' },
  forest: { name: 'Ліс', res: { tree: 0.13, rock: 0.02, berry: 0.025 }, animal: 'deer' },
  desert: { name: 'Пустеля', res: { cactus: 0.05, rock: 0.04 }, animal: null, hot: true },
  snow: { name: 'Сніги', res: { pine: 0.09, rock: 0.035 }, animal: 'deer', cold: true },
  swamp: { name: 'Болото', res: { tree: 0.05, berry: 0.05, mush: 0.03 }, animal: null },
};
RES.cactus = { hp: 900, r: 0.4, give: { wood: 1, water: 1 } };
RES.pine = { hp: 1500, r: 0.48, give: { wood: 3 } };
RES.mush = { hp: 500, r: 0.36, give: { berry: 2 } };
function wBiome(cx, cy) {
  if (cx === 0 && cy === 0) return 'meadow';
  const t = wNoise(cx * 3.1 + 200, cy * 3.1 + 200), m = wNoise(cx * 2.7 + 900, cy * 2.7 + 900);
  if (t < 0.32) return 'snow'; if (t > 0.68) return 'desert'; if (m > 0.62) return 'swamp'; if (m < 0.38) return 'forest'; return 'meadow';
}
/* ресурси за біомом */
const _drawResW = drawRes;
drawRes = function (ctx, e, x, y, ts) {
  if (e.res === 'cactus' || e.res === 'pine' || e.res === 'mush') {
    const s = ts * (e.flash > 0 ? 1.06 : 1); ctx.fillStyle = 'rgba(0,0,0,0.22)'; ellPath(ctx, x, y + ts * 0.3, ts * 0.4, ts * 0.12); ctx.fill();
    ctx.lineWidth = ts * 0.05; ctx.strokeStyle = INK;
    if (e.res === 'cactus') { rrPath(ctx, x - s * 0.13, y - s * 0.9, s * 0.26, s * 1.15, s * 0.13); ctx.fillStyle = '#3f9a4a'; ctx.fill(); ctx.stroke(); rrPath(ctx, x - s * 0.42, y - s * 0.6, s * 0.18, s * 0.4, s * 0.09); ctx.fill(); ctx.stroke(); rrPath(ctx, x + s * 0.24, y - s * 0.75, s * 0.18, s * 0.4, s * 0.09); ctx.fill(); ctx.stroke(); circPath(ctx, x, y - s * 0.95, s * 0.07); ctx.fillStyle = '#ff6ab0'; ctx.fill(); }
    else if (e.res === 'pine') { rrPath(ctx, x - s * 0.08, y - s * 0.2, s * 0.16, s * 0.5, s * 0.04); ctx.fillStyle = '#6a3a1a'; ctx.fill(); ctx.stroke(); for (let i = 0; i < 3; i++) { const w = 0.5 - i * 0.12, yy = -0.25 - i * 0.32; ctx.beginPath(); ctx.moveTo(x - s * w, y + s * yy); ctx.lineTo(x, y + s * (yy - 0.5)); ctx.lineTo(x + s * w, y + s * yy); ctx.closePath(); ctx.fillStyle = '#2a7a5a'; ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f4f8ff'; ctx.beginPath(); ctx.moveTo(x - s * w * 0.4, y + s * (yy - 0.3)); ctx.lineTo(x, y + s * (yy - 0.5)); ctx.lineTo(x + s * w * 0.4, y + s * (yy - 0.3)); ctx.closePath(); ctx.fill(); } }
    else { rrPath(ctx, x - s * 0.08, y - s * 0.35, s * 0.16, s * 0.4, s * 0.05); ctx.fillStyle = '#f2e6d0'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(x, y - s * 0.4, s * 0.3, s * 0.18, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#d1294b'; ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; circPath(ctx, x - s * 0.1, y - s * 0.48, s * 0.04); ctx.fill(); circPath(ctx, x + s * 0.1, y - s * 0.46, s * 0.04); ctx.fill(); }
    if (e.flash > 0) e.flash -= 0.016; return;
  }
  return _drawResW(ctx, e, x, y, ts);
};
const _wildPopulate0 = wildPopulate;
wildPopulate = function () {
  const W = G.wild, bi = wBiome(W.cx, W.cy), B = BIOMES[bi];
  W.biome = bi; G.map = Object.assign({}, G.map, { theme: bi === 'meadow' ? 'meadow' : bi }); G.theme = THEMES[G.map.theme];
  _wildPopulate0();
  /* перерозподіляємо ресурси під біом */
  const sx = W.cx * WILD.W, sy = W.cy * WILD.H;
  G.objs = G.objs.filter((o) => !o.res); G.occ.fill(0);
  for (let y = 1; y < G.h - 1; y++) for (let x = 1; x < G.w - 1; x++) {
    if (G.tiles[y * G.w + x] !== T_FLOOR) continue;
    if (Math.abs(x + 0.5 - G.player.x) < 2.5 && Math.abs(y + 0.5 - G.player.y) < 2.5) continue;
    let h = wHash(sx + x, sy + y, 3), kind = null;
    for (const k in B.res) { if (h < B.res[k]) { kind = k; break; } h -= B.res[k]; }
    if (!kind) continue; const R0 = RES[kind];
    G.objs.push({ kind: 'box', res: kind, id: UID++, team: -1, x: x + 0.5, y: y + 0.5, r: R0.r, hp: R0.hp, maxHp: R0.hp, solid: true, dead: false, flash: 0 }); G.occ[y * G.w + x]++;
  }
  if (!B.animal) G.fighters = G.fighters.filter((f) => !f.animal);
  for (const f of G.fighters) if (f.animal && bi === 'snow') f.look = Object.assign({}, ANIMAL_LOOK, { body: '#e8eef7', belly: '#ffffff' });
  G.mapVer++;
  if (W.t > 1) setBanner(__t(__UK.indexOf(B.name)) || B.name, 'info', 1.4);
};
/* вода з кактусів, холод і спека */
const _killW2 = kill;
kill = function (t, src) { if (G && G.wild && t.res === 'cactus') { G.wild.thi = Math.min(100, G.wild.thi + 15); } const g = t.res && RES[t.res] && RES[t.res].give; const w = g && g.water; if (w) { delete g.water; const r = _killW2(t, src); g.water = w; return r; } return _killW2(t, src); };

/* ---- погода: дощ, буря, торнадо ---- */
function wildWeather(dt) {
  const W = G.wild; W.wT = (W.wT == null ? 40 : W.wT) - dt;
  if (W.wT <= 0) {
    const r = Math.random();
    W.weather = r < 0.4 ? 'clear' : r < 0.7 ? 'rain' : r < 0.88 ? 'storm' : 'tornado';
    W.wT = 35 + Math.random() * 35; W.wDur = W.wT;
    const nm = { clear: 'Ясно', rain: 'Дощ', storm: 'Буря', tornado: 'Торнадо!' }[W.weather];
    setBanner(__t(__UK.indexOf(nm)) || nm, W.weather === 'tornado' ? 'bad' : 'info', 1.6);
    if (W.weather === 'tornado') { const p = G.player; G.zones.push({ kind: 'tornado', team: -5, owner: null, x: clamp(p.x + rand(-6, 6), 2, G.w - 2), y: clamp(p.y + rand(-5, 5), 2, G.h - 2), r: 2.2, t: 20, max: 20, heal: 0, dps: 0, tick: 99, vx: rand(-1.5, 1.5), vy: rand(-1.5, 1.5) }); }
  }
  if (W.weather === 'rain' || W.weather === 'storm') W.thi = Math.min(100, W.thi + dt * 0.4);
  if (W.weather === 'storm') { W.lt = (W.lt || 3) - dt; if (W.lt <= 0) { W.lt = 3 + Math.random() * 5; W.flash = 0.25; Sound.play('boom', 0.5); shake(0.3, G.player.x, G.player.y); } }
  if (W.flash > 0) W.flash -= dt;
  for (const z of G.zones) if (z.kind === 'tornado') {
    z.x = clamp(z.x + z.vx * dt, 1, G.w - 1); z.y = clamp(z.y + z.vy * dt, 1, G.h - 1); if (Math.random() < dt * 0.5) { z.vx = rand(-1.8, 1.8); z.vy = rand(-1.8, 1.8); }
    for (const f of G.fighters) { if (f.dead) continue; const d = dist(z.x, z.y, f.x, f.y); if (d < z.r) { const k = Math.min(d, 3.5 * dt); moveCollide(f, ((z.x - f.x) / (d || 1)) * k + Math.cos(G.time * 3) * 2 * dt, ((z.y - f.y) / (d || 1)) * k + Math.sin(G.time * 3) * 2 * dt); if (Math.random() < dt * 2) dealDamage(f, 150, null, { gas: true }); } }
  }
  const B = BIOMES[W.biome || 'meadow'];
  if (B.cold && !W.nearFire) { W.coldT = (W.coldT || 0) + dt; if (W.coldT > 2) { W.coldT = 0; dealDamage(G.player, 120, null, { gas: true }); } }
  if (B.hot) W.thi = Math.max(0, W.thi - dt * 0.5);
}
/* ---- корабель зі штурвалом ---- */
function onWater(p) { return tAt(Math.floor(p.x), Math.floor(p.y)) === T_WATER; }
const _applyPlayerInputW = applyPlayerInput;
applyPlayerInput = function () {
  _applyPlayerInputW();
  if (!G || !G.wild || !G.wild.boat) return;
  const p = G.player, W = G.wild; if (!p || p.dead) return;
  if (!onWater(p)) { W.sailing = false; W.spd = 0; return; }
  if (!W.sailing) { W.sailing = true; W.head = Math.atan2(p.moveY || 0.01, p.moveX || 1); W.spd = 0; W.wheel = 0; }
  const turn = Input.move.x, thr = -Input.move.y;
  const dt = Math.min(0.05, R.dt || 0.016);
  W.wheel = clamp((W.wheel || 0) * Math.exp(-2 * dt) + turn * dt * 6, -3, 3);
  W.head += W.wheel * dt * 0.6 * (0.3 + Math.min(1, Math.abs(W.spd) / 3));
  const target = Math.max(-1.2, thr * 4.6 + 0.6);
  W.spd += (target - W.spd) * Math.min(1, dt * 1.3);
  const sp = speedOf(p) || 2.7, k = W.spd / sp;
  p.moveX = Math.cos(W.head) * k; p.moveY = Math.sin(W.head) * k; p.facing = W.head;
};
/* ---- рендер: море, кораблик, торнадо, дощ ---- */
const _renderBattleW2 = renderBattle;
renderBattle = function (dt) {
  if (G && G.wild) {
    G.zones = G.zones.filter((z) => z.kind !== 'sea'); G.zones.unshift({ kind: 'sea', team: -9, owner: null, x: G.player.x, y: G.player.y, r: 0, t: 1e9, max: 1e9, heal: 0, dps: 0, tick: 99 });
    const b = G.zones.find((z) => z.kind === 'boat'); if (b) b.a = G.wild.sailing ? G.wild.head : G.player.facing;
  }
  const r = _renderBattleW2(dt);
  if (G && G.wild) {
    const W = G.wild, ctx = R.ctx;
    ctx.save(); ctx.setTransform(R.k, 0, 0, R.k, 0, 0);
    if (W.weather === 'rain' || W.weather === 'storm') {
      ctx.fillStyle = W.weather === 'storm' ? 'rgba(10,15,40,0.35)' : 'rgba(30,50,90,0.15)'; ctx.fillRect(0, 0, R.W, R.H);
      ctx.strokeStyle = 'rgba(200,220,255,0.5)'; ctx.lineWidth = 1.5; ctx.beginPath();
      const n = W.weather === 'storm' ? 160 : 90;
      for (let i = 0; i < n; i++) { const x = ((i * 137.5 + R.t * 600) % (R.W + 100)) - 50, y = ((i * 71.3 + R.t * (900 + (i % 5) * 80)) % (R.H + 40)) - 20; ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 16); }
      ctx.stroke();
    }
    if (W.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,' + (W.flash * 2.4).toFixed(2) + ')'; ctx.fillRect(0, 0, R.W, R.H); }
    ctx.restore();
  }
  return r;
};
/* малюємо зони моря/корабля/торнадо через гачок у циклі зон */
const _drawZoneHook = window.drawWildZone;
window.drawWildZone = function (ctx, z, X, Y, ts) {
  if (z.kind === 'sea') {
    const p = G.player, x0 = Math.max(0, Math.floor(p.x - 16)), x1 = Math.min(G.w - 1, Math.ceil(p.x + 16)), y0 = Math.max(0, Math.floor(p.y - 10)), y1 = Math.min(G.h - 1, Math.ceil(p.y + 10));
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = ts * 0.05; ctx.beginPath();
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (G.tiles[y * G.w + x] !== T_WATER) continue;
      const ph = R.t * 1.6 + x * 0.9 + y * 0.6, ox = Math.sin(ph) * ts * 0.15, oy = Math.cos(ph * 0.7) * ts * 0.06;
      const cx = X(x + 0.3) + ox, cy = Y(y + 0.45) + oy;
      ctx.moveTo(cx, cy); ctx.quadraticCurveTo(cx + ts * 0.12, cy - ts * 0.08, cx + ts * 0.25, cy);
      if ((x + y) % 2 === 0) { const c2 = X(x + 0.6) - ox, d2 = Y(y + 0.8) - oy; ctx.moveTo(c2, d2); ctx.quadraticCurveTo(c2 + ts * 0.1, d2 - ts * 0.06, c2 + ts * 0.2, d2); }
    }
    ctx.stroke(); return true;
  }
  if (z.kind === 'boat') {
    const cx = X(z.x), cy = Y(z.y), a = z.a || 0; ctx.save(); ctx.translate(cx, cy + ts * 0.1);
    const bob = Math.sin(R.t * 3) * ts * 0.03; ctx.translate(0, bob);
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ellPath(ctx, -Math.cos(a) * ts * 0.6, -Math.sin(a) * ts * 0.25 + ts * 0.3, ts * 0.55, ts * 0.12); ctx.fill();
    if (Math.cos(a) < -0.3) z.flip = true; else if (Math.cos(a) > 0.3) z.flip = false; ctx.scale(z.flip ? -1 : 1, 1); /* дзеркалимо, а не перевертаємо: щогла завжди вгорі */
    ctx.fillStyle = '#7a4a24'; ctx.strokeStyle = INK; ctx.lineWidth = ts * 0.05;
    ctx.beginPath(); ctx.moveTo(-ts * 0.8, -ts * 0.15); ctx.lineTo(ts * 0.9, -ts * 0.15); ctx.quadraticCurveTo(ts * 0.75, ts * 0.3, ts * 0.45, ts * 0.32); ctx.lineTo(-ts * 0.6, ts * 0.32); ctx.quadraticCurveTo(-ts * 0.8, ts * 0.15, -ts * 0.8, -ts * 0.15); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#a0683a'; ctx.fillRect(-ts * 0.75, -ts * 0.15, ts * 1.6, ts * 0.08);
    ctx.fillStyle = '#5a3418'; ctx.fillRect(-ts * 0.04, -ts * 1.5, ts * 0.08, ts * 1.4);
    ctx.fillStyle = '#f4efe2'; ctx.beginPath(); ctx.moveTo(ts * 0.06, -ts * 1.45); ctx.quadraticCurveTo(ts * 0.7, -ts * 0.95, ts * 0.06, -ts * 0.35); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d1294b'; ctx.beginPath(); ctx.moveTo(0, -ts * 1.5); ctx.lineTo(ts * 0.3, -ts * 1.42); ctx.lineTo(0, -ts * 1.34); ctx.closePath(); ctx.fill();
    ctx.restore(); return true;
  }
  if (z.kind === 'tornado') {
    const cx = X(z.x), cy = Y(z.y); ctx.save();
    for (let i = 0; i < 7; i++) { const yy = cy - i * ts * 0.35, rr = ts * (0.35 + i * 0.22), sw = Math.sin(R.t * 4 + i) * ts * 0.15; ctx.strokeStyle = 'rgba(200,210,230,' + (0.75 - i * 0.07) + ')'; ctx.lineWidth = ts * 0.12; ctx.beginPath(); ctx.ellipse(cx + sw, yy, rr, rr * 0.3, 0, R.t * 5 + i, R.t * 5 + i + 4.5); ctx.stroke(); }
    ctx.restore(); return true;
  }
  return _drawZoneHook ? _drawZoneHook(ctx, z, X, Y, ts) : false;
};
/* щоб корабель малювався з новим виглядом, прибираємо стару гілку */
const _updateMatchW2 = updateMatch;
updateMatch = function (dt) {
  _updateMatchW2(dt);
  if (G && G.wild && !G.paused && G.player && !G.player.dead) { wildWeather(dt); wildWheelUI(); }
};
function wildWheelUI() {
  const W = G.wild; let el = document.getElementById('wheelUI');
  if (!W.sailing) { if (el) el.style.display = 'none'; return; }
  if (!el && HUD.el) { el = document.createElement('div'); el.id = 'wheelUI'; el.innerHTML = '<svg viewBox="0 0 100 100"><g id="whRot"><circle cx="50" cy="50" r="30" fill="none" stroke="#7a4a24" stroke-width="9"/><circle cx="50" cy="50" r="30" fill="none" stroke="#160c2c" stroke-width="2"/>' + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i * Math.PI / 4; return '<line x1="' + (50 + Math.cos(a) * 8) + '" y1="' + (50 + Math.sin(a) * 8) + '" x2="' + (50 + Math.cos(a) * 46) + '" y2="' + (50 + Math.sin(a) * 46) + '" stroke="#a0683a" stroke-width="5" stroke-linecap="round"/><circle cx="' + (50 + Math.cos(a) * 46) + '" cy="' + (50 + Math.sin(a) * 46) + '" r="4.5" fill="#ffc531" stroke="#160c2c" stroke-width="1.5"/>'; }).join('') + '<circle cx="50" cy="50" r="9" fill="#ffc531" stroke="#160c2c" stroke-width="2"/></g></svg><div class="wh-spd"></div>'; HUD.el.appendChild(el); }
  if (!el) return;
  el.style.display = 'block';
  const g = el.querySelector('#whRot'); if (g) g.setAttribute('transform', 'rotate(' + ((W.wheel || 0) * 60).toFixed(1) + ' 50 50)');
  const s = el.querySelector('.wh-spd'); if (s) s.textContent = '⚓ ' + Math.max(0, Math.round(W.spd * 3)) + ' ' + (__t(__UK.indexOf('вузлів')) || 'вузлів');
}
(function () { const st = document.createElement('style'); st.textContent = '#wheelUI{position:absolute;left:50%;bottom:calc(var(--sb,0px) + 14px);width:120px;margin-left:-60px;pointer-events:none;display:none}#wheelUI svg{width:120px;height:120px;filter:drop-shadow(0 4px 0 #160c2c)}.wh-spd{text-align:center;font:900 16px/1 var(--font-body);color:#fff;text-shadow:0 2px 0 #160c2c}'; document.head.appendChild(st); })();

/* ===================== РАНГОВИЙ РЕЖИМ ВІД 500 ТРОФЕЇВ ===================== */
const _rankedB = ACT.ranked || null;
(function () {
  const need = 500;
  const wrap = (fn) => function () { if (totalTr() < need) { toast((__t(__UK.indexOf('Рейтингові бої відкриваються з 500 трофеїв. Зараз: ')) || 'Рейтингові бої відкриваються з 500 трофеїв. Зараз: ') + totalTr(), 'bad'); Sound.play('deny'); return; } return fn.apply(this, arguments); };
  if (ACT.ranked) ACT.ranked = wrap(ACT.ranked);
  if (SCREENS.ranked) { const s0 = SCREENS.ranked; SCREENS.ranked = function () { return s0.call(this); }; }
  const _show = UI.show; UI.show = function (id, a, np) { if (id === 'ranked' && totalTr() < need) { ACT.ranked && ACT.ranked(); return; } return _show.call(this, id, a, np); };
  const _mm = UI.matchmake; UI.matchmake = function (mode, ranked) { if (ranked && totalTr() < need) { ACT.ranked(); return; } return _mm.call(this, mode, ranked); };
})();
void _rankedB;

/* ===================== ЗОРЯНИЙ ІВЕНТ: щотижня новий варіант ===================== */
const EV_VARIANTS = [
  { id: 'meteor', name: 'Зорепад', desc: 'З неба падають метеорити, супер заряджається вдвічі швидше.' },
  { id: 'turbo', name: 'Турбо-зорепад', desc: 'Усі бійці бігають на 40% швидше, а метеорити падають частіше.' },
  { id: 'giant', name: 'Зоряні гіганти', desc: 'Усі мають удвічі більше здоров’я, а метеорити б’ють сильніше.' },
];
function evVariant() { const w = Math.floor((Date.now() / 86400000 + 3) / 7); return EV_VARIANTS[((w % 3) + 3) % 3]; }
(function () { const v = evVariant(); EVENT.name = v.name; EVENT.desc = v.desc; })();
const _updateMatchEv = updateMatch;
updateMatch = function (dt) {
  _updateMatchEv(dt);
  if (!G || !G.cfg || !G.cfg.event || G.state !== 'play') return;
  const v = evVariant();
  if (v.id === 'turbo') { for (const f of G.fighters) { f.boostT = Math.max(f.boostT, 0.2); f.boostF = Math.max(f.boostF || 1, 1.4); } if (G.metT > 1.6) G.metT -= dt * 0.6; }
  if (v.id === 'giant' && !G.giant) { G.giant = true; for (const f of G.fighters) { f.maxHp *= 2; f.hp = f.maxHp; } }
};

/* ===================== ЛОБІ: БЕЗКОШТОВНА СКРИНЯ КОЖНІ 4 ГОДИНИ ===================== */
const FREE_CHEST_MS = 4 * 3600 * 1000;
function freeChestLeft() { return Math.max(0, (S.freeChestAt || 0) + FREE_CHEST_MS - Date.now()) / 1000; }
ACT.freeChest = function () {
  if (freeChestLeft() > 0) { toast((__t(__UK.indexOf('Наступна безкоштовна скриня через ')) || 'Наступна безкоштовна скриня через ') + fmtDur(freeChestLeft()), ''); return; }
  S.freeChestAt = Date.now(); saveSoon();
  grant({ drop: Math.random() < 0.15 ? 'epic' : Math.random() < 0.5 ? 'super' : 'rare' }); UI.refresh(); UI.openDrop();
};
const _lobbyFC = SCREENS.lobby;
SCREENS.lobby = function () {
  const h = _lobbyFC.call(this), ready = freeChestLeft() <= 0;
  const btn = B('Скриня', 'freeChest', { c: ready ? 'green' : 'dark', cls: 'side fcside', ico: 'drop', extra: (ready ? '<span class="badge dot"></span>' : '<span class="sub">' + fmtDur(freeChestLeft()) + '</span>') });
  const i = h.indexOf('<div class="lcol left">'); if (i < 0) return h;
  const j = h.indexOf('</div>', h.indexOf('data-act="event"', i)); if (j < 0) return h;
  return h.slice(0, j) + btn + h.slice(j);
};
