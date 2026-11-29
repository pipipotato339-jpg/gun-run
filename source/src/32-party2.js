/* ===================== КОМАНДА: НЕ ВИЛІТАТИ, АВТО-БОТИ, ЗАЙНЯТІСТЬ, ДРУЖНІЙ БІЙ НА СВОЇЙ МАПІ ===================== */
/* 1. Не губимо команду: якщо зв’язок на телефоні обірвався, гравець сам повертається в команду */
PARTY.want = '';
const _roomListenP2 = roomListen;
roomListen = function (code) { PARTY.want = code; return _roomListenP2(code); };
const _roomLeaveP2 = roomLeave;
roomLeave = async function () { PARTY.want = ''; return _roomLeaveP2(); };
async function partyRejoin() {
  const code = PARTY.want; if (!code || NET.roomData || PARTY.rejoining || !NET.user || !NET.db) return;
  PARTY.rejoining = true;
  try {
    const d = (await NET.db.ref('rooms/' + code).once('value')).val();
    if (d && d.p && Object.keys(d.p).length < 6 && d.st === 'wait') {
      const mine = Object.values(d.p).filter((x) => x.team === 0).length;
      await NET.db.ref('rooms/' + code + '/p/' + NET.user.uid).set(Object.assign(myNetPlayer(), { team: mine < 3 ? 0 : 1, party: true }));
      roomListen(code); toast('Зв’язок відновлено — ти знову в команді', 'good');
    } else if (!d) PARTY.want = '';
  } catch (e) { /* спробуємо пізніше */ }
  PARTY.rejoining = false;
}
setInterval(() => { if (PARTY.want && !NET.roomData && !G) partyRejoin(); }, 3000);

/* 2. Зайнятість: хто в редакторі мап, на тренуванні чи в іншому бою — той «зайнятий» */
function partyBusyNow() { return !!(G && !G.net) || UI.cur === 'mapedit' || UI.cur === 'wildmenu'; }
setInterval(() => {
  if (!NET.roomRef || !NET.user || !NET.roomData) return;
  const me = partyMe(); if (!me) return;
  const busy = partyBusyNow();
  if (!!me.busy !== busy) { const u = { busy }; if (busy) u.ready = false; NET.roomRef.child('p/' + NET.user.uid).update(u); }
}, 1500);
/* господар не почне бій, поки хтось із команди зайнятий або не готовий */
const _play3 = ACT.play;
ACT.play = function () {
  if (onlineReady() && partyBig() && iAmHost()) {
    const busy = partyPlayers().filter((p) => p.uid !== NET.user.uid && p.team === 0 && p.busy);
    if (busy.length) { toast(busy.map((p) => p.name).join(', ') + ' — ' + 'зараз зайнятий (тренування чи редактор мап). Зачекай', 'bad'); return; }
  }
  if (onlineReady() && partyBig() && !iAmHost() && partyBusyNow()) { toast('Спершу вийди з тренування чи редактора', 'bad'); return; }
  return _play3();
};
/* якщо бій почався, а друг ще в тренуванні — він одразу переходить у спільний бій */
const _roomListenP3 = roomListen;
roomListen = function (code) {
  _roomListenP3(code);
  if (NET.roomRef) NET.roomRef.on('value', (s) => {
    const d = s.val(); if (!d || !d.match || d.st !== 'play' || !NET.user || !d.p || !d.p[NET.user.uid]) return;
    if (G && !G.net && PARTY.lastMatch !== d.match.at) { PARTY.lastMatch = d.match.at; closeModal(); G = null; resetInput(); UI.overlay('result', false); toast('Команда почала бій!', 'good'); setTimeout(() => { if (!G && NET.roomData && NET.roomData.st === 'play') netStartFromRoom(NET.roomData); }, 200); }
  });
};

/* 3. Ніхто не знайшовся — за 10 секунд граємо з ботами самі, без кнопок */
const AUTO_BOTS_SEC = 10;
const _psTick3 = partySearchTick;
partySearchTick = function () {
  if (PARTY.search && !G && NET.roomData && NET.user && iAmHost() && NET.roomData.st === 'wait') {
    const sec = (Date.now() - PARTY.search.t0) / 1000, ps = partyPlayers(), t1 = ps.filter((p) => p.team === 1).length;
    if (sec >= AUTO_BOTS_SEC && !t1) { toast('Живих суперників не знайшлося — граємо з ботами', ''); ACT.partyBots(); return; }
  }
  return _psTick3();
};
/* статус у смужці пошуку: хто готовий, а хто ні */
const _partyBar3 = partyBar;
partyBar = function () {
  _partyBar3();
  const el = document.getElementById('psBar'); if (!el || !PARTY.search) return;
  const left = Math.max(0, AUTO_BOTS_SEC - Math.floor((Date.now() - PARTY.search.t0) / 1000));
  const sp = el.querySelector('span'); if (sp && left > 0 && !partyPlayers().some((p) => p.team === 1)) sp.textContent += ' · ' + 'боти за' + ' ' + left + 'с';
};

/* 4. Дружній бій: на своїй мапі з редактора, без виходу з команди */
function netCustomRows(rows) {
  const g = rows.map((r) => r.replace(/[1DMTx]/g, (c) => (c === 'x' ? 'x' : '.')).split(''));
  const h = g.length, w = g[0].length, free = (x, y) => g[y] && (g[y][x] === '.' || g[y][x] === 'b');
  const put = (team, row0, dir) => {
    let n = 0;
    for (let k = 0; k < h && n < 3; k++) { const y = row0 + dir * k; if (y < 0 || y >= h) break; for (const dx of [0, -2, 2, -1, 1, -3, 3, -4, 4]) { const x = Math.floor(w / 2) + dx; if (n < 3 && free(x, y)) { g[y][x] = team; n++; } } }
  };
  put('1', h - 2, -1); put('2', 1, 1);
  return g.map((r) => r.join(''));
}
const _netCfg3 = netMatchCfg;
netMatchCfg = function (m, myUid) {
  if (m.custom && m.custom.rows) { MAPS.netc = { mode: 'knockout', name: m.custom.name || 'Моя мапа', theme: m.custom.theme || 'meadow', full: netCustomRows(m.custom.rows) }; m = Object.assign({}, m, { mapId: 'netc', mode: 'knockout' }); }
  return _netCfg3(m, myUid);
};
const _onStartBots3 = onStartBots;
onStartBots = function () {
  const d = NET.roomData;
  if (d && d.cmap != null && iAmHost()) {
    const m = (S.maps || [])[d.cmap];
    if (m && m.rows) {
      const ref = NET.roomRef, orig = ref.update.bind(ref);
      ref.update = function (u) { ref.update = orig; if (u && u.match) { u.match.custom = { rows: m.rows, theme: m.theme || 'meadow', name: m.name }; u.match.mode = 'knockout'; u.match.mapId = 'netc'; } return orig(u); };
    }
  }
  return _onStartBots3();
};
ACT.onCmap = function (v) { if (!NET.isHost || !NET.roomRef) return; NET.roomRef.update({ cmap: v === '' || v == null ? null : +v }); };
const _onlineScr3 = SCREENS.online;
SCREENS.online = function () {
  let h = _onlineScr3.call(this);
  const d = NET.roomData; if (!d) return h;
  const maps = (S.maps || []).map((m, i) => (m && m.rows ? i : -1)).filter((i) => i >= 0);
  const cur = d.cmap;
  let row = '<div class="on-cmap"><small>' + 'Мапа:' + '</small>' + '<button class="btn sm ' + (cur == null ? 'yellow' : 'dark') + '" data-act="onCmap" data-arg=""' + (NET.isHost ? '' : ' disabled') + '><span class="lbl o2 fit">' + 'Звичайна' + '</span></button>';
  if (NET.isHost) row += maps.map((i) => '<button class="btn sm ' + (cur === i ? 'yellow' : 'dark') + '" data-act="onCmap" data-arg="' + i + '"><span class="lbl o2 fit">🗺️ ' + esc(S.maps[i].name || ('Моя мапа ' + (i + 1))) + '</span></button>').join('');
  else if (cur != null) row += '<span class="o2">🗺️ ' + 'мапа господаря' + '</span>';
  if (NET.isHost && !maps.length) row += '<span class="muted">' + 'Збережи мапу в редакторі, щоб зіграти на ній' + '</span>';
  row += '</div>';
  return h.replace('<div class="on-teams">', row + '<div class="on-teams">');
};
/* у дружньому бою «Вийти» з кімнати не розвалює команду, а повертає в лобі */
ACT.friendly = function () {
  closeModal();
  if (typeof onlineReady === 'function' && onlineReady()) { if (!NET.roomData) partyEnsure().then(() => UI.show('online')).catch(() => UI.show('online')); else UI.show('online'); return; }
  openModal({ title: 'Дружній бій', body: '<p>' + 'Дружній бій з друзями працює після входу в акаунт. Трофеї в дружніх боях не змінюються.' + '</p>', actions: [{ label: 'Увійти', c: 'yellow', act: 'settings', arg: 'acc' }, { label: 'Закрити', c: 'dark', act: 'closeModal' }] });
};
(function () { const st = document.createElement('style'); st.textContent = '.on-cmap{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0}.on-cmap small{font:800 16px/1 var(--font-body)}.on-cmap .btn{max-width:220px}'; document.head.appendChild(st); })();
/* вихід під час заставки «VS» не лишає її на екрані */
const _exitVS3 = UI.exitBattle;
UI.exitBattle = function (again) { try { this.overlay('vs', false); this.vsT = 0; } catch (e) { /* */ } return _exitVS3.call(this, again); };
