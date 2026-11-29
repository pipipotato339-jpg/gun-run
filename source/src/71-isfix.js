/* ===================== ДИКИЙ СВІТ: ЗРУБАНЕ НЕ ВІДРОСТАЄ, ДОМІВКИ В СЕЛІ, МЕБЛІ, ГОРОДИ, БРОНЯ Й МАШИНИ ===================== */
/* ---- зрубані дерева й розбите каміння зберігаються назавжди ---- */
const _smISF = startMatch;
startMatch = function (cfg) {
  const r = _smISF(cfg);
  if (G && G.isl) { const sv = isSave(); sv.gone = sv.gone || {}; const ks = Object.keys(sv.gone); if (ks.length > 30000) for (const k of ks.slice(0, ks.length - 30000)) delete sv.gone[k]; Object.assign(sv.gone, G.isl.gone); G.isl.gone = sv.gone; isBuild(); isWeapon(); }
  return r;
};
const _killISF = kill;
kill = function (t, src) { const r = _killISF(t, src); if (G && G.isl && t && t.isKey) saveSoon(); return r; };
/* ---- хатки в селі: широкі двері, усередині чисто ---- */
isVillageChar = function (cx, cy, lx, ly, houses) {
  for (const h of houses) if (lx >= h.x && lx < h.x + h.w && ly >= h.y && ly < h.y + h.h) { const edge = lx === h.x || lx === h.x + h.w - 1 || ly === h.y || ly === h.y + h.h - 1, mid = h.x + Math.floor(h.w / 2), door = ly === h.y + h.h - 1 && Math.abs(lx - mid) <= 1; return edge && !door ? '#' : '.'; }
  return '.';
};
function isInHouse(x, y, pad) {
  if (!G || !G.isl || G.isl.under || G.isl.dark) return null; const { ox, oy } = isOrigin(), wx = ox + x, wy = oy + y, cx = Math.floor(wx / IS_CW), cy = Math.floor(wy / IS_CH);
  if (!isVillage(cx, cy)) return null; const lx = wx - cx * IS_CW, ly = wy - cy * IS_CH; pad = pad || 0;
  for (const h of isHouses(cx, cy)) if (lx >= h.x - pad && lx < h.x + h.w + pad && ly >= h.y - pad && ly < h.y + h.h + pad + 1) return { h, cx, cy };
  return null;
}
const _isFreeF = isFree;
isFree = function (x, y) { if (!_isFreeF(x, y)) return false; return !isInHouse(x, y, 0); };
/* заходиш у хатку — бачиш, що всередині */
const _stepISF = stepPlay;
stepPlay = function (dt) {
  _stepISF(dt);
  const I = G && G.isl; if (!I || G.paused || !G.player || G.player.dead) return;
  const p = G.player, hh = isInHouse(Math.floor(p.x), Math.floor(p.y), -1), key = hh ? hh.cx + ',' + hh.cy + ',' + hh.h.x : null;
  if (key !== I.inHouse) { I.inHouse = key; if (key) { const sv = isSave(); sv.homes = sv.homes || {}; if (!sv.homes[key]) { sv.homes[key] = 1; saveSoon(); setBanner('🏠 ' + 'Ти знайшов хатку! Вона тепер твоя', 'good', 1.8); const r = ['wood', 'stone', 'berry', 'meat', 'iron', 'gold'][Math.floor(Math.random() * 6)]; isGive({ [r]: 6 }); } else setBanner('🏠 ' + 'Твоя хатка', 'info', 1); if (p.hp < p.maxHp) heal(p, p.maxHp * 0.3, p); } }
};
/* ---- нові розділи каталогу: меблі й городи ---- */
(function () {
  const add = (k, name, eff, items) => { const C = { k, name, eff, n: items.map((q) => q[0]) }; W100_CATS.push(C); const ci = W100_CATS.length - 1;
    items.forEach((q, t) => { const d = Object.assign({ id: 'x_' + k + t, ci, t, cat: C, name: q[0], cost: q[1], eff: q[2] || eff, size: q[3] || 0.9 }, q[4] || {}); W100[d.id] = d; }); };
  add('furn', 'Меблі', 'decor', [
    ['Стілець', { wood: 3 }], ['Стіл', { wood: 5 }], ['Ліжко', { wood: 8, cloth: 2 }, 'heal', 1, { heal: 400, r: 1.5 }], ['Шафа', { wood: 10 }, 'cap', 1, { cap: 15 }], ['Диван', { wood: 8, cloth: 4 }, 'heal', 1.1, { heal: 250, r: 1.6 }],
    ['Книжкова полиця', { wood: 12 }], ['Камін', { stone: 14, wood: 4 }, 'heal', 1.1, { heal: 500, r: 2.2 }], ['Холодильник', { iron: 6 }, 'prod', 1, { res: 'meat', amt: 1, sec: 25 }], ['Телевізор', { iron: 5, gold: 1 }], ['Піаніно', { wood: 20, gold: 3 }, 'speed', 1.1, { bf: 1.2, r: 2.5 }]]);
  add('gard', 'Городи', 'prod', [
    ['Грядка моркви', { wood: 4 }, 'prod', 0.9, { res: 'berry', amt: 1, sec: 20 }], ['Картопля', { wood: 5 }, 'prod', 0.9, { res: 'berry', amt: 2, sec: 26 }], ['Капуста', { wood: 6 }, 'prod', 0.9, { res: 'berry', amt: 2, sec: 22 }], ['Помідори', { wood: 8 }, 'prod', 1, { res: 'berry', amt: 2, sec: 18 }],
    ['Кукурудза', { wood: 10 }, 'prod', 1.1, { res: 'berry', amt: 3, sec: 22 }], ['Гарбузи', { wood: 12, stone: 3 }, 'prod', 1, { res: 'berry', amt: 4, sec: 25 }], ['Полуниця', { wood: 10 }, 'prod', 0.9, { res: 'berry', amt: 3, sec: 16 }], ['Яблуня', { wood: 15 }, 'prod', 1.3, { res: 'berry', amt: 4, sec: 20 }],
    ['Бананова пальма', { wood: 18 }, 'prod', 1.3, { res: 'banana', amt: 3, sec: 20 }], ['Теплиця', { wood: 20, iron: 6 }, 'prod', 1.4, { res: 'berry', amt: 6, sec: 18 }]]);
})();
const _w100DrawF = w100Draw;
w100Draw = function (c, d, tm) {
  const k = d.cat.k; if (k !== 'furn' && k !== 'gard') return _w100DrawF(c, d, tm);
  const t = d.t, K = '#160c2c'; c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = K; c.lineWidth = 3; tm = tm || 0;
  const R = (x, y, w, h, f, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r || 2); else c.rect(x, y, w, h); c.fillStyle = f; c.fill(); c.stroke(); };
  const O = (x, y, r, f, ry) => { c.beginPath(); c.ellipse(x, y, r, ry || r, 0, 0, 6.2832); c.fillStyle = f; c.fill(); c.stroke(); };
  c.fillStyle = 'rgba(0,0,0,0.22)'; c.beginPath(); c.ellipse(50, 92, 32, 6, 0, 0, 6.2832); c.fill();
  const W = '#b06a22', Wd = '#8a4a12';
  if (k === 'furn') {
    if (t === 0) { R(36, 40, 28, 28, W); R(34, 64, 32, 8, Wd); R(36, 72, 5, 20, Wd); R(59, 72, 5, 20, Wd); }
    else if (t === 1) { R(18, 56, 64, 10, W); R(22, 66, 6, 26, Wd); R(72, 66, 6, 26, Wd); O(50, 52, 7, '#ff5a6a', 4); }
    else if (t === 2) { R(14, 62, 72, 22, W); R(16, 52, 26, 14, '#fff', 6); R(40, 56, 46, 18, '#38b6ff', 4); R(10, 44, 8, 48, Wd); R(14, 84, 4, 8, Wd); R(82, 84, 4, 8, Wd); }
    else if (t === 3) { R(26, 16, 48, 76, W); c.beginPath(); c.moveTo(50, 16); c.lineTo(50, 92); c.stroke(); O(45, 54, 2.5, '#ffc531'); O(55, 54, 2.5, '#ffc531'); }
    else if (t === 4) { R(12, 50, 76, 30, '#8a3df0', 8); R(12, 40, 14, 40, '#7a2ad0', 6); R(74, 40, 14, 40, '#7a2ad0', 6); R(28, 54, 22, 14, '#a85cf0', 5); R(52, 54, 22, 14, '#a85cf0', 5); R(16, 80, 5, 12, Wd); R(79, 80, 5, 12, Wd); }
    else if (t === 5) { R(22, 14, 56, 78, W); for (let i = 0; i < 3; i++) { c.fillStyle = Wd; c.fillRect(22, 38 + i * 22, 56, 4); for (let j = 0; j < 6; j++) R(26 + j * 8, 22 + i * 22, 6, 16, ['#ff5a6a', '#38b6ff', '#ffc531', '#2fe08f', '#c873ff', '#fff'][(i + j) % 6], 1); } }
    else if (t === 6) { R(16, 30, 68, 62, '#9aa6bb'); R(10, 24, 80, 10, '#6a768b'); R(30, 52, 40, 40, K, 4); const f = Math.sin(tm * 6) * 4; c.fillStyle = '#ff7a1a'; c.beginPath(); c.moveTo(36, 92); c.quadraticCurveTo(40, 62 + f, 50, 56); c.quadraticCurveTo(60, 62 - f, 64, 92); c.fill(); c.fillStyle = '#ffe46b'; c.beginPath(); c.moveTo(42, 92); c.quadraticCurveTo(46, 72, 50, 68 + f); c.quadraticCurveTo(54, 72, 58, 92); c.fill(); }
    else if (t === 7) { R(28, 10, 44, 82, '#e8eef8', 6); c.beginPath(); c.moveTo(28, 40); c.lineTo(72, 40); c.stroke(); R(62, 18, 4, 14, '#9aa6bb'); R(62, 48, 4, 20, '#9aa6bb'); }
    else if (t === 8) { R(14, 24, 72, 50, K, 4); c.fillStyle = ['#38b6ff', '#2fe08f', '#ff5fa8'][Math.floor(tm) % 3]; c.fillRect(20, 30, 60, 38); R(40, 74, 20, 8, '#3a3d46'); R(30, 82, 40, 6, '#3a3d46'); }
    else { R(14, 30, 72, 46, K, 4); R(18, 58, 64, 14, '#fff'); for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(18 + i * 7.1, 58); c.lineTo(18 + i * 7.1, 72); c.stroke(); if (i % 3 !== 2) { c.fillStyle = K; c.fillRect(22 + i * 7.1, 58, 4, 8); } } R(18, 76, 6, 16, K); R(76, 76, 6, 16, K); }
  } else {
    if (t !== 7 && t !== 8 && t !== 9) R(12, 72, 76, 20, '#7a4a22', 5);
    const plant = (x, y, i) => { const sw = Math.sin(tm * 2 + i) * 2;
      if (t === 0) { c.fillStyle = '#2a8a3a'; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 6 + sw, y - 16); c.lineTo(x + sw, y - 6); c.lineTo(x + 6 + sw, y - 16); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ff8a3d'; c.fillRect(x - 3, y - 2, 6, 6); }
      else if (t === 1) O(x, y - 4, 7, '#c9a05a', 5);
      else if (t === 2) { O(x, y - 6, 9, '#7cc25a'); O(x, y - 6, 5, '#a8e080'); }
      else if (t === 3) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + sw, y - 22); c.strokeStyle = '#2a8a3a'; c.stroke(); c.strokeStyle = K; O(x - 4 + sw, y - 14, 4, '#ff3b3b'); O(x + 4 + sw, y - 20, 4, '#ff3b3b'); }
      else if (t === 4) { R(x - 2, y - 30, 4, 30, '#2a8a3a', 1); R(x - 4 + sw, y - 26, 8, 14, '#ffd23f', 4); }
      else if (t === 5) { O(x, y - 6, 9, '#ff8a1a', 7); c.beginPath(); c.moveTo(x, y - 13); c.lineTo(x, y - 18); c.strokeStyle = '#2a8a3a'; c.stroke(); c.strokeStyle = K; }
      else if (t === 6) { O(x, y - 6, 7, '#2a8a3a', 4); O(x - 3, y - 4, 3.5, '#ff3b5c'); O(x + 4, y - 7, 3.5, '#ff3b5c'); } };
    if (t <= 6) for (let i = 0; i < 4; i++) plant(22 + i * 19, 78, i);
    else if (t === 7) { R(46, 50, 8, 42, '#8a5a2a'); O(50, 38, 28, '#2fe08f'); for (let i = 0; i < 6; i++) O(32 + (i % 3) * 18, 32 + Math.floor(i / 3) * 14 + Math.sin(tm + i), 4.5, '#ff3b3b'); }
    else if (t === 8) { c.beginPath(); c.moveTo(48, 92); c.quadraticCurveTo(44, 60, 52, 30); c.lineWidth = 9; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#a8763a'; c.stroke(); c.strokeStyle = K; c.lineWidth = 3; for (let i = 0; i < 5; i++) { const a = -2.6 + i * 0.55 + Math.sin(tm + i) * 0.05; c.beginPath(); c.moveTo(52, 30); c.quadraticCurveTo(52 + Math.cos(a) * 20, 30 + Math.sin(a) * 20 - 6, 52 + Math.cos(a) * 34, 30 + Math.sin(a) * 30 + 10); c.lineWidth = 7; c.strokeStyle = '#2a8a3a'; c.stroke(); } c.lineWidth = 3; c.strokeStyle = K; for (let i = 0; i < 3; i++) O(46 + i * 5, 38 + (i % 2) * 3, 4, '#ffd23f', 7); }
    else { R(12, 40, 76, 52, 'rgba(191,232,255,0.55)'); c.beginPath(); c.moveTo(12, 40); c.lineTo(50, 18); c.lineTo(88, 40); c.closePath(); c.fillStyle = 'rgba(191,232,255,0.7)'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(50, 18); c.lineTo(50, 92); c.stroke(); for (let i = 0; i < 4; i++) { O(22 + i * 19, 82, 6, '#2a8a3a'); O(22 + i * 19, 80, 2.5, '#ff3b3b'); } }
  }
};
/* ---- броня й машини ---- */
const IS_ARMOR = [{ n: 'Без броні', def: 0 }, { n: 'Шкіряна куртка', def: 0.12, cost: { meat: 10, wood: 5 } }, { n: 'Кольчуга', def: 0.22, cost: { iron: 15 } }, { n: 'Лицарські лати', def: 0.32, cost: { iron: 30, gold: 5 } }, { n: 'Кристальна броня', def: 0.42, cost: { crystal: 12, gold: 10 } }, { n: 'Обсидіанова броня', def: 0.52, cost: { obsid: 8, crystal: 10 } }];
const IS_ARMOR_C = ['', '#8a5a2a', '#9aa6bb', '#c8d0e0', '#7ff0ff', '#4a2a6a'];
const IS_CARS = [{ id: 'cart', n: 'Візок', spd: 1.35, cost: { wood: 25 }, c: '#b06a22' }, { id: 'car', n: 'Машина', spd: 1.7, cost: { iron: 25, rubber: 4, oil: 3 }, c: '#d8303c' }, { id: 'jeep', n: 'Позашляховик', spd: 2.05, cost: { iron: 40, rubber: 8, oil: 6, gold: 5 }, c: '#2a8a3a' }];
ACT.isGear = function () {
  const I = G && G.isl; if (!I) return; G.paused = true; const sv = isSave(), Inv = wSave().inv, can = (c) => c && Object.keys(c).every((k) => (Inv[k] || 0) >= c[k]);
  sv.armor = sv.armor || 0; sv.cars = sv.cars || {};
  const na = IS_ARMOR[sv.armor + 1], acts = [];
  if (na) acts.push({ label: '🛡 ' + na.n + ' (−' + Math.round(na.def * 100) + '% ' + 'шкоди' + ') · ' + costTxt(na.cost), c: can(na.cost) ? 'green' : 'dark', act: 'isGearDo', arg: 'armor' });
  for (const cr of IS_CARS) acts.push(sv.cars[cr.id] ? { label: (sv.car === cr.id ? '✅ ' : '🚗 ') + cr.n + ' · ' + (sv.car === cr.id ? 'Вийти' : 'Сісти'), c: sv.car === cr.id ? 'yellow' : 'blue', act: 'isGearDo', arg: 'ride:' + cr.id } : { label: '🚗 ' + cr.n + ' (×' + cr.spd + ') · ' + costTxt(cr.cost), c: can(cr.cost) ? 'green' : 'dark', act: 'isGearDo', arg: 'car:' + cr.id });
  openModal({ title: '🛡 ' + 'Броня й транспорт', cls: 'wide isgrid', body: '<p class="muted">' + 'Броня' + ': ' + IS_ARMOR[sv.armor].n + ' · ' + 'Машини швидко їздять по суші' + '</p>', onClose: () => { if (_isgSkip) { _isgSkip = false; return; } if (G) G.paused = false; }, actions: acts.concat([{ label: '◀', c: 'dark', act: 'closeModal' }]) });
};
let _isgSkip = false;
ACT.isGearDo = function (a) {
  const sv = isSave(); a = String(a);
  if (a === 'armor') { const na = IS_ARMOR[sv.armor + 1]; if (!na || !wPay(na.cost)) { toast('Не вистачає ресурсів', 'bad'); return; } sv.armor++; Sound.play('upgrade'); toast('🛡 ' + na.n, 'good'); }
  else if (!a.indexOf('car:')) { const cr = IS_CARS.find((q) => q.id === a.slice(4)); if (!cr || !wPay(cr.cost)) { toast('Не вистачає ресурсів', 'bad'); return; } sv.cars[cr.id] = 1; sv.car = cr.id; Sound.play('upgrade'); toast('🚗 ' + cr.n + '!', 'good'); }
  else if (!a.indexOf('ride:')) { const id = a.slice(5); sv.car = sv.car === id ? null : id; Sound.play('click'); }
  saveSoon(); _isgSkip = true; closeModal(); ACT.isGear();
};
const _ddISF = dealDamage;
dealDamage = function (t, amount, src, o) { if (G && G.isl && t === G.player) { const a = IS_ARMOR[isSave().armor || 0]; if (a) amount *= 1 - a.def; } return _ddISF(t, amount, src, o); };
const _spISF = speedOf;
speedOf = function (f) { let s = _spISF(f); if (G && G.isl && f === G.player && !G.isl.fly && !G.isl.under && tileAt(f.x, f.y) !== T_WATER) { const cr = IS_CARS.find((q) => q.id === isSave().car); if (cr) s *= cr.spd; } return s; };
const _deISF = drawEntity;
drawEntity = function (ctx, e, X, Y, ts) {
  if (!(G && G.isl && e === G.player && !e.dead)) return _deISF(ctx, e, X, Y, ts);
  const sv = isSave(), cr = !G.isl.fly && !G.isl.under && tileAt(e.x, e.y) !== T_WATER && IS_CARS.find((q) => q.id === sv.car), x = X(e.x), y = Y(e.y);
  if (cr) { ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = ts * 0.05; const fl = Math.cos(e.facing || 0) < 0 ? -1 : 1; ctx.translate(x, y); ctx.scale(fl, 1); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellPath(ctx, 0, ts * 0.12, ts * 0.8, ts * 0.18); ctx.fill(); ctx.fillStyle = cr.c; rrPath(ctx, -ts * 0.75, -ts * 0.35, ts * 1.5, ts * 0.42, ts * 0.12); ctx.fill(); ctx.stroke(); if (cr.id !== 'cart') { ctx.fillStyle = '#bfe8ff'; rrPath(ctx, ts * 0.15, -ts * 0.62, ts * 0.42, ts * 0.3, ts * 0.06); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffe46b'; ctx.fillRect(ts * 0.66, -ts * 0.28, ts * 0.08, ts * 0.12); } ctx.fillStyle = INK; for (const wx of [-0.48, 0.48]) { circPath(ctx, wx * ts, ts * 0.08, ts * 0.17); ctx.fill(); ctx.fillStyle = '#9aa6bb'; circPath(ctx, wx * ts, ts * 0.08, ts * 0.07); ctx.fill(); ctx.fillStyle = INK; } ctx.restore(); }
  const r = _deISF(ctx, e, X, Y, ts);
  const ar = sv.armor || 0; if (ar) { ctx.save(); ctx.globalAlpha = 0.85; ctx.strokeStyle = IS_ARMOR_C[ar]; ctx.lineWidth = ts * 0.07; ctx.beginPath(); ctx.arc(x, y - ts * 0.55, ts * 0.42, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.fillStyle = IS_ARMOR_C[ar]; ctx.strokeStyle = INK; ctx.lineWidth = ts * 0.035; ctx.beginPath(); ctx.moveTo(x - ts * 0.08, y - ts * 1.38); ctx.lineTo(x + ts * 0.08, y - ts * 1.38); ctx.lineTo(x, y - ts * 1.18); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  return r;
};
/* кнопка в панелі */
const _isHudF = isHud;
isHud = function () {
  _isHudF(); const el = document.getElementById('isleUI'); if (!el || !G || !G.isl) return; const bt = el.querySelector('.is-btns'); if (!bt || bt.querySelector('[data-isa=isGear]')) return;
  bt.insertAdjacentHTML('beforeend', '<button class="wbtn w1-x" data-isa="isGear">' + '<svg class="emo" viewBox="0 0 64 64">' + ICONS.e_shield + '</svg>' + '<small>' + 'Броня' + '</small></button>');
};
