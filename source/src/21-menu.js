/* ===================== БАЛАНС, БОКОВЕ МЕНЮ «⋮», ЖУРНАЛ, ЛІДЕРИ, ВХІДНІ, РЕДАКТОР МАП ===================== */
/* --- баланс: бійці більше не лежать на трофейній дорозі, рідше випадають зі скринь --- */
(function () {
  const swap = { sova: { drop: 'epic' }, pyrizhok: { coins: 250 }, burmylo: { drop: 'epic' }, kulbaba: { pp: 120 }, vykhor: { drop: 'mythic' }, hayka: { gems: 15 }, kometa: { drop: 'legendary' } };
  for (const n of ROAD) if (n.r.brawler) n.r = swap[n.r.brawler] || { coins: 300 };
})();
const _rollDropB = rollDrop;
rollDrop = function (rar) {
  /* ультра-бійця можна вибити тільки зі скрині: рівно 0.1% у будь-якій скрині */
  const ul = BRAWLERS.filter((b) => b.rarity === 'ultra' && !b.story && !S.b[b.id].owned); if (ul.length && Math.random() < 0.001) return { brawler: pick(ul).id };
  let r = _rollDropB(rar), tries = 0;
  const keep = { epic: 0.15, mythic: 0.15, legendary: 0.06 }[rar] || 0.15;
  while (r && r.brawler && Math.random() > keep && tries++ < 6) r = _rollDropB(rar);
  if (r && r.brawler && tries > 6) r = { coins: 400 };
  return r;
};
/* нові гравці починають з 10 кристалами */
const _defaultSaveB = defaultSave;
defaultSave = function () { const d = _defaultSaveB(); d.gems = 10; return d; };

/* --- журнал боїв --- */
const _amrB = applyMatchResult;
applyMatchResult = function (o) {
  const out = _amrB(o);
  try {
    if (!S.blog) S.blog = [];
    S.blog.unshift({ m: o.modeId, r: o.result, rank: o.rank || 0, b: S.sel, tr: out && out.trophies || 0, at: Date.now(), on: !!(G && G.net) });
    S.blog.length = Math.min(S.blog.length, 25); saveSoon();
  } catch (e) { /* */ }
  return out;
};

/* --- бокове меню --- */
ICONS.menu = '<circle cx="32" cy="13" r="7" fill="#fff" ' + SW3 + '/><circle cx="32" cy="32" r="7" fill="#fff" ' + SW3 + '/><circle cx="32" cy="51" r="7" fill="#fff" ' + SW3 + '/>';
ACT.menu = function () {
  const unread = inboxUnread();
  const it = (icon, label, act, arg, badge) => '<button class="sm-it" data-act="' + act + '"' + (arg ? ' data-arg="' + arg + '"' : '') + '>' + ico(icon) + '<span class="lbl o2 fit">' + label + '</span>' + (badge ? '<span class="badge">' + badge + '</span>' : '') + '</button>';
  let el = document.getElementById('sideMenu');
  if (!el) { el = document.createElement('div'); el.id = 'sideMenu'; document.getElementById('stage').appendChild(el); el.addEventListener('click', (e) => { if (e.target === el) ACT.menuClose(); }); }
  el.innerHTML = '<div class="sm-panel">' +
    it('gear', 'Налаштування', 'settings') + it('swords', 'Журнал боїв', 'battleLog') + it('trophy', 'Таблиці лідерів', 'leaders') +
    it('news', 'Вхідні', 'inbox', '', unread || '') + it('person', 'Дружній бій', 'friendly') + it('edit', 'Редактор мап', 'mapEditor') +
    it('person', 'Профіль', 'goto', 'profile') + it('info', 'Як грати', 'howto') + it('info', 'Про гру', 'about') + '</div>';
  el.classList.add('on'); fitAll(el);
};
ACT.menuClose = function () { const el = document.getElementById('sideMenu'); if (el) el.classList.remove('on'); };
document.addEventListener('click', (e) => { const b = e.target.closest('#sideMenu .sm-it'); if (b) setTimeout(ACT.menuClose, 0); }, true);

ACT.battleLog = function () {
  const L = S.blog || [];
  const res = (x) => x.rank ? (x.rank + ' місце') : x.r === 'win' ? 'Перемога' : x.r === 'lose' ? 'Поразка' : 'Нічия';
  const rows = L.map((x) => '<div class="mrow2 bl-' + (x.rank ? (x.rank <= 3 ? 'win' : 'lose') : x.r) + '"><img alt="" src="' + portraitURL(BR[x.b] ? x.b : 'klepka', 'base', 64) + '" style="width:48px;height:48px;border-radius:10px"><div class="mt3"><b class="fit">' + esc(res(x)) + ' · ' + esc((MODES[x.m] || MODES.gem).name) + (x.on ? ' · онлайн' : '') + '</b><small>' + new Date(x.at).toLocaleString() + '</small></div><b class="bl-tr o2">' + (x.tr > 0 ? '+' : '') + x.tr + ' ' + ico('trophy') + '</b></div>').join('');
  openModal({ title: 'Журнал боїв', cls: 'wide', body: '<div class="mlist">' + (rows || '<p class="muted">Тут з’являться твої останні бої.</p>') + '</div>' });
};
ACT.leaders = function (tab) {
  tab = tab || 'p';
  const rnd = mulberry(hashStr('lead' + dayKey()));
  const me = totalTr();
  let list = [];
  if (tab === 'p') {
    for (let i = 0; i < 30; i++) list.push({ n: BOT_NAMES[Math.floor(rnd() * BOT_NAMES.length)], v: Math.round(me * 0.6 + rnd() * (me + 3000) + 200), b: BRAWLERS[Math.floor(rnd() * BRAWLERS.length)].id });
    list.push({ n: S.name, v: me, b: S.icon, me: true });
  } else {
    const CN = ['Степові Вовки', 'Нічна Варта', 'Зоряний Десант', 'Котики-Бойовики', 'Кіберкозаки', 'Гарячі Пиріжки', 'Лісові Духи', 'Залізні Гайки', 'Полярне Сяйво', 'Вогняні Птахи', 'Крижані Лицарі', 'Тіні Полігону'];
    CN.forEach((n) => list.push({ n, v: Math.round(20000 + rnd() * 60000), b: 'club' }));
    if (S.club) list.push({ n: S.club.name, v: Math.round(me * 18 + 5000), b: 'club', me: true });
  }
  list.sort((a, b) => b.v - a.v);
  const rows = list.slice(0, 31).map((x, i) => '<div class="mrow2 ' + (x.me ? 'lb-me' : '') + '"><b class="lb-n o2">' + (i + 1) + '</b>' + (x.b === 'club' ? ico('club') : '<img alt="" src="' + portraitURL(BR[x.b] ? x.b : 'klepka', 'base', 64) + '" style="width:44px;height:44px;border-radius:10px">') + '<div class="mt3"><b class="fit">' + esc(x.n) + '</b></div><b class="o2">' + fmt(x.v) + ' ' + ico('trophy') + '</b></div>').join('');
  const tabs = '<div class="stabs">' + [['p', 'Гравці'], ['c', 'Клуби']].map((t) => '<button class="btn ' + (t[0] === tab ? 'yellow' : 'dark') + ' sm" data-act="leaders" data-arg="' + t[0] + '"><span class="lbl o2 fit">' + t[1] + '</span></button>').join('') + '</div>';
  openModal({ title: 'Таблиці лідерів', cls: 'wide', body: tabs + '<div class="mlist">' + rows + '</div>' });
};
/* --- вхідні --- */
const INBOX = [
  { id: 'w1', t: 'Ласкаво просимо до GUN RUN!', x: 'Обери бійця, грай бої й відкривай скрині. Удачі на арені!', r: { coins: 200 } },
  { id: 'u2', t: 'Нові легендарні бійці', x: 'На арену прибули Жар-Птаха й Кригобор. Шукай їх у скринях і магазині.', r: { gems: 5 } },
  { id: 'm1', t: 'Редактор мап уже тут', x: 'Будуй власні арени в меню «⋮» → «Редактор мап» і тестуй їх на полігоні.', r: null },
];
function inboxUnread() { const s = S.inbox || {}; return INBOX.filter((m) => !s[m.id]).length; }
ACT.inbox = function () {
  if (!S.inbox) S.inbox = {};
  const rows = INBOX.map((m) => { const got = S.inbox[m.id]; const v = m.r ? rewardVis(m.r) : null; return '<div class="mrow2">' + ico('news') + '<div class="mt3"><b class="fit">' + esc(m.t) + '</b><small>' + esc(m.x) + '</small></div>' + (v && !got ? B(v.t, 'inboxClaim', { c: 'green', cls: 'sm', arg: m.id }) : got ? '<span class="muted">✓</span>' : B('Прочитано', 'inboxClaim', { c: 'dark', cls: 'sm', arg: m.id })) + '</div>'; }).join('');
  openModal({ title: 'Вхідні', cls: 'wide', body: '<div class="mlist">' + rows + '</div>' });
};
ACT.inboxClaim = function (id) { const m = INBOX.find((x) => x.id === id); if (!m || (S.inbox || {})[id]) return; S.inbox[id] = 1; saveSoon(); if (m.r) showRewards(grant(m.r), m.t); else ACT.inbox(); UI.refresh(); };
ACT.friendly = function () {
  closeModal();
  if (typeof onlineReady === 'function' && onlineReady()) { UI.show('online'); return; }
  openModal({ title: 'Дружній бій', body: '<p>Дружній бій з друзями за кодом кімнати працює після входу в акаунт. Трофеї в дружніх боях не змінюються.</p>', actions: [{ label: 'Увійти', c: 'yellow', act: 'settings', arg: 'acc' }, { label: 'Закрити', c: 'dark', act: 'closeModal' }] });
};

/* --- редактор мап --- */
const ME = { w: 21, h: 15, tool: '#', grid: null, slot: 0, painting: false };
const ME_TOOLS = [['.', 'Підлога', '#3c8a3c'], ['#', 'Стіна', '#9a6a3a'], ['b', 'Кущ', '#1f7a2e'], ['~', 'Вода', '#2a7ee0'], ['x', 'Ящик', '#c98a3a'], ['D', 'Манекен', '#d9b27a'], ['M', 'Бігун', '#ff8a1a'], ['T', 'Стрілець', '#ff4867'], ['1', 'Ти', '#38b6ff']];
function meBlank() { const g = []; for (let y = 0; y < ME.h; y++) g.push('.'.repeat(ME.w)); const r = g[ME.h - 2].split(''); r[10] = '1'; g[ME.h - 2] = r.join(''); const d = g[4].split(''); d[10] = 'D'; g[4] = d.join(''); return g; }
function meLoad(i) { ME.slot = i; const m = (S.maps || [])[i]; ME.grid = m && m.rows ? m.rows.slice() : meBlank(); ME.name = (m && m.name) || ('Моя мапа ' + (i + 1)); }
ACT.mapEditor = function () { closeModal(); if (!ME.grid) meLoad(0); UI.show('mapedit'); };
SCREENS.mapedit = function () {
  const cells = ME.grid.map((row, y) => row.split('').map((c, x) => { const t = ME_TOOLS.find((k) => k[0] === c) || ME_TOOLS[0]; return '<i class="me-c" data-x="' + x + '" data-y="' + y + '" style="background:' + t[2] + '">' + (c === '1' || c === 'D' || c === 'M' || c === 'T' || c === 'x' ? '<span>' + ({ 1: '★', D: '◎', M: '↔', T: '⌖', x: '▣' })[c] + '</span>' : '') + '</i>'; }).join('')).join('');
  const tools = ME_TOOLS.map((t) => '<button class="me-t ' + (ME.tool === t[0] ? 'on' : '') + '" data-act="meTool" data-arg="' + t[0] + '"><i style="background:' + t[2] + '"></i><span class="fit">' + t[1] + '</span></button>').join('');
  const slots = [0, 1, 2].map((i) => '<button class="btn sm ' + (ME.slot === i ? 'yellow' : 'dark') + '" data-act="meSlot" data-arg="' + i + '"><span class="lbl o2">' + (i + 1) + '</span></button>').join('');
  return header('Редактор мап') + '<div class="body"><div class="me"><div class="me-grid" id="meGrid" style="grid-template-columns:repeat(' + ME.w + ',1fr)">' + cells + '</div><div class="me-side"><div class="me-slots"><small>Слот</small>' + slots + '</div><div class="me-tools">' + tools + '</div><div class="me-acts">' + B('Тест', 'meTest', { c: 'green', ico: 'swords' }) + B('Зберегти', 'meSave', { c: 'blue', cls: 'sm' }) + B('Очистити', 'meClear', { c: 'red', cls: 'sm' }) + '</div><p class="muted me-hint">Малюй пальцем по клітинках. Дзеркало: ' + (ME.mirror ? 'увімк.' : 'вимк.') + '</p>' + B(ME.mirror ? 'Дзеркало: так' : 'Дзеркало: ні', 'meMirror', { c: 'dark', cls: 'sm' }) + '</div></div></div>';
};
function mePaint(x, y) {
  if (x < 0 || y < 0 || x >= ME.w || y >= ME.h) return;
  const set = (xx, yy, c) => { const r = ME.grid[yy].split(''); if (c === '1') ME.grid = ME.grid.map((row) => row.replace(/1/g, '.')); const r2 = ME.grid[yy].split(''); r2[xx] = c; ME.grid[yy] = r2.join(''); void r; const el = document.querySelector('.me-c[data-x="' + xx + '"][data-y="' + yy + '"]'); if (el) { const t = ME_TOOLS.find((k) => k[0] === c); el.style.background = t[2]; el.innerHTML = ({ 1: '<span>★</span>', D: '<span>◎</span>', M: '<span>↔</span>', T: '<span>⌖</span>', x: '<span>▣</span>' })[c] || ''; } };
  if (ME.tool === '1') { ME.grid = ME.grid.map((row) => row.replace(/1/g, '.')); UI.render('mapedit'); }
  set(x, y, ME.tool);
  if (ME.mirror && ME.tool !== '1') set(ME.w - 1 - x, y, ME.tool);
}
(function () {
  const hit = (e) => { const el = document.elementFromPoint(e.clientX, e.clientY); return el && el.closest && el.closest('.me-c'); };
  document.addEventListener('pointerdown', (e) => { if (UI.cur !== 'mapedit') return; const c = e.target.closest && e.target.closest('.me-c'); if (!c) return; e.preventDefault(); ME.painting = e.pointerId; mePaint(+c.dataset.x, +c.dataset.y); }, true);
  document.addEventListener('pointermove', (e) => { if (ME.painting !== e.pointerId || UI.cur !== 'mapedit') return; const c = hit(e); if (c) mePaint(+c.dataset.x, +c.dataset.y); });
  document.addEventListener('pointerup', () => { ME.painting = false; });
})();
Object.assign(ACT, {
  meTool(t) { ME.tool = t; UI.render('mapedit'); },
  meSlot(i) { meLoad(+i); UI.render('mapedit'); },
  meMirror() { ME.mirror = !ME.mirror; UI.render('mapedit'); },
  meClear() { ME.grid = meBlank(); UI.render('mapedit'); },
  meSave() { if (!S.maps) S.maps = []; S.maps[ME.slot] = { name: ME.name, rows: ME.grid.slice() }; saveSoon(); toast('Мапу збережено', 'good'); },
  meTest() {
    if (!ME.grid.some((r) => r.includes('1'))) { toast('Постав точку «Ти», щоб почати', 'bad'); return; }
    ACT.meSave();
    MAPS.custom = { mode: 'training', name: ME.name, theme: 'meadow', full: ME.grid.slice() };
    UI.customMap = true; S.trainSide = 'bottom'; UI.launch('training', false);
  },
});
/* тест власної мапи замість звичайного полігону */
const _startMatchM = startMatch;
startMatch = function (cfg) {
  if (cfg && cfg.modeId === 'training' && UI.customMap && MAPS.custom) { cfg.mapId = 'custom'; UI.customMap = false; cfg.customMap = true; }
  return _startMatchM(cfg);
};
/* на власній мапі немає секретної кімнати */
const _startMatchM2 = startMatch;
startMatch = function (cfg) {
  const r = _startMatchM2(cfg);
  if (G && cfg && cfg.customMap && G.horror) { const f = G.horror.f; G.fighters = G.fighters.filter((x) => x !== f); G.horror = null; G.custom = true; }
  return r;
};
const _exitBattleM = UI.exitBattle;
UI.exitBattle = function (again) { const c = G && G.custom; const r = _exitBattleM.call(this, again); if (c) this.show('mapedit'); return r; };
(function () {
  const st = document.createElement('style');
  st.textContent = '#sideMenu{position:absolute;inset:0;z-index:70;background:rgba(10,5,25,.55);display:none}#sideMenu.on{display:block}#sideMenu .sm-panel{position:absolute;right:calc(var(--sr,0px) + 10px);top:calc(var(--st,0px) + 10px);bottom:calc(var(--sb,0px) + 10px);width:340px;display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:22px;background:linear-gradient(#2a1a5e,#1a0f3e);border:4px solid #160c2c;box-shadow:0 8px 0 #160c2c;overflow-y:auto;animation:smIn .18s ease}@keyframes smIn{from{transform:translateX(40px);opacity:0}}' +
    '.sm-it{position:relative;display:flex;align-items:center;gap:12px;min-height:58px;padding:0 14px;border-radius:14px;border:3px solid #160c2c;background:linear-gradient(#5a4fc9,#3b2f9a);box-shadow:0 4px 0 #160c2c;color:#fff;text-align:left}.sm-it .ico{width:36px;height:36px;flex:0 0 auto}.sm-it .lbl{font:900 18px/1 var(--font-display);flex:1 1 auto;min-width:0;text-transform:uppercase}.sm-it .badge{position:absolute;right:-6px;top:-6px}.sm-it:active{transform:translateY(3px);box-shadow:0 1px 0 #160c2c}' +
    '.bl-win{border-left:6px solid #2fe08f}.bl-lose{border-left:6px solid #ff4867}.bl-draw{border-left:6px solid #ffc531}.bl-tr{display:flex;align-items:center;gap:4px;font:900 18px/1 var(--font-body)}.bl-tr .ico,.mrow2>b .ico{width:20px;height:20px}.lb-n{width:34px;text-align:center;font:900 20px/1 var(--font-display)}.lb-me{background:rgba(255,228,107,.18);border-radius:12px}' +
    '.me{display:flex;gap:14px;height:100%;min-height:0}.me-grid{display:grid;gap:2px;flex:0 0 auto;height:100%;aspect-ratio:21/15;background:#160c2c;border:4px solid #160c2c;border-radius:12px;touch-action:none}.me-c{display:flex;align-items:center;justify-content:center;border-radius:3px;font-style:normal;font:900 14px/1 var(--font-body);color:#fff;text-shadow:0 1px 0 #000}.me-side{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:8px}.me-slots{display:flex;align-items:center;gap:6px}.me-slots small{font:700 14px/1 var(--font-body);margin-right:4px}.me-slots .btn{min-width:0;width:48px}.me-tools{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px}.me-t{display:flex;flex-direction:column;align-items:center;gap:3px;padding:5px 3px;border-radius:12px;border:3px solid #160c2c;background:rgba(18,9,40,.6);color:#fff;font:800 12px/1 var(--font-body);min-width:0}.me-t i{width:26px;height:20px;border-radius:5px;border:2px solid #160c2c}.me-t.on{background:#ffd21f;color:#160c2c}.me-t span{max-width:100%}.me-acts{display:flex;gap:6px}.me-acts .btn{flex:1 1 0;min-width:0}.me-hint{margin:0;font-size:13px}';
  document.head.appendChild(st);
})();
