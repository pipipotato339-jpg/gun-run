/* ===================== ЧАСТИНА 3: «МІСТО» — ВИЖИВАННЯ РІЧАРДА ===================== */
/* Справжнє місто: вулиці з розміткою, тротуари, парк, площа з порталом, машини, ліхтарі та 16 різних будівель,
   у кожну можна зайти й обшукати. Голод, спрага, день і ніч, бійці з порталу, сусідка Соня, радіо й три якорі порталу. */
THEMES.city = Object.assign({}, THEMES.meadow, { floorA: '#4e535e', floorB: '#4a4f5a', deco: '#5a5f6a', border: '#23262e', wallTop: '#8a8f9a', wallSide: '#6a6f7a', wallDark: '#3a3d46', style: 'brick' });
const P3C = { rows: null };
const P3_XS = [6, 24, 42, 60], P3_YS = [6, 23, 40], P3_BW = 14, P3_BH = 13, P3_W = 80, P3_H = 59;
const P3_T = { /* тип: [стіна, дах, вивіска, висота фасаду, навіс] */
  home: ['#c9b08a', '#7a6a5a', '#3a6ad8', 4.4, 0], house: ['#d8a878', '#8a4a32', '#8a5a2a', 2.2, 0], market: ['#e8e4d8', '#9aa6bb', '#d8303c', 1.6, '#d8303c'], school: ['#e0b070', '#8a3a2a', '#2a6a3a', 2.4, 0], hospital: ['#f4f4f4', '#d8dce8', '#d8303c', 2.4, 0],
  cafe: ['#f0d0a0', '#6a4a3a', '#8a3df0', 1.6, '#8a3df0'], bakery: ['#ffe0b0', '#b06a22', '#b0501a', 1.6, '#ff8a3d'], pharmacy: ['#e8f8e8', '#6aa87a', '#1a9a4a', 1.6, '#2fe08f'], electro: ['#d0d8f0', '#4a5a78', '#1a6ad8', 1.6, '#38b6ff'],
  gas: ['#f4f4f4', '#d8303c', '#d8303c', 1.5, 0], police: ['#b8c4d8', '#2a4a9a', '#1a2a6a', 2.2, 0], bank: ['#e8dcc0', '#8a7a5a', '#b08a1a', 2.6, 0] };
const P3_LOOT = {
  market: [['Полиці з їжею', { food: 2 }], ['Холодильник із водою', { water: 2 }], ['Склад', { food: 1, water: 1 }], ['Каса', { coins: 30 }]],
  pharmacy: [['Вітрина з ліками', { med: 1 }], ['Шафка провізора', { med: 1 }], ['Кулер', { water: 1 }]],
  electro: [['Полиця з деталями', { parts: 2 }], ['Майстерня', { parts: 2 }], ['Вітрина', { battery: 1 }]],
  gas: [['Магазинчик', { water: 1, food: 1 }], ['Гараж', { battery: 1, parts: 1 }]],
  cafe: [['Кухня', { food: 1 }], ['Барна стійка', { water: 2 }]], bakery: [['Вітрина з булочками', { food: 2 }], ['Піч', { food: 1 }]],
  school: [['Їдальня', { food: 1, water: 1 }], ['Кабінет фізики', { parts: 1 }], ['Медпункт', { med: 1 }]],
  hospital: [['Приймальня', { med: 1 }], ['Аптечна шафа', { med: 2 }], ['Автомат із водою', { water: 1 }]],
  police: [['Шафка чергового', { med: 1 }], ['Кімната зв’язку', { parts: 1, battery: 1 }]], bank: [['Стійка касира', { coins: 80 }], ['Кулер', { water: 1 }]],
  house: [['Кухня', { food: 1, water: 1 }], ['Комора', { food: 1 }]] };
const P3_RES = { food: ['Їжа', '#ffb43c'], water: ['Вода', '#38b6ff'], med: ['Ліки', '#ff5a6a'], parts: ['Деталі', '#9aa6bb'], battery: ['Батарейка', '#7dff6a'] };
const P3_ICON = {
  food: '<path d="M8 34c0-16 48-16 48 0z" fill="#e8a64a" stroke="#160c2c" stroke-width="4" stroke-linejoin="round"/><path d="M8 40h48v6a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8z" fill="#c9803a" stroke="#160c2c" stroke-width="4" stroke-linejoin="round"/><path d="M6 37h52" stroke="#2fe08f" stroke-width="6" stroke-linecap="round"/>',
  water: '<path d="M22 4h20v8l6 10v34a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4V22l6-10z" fill="#bfe8ff" stroke="#160c2c" stroke-width="4" stroke-linejoin="round"/><path d="M16 30h32v16H16z" fill="#38b6ff"/><path d="M22 4h20v6H22z" fill="#1a6ad8" stroke="#160c2c" stroke-width="3"/>',
  med: '<rect x="6" y="14" width="52" height="40" rx="6" fill="#fff" stroke="#160c2c" stroke-width="4"/><path d="M22 14v-4a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v4" fill="none" stroke="#160c2c" stroke-width="4"/><path d="M27 24h10v6h6v10h-6v6H27v-6h-6V30h6z" fill="#ff5a6a"/>',
  parts: '<circle cx="32" cy="32" r="14" fill="#9aa6bb" stroke="#160c2c" stroke-width="4"/><circle cx="32" cy="32" r="5" fill="#fff" stroke="#160c2c" stroke-width="3"/><path d="M32 6v10M32 48v10M6 32h10M48 32h10M14 14l7 7M43 43l7 7M50 14l-7 7M21 43l-7 7" stroke="#160c2c" stroke-width="7" stroke-linecap="round"/>',
  battery: '<rect x="14" y="12" width="36" height="48" rx="5" fill="#2a2a3a" stroke="#160c2c" stroke-width="4"/><rect x="24" y="4" width="16" height="8" fill="#9aa6bb" stroke="#160c2c" stroke-width="3"/><path d="M35 22L24 38h8l-3 12 11-16h-8z" fill="#7dff6a"/>' };
function p3Ico(k) { return '<svg class="emo" viewBox="0 0 64 64">' + P3_ICON[k] + '</svg>'; }
const P3_STEPS = [
  { t: 'get', need: { food: 2, water: 2 }, txt: 'Знайди в супермаркеті 2 їжі та 2 води' },
  { t: 'home', txt: 'Повернися додому й лягай спати' },
  { t: 'get', need: { med: 1 }, txt: 'Соні потрібні ліки для брата: знайди їх в аптеці', pre: [['👧 Соня', 'Дядю Річарде! Це я, Соня з дев’ятого поверху. Відчиніть, будь ласка!'], ['👧 Соня', 'Мій братик Тимко захворів, у нього жар. А мама не повернулася з роботи… Аптека он там, через площу, але я боюся цих… із порталу.'], ['🧑 Річард', 'Сиди вдома й нікому не відчиняй. Я принесу ліки.']] },
  { t: 'home', use: { med: 1 }, txt: 'Віднеси ліки Соні додому', say: [['👧 Соня', 'Ви принесли! Тимку, чуєш? Тепер усе буде добре.'], ['👧 Соня', 'Наш дідусь був радіоаматором. Він казав: якщо зникне зв’язок — збери радіо. Потрібні три деталі й батарейка.'], ['🧑 Річард', 'Радіо… Якщо хтось іще вижив, ми його почуємо. Завтра пошукаю.']] },
  { t: 'get', need: { parts: 3, battery: 1 }, txt: 'Збери 3 радіодеталі (магазин електроніки) і батарейку (заправка)' },
  { t: 'home', use: { parts: 3, battery: 1 }, txt: 'Збери радіо вдома', say: [['📢', 'Річард скручує дроти. Соня тримає ліхтарик. Радіо шипить… шипить… і раптом — шепіт.'], ['👁 Шепотун', 'шшш… Річарде. Ти мене не знаєш. Але ти бачив мене уві сні. Той сон був справжній.'], ['👁 Шепотун', 'Портал над вашим містом тримають три якорі: біля банку, біля школи й біля лікарні. Розбий їх — і він ослабне.'], ['🧑 Річард', 'Хто ти?! Звідки ти знаєш моє ім’я?'], ['👁 Шепотун', 'Я був тобою. Або ти — мною. Поспішай. Той, хто відкрив портал, уже шукає тебе.']] },
  { t: 'anchors', txt: 'Знищ 3 якорі порталу: біля банку, школи й лікарні' },
  { t: 'boss', txt: 'Іди на площу до порталу' },
];
function p3Save() { if (!S.story3) S.story3 = { step: 0, day: 1, inv: { food: 0, water: 0, med: 0, parts: 0, battery: 0 }, hun: 80, thi: 80, looted: {}, anchors: {}, gift: {}, done: 0 }; return S.story3; }
function p3Build() {
  if (P3C.rows) return P3C;
  const g = []; for (let y = 0; y < P3_H; y++) g.push(new Array(P3_W).fill(y < 2 || y >= P3_H - 2 ? '#' : '.')); for (let y = 0; y < P3_H; y++) { g[y][0] = g[y][1] = g[y][P3_W - 1] = g[y][P3_W - 2] = '#'; }
  const blds = [], props = [], rnd = mulberry(hashStr('p3city'));
  const B = (type, name, x, y, w, h) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) g[yy][xx] = '#'; const b = { type, name, x, y, w, h, dx: x + Math.floor(w / 2) + 0.5, dy: y + h + 0.5, id: blds.length }; blds.push(b); return b; };
  const X = P3_XS, Y = P3_YS;
  P3C.home = B('home', 'ДІМ №12', X[0] + 1, Y[0] + 2, 7, 8); B('house', 'ДІМ №14', X[0] + 9, Y[0] + 4, 4, 6);
  B('market', 'СУПЕРМАРКЕТ', X[1] + 1, Y[1 - 1] + 2, 12, 8); B('school', 'ШКОЛА №7', X[2] + 1, Y[0] + 2, 12, 8); B('hospital', 'ЛІКАРНЯ', X[3] + 1, Y[0] + 2, 12, 8);
  B('cafe', 'КАФЕ', X[0] + 1, Y[1] + 3, 5, 7); B('bakery', 'ПЕКАРНЯ', X[0] + 8, Y[1] + 3, 5, 7);
  B('pharmacy', 'АПТЕКА', X[3] + 1, Y[1] + 3, 5, 7); B('electro', 'ЕЛЕКТРОНІКА', X[3] + 7, Y[1] + 3, 6, 7);
  B('gas', 'ЗАПРАВКА', X[0] + 1, Y[2] + 2, 6, 5); B('police', 'ПОЛІЦІЯ', X[1] + 1, Y[2] + 2, 12, 8); B('bank', 'БАНК', X[2] + 1, Y[2] + 2, 12, 8);
  B('house', 'ДІМ №3', X[3] + 1, Y[2] + 4, 5, 6); B('house', 'ДІМ №5', X[3] + 8, Y[2] + 4, 5, 6);
  /* заправка: колонки під навісом */
  for (const dx of [9, 11]) { g[Y[2] + 4][X[0] + dx] = '#'; props.push({ k: 'pump', x: X[0] + dx, y: Y[2] + 4 }); }
  P3C.canopy = { x: X[0] + 8, y: Y[2] + 2, w: 5, h: 5 };
  /* парк */
  const px = X[2], py = Y[1]; P3C.park = { x: px, y: py };
  for (let y = py + 7; y < py + 10; y++) for (let x = px + 8; x < px + 12; x++) g[y][x] = '~';
  for (let i = 0; i < 9; i++) { const x = px + 1 + Math.floor(rnd() * 12), y = py + 1 + Math.floor(rnd() * 11); if (g[y][x] !== '.' || Math.abs(x - (px + 6)) < 2) continue; g[y][x] = '#'; props.push({ k: 'tree', x, y }); }
  for (let i = 0; i < 26; i++) { const x = px + 1 + Math.floor(rnd() * 12), y = py + 1 + Math.floor(rnd() * 11); if (g[y][x] === '.' && Math.abs(x - (px + 6)) >= 2) g[y][x] = 'b'; }
  props.push({ k: 'bench', x: px + 5, y: py + 4 }, { k: 'bench', x: px + 5, y: py + 9 });
  /* площа з порталом */
  P3C.plaza = { x: X[1] + 7, y: Y[1] + 6.5 };
  /* машини вздовж доріг */
  const cols = ['#d8303c', '#38b6ff', '#ffc531', '#f4f4f4', '#2fe08f', '#8a3df0', '#3a3d46'];
  for (const ry of [2, 19, 36, 53]) for (let x = 8; x < P3_W - 10; x += 3) { if (rnd() > 0.2) continue; if ([2, 20, 38, 56, 74].some((vx) => x + 2 >= vx - 1 && x <= vx + 4)) continue; const y = ry + (rnd() < 0.5 ? 0 : 3); if (g[y][x] !== '.' || g[y][x + 1] !== '.') continue; g[y][x] = g[y][x + 1] = '#'; props.push({ k: 'car', x, y, c: cols[Math.floor(rnd() * cols.length)] }); x += 4; }
  /* ліхтарі, гідранти, смітники */
  for (const bx of X) for (const by of Y) { props.push({ k: 'lamp', x: bx + 0.5, y: by + 0.5 }, { k: 'lamp', x: bx + P3_BW - 0.5, y: by + P3_BH - 0.5 }); if (rnd() < 0.6) props.push({ k: 'bin', x: bx + P3_BW - 0.5, y: by + 0.6 }); if (rnd() < 0.5) props.push({ k: 'hydrant', x: bx + 0.5, y: by + P3_BH - 0.5 }); }
  g[Math.floor(P3C.home.dy)][Math.floor(P3C.home.dx)] = '1';
  P3C.blds = blds; P3C.props = props.sort((a, b) => a.y - b.y); P3C.rows = g.map((r) => r.join(''));
  const near = (t) => { const b = blds.find((q) => q.type === t); return { x: b.dx + 3, y: b.dy + 1.5 }; };
  P3C.anchorAt = [near('bank'), near('school'), near('hospital')];
  return P3C;
}
function p3Start() {
  const P = p3Build(); p3Save();
  if (ST.on) { ST.on = false; cancelAnimationFrame(ST.raf); if (ST.el) ST.el.remove(); ST.el = null; }
  closeModal(); MAPS.p3city = { mode: 'training', name: '', theme: 'city', full: P.rows };
  const side = S.trainSide; S.trainSide = 'bottom'; G = null;
  startMatch({ modeId: 'training', mapId: 'p3city', brawler: 'klepka', skin: 'base', level: 9, gad: true, star: true, hyp: false, friends: [], skill: 0.5, ranked: false, customMap: true, p3: true });
  S.trainSide = side; resetInput(); UI.enterBattle(); Sound.stopMusic(); Sound.startMusic('lobby');
}
const _smP3 = startMatch;
startMatch = function (cfg) {
  const r = _smP3(cfg);
  if (!cfg || !cfg.p3 || !G) return r;
  const v = p3Save(); G.custom = true; G.horror = null;
  const W = G.p3 = { t: 0, clock: 0.12, near: null, uiT: 0, spawnT: 4, talked: {}, npcs: [], anchors: [], intro: !v.seenIntro };
  G.fighters = G.fighters.filter((f) => f.isPlayer);
  const p = G.player; p.look = Object.assign({}, RICH_LOOK, { wc: '#6a768b' }); p.name = 'Річард'; p.spawn = { x: p.x, y: p.y };
  const npc = (name, look, x, y, lines, gift) => { const f = makeFighter(DUMMY_DEF, { name, level: 1, team: 0, x, y, dummy: { kind: 'static' } }); f.look = look; f.invuln = 1e9; f.maxHp = f.hp = 100; f.p3npc = { name, lines, gift }; f.vis = new Array(G.teams.length).fill(true); G.fighters.push(f); W.npcs.push(f); };
  const pol = P3C.blds.find((b) => b.type === 'police');
  npc('Поліцейський', NPC_LOOK({ body: '#2a4a9a', skin: '#e8b88a', hat: 1, hatc: '#1a2a5a', hair: '#3a2a1a', hs: 1, wp: 0, wc: '#3a3d46' }), pol.dx - 3, pol.dy + 1, [['👮 Поліцейський', 'Стій! А, ти людина. Вибач, нерви. Ці, з порталу, виходять щоночі.'], ['👮 Поліцейський', 'Удень їх мало. Уночі сиди вдома або тримайся ліхтарів. Ось, візьми аптечку.']], { med: 1 });
  npc('Бабуся Ніна', NPC_LOOK({ body: '#8a5a9a', skin: '#f2c49c', hair: '#e0e0e0', hs: 3, wp: 4, wc: '#ffb43c' }), P3C.park.x + 6.5, P3C.park.y + 5.5, [['👵 Бабуся Ніна', 'Ой, синку! Я тут голубів годую. Портал порталом, а голуби їсти хочуть.'], ['👵 Бабуся Ніна', 'На, візьми пиріжків. Сам спечений, ще теплий. І води попий, бо худий який!']], { food: 2, water: 1 });
  p3Sync(); setTimeout(p3Hud, 60);
  return r;
};
/* якорі й вороги залежать від кроку сюжету */
function p3Sync() {
  const W = G && G.p3; if (!W) return; const v = p3Save(), st = P3_STEPS[v.step];
  if (st && (st.t === 'anchors') && !W.anchors.length) P3C.anchorAt.forEach((q, i) => { if (v.anchors[i]) return; const f = makeFighter(DUMMY_DEF, { name: 'Якір порталу', level: 1, team: 1, x: q.x, y: q.y, dummy: { kind: 'static' } }); f.look = { type: 'p3anchor' }; f.maxHp = f.hp = 14000; f.p3anchor = i + 1; f.giant = 1.6; f.vis = new Array(G.teams.length).fill(true); G.fighters.push(f); W.anchors.push(f); for (let k = 0; k < 2; k++) p3Enemy(q.x + (k ? 2 : -2), q.y + 1, 5); });
}
function p3Enemy(x, y, lvl) {
  const ids = Object.keys(BR), def = BR[ids[Math.floor(Math.random() * Math.min(ids.length, 40))]] || BR.klepka;
  const f = makeFighter(def, { name: def.name, level: lvl || 1, team: 1, x, y, bot: true, skill: 0.35 }); f.p3e = true; f.vis = new Array(G.teams.length).fill(true); unstick(f); G.fighters.push(f);
  burstFx(f.x, f.y, 16, '#c873ff', { smax: 4, life: 0.6 }); return f;
}
function p3Night() { const W = G && G.p3; if (!W) return 0; const h = (W.clock * 24 + 6) % 24; return h >= 22 || h < 4 ? 1 : h >= 20 ? (h - 20) / 2 : h < 6 ? (6 - h) / 2 : 0; }
function p3Give(o, quiet) { const v = p3Save(), out = []; for (const k in o) { if (k === 'coins') { grant({ coins: o[k] }); out.push('+' + o[k] + ' 🪙'); } else { v.inv[k] = (v.inv[k] || 0) + o[k]; out.push('+' + o[k] + ' ' + P3_RES[k][0]); } } saveSoon(); if (!quiet) toast('🎒 ' + out.join(', '), 'good'); p3Hud(); return out; }
function p3StepDone() {
  const v = p3Save(); v.step++; saveSoon(); Sound.play('reward'); setBanner('✅ ' + 'Завдання виконано!', 'go', 1.4);
  const st = P3_STEPS[v.step]; p3Sync(); p3Hud();
  if (st && st.pre && !v['pre' + v.step]) { v['pre' + v.step] = 1; setTimeout(() => { if (G && G.p3) p2wTalk(st.pre); }, 900); }
}
const _stepP3 = stepPlay;
stepPlay = function (dt) {
  _stepP3(dt);
  const W = G && G.p3; if (!W || !G.player) return; const p = G.player, v = p3Save();
  if (W.intro && !modalOpen()) { W.intro = false; v.seenIntro = 1; p3Intro(); return; }
  if (G.paused) return;
  W.t += dt; W.clock = (W.clock + dt / 300) % 1; const night = p3Night();
  /* голод і спрага */
  if (!p.dead) { v.hun = Math.max(0, v.hun - dt * 0.26); v.thi = Math.max(0, v.thi - dt * 0.34); if (v.hun <= 0 || v.thi <= 0) { W.starve = (W.starve || 0) + dt; if (W.starve > 1) { W.starve = 0; p.hp = Math.max(1, p.hp - p.maxHp * 0.03); if (p.hp <= 1) dealDamage(p, 99999, null); } } W.wasDead = false; }
  else if (!W.wasDead) { W.wasDead = true; v.hun = Math.max(v.hun, 50); v.thi = Math.max(v.thi, 50); }
  G.fighters = G.fighters.filter((f) => !((f.p3e || f.p3anchor) && f.dead));
  /* бійці з порталу */
  W.spawnT -= dt; const en = G.fighters.filter((f) => f.p3e && !f.p3guard).length, want = Math.min(9, Math.round(1 + v.day * 0.7 + night * (3 + v.day)));
  if (W.spawnT <= 0 && en < want && !W.boss) { W.spawnT = night > 0.5 ? 5 : 11; for (let t = 0; t < 12; t++) { const x = 4 + Math.random() * (P3_W - 8), y = 4 + Math.random() * (P3_H - 8); if (tAt(Math.floor(x), Math.floor(y)) !== T_FLOOR || Math.hypot(x - p.x, y - p.y) < 13 || Math.hypot(x - p.x, y - p.y) > 30) continue; p3Enemy(x, y, Math.min(6, v.day)); break; } }
  /* двері будівель */
  let nb = null; for (const b of P3C.blds) if (Math.abs(p.x - b.dx) < 1.3 && Math.abs(p.y - b.dy) < 1.2) nb = b; if (nb !== W.near) { W.near = nb; p3Hud(); }
  /* розмови */
  if (!modalOpen() && !p.dead) for (const f of W.npcs) if (!W.talked[f.p3npc.name] && Math.hypot(p.x - f.x, p.y - f.y) < 1.9) { W.talked[f.p3npc.name] = 1; const N = f.p3npc; p2wTalk(N.lines, () => { if (N.gift && !v.gift[N.name + v.day]) { v.gift[N.name + v.day] = 1; p3Give(N.gift); } }); return; }
  /* сюжет */
  const st = P3_STEPS[v.step];
  if (st && st.t === 'get' && Object.keys(st.need).every((k) => (v.inv[k] || 0) >= st.need[k])) p3StepDone();
  if (st && st.t === 'anchors' && Object.keys(v.anchors).length >= 3) p3StepDone();
  if (st && st.t === 'boss' && !W.boss && Math.hypot(p.x - P3C.plaza.x, p.y - P3C.plaza.y) < 5 && !modalOpen()) {
    W.boss = 'wait'; p2wTalk([['📢', 'Портал над площею розкривається. З нього виходить велетень у тріснутій броні.'], ['🛡 Вартовий', 'ХТО ЛАМАЄ ЯКОРІ ГОСПОДАРЯ?'], ['🧑 Річард', 'Це моє місто. Забирайся туди, звідки прийшов!']], () => {
      const def = BR.burmylo || BR.klepka, b = makeFighter(def, { name: 'Вартовий порталу', level: 9, team: 1, x: P3C.plaza.x, y: P3C.plaza.y - 2, bot: true, skill: 0.7, gad: true, star: true }); b.giant = 2.2; b.r = 0.9; b.maxHp = b.hp = 52000; b.p3boss = true; b.vis = new Array(G.teams.length).fill(true); G.fighters.push(b); W.boss = b; shake(0.8, b.x, b.y); Sound.play('boom'); Sound.stopMusic(); Sound.startMusic('st_p2rock'); setBanner('ВАРТОВИЙ ПОРТАЛУ', 'bad', 2); });
  }
  W.uiT -= dt; if (W.uiT <= 0) { W.uiT = 0.5; p3Hud(); }
};
const _ddP3 = dealDamage;
dealDamage = function (t, amount, src, o) { if (G && G.p3) { if (t && t.p3npc) return 0; const s = src && (src.kind === 'fighter' ? src : src.owner); if (s && s.team === 1 && t && t.isPlayer) amount *= 0.5; } return _ddP3(t, amount, src, o); };
const _killP3 = kill;
kill = function (t, src) {
  const r = _killP3(t, src); const W = G && G.p3; if (!W || !t) return r; const v = p3Save();
  if (t.p3anchor && !v.anchors[t.p3anchor - 1]) { v.anchors[t.p3anchor - 1] = 1; saveSoon(); shake(0.6, t.x, t.y); burstFx(t.x, t.y, 40, '#c873ff', { smax: 6, life: 1 }); Sound.play('boom'); setBanner('Якір знищено' + ' ' + Object.keys(v.anchors).length + '/3', 'go', 1.6); }
  else if (t.p3boss && !W.won) { W.won = true; setTimeout(() => { if (G && G.p3 === W) p3End(); }, 1300); }
  else if (t.p3e && Math.random() < 0.45) { const k = ['food', 'water', 'parts', 'water', 'food', 'med'][Math.floor(Math.random() * 6)]; p3Give({ [k]: 1 }); }
  return r;
};
/* ---- у будівлі ---- */
function p3Interior(c, type) {
  const T = P3_T[type] || P3_T.house, W = 520, H = 190, K = '#160c2c'; c.lineWidth = 3; c.strokeStyle = K; c.lineJoin = 'round';
  c.fillStyle = mix(T[0], '#ffffff', 0.25); c.fillRect(0, 0, W, 120); for (let y = 0; y < 3; y++) for (let x = 0; x < 14; x++) { c.fillStyle = (x + y) % 2 ? '#c8b89a' : '#b8a888'; c.fillRect(x * 40 - y * 10, 120 + y * 24, 40, 24); }
  c.fillStyle = T[2]; c.fillRect(0, 0, W, 10);
  const R = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); c.strokeRect(x, y, w, h); }, O = (x, y, r, f) => { c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fillStyle = f; c.fill(); c.stroke(); };
  const shelf = (x, cols) => { R(x, 30, 90, 110, '#8a5a34'); for (let i = 0; i < 3; i++) { c.fillStyle = '#6a3a1a'; c.fillRect(x, 62 + i * 30, 90, 5); for (let j = 0; j < 5; j++) { c.fillStyle = cols[(i + j) % cols.length]; c.fillRect(x + 6 + j * 17, 42 + i * 30 + (j % 2) * 4, 12, 20 - (j % 2) * 4); c.strokeRect(x + 6 + j * 17, 42 + i * 30 + (j % 2) * 4, 12, 20 - (j % 2) * 4); } } };
  const counter = (x) => { R(x, 100, 120, 60, '#b06a22'); R(x - 6, 92, 132, 12, '#d9a05a'); R(x + 70, 68, 36, 26, '#3a3d46'); R(x + 76, 72, 24, 12, '#7dff6a'); };
  if (type === 'market') { shelf(20, ['#ff5a6a', '#ffc531', '#2fe08f']); shelf(130, ['#38b6ff', '#bfe8ff', '#fff']); shelf(240, ['#ff8a3d', '#c873ff', '#ffe46b']); counter(380); }
  else if (type === 'pharmacy') { shelf(20, ['#fff', '#ff5a6a', '#bfe8ff']); shelf(130, ['#2fe08f', '#fff', '#ffe46b']); counter(300); c.fillStyle = '#1a9a4a'; c.fillRect(455, 30, 14, 44); c.fillRect(440, 45, 44, 14); }
  else if (type === 'electro') { shelf(20, ['#3a3d46', '#9aa6bb', '#38b6ff']); for (let i = 0; i < 3; i++) { R(140 + i * 80, 40, 66, 44, '#160c2c'); c.fillStyle = ['#38b6ff', '#7dff6a', '#ff5fa8'][i]; c.fillRect(146 + i * 80, 46, 54, 32); } counter(390); }
  else if (type === 'cafe' || type === 'bakery') { counter(30); shelf(170, type === 'cafe' ? ['#6a4a3a', '#fff', '#c98a4a'] : ['#e8a64a', '#c9803a', '#ffe0b0']); for (let i = 0; i < 2; i++) { O(330 + i * 110, 130, 30, '#d9a05a'); R(325 + i * 110, 130, 10, 40, '#8a5a34'); } }
  else if (type === 'school') { R(40, 26, 220, 80, '#1a4a2a'); c.fillStyle = '#fff'; c.font = '700 20px sans-serif'; c.fillText('2 + 2 = GUN RUN', 62, 72); for (let i = 0; i < 3; i++) { R(300 + i * 72, 110, 56, 30, '#d9a05a'); R(312 + i * 72, 140, 8, 30, '#8a5a34'); } }
  else if (type === 'hospital') { R(40, 96, 150, 40, '#fff'); R(40, 80, 40, 20, '#bfe8ff'); R(34, 134, 8, 30, '#9aa6bb'); R(186, 134, 8, 30, '#9aa6bb'); shelf(260, ['#fff', '#ff5a6a', '#bfe8ff']); c.fillStyle = '#d8303c'; c.fillRect(425, 40, 16, 56); c.fillRect(405, 60, 56, 16); }
  else if (type === 'police') { R(30, 100, 150, 56, '#4a5a78'); R(60, 70, 40, 30, '#160c2c'); for (let i = 0; i < 9; i++) R(260 + i * 22, 24, 6, 130, '#6a768b'); R(254, 20, 190, 8, '#3a3d46'); }
  else if (type === 'bank') { O(400, 86, 62, '#9aa6bb'); O(400, 86, 44, '#c8d0e0'); for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(400, 86); c.lineTo(400 + Math.cos(i * 1.047) * 44, 86 + Math.sin(i * 1.047) * 44); c.stroke(); } O(400, 86, 10, '#ffc531'); counter(60); }
  else if (type === 'gas') { shelf(20, ['#ffc531', '#d8303c', '#38b6ff']); counter(150); R(330, 60, 150, 100, '#6a768b'); R(350, 90, 50, 70, '#3a3d46'); O(450, 140, 20, '#160c2c'); }
  else { R(30, 96, 170, 50, '#8a3df0'); R(30, 70, 170, 32, '#a85cf0'); R(260, 50, 80, 60, '#160c2c'); c.fillStyle = '#38b6ff'; c.fillRect(266, 56, 68, 48); R(290, 110, 20, 30, '#3a3d46'); shelf(400, ['#ff5a6a', '#ffc531', '#fff']); }
}
function p3Enter() {
  const W = G && G.p3, b = W && W.near; if (!b || modalOpen()) return; const v = p3Save(); G.paused = true; W.inB = b;
  const isHome = b === P3C.home, st = P3_STEPS[v.step]; let btns = '';
  if (isHome) {
    const can = st && st.t === 'home' && (!st.use || Object.keys(st.use).every((k) => (v.inv[k] || 0) >= st.use[k]));
    btns = '<button class="btn ' + (can ? 'yellow' : 'dark') + ' sm" data-act="p3Home"><span class="lbl o2 fit">' + (can ? (st.use ? 'Виконати завдання й спати' : 'Лягти спати') : 'Відпочити (здоров’я)') + '</span></button>';
  } else {
    const L = P3_LOOT[b.type] || [];
    btns = L.map((q, i) => { const got = v.looted[b.id + ':' + i]; return '<button class="btn ' + (got ? 'dark' : 'green') + ' sm"' + (got ? ' disabled' : '') + ' data-act="p3Loot" data-arg="' + i + '"><span class="lbl o2 fit">' + q[0] + (got ? ' ✓' : '') + '</span></button>'; }).join('');
  }
  openModal({ title: b.name, body: '<canvas id="p3in" width="520" height="190" style="width:100%;border-radius:12px;border:3px solid #160c2c"></canvas><p class="muted" style="margin:6px 0">' + (isHome ? 'Твоя квартира на 12-му поверсі. Тут безпечно.' : 'Обшукай усе, що знайдеш. Завтра речі з’являться знову.') + '</p><div class="acc-btns" style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center">' + btns + '</div>', onClose: () => { if (W.skip) { W.skip = false; return; } if (G) G.paused = false; }, actions: [{ label: 'Вийти на вулицю', c: 'blue', act: 'closeModal' }] });
  const cv = document.getElementById('p3in'); if (cv) { try { p3Interior(cv.getContext('2d'), b.type); } catch (e) { /* */ } }
}
ACT.p3Loot = function (i) {
  const W = G && G.p3, b = W && W.inB; if (!b) return; const v = p3Save(), q = (P3_LOOT[b.type] || [])[+i]; if (!q || v.looted[b.id + ':' + i]) return;
  v.looted[b.id + ':' + i] = 1; Sound.play('coin'); p3Give(q[1]);
  if (v.day >= 2 && Math.random() < 0.16) { closeModal(); toast('⚠ ' + 'Із-за полиці вискакує боєць із порталу!', 'bad'); Sound.play('warn'); p3Enemy(b.dx, b.dy + 2.5, Math.min(6, v.day)); return; }
  W.skip = true; closeModal(); p3Enter();
};
ACT.p3Home = function () {
  const W = G && G.p3; if (!W) return; const v = p3Save(), st = P3_STEPS[v.step], p = G.player; closeModal();
  const can = st && st.t === 'home' && (!st.use || Object.keys(st.use).every((k) => (v.inv[k] || 0) >= st.use[k]));
  if (!can) { p.hp = p.maxHp; toast('💚 ' + 'Ти відпочив. Здоров’я відновлено.', 'good'); if (st && st.t === 'home' && st.use) toast('Ще не все зібрано для завдання', 'bad'); return; }
  if (st.use) for (const k in st.use) v.inv[k] -= st.use[k];
  const sleep = () => { v.day++; v.looted = {}; v.hun = Math.max(30, v.hun - 15); v.thi = Math.max(30, v.thi - 15); p.hp = p.maxHp; W.clock = 0.12; W.talked = {}; G.fighters = G.fighters.filter((f) => !f.p3e);
    cinePlay([{ draw: (c, t, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '900 ' + Math.round(h * 0.12) + 'px ' + getComputedStyle(document.body).fontFamily; c.globalAlpha = Math.min(1, t); c.fillText('День' + ' ' + v.day, w / 2, h / 2); }, wait: 1.6, lines: [['📢', v.day === 2 ? 'Уночі за вікном хтось ходив. Уранці — стукіт у двері.' : v.day === 3 ? 'Тимкові краще. Соня вперше усміхнулась.' : 'Радіо мовчить. Але ти знаєш, що робити.']] }], () => p3StepDone()); };
  if (st.say) p2wTalk(st.say, sleep); else sleep();
};
ACT.p3Use = function (k) {
  const W = G && G.p3; if (!W) return; const v = p3Save(), p = G.player; if (!(v.inv[k] > 0)) { Sound.play('deny'); return; }
  if (k === 'food') v.hun = Math.min(100, v.hun + 40); else if (k === 'water') v.thi = Math.min(100, v.thi + 45); else if (k === 'med') { if (p.hp >= p.maxHp) { toast('Здоров’я й так повне', ''); return; } heal(p, p.maxHp * 0.6, p); } else return;
  v.inv[k]--; Sound.play('bloom'); saveSoon(); p3Hud();
};
ACT.p3Enter = p3Enter;
function p3Hud() {
  const W = G && G.p3; if (!W || !HUD.el) return; const v = p3Save();
  let el = document.getElementById('p3UI');
  if (!el) { el = document.createElement('div'); el.id = 'p3UI'; HUD.el.appendChild(el); const lb = HUD.el.querySelector('.sc-lbl'); if (lb) lb.textContent = 'МІСТО'; el.addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-p3]'); if (!b) return; e.preventDefault(); e.stopPropagation(); Sound.play('click'); const a = b.dataset.p3; if (a === 'enter') setTimeout(p3Enter, 160); else ACT.p3Use(a); }, true); }
  const h = Math.floor(((W.clock * 24) + 6) % 24), m = Math.floor((((W.clock * 24) + 6) % 1) * 6) * 10, st = P3_STEPS[v.step];
  const bar = (k, val, col) => '<div class="p3b">' + p3Ico(k) + '<i><b style="width:' + Math.round(val) + '%;background:' + (val < 25 ? '#ff4867' : col) + '"></b></i></div>';
  let q = st ? st.txt : 'Місто врятовано… поки що'; if (st && st.need) q += ' (' + Object.keys(st.need).map((k) => P3_RES[k][0] + ' ' + Math.min(v.inv[k] || 0, st.need[k]) + '/' + st.need[k]).join(', ') + ')'; if (st && st.t === 'anchors') q += ' (' + Object.keys(v.anchors).length + '/3)';
  const html = '<div class="p3top"><b class="o2">' + 'День' + ' ' + v.day + ' · ' + (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m + (p3Night() > 0.5 ? ' · ' + 'НІЧ' : '') + '</b></div>' + bar('food', v.hun, '#ffb43c') + bar('water', v.thi, '#38b6ff') +
    '<div class="p3q o2">' + q + '</div><div class="p3btns">' + ['food', 'water', 'med'].map((k) => '<button class="wbtn' + (v.inv[k] > 0 ? '' : ' off') + '" data-p3="' + k + '">' + p3Ico(k) + '<small>' + (v.inv[k] || 0) + '</small></button>').join('') + ['parts', 'battery'].filter((k) => v.inv[k] > 0).map((k) => '<span class="p3r">' + p3Ico(k) + v.inv[k] + '</span>').join('') +
    (W.near ? '<button class="wbtn p3go" data-p3="enter"><small>' + 'Увійти' + ': ' + W.near.name + '</small></button>' : '') + '</div>';
  if (el.dataset.h !== html) { el.dataset.h = html; el.innerHTML = html; }
}
/* ---- сцени ---- */
function p3Intro() {
  cinePlay([
    { draw: (c, t, W, H) => cnRoom(c, t, W, H, { rich: [0.66, 0.9], back: true, portal: 2.2 }), wait: 1.2, fadeIn: 1, lines: [['📢', 'Місто. Дванадцятий поверх. Над дахами висить фіолетова діра в небі.'], ['🧑 Річард', 'Це не сон. Вони справді виходять звідти… ті самі бійці з гри.'], ['🧑 Річард', 'Світла немає. Води в крані немає. У холодильнику — півлимона.']] },
    { draw: (c, t, W, H) => { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); cnCity(c, t, W, H, 0, 0, W, H, 1.6); }, wait: 1, lines: [['🧑 Річард', 'Гаразд. Спершу — їжа й вода. Супермаркет через дорогу. Потім подумаю, що робити далі.'], ['📢', 'Їж і пий, коли смужки зліва спадають. У будівлі заходь через двері. На ніч повертайся додому.']] },
  ], () => { if (G && G.p3) p3Hud(); });
}
function p3End() {
  const v = p3Save(), first = !v.done; for (const f of G.fighters) if (f.team === 1) f.dead = true;
  cinePlay([
    { draw: (c, t, W, H) => { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); cnShake(c, Math.max(0, 5 - t * 2)); cnCity(c, t, W, H, 0, 0, W, H, Math.max(0.3, 2.2 - t * 0.5)); }, wait: 2, lines: [['📢', 'Вартовий падає. Портал над площею стискається, мов око, що заплющується.'], ['👧 Соня', 'Дядю Річарде! Ви це зробили! Він зачиняється!'], ['🧑 Річард', 'Ще ні. Дивись — він не зник. Він… чекає.']] },
    { draw: (c, t, W, H) => { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); cnCity(c, t, W, H, 0, 0, W, H, 0.4 + Math.sin(t * 3) * 0.1); c.fillStyle = 'rgba(255,42,60,' + (0.15 + 0.1 * Math.sin(t * 6)) + ')'; c.fillRect(0, 0, W, H); }, wait: 1.5, after: 1, lines: [['👁 Шепотун', 'шшш… Річарде. Це був лише вартовий. Справжній господар порталу ще по той бік.'], ['❓ ???', 'БОБЕ. ВІН ЗЛАМАВ ЯКОРІ. ГОТУЙ РИТУАЛ. МИ ЙДЕМО САМІ.'], ['🧑 Річард', '…Хто такий Боб?']] },
  ], () => {
    v.done = (v.done || 0) + 1; saveSoon();
    if (first) { grant({ gems: 400, coins: 8000 }); const T2 = 'Той, хто вижив'; colSync(); if (!S.col.titles.includes(T2)) S.col.titles.push(T2); if (!TITLES.includes(T2)) TITLES.push(T2); }
    openModal({ title: 'ДАЛІ БУДЕ…', body: '<p>' + 'Кінець частини 3. Місто вистояло п’ять днів.' + '</p><p>' + (first ? 'Нагорода: 400 самоцвітів, 8000 монет і титул «Той, хто вижив».' : 'Ти вже проходив цю частину.') + '</p>', actions: [{ label: 'У лобі', c: 'yellow', act: 'p3Exit' }] });
  });
}
ACT.p3Exit = function () { closeModal(); const v = p3Save(); if (v.step >= P3_STEPS.length - 1 && v.done) { const d = v.done; S.story3 = null; p3Save().done = d; p3Save().seenIntro = 1; saveSoon(); } G = null; resetInput(); UI.show('lobby'); Sound.stopMusic(); Sound.startMusic('lobby'); };
ACT.p3Go = function () { closeModal(); p3Start(); };
ACT.p3Reset = function () { closeModal(); const d = (S.story3 && S.story3.done) || 0; S.story3 = null; p3Save().done = d; saveSoon(); toast('Прогрес частини 3 скинуто', 'good'); if (G) G.paused = false; };
const _omP3 = openModal;
openModal = function (o) {
  if (o && o.actions && o.actions.some((a) => a.act === 'p2Pick') && !o.actions.some((a) => a.act === 'p3Go') && ((S.story2w && S.story2w.done > 0) || (typeof isAdmin === 'function' && isAdmin()))) o = Object.assign({}, o, { actions: o.actions.concat([{ label: 'Частина 3: Місто', c: 'green', act: 'p3Go' }, { label: 'Скинути частину 3', c: 'dark', act: 'p3Reset' }]) });
  return _omP3(o);
};
const _btP3 = breakTile; breakTile = function (tx, ty) { if (G && G.p3) return; return _btP3(tx, ty); };
if (typeof dlgPortrait === 'function') { const _dp3 = dlgPortrait; dlgPortrait = function (who) { const w = String(who); if (w.includes('Соня')) return NPC_LOOK({ body: '#ff8ac0', skin: '#f2c49c', hair: '#8a4a12', hs: 3, wp: 4, wc: '#ffe46b' }); if (w.includes('Вартовий')) return lookOf(BR.burmylo ? 'burmylo' : 'klepka', 'base'); const W = G && G.p3; if (W) { const f = W.npcs.find((q) => w.includes(q.p3npc.name)); if (f) return f.look; } return _dp3(who); }; }
CHAR_DRAW.p3anchor = function (ctx, P) {
  const t = P.t; ctx.save(); ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(200,115,255,0.25)'; circPath(ctx, 0, -0.6, 0.75 + Math.sin(t * 4) * 0.05); ctx.fill();
  ctx.fillStyle = '#3a3d46'; ctx.strokeStyle = '#160c2c'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(-0.4, 0); ctx.lineTo(-0.25, -0.25); ctx.lineTo(0.25, -0.25); ctx.lineTo(0.4, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.translate(0, -0.75 + Math.sin(t * 2) * 0.05); ctx.rotate(Math.sin(t * 1.5) * 0.15);
  ctx.fillStyle = '#c873ff'; ctx.beginPath(); ctx.moveTo(0, -0.55); ctx.lineTo(0.3, 0); ctx.lineTo(0, 0.45); ctx.lineTo(-0.3, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ecd0ff'; ctx.beginPath(); ctx.moveTo(0, -0.55); ctx.lineTo(0.3, 0); ctx.lineTo(0, -0.05); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7ff0ff'; ctx.lineWidth = 0.03; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(0, 0, 0.45 + i * 0.08, 0.14, t * 2 + i * 1.05, 0, TAU); ctx.stroke(); }
  ctx.restore();
};
/* ---- земля: тротуари, розмітка, парк, площа ---- */
const _decP3 = drawModeDecals;
drawModeDecals = function (ctx, X, Y, ts) {
  _decP3(ctx, X, Y, ts); if (!G || !G.p3) return;
  const X0 = P3_XS, Y0 = P3_YS;
  for (const bx of X0) for (const by of Y0) {
    const x = X(bx), y = Y(by), w = P3_BW * ts, h = P3_BH * ts; if (x > R.W || y > R.H || x + w < 0 || y + h < 0) continue;
    const park = bx === P3C.park.x && by === P3C.park.y, plaza = bx === X0[1] && by === Y0[1];
    ctx.fillStyle = '#b8bcc6'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#9a9fa8'; ctx.fillRect(x, y, w, ts * 0.12); ctx.fillRect(x, y + h - ts * 0.12, w, ts * 0.12); ctx.fillRect(x, y, ts * 0.12, h); ctx.fillRect(x + w - ts * 0.12, y, ts * 0.12, h);
    if (park) { ctx.fillStyle = '#6ab04a'; ctx.fillRect(x + ts * 0.5, y + ts * 0.5, w - ts, h - ts); ctx.fillStyle = '#7cc25a'; for (let i = 0; i < 30; i++) ctx.fillRect(x + ts * (1 + (i * 7.3) % 12), y + ts * (1 + (i * 3.7) % 11), ts * 0.08, ts * 0.2); ctx.fillStyle = '#d8c8a0'; ctx.fillRect(x + ts * 5.6, y + ts * 0.5, ts * 1.8, h - ts); }
    else if (plaza) { ctx.fillStyle = '#c8b89a'; ctx.fillRect(x + ts * 0.5, y + ts * 0.5, w - ts, h - ts); ctx.strokeStyle = '#a8987a'; ctx.lineWidth = ts * 0.06; for (let r = 1; r < 6; r++) { circPath(ctx, X(P3C.plaza.x), Y(P3C.plaza.y), r * ts); ctx.stroke(); } ctx.fillStyle = 'rgba(200,115,255,' + (0.18 + 0.08 * Math.sin(R.t * 3)) + ')'; circPath(ctx, X(P3C.plaza.x), Y(P3C.plaza.y), ts * 3); ctx.fill(); ctx.strokeStyle = '#3a3d46'; ctx.lineWidth = ts * 0.05; for (let i = 0; i < 7; i++) { const a = i * 0.9; ctx.beginPath(); ctx.moveTo(X(P3C.plaza.x), Y(P3C.plaza.y)); ctx.lineTo(X(P3C.plaza.x) + Math.cos(a) * ts * 1.5, Y(P3C.plaza.y) + Math.sin(a) * ts * 1.2); ctx.lineTo(X(P3C.plaza.x) + Math.cos(a + 0.3) * ts * 3, Y(P3C.plaza.y) + Math.sin(a + 0.3) * ts * 2.6); ctx.stroke(); } }
    else { ctx.strokeStyle = 'rgba(0,0,0,0.07)'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 1; i < P3_BW; i++) { ctx.moveTo(x + i * ts, y); ctx.lineTo(x + i * ts, y + h); } for (let i = 1; i < P3_BH; i++) { ctx.moveTo(x, y + i * ts); ctx.lineTo(x + w, y + i * ts); } ctx.stroke(); }
  }
  /* розмітка */
  ctx.fillStyle = '#f4f4f4';
  for (const ry of [2, 19, 36, 53]) for (let x = 2; x < P3_W - 2; x += 2) { if ([2, 20, 38, 56, 74].some((vx) => x >= vx - 1 && x < vx + 5)) continue; ctx.fillRect(X(x), Y(ry + 2) - ts * 0.05, ts, ts * 0.1); }
  for (const rx of [2, 20, 38, 56, 74]) for (let y = 2; y < P3_H - 2; y += 2) { if ([2, 19, 36, 53].some((vy) => y >= vy - 1 && y < vy + 5)) continue; ctx.fillRect(X(rx + 2) - ts * 0.05, Y(y), ts * 0.1, ts); }
  for (const rx of [20, 38, 56]) for (const by of Y0) for (const yy of [by + 0.3, by + P3_BH - 1.3]) for (let i = 0; i < 7; i++) ctx.fillRect(X(rx + 0.3 + i * 0.52), Y(yy), ts * 0.26, ts);
  for (const ry of [19, 36]) for (const bx of X0) for (const xx of [bx + 0.3, bx + P3_BW - 1.3]) for (let i = 0; i < 7; i++) ctx.fillRect(X(xx), Y(ry + 0.3 + i * 0.52), ts, ts * 0.26);
  /* лавки, смітники, гідранти — на землі */
  for (const q of P3C.props) { const x = X(q.x), y = Y(q.y); if (x < -ts || y < -ts || x > R.W + ts || y > R.H + ts) continue; ctx.strokeStyle = '#160c2c'; ctx.lineWidth = ts * 0.04;
    if (q.k === 'bench') { ctx.fillStyle = '#b06a22'; ctx.fillRect(x, y + ts * 0.3, ts * 1.4, ts * 0.3); ctx.strokeRect(x, y + ts * 0.3, ts * 1.4, ts * 0.3); ctx.fillRect(x, y + ts * 0.1, ts * 1.4, ts * 0.14); ctx.strokeRect(x, y + ts * 0.1, ts * 1.4, ts * 0.14); }
    else if (q.k === 'bin') { ctx.fillStyle = '#2a8a5a'; rrPath(ctx, x - ts * 0.18, y - ts * 0.3, ts * 0.36, ts * 0.5, ts * 0.06); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#1a5a3a'; ctx.fillRect(x - ts * 0.22, y - ts * 0.36, ts * 0.44, ts * 0.1); }
    else if (q.k === 'hydrant') { ctx.fillStyle = '#d8303c'; rrPath(ctx, x - ts * 0.12, y - ts * 0.35, ts * 0.24, ts * 0.45, ts * 0.08); ctx.fill(); ctx.stroke(); ctx.fillRect(x - ts * 0.2, y - ts * 0.2, ts * 0.4, ts * 0.1); } }
};
/* ---- будівлі, машини, дерева, ліхтарі, ніч, портал ---- */
function p3DrawB(c, b, x, y, ts, night) {
  const T = P3_T[b.type], w = b.w * ts, h = b.h * ts, fh = T[3] * ts, lift = ts * 0.5, K = '#160c2c', hsh = (i) => { const v = Math.sin(b.id * 91.7 + i * 47.3) * 43758.5; return v - Math.floor(v); };
  c.lineWidth = ts * 0.06; c.strokeStyle = K; c.lineJoin = 'round';
  /* дах */
  c.fillStyle = T[1]; c.fillRect(x, y - lift, w, h - fh + lift); c.strokeRect(x, y - lift, w, h - fh + lift);
  c.strokeStyle = shade(T[1], 0.25); c.lineWidth = ts * 0.1; c.strokeRect(x + ts * 0.2, y - lift + ts * 0.2, w - ts * 0.4, h - fh + lift - ts * 0.4); c.strokeStyle = K; c.lineWidth = ts * 0.05;
  const rh = h - fh + lift, ry = y - lift;
  if (b.type === 'hospital') { c.fillStyle = '#fff'; circPath(c, x + w * 0.5, ry + rh * 0.5, Math.min(rh * 0.42, ts * 2)); c.fill(); c.stroke(); c.fillStyle = '#d8303c'; c.font = '900 ' + Math.round(ts * 1.6) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('H', x + w * 0.5, ry + rh * 0.52); }
  else if (b.type === 'home') { c.fillStyle = '#4a5a78'; c.fillRect(x + w * 0.6, ry + rh * 0.2, ts * 1.4, ts * 1.2); c.strokeRect(x + w * 0.6, ry + rh * 0.2, ts * 1.4, ts * 1.2); c.beginPath(); c.moveTo(x + w * 0.25, ry + rh * 0.8); c.lineTo(x + w * 0.25, ry - ts * 0.6); c.stroke(); c.fillStyle = '#d8303c'; circPath(c, x + w * 0.25, ry - ts * 0.6, ts * 0.1 * (1 + (Math.sin(R.t * 4) > 0 ? 0.6 : 0))); c.fill(); }
  else { const n = 1 + Math.floor(hsh(1) * 3); for (let i = 0; i < n; i++) { const ax = x + ts * 0.6 + hsh(i + 2) * (w - ts * 2.2), ay = ry + ts * 0.5 + hsh(i + 7) * Math.max(0, rh - ts * 1.8); c.fillStyle = '#c8d0e0'; c.fillRect(ax, ay, ts * 1.1, ts * 0.8); c.strokeRect(ax, ay, ts * 1.1, ts * 0.8); c.fillStyle = '#6a768b'; circPath(c, ax + ts * 0.55, ay + ts * 0.4, ts * 0.25); c.fill(); c.save(); c.translate(ax + ts * 0.55, ay + ts * 0.4); c.rotate(R.t * 5 + i); c.beginPath(); c.moveTo(-ts * 0.22, 0); c.lineTo(ts * 0.22, 0); c.moveTo(0, -ts * 0.22); c.lineTo(0, ts * 0.22); c.stroke(); c.restore(); } }
  if (b.type === 'school') { c.beginPath(); c.moveTo(x + w * 0.5, ry + ts * 0.3); c.lineTo(x + w * 0.5, ry - ts * 1.2); c.stroke(); const fl = Math.sin(R.t * 4) * ts * 0.08; c.fillStyle = '#38b6ff'; c.fillRect(x + w * 0.5, ry - ts * 1.2 + fl, ts * 0.9, ts * 0.3); c.fillStyle = '#ffe46b'; c.fillRect(x + w * 0.5, ry - ts * 0.9 + fl, ts * 0.9, ts * 0.3); }
  /* фасад */
  const fy = y + h - fh; c.fillStyle = T[0]; c.fillRect(x, fy, w, fh); c.strokeRect(x, fy, w, fh);
  c.fillStyle = shade(T[0], -0.18); c.fillRect(x, y + h - ts * 0.18, w, ts * 0.18);
  const rows = Math.max(1, Math.round((fh - ts * 1.1) / (ts * 0.75))), cols = Math.max(2, Math.floor(b.w / 1.15)), doorX = x + w / 2;
  for (let r = 0; r < rows + 1; r++) for (let i = 0; i < cols; i++) {
    const wx = x + (i + 0.5) * w / cols, wy = fy + ts * 0.22 + r * ts * 0.75, ground = r === rows; if (ground && Math.abs(wx - doorX) < ts * 0.9) continue; if (wy + ts * 0.5 > y + h - ts * 0.15) continue;
    const lit = night > 0.3 && hsh(r * 13 + i + 20) < 0.45; c.fillStyle = lit ? '#ffe46b' : night > 0.3 ? '#1a2238' : '#bfe8ff'; const ww = ground && T[4] ? Math.min(w / cols * 0.8, ts * 1.1) : ts * 0.42; c.fillRect(wx - ww / 2, wy, ww, ts * 0.46); c.strokeRect(wx - ww / 2, wy, ww, ts * 0.46);
    if (!lit && night <= 0.3) { c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(wx - ww / 2 + 2, wy + 2, ww * 0.3, ts * 0.1); }
  }
  if (b.type === 'bank') for (let i = 0; i < 5; i++) { const px = x + ts * 0.6 + i * (w - ts * 1.6) / 4; c.fillStyle = '#fff'; c.fillRect(px, fy + ts * 0.3, ts * 0.4, fh - ts * 0.3); c.strokeRect(px, fy + ts * 0.3, ts * 0.4, fh - ts * 0.3); }
  /* двері */
  c.fillStyle = shade(T[2], -0.3); rrPath(c, doorX - ts * 0.45, y + h - ts * 1.05, ts * 0.9, ts * 1.05, ts * 0.08); c.fill(); c.stroke(); c.fillStyle = night > 0.3 ? '#ffe46b' : '#bfe8ff'; c.fillRect(doorX - ts * 0.32, y + h - ts * 0.92, ts * 0.27, ts * 0.5); c.fillRect(doorX + ts * 0.05, y + h - ts * 0.92, ts * 0.27, ts * 0.5);
  /* навіс */
  if (T[4]) { const ay = y + h - ts * 1.3; for (let i = 0; i < b.w * 2; i++) { c.fillStyle = i % 2 ? '#fff' : T[4]; c.beginPath(); c.moveTo(x + i * ts * 0.5, ay); c.lineTo(x + (i + 1) * ts * 0.5, ay); c.lineTo(x + (i + 1) * ts * 0.5, ay + ts * 0.3); c.quadraticCurveTo(x + (i + 0.5) * ts * 0.5, ay + ts * 0.42, x + i * ts * 0.5, ay + ts * 0.3); c.closePath(); c.fill(); } c.strokeRect(x, ay, w, ts * 0.02); }
  /* вивіска */
  c.font = '900 ' + Math.round(ts * 0.36) + 'px ' + P3C.font; c.textAlign = 'center'; c.textBaseline = 'middle'; const name = b.name, tw = Math.min(w - ts * 0.3, c.measureText(name).width + ts * 0.5), sy = fy - ts * 0.28;
  c.fillStyle = T[2]; rrPath(c, doorX - tw / 2, sy, tw, ts * 0.56, ts * 0.1); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.fillText(name, doorX, sy + ts * 0.3, tw - ts * 0.2);
  if (b.type === 'police') { const on = Math.sin(R.t * 8) > 0; c.fillStyle = on ? '#ff2a3c' : '#5a1a22'; c.fillRect(doorX - tw / 2 - ts * 0.4, sy + ts * 0.1, ts * 0.3, ts * 0.3); c.fillStyle = on ? '#1a2a6a' : '#38b6ff'; c.fillRect(doorX + tw / 2 + ts * 0.1, sy + ts * 0.1, ts * 0.3, ts * 0.3); }
  if (b.type === 'pharmacy') { c.fillStyle = '#2fe08f'; c.fillRect(x + ts * 0.3, sy - ts * 0.1, ts * 0.2, ts * 0.6); c.fillRect(x + ts * 0.1, sy + ts * 0.1, ts * 0.6, ts * 0.2); }
}
function p3DrawProp(c, q, x, y, ts, night) {
  const K = '#160c2c'; c.strokeStyle = K; c.lineWidth = ts * 0.05; c.lineJoin = 'round';
  if (q.k === 'car') { const w = ts * 2, cy = y + ts * 0.15; c.fillStyle = 'rgba(0,0,0,0.25)'; ellPath(c, x + w / 2, y + ts * 0.9, w * 0.5, ts * 0.14); c.fill(); c.fillStyle = q.c; rrPath(c, x + ts * 0.05, cy + ts * 0.28, w - ts * 0.1, ts * 0.5, ts * 0.14); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x + ts * 0.45, cy + ts * 0.3); c.lineTo(x + ts * 0.65, cy - ts * 0.08); c.lineTo(x + ts * 1.35, cy - ts * 0.08); c.lineTo(x + ts * 1.6, cy + ts * 0.3); c.closePath(); c.fillStyle = shade(q.c, -0.15); c.fill(); c.stroke(); c.fillStyle = night > 0.3 ? '#1a2238' : '#bfe8ff'; c.fillRect(x + ts * 0.68, cy, ts * 0.3, ts * 0.24); c.fillRect(x + ts * 1.04, cy, ts * 0.32, ts * 0.24); c.fillStyle = K; circPath(c, x + ts * 0.45, cy + ts * 0.78, ts * 0.17); c.fill(); circPath(c, x + ts * 1.55, cy + ts * 0.78, ts * 0.17); c.fill(); c.fillStyle = '#9aa6bb'; circPath(c, x + ts * 0.45, cy + ts * 0.78, ts * 0.07); c.fill(); circPath(c, x + ts * 1.55, cy + ts * 0.78, ts * 0.07); c.fill(); c.fillStyle = '#ffe46b'; c.fillRect(x + w - ts * 0.14, cy + ts * 0.4, ts * 0.08, ts * 0.12); c.fillStyle = '#ff2a3c'; c.fillRect(x + ts * 0.06, cy + ts * 0.4, ts * 0.08, ts * 0.12); }
  else if (q.k === 'tree') { const cx = x + ts * 0.5, sw = Math.sin(R.t * 1.4 + q.x) * ts * 0.03; c.fillStyle = 'rgba(0,0,0,0.2)'; ellPath(c, cx, y + ts * 0.9, ts * 0.6, ts * 0.16); c.fill(); c.fillStyle = '#8a5a2a'; c.fillRect(cx - ts * 0.1, y + ts * 0.2, ts * 0.2, ts * 0.7); c.strokeRect(cx - ts * 0.1, y + ts * 0.2, ts * 0.2, ts * 0.7); for (const [dx, dy, r, col] of [[-0.3, -0.1, 0.42, '#2a8a3a'], [0.3, -0.1, 0.42, '#2a8a3a'], [0, -0.5, 0.52, '#3aa850'], [0, -0.05, 0.4, '#3aa850']]) { c.fillStyle = col; circPath(c, cx + dx * ts + sw, y + dy * ts, r * ts); c.fill(); c.stroke(); } }
  else if (q.k === 'pump') { c.fillStyle = '#f4f4f4'; rrPath(c, x + ts * 0.2, y - ts * 0.3, ts * 0.6, ts * 1.2, ts * 0.08); c.fill(); c.stroke(); c.fillStyle = '#d8303c'; c.fillRect(x + ts * 0.2, y - ts * 0.3, ts * 0.6, ts * 0.25); c.fillStyle = '#160c2c'; c.fillRect(x + ts * 0.3, y + ts * 0.05, ts * 0.4, ts * 0.25); c.beginPath(); c.moveTo(x + ts * 0.8, y + ts * 0.2); c.quadraticCurveTo(x + ts * 1.1, y + ts * 0.6, x + ts * 0.85, y + ts * 0.8); c.stroke(); }
  else if (q.k === 'lamp') { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - ts * 1.7); c.lineTo(x + ts * 0.35, y - ts * 1.7); c.lineWidth = ts * 0.09; c.stroke(); c.lineWidth = ts * 0.05; c.fillStyle = night > 0.3 ? '#ffe46b' : '#d8dce8'; rrPath(c, x + ts * 0.2, y - ts * 1.72, ts * 0.36, ts * 0.16, ts * 0.05); c.fill(); c.stroke(); }
}
const _rbP3 = renderBattle;
renderBattle = function (dt) {
  _rbP3(dt); const W = G && G.p3; if (!W) return;
  const c = R.ctx, ts = R.ts, X = (x) => R.W / 2 + (x - G.cam.x) * ts, Y = (y) => R.H / 2 + (y - G.cam.y) * ts, night = p3Night();
  P3C.font = P3C.font || getComputedStyle(document.body).fontFamily;
  c.save(); c.setTransform(R.k, 0, 0, R.k, 0, 0);
  const vis = (x, y, w, h) => X(x + w) > -ts * 2 && X(x) < R.W + ts * 2 && Y(y + h) > -ts * 3 && Y(y) < R.H + ts * 3;
  for (const q of P3C.props) if (q.k !== 'bench' && q.k !== 'bin' && q.k !== 'hydrant' && vis(q.x, q.y, 2, 1)) p3DrawProp(c, q, X(q.x), Y(q.y), ts, night);
  { const q = P3C.canopy; if (vis(q.x, q.y, q.w, q.h)) { c.globalAlpha = 0.85; c.fillStyle = '#d8303c'; c.strokeStyle = '#160c2c'; c.lineWidth = ts * 0.06; c.fillRect(X(q.x), Y(q.y) - ts * 1.2, q.w * ts, ts * 2.2); c.strokeRect(X(q.x), Y(q.y) - ts * 1.2, q.w * ts, ts * 2.2); c.fillStyle = '#fff'; c.fillRect(X(q.x), Y(q.y) - ts * 0.3, q.w * ts, ts * 0.3); c.globalAlpha = 1; } }
  for (const b of P3C.blds) if (vis(b.x, b.y - 2, b.w, b.h + 2)) p3DrawB(c, b, X(b.x), Y(b.y), ts, night);
  /* хто стоїть перед будівлею — домальовуємо поверх */
  const front = (f) => { const tx = Math.floor(f.x), ty = Math.floor(f.y); return tAt(tx, ty - 1) === T_WALL || tAt(tx, ty - 2) === T_WALL; };
  const pt = G.player ? G.player.team : 0;
  for (const f of G.fighters) if (!f.dead && (f.vis[pt] || f.team === pt) && front(f)) { try { drawEntity(c, f, X, Y, ts); drawOverhead(c, f, X(f.x), Y(f.y), ts); } catch (e) { /* */ } }
  /* двері: підказка */
  if (W.near) { const b = W.near, x = X(b.dx), y = Y(b.dy) - ts * 0.2 + Math.sin(R.t * 5) * 3; c.fillStyle = '#ffe46b'; c.strokeStyle = '#160c2c'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y - ts * 0.9); c.lineTo(x - ts * 0.25, y - ts * 0.5); c.lineTo(x + ts * 0.25, y - ts * 0.5); c.closePath(); c.fill(); c.stroke(); }
  /* ніч */
  if (night > 0.02) {
    const s = 6, dw = Math.ceil(R.W / s), dh = Math.ceil(R.H / s); let d = P3C.dark; if (!d || d.width !== dw || d.height !== dh) { d = P3C.dark = document.createElement('canvas'); d.width = dw; d.height = dh; }
    const dc = d.getContext('2d'); dc.globalCompositeOperation = 'source-over'; dc.clearRect(0, 0, dw, dh); dc.fillStyle = 'rgba(6,8,34,' + (night * 0.78) + ')'; dc.fillRect(0, 0, dw, dh); dc.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r) => { const g2 = dc.createRadialGradient(x / s, y / s, 0, x / s, y / s, r / s); g2.addColorStop(0, 'rgba(0,0,0,0.95)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); dc.fillStyle = g2; dc.fillRect((x - r) / s, (y - r) / s, r * 2 / s, r * 2 / s); };
    if (G.player) hole(X(G.player.x), Y(G.player.y) - ts * 0.4, ts * 3.6); for (const q of P3C.props) if (q.k === 'lamp' && vis(q.x, q.y, 1, 1)) hole(X(q.x) + ts * 0.3, Y(q.y) - ts * 0.4, ts * 3); hole(X(P3C.plaza.x), Y(P3C.plaza.y) - ts * 2, ts * 5);
    for (const b of P3C.blds) if (vis(b.x, b.y, b.w, b.h)) hole(X(b.dx), Y(b.dy) - ts * 0.6, ts * 1.8);
    c.imageSmoothingEnabled = true; c.drawImage(d, 0, 0, R.W, R.H);
  }
  /* портал над площею */
  { const v = p3Save(), k = W.won ? 0.3 : 1 - Object.keys(v.anchors).length * 0.2, x = X(P3C.plaza.x), y = Y(P3C.plaza.y) - ts * 4.2; if (x > -ts * 6 && x < R.W + ts * 6 && y > -ts * 6 && y < R.H + ts * 6) { const rx = ts * 3.2 * k, ry = ts * 1.5 * k; const g2 = c.createRadialGradient(x, y, 0, x, y, rx * 1.6); g2.addColorStop(0, 'rgba(200,115,255,0.55)'); g2.addColorStop(1, 'rgba(200,115,255,0)'); c.fillStyle = g2; c.fillRect(x - rx * 1.6, y - rx * 1.6, rx * 3.2, rx * 3.2); c.fillStyle = '#12041e'; c.strokeStyle = '#c873ff'; c.lineWidth = ts * 0.14; ellPath(c, x, y, rx, ry); c.fill(); c.stroke(); c.lineWidth = ts * 0.06; for (let i = 0; i < 4; i++) { c.strokeStyle = i % 2 ? '#7ff0ff' : '#ff5fa8'; c.beginPath(); c.ellipse(x, y, rx * (0.25 + i * 0.18), ry * (0.25 + i * 0.18), 0, R.t * (2 + i * 0.4) + i, R.t * (2 + i * 0.4) + i + 3.4); c.stroke(); } if (Math.sin(R.t * 7) > 0.8) { c.strokeStyle = '#fff'; c.lineWidth = ts * 0.05; c.beginPath(); let lx = x + (Math.random() - 0.5) * rx, ly = y + ry * 0.6; c.moveTo(lx, ly); for (let i = 0; i < 4; i++) { lx += (Math.random() - 0.5) * ts; ly += ts * 0.8; c.lineTo(lx, ly); } c.stroke(); } } }
  c.restore();
};
(function () { const st = document.createElement('style'); st.textContent = '#p3UI{position:absolute;left:calc(var(--sl,0px) + 14px);top:calc(var(--st,0px) + 92px);display:flex;flex-direction:column;gap:5px;z-index:5;max-width:330px;pointer-events:none}#p3UI .p3top b{font:900 16px/1 var(--font-display);color:#fff}#p3UI .p3b{display:flex;align-items:center;gap:6px}#p3UI .p3b svg{width:22px;height:22px}#p3UI .p3b i{display:block;width:150px;height:12px;border-radius:7px;background:rgba(10,6,24,.75);border:2px solid #160c2c;overflow:hidden}#p3UI .p3b b{display:block;height:100%}' +
  '#p3UI .p3q{font:800 14px/1.25 var(--font-body);color:#ffe46b;background:rgba(10,6,24,.6);padding:5px 8px;border-radius:8px}#p3UI .p3btns{display:flex;flex-wrap:wrap;gap:6px;align-items:center;pointer-events:auto}#p3UI .wbtn svg{width:26px;height:26px}#p3UI .wbtn.off{opacity:.5}#p3UI .p3r{display:flex;align-items:center;gap:3px;font:800 14px/1 var(--font-body);color:#fff}#p3UI .p3r svg{width:20px;height:20px}#p3UI .p3go{background:linear-gradient(#ffe46b,#ff9a14)!important;min-width:120px;color:#160c2c}#p3UI .p3go small{font-size:12px}'; document.head.appendChild(st); })();
