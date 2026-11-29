/* ===================== ВІКЕНД-ІВЕНТ «ЗОРЕПАД» ===================== */
CUR_ICON.dust = 'dust';
ICONS.dust = '<path d="M32 4l7 17 18 2-14 12 4 18-15-9-15 9 4-18L7 23l18-2z" fill="#7ff0ff" ' + SW + '/><path d="M32 16l3.5 8.5 9 1-7 6 2 9-7.5-4.5-7.5 4.5 2-9-7-6 9-1z" fill="#e8fdff"/>';
ICONS.event = '<circle cx="32" cy="34" r="24" fill="#3b2a8c" ' + SW + '/><path d="M32 14l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#7ff0ff" ' + SW3 + '/><circle cx="50" cy="12" r="5" fill="#ffe46b" ' + SW3 + '/>';
RARITY.star = { name: 'Зоряна', c1: '#9ff6ff', c2: '#3a5bd9' };
RARITY.mega = { name: 'Мега', c1: '#ffd0ff', c2: '#b02cc9' };
DROP_NAMES.star = 'Зоряна'; DROP_NAMES.mega = 'Мега';

const EVENT = {
  name: 'Зорепад', mode: 'gem', modeName: 'Зорепад',
  desc: 'Самоцвіти з метеоритним дощем: з неба падають метеорити, а супер заряджається вдвічі швидше. Попадання метеорита б’є всіх — і своїх, і чужих.',
  track: [
    { at: 30, r: { coins: 300 } }, { at: 80, r: { drop: 'star' } }, { at: 150, r: { pp: 150 } }, { at: 240, r: { gems: 20 } },
    { at: 350, r: { drop: 'star' } }, { at: 480, r: { coins: 800 } }, { at: 640, r: { drop: 'mega' } }, { at: 820, r: { gems: 40 } },
    { at: 1020, r: { pp: 400 } }, { at: 1250, r: { drop: 'mega' } },
  ],
  shop: [
    { id: 'evs', title: 'Зоряна скриня', r: { drop: 'star' }, price: { dust: 60 } },
    { id: 'evm', title: 'Мега-скриня', r: { drop: 'mega' }, price: { dust: 220 } },
    { id: 'evc', title: 'Монети за пил', r: { coins: 400 }, price: { dust: 45 } },
    { id: 'evg', title: 'Кристали за пил', r: { gems: 15 }, price: { dust: 90 } },
  ],
};
/* Активний з п’ятниці 18:00 до неділі 23:59 за місцевим часом */
function evWindow(now) {
  const d = new Date(now || Date.now()), wd = d.getDay();
  const start = new Date(d); start.setHours(18, 0, 0, 0);
  const back = (wd + 2) % 7; start.setDate(d.getDate() - back);
  const end = new Date(start); end.setDate(start.getDate() + 2); end.setHours(23, 59, 59, 999);
  if (d < start || d > end) { const ns = new Date(start); ns.setDate(start.getDate() + 7); if (d > end) return { active: false, start: ns, end: null, key: ns.toDateString() }; return { active: false, start, end, key: start.toDateString() }; }
  return { active: true, start, end, key: start.toDateString() };
}
function evActive() { return !!(S.debugEvent || evWindow().active); }
function evSync() {
  if (!S.ev) S.ev = { wk: '', pts: 0, claimed: [], bought: [] };
  if (S.dust == null) S.dust = 0;
  const w = evWindow(); if (!w.active) return;
  if (S.ev.wk !== w.key) { S.ev.wk = w.key; S.ev.pts = 0; S.ev.claimed = []; S.ev.bought = []; saveSoon(); }
}
function evLeft() { const w = evWindow(); return Math.max(0, ((w.active ? w.end : w.start) - Date.now()) / 1000); }

/* ---- валюта в оплаті та нагородах ---- */
const _canPay0 = canPay, _pay0 = pay, _grant0 = grant, _rv0 = rewardVis, _amr0 = applyMatchResult, _rollDrop0 = rollDrop;
canPay = function (p) { if (p.dust && (S.dust || 0) < p.dust) return false; return _canPay0(p); };
pay = function (p) { if (!canPay(p)) return false; if (p.dust) S.dust -= p.dust; return _pay0(p); };
grant = function (r) { const out = _grant0(r); if (r && r.dust) { S.dust = (S.dust || 0) + r.dust; out.push({ k: 'dust', n: r.dust }); saveSoon(); } return out; };
rewardVis = function (r) { if (r && r.dust && Object.keys(r).length === 1) return { ic: ico('dust', 'ri'), t: '+' + r.dust, n: 'Зоряний пил' }; return _rv0(r); };
priceKey = function (p) { return p.dust ? 'dust' : p.gems ? 'gems' : p.coins ? 'coins' : p.pp ? 'pp' : null; };
rollDrop = function (rar) {
  const r = Math.random();
  if (rar === 'star') { if (r < 0.12) return rollDrop0Safe('epic'); return r < 0.4 ? { coins: randi(200, 350) } : r < 0.7 ? { pp: randi(80, 140) } : r < 0.9 ? { gems: randi(6, 12) } : { dust: randi(20, 40) }; }
  if (rar === 'mega') { if (r < 0.45) return rollDrop0Safe('legendary'); return r < 0.7 ? { coins: 900, gems: 20 } : { pp: randi(300, 450) }; }
  return _rollDrop0(rar);
};
function rollDrop0Safe(r) { return _rollDrop0(r); }

applyMatchResult = function (o) {
  evSync();
  if (G && G.cfg && G.cfg.event) o.event = true;
  const out = _amr0(o);
  if (o.modeId === 'training' || o.online) return out;
  const win = o.result === 'win', draw = o.result === 'draw';
  let d = win ? 10 : draw ? 6 : 3;
  if (o.rank) d = Math.max(3, 14 - o.rank);
  if (evActive()) d *= 2;
  if (o.event) d = Math.round(d * 1.5) + (o.mvp ? 5 : 0);
  S.dust = (S.dust || 0) + d; if (evActive()) S.ev.pts += d;
  out.dust = d; saveSoon();
  return out;
};

/* ---- метеоритний дощ (механіка івенту) ---- */
const _updateMatch0 = updateMatch;
updateMatch = function (dt) {
  _updateMatch0(dt);
  if (!G || !G.cfg.event || G.state !== 'play' || G.paused) return;
  G.metT = (G.metT == null ? 4 : G.metT) - Math.min(dt, 0.05);
  if (G.metT <= 0) {
    G.metT = 2.6 + Math.random() * 1.8;
    const alive = G.fighters.filter((f) => !f.dead);
    const t = Math.random() < 0.6 && alive.length ? pick(alive) : null;
    const x = t ? t.x + (Math.random() - 0.5) * 3 : 2 + Math.random() * (G.w - 4), y = t ? t.y + (Math.random() - 0.5) * 3 : 2 + Math.random() * (G.h - 4);
    G.zones.push({ kind: 'meteor', team: -9, owner: null, x: clamp(x, 1, G.w - 1), y: clamp(y, 1, G.h - 1), r: 1.5, t: 1.4, max: 1.4, slow: 0, dps: 0, heal: 0, tick: 99 });
  }
  for (const z of G.zones) if (z.kind === 'meteor' && !z.boom && z.t <= 0.12) {
    z.boom = true;
    for (const f of G.fighters) if (!f.dead && !f.leap && dist(z.x, z.y, f.x, f.y) < z.r + f.r * 0.5) dealDamage(f, 900, null, { sph: 0, knock: 1.2, kx: z.x, ky: z.y });
    breakRadius(z.x, z.y, 0.8);
    addFx({ k: 'ring', x: z.x, y: z.y, r0: 0.2, r1: z.r * 1.3, life: 0.4, col: '#9ff6ff', w: 0.2 });
    addFx({ k: 'flash', x: z.x, y: z.y, r: z.r, life: 0.25, col: '#7ff0ff' });
    burstFx(z.x, z.y, 26, '#7ff0ff', { smax: 6, life: 0.7, sizeMax: 0.18 });
    shake(0.5, z.x, z.y); Sound.play('boom', 0.8);
  }
};

/* ---- екран івенту ---- */
SCREENS.event = function () {
  evSync();
  const on = evActive(), pts = on ? S.ev.pts : 0, tr = EVENT.track, max = tr[tr.length - 1].at;
  const nodes = tr.map((n, i) => {
    const got = S.ev.claimed.includes(i), can = on && pts >= n.at && !got, v = rewardVis(n.r);
    return '<div class="evn ' + (got ? 'got' : can ? 'can' : pts >= n.at ? '' : 'lock') + '"><div class="evat o2">' + ico('dust') + n.at + '</div><div class="evr">' + v.ic.replace('class="ri"', 'class="mid"').replace('class="ico ri"', 'class="ico mid"') + '<span class="fit o2">' + esc(v.t) + '</span></div>' + (got ? '<span class="evok">' + ico('check') + '</span>' : can ? B('Забрати', 'evClaim', { c: 'green', cls: 'sm', arg: i }) : '') + '</div>';
  }).join('');
  const shop = EVENT.shop.map((o) => { const v = rewardVis(o.r); return '<div class="evshop"><div class="es-ic">' + v.ic.replace('class="ri"', 'class="mid"').replace('class="ico ri"', 'class="ico mid"') + '</div><div class="es-t"><b class="fit">' + o.title + '</b><small class="fit">' + esc(v.t + ' · ' + v.n) + '</small></div>' + priceBtn(o.price, 'evBuy', o.id, { cls: 'sm' }) + '</div>'; }).join('');
  return header('Вікенд-івент') + '<div class="body"><div class="ev">' +
    '<div class="ev-hero panel"><div class="ev-ic">' + ico('event') + '</div><div class="ev-ht"><b class="o3 fit">' + EVENT.name + '</b><small>' + (on ? 'Закінчиться через ' : 'Почнеться через ') + '<span data-timer="event">' + fmtDur(evLeft()) + '</span></small></div>' +
    '<div class="ev-bal">' + ico('dust') + '<span class="o2 fit" data-cur="dust">' + fmt(S.dust || 0) + '</span></div>' +
    '<p class="ev-d">' + esc(EVENT.desc) + ' Зоряний пил дають за кожен бій, а на вихідних — удвічі більше.</p>' +
    (on ? B('Грати «Зорепад»', 'evPlay', { c: 'yellow', ico: 'event' }) : B('Відкриється в п’ятницю о 18:00', 'noop', { c: 'dark', dis: true })) + '</div>' +
    '<div class="ev-right"><div class="h3 o2">Нагороди івенту <small>' + (on ? fmt(pts) + ' / ' + fmt(max) + ' пилу за вихідні' : 'стартують з початком івенту') + '</small></div><div class="ev-bar"><i style="width:' + Math.round(clamp(pts / max, 0, 1) * 100) + '%"></i></div><div class="ev-track scroller x">' + nodes + '</div>' +
    '<div class="h3 o2">Зоряна крамниця <small>витрачай пил будь-коли</small></div><div class="ev-shop">' + shop + '</div></div>' +
    '</div></div>';
};
Object.assign(ACT, {
  event() { UI.show('event'); },
  evClaim(i) { i = +i; evSync(); const n = EVENT.track[i]; if (!n || S.ev.claimed.includes(i) || S.ev.pts < n.at || !evActive()) return; S.ev.claimed.push(i); showRewards(grant(n.r), 'Нагорода івенту'); UI.refresh(); },
  evBuy(id) {
    const o = EVENT.shop.find((x) => x.id === id); if (!o) return;
    if (!canPay(o.price)) { toast('Не вистачає зоряного пилу: ' + (o.price.dust - (S.dust || 0)), 'bad'); Sound.play('deny'); return; }
    confirmBuy(o.title, rewardVis(o.r), o.price, () => { if (pay(o.price)) { const out = grant(o.r); if (o.r.drop) { UI.refresh(); UI.openDrop(); } else showRewards(out, o.title); refreshCurrencies(); } });
  },
  evPlay() { if (!evActive()) return; UI.eventNext = true; UI.matchmake(EVENT.mode, false); },
});
/* прапорець івенту передається в бій */
const _launch0 = UI.launch.bind(UI);
UI.launch = function (mode, ranked) {
  const ev = !!this.eventNext && mode === EVENT.mode; this.eventNext = false;
  const _sm = startMatch;
  if (ev) startMatch = function (cfg) { cfg.event = true; return _sm(cfg); };
  try { _launch0(mode, ranked); } finally { startMatch = _sm; }
};

/* ===================== ЩОДЕННЕ ОНОВЛЕННЯ МАГАЗИНУ ===================== */
const DAILY_POOL = [
  { k: 'coinsBig', title: 'Скарбничка', r: { coins: 1200 }, price: { gems: 60 }, sale: '-20%' },
  { k: 'ppBig', title: 'Енергобак', r: { pp: 450 }, price: { coins: 700 }, sale: '-15%' },
  { k: 'star', title: 'Зоряна скриня', r: { drop: 'star' }, price: { gems: 35 } },
  { k: 'dust', title: 'Мішок пилу', r: { dust: 60 }, price: { coins: 400 } },
  { k: 'dustS', title: 'Жменя пилу', r: { dust: 25 }, price: { free: true } },
  { k: 'mythic', title: 'Міфічна скриня', r: { drop: 'mythic' }, price: { gems: 65 }, sale: '-28%' },
  { k: 'coinsS', title: 'Кишеня монет', r: { coins: 250 }, price: { pp: 80 } },
  { k: 'epic2', title: 'Епічна скриня', r: { drop: 'epic' }, price: { coins: 900 } },
  { k: 'gemsC', title: 'Кристали за монети', r: { gems: 10 }, price: { coins: 600 } },
  { k: 'mega', title: 'Мега-скриня', r: { drop: 'mega' }, price: { gems: 140 }, sale: '-30%' },
];
const _shopOffers0 = shopOffers;
shopOffers = function () {
  const list = _shopOffers0(), day = dayKey(), rnd = mulberry(hashStr('deal' + day));
  const pool = DAILY_POOL.slice(); const picks = [];
  for (let i = 0; i < 3 && pool.length; i++) picks.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
  const deals = picks.map((d) => ({ id: 'deal:' + d.k, sec: 'new', title: d.title, r: d.r, price: d.price, sale: d.sale }));
  const locked = BRAWLERS.filter((b) => !S.b[b.id].owned && b.rarity !== 'common' && b.rarity !== 'ultra');
  if (locked.length) { const b = locked[Math.floor(rnd() * locked.length)]; deals.unshift({ id: 'brd:' + b.id, sec: 'new', title: 'Боєць дня', r: { brawler: b.id }, price: { gems: Math.round(RARITY_PRICE[b.rarity] * 0.6) }, sale: '-40%', perm: true }); }
  return deals.concat(list);
};
const _offerState0 = offerState;
offerState = function (o) { if (o.perm && o.r && o.r.brawler) return { sold: S.b[o.r.brawler].owned }; return _offerState0(o); };

/* ===================== НАЛАШТУВАННЯ КЛУБУ ===================== */
const CLUB_TYPES = [['open', 'Відкритий'], ['invite', 'За запрошенням'], ['closed', 'Закритий']];
const CLUB_COLORS = ['#ffc531', '#ff4867', '#38b6ff', '#2fe08f', '#b45cff', '#ff8a1a'];
function clubCfg() { const C = S.club; if (!C.cfg) C.cfg = { type: 'open', req: 0, desc: 'Граємо щодня, допомагаємо новачкам. Без токсичності!', color: '#ffc531', lang: 'Українська' }; return C.cfg; }
Object.assign(ACT, {
  clubSettings() {
    const C = S.club, c = clubCfg();
    const seg = (act, cur, opts) => '<div class="seg">' + opts.map((p) => '<button class="' + (String(cur) === String(p[0]) ? 'on' : '') + '" data-act="' + act + '" data-arg="' + p[0] + '">' + p[1] + '</button>').join('') + '</div>';
    openModal({ title: 'Налаштування клубу', cls: 'wide', body: '<div class="mlist">' +
      '<div class="mrow2">' + ico('club') + '<div class="mt3"><b class="fit">Назва</b><small>до 20 символів</small></div><input class="minput sm" id="clName" maxlength="20" value="' + esc(C.name) + '"></div>' +
      '<div class="mrow2">' + ico('edit') + '<div class="mt3"><b class="fit">Опис</b><small>видно всім, хто шукає клуб</small></div><input class="minput sm" id="clDesc" maxlength="80" value="' + esc(c.desc) + '"></div>' +
      '<div class="mrow2">' + ico('lock') + '<div class="mt3"><b class="fit">Тип клубу</b><small>хто може вступити</small></div>' + seg('clType', c.type, CLUB_TYPES) + '</div>' +
      '<div class="mrow2">' + ico('trophy') + '<div class="mt3"><b class="fit">Потрібно трофеїв</b><small>мінімум для вступу</small></div>' + seg('clReq', c.req, [[0, '0'], [1000, '1000'], [3000, '3000'], [6000, '6000']]) + '</div>' +
      '<div class="mrow2">' + ico('star') + '<div class="mt3"><b class="fit">Колір емблеми</b><small>значок клубу в лобі й чаті</small></div><div class="clcols">' + CLUB_COLORS.map((col) => '<button class="clc ' + (c.color === col ? 'on' : '') + '" style="background:' + col + '" data-act="clColor" data-arg="' + col + '" aria-label="Колір"></button>').join('') + '</div></div>' +
      '</div>', actions: [{ label: 'Скасувати', c: 'dark', act: 'closeModal' }, { label: 'Зберегти', c: 'green', act: 'clSave' }] });
  },
  clKeep() { const n = document.getElementById('clName'), d = document.getElementById('clDesc'); if (n) ACT._clName = n.value; if (d) clubCfg().desc = d.value.replace(/[<>]/g, '').slice(0, 80); },
  clType(v) { ACT.clKeep(); clubCfg().type = v; ACT._reopenClub(); },
  clReq(v) { ACT.clKeep(); clubCfg().req = +v; ACT._reopenClub(); },
  clColor(v) { ACT.clKeep(); clubCfg().color = v; ACT._reopenClub(); },
  _reopenClub() { const nm = ACT._clName; ACT.clubSettings(); const n = document.getElementById('clName'); if (n && nm != null) n.value = nm; },
  clSave() {
    ACT.clKeep(); const nm = (ACT._clName != null ? ACT._clName : S.club.name).replace(/[<>&"]/g, '').trim().slice(0, 20); ACT._clName = null;
    if (nm.length < 3) { toast('Назва клубу — хоча б 3 символи', 'bad'); return; }
    S.club.name = nm; saveSoon(); closeModal(); toast('Клуб оновлено', 'good'); if (UI.cur === 'club') UI.render('club');
  },
});
const _clubScr0 = SCREENS.club;
SCREENS.club = function () {
  const c = clubCfg(), tn = (CLUB_TYPES.find((t) => t[0] === c.type) || CLUB_TYPES[0])[1].toLowerCase();
  return _clubScr0.call(this).replace(' · відкритий</small>', ' · ' + tn + (c.req ? ' · від ' + c.req + ' ' + ico('trophy') : '') + '</small>')
    .replace('<div class="cl-head">' + ico('club'), '<div class="cl-head" style="--clc:' + c.color + '"><span class="clemb">' + ico('club') + '</span>')
    .replace('<div class="cl-sum">', '<div class="cl-desc">' + esc(c.desc) + '</div><div class="cl-sum">')
    .replace('<div class="members scroller y">', B('Налаштування клубу', 'clubSettings', { c: 'blue', cls: 'sm clset', ico: 'gear' }) + '<div class="members scroller y">');
};
