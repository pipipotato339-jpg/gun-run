/* ===================== 20 НОВИХ БІЙЦІВ, МАГАЗИН ЗА КАТЕГОРІЯМИ, ІВЕНТ «ПОЛЮВАННЯ» ===================== */
/* Універсальний вигляд: зачіска, головний убір і зброя задаються параметрами */
CHAR_DRAW.gen = function (ctx, P) {
  const { C, L } = P;
  legs(ctx, P, L.legs || shade(L.body, -0.3), 0.11);
  circPath(ctx, -0.25, -0.42, 0.07); fs(ctx, C(L.skin));
  rrPath(ctx, -0.23, -0.67, 0.46, 0.43, 0.12); fs(ctx, C(L.body));
  if (L.belt) { rrPath(ctx, -0.23, -0.36, 0.46, 0.07, 0.03); fs(ctx, C(L.belt)); }
  if (L.cape) { ctx.beginPath(); ctx.moveTo(-0.24, -0.66); ctx.lineTo(-0.36, -0.2); ctx.lineTo(-0.1, -0.3); ctx.closePath(); fs(ctx, C(L.cape)); }
  circPath(ctx, 0, -0.9, 0.25); fs(ctx, C(L.skin));
  const hs = L.hs || 0;
  if (hs === 1) { ctx.beginPath(); ctx.moveTo(-0.27, -0.88); ctx.quadraticCurveTo(-0.3, -1.2, 0, -1.2); ctx.quadraticCurveTo(0.3, -1.2, 0.27, -0.88); ctx.quadraticCurveTo(0.1, -1.02, -0.27, -0.88); ctx.closePath(); fs(ctx, C(L.hair)); }
  else if (hs === 2) { for (const s of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(s * 0.14 - 0.08, -1.08); ctx.lineTo(s * 0.17, -1.34); ctx.lineTo(s * 0.14 + 0.08, -1.08); ctx.closePath(); fs(ctx, C(L.hair)); } ctx.beginPath(); ctx.ellipse(0, -1.04, 0.26, 0.1, 0, Math.PI, 0); fs(ctx, C(L.hair)); }
  else if (hs === 3) { ctx.beginPath(); ctx.moveTo(-0.27, -0.9); ctx.quadraticCurveTo(-0.34, -0.45, -0.18, -0.5); ctx.lineTo(-0.2, -1.0); ctx.closePath(); fs(ctx, C(L.hair)); ctx.beginPath(); ctx.moveTo(0.27, -0.9); ctx.quadraticCurveTo(0.34, -0.45, 0.18, -0.5); ctx.lineTo(0.2, -1.0); ctx.closePath(); fs(ctx, C(L.hair)); ctx.beginPath(); ctx.ellipse(0, -1.05, 0.27, 0.12, 0, Math.PI, 0); fs(ctx, C(L.hair)); }
  const hat = L.hat || 0;
  if (hat === 1) { ctx.beginPath(); ctx.arc(0, -1.0, 0.26, Math.PI, 0); ctx.closePath(); fs(ctx, C(L.hatc)); rrPath(ctx, 0, -1.02, 0.34, 0.06, 0.03); fs(ctx, C(L.hatc)); }
  else if (hat === 2) { ctx.beginPath(); ctx.moveTo(-0.24, -1.06); ctx.lineTo(0.04, -1.55); ctx.lineTo(0.24, -1.06); ctx.closePath(); fs(ctx, C(L.hatc)); ctx.beginPath(); ctx.ellipse(0, -1.06, 0.34, 0.06, 0, 0, TAU); fs(ctx, C(L.hatc)); }
  else if (hat === 3) { ctx.beginPath(); ctx.moveTo(-0.22, -1.08); ctx.lineTo(-0.2, -1.28); ctx.lineTo(-0.1, -1.16); ctx.lineTo(0, -1.32); ctx.lineTo(0.1, -1.16); ctx.lineTo(0.2, -1.28); ctx.lineTo(0.22, -1.08); ctx.closePath(); fs(ctx, C(L.hatc)); }
  else if (hat === 4) { ctx.beginPath(); ctx.ellipse(0, -1.12, 0.22, 0.06, 0, 0, TAU); ctx.lineWidth = 0.04; ctx.strokeStyle = C(L.hatc); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 0.05; }
  else if (hat === 5) { for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 0.16, -1.15, 0.07, 0.16, s * 0.3, 0, TAU); fs(ctx, C(L.hatc)); } }
  if (L.mask) { rrPath(ctx, -0.2, -0.98, 0.4, 0.1, 0.04); fs(ctx, C(L.mask)); }
  eyes(ctx, P, 0.095, -0.88, 0.058); smile(ctx, 0, -0.77, 0.045);
  const wp = L.wp || 0;
  armDraw(ctx, P, (c) => { genWeapon(c, P, L, wp); });
};
MODEL3.gen = function (L) {
  const out = humanoid(L, { legs: L.legs || shade(L.body, -0.3) });
  const hs = L.hs || 0;
  if (hs === 1) out.push(P3('sph', L.hair, [0, 0.95, -0.05], [0.275, 0.25, 0.25]));
  if (hs === 2) { out.push(P3('sph', L.hair, [0, 1.0, -0.04], [0.27, 0.18, 0.26])); for (const s of [-1, 0, 1]) out.push(P3('cone', L.hair, [s * 0.13, 1.2, -0.02], [0.06, 0.12, 0.06], { r: [0, 0, -s * 0.3] })); }
  if (hs === 3) { out.push(P3('sph', L.hair, [0, 0.92, -0.06], [0.28, 0.27, 0.26])); out.push(P3('cone', L.hair, [-0.2, 0.68, -0.05], [0.08, 0.2, 0.08], { r: [Math.PI, 0, 0] }), P3('cone', L.hair, [0.2, 0.68, -0.05], [0.08, 0.2, 0.08], { r: [Math.PI, 0, 0] })); }
  const hat = L.hat || 0;
  if (hat === 1) out.push(P3('sph', L.hatc, [0, 1.02, 0], [0.27, 0.16, 0.27]), P3('box', L.hatc, [0, 1.0, 0.24], [0.14, 0.015, 0.08]));
  if (hat === 2) out.push(P3('cone', L.hatc, [0, 1.3, 0], [0.22, 0.28, 0.22]), P3('cyl', L.hatc, [0, 1.06, 0], [0.36, 0.02, 0.36]));
  if (hat === 3) out.push(P3('cyl', L.hatc, [0, 1.15, 0], [0.2, 0.06, 0.2]), P3('cone', L.hatc, [0, 1.27, 0.18], [0.04, 0.07, 0.04]), P3('cone', L.hatc, [0.16, 1.27, -0.08], [0.04, 0.07, 0.04]), P3('cone', L.hatc, [-0.16, 1.27, -0.08], [0.04, 0.07, 0.04]));
  if (hat === 4) out.push(P3('cyl', L.hatc, [0, 1.25, 0], [0.2, 0.012, 0.2], { em: 1 }));
  if (hat === 5) out.push(P3('sph', L.hatc, [-0.15, 1.2, 0], [0.06, 0.15, 0.04], { r: [0, 0, 0.3] }), P3('sph', L.hatc, [0.15, 1.2, 0], [0.06, 0.15, 0.04], { r: [0, 0, -0.3] }));
  if (L.mask) out.push(P3('box', L.mask, [0, 0.95, 0.2], [0.2, 0.05, 0.05]));
  if (L.cape) out.push(P3('box', L.cape, [0, 0.5, -0.2], [0.2, 0.28, 0.02], { r: [0.12, 0, 0] }));
  if (L.belt) out.push(P3('cyl', L.belt, [0, 0.34, 0], [0.22, 0.03, 0.18]));
  const wp = L.wp || 0;
  if (wp === 0) out.push(P3('box', L.wc, [0.2, 0.52, 0.36], [0.06, 0.07, 0.15], { g: 'arm' }));
  if (wp === 1) out.push(P3('box', L.wc, [0.2, 0.52, 0.48], [0.02, 0.04, 0.24], { g: 'arm' }));
  if (wp === 2) out.push(P3('cyl', '#8a5a34', [0.2, 0.52, 0.45], [0.02, 0.25, 0.02], { g: 'arm', r: [Math.PI / 2, 0, 0] }), P3('sph', L.wc, [0.2, 0.52, 0.72], [0.08, 0.08, 0.08], { g: 'arm', em: 1 }));
  if (wp === 3) out.push(P3('box', L.wc, [0.2, 0.52, 0.32], [0.02, 0.22, 0.02], { g: 'arm' }));
  if (wp === 4) out.push(P3('sph', L.wc, [0.2, 0.52, 0.36], [0.12, 0.12, 0.12], { g: 'arm' }));
  return out;
};
/* [id, ім’я, рідкість, роль, опис, hp, швидкість, вигляд, атака, супер] */
const A_ = {
  shot: (dmg, range) => ({ kind: 'bullet', range: range || 8.5, speed: 17, dmg, r: 0.17, sph: 0.25, shape: 'dot', sfx: 'pew' }),
  fan: (n, dmg) => ({ kind: 'spread', count: n, spread: 0.4, range: 7, speed: 16, dmg, r: 0.16, sph: 0.1, shape: 'dot', sfx: 'shotgun' }),
  slash: (dmg) => ({ kind: 'melee', range: 2.2, arc: 1.7, dmg, sph: 0.25, sfx: 'punch' }),
  lob: (dmg) => ({ kind: 'lob', range: 7.5, dmg, splash: 1.3, flight: 0.6, sph: 0.25, sfx: 'throw' }),
  burst: (dmg) => ({ kind: 'burst', count: 3, delay: 0.08, range: 8.5, speed: 20, dmg, r: 0.15, sph: 0.1, shape: 'dot', sfx: 'pew' }),
  dash: (dmg) => ({ kind: 'dash', range: 3, dmg, sph: 0.25, sfx: 'swish' }),
};
const S_ = {
  wave: (dmg) => ({ kind: 'spread', count: 9, spread: 1.2, range: 8, speed: 17, dmg, r: 0.2, knock: 1.5, wallBreak: true, sfx: 'shotgun' }),
  leap: (dmg) => ({ kind: 'leap', range: 7, dmg, splash: 2, flight: 0.65, wallBreak: true, knock: 2, sfx: 'slam' }),
  heal: (h) => ({ kind: 'zone', range: 6, zr: 2.4, zt: 4.5, heal: h, dps: 350, sfx: 'bloom' }),
  big: (dmg) => ({ kind: 'bullet', range: 11, speed: 24, dmg, r: 0.32, pierce: true, wallBreak: true, sfx: 'laser' }),
  pull: (dps) => ({ kind: 'vortex', range: 6.5, zr: 2.6, zt: 2.6, dps, pull: 3.4, sfx: 'whirl' }),
  turret: () => ({ kind: 'turret', range: 3.2, sfx: 'build' }),
  wall: () => ({ kind: 'wall', range: 4.5, len: 5, sfx: 'slam' }),
  storm: (dmg) => ({ kind: 'lob', range: 8, dmg, splash: 2.2, flight: 0.8, wallBreak: true, sfx: 'boom' }),
};
const NEWB = [
  ['bdzhilka', 'Бджілка', 'rare', 'Стрілець', 'Літає між квітами й жалить швидше, ніж ти встигнеш моргнути.', 3000, 2.9, { body: '#ffc531', skin: '#ffd8b8', hair: '#3a2a1a', hs: 1, hat: 5, hatc: '#3a2a1a', belt: '#3a2a1a', wp: 4, wc: '#ffe46b' }, A_.burst(380), S_.big(1800)],
  ['kovpak', 'Ковпак', 'rare', 'Метальник', 'Кухар-чарівник. Його каструлі літають краще за птахів.', 3300, 2.7, { body: '#f4efe2', skin: '#f2c49c', hat: 2, hatc: '#ffffff', wp: 4, wc: '#9aa6bb' }, A_.lob(950), S_.storm(1500)],
  ['zirka', 'Зірка', 'super', 'Стрілець', 'Співачка з далекої планети. Її ноти б’ють прямо в ціль.', 3100, 2.8, { body: '#ff4fa8', skin: '#ffd8b8', hair: '#7ff0ff', hs: 3, hat: 4, hatc: '#ffe46b', wp: 4, wc: '#ff9cf5' }, A_.shot(820, 9), S_.wave(600)],
  ['bronia', 'Броня', 'super', 'Танк', 'Робот-охоронець, який колись стеріг склад іграшок.', 5800, 2.5, { body: '#6a7a9a', skin: '#c7d0e6', hat: 1, hatc: '#ffc531', wp: 0, wc: '#3a4a6a' }, A_.fan(4, 450), S_.leap(1400)],
  ['lisovyk', 'Лісовик', 'epic', 'Підтримка', 'Старий дух лісу. Лікує друзів і плутає ворогів корінням.', 3800, 2.7, { body: '#3e8a3a', skin: '#c9a070', hair: '#d9e6c0', hs: 1, hat: 0, cape: '#2a5a2a', wp: 2, wc: '#7dff6a' }, A_.shot(700, 8), S_.heal(800)],
  ['ninzia', 'Тінь', 'epic', 'Асасинка', 'Мовчазна ніндзя. Ніхто не бачив її обличчя.', 3000, 3.0, { body: '#2a2240', skin: '#ffd2ad', hair: '#160c2c', hs: 1, mask: '#160c2c', belt: '#d1294b', wp: 1, wc: '#c7d0e6' }, A_.dash(950), S_.big(1600)],
  ['pirat', 'Боцман', 'epic', 'Ударник', 'Старий морський вовк. Його мушкет гримить, як гроза.', 4200, 2.65, { body: '#7a2a2a', skin: '#e8b890', hat: 2, hatc: '#160c2c', belt: '#3a2a1a', wp: 0, wc: '#8a5a34' }, A_.fan(5, 380), S_.wave(560)],
  ['vidma', 'Відьмочка', 'epic', 'Контроль', 'Добра відьма-студентка. Заклинання поки виходять трохи завеликі.', 3200, 2.75, { body: '#5a2a9a', skin: '#ffd8b8', hair: '#ff8a1a', hs: 3, hat: 2, hatc: '#3a1a6a', wp: 2, wc: '#b45cff' }, A_.lob(880), S_.pull(560)],
  ['kibr', 'Кібр', 'mythic', 'Стрілець', 'Кіберхлопець із неоновим лазером і швидкими руками.', 3300, 2.85, { body: '#1a1a3a', skin: '#ffd2ad', hair: '#38ffb0', hs: 2, mask: '#38ffb0', wp: 0, wc: '#38ffb0' }, A_.burst(420), S_.big(2000)],
  ['hrim', 'Грім', 'mythic', 'Танк', 'Велетень-коваль. Його молот кличе блискавку.', 6200, 2.55, { body: '#9a5a2a', skin: '#e8b890', hair: '#3a2a1a', hs: 1, belt: '#3a2a1a', wp: 2, wc: '#9aa6bb' }, A_.slash(1300), S_.leap(1700)],
  ['snizhka', 'Сніжинка', 'mythic', 'Контроль', 'Принцеса морозу. Від її подиху замерзають навіть озера.', 3400, 2.75, { body: '#9fd8ff', skin: '#f4f8ff', hair: '#ffffff', hs: 3, hat: 3, hatc: '#7ff0ff', wp: 2, wc: '#e0fbff' }, A_.shot(780, 8.5), S_.pull(520)],
  ['kotyk', 'Мурчик', 'super', 'Асасин', 'Вуличний кіт у капюшоні. Дев’ять життів — і всі в бою.', 3100, 3.05, { body: '#ff8a1a', skin: '#ffc89a', hair: '#ff8a1a', hs: 0, hat: 5, hatc: '#ff8a1a', wp: 1, wc: '#ffffff' }, A_.slash(980), S_.leap(1200)],
  ['kosmo', 'Космо', 'epic', 'Будівельник', 'Інженер з орбітальної станції. Будує все, що бачить.', 3600, 2.7, { body: '#ffffff', skin: '#ffd2ad', hat: 1, hatc: '#38b6ff', belt: '#ff4867', wp: 0, wc: '#38b6ff' }, A_.shot(760, 8), S_.turret()],
  ['muliar', 'Муляр', 'rare', 'Будівельник', 'Мовчазний будівельник із цеглою під рукою.', 4400, 2.6, { body: '#d9a35a', skin: '#e8b890', hat: 1, hatc: '#ffc531', wp: 4, wc: '#b8683d' }, A_.lob(900), S_.wall()],
  ['drakosha', 'Дракоша', 'legendary', 'Стрілець', 'Малий дракончик, що вилупився з вогняного яйця.', 4000, 2.8, { body: '#2fa84a', skin: '#7dff6a', hat: 5, hatc: '#ffc531', cape: '#ff4867', wp: 4, wc: '#ff8a1a' }, A_.fan(3, 700), S_.storm(1900)],
  ['korolevna', 'Королівна', 'legendary', 'Підтримка', 'Юна королева, яка сама веде свою армію в бій.', 4300, 2.7, { body: '#d1294b', skin: '#ffd8b8', hair: '#ffcf3a', hs: 3, hat: 3, hatc: '#ffc531', cape: '#7a2cd6', wp: 2, wc: '#ffe46b' }, A_.shot(850, 9), S_.heal(1100)],
  ['bandura', 'Бандура', 'super', 'Підтримка', 'Мандрівний музикант. Його пісня підбадьорює всю команду.', 3500, 2.7, { body: '#2a7ee0', skin: '#f2c49c', hair: '#3a2a1a', hs: 1, hat: 1, hatc: '#d1294b', wp: 3, wc: '#c98a3a' }, A_.shot(720, 8.5), S_.heal(750)],
  ['shakhtar', 'Шахтар', 'rare', 'Ударник', 'Шахтар із ліхтарем на касці. Під землею — як удома.', 4600, 2.6, { body: '#3a3a5a', skin: '#e8b890', hat: 1, hatc: '#ffc531', belt: '#8a5a34', wp: 4, wc: '#9aa6bb' }, A_.slash(1100), S_.storm(1400)],
  ['robo', 'Робо-Пес', 'mythic', 'Ударник', 'Відданий механічний пес. Гавкає ракетами.', 4100, 2.9, { body: '#c7d0e6', skin: '#9aa6bb', hat: 5, hatc: '#c7d0e6', mask: '#38b6ff', wp: 0, wc: '#ff4867' }, A_.burst(460), S_.wave(620)],
  ['tsar', 'Цар Пітьми', 'legendary', 'Контроль', 'Таємничий володар тіней. Ходять чутки, що він знає секрет полігону.', 4500, 2.75, { body: '#1a0f2e', skin: '#d8d2e6', hair: '#3a1a6a', hs: 2, hat: 3, hatc: '#7a2cd6', cape: '#3a1a6a', wp: 2, wc: '#ff2a3c' }, A_.shot(900, 9), S_.pull(700)],
];
for (const n of NEWB) {
  if (BR[n[0]]) continue;
  const def = { id: n[0], name: n[1], rarity: n[2], role: n[3], bio: n[4], hp: n[5], speed: n[6], reload: 1.4, ammo: 3,
    attack: Object.assign({ name: 'Атака', desc: '' }, n[8]), super: Object.assign({ name: 'Супер', desc: '' }, n[9]),
    gadget: { name: 'Ривок', desc: 'Миттєвий ривок на 3 клітинки в напрямку руху.', fx: 'dash' }, star: { name: 'Загартування', desc: 'Отримує на 15% менше шкоди.', mods: { taken: 0.85 } }, hyper: { desc: 'Супер сильніший.' },
    look: Object.assign({ type: 'gen' }, n[7]), skins: [BASE_SKIN] };
  BRAWLERS.push(def); BR[def.id] = def;
  if (S && S.b && !S.b[def.id]) S.b[def.id] = { owned: false, lvl: 1, tr: 0, best: 0, gad: false, star: false, hyp: false, skins: ['base'], skin: 'base' };
}
/* додаткові скини для нових бійців */
NEWB.forEach((n, bi) => { const d = BR[n[0]]; if (d.skins.length > 1) return; for (let k = 0; k < 2; k++) { const th = SKIN_THEMES[(bi * 2 + k + 3) % SKIN_THEMES.length]; const look = {}; for (const key in d.look) { const v = d.look[key]; if (typeof v === 'string' && v[0] === '#' && key !== 'skin') look[key] = hueShift(v, th[2], th[3], th[4]); } d.skins.push({ id: th[0], name: th[1], price: [79, 149][k], look }); } });

/* ===================== МАГАЗИН ЗА КАТЕГОРІЯМИ + БЕЗКОШТОВНА СКРИНЯ В МАГАЗИНІ ===================== */
SCREENS.lobby = _lobbyFC;
const SHOP_CATS = [['all', 'Усе'], ['free', 'Безкоштовно'], ['deals', 'Акції'], ['chests', 'Скрині'], ['res', 'Ресурси'], ['skins', 'Скини']];
const _shopM = SCREENS.shop;
SCREENS.shop = function () {
  let h = _shopM.call(this);
  const ready = freeChestLeft() <= 0;
  const fc = '<div class="ssec fcsec" data-cat="free"><div class="h3 o2">Безкоштовна скриня <small>кожні 4 години</small></div><div class="srow"><button class="wheel-card fc-card" data-act="freeChest"><span class="fc-ic">' + dropIcon('rare') + '</span><span class="wc-t o2">' + (ready ? 'Забрати' : fmtDur(freeChestLeft())) + '</span>' + (ready ? '<span class="badge dot"></span>' : '') + '</button></div></div>';
  h = h.replace('<div class="shop scroller x">', '<div class="shop scroller x">' + fc);
  const cat = UI.shopCat || 'all';
  const tabs = '<div class="shop-tabs">' + SHOP_CATS.map((c) => '<button class="btn sm ' + (c[0] === cat ? 'yellow' : 'dark') + '" data-act="shopCat" data-arg="' + c[0] + '"><span class="lbl o2 fit">' + c[1] + '</span></button>').join('') + '</div>';
  return h.replace('<div class="body"><div class="shop scroller x">', '<div class="body shopb">' + tabs + '<div class="shop scroller x">');
};
ACT.shopCat = function (c) { UI.shopCat = c; UI.render('shop'); };
function shopCatFilter() {
  if (UI.cur !== 'shop') return;
  const cat = UI.shopCat || 'all';
  const map = { free: /fcsec|wheelsec|Подарунок|Безкошт|Free|Darmo|Бесплат/i, deals: /newsec|Новинки|Пропозиції|Акц|New|Daily|Nowo|Ofert|Новинк|Предлож/i, chests: /Скрин|Chest|Skrzyn|Сундук|Кристали й|Gems &|Kryszta|Кристаллы и/i, res: /Енерг|Монет|Energy|Coin|Energ|Monet|Энерг/i, skins: /Скин|Skin|Skór/i };
  document.querySelectorAll('#s-shop .ssec').forEach((s) => {
    if (cat === 'all') { s.style.display = ''; return; }
    const txt = s.className + ' ' + (s.querySelector('.h3') ? s.querySelector('.h3').textContent : '') + ' ' + s.textContent.slice(0, 400);
    s.style.display = map[cat].test(txt) ? '' : 'none';
  });
}
const _renderS = UI.render; UI.render = function (id, a) { const r = _renderS.call(this, id, a); if (id === 'shop') setTimeout(shopCatFilter, 0); return r; };
const _showS = UI.show; UI.show = function (id, a, np) { const r = _showS.call(this, id, a, np); if (id === 'shop') setTimeout(shopCatFilter, 0); return r; };

/* ===================== ІВЕНТ «ПОЛЮВАННЯ»: нагороди за перемоги над суперниками ===================== */
EVENT.name = 'Полювання'; EVENT.mode = 'bounty';
EVENT.desc = 'Перемагай суперників у будь-якому режимі: кожна перемога над бійцем дає 5 мисливських очок, а за перемогу в бою — бонус. Збирай очки й забирай нагороди.';
evWindow = function () { const d = new Date(); const day = (d.getDay() + 6) % 7; const start = new Date(d); start.setHours(0, 0, 0, 0); start.setDate(d.getDate() - day); const end = new Date(start); end.setDate(start.getDate() + 7); return { active: true, start, end, key: 'w' + start.toDateString() }; };
ACT.evPlay = function () { UI.matchmake('bounty', false); };
const _amrHunt = applyMatchResult;
applyMatchResult = function (o) {
  const kills = G && G.player && G.player.st ? (G.player.st.kills || 0) : 0;
  const out = _amrHunt(o);
  if (!o.online && o.modeId !== 'training') { evSync(); const add = kills * 5 + (o.result === 'win' || (o.rank && o.rank <= 2) ? 5 : 0); S.ev.pts += add; if (add) out.dust = (out.dust || 0); saveSoon(); }
  return out;
};
/* метеорити більше не падають: це звичайні бої */
UI.eventNext = false;
(function () {
  const st = document.createElement('style');
  st.textContent = '.body.shopb{display:flex;flex-direction:column;gap:8px}.body.shopb .shop{flex:1 1 auto;min-height:0}.shop-tabs{display:flex;gap:8px;flex:0 0 auto}.shop-tabs .btn{min-width:0;flex:1 1 0;height:44px;padding:0 8px}.fc-card{background:linear-gradient(#2fe08f,#128a52)}.fc-ic .ico,.fc-ic svg{width:120px;height:120px}';
  document.head.appendChild(st);
})();

/* ===================== УЛЬТРА-РІДКІСТЬ: 5 НАЙСИЛЬНІШИХ БІЙЦІВ ===================== */
RARITY.ultra = { name: 'Ультра', c1: '#ff7ae0', c2: '#5a1ad6' };
if (!RARITY_ORDER.includes('ultra')) RARITY_ORDER.push('ultra');
RARITY_PRICE.ultra = 1499;
/* сильні, але жоден удар не забирає більше третини здоров’я звичайного бійця */
const ULTRA = [
  ['ultra_zor', 'Зореносець', 'Стрілець', 'Небесний лицар, що носить на щиті уламок зірки.', 6200, 2.9, { body: '#1a1a4a', skin: '#e6f2ff', hat: 3, hatc: '#ffe46b', cape: '#ff2ad4', belt: '#ffe46b', wp: 1, wc: '#9ff6ff' },
    { name: 'Зоряний клинок', desc: 'Черга з 4 зоряних лез, що летять крізь суперників.', kind: 'burst', count: 4, delay: 0.07, range: 9.5, speed: 22, dmg: 420, r: 0.18, pierce: true, sph: 0.12, shape: 'glow', sfx: 'laser' },
    { name: 'Падіння зірки', desc: 'Промінь зірки ламає стіни й пронизує всіх на шляху.', kind: 'bullet', range: 13, speed: 30, dmg: 1900, r: 0.4, pierce: true, wallBreak: true, sfx: 'laser' }],
  ['ultra_bur', 'Пожирач Бур', 'Контроль', 'Вітер, що набув форми. Де він проходить, там стихає навіть грім.', 6000, 2.85, { body: '#3a5a9a', skin: '#c7d0e6', hair: '#e7f2ff', hs: 2, mask: '#9ff6ff', cape: '#1c4fb8', wp: 2, wc: '#7ff0ff' },
    { name: 'Шквал', desc: 'Віяло з 6 поривів вітру.', kind: 'spread', count: 6, spread: 0.55, range: 7.5, speed: 18, dmg: 300, r: 0.18, knock: 0.8, sph: 0.08, shape: 'glow', sfx: 'shotgun' },
    { name: 'Око бурі', desc: 'Величезний вир затягує й ранить суперників.', kind: 'vortex', range: 7.5, zr: 3.2, zt: 3.2, dps: 800, pull: 4.2, sfx: 'whirl' }],
  ['ultra_chas', 'Хранитель Часу', 'Підтримка', 'Мовчазний мудрець. Кажуть, він бачив усі бої наперед.', 5800, 2.8, { body: '#5a2a9a', skin: '#ffe0c8', hair: '#ffffff', hs: 1, hat: 4, hatc: '#ffe46b', cape: '#ffc531', wp: 2, wc: '#ffe46b' },
    { name: 'Мить', desc: 'Далекий точний постріл часу.', kind: 'bullet', range: 10.5, speed: 24, dmg: 1250, r: 0.2, sph: 0.3, shape: 'glow', sfx: 'pew' },
    { name: 'Петля часу', desc: 'Зона, що сильно лікує союзників і пече суперників.', kind: 'zone', range: 7, zr: 3, zt: 5, heal: 1400, dps: 550, sfx: 'bloom' }],
  ['ultra_bez', 'Королева Безодні', 'Метальник', 'Володарка глибин. Її корона світиться навіть на дні моря.', 5600, 2.8, { body: '#0a2a4a', skin: '#9ff6ff', hair: '#2a5fe0', hs: 3, hat: 3, hatc: '#7ff0ff', cape: '#160c2c', wp: 4, wc: '#38b6ff' },
    { name: 'Сфера глибин', desc: 'Кидає сферу через стіни. Широкий вибух.', kind: 'lob', range: 8.5, dmg: 1300, splash: 1.7, flight: 0.55, sph: 0.25, sfx: 'throw' },
    { name: 'Цунамі', desc: 'Гігантська хвиля, що ламає стіни й відкидає всіх.', kind: 'lob', range: 9, dmg: 2100, splash: 2.6, flight: 0.8, wallBreak: true, sfx: 'boom' }],
  ['ultra_kol', 'Залізний Колос', 'Танк', 'Велетень із залізного серця гори. Нічого не боїться.', 9200, 2.55, { body: '#6a7a9a', skin: '#9aa6bb', hat: 1, hatc: '#ff8a1a', mask: '#ff2a3c', belt: '#3a4a6a', wp: 4, wc: '#ff8a1a' },
    { name: 'Розлам', desc: 'Широкий удар молотом зблизька.', kind: 'melee', range: 2.6, arc: 2.2, dmg: 1400, sph: 0.24, sfx: 'punch' },
    { name: 'Землетрус', desc: 'Стрибок, що трощить стіни й відкидає всіх навколо.', kind: 'leap', range: 8, dmg: 2000, splash: 2.6, flight: 0.7, wallBreak: true, knock: 2.6, sfx: 'slam' }],
];
for (const u of ULTRA) {
  if (BR[u[0]]) continue;
  const def = { id: u[0], name: u[1], rarity: 'ultra', role: u[2], bio: u[3], hp: u[4], speed: u[5], reload: 1.15, ammo: 3, attack: u[7], super: u[8],
    gadget: { name: 'Ультра-щит', desc: 'На 3 секунди: на 40% менше шкоди та швидший рух.', fx: 'roar' }, star: { name: 'Ультра-сила', desc: 'Отримує на 15% менше шкоди.', mods: { taken: 0.85 } }, hyper: { desc: 'Супер сильніший.' },
    look: Object.assign({ type: 'gen' }, u[6]), skins: [BASE_SKIN] };
  BRAWLERS.push(def); BR[def.id] = def;
  if (S && S.b && !S.b[def.id]) S.b[def.id] = { owned: false, lvl: 1, tr: 0, best: 0, gad: false, star: false, hyp: false, skins: ['base'], skin: 'base' };
}

/* ===================== ЗГЕНЕРОВАНІ БІЙЦІ — РАЗОМ 1000, у кожного свої атака й супер ===================== */
(function () {
  const W = (uk, en, pl, ru) => ({ uk, en, pl, ru });
  const RANKS = W(['Капітан', 'Агент', 'Майстер', 'Доктор', 'Сержант', 'Професор', 'Лицар', 'Барон', 'Шериф', 'Пілот', 'Генерал', 'Командир', 'Мандрівник', 'Ковбой', 'Детектив', 'Механік', 'Чарівник', 'Пірат', 'Самурай', 'Козак', 'Вікінг', 'Штурман', 'Розвідник', 'Граф', 'Ніндзя'],
    ['Captain', 'Agent', 'Master', 'Doctor', 'Sergeant', 'Professor', 'Sir', 'Baron', 'Sheriff', 'Pilot', 'General', 'Commander', 'Wanderer', 'Cowboy', 'Detective', 'Mechanic', 'Wizard', 'Pirate', 'Samurai', 'Cossack', 'Viking', 'Navigator', 'Scout', 'Count', 'Ninja'],
    ['Kapitan', 'Agent', 'Mistrz', 'Doktor', 'Sierżant', 'Profesor', 'Rycerz', 'Baron', 'Szeryf', 'Pilot', 'Generał', 'Dowódca', 'Wędrowiec', 'Kowboj', 'Detektyw', 'Mechanik', 'Czarodziej', 'Pirat', 'Samuraj', 'Kozak', 'Wiking', 'Nawigator', 'Zwiadowca', 'Hrabia', 'Ninja'],
    ['Капитан', 'Агент', 'Мастер', 'Доктор', 'Сержант', 'Профессор', 'Рыцарь', 'Барон', 'Шериф', 'Пилот', 'Генерал', 'Командир', 'Странник', 'Ковбой', 'Детектив', 'Механик', 'Чародей', 'Пират', 'Самурай', 'Казак', 'Викинг', 'Штурман', 'Разведчик', 'Граф', 'Ниндзя']);
  const NOUNS = W(['Ворон', 'Лис', 'Бобер', 'Їжак', 'Тигр', 'Сокіл', 'Вовк', 'Кит', 'Лев', 'Ведмідь', 'Орел', 'Барсук', 'Кріт', 'Хом’як', 'Пінгвін', 'Дельфін', 'Краб', 'Восьминіг', 'Носоріг', 'Бегемот', 'Жираф', 'Зубр', 'Лось', 'Кабан', 'Ягуар', 'Гепард', 'Пантера', 'Рись', 'Тюлень', 'Морж', 'Павич', 'Фламінго', 'Пелікан', 'Гусак', 'Півень', 'Козел', 'Баран', 'Верблюд', 'Слон', 'Дракон'],
    ['Raven', 'Fox', 'Beaver', 'Hedgehog', 'Tiger', 'Falcon', 'Wolf', 'Whale', 'Lion', 'Bear', 'Eagle', 'Badger', 'Mole', 'Hamster', 'Penguin', 'Dolphin', 'Crab', 'Octopus', 'Rhino', 'Hippo', 'Giraffe', 'Bison', 'Moose', 'Boar', 'Jaguar', 'Cheetah', 'Panther', 'Lynx', 'Seal', 'Walrus', 'Peacock', 'Flamingo', 'Pelican', 'Goose', 'Rooster', 'Goat', 'Ram', 'Camel', 'Elephant', 'Dragon'],
    ['Kruk', 'Lis', 'Bóbr', 'Jeż', 'Tygrys', 'Sokół', 'Wilk', 'Wieloryb', 'Lew', 'Niedźwiedź', 'Orzeł', 'Borsuk', 'Kret', 'Chomik', 'Pingwin', 'Delfin', 'Krab', 'Ośmiornica', 'Nosorożec', 'Hipopotam', 'Żyrafa', 'Żubr', 'Łoś', 'Dzik', 'Jaguar', 'Gepard', 'Pantera', 'Ryś', 'Foka', 'Mors', 'Paw', 'Flaming', 'Pelikan', 'Gąsior', 'Kogut', 'Kozioł', 'Baran', 'Wielbłąd', 'Słoń', 'Smok'],
    ['Ворон', 'Лис', 'Бобр', 'Ёж', 'Тигр', 'Сокол', 'Волк', 'Кит', 'Лев', 'Медведь', 'Орёл', 'Барсук', 'Крот', 'Хомяк', 'Пингвин', 'Дельфин', 'Краб', 'Осьминог', 'Носорог', 'Бегемот', 'Жираф', 'Зубр', 'Лось', 'Кабан', 'Ягуар', 'Гепард', 'Пантера', 'Рысь', 'Тюлень', 'Морж', 'Павлин', 'Фламинго', 'Пеликан', 'Гусь', 'Петух', 'Козёл', 'Баран', 'Верблюд', 'Слон', 'Дракон']);
  const ATKN = {
    shot: W(['Влучний постріл', 'Блискавка', 'Голка', 'Промінь'], ['Sharp Shot', 'Bolt', 'Needle', 'Beam'], ['Celny strzał', 'Błyskawica', 'Igła', 'Promień'], ['Меткий выстрел', 'Молния', 'Игла', 'Луч']),
    fan: W(['Віяло', 'Дріб', 'Град', 'Розсип'], ['Fan', 'Buckshot', 'Hail', 'Scatter'], ['Wachlarz', 'Śrut', 'Grad', 'Rozprysk'], ['Веер', 'Дробь', 'Град', 'Россыпь']),
    burst: W(['Черга', 'Трійка', 'Стрімка серія', 'Кулемет'], ['Burst', 'Triple', 'Rapid Series', 'Minigun'], ['Seria', 'Trójka', 'Szybka seria', 'Karabin'], ['Очередь', 'Тройка', 'Быстрая серия', 'Пулемёт']),
    lob: W(['Бомба', 'Граната', 'Ядро', 'Кидок'], ['Bomb', 'Grenade', 'Cannonball', 'Throw'], ['Bomba', 'Granat', 'Kula armatnia', 'Rzut'], ['Бомба', 'Граната', 'Ядро', 'Бросок']),
    slash: W(['Удар', 'Розмах', 'Рубка', 'Кулак'], ['Strike', 'Swing', 'Chop', 'Fist'], ['Cios', 'Zamach', 'Cięcie', 'Pięść'], ['Удар', 'Размах', 'Рубка', 'Кулак']),
    dash: W(['Ривок', 'Наскок', 'Стрибок', 'Кидок вперед'], ['Dash', 'Pounce', 'Leap', 'Lunge'], ['Zryw', 'Skok', 'Wypad', 'Natarcie'], ['Рывок', 'Наскок', 'Прыжок', 'Выпад']),
  };
  const SUPN = {
    big: W(['Мегапромінь', 'Гарматний постріл', 'Спис світла', 'Пробій'], ['Mega Beam', 'Cannon Shot', 'Spear of Light', 'Breakthrough'], ['Megapromień', 'Strzał z działa', 'Włócznia światła', 'Przebicie'], ['Мегалуч', 'Пушечный выстрел', 'Копьё света', 'Пробой']),
    leap: W(['Метеор', 'Гуп', 'Зліт', 'Падіння'], ['Meteor', 'Slam', 'Soar', 'Crash'], ['Meteor', 'Huk', 'Wzlot', 'Upadek'], ['Метеор', 'Бух', 'Взлёт', 'Падение']),
    storm: W(['Артобстріл', 'Вулкан', 'Буря', 'Вибух'], ['Barrage', 'Volcano', 'Storm', 'Blast'], ['Ostrzał', 'Wulkan', 'Burza', 'Wybuch'], ['Артобстрел', 'Вулкан', 'Буря', 'Взрыв']),
    heal: W(['Оаза', 'Джерело', 'Світло', 'Сад'], ['Oasis', 'Spring', 'Light', 'Garden'], ['Oaza', 'Źródło', 'Światło', 'Ogród'], ['Оазис', 'Родник', 'Свет', 'Сад']),
    pull: W(['Вир', 'Чорна діра', 'Смерч', 'Магніт'], ['Whirlpool', 'Black Hole', 'Twister', 'Magnet'], ['Wir', 'Czarna dziura', 'Trąba', 'Magnes'], ['Водоворот', 'Чёрная дыра', 'Смерч', 'Магнит']),
    wave: W(['Хвиля', 'Шквал', 'Залп', 'Салют'], ['Wave', 'Squall', 'Volley', 'Salute'], ['Fala', 'Szkwał', 'Salwa', 'Salut'], ['Волна', 'Шквал', 'Залп', 'Салют']),
    turret: W(['Турель', 'Гармата', 'Вежа', 'Дрон'], ['Turret', 'Cannon', 'Tower', 'Drone'], ['Wieżyczka', 'Działo', 'Wieża', 'Dron'], ['Турель', 'Пушка', 'Башня', 'Дрон']),
    wall: W(['Фортеця', 'Барикада', 'Стіна', 'Бастіон'], ['Fortress', 'Barricade', 'Wall', 'Bastion'], ['Forteca', 'Barykada', 'Mur', 'Bastion'], ['Крепость', 'Баррикада', 'Стена', 'Бастион']),
  };
  const DESC = {
    shot: W('Один постріл на {r} клітинок.', 'A single shot reaching {r} tiles.', 'Pojedynczy strzał na {r} pól.', 'Одиночный выстрел на {r} клеток.'),
    fan: W('Віяло з {n} куль. Що ближче, то сильніше.', 'A fan of {n} shots. Stronger up close.', 'Wachlarz {n} pocisków. Im bliżej, tym mocniej.', 'Веер из {n} пуль. Чем ближе, тем сильнее.'),
    burst: W('Швидка черга з {n} пострілів.', 'A quick burst of {n} shots.', 'Szybka seria {n} strzałów.', 'Быстрая очередь из {n} выстрелов.'),
    lob: W('Кидок через стіни з вибухом.', 'A throw over walls that explodes.', 'Rzut przez ściany z wybuchem.', 'Бросок через стены со взрывом.'),
    slash: W('Сильний удар зблизька.', 'A heavy close-range hit.', 'Mocny cios z bliska.', 'Сильный удар вблизи.'),
    dash: W('Ривок, що ранить усіх на шляху.', 'A dash that hurts everyone in the way.', 'Zryw raniący wszystkich na drodze.', 'Рывок, ранящий всех на пути.'),
    big: W('Потужний снаряд крізь стіни й суперників.', 'A powerful shot through walls and enemies.', 'Potężny pocisk przez ściany i wrogów.', 'Мощный снаряд сквозь стены и врагов.'),
    leap: W('Стрибок із ударом по площі.', 'A leap with an area slam.', 'Skok z uderzeniem obszarowym.', 'Прыжок с ударом по площади.'),
    storm: W('Великий вибух, що ламає стіни.', 'A big blast that breaks walls.', 'Duży wybuch niszczący ściany.', 'Большой взрыв, ломающий стены.'),
    heal: W('Зона лікує союзників і пече суперників.', 'A zone that heals allies and burns enemies.', 'Strefa leczy sojuszników i parzy wrogów.', 'Зона лечит союзников и жжёт врагов.'),
    pull: W('Вир затягує й ранить суперників.', 'A vortex pulls in and hurts enemies.', 'Wir wciąga i rani wrogów.', 'Воронка затягивает и ранит врагов.'),
    wave: W('Широкий залп, що відкидає.', 'A wide volley that knocks back.', 'Szeroka salwa, która odrzuca.', 'Широкий залп, отбрасывающий врагов.'),
    turret: W('Ставить турель, що стріляє сама.', 'Places a turret that shoots on its own.', 'Stawia wieżyczkę, która sama strzela.', 'Ставит турель, стреляющую сама.'),
    wall: W('Миттєво зводить стіну-укриття.', 'Instantly raises a wall for cover.', 'Natychmiast stawia mur-osłonę.', 'Мгновенно возводит стену-укрытие.'),
  };
  const HOBBY = W(['гучні вибухи', 'тихі засідки', 'швидкі перемоги', 'старі мапи', 'нічні бої', 'командну гру', 'кущі на арені', 'солодкі пиріжки', 'дощові дні', 'зоряне небо'], ['loud explosions', 'quiet ambushes', 'quick wins', 'old maps', 'night battles', 'teamwork', 'arena bushes', 'sweet pies', 'rainy days', 'starry skies'], ['głośne wybuchy', 'ciche zasadzki', 'szybkie wygrane', 'stare mapy', 'nocne walki', 'grę zespołową', 'krzaki na arenie', 'słodkie pierożki', 'deszczowe dni', 'gwiaździste niebo'], ['громкие взрывы', 'тихие засады', 'быстрые победы', 'старые карты', 'ночные бои', 'командную игру', 'кусты на арене', 'сладкие пирожки', 'дождливые дни', 'звёздное небо']);
  const BIO = W('Боєць із характером. Найбільше любить ', 'A fighter with character. Loves ', 'Wojownik z charakterem. Najbardziej lubi ', 'Боец с характером. Больше всего любит ');
  const L = __LANG in RANKS ? __LANG : 'uk';
  const GADS = [{ fx: 'dash', n: 'Ривок', d: 'Миттєвий ривок на 3 клітинки в напрямку руху.' }, { fx: 'heal', n: 'Перекус', d: 'Миттєво відновлює 1500 здоров’я.' }, { fx: 'push', n: 'Відштовх', d: 'Відкидає суперників поруч і сповільнює їх.' }, { fx: 'boost', n: 'Реактивний ранець', d: 'На 3 секунди рух швидший на 45%.' }, { fx: 'roar', n: 'Рик', d: 'На 3 секунди: на 40% менше шкоди та швидший рух.' }, { fx: 'reload', n: 'Перезапуск', d: 'Миттєво відновлює весь боєзапас.' }, { fx: 'wall', n: 'Укриття', d: 'Ставить три блоки стіни прямо перед собою.' }];
  const STARS = [{ n: 'Загартування', d: 'Отримує на 15% менше шкоди.', m: { taken: 0.85 } }, { n: 'Швидкі руки', d: 'Перезаряджання на 20% швидше.', m: { reload: 0.8 } }];
  const ROLES = [['Стрілець', ['shot', 'burst'], ['big', 'wave']], ['Танк', ['slash', 'fan'], ['leap', 'wave']], ['Метальник', ['lob'], ['storm', 'leap']], ['Підтримка', ['shot', 'burst'], ['heal']], ['Асасинка', ['dash', 'slash'], ['leap', 'big']], ['Контроль', ['shot', 'fan'], ['pull', 'wave']], ['Ударник', ['fan', 'burst'], ['wave', 'storm']], ['Будівельник', ['lob', 'shot'], ['turret', 'wall']]];
  const HPB = [3300, 5600, 3200, 3400, 3000, 3400, 4300, 4200];
  const PAL = ['#ff4867', '#38b6ff', '#2fe08f', '#ffc531', '#b45cff', '#ff8a1a', '#7ff0ff', '#3a2a5e', '#e8eef7', '#2a7ee0', '#d1294b', '#5a3a2a', '#ff6ab0', '#7dff6a', '#9aa6bb', '#160c2c', '#ffe46b', '#1c4fb8', '#3e8a3a', '#c98a3a'];
  const SKINS = ['#ffd8b8', '#f2c49c', '#e8b890', '#c98a5a', '#8a5a3a', '#ffe0c8', '#c9a070', '#9ff6ff', '#c7d0e6', '#7dff6a'];
  const tr = (s) => __t(__UK.indexOf(s)) || s;
  const TOTAL = 1000 - BRAWLERS.filter((b) => !/^g\d+$/.test(b.id)).length;
  const rnd = mulberry(hashStr('gunrun-1000'));
  const pk = (a) => a[Math.floor(rnd() * a.length)];
  const rarAt = (i) => { const f = i / TOTAL; return f < 0.3 ? 'rare' : f < 0.55 ? 'super' : f < 0.75 ? 'epic' : f < 0.9 ? 'mythic' : 'legendary'; };
  const used = new Set();
  for (let i = 0; i < TOTAL; i++) {
    const id = 'g' + String(i + 1).padStart(i < 99 ? 2 : 3, '0');
    let ri = (i * 7) % 25, ni = (i * 3 + Math.floor(i / 25)) % 40; while (used.has(ri * 40 + ni)) ni = (ni + 1) % 40; used.add(ri * 40 + ni);
    const name = RANKS[L][ri] + ' ' + NOUNS[L][ni];
    const role = ROLES[i % ROLES.length], rar = rarAt(i), m = { rare: 1, super: 1.06, epic: 1.12, mythic: 1.18, legendary: 1.25 }[rar];
    const ak = pk(role[1]), sk = pk(role[2]);
    const atk = ak === 'shot' ? { kind: 'bullet', range: 7.5 + Math.floor(rnd() * 4), speed: 16 + Math.floor(rnd() * 8), dmg: Math.round((750 + rnd() * 300) * m), r: 0.16, pierce: rnd() < 0.15, sph: 0.25, shape: pk(['dot', 'glow', 'shard', 'spark']), bounce: rnd() < 0.12 ? 1 : 0, slowHit: rnd() < 0.12 ? 0.6 : 0, sfx: 'pew' }
      : ak === 'fan' ? { kind: 'spread', count: 3 + Math.floor(rnd() * 4), spread: 0.3 + rnd() * 0.35, range: 6.5 + rnd() * 2, speed: 16, dmg: Math.round((330 + rnd() * 160) * m), r: 0.16, sph: 0.09, shape: pk(['dot', 'nail', 'glow']), sfx: 'shotgun' }
      : ak === 'burst' ? { kind: 'burst', count: 3 + Math.floor(rnd() * 3), delay: 0.07, range: 8 + rnd() * 2, speed: 20, dmg: Math.round((320 + rnd() * 140) * m), r: 0.15, sph: 0.09, shape: pk(['dot', 'spark', 'glow']), sfx: 'pew' }
      : ak === 'lob' ? { kind: 'lob', range: 7 + rnd() * 1.5, dmg: Math.round((850 + rnd() * 300) * m), splash: 1.1 + rnd() * 0.5, flight: 0.6, sph: 0.25, sfx: 'throw' }
      : ak === 'slash' ? { kind: 'melee', range: 2 + rnd() * 0.6, arc: 1.5 + rnd() * 0.6, dmg: Math.round((1050 + rnd() * 300) * m), sph: 0.25, sfx: 'punch' }
      : { kind: 'dash', range: 2.6 + rnd() * 0.8, dmg: Math.round((900 + rnd() * 200) * m), sph: 0.25, sfx: 'swish' };
    const sup = sk === 'big' ? S_.big(Math.round((1600 + rnd() * 400) * m)) : sk === 'leap' ? S_.leap(Math.round((1350 + rnd() * 350) * m)) : sk === 'storm' ? S_.storm(Math.round((1400 + rnd() * 400) * m)) : sk === 'heal' ? S_.heal(Math.round((700 + rnd() * 300) * m)) : sk === 'pull' ? S_.pull(Math.round((480 + rnd() * 160) * m)) : sk === 'turret' ? S_.turret() : sk === 'wall' ? S_.wall() : Object.assign(S_.wave(Math.round((520 + rnd() * 140) * m)), { count: 7 + Math.floor(rnd() * 5) });
    atk.name = ATKN[ak][L][Math.floor(rnd() * 4)]; atk.desc = DESC[ak][L].replace('{r}', Math.round(atk.range || 0)).replace('{n}', atk.count || 0);
    sup.name = SUPN[sk][L][Math.floor(rnd() * 4)]; sup.desc = DESC[sk][L];
    const look = { type: 'gen', body: pk(PAL), skin: pk(SKINS), hair: pk(PAL), hs: Math.floor(rnd() * 4), hat: Math.floor(rnd() * 6), hatc: pk(PAL), wp: ak === 'slash' || ak === 'dash' ? 1 : sk === 'heal' || sk === 'pull' ? 2 : Math.floor(rnd() * 5), wc: pk(PAL) };
    if (rnd() < 0.35) look.belt = pk(PAL); if (rnd() < 0.25) look.cape = pk(PAL); if (rnd() < 0.15) look.mask = pk(PAL);
    const g = pk(GADS), st = pk(STARS);
    const def = { id, name, rarity: rar, role: tr(role[0]), bio: BIO[L] + HOBBY[L][i % 10] + '.', hp: Math.round(HPB[i % 8] * m / 100) * 100, speed: 2.6 + rnd() * 0.4, reload: 1.25 + rnd() * 0.35, ammo: 3,
      attack: atk, super: sup, gadget: { name: tr(g.n), desc: tr(g.d), fx: g.fx }, star: { name: tr(st.n), desc: tr(st.d), mods: st.m }, hyper: { desc: tr('Супер сильніший.') }, look, skins: [BASE_SKIN] };
    for (let k = 0; k < 2; k++) { const th = SKIN_THEMES[(i * 2 + k) % SKIN_THEMES.length]; const lk = {}; for (const key in look) { const v = look[key]; if (typeof v === 'string' && v[0] === '#' && key !== 'skin') lk[key] = hueShift(v, th[2], th[3], th[4]); } def.skins.push({ id: th[0], name: th[1], price: [79, 149][k], look: lk }); }
    BRAWLERS.push(def); BR[id] = def;
    if (S && S.b && !S.b[id]) S.b[id] = { owned: false, lvl: 1, tr: 0, best: 0, gad: false, star: false, hyp: false, skins: ['base'], skin: 'base' };
  }
})();

/* ---- портрети в списку бійців малюються ліниво, щоб 1000 карток не гальмували ---- */
const LAZY_PIX = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
let PORTRAIT_LAZY = false;
const _portraitURLL = portraitURL;
const PCACHE = new Map();
portraitURL = function (id, skin, size) {
  const k = id + '|' + skin + '|' + size; if (PCACHE.has(k)) return PCACHE.get(k);
  if (PORTRAIT_LAZY) return LAZY_PIX + '#p=' + encodeURIComponent(k);
  const u = _portraitURLL(id, skin, size); PCACHE.set(k, u); return u;
};
const _bsScr = SCREENS.brawlers;
let BS_REST = [];
const BS_CHUNK = 36;
SCREENS.brawlers = function () {
  PORTRAIT_LAZY = true; let h;
  try { h = _bsScr.call(this); } finally { PORTRAIT_LAZY = false; }
  /* показуємо лише перші картки, решта домальовується, коли гортаєш вниз */
  const a = h.indexOf('<div class="bgrid">') + 19, b = h.lastIndexOf('</div></div></div>');
  const parts = h.slice(a, b).split('<button class="bcard').filter(Boolean).map((x) => '<button class="bcard' + x);
  BS_REST = parts.slice(BS_CHUNK);
  setTimeout(bsMore, 0);
  return h.slice(0, a) + parts.slice(0, BS_CHUNK).join('') + h.slice(b, b + 6) + '<div id="bsMore" style="height:40px"></div>' + h.slice(b + 6);
};
let BS_OBS = null;
function bsMore() {
  lazyPortraits();
  const sen = document.getElementById('bsMore'); if (!sen) return;
  if (BS_OBS) BS_OBS.disconnect();
  if (!('IntersectionObserver' in window)) return;
  BS_OBS = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting) || !BS_REST.length) return;
    const grid = document.querySelector('#s-brawlers .bgrid'); if (!grid) return;
    const tmp = document.createElement('div'); tmp.innerHTML = BS_REST.splice(0, BS_CHUNK).join('');
    const nodes = Array.from(tmp.children); nodes.forEach((n) => grid.appendChild(n));
    nodes.forEach((n) => { n.querySelectorAll('.fit').forEach(fitText); });
    lazyPortraits();
    if (!BS_REST.length) { BS_OBS.disconnect(); sen.remove(); }
  }, { rootMargin: '400px' });
  BS_OBS.observe(sen);
}
let LAZY_OBS = null;
function lazyPortraits() {
  const imgs = document.querySelectorAll('img[src*="#p="]');
  if (!imgs.length) return;
  if (!LAZY_OBS && 'IntersectionObserver' in window) LAZY_OBS = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { lazyLoad(e.target); LAZY_OBS.unobserve(e.target); } }, { rootMargin: '200px' });
  imgs.forEach((im) => { if (LAZY_OBS) LAZY_OBS.observe(im); else lazyLoad(im); });
}
function lazyLoad(im) { const m = im.src.split('#p=')[1]; if (!m) return; const [id, skin, size] = decodeURIComponent(m).split('|'); im.src = portraitURL(id, skin, +size); }
