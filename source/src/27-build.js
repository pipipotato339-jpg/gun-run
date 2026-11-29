/* ===================== ДИКИЙ СВІТ: РЕЖИМ БУДІВНИЦТВА ===================== */
/* форт прибрано; нові споруди: намет (лікує) і капкан (ранить звірів) */
(function () { const i = BUILDS.findIndex((b) => b.id === 'fort'); if (i >= 0) BUILDS.splice(i, 1); })();
BUILDS.splice(2, 0, { id: 'tent', ico: '⛺', name: 'Намет', cost: { wood: 8 } }, { id: 'trap', ico: '🪤', name: 'Капкан', cost: { wood: 3, stone: 2 } });
const BLD_ONE = { fire: 1, tent: 1 }; /* по одній штуці на одну землю */
const BLD_ICON = { fire: '🔥', torch: '🕯️', tent: '⛺', trap: '🪤' };

function bldSpot() { const p = G.player; return { x: p.x + Math.cos(p.facing) * 1.3, y: p.y + Math.sin(p.facing) * 1.3 }; }
function bldKey() { return G.wild.cx + ',' + G.wild.cy; }
function bldList() { const W = G.wild, k = bldKey(); return (W.fires[k] = W.fires[k] || []); }
function onSea() { const W = G.wild; return !!W.sailing; }
/* перевірка місця: не на воді, не в стіні, не на іншій споруді */
function bldCheck(id) {
  if (!G || !G.wild || !G.player) return 'no';
  if (id === 'boat') return '';
  if (onSea()) return 'На воді будувати не можна';
  const s = bldSpot(), t = tileAt(s.x, s.y);
  if (t === T_WATER) return 'На воді будувати не можна';
  if (t !== T_FLOOR && t !== T_BUSH) return 'Тут немає місця';
  const L = bldList();
  if (BLD_ONE[id] && L.some((f) => (f.t || 'fire') === id)) return id === 'fire' ? 'На цій землі вже є багаття' : 'На цій землі вже є намет';
  if (L.some((f) => Math.floor(f.x) === Math.floor(s.x) && Math.floor(f.y) === Math.floor(s.y))) return 'Тут уже щось стоїть';
  return '';
}
function bldZone(f) {
  const t = f.t || 'fire', team = G.player ? G.player.team : 0, own = G.player;
  if (t === 'tent') return { kind: 'heal', team, owner: own, x: f.x, y: f.y, r: 1.8, t: 1e9, max: 1e9, heal: 500, dps: 0, tick: 0.5, bld: t };
  if (t === 'trap') return { kind: 'heal', team, owner: own, x: f.x, y: f.y, r: 0.7, t: 1e9, max: 1e9, heal: 0, dps: 700, tick: 0.5, bld: t };
  return { kind: 'fire', team: 0, owner: null, x: f.x, y: f.y, r: t === 'torch' ? 0.9 : 1.6, t: 1e9, max: 1e9, heal: 0, dps: 0, tick: 99, bld: t };
}
function bldRespawn() {
  if (!G || !G.wild) return;
  G.zones = G.zones.filter((z) => !(z.bld || (z.kind === 'fire' && z.tick === 99)) && z.kind !== 'bprev');
  for (const f of bldList()) G.zones.push(bldZone(f));
  if (G.wild.bmode) G.zones.push({ kind: 'bprev', team: -9, owner: null, x: 0, y: 0, r: 0, t: 1e9, max: 1e9, heal: 0, dps: 0, tick: 99 });
}
const _wildChunkB = wildChunk;
wildChunk = function (dx, dy) { _wildChunkB(dx, dy); bldRespawn(); };

ACT.wildBuild = function (id) {
  const W = G && G.wild; if (!W || !id) return;
  const b = BUILDS.find((x) => x.id === id); if (!b) return;
  const bad = bldCheck(id); if (bad) { toast(bad, 'bad'); Sound.play('deny'); return; }
  if (!wPay(b.cost)) { toast('Не вистачає ресурсів', 'bad'); return; }
  const p = G.player, s = bldSpot();
  if (BLD_ICON[id]) { const f = { x: s.x, y: s.y, t: id }; bldList().push(f); G.zones.push(bldZone(f)); Sound.play('bloom'); burstFx(s.x, s.y, 10, '#ffc531', { smax: 2, life: 0.5, sizeMax: 0.14, z: 0.4 }); }
  else if (id === 'fence' || id === 'wall') { if (!buildWall(p, s.x, s.y, p.facing, 1)) { const I = wSave().inv; for (const k in b.cost) I[k] += b.cost[k]; toast('Тут немає місця', 'bad'); } }
  else if (id === 'boat') { W.boat = true; S.sailor = true; if (typeof colSync === 'function') { colSync(); if (!S.col.titles.includes('Моряк')) S.col.titles.push('Моряк'); } setBanner('ТИ МОРЯК!', 'good', 2); Sound.play('win'); }
  saveSoon(); wildUI();
};
/* розібрати найближчу споруду — повертає половину ресурсів */
ACT.wildDemolish = function (a) {
  if (a !== 'd' || !G || !G.wild) return;
  const p = G.player, s = bldSpot(), L = bldList();
  let bi = -1, bd = 1.6; L.forEach((f, i) => { const d = dist(f.x, f.y, s.x, s.y); if (d < bd) { bd = d; bi = i; } });
  const I = wSave().inv, refund = (c) => { for (const k in c) I[k] = (I[k] || 0) + Math.floor(c[k] / 2); };
  if (bi >= 0) { const f = L.splice(bi, 1)[0]; refund((BUILDS.find((b) => b.id === (f.t || 'fire')) || { cost: {} }).cost); bldRespawn(); }
  else {
    const tx = Math.floor(s.x), ty = Math.floor(s.y);
    if (tx > 0 && ty > 0 && tx < G.w - 1 && ty < G.h - 1 && tAt(tx, ty) === T_WALL && G.built && G.built[ty * G.w + tx]) { G.tiles[ty * G.w + tx] = T_FLOOR; G.mapVer++; refund({ wood: 2 }); delete G.built[ty * G.w + tx]; }
    else { toast('Поруч немає твоїх споруд', 'bad'); return; }
  }
  Sound.play('break', 0.6); burstFx(s.x, s.y, 10, '#d9a35a', { smax: 2.4, life: 0.5, sizeMax: 0.14, z: 0.4 }); saveSoon(); wildUI();
};
/* запам’ятовуємо стіни, які поставив гравець, щоб їх можна було розібрати */
const _buildWallB = buildWall;
buildWall = function (f, cx, cy, ang, len) {
  if (!G || !G.wild) return _buildWallB(f, cx, cy, ang, len);
  const before = G.tiles.slice(); const n = _buildWallB(f, cx, cy, ang, len);
  if (n) { G.built = G.built || {}; for (let i = 0; i < G.tiles.length; i++) if (G.tiles[i] === T_WALL && before[i] !== T_WALL) G.built[i] = 1; }
  return n;
};
ACT.wildBMode = function (a) {
  if (a !== 't' || !G || !G.wild) return;
  G.wild.bmode = !G.wild.bmode; bldRespawn(); wildUI();
  toast(G.wild.bmode ? 'Режим будівництва: обери споруду' : 'Режим будівництва вимкнено', '');
};
const _wildUIB = wildUI;
wildUI = function () {
  _wildUIB();
  const el = document.getElementById('wildUI'); if (!el || !G || !G.wild) return;
  const bt = el.querySelector('.wbtns'); if (!bt) return;
  const on = !!G.wild.bmode;
  const tog = '<button class="wbtn wb-mode' + (on ? ' on' : '') + '" data-act="wildBMode" data-arg="t">' + (on ? '✖️' : '🔨') + '<small>' + (on ? 'Готово' : 'Будувати') + '</small></button>';
  if (!on) { bt.innerHTML = tog; return; }
  bt.querySelectorAll('.wbtn').forEach((b) => { const bad = bldCheck(b.dataset.arg); if (bad && b.dataset.arg !== 'boat') b.classList.add('off'); });
  bt.insertAdjacentHTML('afterbegin', tog);
  bt.insertAdjacentHTML('beforeend', '<button class="wbtn" data-act="wildDemolish" data-arg="d">🪓<small>' + 'Розібрати' + '</small></button>');
};
/* підказка, куди стане споруда */
const _drawWildZoneB = window.drawWildZone;
window.drawWildZone = function (ctx, z, X, Y, ts) {
  if (z.kind === 'bprev') {
    const p = G.player; if (!p || p.dead || !G.wild || !G.wild.bmode) return true;
    const s = bldSpot(), ok = !bldCheck('torch'), tx = Math.floor(s.x), ty = Math.floor(s.y);
    const pulse = 0.55 + Math.sin(performance.now() / 180) * 0.2;
    ctx.save(); ctx.globalAlpha = pulse;
    ctx.fillStyle = ok ? 'rgba(47,224,143,0.35)' : 'rgba(255,72,103,0.35)'; ctx.strokeStyle = ok ? '#2fe08f' : '#ff4867'; ctx.lineWidth = ts * 0.06;
    ctx.setLineDash([ts * 0.15, ts * 0.1]); ctx.fillRect(X(tx), Y(ty), ts, ts); ctx.strokeRect(X(tx) + 2, Y(ty) + 2, ts - 4, ts - 4); ctx.restore();
    return true;
  }
  if (z.bld && z.bld !== 'fire' && z.bld !== 'torch') {
    ctx.save(); ctx.font = Math.round(ts * 0.7) + 'px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (z.bld === 'tent') { ctx.globalAlpha = 0.18; ctx.fillStyle = '#2fe08f'; circPath(ctx, X(z.x), Y(z.y), z.r * ts); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.fillText(BLD_ICON[z.bld], X(z.x), Y(z.y) - ts * 0.1); ctx.restore();
    return true;
  }
  return _drawWildZoneB ? _drawWildZoneB(ctx, z, X, Y, ts) : false;
};
(function () { const st = document.createElement('style'); st.textContent = '#wildUI .wb-mode{background:linear-gradient(#b8ffe8,#2ccfa4)!important}#wildUI .wb-mode.on{background:linear-gradient(#ff95a5,#ef3150)!important}'; document.head.appendChild(st); })();
