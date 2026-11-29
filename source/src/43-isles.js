/* ===================== ДИКИЙ СВІТ 4: МОРЕ, ОСТРОВИ, БІОМИ, ЗАМКИ, СЕЛА, ПЕЧЕРИ, ЧОВНИ, ДЖЕТПАК, МЕЧ ===================== */
/* Світ складається з чанків 32×24. На екрані завжди зібрано 3×3 чанки навколо гравця, тож краю мапи не видно:
   коли переходиш у сусідній чанк, світ тихо «переїжджає» і добудовується з того боку. */
const IS_CW = 32, IS_CH = 24;
const IS_BIOMES = {
  meadow: { name: 'Луки', tint: null, res: { tree: 0.05, rock: 0.02, berry: 0.02, cotton: 0.012, iron: 0.005 }, mobs: ['wolf'], animals: ['deer', 'rabbit'] },
  forest: { name: 'Ліс', tint: 'rgba(20,80,30,0.16)', res: { tree: 0.12, rock: 0.02, berry: 0.02, iron: 0.008 }, mobs: ['wolf', 'bear'], animals: ['deer', 'boar'] },
  jungle: { name: 'Джунглі', tint: 'rgba(0,90,40,0.28)', res: { palm: 0.08, rubber: 0.03, berry: 0.025 }, bush: 0.16, mobs: ['jaguar', 'snake'], animals: ['boar'] },
  desert: { name: 'Пустеля', tint: 'rgba(255,200,90,0.32)', res: { cactus: 0.04, rock: 0.03, tar: 0.012, gold: 0.01 }, mobs: ['scorp'], animals: [] },
  snow: { name: 'Сніги', tint: 'rgba(235,245,255,0.5)', res: { pine: 0.08, ice: 0.03, rock: 0.02, crystal: 0.006 }, mobs: ['yeti'], animals: ['deer'] },
  swamp: { name: 'Болото', tint: 'rgba(60,80,30,0.3)', res: { tree: 0.04, mush: 0.03, berry: 0.04, tar: 0.006 }, puddle: 0.3, mobs: ['bog'], animals: [] },
  volcano: { name: 'Вулкан', tint: 'rgba(120,20,10,0.38)', res: { obsid: 0.03, coal: 0.03, rock: 0.03, gold: 0.012 }, lava: true, mobs: ['imp'], animals: [] },
  mountain: { name: 'Гори', tint: 'rgba(90,90,110,0.3)', res: { rock: 0.07, iron: 0.02, coal: 0.02, gold: 0.008, crystal: 0.005 }, cliff: true, mobs: ['troll'], animals: [] },
};
const IS_MOBS = {
  wolf: { name: 'Вовк', body: '#6a6a72', skin: '#a0a0a8', hp: 0.8 }, bear: { name: 'Ведмідь-воїн', body: '#4a2a1a', skin: '#7a5a3a', hp: 1.4 },
  jaguar: { name: 'Ягуар', body: '#d8a03a', skin: '#f2c870', hp: 1 }, snake: { name: 'Удав', body: '#2a8a3a', skin: '#7ad85a', hp: 0.8 },
  scorp: { name: 'Скорпіон', body: '#8a4a1a', skin: '#c9783a', hp: 1 }, yeti: { name: 'Єті', body: '#e8f0ff', skin: '#bcd2f0', hp: 1.5 },
  bog: { name: 'Болотник', body: '#3a5a2a', skin: '#6a8a3a', hp: 1.1 }, imp: { name: 'Вогняник', body: '#d8301a', skin: '#ff8a1a', hp: 1 },
  troll: { name: 'Гірський троль', body: '#5a6070', skin: '#8a90a0', hp: 1.6 },
  skel: { name: 'Скелет', body: '#e8e2d0', skin: '#f4efe2', hp: 1 }, spider: { name: 'Печерний павук', body: '#2a1a2a', skin: '#5a2a5a', hp: 0.9 }, bat: { name: 'Кажан', body: '#3a2a4a', skin: '#6a4a8a', hp: 0.6 },
  knight: { name: 'Лицар замку', body: '#9aa6bb', skin: '#d9dee8', hp: 1.8 }, lord: { name: 'Володар замку', body: '#5a1a6a', skin: '#ffc531', hp: 12 },
};
/* портал за 100 чанків від старту веде в Темний світ, де живе Чорний з полігону */
const IS_PORTAL = { cx: 100, cy: 0 }, IS_LAIR = { cx: 12, cy: 0 };
Object.assign(IS_MOBS, { shade: { name: 'Тінь', body: '#0a0a12', skin: '#1a1a26', hp: 1.3 }, voidb: { name: 'Чорний з полігону', body: '#120a1e', skin: '#1c1030', hp: 30 } });
THEMES.isdark = { floorA: '#1e1828', floorB: '#191422', wallTop: '#3a2a4a', wallSide: '#2a1e38', wallDark: '#0e0a14', bushA: '#3a0a1a', bushB: '#2a0612', water: '#030205', waterHi: '#3a0a1a', border: '#000000', deco: '#2a2236', style: 'crate' };
function isDarkChar(wx, wy) {
  const cx = Math.floor(wx / IS_CW), cy = Math.floor(wy / IS_CH), lx = wx - cx * IS_CW, ly = wy - cy * IS_CH;
  if (cx === IS_LAIR.cx && cy === IS_LAIR.cy) { const d = Math.hypot(lx - IS_CW / 2 + 0.5, (ly - IS_CH / 2 + 0.5) * 1.35); if (d > 10.2 && d < 11.6 && !(Math.abs(ly - IS_CH / 2 + 0.5) < 2.5 && lx < IS_CW / 2)) return '#'; return d < 4 && wHash(wx, wy, 19) < 0.05 ? '#' : '.'; }
  if ((cx === 0 && cy === 0) || Math.abs(cy) <= 0 && Math.abs(ly - IS_CH / 2) < 3) return '.';
  if (wNoise(wx * 0.5 + 1300, wy * 0.5 + 1300) < 0.27) return '~';
  if (wNoise(wx * 1.1 + 1700, wy * 1.1 + 1700) > 0.72) return '#';
  if (wHash(wx, wy, 17) < 0.05) return 'b';
  return '.';
}
/* нові ресурси */
Object.assign(RES_ICON, { coal: '⚫', oil: '🛢️', rubber: '🟤', banana: '🍌', ice: '🧊', obsid: '🟣', cloth: '🧶', pearl: '🦪', bone: '🦴' });
Object.assign(RES_NAME, { coal: 'Вугілля', oil: 'Нафта', rubber: 'Каучук', banana: 'Банани', ice: 'Лід', obsid: 'Обсидіан', cloth: 'Тканина', pearl: 'Перли', bone: 'Кістки' });
Object.assign(RES, {
  palm: { hp: 1400, r: 0.45, give: { wood: 2, banana: 2 }, emo: '🌴' }, rubber: { hp: 1600, r: 0.45, give: { wood: 1, rubber: 2 }, emo: '🌳' },
  cotton: { hp: 500, r: 0.38, give: { cloth: 2 }, emo: '🌼' }, tar: { hp: 900, r: 0.42, give: { oil: 1 }, emo: '🛢️' },
  ice: { hp: 2200, r: 0.46, give: { ice: 2 }, rock: '#bfe8ff' }, obsid: { hp: 7000, r: 0.46, give: { obsid: 1 }, rock: '#3a1a4a' },
  coal: { hp: 3000, r: 0.46, give: { coal: 2, stone: 1 }, rock: '#2a2a30' },
});
const _drawResIS = drawRes;
drawRes = function (ctx, e, x, y, ts) {
  const D = RES[e.res];
  if (D && D.emo) { ctx.fillStyle = 'rgba(0,0,0,0.22)'; ellPath(ctx, x, y + ts * 0.3, ts * 0.42, ts * 0.13); ctx.fill(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = Math.round(ts * (e.flash > 0 ? 1.15 : 1.05)) + 'px serif'; ctx.fillText(D.emo, x, y - ts * 0.3); if (e.flash > 0) e.flash -= 0.016; return; }
  if (D && D.rock) {
    const s = ts * (e.flash > 0 ? 1.06 : 1); ctx.fillStyle = 'rgba(0,0,0,0.22)'; ellPath(ctx, x, y + ts * 0.3, ts * 0.45, ts * 0.14); ctx.fill();
    ctx.lineWidth = ts * 0.05; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(x - s * 0.45, y + s * 0.25); ctx.lineTo(x - s * 0.38, y - s * 0.3); ctx.lineTo(x - s * 0.05, y - s * 0.5); ctx.lineTo(x + s * 0.35, y - s * 0.35); ctx.lineTo(x + s * 0.47, y + s * 0.25); ctx.closePath(); ctx.fillStyle = D.rock; ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; for (const [a, b] of [[-0.15, -0.2], [0.12, -0.05], [-0.05, 0.08]]) { circPath(ctx, x + a * s, y + b * s, s * 0.05); ctx.fill(); }
    if (e.flash > 0) e.flash -= 0.016; return;
  }
  return _drawResIS(ctx, e, x, y, ts);
};
THEMES.isles = Object.assign({}, THEMES.meadow, { border: '#1a5ab0' });
THEMES.iscastle = Object.assign({}, THEMES.meadow, { floorA: '#a8a8b4', floorB: '#9c9caa', wallTop: '#c9c9d4', wallSide: '#8a8a99', wallDark: '#4a4a58', deco: '#bcbcc8' });
THEMES.isjungle = Object.assign({}, THEMES.meadow, { floorA: '#5aa83a', floorB: '#4f9c32', bushA: '#1f7a2e', bushB: '#16602a', wallTop: '#7a6a4a', wallSide: '#5a4a2a', wallDark: '#2a2214' });
THEMES.isvolcano = Object.assign({}, THEMES.meadow, { floorA: '#5a3a32', floorB: '#4f322b', water: '#ff5a1a', waterHi: '#ffd04a', wallTop: '#3a2a2a', wallSide: '#2a1a1a', wallDark: '#120808', bushA: '#4a2a1a', bushB: '#3a1a10', deco: '#6a4a40' });
THEMES.ismount = Object.assign({}, THEMES.meadow, { floorA: '#9aa08a', floorB: '#8e947e', wallTop: '#b4b8c4', wallSide: '#7a808e', wallDark: '#3a3e4a' });
THEMES.isvillage = Object.assign({}, THEMES.meadow, { floorA: '#a8c86a', floorB: '#9cbc60' });
function isTheme(I) { if (I.dark) return 'isdark'; if (I.under) return 'iscave'; if (isCastle(I.cx, I.cy)) return 'iscastle'; if (isVillage(I.cx, I.cy)) return 'isvillage'; const b = isBiome(I.cx, I.cy); return { meadow: 'isles', forest: 'forest', jungle: 'isjungle', desert: 'desert', snow: THEMES.snow ? 'snow' : 'isles', swamp: THEMES.swamp ? 'swamp' : 'isles', volcano: 'isvolcano', mountain: 'ismount' }[b] || 'isles'; }
THEMES.iscave = { floorA: '#4a3f38', floorB: '#433832', wallTop: '#7a6a5a', wallSide: '#5a4a3c', wallDark: '#2a221c', bushA: '#3a4a2a', bushB: '#2e3a22', water: '#1a3a5a', waterHi: '#5a8ab0', border: '#120e0a', deco: '#5a4a40', style: 'crate' };
/* ---- човни, мечі, рецепти ---- */
const IS_BOATS = [
  { id: 'raft', name: 'Пліт', spd: 0.8, len: 0.9, col: '#b07a3a', cost: { wood: 20 } },
  { id: 'canoe', name: 'Каное', spd: 1.0, len: 1.0, col: '#c9783a', cost: { wood: 35, rubber: 4 } },
  { id: 'row', name: 'Човен на веслах', spd: 1.1, len: 1.1, col: '#8a5a2a', cost: { wood: 50, iron: 5 } },
  { id: 'sail', name: 'Вітрильник', spd: 1.3, len: 1.2, col: '#7a4a24', sail: '#f4efe2', cost: { wood: 70, cloth: 10, iron: 8 } },
  { id: 'fish', name: 'Рибальський човен', spd: 1.2, len: 1.25, col: '#2a6ab0', cabin: '#f4efe2', cost: { wood: 60, iron: 15, rubber: 6 } },
  { id: 'speed', name: 'Катер', spd: 1.8, len: 1.2, col: '#ff4867', cabin: '#ffffff', cost: { iron: 40, rubber: 15, oil: 8 } },
  { id: 'cat', name: 'Катамаран', spd: 1.5, len: 1.4, col: '#38b6ff', sail: '#ffe46b', twin: true, cost: { wood: 80, cloth: 20, iron: 20 } },
  { id: 'yacht', name: 'Яхта', spd: 1.7, len: 1.6, col: '#ffffff', cabin: '#38b6ff', sail: '#ffffff', cost: { iron: 60, gold: 15, cloth: 25, oil: 10 } },
  { id: 'pirate', name: 'Піратський корабель', spd: 1.5, len: 1.9, col: '#4a2a14', sail: '#1a1a1a', guns: true, cost: { wood: 150, iron: 50, cloth: 30, gold: 10 } },
  { id: 'liner', name: 'Лайнер', spd: 2.2, len: 2.8, col: '#1a2a4a', cabin: '#ffffff', chim: true, liner: true, cost: null },
];
const IS_LINER = [{ wood: 120, iron: 40 }, { iron: 80, stone: 60 }, { gold: 30, cloth: 30 }, { oil: 20, rubber: 20 }, { crystal: 10, gold: 30, obsid: 5 }];
const IS_SWORDS = [
  { name: 'Без меча', dmg: 0 }, { name: 'Дерев’яний меч', dmg: 900, cost: { wood: 15 } }, { name: 'Кам’яний меч', dmg: 1400, cost: { wood: 10, stone: 20 } },
  { name: 'Залізний меч', dmg: 2100, cost: { iron: 20, wood: 10 } }, { name: 'Золотий меч', dmg: 3000, cost: { gold: 20, iron: 10 } },
  { name: 'Кришталевий меч', dmg: 4200, cost: { crystal: 12, gold: 10 } }, { name: 'Обсидіановий меч', dmg: 6000, cost: { obsid: 10, crystal: 10 } },
];
function isSave() { if (!S.isl) S.isl = { sword: 0, jet: false, fuel: 0, boats: S.sailor ? { raft: 1 } : {}, boat: S.sailor ? 'raft' : null, dock: null, liner: 0, chests: {}, lords: 0, caves: 0 }; return S.isl; }
function isBag() { const I = wSave().inv; let n = 0; for (const k in I) n += I[k] || 0; return n; }
function isGive(o, mul) { const I = wSave().inv, cap = wCap(); const out = []; for (const k in o) { const v = Math.round(o[k] * (mul || 1)); const add = Math.max(0, Math.min(v, cap - isBag())); if (add <= 0) { toast('🎒 ' + 'Рюкзак повний!', 'bad'); break; } I[k] = (I[k] || 0) + add; out.push(RES_ICON[k] + '+' + add); } return out.join(' '); }
/* ---- генерація світу ---- */
function isBiome(cx, cy) {
  if (Math.abs(cx) + Math.abs(cy) <= 0) return 'meadow';
  const t = wNoise(cx * 2.9 + 300, cy * 2.9 + 300), m = wNoise(cx * 2.5 + 700, cy * 2.5 + 700), v = wHash(cx, cy, 51);
  if (v < 0.05) return 'volcano';
  if (t < 0.3) return 'snow'; if (t > 0.7) return 'desert';
  if (m > 0.66) return 'jungle'; if (m < 0.3) return 'swamp';
  if (v > 0.86) return 'mountain'; if (m > 0.5) return 'forest'; return 'meadow';
}
/* замок займає 5 чанків хрестом: центр — фортеця, по боках — крила */
function isCastle(cx, cy) {
  for (const [dx, dy, part] of [[0, 0, 'keep'], [-1, 0, 'e'], [1, 0, 'w'], [0, -1, 's'], [0, 1, 'n']]) {
    const kx = cx + dx, ky = cy + dy;
    if (((kx - 3) % 7 + 7) % 7 === 0 && ((ky - 1) % 7 + 7) % 7 === 0 && ((kx === 3 && ky === 1) || wHash(kx, ky, 61) < 0.75)) return { part, kx, ky };
  }
  return null;
}
function isVillage(cx, cy) { if (isCastle(cx, cy) || (cx === 0 && cy === 0) || (cx === IS_PORTAL.cx && cy === IS_PORTAL.cy)) return false; if (cx === -2 && cy === 0) return true; const b = isBiome(cx, cy); return b !== 'volcano' && b !== 'mountain' && wHash(cx, cy, 71) < 0.1; }
function isLand(wx, wy) {
  const cx = Math.floor(wx / IS_CW), cy = Math.floor(wy / IS_CH);
  if (isCastle(cx, cy) || isVillage(cx, cy) || (cx === IS_PORTAL.cx && cy === IS_PORTAL.cy)) return true;
  const dc = Math.hypot(wx - IS_CW / 2, wy - IS_CH / 2);
  const n = wNoise(wx * 0.55, wy * 0.55) * 0.7 + wNoise(wx * 1.6 + 50, wy * 1.6 + 50) * 0.3;
  return n > 0.5 - Math.max(0, 0.3 - dc / 70);
}
function isCaveHere(cx, cy) { if (isCastle(cx, cy) || isVillage(cx, cy) || (cx === 0 && cy === 0)) return null; if (wHash(cx, cy, 81) > 0.28) return null; for (let i = 0; i < 20; i++) { const lx = 4 + Math.floor(wHash(cx, cy, 82 + i) * (IS_CW - 8)), ly = 4 + Math.floor(wHash(cx, cy, 120 + i) * (IS_CH - 8)); const wx = cx * IS_CW + lx, wy = cy * IS_CH + ly; if (isLand(wx, wy) && isLand(wx + 1, wy) && isLand(wx, wy + 1) && isLand(wx - 1, wy)) return { wx, wy }; } return null; }
function isCastleChar(C, lx, ly) {
  const W = IS_CW, H = IS_CH, mx = W / 2, my = H / 2, part = C.part;
  const gateX = Math.abs(lx - mx + 0.5) < 2.5, gateY = Math.abs(ly - my + 0.5) < 2;
  const open = { keep: { l: 1, r: 1, t: 1, b: 1 }, e: { r: 1, l: 1 }, w: { l: 1, r: 1 }, s: { b: 1, t: 1 }, n: { t: 1, b: 1 } }[part];
  if (lx === 0) return open.l && gateY ? '.' : '#'; if (lx === W - 1) return open.r && gateY ? '.' : '#';
  if (ly === 0) return open.t && gateX ? '.' : '#'; if (ly === H - 1) return open.b && gateX ? '.' : '#';
  if ((lx <= 3 || lx >= W - 4) && (ly <= 3 || ly >= H - 4) && !(lx === 3 || lx === W - 4 || ly === 3 || ly === H - 4)) return '#';
  if (part === 'keep') { const ring = (lx === 7 || lx === W - 8) && ly >= 6 && ly <= H - 7 || (ly === 6 || ly === H - 7) && lx >= 7 && lx <= W - 8; if (ring && !gateX && !gateY) return '#'; if ((lx === mx - 3 || lx === mx + 2) && (ly === my - 2 || ly === my + 1)) return '#'; return '.'; }
  /* крила: довгі стіни-коридори й кімнати по боках */
  if (part === 'e' || part === 'w') { if ((ly === 7 || ly === H - 8) && lx >= 4 && lx <= W - 5 && lx !== 9 && lx !== W - 10 && !gateX) return '#'; if ((lx === 16) && (ly < 7 || ly > H - 8) && ly > 3 && ly < H - 4) return '#'; }
  else { if ((lx === 9 || lx === W - 10) && ly >= 4 && ly <= H - 5 && ly !== 7 && ly !== H - 8 && !gateY) return '#'; if (ly === 12 && (lx < 9 || lx > W - 10) && lx > 3 && lx < W - 4) return '#'; }
  return '.';
}
function isVillageChar(cx, cy, lx, ly, houses) {
  for (const h of houses) { if (lx >= h.x && lx < h.x + h.w && ly >= h.y && ly < h.y + h.h) { const edge = lx === h.x || lx === h.x + h.w - 1 || ly === h.y || ly === h.y + h.h - 1; const door = ly === h.y + h.h - 1 && lx === h.x + Math.floor(h.w / 2); return edge && !door ? '#' : '.'; } }
  return '.';
}
function isHouses(cx, cy) { const out = []; for (let i = 0; i < 6; i++) { const w = 6 + Math.floor(wHash(cx, cy, 200 + i) * 3), h = 5; const x = 2 + (i % 3) * 10 + Math.floor(wHash(cx, cy, 210 + i) * 2), y = 2 + Math.floor(i / 3) * 12 + Math.floor(wHash(cx, cy, 220 + i) * 3); out.push({ x, y, w, h }); } return out; }
function isSurfChar(wx, wy) {
  const cx = Math.floor(wx / IS_CW), cy = Math.floor(wy / IS_CH), lx = wx - cx * IS_CW, ly = wy - cy * IS_CH;
  const C = isCastle(cx, cy); if (C) return isCastleChar(C, lx, ly);
  if (isVillage(cx, cy)) return isVillageChar(cx, cy, lx, ly, isHouses(cx, cy));
  if (cx === IS_PORTAL.cx && cy === IS_PORTAL.cy && Math.hypot(lx - IS_CW / 2, ly - IS_CH / 2) < 7) return '.';
  if (!isLand(wx, wy)) return '~';
  const B = IS_BIOMES[isBiome(cx, cy)], h = wHash(wx, wy, 7);
  if (B.cliff && wNoise(wx * 0.9 + 400, wy * 0.9 + 400) > 0.66) return '#';
  if (B.lava && wNoise(wx * 0.8 + 500, wy * 0.8 + 500) > 0.68) return '~';
  if (B.puddle && wNoise(wx * 0.9 + 600, wy * 0.9 + 600) > 0.7) return '~';
  if (h < (B.bush || 0.04)) return 'b';
  return '.';
}
function isCaveChar(wx, wy) {
  const n = wNoise(wx * 0.7 + 900, wy * 0.7 + 900) * 0.65 + wNoise(wx * 1.9 + 77, wy * 1.9 + 77) * 0.35;
  if (n > 0.5) return '.';
  /* скарбниці: прямокутні зали в деяких чанках */
  const cx = Math.floor(wx / IS_CW), cy = Math.floor(wy / IS_CH), lx = wx - cx * IS_CW, ly = wy - cy * IS_CH;
  if (wHash(cx, cy, 91) < 0.35 && lx >= 10 && lx <= 21 && ly >= 8 && ly <= 15) return (lx === 10 || lx === 21 || ly === 8 || ly === 15) && !(ly === 11 || ly === 12 || lx === 15 || lx === 16) ? '#' : '.';
  return '#';
}
/* ---- збирання вікна 3×3 ---- */
function isRows(I0) {
  const I = I0 || G.isl, out = [], ox = (I.cx - 1) * IS_CW, oy = (I.cy - 1) * IS_CH;
  for (let y = 0; y < IS_CH * 3; y++) { let r = ''; for (let x = 0; x < IS_CW * 3; x++) { const wx = ox + x, wy = oy + y; let c = I.dark ? isDarkChar(wx, wy) : I.under ? isCaveChar(wx, wy) : isSurfChar(wx, wy); if (I.under && I.cave && Math.abs(wx - I.cave.wx) <= 2 && Math.abs(wy - I.cave.wy) <= 2) c = '.'; r += c; } out.push(r); }
  return out;
}
function isOrigin() { return { ox: (G.isl.cx - 1) * IS_CW, oy: (G.isl.cy - 1) * IS_CH }; }
function isZone(kind, x, y, extra) { const z = Object.assign({ kind, team: -9, owner: null, x, y, r: 0, t: 1e9, max: 1e9, heal: 0, dps: 0, tick: 99, isl: true }, extra || {}); G.zones.push(z); return z; }
function isMob(kind, x, y, lvl) {
  const M = IS_MOBS[kind], pool = BRAWLERS.filter((b) => b.rarity !== 'ultra' && !b.story && b.attack && b.attack.kind !== 'heal');
  const f = makeFighter(pool[Math.floor(wHash(Math.floor(x * 7), Math.floor(y * 7), 5) * pool.length)], { name: stTxt ? stTxt(M.name) : M.name, level: clamp(lvl, 1, MAX_LVL), team: 1, x, y, bot: true, skill: clamp(0.3 + lvl * 0.04, 0.3, 0.75) });
  f.look = Object.assign({}, f.look, { body: M.body, skin: M.skin }); f.mob = kind; f.maxHp = f.hp = Math.round(f.maxHp * M.hp); f.vis = new Array(G.teams.length).fill(true);
  if (kind === 'lord') { f.r = 0.62; f.lord = true; }
  G.fighters.push(f); return f;
}
function isFree(x, y) { return tAt(x, y) === T_FLOOR && !G.occ[y * G.w + x]; }
/* населяємо один чанк вікна (ресурси завжди, звірів і мобів — лише в нових чанках) */
function isFillChunk(gx, gy, mobs) {
  const I = G.isl, { ox, oy } = isOrigin(), cx = I.cx - 1 + gx, cy = I.cy - 1 + gy, x0 = gx * IS_CW, y0 = gy * IS_CH, sv = isSave();
  const dist = Math.abs(cx) + Math.abs(cy), lvl = I.dark ? 10 + Math.floor(dist / 2) : 1 + Math.floor(dist / 2);
  const C = !I.under && !I.dark && isCastle(cx, cy), V = !I.under && !I.dark && isVillage(cx, cy);
  const B = I.dark ? { res: { obsid: 0.03, crystal: 0.012, coal: 0.02 }, mobs: ['shade'] } : I.under ? { res: { coal: 0.035, iron: 0.03, gold: 0.014, crystal: 0.009, obsid: 0.005 } } : IS_BIOMES[isBiome(cx, cy)];
  if (!C && !V) for (let y = y0 + 1; y < y0 + IS_CH - 1; y++) for (let x = x0 + 1; x < x0 + IS_CW - 1; x++) {
    if (!isFree(x, y)) continue; const wx = ox + x, wy = oy + y, key = (I.under ? 'u' : 's') + wx + ',' + wy; if (I.gone[key]) continue;
    if (G.player && Math.abs(x + 0.5 - G.player.x) < 2 && Math.abs(y + 0.5 - G.player.y) < 2) continue;
    let h = wHash(wx, wy, I.under ? 13 : 3), kind = null; for (const k in B.res) { if (h < B.res[k]) { kind = k; break; } h -= B.res[k]; }
    if (!kind || !RES[kind]) continue; const R0 = RES[kind];
    G.objs.push({ kind: 'box', res: kind, id: UID++, team: -1, x: x + 0.5, y: y + 0.5, r: R0.r, hp: R0.hp, maxHp: R0.hp, solid: true, dead: false, flash: 0, isKey: key }); G.occ[y * G.w + x]++;
  }
  const spot = (sx, sy) => { for (let k = 0; k < 40; k++) { const x = x0 + 2 + Math.floor(wHash(cx * 31 + sx, cy * 17 + sy, 300 + k) * (IS_CW - 4)), y = y0 + 2 + Math.floor(wHash(cx * 13 + sx, cy * 29 + sy, 400 + k) * (IS_CH - 4)); if (isFree(x, y)) return { x: x + 0.5, y: y + 0.5 }; } return null; };
  /* скрині, торговці, входи до печер */
  if (C) {
    const mx = IS_CW / 2, my = IS_CH / 2, F = (lx, ly, e, sz) => I.fdecor.push({ x: x0 + lx, y: y0 + ly, e, s: sz || 0.85 });
    if (C.part === 'keep') {
      I.carpets.push({ x: x0 + mx - 1, y: y0 + my - 5, w: 2, h: IS_CH - (my - 5) - 1, c: '#a0142a' }, { x: x0 + 1, y: y0 + my - 1, w: IS_CW - 2, h: 2, c: '#a0142a' });
      I.thrones.push({ x: x0 + mx, y: y0 + my - 5 });
      for (const [lx, ly] of [[9, 8], [IS_CW - 10, 8], [9, IS_CH - 9], [IS_CW - 10, IS_CH - 9]]) F(lx, ly, '🕯️', 0.7);
      for (const lx of [10, 12, IS_CW - 13, IS_CW - 11]) F(lx, my - 5, '🛡️', 0.75);
      F(mx - 4, my + 3, '🍖', 0.7); F(mx + 3, my + 3, '🍷', 0.7); F(5, 5, '⚔️'); F(IS_CW - 6, 5, '⚔️'); F(5, IS_CH - 6, '📚'); F(IS_CW - 6, IS_CH - 6, '📚');
    } else {
      const beds = C.part === 'e' || C.part === 'w' ? [[6, 4], [8, 4], [6, IS_CH - 5], [8, IS_CH - 5], [20, 4], [22, 4]] : [[5, 5], [5, 7], [IS_CW - 6, 5], [IS_CW - 6, 7], [5, 15], [IS_CW - 6, 15]];
      beds.forEach(([lx, ly], i) => F(lx, ly, ['🛏️', '🛏️', '🪑', '🛢️', '🗄️', '🍽️'][i % 6]));
      F(mx - 3, my - 3, '🛡️'); F(mx + 2, my + 2, '⚔️'); F(mx + 2, my - 3, '🏺'); F(mx - 3, my + 2, '🕯️', 0.7);
      if (C.part === 'e' || C.part === 'w') I.carpets.push({ x: x0 + 4, y: y0 + my - 1, w: IS_CW - 8, h: 2, c: '#2a3a8a' }); else I.carpets.push({ x: x0 + mx - 1, y: y0 + 4, w: 2, h: IS_CH - 8, c: '#2a3a8a' });
    }
    const pts = C.part === 'keep' ? [[IS_CW / 2 - 3, IS_CH / 2 - 4], [IS_CW / 2 + 3, IS_CH / 2 - 4], [IS_CW / 2 - 5, IS_CH / 2 + 2]] : [[6, 6], [IS_CW - 7, IS_CH - 7]];
    pts.forEach(([lx, ly], i) => { const wx = cx * IS_CW + lx, wy = cy * IS_CH + ly, key = 'c' + wx + ',' + wy; isZone('ichest', x0 + lx + 0.5, y0 + ly + 0.5, { key, rich: C.part === 'keep' ? 3 : 2, open: !!sv.chests[key] }); });
  }
  if (V) { const hs = isHouses(cx, cy); hs.forEach((h, i) => { const fx = x0 + h.x + 1, fy = y0 + h.y + 1; I.decor.push({ x: fx, y: fy - 0, e: ['🛏️', '🪑', '🗄️', '🪴', '🕯️', '📚'][i % 6] }); }); isZone('itrader', x0 + IS_CW / 2 + 0.5, y0 + IS_CH / 2 + 0.5); isZone('iwell', x0 + IS_CW / 2 + 4.5, y0 + IS_CH / 2 + 0.5); }
  if (I.dark) {
    if (cx === 0 && cy === 0) isZone('iportal2', x0 + IS_CW / 2 + 0.5, y0 + IS_CH / 2 + 0.5);
    if (cx === IS_LAIR.cx && cy === IS_LAIR.cy && mobs && !sv.voidWin) { const b = isMob('voidb', x0 + IS_CW / 2 + 0.5, y0 + IS_CH / 2 + 0.5, 15); b.look = Object.assign({}, HORROR_LOOK); b.r = 0.75; b.voidBoss = true; b.name = stTxt('Чорний з полігону'); }
    if (cx === IS_LAIR.cx && cy === IS_LAIR.cy && sv.voidWin) isZone('iportal2', x0 + IS_CW / 2 + 0.5, y0 + IS_CH / 2 + 0.5);
  }
  else if (!I.under) { const cv = isCaveHere(cx, cy); if (cv) isZone('icave', cv.wx - ox + 0.5, cv.wy - oy + 0.5, { wx: cv.wx, wy: cv.wy }); if (cx === IS_PORTAL.cx && cy === IS_PORTAL.cy) isZone('iportal', x0 + IS_CW / 2 + 0.5, y0 + IS_CH / 2 + 0.5); }
  else { if (wHash(cx, cy, 91) < 0.35) { const wx = cx * IS_CW + 15, wy = cy * IS_CH + 11, key = 'u' + wx + ',' + wy; isZone('ichest', x0 + 15.5, y0 + 11.5, { key, rich: 2, open: !!sv.chests[key], spark: true }); } for (let k = 0; k < 3; k++) { const s = spot(k, 9); if (s && wHash(cx, cy, 500 + k) < 0.3) { const wx = Math.floor(s.x) + ox, wy = Math.floor(s.y) + oy, key = 'g' + wx + ',' + wy; if (!sv.chests[key]) isZone('igem', s.x, s.y, { key }); } } }
  if (!mobs) return;
  /* мешканці */
  if (C) { const n = C.part === 'keep' ? 4 : 3; for (let i = 0; i < n; i++) { const s = spot(i, 1); if (s) isMob('knight', s.x, s.y, lvl + 3); } if (C.part === 'keep' && !sv.chests['lord' + C.kx + ',' + C.ky]) { const L = isMob('lord', x0 + IS_CW / 2 + 0.5, y0 + IS_CH / 2 + 0.5, lvl + 6); L.lordKey = 'lord' + C.kx + ',' + C.ky; } return; }
  if (V) return;
  const mobsList = I.under ? ['skel', 'spider', 'bat'] : B.mobs;
  const nm = I.dark ? (cx === 0 && cy === 0 ? 0 : 2 + Math.floor(wHash(cx, cy, 35) * 3)) : I.under ? 2 + Math.floor(wHash(cx, cy, 33) * 3) : Math.floor(wHash(cx, cy, 34) * 2.6);
  for (let i = 0; i < nm && mobsList && mobsList.length; i++) { if (Math.abs(cx) + Math.abs(cy) <= 1 && !I.under) break; const s = spot(i, 2); if (s && Math.hypot(s.x - G.player.x, s.y - G.player.y) > 7) isMob(mobsList[i % mobsList.length], s.x, s.y, lvl); }
  if (!I.under && !I.dark && B.animals && B.animals.length && typeof spawnAnimal === 'function') for (let i = 0; i < 2; i++) { const s = spot(i, 3); if (s) { const a = spawnAnimal(B.animals[i % B.animals.length], s.x, s.y); a.isAnimal = true; } }
}
function isBuild(keepMobs) {
  const I = G.isl, rows = isRows();
  const pm = parseMap({ full: rows }); G.pm = pm; G.tiles = pm.tiles; G.w = pm.w; G.h = pm.h; G.occ = new Uint8Array(pm.w * pm.h);
  G.rubble = []; G.projs = []; G.pickups = [];
  G.objs = G.objs.filter((o) => !o.res);
  G.zones = G.zones.filter((z) => !z.isl);
  I.decor = []; I.fdecor = []; I.carpets = []; I.thrones = [];
  G.map = Object.assign({}, G.map, { theme: isTheme(I) }); G.theme = THEMES[G.map.theme];
  for (let gy = 0; gy < 3; gy++) for (let gx = 0; gx < 3; gx++) isFillChunk(gx, gy, !keepMobs || !keepMobs[gx + ',' + gy]);
  /* збудоване гравцем */
  const { ox, oy } = isOrigin(), sv = isSave();
  if (!I.under && !I.dark && sv.dock) { const x = sv.dock.wx - ox, y = sv.dock.wy - oy; if (x > 0 && y > 0 && x < G.w && y < G.h) isZone('idock', x + 0.5, y + 0.5); }
  for (const b of I.builds) { if (!!b.under !== !!I.under || I.dark) continue; const x = b.wx - ox, y = b.wy - oy; if (x < 0 || y < 0 || x >= G.w || y >= G.h) continue; if (b.k === 'wall') { G.tiles[y * G.w + x] = T_WALL; } else isZone(b.k === 'torch' ? 'itorch' : 'ifire', x + 0.5, y + 0.5); }
  if (I.under && I.cave) isZone('iladder', I.cave.wx - ox + 0.5, I.cave.wy - oy + 0.5);
  G.mapVer++;
}
/* перехід у сусідній чанк: зсуваємо все й добудовуємо */
function isShift(dcx, dcy) {
  const I = G.isl, dx = dcx * IS_CW, dy = dcy * IS_CH;
  I.cx += dcx; I.cy += dcy;
  const keep = {};
  for (let gy = 0; gy < 3; gy++) for (let gx = 0; gx < 3; gx++) { const ogx = gx + dcx, ogy = gy + dcy; if (ogx >= 0 && ogx < 3 && ogy >= 0 && ogy < 3) keep[gx + ',' + gy] = 1; }
  const W = IS_CW * 3, H = IS_CH * 3;
  G.fighters = G.fighters.filter((f) => { if (f.isPlayer) return true; f.x -= dx; f.y -= dy; if (f.spawn) { f.spawn.x -= dx; f.spawn.y -= dy; } return f.x > 0.5 && f.y > 0.5 && f.x < W - 0.5 && f.y < H - 0.5; });
  const p = G.player; p.x -= dx; p.y -= dy; if (p.spawn) { p.spawn.x -= dx; p.spawn.y -= dy; } if (p.leap) { p.leap.sx -= dx; p.leap.tx -= dx; p.leap.sy -= dy; p.leap.ty -= dy; }
  G.cam.x -= dx; G.cam.y -= dy;
  for (const z of G.zones) if (!z.isl) { z.x -= dx; z.y -= dy; }
  isBuild(keep);
  const sv = wSave(), k = I.cx + ',' + I.cy; sv.seen = sv.seen || {}; if (!sv.seen[k]) { sv.seen[k] = 1; sv.lands = (sv.lands || 0) + 1; }
  const C = !I.under && !I.dark && isCastle(I.cx, I.cy), V = !I.under && !I.dark && isVillage(I.cx, I.cy);
  const nm = I.dark ? 'Темний світ' : I.under ? 'Печера' : C ? 'Замок' : V ? 'Село' : IS_BIOMES[isBiome(I.cx, I.cy)].name;
  if (nm !== I.lastName) { I.lastName = nm; setBanner(stTxt(nm), 'info', 1.2); }
  saveSoon();
}
/* ---- запуск ---- */
ACT.wildGo = function () {
  closeModal(); const rows = isRows({ cx: 0, cy: 0, under: false, cave: null }); { const y = IS_CH * 1.5, x = IS_CW * 1.5; rows[y] = rows[y].slice(0, x) + '1' + rows[y].slice(x + 1); } MAPS.isles = { mode: 'training', name: 'Дикий світ', theme: 'isles', full: rows };
  UI.islNext = true; S.trainSide = 'bottom'; UI.launch('training', false);
};
const _startMatchIS = startMatch;
startMatch = function (cfg) {
  const isl = cfg && cfg.modeId === 'training' && UI.islNext;
  if (isl) { UI.islNext = false; cfg.mapId = 'isles'; cfg.customMap = true; }
  const r = _startMatchIS(cfg);
  if (isl && G) {
    G.custom = false; G.horror = null; G.fighters = G.fighters.filter((f) => f.isPlayer);
    const sv = isSave();
    G.isl = { cx: 0, cy: 0, under: false, cave: null, gone: {}, decor: [], builds: (sv.builds || []).slice(), boat: false, fly: false, t: 0, lastName: 'Луки' };
    const p = G.player; p.x = IS_CW * 1.5; p.y = IS_CH * 1.5;
    isBuild(null);
    if (tileAt(p.x, p.y) !== T_FLOOR) { const s = freeSpotNear(p.x, p.y); p.x = s.x; p.y = s.y; }
    p.spawn = { x: p.x, y: p.y }; G.cam.x = p.x; G.cam.y = p.y;
    isWeapon();
    setBanner(stTxt('ДИКИЙ СВІТ'), 'info', 1.6);
    setTimeout(isHud, 60);
  }
  return r;
};
function isWeapon() {
  const p = G.player, Wd = wSave(), sv = isSave(), pk = PICKS[Wd.pick], sw = IS_SWORDS[sv.sword];
  const dmg = Math.max(pk.dmg, sw.dmg);
  p.def = Object.assign({}, p.def, { attack: { name: sw.dmg ? sw.name : pk.name, desc: '', kind: 'melee', range: sw.dmg ? 1.8 : 1.5, arc: 1.8, dmg, sph: 0.2, sfx: 'punch' }, super: { name: 'Могутній удар', desc: '', kind: 'melee', range: 2.6, arc: 3.6, dmg: dmg * 3, sph: 0, sfx: 'slam' } });
  p.reload = 0.42; p.isPick = pk.dmg; p.isDmg = dmg;
}
/* меч б’є мобів сильніше, а кірка рубає дерево й камінь */
const _dealIS = dealDamage;
dealDamage = function (t, amount, src, o) {
  if (G && G.isl && t) {
    if (t.res && src === G.player && G.player.isDmg) amount *= G.player.isPick / G.player.isDmg;
    if (t.isPlayer && src && (src.mob || src.isAnimal || src.animal)) amount *= 0.5;
  }
  return _dealIS(t, amount, src, o);
};
const _killIS = kill;
kill = function (t, src) {
  if (G && G.isl && t && t.res) {
    t.dead = true; t.hp = 0; const i = Math.floor(t.y) * G.w + Math.floor(t.x); if (G.occ[i] > 0) G.occ[i]--;
    if (t.isKey) G.isl.gone[t.isKey] = 1;
    const g = isGive(RES[t.res].give);
    burstFx(t.x, t.y, 12, '#c9b07a', { smax: 4, life: 0.6, sizeMax: 0.14, g: 12 }); Sound.play('break', 0.7);
    if (g) toast(g, 'good'); saveSoon(); return;
  }
  const r = _killIS(t, src);
  if (G && G.isl && t && t.kind === 'fighter' && !t.isPlayer) {
    t.respawnT = 0;
    if (t.mob) { const M = t.mob; const loot = M === 'lord' ? { gold: 25, crystal: 8, obsid: 4 } : M === 'knight' ? { iron: 4, gold: 2 } : M === 'imp' ? { coal: 2, obsid: 1 } : M === 'yeti' ? { ice: 3, meat: 2 } : M === 'skel' ? { bone: 3 } : M === 'spider' ? { cloth: 2 } : { bone: 1, meat: 1 }; const g = isGive(loot); if (g) toast('⚔️ ' + g, 'good'); }
    if (t.lordKey) { const sv = isSave(); sv.chests[t.lordKey] = 1; sv.lords = (sv.lords || 0) + 1; S.coins += 500; S.gems = (S.gems || 0) + 20; setBanner(stTxt('ЗАМОК ЗАХОПЛЕНО!'), 'good', 2.4); toast('🏰 +500 🪙 +20 💎', 'good'); Sound.play('win'); if (typeof colSync === 'function') { colSync(); if (!S.col.titles.includes('Володар замку')) S.col.titles.push('Володар замку'); } }
    if (t.isAnimal && !t.mob) { const g = isGive({ meat: 2 }); if (g) toast(g, 'good'); }
    saveSoon();
  }
  return r;
};
/* ---- рух: човен, джетпак ---- */
let IS_PASS = 0; /* 1 — вода дозволена (човен), 2 — усе дозволено (джетпак) */
const _blocksIS = blocksMove;
blocksMove = function (tx, ty) { if (IS_PASS) { const t = tAt(tx, ty); if (t === -1) return true; if (IS_PASS === 2) return false; if (t === T_WATER) return false; } return _blocksIS(tx, ty); };
const _moveIS = moveCollide;
moveCollide = function (e, dx, dy) { if (G && G.isl && e === G.player) { IS_PASS = G.isl.fly ? 2 : isSave().boat ? 1 : 0; } try { return _moveIS(e, dx, dy); } finally { IS_PASS = 0; } };
const _unstickIS = unstick;
unstick = function (f) { if (G && G.isl && f === G.player && (G.isl.fly || (isSave().boat && tileAt(f.x, f.y) === T_WATER))) return; return _unstickIS(f); };
const _collObjsIS = collideObjs;
collideObjs = function (e) { if (G && G.isl && e === G.player && G.isl.fly) return; return _collObjsIS(e); };
const _speedIS = speedOf;
speedOf = function (f) {
  let s = _speedIS(f);
  if (G && G.isl && f === G.player) { if (G.isl.fly) s *= 1.8; else if (tileAt(f.x, f.y) === T_WATER) { const b = IS_BOATS.find((x) => x.id === isSave().boat); s *= b ? b.spd : 1; } }
  return s;
};
/* ---- кожен кадр ---- */
const _stepIS = stepPlay;
stepPlay = function (dt) {
  _stepIS(dt);
  const I = G && G.isl; if (!I || G.state !== 'play' || G.paused) return;
  const p = G.player; if (!p) return; const sv = isSave();
  I.t += dt;
  if (!p.dead) {
    /* перехід між чанками */
    const gx = Math.floor(p.x / IS_CW), gy = Math.floor(p.y / IS_CH);
    if (gx !== 1 || gy !== 1) isShift(gx - 1, gy - 1);
    const t = tileAt(p.x, p.y), onW = t === T_WATER;
    I.boat = onW && !I.fly;
    /* джетпак */
    if (I.fly) { sv.fuel = Math.max(0, sv.fuel - dt); if (Math.random() < 0.6) burstFx(p.x - Math.cos(p.facing) * 0.3, p.y + 0.35, 2, Math.random() < 0.5 ? '#ff8a1a' : '#ffe46b', { smax: 1.5, life: 0.3, sizeMax: 0.08 }); if (sv.fuel <= 0) { I.fly = false; toast('🚀 ' + 'Паливо скінчилося!', 'bad'); isLand2(p); } }
    /* вода без човна — виштовхуємо на сушу */
    if (onW && !I.fly && !sv.boat) isLand2(p);
    /* лава вулкана */
    if (onW && !I.fly && !I.under && !I.dark && isBiome(I.cx - 1 + Math.floor(p.x / IS_CW), I.cy - 1 + Math.floor(p.y / IS_CH)) === 'volcano') { I.lavaT = (I.lavaT || 0) + dt; if (I.lavaT > 0.5) { I.lavaT = 0; dealDamage(p, 400, null, { gas: true }); toast('🔥 ' + 'Лава!', 'bad'); } }
    /* лайнер лікує */
    if (onW && sv.boat === 'liner' && p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + dt * 120);
    if (!onW && !I.fly && t === T_FLOOR && G.time - (p.lastHurt || -9) > 3) p.spawn = { x: p.x, y: p.y };
    /* що поруч */
    let near = null;
    for (const z of G.zones) if (z.isl && Math.hypot(z.x - p.x, z.y - p.y) < 1.2) { near = z; break; }
    if (near !== I.near) { I.near = near; if (near) isTouch(near); }
    for (const z of G.zones) if ((z.kind === 'ifire') && Math.hypot(z.x - p.x, z.y - p.y) < 1.8 && p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + dt * 150);
  }
  I.uiT = (I.uiT || 0) - dt; if (I.uiT <= 0) { I.uiT = 0.3; isHud(); }
};
function isLand2(p) { const s = freeSpotNear(p.x, p.y); p.x = s.x; p.y = s.y; }
/* ---- дотики: скрині, печери, торговець, док ---- */
function isTouch(z) {
  const sv = isSave(), p = G.player;
  if (z.kind === 'ichest') {
    if (z.open || sv.chests[z.key]) return; z.open = true; sv.chests[z.key] = 1;
    const r = z.rich || 1, loot = { gold: 4 * r, iron: 5 * r, crystal: r }; if (r >= 3) loot.obsid = 2; if (z.spark) { loot.pearl = 2; loot.crystal += 2; }
    const g = isGive(loot); S.coins += 60 * r; Sound.play('reward'); burstFx(z.x, z.y, 26, '#ffe46b', { smax: 4, life: 0.8 }); toast('✨ ' + 'Скарб!' + ' ' + g + ' +' + 60 * r + ' 🪙', 'good'); saveSoon(); return;
  }
  if (z.kind === 'igem') { if (sv.chests[z.key]) return; sv.chests[z.key] = 1; const g = isGive({ crystal: 1, gold: 2 }); z.kind = 'ignone'; burstFx(z.x, z.y, 18, '#7ff0ff', { smax: 3, life: 0.6 }); Sound.play('gem'); toast('💎 ' + g, 'good'); saveSoon(); return; }
  if (z.kind === 'icave') { isEnterCave(z); return; }
  if (z.kind === 'iportal') { isEnterDark(); return; }
  if (z.kind === 'iportal2') { isExitDark(); return; }
  if (z.kind === 'iladder') { isExitCave(); return; }
  if (z.kind === 'itrader') { isTrader(); return; }
  if (z.kind === 'iwell') { heal(p, p.maxHp, p); toast('💧 ' + 'Здоров’я відновлено', 'good'); return; }
  if (z.kind === 'idock') { isDock(); return; }
}
function isEnterCave(z) {
  const I = G.isl; I.under = true; I.cave = { wx: z.wx, wy: z.wy };
  const sv = isSave(); sv.caves = (sv.caves || 0) + 1;
  const { ox, oy } = isOrigin(); isBuild(null);
  G.fighters = G.fighters.filter((f) => f.isPlayer || f.mob === 'skel' || f.mob === 'spider' || f.mob === 'bat');
  const p = G.player; p.x = z.wx - ox + 0.5; p.y = z.wy - oy + 1.5; if (tileAt(p.x, p.y) !== T_FLOOR) isLand2(p); p.spawn = { x: p.x, y: p.y }; G.cam.x = p.x; G.cam.y = p.y;
  I.near = G.zones.find((q) => q.kind === 'iladder') || null;
  setBanner(stTxt('ПЕЧЕРА'), 'info', 1.4); Sound.play('warn'); void ox; void oy;
}
function isExitCave() {
  const I = G.isl, c = I.cave; I.under = false;
  const { ox, oy } = isOrigin(); isBuild(null);
  G.fighters = G.fighters.filter((f) => f.isPlayer || !(f.mob === 'skel' || f.mob === 'spider' || f.mob === 'bat'));
  const p = G.player; p.x = c.wx - ox + 0.5; p.y = c.wy - oy + 2.3; if (tileAt(p.x, p.y) !== T_FLOOR) isLand2(p); p.spawn = { x: p.x, y: p.y }; G.cam.x = p.x; G.cam.y = p.y;
  let best = null, bd = 1e9; for (const q of G.zones) if (q.kind === 'icave') { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; best = q; } } I.near = best; I.cave = null; /* саме та печера, з якої вийшли, — щоб одразу не затягнуло назад */
  setBanner(stTxt('НА ПОВЕРХНІ'), 'info', 1.2);
}
/* ---- торговець у селі ---- */
const IS_SELL = { wood: 2, stone: 3, iron: 8, gold: 20, crystal: 40, obsid: 50, pearl: 30, banana: 3, cloth: 6, rubber: 6, oil: 10, coal: 4, ice: 3, bone: 2, meat: 4, berry: 1 };
function isTrader() {
  G.paused = true; const I = wSave().inv;
  ACT.isResume = () => { closeModal(); if (G) G.paused = false; };
  ACT.isSell = (k) => { const n = I[k] || 0; if (!n) return; S.coins += n * IS_SELL[k]; I[k] = 0; Sound.play('coin'); saveSoon(); closeModal(); isTrader(); };
  ACT.isBuyOil = () => { if (S.coins < 60) { toast('Не вистачає монет', 'bad'); return; } S.coins -= 60; isGive({ oil: 3 }); Sound.play('coin'); saveSoon(); closeModal(); isTrader(); };
  const acts = Object.keys(IS_SELL).filter((k) => I[k] > 0).slice(0, 8).map((k) => ({ label: RES_ICON[k] + '×' + I[k] + ' → ' + I[k] * IS_SELL[k] + ' 🪙', c: 'green', act: 'isSell', arg: k }));
  openModal({ title: '🧑‍🌾 ' + 'Торговець села', cls: 'wide isgrid', body: '<p>' + 'Продам тобі нафту для джетпака й куплю зайве з рюкзака.' + '</p><p class="muted">🪙 ' + fmt(S.coins) + '</p>', onClose: () => { if (G) G.paused = false; }, actions: acts.concat([{ label: '🛢️×3 · 60 🪙', c: 'yellow', act: 'isBuyOil' }, { label: 'Бувай!', c: 'blue', act: 'isResume' }]) });
}
/* ---- док: човни й лайнер ---- */
function isDock() {
  G.paused = true; const sv = isSave(), I = wSave().inv;
  const can = (c) => c && Object.keys(c).every((k) => (I[k] || 0) >= c[k]);
  ACT.isResume = () => { closeModal(); if (G) G.paused = false; };
  ACT.isBoat = (id) => { const b = IS_BOATS.find((x) => x.id === id); if (sv.boats[id]) { sv.boat = id; toast('⛵ ' + stTxt(b.name), 'good'); } else if (b.cost && wPay(b.cost)) { sv.boats[id] = 1; sv.boat = id; Sound.play('win'); toast('⛵ ' + 'Збудовано:' + ' ' + stTxt(b.name), 'good'); } else { toast('Не вистачає ресурсів', 'bad'); return; } saveSoon(); closeModal(); isDock(); };
  ACT.isLiner = () => { const st = IS_LINER[sv.liner]; if (!st) return; if (!wPay(st)) { toast('Не вистачає ресурсів', 'bad'); return; } sv.liner++; Sound.play('upgrade'); if (sv.liner >= IS_LINER.length) { sv.boats.liner = 1; sv.boat = 'liner'; setBanner(stTxt('ЛАЙНЕР ГОТОВИЙ!'), 'good', 2.4); Sound.play('win'); } saveSoon(); closeModal(); isDock(); };
  const rows = IS_BOATS.filter((b) => !b.liner).map((b) => ({ label: (sv.boat === b.id ? '✅ ' : sv.boats[b.id] ? '⛵ ' : '🔨 ') + stTxt(b.name) + (sv.boats[b.id] ? '' : ' · ' + costTxt(b.cost)), c: sv.boats[b.id] ? (sv.boat === b.id ? 'yellow' : 'blue') : can(b.cost) ? 'green' : 'dark', act: 'isBoat', arg: b.id }));
  const st = IS_LINER[sv.liner];
  if (sv.boats.liner) rows.push({ label: (sv.boat === 'liner' ? '✅ ' : '🚢 ') + stTxt('Лайнер'), c: sv.boat === 'liner' ? 'yellow' : 'blue', act: 'isBoat', arg: 'liner' });
  else rows.push({ label: '🚢 ' + stTxt('Лайнер') + ' ' + sv.liner + '/' + IS_LINER.length + ' · ' + costTxt(st), c: can(st) ? 'green' : 'dark', act: 'isLiner' });
  openModal({ title: '⚓ ' + 'Док', cls: 'wide isgrid', body: '<p>' + 'Будуй човни, обирай, на якому плисти, і крок за кроком збирай величезний лайнер. На лайнері здоров’я відновлюється саме.' + '</p>', onClose: () => { if (G) G.paused = false; }, actions: rows.concat([{ label: '◀', c: 'dark', act: 'isResume' }]) });
}
/* ---- крафт ---- */
function isCraft() {
  G.paused = true; const sv = isSave(), I = wSave().inv, p = G.player;
  const can = (c) => c && Object.keys(c).every((k) => (I[k] || 0) >= c[k]);
  ACT.isResume = () => { closeModal(); if (G) G.paused = false; };
  const sw = IS_SWORDS[sv.sword + 1];
  ACT.isC = (k) => {
    const spot = { x: p.x + Math.cos(p.facing) * 1.3, y: p.y + Math.sin(p.facing) * 1.3 }, { ox, oy } = isOrigin(), wx = Math.floor(spot.x) + ox, wy = Math.floor(spot.y) + oy;
    const place = (kind) => { const b = { k: kind, wx, wy, under: G.isl.under }; G.isl.builds.push(b); sv.builds = G.isl.builds.slice(-300); isBuild(Object.fromEntries([0, 1, 2].flatMap((a) => [0, 1, 2].map((c) => [a + ',' + c, 1])))); };
    const Wd = wSave(), npk = PICKS[Wd.pick + 1], nbg = BAGS[Wd.bag + 1];
    if (k === 'pick') { if (!npk || !wPay(npk.cost)) { toast('Не вистачає ресурсів', 'bad'); return; } Wd.pick++; isWeapon(); toast('⛏️ ' + stTxt(PICKS[Wd.pick].name), 'good'); Sound.play('upgrade'); saveSoon(); closeModal(); isCraft(); return; }
    if (k === 'bag') { if (!nbg || !wPay(nbg.cost)) { toast('Не вистачає ресурсів', 'bad'); return; } Wd.bag++; toast('🎒 ' + stTxt(BAGS[Wd.bag].name), 'good'); Sound.play('upgrade'); saveSoon(); closeModal(); isCraft(); return; }
    const need = { sword: sw && sw.cost, jet: { iron: 30, gold: 10, oil: 5 }, oil: { oil: 1 }, coal: { coal: 3 }, raft: { wood: 20 }, dock: { wood: 40, stone: 20 }, fire: { wood: 5 }, torch: { wood: 2, coal: 1 }, wall: { stone: 4 } }[k];
    if (k === 'dock') { let w = false; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (tAt(Math.floor(p.x) + dx, Math.floor(p.y) + dy) === T_WATER) w = true; if (!w || G.isl.under) { toast('Док будують біля води', 'bad'); return; } }
    if ((k === 'fire' || k === 'torch' || k === 'wall') && tileAt(spot.x, spot.y) !== T_FLOOR) { toast('Тут не можна будувати', 'bad'); return; }
    if (!need || !wPay(need)) { toast('Не вистачає ресурсів', 'bad'); return; }
    if (k === 'sword') { sv.sword++; isWeapon(); toast('⚔️ ' + stTxt(IS_SWORDS[sv.sword].name), 'good'); }
    else if (k === 'jet') { sv.jet = true; sv.fuel += 40; toast('🚀 ' + 'Джетпак готовий!', 'good'); }
    else if (k === 'oil') sv.fuel += 40; else if (k === 'coal') sv.fuel += 40;
    else if (k === 'raft') { sv.boats.raft = 1; if (!sv.boat) sv.boat = 'raft'; S.sailor = true; toast('⛵ ' + 'Пліт готовий — тепер можна плисти!', 'good'); }
    else if (k === 'dock') { sv.dock = { wx: Math.floor(p.x) + ox, wy: Math.floor(p.y) + oy }; isBuild(Object.fromEntries([0, 1, 2].flatMap((a) => [0, 1, 2].map((c) => [a + ',' + c, 1])))); toast('⚓ ' + 'Док збудовано! Підійди до нього', 'good'); }
    else place(k);
    Sound.play('build'); saveSoon(); closeModal(); isCraft();
  };
  const R = (k, label, cost, extra) => ({ label: label + (cost ? ' · ' + costTxt(cost) : ''), c: can(cost) ? 'green' : 'dark', act: 'isC', arg: k, ...extra });
  const acts = [];
  if (sw) acts.push(R('sword', '⚔️ ' + stTxt(sw.name), sw.cost));
  { const Wd = wSave(), npk = PICKS[Wd.pick + 1], nbg = BAGS[Wd.bag + 1]; if (npk) acts.push(R('pick', '⛏️ ' + stTxt(npk.name), npk.cost)); if (nbg) acts.push(R('bag', '🎒 ' + stTxt(nbg.name) + ' (' + nbg.cap + ')', nbg.cost)); }
  if (!sv.jet) acts.push(R('jet', '🚀 ' + 'Джетпак', { iron: 30, gold: 10, oil: 5 })); else { acts.push(R('oil', '🛢️→⛽ +40 с', { oil: 1 })); acts.push(R('coal', '⚫→⛽ +40 с', { coal: 3 })); }
  if (!sv.boats.raft) acts.push(R('raft', '🛶 ' + 'Пліт', { wood: 20 }));
  acts.push(R('dock', '⚓ ' + 'Док (біля води)', { wood: 40, stone: 20 }), R('fire', '🔥 ' + 'Багаття', { wood: 5 }), R('torch', '🕯️ ' + 'Смолоскип', { wood: 2, coal: 1 }), R('wall', '🧱 ' + 'Стіна', { stone: 4 }));
  openModal({ title: '🛠️ ' + 'Крафт', cls: 'wide isgrid', body: '<p class="muted">⚔️ ' + stTxt(IS_SWORDS[sv.sword].name) + ' · ⛏️ ' + stTxt(PICKS[wSave().pick].name) + (sv.jet ? ' · ⛽ ' + Math.ceil(sv.fuel) + ' с' : '') + ' · 🎒 ' + isBag() + '/' + wCap() + '</p>', onClose: () => { if (G) G.paused = false; }, actions: acts.concat([{ label: '◀', c: 'dark', act: 'isResume' }]) });
}
ACT.isCraft = isCraft;
ACT.isJet = function () { const sv = isSave(), I = G && G.isl; if (!I) return; if (!sv.jet) { toast('Спершу зроби джетпак у крафті', 'bad'); return; } if (I.under) { toast('У печері не злетиш', 'bad'); return; } if (!I.fly && sv.fuel <= 0) { toast('Немає палива ⛽', 'bad'); return; } I.fly = !I.fly; if (!I.fly) { const t = tileAt(G.player.x, G.player.y); if (t === T_WALL || (t === T_WATER && !sv.boat)) isLand2(G.player); } Sound.play(I.fly ? 'rocket' : 'click'); };
ACT.isMenuExit = function () { UI.pauseBattle && UI.pauseBattle(); };
/* ---- HUD ---- */
function isHud() {
  const I = G && G.isl; if (!I || !HUD.el || UI.cur !== 'battle') return;
  let el = document.getElementById('isleUI');
  if (!el) { el = document.createElement('div'); el.id = 'isleUI'; HUD.el.appendChild(el); const lb = HUD.el.querySelector('.sc-lbl'); if (lb) lb.textContent = stTxt('ДИКИЙ СВІТ'); el.addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-isa]'); if (!b) return; e.preventDefault(); e.stopPropagation(); Sound.play('click'); const f = ACT[b.dataset.isa]; if (f) setTimeout(f, 160); /* чекаємо, поки мине «клік» від пальця, інакше він одразу закриє вікно */ }, true); }
  const sv = isSave(), Inv = wSave().inv;
  const inv = Object.keys(RES_ICON).filter((k) => Inv[k] > 0).map((k) => '<span>' + RES_ICON[k] + Inv[k] + '</span>').join('');
  const C = !I.under && isCastle(I.cx, I.cy), V = !I.under && isVillage(I.cx, I.cy);
  const where = I.dark ? '👁️ ' + stTxt('Темний світ') : I.under ? '🕳️ ' + stTxt('Печера') : C ? '🏰 ' + stTxt('Замок') : V ? '🏘️ ' + stTxt('Село') : '🗺️ ' + stTxt(IS_BIOMES[isBiome(I.cx, I.cy)].name);
  const html = '<div class="is-top"><b class="o2">' + where + ' · ' + I.cx + ' : ' + I.cy + '</b><small class="o2">' + (I.fly ? '🚀 ⛽' + Math.ceil(sv.fuel) + ' с · ' : '') + (I.boat ? '⛵ ' + stTxt((IS_BOATS.find((b) => b.id === sv.boat) || {}).name || '') + ' · ' : '') + '🎒 ' + isBag() + '/' + wCap() + '</small></div><div class="is-inv">' + inv + '</div>' +
    '<div class="is-btns"><button class="wbtn" data-isa="isCraft">🛠️<small>' + stTxt('Крафт') + '</small></button>' + (sv.jet ? '<button class="wbtn' + (I.fly ? ' on' : '') + '" data-isa="isJet">🚀<small>⛽' + Math.ceil(sv.fuel) + '</small></button>' : '') + '</div>';
  if (el.dataset.h !== html) { el.dataset.h = html; el.innerHTML = html; }
}
/* ---- малювання: тінт біомів, замки, човен, зони ---- */
const _decIS = drawModeDecals;
drawModeDecals = function (ctx, X, Y, ts) {
  _decIS(ctx, X, Y, ts);
  const I = G && G.isl; if (!I) return;
  const c = ctx; c.save();
  for (let gy = 0; gy < 3; gy++) for (let gx = 0; gx < 3; gx++) {
    const cx = I.cx - 1 + gx, cy = I.cy - 1 + gy, x0 = X(gx * IS_CW), y0 = Y(gy * IS_CH), w = IS_CW * ts, h = IS_CH * ts;
    if (x0 > R.W || y0 > R.H || x0 + w < 0 || y0 + h < 0) continue;
    if (I.under) continue;
    const C = isCastle(cx, cy), V = isVillage(cx, cy);
    const tint = gx === 1 && gy === 1 ? null : C ? 'rgba(120,120,140,0.42)' : V ? 'rgba(200,170,110,0.25)' : IS_BIOMES[isBiome(cx, cy)].tint;
    if (tint) { c.fillStyle = tint; c.fillRect(x0, y0, w, h); }
    if (C) { c.strokeStyle = 'rgba(255,255,255,0.08)'; c.lineWidth = 1; for (let k = 0; k < IS_CW; k += 2) { c.beginPath(); c.moveTo(x0 + k * ts, y0); c.lineTo(x0 + k * ts, y0 + h); c.stroke(); }  }
  }
  for (const k of I.carpets || []) { c.fillStyle = k.c; c.globalAlpha = 0.85; c.fillRect(X(k.x), Y(k.y), k.w * ts, k.h * ts); c.globalAlpha = 1; c.strokeStyle = '#ffc531'; c.lineWidth = ts * 0.06; c.strokeRect(X(k.x) + ts * 0.12, Y(k.y) + ts * 0.12, k.w * ts - ts * 0.24, k.h * ts - ts * 0.24); }
  for (const th of I.thrones || []) isDrawThrone(c, X(th.x), Y(th.y), ts);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const d of I.fdecor || []) { const a = X(d.x + 0.5), b = Y(d.y + 0.5); if (a < -ts || a > R.W + ts || b < -ts || b > R.H + ts) continue; c.font = Math.round(ts * d.s) + 'px serif'; c.fillText(d.e, a, b - ts * 0.1); }
  /* човен під гравцем */
  const p = G.player, sv = isSave();
  if (p && !p.dead && I.boat && sv.boat) isDrawBoat(c, IS_BOATS.find((b) => b.id === sv.boat), X(p.x), Y(p.y), ts, p);
  if (p && I.fly) { c.fillStyle = 'rgba(0,0,0,0.25)'; ellPath(c, X(p.x), Y(p.y) + ts * 0.55, ts * 0.4, ts * 0.12); c.fill(); }
  c.restore();
};
function isDrawBoat(c, B, x, y, ts, p) {
  if (!B) return; if (Math.cos(p.facing) < -0.3) p.isFlip = true; else if (Math.cos(p.facing) > 0.3) p.isFlip = false;
  const L = B.len * ts, bob = Math.sin(R.t * 3) * ts * 0.04;
  c.save(); c.translate(x, y + ts * 0.25 + bob); c.scale(p.isFlip ? -1 : 1, 1);
  c.fillStyle = 'rgba(255,255,255,0.5)'; ellPath(c, -L * 0.9, ts * 0.2, L * 0.35, ts * 0.08); c.fill();
  c.lineWidth = ts * 0.05; c.strokeStyle = INK;
  const hull = (yo) => { c.beginPath(); c.moveTo(-L, yo - ts * 0.15); c.lineTo(L * 1.05, yo - ts * 0.15); c.quadraticCurveTo(L * 0.9, yo + ts * 0.3, L * 0.55, yo + ts * 0.32); c.lineTo(-L * 0.8, yo + ts * 0.32); c.quadraticCurveTo(-L, yo + ts * 0.15, -L, yo - ts * 0.15); c.closePath(); c.fillStyle = B.col; c.fill(); c.stroke(); };
  if (B.twin) { hull(-ts * 0.12); hull(ts * 0.18); } else hull(0);
  if (B.liner) { c.fillStyle = '#ffffff'; c.fillRect(-L * 0.7, -ts * 0.75, L * 1.3, ts * 0.6); c.strokeRect(-L * 0.7, -ts * 0.75, L * 1.3, ts * 0.6); c.fillStyle = '#38b6ff'; for (let i = 0; i < 9; i++) { circPath(c, -L * 0.6 + i * L * 0.14, -ts * 0.45, ts * 0.06); c.fill(); } c.fillStyle = '#d8303c'; for (const k of [-0.2, 0.25]) { c.fillRect(L * k, -ts * 1.25, ts * 0.28, ts * 0.5); c.strokeRect(L * k, -ts * 1.25, ts * 0.28, ts * 0.5); } c.fillStyle = 'rgba(200,200,200,0.5)'; circPath(c, L * 0.3 + ts * 0.14, -ts * 1.45 - (R.t * 20 % 10), ts * 0.15); c.fill(); }
  else if (B.cabin) { c.fillStyle = B.cabin; rrPath(c, -L * 0.3, -ts * 0.6, L * 0.6, ts * 0.45, ts * 0.06); c.fill(); c.stroke(); c.fillStyle = '#38b6ff'; c.fillRect(-L * 0.2, -ts * 0.5, L * 0.4, ts * 0.15); }
  if (B.sail) { c.fillStyle = '#5a3418'; c.fillRect(-ts * 0.04, -ts * 1.5, ts * 0.08, ts * 1.35); c.fillStyle = B.sail; c.beginPath(); c.moveTo(ts * 0.06, -ts * 1.45); c.quadraticCurveTo(ts * 0.75, -ts * 0.95, ts * 0.06, -ts * 0.3); c.closePath(); c.fill(); c.stroke(); }
  if (B.guns) { c.fillStyle = '#1a1a1a'; for (const k of [-0.4, 0.1, 0.6]) { circPath(c, L * k, ts * 0.05, ts * 0.07); c.fill(); } }
  if (B.id === 'raft') { c.strokeStyle = 'rgba(0,0,0,0.35)'; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(L * i * 0.3, -ts * 0.12); c.lineTo(L * i * 0.3, ts * 0.3); c.stroke(); } }
  c.restore();
}
const _zoneIS = window.drawWildZone;
window.drawWildZone = function (ctx, z, X, Y, ts) {
  if (z.isl) {
    const x = X(z.x), y = Y(z.y), t = R.t; ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const emo = (e, s, dy) => { ctx.font = Math.round(ts * (s || 0.9)) + 'px serif'; ctx.fillText(e, x, y + (dy || 0)); };
    if (z.kind === 'ichest') { if (!z.open) { ctx.fillStyle = 'rgba(255,228,107,' + (0.25 + Math.sin(t * 4) * 0.12) + ')'; circPath(ctx, x, y, ts * 0.8); ctx.fill(); for (let i = 0; i < 4; i++) { const a = t * 2 + i * 1.57; ctx.fillStyle = '#fff'; circPath(ctx, x + Math.cos(a) * ts * 0.6, y + Math.sin(a) * ts * 0.35 - ts * 0.3, ts * 0.05); ctx.fill(); } } ctx.globalAlpha = z.open ? 0.4 : 1; emo(z.open ? '📭' : '🧰', 0.95, -Math.abs(Math.sin(t * 3)) * ts * (z.open ? 0 : 0.12)); }
    else if (z.kind === 'igem') { ctx.fillStyle = 'rgba(127,240,255,' + (0.3 + Math.sin(t * 6) * 0.15) + ')'; circPath(ctx, x, y, ts * 0.55); ctx.fill(); emo('💎', 0.7, -ts * 0.1); }
    else if (z.kind === 'icave') { ctx.fillStyle = '#120e0a'; ellPath(ctx, x, y, ts * 0.9, ts * 0.6); ctx.fill(); ctx.strokeStyle = '#5a4a3c'; ctx.lineWidth = ts * 0.12; ctx.stroke(); emo('🕳️', 0.6, -ts * 0.9); }
    else if (z.kind === 'iladder') { emo('🪜', 1.1, -ts * 0.2); ctx.fillStyle = 'rgba(255,240,200,0.18)'; circPath(ctx, x, y, ts * 1.3); ctx.fill(); }
    else if (z.kind === 'itrader') emo('🧑‍🌾', 1.1, -ts * 0.3);
    else if (z.kind === 'iwell') emo('⛲', 1.1, -ts * 0.2);
    else if (z.kind === 'idock') { ctx.fillStyle = '#8a5a2a'; ctx.fillRect(x - ts * 0.6, y - ts * 0.4, ts * 1.2, ts * 0.8); emo('⚓', 0.8, 0); }
    else if (z.kind === 'ifire') { emo('🔥', 0.9 + Math.sin(t * 9) * 0.05, -ts * 0.2); }
    else if (z.kind === 'itorch') { ctx.fillStyle = 'rgba(255,200,90,0.15)'; circPath(ctx, x, y, ts * 2); ctx.fill(); emo('🕯️', 0.8, -ts * 0.2); }
    ctx.restore(); return true;
  }
  return _zoneIS ? _zoneIS(ctx, z, X, Y, ts) : false;
};
/* меблі в селі й темрява в печері */
const _rbIS = renderBattle;
renderBattle = function (dt) {
  _rbIS(dt);
  const I = G && G.isl; if (!I) return;
  const c = R.ctx, ts = R.ts, ox = R.W / 2 - G.cam.x * ts, oy = R.H / 2 - G.cam.y * ts, wh = ts * 0.42;
  c.save(); c.setTransform(R.k, 0, 0, R.k, 0, 0); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = Math.round(ts * 0.85) + 'px serif';
  for (const d of I.decor) { const a = ox + (d.x + 0.5) * ts, b = oy + (d.y + 0.5) * ts; if (a < -ts || a > R.W + ts || b < -ts || b > R.H + ts) continue; c.fillText(d.e, a, b); }
  if (I.under) { const p = G.player, px = ox + p.x * ts, py = oy + p.y * ts; const g = c.createRadialGradient(px, py, ts * 2.5, px, py, ts * 8); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.88)'); c.fillStyle = g; c.fillRect(0, 0, R.W, R.H); }
  c.restore(); void wh;
};
/* вихід — назад у меню світу */
const _exitIS = UI.exitBattle;
UI.exitBattle = function (again) {
  if (G && G.isl) { const sv = isSave(); sv.builds = G.isl.builds.slice(-300); saveSoon(); G = null; resetInput(); closeModal(); this.overlay('result', false); this.show('wildmenu'); return; }
  return _exitIS.call(this, again);
};
/* у меню світу — нові речі */
const _wmIS = SCREENS.wildmenu;
SCREENS.wildmenu = function () {
  const h = _wmIS.call(this), sv = isSave();
  const add = '<div class="wm-stats">⚔️ ' + esc(stTxt(IS_SWORDS[sv.sword].name)) + ' · ⛵ ' + Object.keys(sv.boats).length + '/10' + (sv.jet ? ' · 🚀' : '') + ' · 🏰 ' + (sv.lords || 0) + ' · 🕳️ ' + (sv.caves || 0) + '</div>';
  return h.replace('<div class="wm-stats">', add + '<div class="wm-stats">').replace(/Добувай кіркою[^<]*/, esc(stTxt('Пливи морем між островами, шукай села з торговцями, печери зі скарбами й величезні замки з лицарями. У крафті 🛠️ роби меч, джетпак, пліт і док — у доці будуй 10 човнів і лайнер.')));
};
(function () { const st = document.createElement('style'); st.textContent = '#isleUI{position:absolute;left:calc(var(--sl,0px) + 14px);top:calc(var(--st,0px) + 92px);display:flex;flex-direction:column;gap:6px;z-index:9;pointer-events:none;max-width:440px}#isleUI .is-top{display:flex;flex-direction:column;color:#fff;font:900 18px/1.2 var(--font-body);pointer-events:none}#isleUI .is-top small{font:800 14px/1.2 var(--font-body);color:#ffe46b}#isleUI .is-inv{display:flex;flex-wrap:wrap;gap:6px;font:900 15px/1 var(--font-body);color:#fff;pointer-events:none}#isleUI .is-inv span{background:rgba(0,0,0,.4);padding:3px 6px;border-radius:8px}#isleUI .is-btns{display:flex;gap:8px;pointer-events:auto}#isleUI .wbtn{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:64px;height:58px;font-size:24px;border-radius:14px;border:3px solid #160c2c;background:linear-gradient(#5a4fc9,#3b2f9a);color:#fff}#isleUI .wbtn.on{background:linear-gradient(#ff8a1a,#d8501a)}#isleUI .wbtn small{font:800 11px/1 var(--font-body)}'; document.head.appendChild(st); })();
(function () { const st = document.createElement('style'); st.textContent = '.isgrid .mfoot{flex-wrap:wrap;justify-content:center;gap:6px;max-height:33vh;overflow-y:auto;padding-bottom:6px}.isgrid .mfoot .btn{flex:0 0 calc(50% - 6px);min-width:0;height:44px}.isgrid .mbody{max-height:70px}'; document.head.appendChild(st); })();
/* більший рюкзак: у новому світі ресурсів багато */
BAGS.forEach((b, i) => { b.cap = [120, 240, 480, 960, 9999][i] || b.cap; });

function isDrawThrone(c, x, y, ts) {
  c.save(); c.translate(x, y); c.lineWidth = ts * 0.06; c.strokeStyle = INK;
  c.fillStyle = 'rgba(0,0,0,0.3)'; ellPath(c, 0, ts * 0.7, ts * 0.9, ts * 0.22); c.fill();
  rrPath(c, -ts * 0.7, -ts * 1.5, ts * 1.4, ts * 1.6, ts * 0.2); c.fillStyle = '#ffc531'; c.fill(); c.stroke();
  for (const k of [-0.45, 0, 0.45]) { c.beginPath(); c.moveTo(ts * (k - 0.15), -ts * 1.5); c.lineTo(ts * k, -ts * 1.85); c.lineTo(ts * (k + 0.15), -ts * 1.5); c.closePath(); c.fill(); c.stroke(); }
  rrPath(c, -ts * 0.5, -ts * 1.3, ts * 1.0, ts * 1.1, ts * 0.15); c.fillStyle = '#a0142a'; c.fill(); c.stroke();
  rrPath(c, -ts * 0.85, -ts * 0.1, ts * 1.7, ts * 0.75, ts * 0.12); c.fillStyle = '#d8a020'; c.fill(); c.stroke();
  rrPath(c, -ts * 0.6, -ts * 0.15, ts * 1.2, ts * 0.4, ts * 0.1); c.fillStyle = '#c81e3a'; c.fill(); c.stroke();
  c.fillStyle = '#7ff0ff'; circPath(c, 0, -ts * 1.62, ts * 0.09); c.fill(); c.restore();
}
/* вікна в кам’яних стінах замку */
const _rbWin = renderBattle;
renderBattle = function (dt) {
  _rbWin(dt);
  const I = G && G.isl; if (!I || I.under) return;
  const c = R.ctx, ts = R.ts, ox = R.W / 2 - G.cam.x * ts, oy = R.H / 2 - G.cam.y * ts, wh = ts * 0.42;
  const x0 = Math.max(0, Math.floor(G.cam.x - R.W / ts / 2) - 1), x1 = Math.min(G.w - 1, Math.ceil(G.cam.x + R.W / ts / 2) + 1), y0 = Math.max(0, Math.floor(G.cam.y - R.H / ts / 2) - 1), y1 = Math.min(G.h - 1, Math.ceil(G.cam.y + R.H / ts / 2) + 1);
  c.save(); c.setTransform(R.k, 0, 0, R.k, 0, 0);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (tAt(x, y) !== T_WALL || tAt(x, y + 1) === T_WALL) continue;
    const cx = I.cx - 1 + Math.floor(x / IS_CW), cy = I.cy - 1 + Math.floor(y / IS_CH); if (!isCastle(cx, cy)) continue;
    const lx = x % IS_CW; if (lx % 3 !== 1) continue;
    const a = ox + x * ts, b = oy + y * ts + ts - wh; /* бічна (передня) грань стіни */
    c.fillStyle = '#2a2a3a'; rrPath(c, a + ts * 0.3, b + ts * 0.04, ts * 0.4, wh - ts * 0.1, ts * 0.14); c.fill();
    c.fillStyle = 'rgba(127,200,255,0.9)'; rrPath(c, a + ts * 0.34, b + ts * 0.07, ts * 0.32, wh - ts * 0.16, ts * 0.11); c.fill();
    c.strokeStyle = '#2a2a3a'; c.lineWidth = ts * 0.035; c.beginPath(); c.moveTo(a + ts * 0.5, b + ts * 0.07); c.lineTo(a + ts * 0.5, b + wh - ts * 0.09); c.stroke();
  }
  c.restore();
};
const _openModalIS = openModal;
openModal = function (o) { const r = _openModalIS(o); if (o && o.cls && o.cls.indexOf('isgrid') >= 0) { const f = document.querySelector('#modal .mfoot'); if (f) f.classList.add('scroller', 'y'); } return r; };

function isEnterDark() {
  const I = G.isl; if (I.dark) return; const p = G.player, { ox, oy } = isOrigin();
  I.ret = { cx: I.cx, cy: I.cy, wx: p.x + ox, wy: p.y + oy + 2 }; I.dark = true; I.fly = false; I.cx = 0; I.cy = 0;
  G.fighters = G.fighters.filter((f) => f.isPlayer); isBuild(null);
  p.x = IS_CW * 1.5 + 2.5; p.y = IS_CH * 1.5 + 0.5; p.spawn = { x: p.x, y: p.y }; G.cam.x = p.x; G.cam.y = p.y;
  I.near = G.zones.find((q) => q.kind === 'iportal2') || null; I.lastName = 'Темний світ';
  setBanner(stTxt('ТЕМНИЙ СВІТ'), 'bad', 2.2); toast(stTxt('Десь далеко на сході чекає Чорний з полігону…'), ''); Sound.play('warn'); shake(0.5, p.x, p.y);
}
function isExitDark() {
  const I = G.isl; if (!I.dark || !I.ret) return; const r = I.ret; I.dark = false; I.cx = r.cx; I.cy = r.cy;
  G.fighters = G.fighters.filter((f) => f.isPlayer); isBuild(null);
  const { ox, oy } = isOrigin(), p = G.player; p.x = r.wx - ox; p.y = r.wy - oy; if (tileAt(p.x, p.y) !== T_FLOOR) isLand2(p); p.spawn = { x: p.x, y: p.y }; G.cam.x = p.x; G.cam.y = p.y;
  I.near = G.zones.find((q) => q.kind === 'iportal') || null; I.lastName = '';
  setBanner(stTxt('НА ПОВЕРХНІ'), 'info', 1.4);
}
/* бос Темного світу: кільця куль і виклик тіней */
const _stepVoid = stepPlay;
stepPlay = function (dt) {
  _stepVoid(dt);
  const I = G && G.isl; if (!I || !I.dark || G.state !== 'play' || G.paused) return;
  const b = G.fighters.find((f) => f.voidBoss && !f.dead), p = G.player; if (!b || !p || p.dead) return;
  if (Math.hypot(b.x - p.x, b.y - p.y) > 15) return;
  I.vRing = (I.vRing == null ? 3 : I.vRing) - dt; I.vSum = (I.vSum == null ? 8 : I.vSum) - dt;
  const rage = b.hp / b.maxHp < 0.5;
  if (I.vRing <= 0) { I.vRing = rage ? 2.6 : 3.8; const n = rage ? 18 : 12, off = Math.random() * TAU; for (let i = 0; i < n; i++) makeBullet(b, b.team, b.x, b.y, off + i * TAU / n, { speed: 7, range: 16, r: 0.22, shape: 'glow', pierce: false }, 700, false, false); Sound.play('blast', 0.6); }
  if (I.vSum <= 0) { I.vSum = rage ? 9 : 13; for (let k = 0; k < (rage ? 3 : 2); k++) { const a = Math.random() * TAU, x = b.x + Math.cos(a) * 3, y = b.y + Math.sin(a) * 3; if (tileAt(x, y) === T_FLOOR) isMob('shade', x, y, 12); } toast('👁️ ' + stTxt('Чорний кличе тіней!'), 'bad'); }
  if (rage && !I.vRageSaid) { I.vRageSaid = true; setBanner(stTxt('ВІН ЛЮТУЄ!'), 'bad', 1.6); }
};
const _killVoid = kill;
kill = function (t, src) {
  const r = _killVoid(t, src);
  if (G && G.isl && t && t.voidBoss) {
    const sv = isSave(); sv.voidWin = (sv.voidWin || 0) + 1; S.coins += 3000; S.gems = (S.gems || 0) + 150;
    isGive({ obsid: 15, crystal: 20, gold: 30 });
    if (typeof colSync === 'function') { colSync(); if (!S.col.titles.includes('Переможець Темряви')) S.col.titles.push('Переможець Темряви'); }
    setBanner(stTxt('ТЕМРЯВУ ПЕРЕМОЖЕНО!'), 'good', 3); Sound.play('win'); shake(0.8, t.x, t.y);
    toast('🏆 +3000 🪙 +150 💎 · ' + stTxt('Титул «Переможець Темряви»'), 'good');
    for (const f of G.fighters) if (f.mob === 'shade' && !f.dead) { f.dead = true; burstFx(f.x, f.y, 10, '#000', { smax: 3, life: 0.5 }); }
    isZone('iportal2', t.x, t.y); saveSoon();
  }
  return r;
};
/* стрілка-компас: до порталу на поверхні й до лігва в Темному світі */
function isCompass() {
  const I = G.isl; if (I.under) return '';
  const tg = I.dark ? (isSave().voidWin ? { cx: 0, cy: 0 } : IS_LAIR) : IS_PORTAL;
  const dx = tg.cx - I.cx, dy = tg.cy - I.cy, d = Math.abs(dx) + Math.abs(dy);
  if (!d) return '<span class="is-cmp">' + (I.dark && !isSave().voidWin ? '👁️ ' + stTxt('Лігво тут!') : '🌀 ' + stTxt('Портал тут!')) + '</span>';
  const ar = ['➡️', '↘️', '⬇️', '↙️', '⬅️', '↖️', '⬆️', '↗️'][((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8];
  return '<span class="is-cmp">' + (I.dark ? '👁️ ' : '🌀 ') + ar + ' ' + d + ' ' + stTxt('чанків') + '</span>';
}
const _isHudV = isHud;
isHud = function () { _isHudV(); const el = document.getElementById('isleUI'); if (!el || !G || !G.isl) return; let c = el.querySelector('.is-cmpw'); if (!c) { c = document.createElement('div'); c.className = 'is-cmpw'; el.insertBefore(c, el.children[1] || null); } const h = isCompass(); if (c.dataset.h !== h) { c.dataset.h = h; c.innerHTML = h; } };
const _zoneVoid = window.drawWildZone;
window.drawWildZone = function (ctx, z, X, Y, ts) {
  if (z.kind === 'iportal' || z.kind === 'iportal2') {
    const x = X(z.x), y = Y(z.y), t = R.t, dark = z.kind === 'iportal'; ctx.save();
    ctx.fillStyle = dark ? 'rgba(40,0,60,0.55)' : 'rgba(127,240,255,0.35)'; circPath(ctx, x, y, ts * 1.4); ctx.fill();
    ctx.lineWidth = ts * 0.1; for (let i = 0; i < 4; i++) { ctx.strokeStyle = dark ? (i % 2 ? '#b45cff' : '#ff2a3c') : (i % 2 ? '#ffffff' : '#7ff0ff'); ctx.beginPath(); ctx.arc(x, y, ts * (0.3 + i * 0.28), t * (dark ? -2.5 : 3) + i, t * (dark ? -2.5 : 3) + i + 4.4); ctx.stroke(); }
    if (dark) { ctx.fillStyle = '#ff2a3c'; circPath(ctx, x - ts * 0.12, y - ts * 0.05, ts * 0.06); ctx.fill(); circPath(ctx, x + ts * 0.12, y - ts * 0.05, ts * 0.06); ctx.fill(); }
    ctx.restore(); return true;
  }
  return _zoneVoid ? _zoneVoid(ctx, z, X, Y, ts) : false;
};
/* Темний світ: темрява довкола, червоні очі в пітьмі */
const _rbVoid = renderBattle;
renderBattle = function (dt) {
  _rbVoid(dt);
  const I = G && G.isl; if (!I || !I.dark) return;
  const c = R.ctx, ts = R.ts, p = G.player, px = R.W / 2 + (p.x - G.cam.x) * ts, py = R.H / 2 + (p.y - G.cam.y) * ts;
  c.save(); c.setTransform(R.k, 0, 0, R.k, 0, 0);
  const g = c.createRadialGradient(px, py, ts * 3, px, py, ts * 9); g.addColorStop(0, 'rgba(10,0,20,0)'); g.addColorStop(1, 'rgba(5,0,10,0.9)'); c.fillStyle = g; c.fillRect(0, 0, R.W, R.H);
  for (let i = 0; i < 6; i++) { const ex = (Math.sin(i * 12.9 + R.t * 0.07) * 0.5 + 0.5) * R.W, ey = (Math.cos(i * 7.3 + R.t * 0.05) * 0.5 + 0.5) * R.H; if (Math.hypot(ex - px, ey - py) < ts * 6) continue; const bl = Math.sin(R.t * 2 + i * 3) > 0.85 ? 0.1 : 1; c.fillStyle = 'rgba(255,42,60,' + (0.55 * bl) + ')'; circPath(c, ex - 5, ey, 2.4); c.fill(); circPath(c, ex + 5, ey, 2.4); c.fill(); }
  c.restore();
};
(function () { const st = document.createElement('style'); st.textContent = '#isleUI .is-cmp{display:inline-block;background:rgba(40,0,60,.7);border:2px solid #b45cff;border-radius:10px;padding:3px 8px;color:#fff;font:900 15px/1.2 var(--font-body);pointer-events:none}'; document.head.appendChild(st); })();
/* профіль: іконки бійців малюємо лише тоді, коли їх видно (інакше з тисячею бійців телефон не витримує) */
const _profLazy = SCREENS.profile;
SCREENS.profile = function () { PORTRAIT_LAZY = true; let h; try { h = _profLazy.call(this); } finally { PORTRAIT_LAZY = false; } setTimeout(lazyPortraits, 0); return h; };
(function () { const st = document.createElement('style'); st.textContent = '.pf-icons{max-height:46vh;overflow-y:auto}'; document.head.appendChild(st); })();
