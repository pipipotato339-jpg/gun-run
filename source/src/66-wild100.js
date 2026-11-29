/* ===================== ДИКИЙ СВІТ: 100 НОВИХ БУДІВЕЛЬ, КАТАЛОГ, ЗБЕРЕЖЕННЯ СПОРУД ===================== */
/* Десять видів по десять рівнів: житло лікує, оборона б’є звірів, ферми й майстерні самі добувають ресурси,
   склади збільшують рюкзак, тотеми прискорюють, а чудеса світу вміють усе одразу. Кожна будівля намальована вручну. */
const W100_CATS = [
  { k: 'home', name: 'Житло', eff: 'heal', n: ['Курінь', 'Землянка', 'Хатина', 'Дерев’яний дім', 'Кам’яний дім', 'Двоповерховий дім', 'Садиба', 'Вілла', 'Замок', 'Палац'] },
  { k: 'def', name: 'Оборона', eff: 'dmg', n: ['Кілки', 'Шипи', 'Арбалет', 'Катапульта', 'Гармата', 'Вежа лучників', 'Вежа магів', 'Вежа Тесли', 'Лазерна вежа', 'Статуя дракона'] },
  { k: 'farm', name: 'Ферми', eff: 'prod', res: ['berry', 'wood', 'stone', 'fish', 'meat', 'iron', 'iron', 'gold', 'gold', 'crystal'], n: ['Грядка ягід', 'Лісопилка', 'Каменярня', 'Рибний ставок', 'Мисливська хатка', 'Рудня', 'Глибока шахта', 'Золота копальня', 'Золотий бур', 'Кристальний бур'] },
  { k: 'light', name: 'Світло', eff: 'light', n: ['Ліхтар', 'Свічник', 'Вогняна чаша', 'Гірлянда', 'Кристал-лампа', 'Неоновий стовп', 'Місячний камінь', 'Сонячний диск', 'Маяк', 'Зоряна вежа'] },
  { k: 'store', name: 'Склади', eff: 'cap', n: ['Ящик', 'Бочка', 'Скриня', 'Комора', 'Склад', 'Амбар', 'Сховище', 'Сейф', 'Банк', 'Скарбниця'] },
  { k: 'totem', name: 'Тотеми', eff: 'speed', n: ['Вказівник', 'Вітрячок', 'Тотем вітру', 'Тотем зайця', 'Тотем лисиці', 'Тотем орла', 'Тотем блискавки', 'Вівтар швидкості', 'Крилатий обеліск', 'Тотем урагану'] },
  { k: 'decor', name: 'Прикраси', eff: 'decor', n: ['Прапор', 'Лавка', 'Квітник', 'Опудало', 'Колодязь', 'Арка', 'Фонтан', 'Статуя героя', 'Обеліск', 'Трон'] },
  { k: 'work', name: 'Майстерні', eff: 'prod', res: ['wood', 'stone', 'stone', 'iron', 'iron', 'iron', 'gold', 'gold', 'crystal', 'crystal'], amt: 2, slow: 1.6, n: ['Верстак', 'Гончарня', 'Тесля', 'Кузня', 'Плавильня', 'Велика кузня', 'Ювелірня', 'Монетний двір', 'Алхімічна вежа', 'Фабрика кристалів'] },
  { k: 'pet', name: 'Тварини', eff: 'prod', res: ['meat', 'berry', 'meat', 'fish', 'meat', 'berry', 'fish', 'meat', 'gold', 'crystal'], slow: 0.8, n: ['Будка', 'Вулик', 'Курник', 'Качиний ставок', 'Кошара', 'Сад із бджолами', 'Рибна ферма', 'Стайня', 'Гніздо золотої гуски', 'Печера дракончика'] },
  { k: 'wonder', name: 'Чудеса світу', eff: 'wonder', n: ['Кам’яне коло', 'Піраміда', 'Зикурат', 'Колізей', 'Вежа-годинник', 'Обсерваторія', 'Брама-портал', 'Дерево життя', 'Кристальний шпиль', 'Монумент GUN RUN'] },
];
const W100_COST = [{ wood: 6 }, { wood: 12 }, { wood: 15, stone: 8 }, { wood: 20, stone: 15 }, { stone: 25, iron: 4 }, { stone: 30, iron: 8 }, { iron: 12, gold: 3 }, { iron: 16, gold: 6 }, { gold: 10, crystal: 3 }, { gold: 15, crystal: 8 }];
const W100_PAL = [['#b06a22', '#8a4a12', '#d9a05a'], ['#c98a4a', '#8a5a2a', '#e8c08a'], ['#a8866a', '#6a4a32', '#d8b89a'], ['#9aa6bb', '#6a768b', '#c8d0e0'], ['#8a96ab', '#4a5a78', '#b8c4d8'], ['#d8dce8', '#8a96ab', '#ffffff'], ['#ffc531', '#c47a00', '#fff3b0'], ['#ff8a3d', '#b0501a', '#ffd0a0'], ['#c873ff', '#7a2ad0', '#ecd0ff'], ['#7ff0ff', '#1a9ab8', '#e0fcff']];
const W100 = {};
(function () {
  W100_CATS.forEach((C, ci) => C.n.forEach((name, t) => {
    const id = 'x_' + C.k + t, mul = C.eff === 'wonder' ? 3 : C.eff === 'decor' || C.eff === 'light' ? 0.6 : 1, cost = {};
    for (const k in W100_COST[t]) cost[k] = Math.max(1, Math.round(W100_COST[t][k] * mul));
    const d = { id, ci, t, cat: C, name, cost, eff: C.eff, size: 1.1 + t * 0.09 + (C.eff === 'wonder' ? 0.7 : 0) };
    if (C.eff === 'heal') { d.heal = 300 + t * 130; d.r = 1.6 + t * 0.13; }
    if (C.eff === 'dmg') { d.dps = 500 + t * 380; d.r = 0.9 + t * 0.36; }
    if (C.eff === 'prod') { d.res = C.res[t]; d.amt = (C.amt || 1) + (t >= 8 ? 1 : 0); d.sec = Math.max(8, (30 - t * 1.6) * (C.slow || 1)); }
    if (C.eff === 'light') { d.heal = 40 + t * 12; d.r = 1.3 + t * 0.15; }
    if (C.eff === 'cap') d.cap = 10 * (t + 1);
    if (C.eff === 'speed') { d.bf = 1.15 + t * 0.03; d.r = 2 + t * 0.2; }
    if (C.eff === 'wonder') { d.heal = 500 + t * 80; d.r = 3 + t * 0.15; d.cap = 30 + t * 10; d.bf = 1.2; }
    W100[id] = d;
  }));
})();
function w100Txt(d) {
  if (d.eff === 'heal') return 'Лікує поруч: +' + d.heal;
  if (d.eff === 'dmg') return 'Б’є звірів поруч: ' + d.dps;
  if (d.eff === 'prod') return 'Дає ' + RES_ICON[d.res] + '×' + d.amt + ' кожні ' + Math.round(d.sec) + ' с';
  if (d.eff === 'light') return 'Світить і трохи лікує';
  if (d.eff === 'cap') return 'Рюкзак +' + d.cap;
  if (d.eff === 'speed') return 'Прискорює поруч: +' + Math.round((d.bf - 1) * 100) + '%';
  if (d.eff === 'wonder') return 'Лікує, прискорює, рюкзак +' + d.cap;
  return 'Прикраса для твоєї землі';
}
/* ---- малюнки: полотно 100×100, земля на y=92 ---- */
function w100Draw(c, d, tm) {
  const t = d.t, [A, B2, H] = W100_PAL[t], K = '#160c2c', k = d.cat.k; tm = tm || 0;
  c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = K; c.lineWidth = 3;
  const R = (x, y, w, h, f, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r || 2); else c.rect(x, y, w, h); c.fillStyle = f; c.fill(); c.stroke(); };
  const P = (pts, f) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = f; c.fill(); c.stroke(); };
  const O = (x, y, r, f, ry) => { c.beginPath(); c.ellipse(x, y, r, ry || r, 0, 0, 6.2832); c.fillStyle = f; c.fill(); c.stroke(); };
  const glow = (x, y, r, col) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  c.fillStyle = 'rgba(0,0,0,0.22)'; c.beginPath(); c.ellipse(50, 92, 36, 6, 0, 0, 6.2832); c.fill();
  const roofC = ['#8a9a3a', '#7a5a2a', '#b0501a', '#d8303c', '#3a6ad8', '#2a8a6a', '#d8303c', '#8a3df0', '#3a4a8a', '#ffc531'][t];
  if (k === 'home') {
    const w = 40 + t * 4, h = 26 + (t >= 5 ? 22 : t * 2), x = 50 - w / 2, y = 92 - h;
    if (t >= 8) for (const s of [-1, 1]) { R(50 + s * (w / 2 + 2) - 7, y - 14, 14, h + 14, B2); P([[50 + s * (w / 2 + 2) - 10, y - 14], [50 + s * (w / 2 + 2), y - 34], [50 + s * (w / 2 + 2) + 10, y - 14]], roofC); }
    if (t === 0) { P([[22, 92], [50, 40], [78, 92]], A); P([[42, 92], [50, 66], [58, 92]], K); c.beginPath(); c.moveTo(46, 44); c.lineTo(56, 34); c.moveTo(54, 44); c.lineTo(44, 34); c.stroke(); return; }
    R(x, y, w, h, A); if (t >= 5) { c.beginPath(); c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); c.stroke(); }
    if (t >= 2) R(50 + w / 4, y - 26, 8, 18, B2);
    P([[x - 6, y + 2], [50, y - 24 - t], [x + w + 6, y + 2]], roofC);
    R(45, 92 - 20, 10, 20, B2, 4); c.fillStyle = '#ffe46b'; c.fillRect(52, 81, 2, 2);
    const nw = Math.min(3, 1 + (t >> 1)); for (let i = 0; i < nw; i++) for (let fl = 0; fl < (t >= 5 ? 2 : 1); fl++) { const wx = x + 5 + (i >= 1 ? w - 17 - (i - 1) * 12 : 0), wy = y + 6 + fl * (h / 2); if (wy > 92 - 30 && Math.abs(wx + 5 - 50) < 9) continue; R(wx, wy, 9, 9, '#bfe8ff'); }
    if (t >= 6) { c.beginPath(); c.moveTo(50, y - 24 - t); c.lineTo(50, y - 40 - t); c.stroke(); P([[50, y - 40 - t], [62, y - 36 - t], [50, y - 32 - t]], '#ff5a6a'); }
    if (t >= 2) for (let i = 0; i < 3; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.5 - i * 0.14) + ')'; c.beginPath(); c.arc(54 + w / 4 + Math.sin(tm * 2 + i) * 3, y - 32 - i * 8 - ((tm * 6) % 8), 4 + i, 0, 6.2832); c.fill(); }
  } else if (k === 'def') {
    if (t < 2) { for (let i = 0; i < 5 + t * 2; i++) { const x = 22 + i * (56 / (4 + t * 2)); P([[x - 5, 92], [x, 58 - (i % 2) * 8], [x + 5, 92]], t ? H : A); } return; }
    if (t < 5) { R(26, 78, 48, 12, B2); O(34, 90, 7, A); O(66, 90, 7, A); c.save(); c.translate(50, 72); c.rotate(-0.35 + Math.sin(tm * 2) * 0.05);
      if (t === 2) { R(-6, -4, 40, 8, A); c.beginPath(); c.moveTo(24, -22); c.quadraticCurveTo(40, 0, 24, 22); c.stroke(); P([[44, 0], [34, -4], [34, 4]], H); }
      else if (t === 3) { R(-4, -3, 44, 6, A); O(42, -6, 9, B2); O(42, -8, 5, '#6a768b'); }
      else { R(-8, -9, 44, 18, '#4a5a78', 6); R(30, -11, 10, 22, '#2a3a58', 3); O(-6, 0, 10, '#6a768b'); }
      c.restore(); return; }
    const w = 30 + (t - 5) * 2; R(50 - w / 2, 40, w, 52, A); for (let i = 0; i < 3; i++) R(50 - w / 2 - 4 + i * (w + 8 - 10) / 2, 30, 10, 12, B2); R(45, 72, 10, 20, K, 5); R(46, 50, 8, 10, '#12040a');
    const oc = ['#d9a05a', '#c873ff', '#ffe46b', '#ff2a3c', '#ff7a1a'][t - 5]; glow(50, 18, 22, oc + 'aa'); O(50, 18 + Math.sin(tm * 3) * 2, 8, oc);
    if (t === 9) { P([[36, 26], [30, 8], [44, 18]], '#ff7a1a'); P([[64, 26], [70, 8], [56, 18]], '#ff7a1a'); }
  } else if (k === 'farm' || k === 'pet') {
    const rc = { berry: '#6a4ad8', wood: '#b06a22', stone: '#9aa6bb', fish: '#38b6ff', meat: '#ff8a8a', iron: '#6a768b', gold: '#ffc531', crystal: '#7ff0ff' }[d.res];
    P([[12, 92], [22, 66], [78, 66], [88, 92]], k === 'pet' ? '#8ac850' : '#7a4a22');
    if (d.res === 'fish') { c.beginPath(); c.ellipse(50, 80, 30, 9, 0, 0, 6.2832); c.fillStyle = '#38b6ff'; c.fill(); c.stroke(); const fx = 50 + Math.sin(tm * 1.5) * 16; P([[fx - 8, 80], [fx, 76], [fx + 8, 80], [fx, 84]], '#ff8a3d'); }
    else for (let i = 0; i < 4 + (t >> 1); i++) { const x = 24 + (i % 4) * 16 + (i > 3 ? 8 : 0), y = 76 + (i > 3 ? 9 : 0) + (k === 'pet' ? Math.abs(Math.sin(tm * 3 + i)) * -3 : 0); if (d.res === 'crystal' || d.res === 'gold' || d.res === 'iron' || d.res === 'stone') P([[x - 5, y + 4], [x - 2, y - 7], [x + 4, y - 5], [x + 6, y + 4]], rc); else if (d.res === 'wood') R(x - 5, y - 3, 11, 7, rc, 3); else O(x, y, 4.5, rc); }
    const hw = 22 + t * 2; R(62 - hw / 2, 66 - 20 - t, hw, 22 + t, A); P([[62 - hw / 2 - 4, 48 - t], [62, 30 - t * 2], [62 + hw / 2 + 4, 48 - t]], k === 'pet' ? '#d8303c' : roofC); R(58, 54, 8, 14, B2, 3);
    if (k === 'farm' && t >= 5) { c.save(); c.translate(30, 44); c.rotate(tm * 2); for (let i = 0; i < 4; i++) { c.rotate(1.5708); R(-3, 0, 6, 18, H); } c.restore(); R(28, 44, 4, 24, B2); }
    c.strokeStyle = B2; c.lineWidth = 2.5; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(14 + i * 6, 92); c.lineTo(14 + i * 6, 84); c.stroke(); } c.beginPath(); c.moveTo(12, 87); c.lineTo(46, 87); c.stroke(); c.strokeStyle = K; c.lineWidth = 3;
  } else if (k === 'light') {
    const hh = 34 + t * 4, lc = ['#ffb43c', '#ffe46b', '#ff7a1a', '#ff5fa8', '#7ff0ff', '#c873ff', '#dfe6ff', '#ffe46b', '#ffffff', '#b8a8ff'][t], fl = 0.75 + 0.25 * Math.sin(tm * 6 + t);
    glow(50, 92 - hh, 34 + t * 2, lc + (fl > 0.8 ? '88' : '66'));
    if (t >= 8) { P([[38, 92], [43, 92 - hh + 8], [57, 92 - hh + 8], [62, 92]], t === 8 ? '#f4f4f4' : B2); for (let i = 1; i < 4; i++) { c.fillStyle = '#d8303c'; c.fillRect(40 + i, 92 - i * hh / 4.5, 20 - i * 2, 5); } R(40, 92 - hh - 4, 20, 12, '#2a3a58'); }
    else { R(47, 92 - hh, 6, hh, B2); R(40, 86, 20, 6, A); }
    if (t === 3) for (let i = 0; i < 5; i++) { O(20 + i * 15, 92 - hh + 10 + Math.sin(i * 1.5) * 5, 4, ['#ff5a6a', '#ffe46b', '#2fe08f', '#38b6ff', '#c873ff'][i]); }
    if (t === 2 || t === 7) O(50, 92 - hh, 13, A, 6);
    P([[50, 92 - hh - 16 * fl], [58, 92 - hh - 2], [50, 92 - hh + 6], [42, 92 - hh - 2]], lc); c.fillStyle = '#fff'; c.beginPath(); c.arc(50, 92 - hh - 3, 3, 0, 6.2832); c.fill();
  } else if (k === 'store') {
    if (t === 1) { R(34, 52, 32, 40, A, 10); c.beginPath(); c.moveTo(34, 62); c.lineTo(66, 62); c.moveTo(34, 82); c.lineTo(66, 82); c.stroke(); return; }
    if (t < 3) { R(28, 56, 44, 36, A); if (t === 2) { R(26, 48, 48, 14, B2, 6); R(46, 58, 8, 10, '#ffc531'); } else { c.beginPath(); c.moveTo(28, 56); c.lineTo(72, 92); c.moveTo(72, 56); c.lineTo(28, 92); c.stroke(); } return; }
    const w = 46 + t * 3; R(50 - w / 2, 50, w, 42, A); P([[50 - w / 2 - 5, 52], [50, 26], [50 + w / 2 + 5, 52]], t >= 7 ? '#4a5a78' : roofC); R(40, 64, 20, 28, B2);
    if (t >= 7) { O(50, 78, 8, '#c8d0e0'); c.beginPath(); c.moveTo(50, 72); c.lineTo(50, 84); c.moveTo(44, 78); c.lineTo(56, 78); c.stroke(); } else { c.beginPath(); c.moveTo(50, 64); c.lineTo(50, 92); c.stroke(); }
    if (t >= 8) { for (let i = 0; i < 4; i++) R(50 - w / 2 + 3 + i * (w - 12) / 3, 52, 6, 40, H); c.fillStyle = '#ffc531'; c.font = '900 14px sans-serif'; c.textAlign = 'center'; c.fillText('$', 50, 46); }
    for (let i = 0; i < Math.min(3, t - 2); i++) R(14 + i * 5, 80 - i * 10, 12, 12, '#d9a05a');
  } else if (k === 'totem') {
    const n = 2 + (t >> 1); for (let i = 0; i < n; i++) { const y = 92 - (i + 1) * 15; R(40, y, 20, 15, i % 2 ? A : H, 3); c.fillStyle = K; c.fillRect(44, y + 4, 3, 3); c.fillRect(53, y + 4, 3, 3); c.fillRect(46, y + 10, 8, 2); }
    const ty = 92 - n * 15; if (t >= 1) { const fl = Math.sin(tm * 5) * 6; P([[40, ty + 6], [14, ty - 8 + fl], [24, ty + 10]], roofC); P([[60, ty + 6], [86, ty - 8 + fl], [76, ty + 10]], roofC); }
    if (t >= 6) { glow(50, ty - 8, 20, '#ffe46baa'); P([[52, ty - 20], [44, ty - 6], [50, ty - 6], [46, ty + 2], [58, ty - 10], [52, ty - 10]], '#ffe46b'); } else P([[50, ty - 12], [58, ty], [42, ty]], B2);
    for (let i = 0; i < 3; i++) { const u = (tm * 0.8 + i / 3) % 1; c.strokeStyle = 'rgba(255,255,255,' + (0.7 * (1 - u)) + ')'; c.lineWidth = 2; c.beginPath(); c.moveTo(18 + u * 60, 60 - i * 14); c.lineTo(30 + u * 60, 60 - i * 14); c.stroke(); } c.strokeStyle = K; c.lineWidth = 3;
  } else if (k === 'decor') {
    if (t === 0) { R(47, 30, 5, 62, B2); const w = Math.sin(tm * 4) * 4; P([[52, 32], [80, 38 + w], [52, 52]], '#ff5a6a'); }
    else if (t === 1) { R(22, 70, 56, 7, A); R(22, 56, 56, 6, A); R(26, 77, 6, 15, B2); R(68, 77, 6, 15, B2); }
    else if (t === 2) { R(20, 78, 60, 14, '#7a4a22', 5); for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(28 + i * 11, 78); c.lineTo(28 + i * 11, 64); c.strokeStyle = '#2a8a3a'; c.stroke(); c.strokeStyle = K; O(28 + i * 11, 60 + Math.sin(tm * 2 + i) * 2, 6, ['#ff5a6a', '#ffe46b', '#ff5fa8', '#c873ff', '#fff'][i]); } }
    else if (t === 3) { R(48, 40, 4, 52, B2); R(28, 52, 44, 4, B2); P([[36, 46], [64, 46], [60, 74], [40, 74]], '#d8303c'); O(50, 34, 10, '#ffe0a0'); P([[36, 28], [64, 28], [50, 12]], '#c98a4a'); }
    else if (t === 4) { R(30, 66, 40, 26, '#9aa6bb', 4); R(28, 36, 4, 32, B2); R(68, 36, 4, 32, B2); P([[22, 40], [50, 22], [78, 40]], roofC); c.fillStyle = '#12243a'; c.beginPath(); c.ellipse(50, 68, 16, 4, 0, 0, 6.2832); c.fill(); c.stroke(); }
    else if (t === 5) { c.lineWidth = 12; c.strokeStyle = K; c.beginPath(); c.moveTo(26, 92); c.lineTo(26, 54); c.arc(50, 54, 24, Math.PI, 0); c.lineTo(74, 92); c.stroke(); c.lineWidth = 7; c.strokeStyle = H; c.stroke(); c.strokeStyle = K; c.lineWidth = 3; O(50, 30, 6, '#ffc531'); }
    else if (t === 6) { O(50, 86, 34, '#9aa6bb', 7); O(50, 84, 28, '#38b6ff', 5); R(46, 58, 8, 26, '#c8d0e0'); O(50, 58, 12, '#c8d0e0', 4); c.strokeStyle = '#bfe8ff'; c.lineWidth = 2.5; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { c.beginPath(); c.moveTo(50, 54); c.quadraticCurveTo(50 + s * (10 + i * 8), 30 + Math.sin(tm * 5 + i) * 3, 50 + s * (16 + i * 10), 82); c.stroke(); } c.strokeStyle = K; c.lineWidth = 3; }
    else if (t === 7) { R(34, 76, 32, 16, '#9aa6bb'); R(44, 46, 12, 30, H); O(50, 38, 9, H); c.beginPath(); c.moveTo(56, 52); c.lineTo(72, 30); c.stroke(); P([[72, 30], [70, 18], [78, 26]], '#ffc531'); P([[40, 52], [28, 60], [36, 68]], B2); }
    else if (t === 8) { P([[40, 92], [44, 24], [50, 12], [56, 24], [60, 92]], H); c.fillStyle = B2; for (let i = 0; i < 4; i++) c.fillRect(46, 34 + i * 12, 8, 4); glow(50, 12, 14, '#7ff0ffaa'); }
    else { R(30, 60, 40, 32, '#d8303c', 4); R(26, 20, 48, 44, '#ffc531', 8); R(32, 28, 36, 30, '#d8303c', 5); for (const x of [26, 74]) O(x, 20, 6, '#ffc531'); R(22, 60, 8, 14, '#ffc531'); R(70, 60, 8, 14, '#ffc531'); }
  } else if (k === 'work') {
    const w = 44 + t * 3; R(50 - w / 2, 52, w, 40, A); P([[50 - w / 2 - 4, 54], [50 - w / 2 - 4, 44], [50, 34 - t], [50 + w / 2 + 4, 44], [50 + w / 2 + 4, 54]], roofC); R(50 + w / 4 - 5, 22 - t, 10, 24, B2);
    for (let i = 0; i < 3; i++) { c.fillStyle = 'rgba(' + (t >= 8 ? '200,115,255' : '90,90,100') + ',' + (0.55 - i * 0.15) + ')'; c.beginPath(); c.arc(50 + w / 4 + Math.sin(tm * 2 + i) * 4, 14 - t - i * 9 - ((tm * 8) % 9), 5 + i * 1.5, 0, 6.2832); c.fill(); }
    R(40, 66, 20, 26, '#12040a', 3); glow(50, 80, 14, (t >= 6 ? '#ffe46b' : '#ff7a1a') + 'cc');
    c.save(); c.translate(50 - w / 2 + 12, 62); c.rotate(tm * 1.5); for (let i = 0; i < 6; i++) { c.rotate(1.047); R(-2.5, 5, 5, 6, H); } c.restore(); O(50 - w / 2 + 12, 62, 6, H); O(50 - w / 2 + 12, 62, 2, K);
    if (t >= 3) { P([[68, 92], [70, 84], [86, 84], [88, 92]], '#4a5a78'); R(72, 78, 12, 6, '#6a768b'); }
  } else {
    if (t === 0) { for (let i = 0; i < 7; i++) { const a = i / 7 * 6.2832, x = 50 + Math.cos(a) * 30, y = 82 + Math.sin(a) * 8; R(x - 5, y - 26, 10, 26, i % 2 ? A : H, 3); } glow(50, 76, 16, '#7ff0ff88'); }
    else if (t === 1) { P([[10, 92], [50, 22], [90, 92]], '#e8c88a'); P([[50, 22], [90, 92], [62, 92]], '#c9a05a'); c.strokeStyle = '#b08a4a'; c.lineWidth = 2; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(10 + i * 8, 92 - i * 14); c.lineTo(90 - i * 8, 92 - i * 14); c.stroke(); } c.strokeStyle = K; c.lineWidth = 3; P([[50, 22], [44, 32], [56, 32]], '#ffc531'); }
    else if (t === 2) { for (let i = 0; i < 4; i++) R(14 + i * 9, 74 - i * 16, 72 - i * 18, 18, i % 2 ? '#c9a05a' : '#e8c88a'); R(44, 14, 12, 12, '#ffc531'); R(46, 74, 8, 18, K); }
    else if (t === 3) { c.beginPath(); c.ellipse(50, 70, 40, 22, 0, 0, 6.2832); c.fillStyle = '#e8dcc8'; c.fill(); c.stroke(); c.beginPath(); c.ellipse(50, 66, 28, 12, 0, 0, 6.2832); c.fillStyle = '#d9a05a'; c.fill(); c.stroke(); for (let i = 0; i < 7; i++) R(15 + i * 10.5, 72, 7, 14, K, 3.5); }
    else if (t === 4) { R(38, 30, 24, 62, A); P([[34, 32], [50, 8], [66, 32]], roofC); O(50, 46, 9, '#fff'); c.beginPath(); c.moveTo(50, 46); c.lineTo(50 + Math.cos(tm) * 6, 46 + Math.sin(tm) * 6); c.moveTo(50, 46); c.lineTo(50 + Math.cos(tm / 12) * 4, 46 + Math.sin(tm / 12) * 4); c.stroke(); R(45, 74, 10, 18, B2, 5); }
    else if (t === 5) { R(30, 60, 40, 32, '#d8dce8'); c.beginPath(); c.arc(50, 60, 22, Math.PI, 0); c.closePath(); c.fillStyle = '#9aa6bb'; c.fill(); c.stroke(); c.save(); c.translate(50, 50); c.rotate(-0.7 + Math.sin(tm * 0.5) * 0.2); R(-4, -30, 8, 26, '#4a5a78'); c.restore(); R(45, 76, 10, 16, B2); }
    else if (t === 6) { c.lineWidth = 12; c.strokeStyle = K; c.beginPath(); c.ellipse(50, 56, 26, 34, 0, 0, 6.2832); c.stroke(); c.lineWidth = 7; c.strokeStyle = '#9aa6bb'; c.stroke(); c.strokeStyle = K; c.lineWidth = 3; c.save(); c.beginPath(); c.ellipse(50, 56, 23, 31, 0, 0, 6.2832); c.clip(); c.fillStyle = '#3a1a70'; c.fillRect(0, 0, 100, 100); c.strokeStyle = '#c873ff'; c.lineWidth = 4; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(50, 56, 6 + i * 8, tm * 3 + i * 2, tm * 3 + i * 2 + 3.6); c.stroke(); } c.restore(); c.strokeStyle = K; c.lineWidth = 3; }
    else if (t === 7) { R(44, 50, 12, 42, '#8a5a2a'); glow(50, 36, 40, '#7dff9a66'); for (const [x, y, r] of [[32, 44, 16], [68, 44, 16], [50, 26, 20], [40, 34, 14], [60, 34, 14]]) O(x, y + Math.sin(tm * 1.5 + x) * 1.5, r, '#2fe08f'); for (let i = 0; i < 5; i++) O(30 + i * 10, 30 + (i % 2) * 14, 3.5, '#ff5fa8'); }
    else if (t === 8) { glow(50, 40, 40, '#7ff0ff77'); P([[50, 4 + Math.sin(tm * 2) * 2], [64, 50], [56, 92], [44, 92], [36, 50]], '#7ff0ff'); P([[50, 4], [64, 50], [50, 44]], '#e0fcff'); P([[26, 92], [30, 60], [38, 92]], '#1a9ab8'); P([[62, 92], [72, 54], [76, 92]], '#1a9ab8'); }
    else { R(26, 78, 48, 14, '#4a5a78'); R(34, 66, 32, 12, '#6a768b'); glow(50, 36, 34, '#ffe46b88'); c.save(); c.translate(50, 38); c.rotate(Math.sin(tm) * 0.1); const pts = []; for (let i = 0; i < 10; i++) { const a = -1.5708 + i * 0.6283, r = i % 2 ? 11 : 26; pts.push([Math.cos(a) * r, Math.sin(a) * r]); } P(pts, '#ffc531'); c.restore(); R(46, 56, 8, 12, '#ffc531'); }
  }
}
const _w100Spr = new Map();
function w100Sprite(d, anim) {
  const fr = anim ? Math.floor(performance.now() / 110) % 8 : 0, key = d.id + ':' + fr; let cv = _w100Spr.get(key);
  if (!cv) { cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'); c.scale(1.28, 1.28); try { w100Draw(c, d, fr * 0.785); } catch (e) { /* */ } _w100Spr.set(key, cv); }
  return cv;
}
const _w100Url = {};
function w100Url(d) { return _w100Url[d.id] || (_w100Url[d.id] = w100Sprite(d, false).toDataURL()); }
/* ---- споруди в дикому світі (острови) ---- */
function w100List() { const sv = isSave(); return sv.b100 || (sv.b100 = []); }
function w100Zone(b) {
  const d = W100[b.id], { ox, oy } = isOrigin(), x = b.wx - ox, y = b.wy - oy; if (!d || x < 1 || y < 1 || x >= G.w - 1 || y >= G.h - 1) return;
  const p = G.player; isZone('heal', x + 0.5, y + 0.5, { team: p ? p.team : 0, owner: p, r: d.heal || d.dps ? d.r : 0.01, heal: d.heal || 0, dps: d.dps || 0, tick: 0.5, bld: b.id, f: b });
}
const _isBuild100 = isBuild;
isBuild = function (keep) { _isBuild100(keep); const I = G.isl; if (!I || I.under || I.dark) return; for (const b of w100List()) w100Zone(b); };
const _dwz100 = window.drawWildZone;
window.drawWildZone = function (ctx, z, X, Y, ts) {
  const d = z.bld && W100[z.bld]; if (!d) return _dwz100 ? _dwz100(ctx, z, X, Y, ts) : false;
  const x = X(z.x), y = Y(z.y), s = ts * d.size * 1.5;
  if (G.isl && G.isl.bm && (d.r || 0) > 0.5) { ctx.save(); ctx.globalAlpha = 0.13; ctx.fillStyle = d.dps ? '#ff4867' : d.bf && !d.heal ? '#ffe46b' : '#2fe08f'; circPath(ctx, x, y, d.r * ts); ctx.fill(); ctx.restore(); }
  ctx.drawImage(w100Sprite(d, true), x - s / 2, y - s * 0.86, s, s);
  const f = z.f; if (f && f.pop > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, f.pop); ctx.font = '900 ' + Math.round(ts * 0.36) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 4; const tx = '+' + d.amt + ' ' + RES_ICON[d.res]; ctx.strokeText(tx, x, y - s * 0.8 - (1.5 - f.pop) * ts * 0.5); ctx.fillText(tx, x, y - s * 0.8 - (1.5 - f.pop) * ts * 0.5); ctx.restore(); }
  return true;
};
/* рюкзак росте від складів і чудес */
const _wCap100 = wCap;
wCap = function () { let n = _wCap100(); const L = S.isl && S.isl.b100; if (L) for (const b of L) { const d = W100[b.id]; if (d && d.cap) n += d.cap; } return n; };
function w100Spot() { const p = G.player, a = p.facing || 0; return { x: Math.floor(p.x + Math.cos(a) * 1.4), y: Math.floor(p.y + Math.sin(a) * 1.4) }; }
function w100Check(id) {
  const I = G && G.isl; if (!I || !G.player) return 'no'; if (I.under || I.dark) return 'Будувати можна лише на поверхні'; if (I.fly || I.boat) return 'Спершу стань на землю';
  const s = w100Spot(), { ox, oy } = isOrigin(), t = tAt(s.x, s.y); if (t !== T_FLOOR && t !== T_BUSH) return 'Тут немає місця';
  { const d0 = W100[id], rr = d0 && d0.size > 1.6 ? 2 : 1; for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) { const q = tAt(s.x + dx, s.y + dy); if (q === T_WATER || q === -1) return 'Надто близько до води: відійди далі на землю'; if (q === T_WALL && !dx && Math.abs(dy) < 2) return 'Тут немає місця'; } }
  const L = w100List(); if (L.some((b) => Math.abs(b.wx - (s.x + ox)) < 2 && Math.abs(b.wy - (s.y + oy)) < 2)) return 'Тут уже щось стоїть';
  const d = W100[id]; if (d && d.eff === 'wonder' && L.some((b) => b.id === id)) return 'Це чудо світу в тебе вже є';
  if (L.length >= 400) return 'Забагато будівель: розбери щось';
  return '';
}
const _step100 = stepPlay;
stepPlay = function (dt) {
  _step100(dt);
  const I = G && G.isl; if (!I || G.paused || !G.player || G.player.dead) return;
  const p = G.player, Inv = wSave().inv;
  for (const z of G.zones) {
    const d = z.bld && W100[z.bld]; if (!d) continue; const f = z.f; if (f.pop > 0) f.pop -= dt;
    if (d.bf && Math.hypot(p.x - z.x, p.y - z.y) < d.r) { p.boostT = Math.max(p.boostT || 0, 0.4); p.boostF = d.bf; }
    if (d.eff === 'prod') { f.pt = (f.pt || 0) + dt; if (f.pt >= d.sec) { f.pt = 0; if (isBag() + d.amt <= wCap()) { Inv[d.res] = (Inv[d.res] || 0) + d.amt; f.pop = 1.5; saveSoon(); } } }
  }
};
/* ---- каталог ---- */
let _w100Skip = false;
ACT.w100Open = function (ci) {
  const I = G && G.isl; if (!I) return; ci = ci == null ? (I.catTab || 0) : +ci || 0; I.catTab = ci; G.paused = true;
  const Inv = wSave().inv, can = (c) => Object.keys(c).every((k) => (Inv[k] || 0) >= c[k]);
  const tabs = W100_CATS.map((C, i) => '<button class="w1-tab' + (i === ci ? ' on' : '') + '" data-act="w100Open" data-arg="' + i + '"><img src="' + w100Url(W100['x_' + C.k + '4']) + '"><span>' + esc(C.name) + '</span></button>').join('');
  const cards = W100_CATS[ci].n.map((nm, t) => { const d = W100['x_' + W100_CATS[ci].k + t], ok = can(d.cost); return '<button class="w1-card' + (ok ? '' : ' off') + '" data-act="w100Pick" data-arg="' + d.id + '"><img src="' + w100Url(d) + '"><b>' + esc(d.name) + '</b><small>' + w100Txt(d) + '</small><i>' + costTxt(d.cost) + '</i></button>'; }).join('');
  if (modalOpen()) { _w100Skip = true; closeModal(); }
  openModal({ title: '🏠 ' + 'Каталог будівель' + ' · 100', body: '<div class="w1-tabs">' + tabs + '</div><div class="w1-grid">' + cards + '</div>', onClose: () => { if (_w100Skip) { _w100Skip = false; return; } if (G) G.paused = false; }, actions: [{ label: 'Закрити', c: 'dark', act: 'closeModal' }] });
};
ACT.w100Menu = function () { ACT.w100Open(null); };
ACT.w100Pick = function (id) { const I = G && G.isl; if (!I || !W100[id]) return; I.sel = id; I.bm = true; closeModal(); toast('🏠 ' + W100[id].name + ': ' + 'стань, де хочеш, і натисни «Поставити»', 'good'); isHud(); };
ACT.w100Put = function () {
  const I = G && G.isl, d = I && W100[I.sel]; if (!d) return;
  const bad = w100Check(d.id); if (bad) { toast(bad, 'bad'); Sound.play('deny'); return; }
  if (!wPay(d.cost)) { toast('Не вистачає ресурсів', 'bad'); Sound.play('deny'); return; }
  const s = w100Spot(), { ox, oy } = isOrigin(), b = { id: d.id, wx: s.x + ox, wy: s.y + oy }; w100List().push(b); w100Zone(b);
  Sound.play('bloom'); burstFx(s.x + 0.5, s.y + 0.5, 16, '#ffc531', { smax: 3, life: 0.6 }); setBanner('🏠 ' + d.name, 'good', 1.2); saveSoon(); isHud();
};
ACT.w100Del = function () {
  const I = G && G.isl; if (!I) return; const p = G.player, { ox, oy } = isOrigin(), L = w100List(); let bi = -1, bd = 2.6;
  L.forEach((b, i) => { const dd = Math.hypot(b.wx - ox + 0.5 - p.x, b.wy - oy + 0.5 - p.y); if (dd < bd) { bd = dd; bi = i; } });
  if (bi < 0) { toast('Поруч немає твоїх будівель', 'bad'); return; }
  const b = L.splice(bi, 1)[0], d = W100[b.id], Inv = wSave().inv; if (d) for (const k in d.cost) Inv[k] = (Inv[k] || 0) + Math.floor(d.cost[k] / 2);
  G.zones = G.zones.filter((z) => z.f !== b); Sound.play('break', 0.6); toast('🔨 ' + 'Розібрано: половина ресурсів повернулась', ''); saveSoon(); isHud();
};
ACT.w100Done = function () { const I = G && G.isl; if (I) { I.bm = false; I.sel = null; isHud(); } };
const _isHud100 = isHud;
isHud = function () {
  _isHud100();
  const I = G && G.isl, el = document.getElementById('isleUI'); if (!I || !el) return; const bt = el.querySelector('.is-btns'); if (!bt) return;
  const sel = W100[I.sel], Inv = wSave().inv, can = sel && Object.keys(sel.cost).every((k) => (Inv[k] || 0) >= sel.cost[k]);
  const key = (I.sel || '') + (I.bm ? 1 : 0) + (can ? 1 : 0); if (bt.dataset.w1 === key && bt.querySelector('.w1-cat')) return; bt.dataset.w1 = key;
  bt.querySelectorAll('.w1-x').forEach((b) => b.remove());
  let h = '<button class="wbtn w1-x w1-cat" data-isa="w100Menu"><img src="' + w100Url(W100.x_home4) + '"><small>' + 'Будівлі' + '</small></button>';
  if (sel) h += '<button class="wbtn w1-x w1-put' + (can ? '' : ' off') + '" data-isa="w100Put"><img src="' + w100Url(sel) + '"><small>' + 'Поставити' + '</small></button>';
  if (I.bm) h += '<button class="wbtn w1-x" data-isa="w100Del"><img src="' + w100Url(W100.x_def0) + '"><small>' + 'Розібрати' + '</small></button><button class="wbtn w1-x" data-isa="w100Done"><small>✖ ' + 'Готово' + '</small></button>';
  bt.insertAdjacentHTML('beforeend', h);
};
/* підказка, куди стане будівля */
const _dec100 = drawModeDecals;
drawModeDecals = function (ctx, X, Y, ts) {
  _dec100(ctx, X, Y, ts);
  const I = G && G.isl; if (!I || !I.bm || !I.sel || !G.player || G.player.dead) return;
  const s = w100Spot(), ok = !w100Check(I.sel);
  ctx.save(); ctx.globalAlpha = 0.5 + Math.sin(performance.now() / 180) * 0.2; ctx.fillStyle = ok ? 'rgba(47,224,143,0.35)' : 'rgba(255,72,103,0.35)'; ctx.strokeStyle = ok ? '#2fe08f' : '#ff4867'; ctx.lineWidth = ts * 0.06; ctx.setLineDash([ts * 0.15, ts * 0.1]); ctx.fillRect(X(s.x), Y(s.y), ts, ts); ctx.strokeRect(X(s.x) + 2, Y(s.y) + 2, ts - 4, ts - 4); ctx.restore();
};
(function () { const st = document.createElement('style'); st.textContent = '.w1-tabs{display:flex;gap:6px;overflow-x:auto;padding-bottom:8px}.w1-tab{flex:none;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 10px;border-radius:12px;border:3px solid #160c2c;background:#3a2a6a;color:#fff;font:800 12px/1 var(--font-body)}.w1-tab.on{background:#ffc531;color:#160c2c}.w1-tab img{width:38px;height:38px}' +
  '.w1-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;max-height:52vh;overflow-y:auto}.w1-card{display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px;border-radius:12px;border:3px solid #160c2c;background:linear-gradient(#4a3a8a,#2a1a5a);color:#fff;min-width:0}.w1-card.off{filter:grayscale(.7);opacity:.75}.w1-card img{width:64px;height:64px}.w1-card b{font:900 13px/1.1 var(--font-display)}.w1-card small{font:700 10px/1.15 var(--font-body);color:#cfc3f5}.w1-card i{font:800 11px/1 var(--font-body);font-style:normal;color:#ffe46b}' +
  '.wbtn.w1-x img{width:30px;height:30px}.wbtn.w1-put{background:linear-gradient(#b8ffe8,#2ccfa4)!important}@media(max-width:700px){.w1-grid{grid-template-columns:repeat(3,1fr)}}'; document.head.appendChild(st); })();
