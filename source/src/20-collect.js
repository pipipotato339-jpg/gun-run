/* ===================== КОЛЕКЦІЯ: 100 НОВИХ РЕЧЕЙ + КОЛЕСО УДАЧІ В ЛОБІ ===================== */
/* 36 скинів (по 3 на кожного бійця), 40 емоцій, 24 титули */
function hueShift(hex, deg, sat, lit) {
  let n = parseInt(String(hex).slice(1, 7), 16), r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0, l = (mx + mn) / 2;
  if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; }
  h = (h + deg / 360 + 1) % 1; s = Math.min(1, s * (sat || 1)); l = Math.min(0.92, Math.max(0.08, l * (lit || 1)));
  const f = (p, q, t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const to = (v) => Math.round(v * 255).toString(16).padStart(2, '0');
  return '#' + to(f(p, q, h + 1 / 3)) + to(f(p, q, h)) + to(f(p, q, h - 1 / 3));
}
const SKIN_THEMES = [
  ['neon', 'Неон', 150, 1.4, 1.1], ['ice', 'Крижаний', 190, 0.7, 1.25], ['jungle', 'Джунглі', 100, 1.1, 0.9], ['candy', 'Цукерковий', 300, 1.2, 1.2],
  ['shadow', 'Тіньовий', 240, 0.6, 0.6], ['desert', 'Пустельний', 30, 0.8, 1.05], ['toxic', 'Токсичний', 80, 1.5, 1.0], ['royal', 'Королівський', 270, 1.1, 0.85],
  ['lava2', 'Магмовий', 10, 1.3, 0.9], ['ocean', 'Океанський', 200, 1.1, 0.95], ['retro2', 'Піксельний', 60, 1.2, 1.0], ['ghost2', 'Примарний', 220, 0.3, 1.3],
];
BRAWLERS.forEach((d, bi) => {
  for (let k = 0; k < 3; k++) {
    const th = SKIN_THEMES[(bi * 3 + k) % SKIN_THEMES.length];
    if (d.skins.some((s) => s.id === th[0])) continue;
    const look = {};
    for (const key in d.look) { const v = d.look[key]; if (key === 'type' || key === 'skin' || typeof v !== 'string' || v[0] !== '#') continue; look[key] = hueShift(v, th[2], th[3], th[4]); }
    d.skins.push({ id: th[0], name: th[1], price: [59, 99, 149][k], look });
  }
});
const PINS_ALL = ['😀', '😂', '😎', '😡', '😭', '👍', '🔥', '🤔', '😱', '🥳', '😈', '🤡', '👻', '💀', '🤖', '👽', '🐸', '🦊', '🐻', '🦉', '🌻', '💎', '⭐', '⚡', '💥', '🎯', '🏆', '🎉', '❤️', '💔', '🙏', '👋', '😴', '🤯', '🥶', '🥵', '😇', '🤫', '😤', '🫡', '🍕', '🥟', '🛡️', '⚔️', '🎮', '🚀', '🌈', '🍀'];
const PINS_DEF = PINS_ALL.slice(0, 8);
const PIN_NEW = PINS_ALL.slice(8);
const TITLES = ['Новачок арени', 'Майстер кущів', 'Король самоцвітів', 'Нічний мисливець', 'Ловець зірок', 'Будівельник фортець', 'Повелитель магнітів', 'Цілитель команди', 'Мисливець за сейфами', 'Голеадор', 'Останній вцілілий', 'Без жодної подряпини', 'Гроза ботів', 'Зоряний мандрівник', 'Легенда клубу', 'Нестримний', 'Тихий снайпер', 'Пекар-підривник', 'Ведмежа сила', 'Лисиця-тінь', 'Квітка з колючками', 'Інженер-геній', 'Той, хто бачив Шепотуна', 'GUN RUN чемпіон'];
function colSync() {
  if (!S.col) S.col = { pins: PINS_DEF.slice(), titles: [TITLES[0]] };
  if (!S.pinsSel || S.pinsSel.length !== 8) S.pinsSel = PINS_DEF.slice();
  if (!S.title) S.title = TITLES[0];
  if (S.horrorFound && !S.col.titles.includes(TITLES[22])) S.col.titles.push(TITLES[22]);
  PINS.length = 0; S.pinsSel.forEach((p) => PINS.push(p));
}
/* ---- нові нагороди: емоція й титул ---- */
const _grantC = grant;
grant = function (r) {
  colSync();
  const out = _grantC(r);
  if (r && r.pin) { if (!S.col.pins.includes(r.pin)) { S.col.pins.push(r.pin); out.push({ k: 'pin', n: r.pin }); } else { S.coins += 60; out.push({ k: 'coins', n: 60 }); } saveSoon(); }
  if (r && r.title) { if (!S.col.titles.includes(r.title)) { S.col.titles.push(r.title); out.push({ k: 'title', n: r.title }); } else { S.coins += 80; out.push({ k: 'coins', n: 80 }); } saveSoon(); }
  return out;
};
const _rvC = rewardVis;
rewardVis = function (r) {
  if (r && r.pin) return { ic: '<span class="pin-big">' + r.pin + '</span>', t: r.pin, n: 'Емоція' };
  if (r && r.title) return { ic: ico('star', 'ri'), t: '«' + r.title + '»', n: 'Титул' };
  return _rvC(r);
};
/* ---- колесо удачі ---- */
const WHEEL = [
  { r: { coins: 150 }, c: '#ffc531' }, { r: { pin: null }, c: '#38b6ff' }, { r: { gems: 5 }, c: '#2fe08f' }, { r: { pp: 60 }, c: '#b45cff' },
  { r: { title: null }, c: '#ff8a1a' }, { r: { dust: 15 }, c: '#7ff0ff' }, { r: { coins: 300 }, c: '#ffc531' }, { r: { drop: 'rare' }, c: '#38b6ff' },
  { r: { skin: null }, c: '#ff4867' }, { r: { gems: 15 }, c: '#2fe08f' }, { r: { pin: null }, c: '#38b6ff' }, { r: { drop: 'super' }, c: '#b45cff' },
];
function wheelFree() { return S.wheelDay !== dayKey(); }
function wheelPrize(i) {
  const w = WHEEL[i]; const r = Object.assign({}, w.r);
  if ('pin' in r) { const left = PIN_NEW.filter((p) => !S.col.pins.includes(p)); r.pin = left.length ? pick(left) : null; if (!r.pin) return { coins: 120 }; }
  if ('title' in r) { const left = TITLES.slice(1, 22).filter((t) => !S.col.titles.includes(t)); r.title = left.length ? pick(left) : null; if (!r.title) return { coins: 150 }; }
  if ('skin' in r) { const list = []; for (const d of BRAWLERS) if (S.b[d.id] && S.b[d.id].owned) for (const s of d.skins) if (s.price > 0 && s.price <= 99 && !S.b[d.id].skins.includes(s.id)) list.push(d.id + ':' + s.id); if (!list.length) return { gems: 20 }; return { skin: pick(list) }; }
  return r;
}
function wheelHTML(rot) {
  const n = WHEEL.length; let segs = '';
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * TAU - Math.PI / 2, a1 = ((i + 1) / n) * TAU - Math.PI / 2, x0 = 50 + 48 * Math.cos(a0), y0 = 50 + 48 * Math.sin(a0), x1 = 50 + 48 * Math.cos(a1), y1 = 50 + 48 * Math.sin(a1);
    const am = (a0 + a1) / 2, lx = 50 + 33 * Math.cos(am), ly = 50 + 33 * Math.sin(am);
    const k = Object.keys(WHEEL[i].r)[0], lab = k === 'coins' ? '🪙' : k === 'gems' ? '💎' : k === 'pp' ? '⚡' : k === 'dust' ? '✨' : k === 'pin' ? '😀' : k === 'title' ? '🏷️' : k === 'skin' ? '👕' : '🎁';
    segs += '<path d="M50 50 L' + x0.toFixed(2) + ' ' + y0.toFixed(2) + ' A48 48 0 0 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2) + ' Z" fill="' + WHEEL[i].c + '" stroke="#160c2c" stroke-width="1.2"/><text x="' + lx.toFixed(1) + '" y="' + (ly + 3).toFixed(1) + '" font-size="9" text-anchor="middle">' + lab + '</text>';
  }
  return '<div class="wheel-wrap"><svg class="wheel" id="wheelSvg" viewBox="0 0 100 100" style="transform:rotate(' + (rot || 0) + 'deg)">' + segs + '<circle cx="50" cy="50" r="7" fill="#fff" stroke="#160c2c" stroke-width="2"/></svg><div class="wheel-ptr"></div></div>';
}
Object.assign(ACT, {
  wheel() {
    colSync();
    const free = wheelFree();
    openModal({ title: 'Колесо удачі', body: wheelHTML(ACT._wrot || 0) + '<p class="muted" style="text-align:center">Одне безкоштовне обертання щодня. Тут випадають нові емоції, титули, скини та ресурси.</p>',
      actions: [{ label: free ? 'Крутити безкоштовно' : 'Крутити за 50 💎', c: free ? 'green' : 'blue', act: 'wheelSpin' }, { label: 'Колекція', c: 'dark', act: 'collection' }] });
  },
  wheelSpin() {
    if (ACT._spinning) return;
    const free = wheelFree();
    if (!free) { if (!canPay({ gems: 50 })) { toast('Не вистачає кристалів', 'bad'); return; } pay({ gems: 50 }); }
    else S.wheelDay = dayKey();
    saveSoon(); refreshCurrencies();
    const i = Math.floor(Math.random() * WHEEL.length), n = WHEEL.length;
    const target = 360 * 5 + (360 - (i + 0.5) * (360 / n));
    const base = Math.floor((ACT._wrot || 0) / 360) * 360;
    ACT._wrot = base + target; ACT._spinning = true;
    const svg = document.getElementById('wheelSvg'); if (svg) { svg.style.transition = 'transform 3.2s cubic-bezier(.17,.67,.21,1)'; svg.style.transform = 'rotate(' + ACT._wrot + 'deg)'; }
    Sound.play('click');
    setTimeout(() => { ACT._spinning = false; const r = wheelPrize(i); const out = grant(r); if (r.drop) { closeModal(); UI.refresh(); UI.openDrop(); } else showRewards(out, 'Колесо удачі'); UI.refresh(); }, 3300);
  },
  collection(tab) {
    colSync(); tab = tab || 'pins';
    const tabs = '<div class="stabs">' + [['pins', 'Емоції'], ['titles', 'Титули'], ['skins', 'Скини']].map((t) => '<button class="btn ' + (t[0] === tab ? 'yellow' : 'dark') + ' sm" data-act="collection" data-arg="' + t[0] + '"><span class="lbl o2 fit">' + t[1] + '</span></button>').join('') + '</div>';
    let body = '';
    if (tab === 'pins') body = '<p class="muted">Обери 8 емоцій для бою (торкнись, щоб додати чи прибрати). Маєш ' + S.col.pins.length + ' з ' + PINS_ALL.length + '.</p><div class="pin-grid">' + PINS_ALL.map((p) => { const has = S.col.pins.includes(p), on = S.pinsSel.includes(p); return '<button class="pin-c ' + (on ? 'on' : '') + (has ? '' : ' lock') + '" data-act="pinPick" data-arg="' + p + '">' + (has ? p : '🔒') + '</button>'; }).join('') + '</div>';
    else if (tab === 'titles') body = '<p class="muted">Титул видно в профілі та лобі. Маєш ' + S.col.titles.length + ' з ' + TITLES.length + '.</p><div class="title-list">' + TITLES.map((t) => { const has = S.col.titles.includes(t); return '<button class="btn sm ' + (S.title === t ? 'yellow' : has ? 'blue' : 'dark') + '" data-act="titlePick" data-arg="' + esc(t) + '"' + (has ? '' : ' disabled') + '><span class="lbl o2 fit">' + (has ? esc(t) : '🔒 ???') + '</span></button>'; }).join('') + '</div>';
    else { let own = 0, all = 0; for (const d of BRAWLERS) for (const s of d.skins) { all++; if (S.b[d.id] && S.b[d.id].skins.includes(s.id)) own++; } body = '<p>Скинів зібрано: <b>' + own + ' / ' + all + '</b>.</p><p class="muted">Нові скини кожного бійця — на його сторінці в розділі «Бійці», у магазині та в колесі удачі.</p>'; }
    openModal({ title: 'Колекція', cls: 'wide', body: tabs + body });
  },
  pinPick(p) {
    if (!S.col.pins.includes(p)) { toast('Цю емоцію ще не відкрито. Крути колесо удачі!', 'bad'); return; }
    const i = S.pinsSel.indexOf(p);
    if (i >= 0) { if (S.pinsSel.length <= 8) { toast('Спершу вибери іншу емоцію на заміну', ''); ACT._pinSwap = p; return; } }
    else if (ACT._pinSwap) { S.pinsSel[S.pinsSel.indexOf(ACT._pinSwap)] = p; ACT._pinSwap = null; }
    else { S.pinsSel[S.pinsSel.length - 1] = p; }
    colSync(); saveSoon(); ACT.collection('pins');
  },
  titlePick(t) { if (!S.col.titles.includes(t)) return; S.title = t; saveSoon(); toast('Титул: ' + t, 'good'); ACT.collection('titles'); },
});
/* ---- лобі: кнопка колеса й титул під іменем ---- */
const _shopC = SCREENS.shop;
SCREENS.shop = function () {
  colSync();
  const free = wheelFree();
  const card = '<div class="ssec wheelsec"><div class="h3 o2">Колесо удачі <small>' + (free ? 'безкоштовне обертання вже чекає!' : 'наступне безкоштовне — завтра') + '</small></div><div class="srow"><button class="wheel-card" data-act="wheel">' + wheelHTML(0) + '<span class="wc-t o2">' + (free ? 'Крутити безкоштовно' : 'Крутити за 50 💎') + '</span>' + (free ? '<span class="badge dot"></span>' : '') + '</button></div></div>';
  return _shopC.call(this).replace('<div class="shop scroller x">', '<div class="shop scroller x">' + card);
};
const _profC = SCREENS.profile;
SCREENS.profile = function () { colSync(); return _profC.call(this).replace('<div class="pf-lvl">', '<div class="pf-title o2" data-act="collection" data-arg="titles">🏷️ ' + esc(S.title) + '</div><div class="pf-lvl">'); };
(function () { const st = document.createElement('style'); st.textContent = '.wheel-wrap{position:relative;width:260px;height:260px;margin:0 auto 8px}.wheel{width:100%;height:100%;border-radius:50%;box-shadow:0 0 0 5px #160c2c,0 6px 0 5px #160c2c}.wheel-ptr{position:absolute;left:50%;top:-8px;margin-left:-14px;width:0;height:0;border-left:14px solid transparent;border-right:14px solid transparent;border-top:28px solid #fff;filter:drop-shadow(0 3px 0 #160c2c)}.pin-grid{display:grid;grid-template-columns:repeat(12,1fr);gap:6px}.pin-c{height:52px;border-radius:12px;border:3px solid #160c2c;background:rgba(18,9,40,.6);font-size:28px}.pin-c.on{background:#ffd21f}.pin-c.lock{opacity:.45}.title-list{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.title-list .btn{min-width:0;height:46px}.pf-title{font:800 18px/1.2 var(--font-body);color:#ffe46b;cursor:pointer}.pin-big{font-size:54px;line-height:1}.wheel-card{position:relative;width:230px;height:100%;min-height:300px;border-radius:20px;border:4px solid #160c2c;background:linear-gradient(#ff8a1a,#b4380a);box-shadow:0 6px 0 #160c2c;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:12px}.wheel-card .wheel-wrap{width:180px;height:180px;margin:0}.wc-t{font:900 18px/1.1 var(--font-display);color:#fff;text-align:center}.wheel-card .badge{position:absolute;top:-6px;right:-6px}'; document.head.appendChild(st); })();
/* Емоції спрацьовують одразу від дотику — навіть коли інший палець тримає джойстик */
(function () {
  let fastT = 0;
  document.addEventListener('pointerdown', (e) => {
    if (UI.cur !== 'battle') return;
    const el = e.target.closest('[data-act="pin"], [data-act="emotes"]'); if (!el) return;
    e.preventDefault(); e.stopPropagation(); fastT = performance.now();
    Sound.play('click'); vibrate(6);
    ACT[el.dataset.act](el.dataset.arg, el, e);
  }, true);
  document.addEventListener('click', (e) => {
    if (performance.now() - fastT > 700) return;
    if (e.target.closest('[data-act="pin"], [data-act="emotes"]')) { e.stopPropagation(); e.preventDefault(); }
  }, true);
})();
