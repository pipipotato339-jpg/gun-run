/* ===================== СПРАВЖНІ ДРУЗІ, ГОТОВНІСТЬ У КОМАНДІ, ЧАТ, БОТИ В ОНЛАЙН-БОЮ ===================== */
const FR = { list: {}, pub: {}, req: {}, inv: null, code: '', t: null, seenInv: {} };
function myFriendCode(uid) { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let h = hashStr('gr' + uid), s = ''; for (let i = 0; i < 6; i++) { s += a[h % 32]; h = Math.floor(h / 32) ^ hashStr(s + uid); h >>>= 0; } return s; }
function frOnline(p) { return p && p.seen && netNow() - p.seen < 75000; }
function netWarn(e) { const m = String((e && e.message) || e || ''); if (/permission|PERMISSION/i.test(m)) toast('Сервер не дозволяє запис. Онови правила бази (див. інструкцію)', 'bad'); }
/* присутність і слухачі */
function frStart() {
  if (!NET.user || FR.uid === NET.user.uid) return;
  FR.uid = NET.user.uid; FR.code = myFriendCode(FR.uid);
  NET.db.ref('codes/' + FR.code).set(FR.uid).catch(netWarn);
  frPresence(); clearInterval(FR.t); FR.t = setInterval(() => { frPresence(); frPollFriends(); }, 25000);
  NET.db.ref('freq/' + FR.uid).on('value', (s) => {
    const v = s.val() || {}, fresh = Object.keys(v).filter((k) => !FR.req[k]);
    FR.req = v; if (fresh.length && FR.started) toast('🤝 ' + 'Запит у друзі від' + ' ' + (v[fresh[0]].name || '?'), 'good');
    FR.started = true; if (UI.cur === 'friends') UI.render('friends'); frBadge();
  });
  NET.db.ref('friends/' + FR.uid).on('value', (s) => { FR.list = s.val() || {}; frPollFriends(); });
  NET.db.ref('inv/' + FR.uid).on('value', (s) => { const v = s.val(); if (v && v.at && netNow() - v.at < 120000 && !FR.seenInv[v.at]) { FR.seenInv[v.at] = 1; frShowInvite(v); } });
}
function frPresence() {
  if (!NET.user) return;
  NET.db.ref('pub/' + NET.user.uid).set({ name: S.name, br: S.icon || S.sel, tr: totalTr(), seen: netNow(), code: FR.code, room: NET.roomCode || '', st: G ? 'game' : 'on' }).catch(netWarn);
}
function frPollFriends() {
  const ids = Object.keys(FR.list); if (!ids.length) { if (UI.cur === 'friends') UI.render('friends'); return; }
  Promise.all(ids.map((id) => NET.db.ref('pub/' + id).once('value').then((s) => [id, s.val()]))).then((r) => { r.forEach(([id, v]) => { FR.pub[id] = v; }); if (UI.cur === 'friends') UI.render('friends'); }).catch(() => {});
}
function frBadge() { const n = Object.keys(FR.req).length; const b = document.querySelector('#s-lobby [data-act="friends"]'); if (b) { let d = b.querySelector('.frbadge'); if (n && !d) { b.insertAdjacentHTML('beforeend', '<span class="badge frbadge">' + n + '</span>'); } else if (d) { if (n) d.textContent = n; else d.remove(); } } }
const _authHook = setInterval(() => { if (NET.state === 'ready' && NET.user) { frStart(); } else if (NET.state === 'ready' && !NET.user && FR.uid) { FR.uid = null; clearInterval(FR.t); } }, 1500);
void _authHook;
/* екран друзів */
const _friendsScr = SCREENS.friends;
SCREENS.friends = function () {
  const base = _friendsScr.call(this);
  if (!onlineReady()) return base.replace('<div class="flist scroller y">', '<div class="flist scroller y"><div class="fr-note panel">' + 'Щоб додавати справжніх друзів і грати з ними, увійди в акаунт (⋮ → Налаштування → Акаунт). Нижче — друзі-боти.' + '</div>');
  const reqs = Object.keys(FR.req).map((id) => { const r = FR.req[id]; return '<div class="frow panel fr-req"><span class="fr-ic">🤝</span><div class="fi"><b class="o2 fit">' + esc(r.name || '?') + '</b><small class="fit">' + 'хоче дружити з тобою' + '</small></div>' + B('Прийняти', 'frAccept', { c: 'green', cls: 'sm', arg: id }) + B('Ні', 'frDecline', { c: 'red', cls: 'sm', arg: id }) + '</div>'; }).join('');
  const real = Object.keys(FR.list).map((id) => {
    const p = FR.pub[id] || {}, nm = p.name || FR.list[id].name || '?', on = frOnline(p), st = on ? (p.st === 'game' ? 'game' : 'on') : 'off';
    const stT = st === 'on' ? 'У мережі' : st === 'game' ? 'У бою' : 'Не в мережі';
    return '<div class="frow panel"><img alt="" src="' + portraitURL(BR[p.br] ? p.br : 'klepka', 'base', 96) + '"><div class="fi"><b class="o2 fit">' + esc(nm) + ' 👤</b><small class="fit"><i class="st ' + st + '"></i>' + stT + ' · ' + ico('trophy', '') + (p.tr || 0) + '</small></div>' + B('Запросити', 'frInvite', { c: on ? 'green' : 'dark', cls: 'sm', arg: id, dis: !on }) + B('✖', 'frRemove', { c: 'dark', cls: 'sm', arg: id }) + '</div>';
  }).join('');
  const head = '<div class="fr-top panel">' + ico('friends', '') + '<span class="code">' + 'Твій код друга:' + ' <b>' + FR.code + '</b></span>' + B('Копіювати', 'frCopy', { c: 'blue', cls: 'sm' }) + B('Додати друга', 'addFriend', { c: 'green', ico: 'plus' }) + '</div>';
  const sec = (t) => '<div class="h3 o2 fr-h">' + t + '</div>';
  const list = (reqs ? sec('Запити в друзі') + reqs : '') + sec('Справжні друзі') + (real || '<p class="muted">' + 'Поки немає. Дай другу свій код, або введи його код через «Додати друга».' + '</p>') + sec('Друзі-боти');
  return base.replace(/<div class="fr-top panel">.*?<\/div><div class="flist scroller y">/, head + '<div class="flist scroller y">' + list);
};
Object.assign(ACT, {
  addFriend() {
    if (!onlineReady()) { openModal({ title: 'Додати друга', body: '<p>' + 'Щоб додати справжнього друга, увійди в акаунт.' + '</p>', actions: [{ label: 'Увійти', c: 'yellow', act: 'settings', arg: 'acc' }] }); return; }
    openModal({ title: 'Додати друга', body: '<p>' + 'Введи 6-значний код друга. Свій код він бачить на екрані «Друзі».' + '</p><input class="minput code" id="friendCode" maxlength="7" placeholder="ABC123" autocapitalize="characters" autocomplete="off">', actions: [{ label: 'Надіслати', c: 'green', act: 'sendFriend' }] });
    setTimeout(() => { const i = document.getElementById('friendCode'); if (i) i.focus(); }, 50);
  },
  async sendFriend() {
    const v = ((document.getElementById('friendCode') || {}).value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (v.length !== 6) { toast('Код друга — 6 символів', 'bad'); return; }
    if (v === FR.code) { toast('Це твій власний код 🙂', 'bad'); return; }
    try {
      const uid = (await NET.db.ref('codes/' + v).once('value')).val();
      if (!uid) { toast('Гравця з таким кодом не знайдено', 'bad'); return; }
      if (FR.list[uid]) { toast('Ви вже друзі', ''); closeModal(); return; }
      if (FR.req[uid]) { closeModal(); ACT.frAccept(uid); return; }
      await NET.db.ref('freq/' + uid + '/' + NET.user.uid).set({ name: S.name, at: netNow() });
      closeModal(); toast('Запит надіслано! Друг має натиснути «Прийняти»', 'good');
    } catch (e) { netWarn(e); toast('Немає з’єднання з сервером', 'bad'); }
  },
  async frAccept(id) {
    const r = FR.req[id] || {}; const nm = r.name || (FR.pub[id] && FR.pub[id].name) || '?';
    try {
      await NET.db.ref('friends/' + NET.user.uid + '/' + id).set({ name: nm, at: netNow() });
      await NET.db.ref('friends/' + id + '/' + NET.user.uid).set({ name: S.name, at: netNow() });
      await NET.db.ref('freq/' + NET.user.uid + '/' + id).remove();
      toast('Тепер ви друзі з' + ' ' + nm + '!', 'good');
    } catch (e) { netWarn(e); }
  },
  frDecline(id) { NET.db.ref('freq/' + NET.user.uid + '/' + id).remove().catch(netWarn); },
  frRemove(id) {
    const nm = (FR.pub[id] && FR.pub[id].name) || (FR.list[id] && FR.list[id].name) || '?';
    UI.onYes = () => { NET.db.ref('friends/' + NET.user.uid + '/' + id).remove(); NET.db.ref('friends/' + id + '/' + NET.user.uid).remove(); closeModal(); };
    openModal({ title: 'Видалити друга?', body: '<p>' + esc(nm) + '</p>', actions: [{ label: 'Скасувати', c: 'dark', act: 'closeModal' }, { label: 'Видалити', c: 'red', act: 'confirmYes' }] });
  },
  frCopy() { try { navigator.clipboard.writeText(FR.code); toast('Код' + ' ' + FR.code + ' ' + 'скопійовано', 'good'); } catch (e) { toast(FR.code); } },
  async frInvite(id) {
    try {
      const code = await partyEnsure();
      await NET.db.ref('inv/' + id).set({ from: NET.user.uid, name: S.name, code, at: netNow() });
      toast('Запрошення надіслано!', 'good');
    } catch (e) { netWarn(e); toast('Немає з’єднання з сервером', 'bad'); }
  },
});
function frShowInvite(v) {
  if (G) { toast('📨 ' + v.name + ' ' + 'кличе тебе в команду', 'good'); }
  FR.inv = v;
  openModal({ title: 'Запрошення', body: '<p><b>' + esc(v.name) + '</b> ' + 'кличе тебе в свою команду!' + '</p>', actions: [{ label: 'Ні', c: 'dark', act: 'frInvNo' }, { label: 'Прийняти', c: 'green', act: 'frInvYes' }] });
  Sound.play('reward');
}
Object.assign(ACT, {
  async frInvYes() {
    const v = FR.inv; closeModal(); if (!v) return;
    if (G) { toast('Спершу закінчи бій', 'bad'); return; }
    if (await roomJoin(v.code, true)) { toast('Ти в команді!', 'good'); UI.show('lobby'); }
    NET.db.ref('inv/' + NET.user.uid).remove();
  },
  frInvNo() { closeModal(); FR.inv = null; if (NET.user) NET.db.ref('inv/' + NET.user.uid).remove(); },
});

/* ===================== КОМАНДА: ОДИН РЕЖИМ, ГОТОВНІСТЬ, ЧАТ ===================== */
function partyBig() { return !!(NET.roomData && partyPlayers().length > 1); }
function iAmHost() { return !!(NET.roomData && NET.user && NET.roomData.host === NET.user.uid); }
function partyMe() { return NET.user && partyPlayers().find((p) => p.uid === NET.user.uid); }
const _partySync2 = partySync;
partySync = function () {
  _partySync2();
  const d = NET.roomData;
  if (!d || !NET.user) { partyBar(); return; }
  /* режим завжди як у господаря */
  if (!iAmHost() && d.mode && MODES[d.mode] && d.mode !== S.mode && d.st === 'wait') { S.mode = d.mode; saveSoon(); if (UI.cur === 'lobby' && !G) UI.refresh(); toast('Режим команди:' + ' ' + modeTitle(d.mode), ''); }
  /* позначки готовності */
  const ps = partyPlayers(), key = ps.map((p) => p.uid + (p.ready ? 1 : 0)).join(',') + d.host;
  if (key !== PARTY._rk) { PARTY._rk = key; UI.teamSlots.forEach((s) => { if (s && s.net) { const p = ps.find((x) => x.uid === s.id); s.ready = p && (p.ready || p.uid === d.host); } }); if (UI.cur === 'lobby' && !G) UI.refresh(); }
  /* чат */
  const ch = d.chat || {}, keys = Object.keys(ch).sort(), last = keys[keys.length - 1];
  if (last && last !== PARTY._chatLast) {
    const first = PARTY._chatLast === undefined; PARTY._chatLast = last;
    const m = ch[last]; if (!first && m.u !== NET.user.uid) { toast('💬 ' + m.n + ': ' + m.t, ''); PARTY.unread = (PARTY.unread || 0) + 1; }
    if (document.getElementById('pchatList')) partyChatFill();
  }
  partyBar();
};
/* господар міняє режим — міняється в усіх */
const _pickMode2 = ACT.pickMode;
ACT.pickMode = function (id) {
  if (partyBig() && !iAmHost()) { closeModal(); toast('Режим обирає господар команди ★', 'bad'); return; }
  _pickMode2(id);
  if (partyBig() && iAmHost() && NET.roomRef && ONLINE_MODES.includes(id)) NET.roomRef.update({ mode: id });
};
/* «ГРАТИ»: друзі натискають «Готовий», господар запускає лише коли всі готові */
const _play2 = ACT.play;
ACT.play = function () {
  if (onlineReady() && partyBig()) {
    if (!iAmHost()) { const me = partyMe(); NET.roomRef.child('p/' + NET.user.uid + '/ready').set(!(me && me.ready)); Sound.play('click'); return; }
    if (!ONLINE_MODES.includes(S.mode)) { toast('З друзями можна грати лише командні режими', 'bad'); return; }
    const wait = partyPlayers().filter((p) => p.uid !== NET.roomData.host && p.team === 0 && !p.ready);
    if (wait.length) { toast('Чекаємо, поки натиснуть «Готовий»:' + ' ' + wait.map((p) => p.name).join(', '), 'bad'); return; }
  }
  return _play2();
};
const _lob2 = SCREENS.lobby;
SCREENS.lobby = function () {
  let h = _lob2.call(this);
  if (onlineReady() && partyBig()) {
    if (!iAmHost()) { const me = partyMe(), r = me && me.ready; h = h.replace(/<button class="btn yellow playbtn"([^>]*)>.*?<\/button>/, '<button class="btn ' + (r ? 'green' : 'yellow') + ' playbtn"$1><span class="lbl o3 fit">' + (r ? 'Готовий ✓' : 'Готовий?') + '</span></button>'); }
    h = h.replace('<div class="l-top">', '<button class="btn blue sq pchat-btn" data-act="partyChat" aria-label="chat">💬' + (PARTY.unread ? '<span class="badge">' + PARTY.unread + '</span>' : '') + '</button><div class="l-top">');
  }
  for (const s of UI.teamSlots) if (s && s.net) h = h.replace('<span class="tag o2 fit">' + esc(s.name) + '</span>', '<span class="tag o2 fit">' + (s.ready ? '✅ ' : '⏳ ') + esc(s.name) + '</span>');
  return h;
};
/* пошук — не вікно, а смужка зверху: можна далі тиснути кнопки */
partySearchModal = function () { partyBar(); };
function partyBar() {
  let el = document.getElementById('psBar');
  const d = NET.roomData, searching = !!PARTY.search || (d && d.pub && d.q && d.st === 'wait' && partyBig());
  if (!searching || G || UI.cur !== 'lobby') { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'psBar'; document.getElementById('stage').appendChild(el); }
  const ps = partyPlayers(), sec = PARTY.search ? Math.floor((Date.now() - PARTY.search.t0) / 1000) : 0;
  const host = iAmHost();
  el.innerHTML = '<span class="o2">🔎 ' + 'Шукаємо живих гравців…' + ' ' + ps.length + '/6' + (PARTY.search ? ' · ' + psClock(sec) : '') + '</span>' +
    (host && sec >= 12 ? B(partyBig() ? 'Проти ботів' : 'З ботами', 'partyBots', { c: 'green', cls: 'sm' }) : '') + (host ? B('Скасувати', 'partyCancel', { c: 'red', cls: 'sm' }) : '');
  fitAll(el);
}
setInterval(() => { if (UI.cur === 'lobby' && !G) partyBar(); }, 1000);
/* «проти ботів» разом із друзями — це все одно онлайн-бій, друзі справжні */
ACT.partyBots = async function () {
  if (onlineReady() && partyBig() && iAmHost()) {
    partyStopSearch(true); PARTY.viaQuick = false;
    await NET.roomRef.update({ pub: false, q: null });
    onStartBots(); return;
  }
  await ACT.partyCancel(); _play0();
};
/* старт онлайн-бою: порожні місця займають боти, якими керує господар */
function onStartBots() {
  const d = NET.roomData; if (!iAmHost() || !d) return;
  const ps = Object.keys(d.p).map((uid) => Object.assign({ uid }, d.p[uid]));
  const used = new Set(ps.map((p) => p.brawler)); let bi = 0;
  const pool = BRAWLERS.filter((b) => b.rarity !== 'ultra');
  for (let team = 0; team < 2; team++) {
    while (ps.filter((p) => p.team === team).length < 3) {
      let def; for (let g = 0; g < 30; g++) { def = pick(pool); if (!used.has(def.id)) break; } used.add(def.id);
      ps.push({ uid: 'bot' + (bi++), bot: true, name: pick(BOT_NAMES), brawler: def.id, skin: 'base', level: clamp(Math.round(ps[0].level || 5), 1, MAX_LVL), team, at: 0 });
    }
  }
  const mapId = currentMap(d.mode).id;
  NET.roomRef.child('snap').remove(); NET.roomRef.child('in').remove();
  const upd = { st: 'play', match: { mode: d.mode, mapId, players: ps, seed: Math.floor(Math.random() * 1e9), at: netNow() } };
  for (const p of ps) if (!p.bot) upd['p/' + p.uid + '/ready'] = false;
  NET.roomRef.update(upd);
}
ACT.onStart = function () {
  const d = NET.roomData; if (!NET.isHost || !d) return;
  const ps = Object.keys(d.p);
  if (ps.length < 2) { toast('Потрібно хоча б 2 гравці', 'bad'); return; }
  onStartBots();
};
const _netBuild2 = netBuildFighters;
netBuildFighters = function (cfg) {
  _netBuild2(cfg);
  const host = cfg.online.host === cfg.online.me;
  for (const f of G.fighters) {
    const p = cfg.online.players.find((x) => x.uid === f.uid);
    if (p && p.bot) { f.netBot = true; if (host) { f.bot = makeAI(0.55); f.bot.role = f.team === 0 ? 'atk' : 'def'; } }
  }
};
netApplyRemote = function () {
  const N = G.net, I = N.inputs || {};
  for (const f of G.fighters) {
    if (!f.uid || f.isPlayer || f.netBot) continue;
    const m = I[f.uid]; if (!m) { f.moveX = 0; f.moveY = 0; continue; }
    if (f.dead) continue;
    f.moveX = clamp(m.mx || 0, -1, 1); f.moveY = clamp(m.my || 0, -1, 1);
    if (m.a) { f.facing = m.a[0]; f.aimT = Math.max(f.aimT, 0.08); }
    const lastN = N.inN[f.uid] || 0; let mx = lastN;
    for (const a of m.acts || []) { if (a.n <= lastN) continue; mx = Math.max(mx, a.n); netDoAction(f, { type: a.t, auto: !!a.u, ang: a.g, mag: a.m }); }
    N.inN[f.uid] = mx;
  }
};
/* ---- чат команди ---- */
ACT.partyChat = function () {
  PARTY.unread = 0;
  openModal({ title: 'Чат команди', cls: 'wide', body: '<div class="pchat" id="pchatList"></div><form class="chat-in" data-form="pchat"><input id="pchatIn" maxlength="80" placeholder="' + 'Напиши повідомлення…' + '" autocomplete="off"></form>', actions: [{ label: 'Надіслати', c: 'green', act: 'partyChatSend' }] });
  partyChatFill(); setTimeout(() => { const i = document.getElementById('pchatIn'); if (i) i.focus(); }, 60);
  if (UI.cur === 'lobby' && !G) UI.refresh();
};
function partyChatFill() {
  const el = document.getElementById('pchatList'); if (!el || !NET.roomData) return;
  const ch = NET.roomData.chat || {}, keys = Object.keys(ch).sort().slice(-40);
  el.innerHTML = keys.map((k) => { const m = ch[k]; return '<div class="msg ' + (m.u === NET.user.uid ? 'me' : '') + '"><b>' + esc(m.n) + '</b><span>' + esc(m.t) + '</span></div>'; }).join('') || '<p class="muted">' + 'Тут ще тихо. Привітайся!' + '</p>';
  el.scrollTop = el.scrollHeight;
}
ACT.partyChatSend = function () {
  const i = document.getElementById('pchatIn'), t = i ? i.value.trim() : ''; if (!t || !NET.roomRef) return;
  const key = String(netNow()) + NET.user.uid.slice(0, 4);
  NET.roomRef.child('chat/' + key).set({ u: NET.user.uid, n: S.name, t: t.slice(0, 80) }).catch(netWarn);
  i.value = ''; i.focus();
  const ch = (NET.roomData && NET.roomData.chat) || {}, keys = Object.keys(ch).sort(); if (keys.length > 40 && iAmHost()) NET.roomRef.child('chat/' + keys[0]).remove();
};
document.addEventListener('submit', (e) => { if (e.target && e.target.dataset && e.target.dataset.form === 'pchat') { e.preventDefault(); ACT.partyChatSend(); } }, true);
/* у вікні «Команда» — список друзів онлайн, щоб запросити одним дотиком */
const _partyModal2 = partyModal;
partyModal = function (i) {
  _partyModal2(i);
  const on = Object.keys(FR.list).filter((id) => frOnline(FR.pub[id]) && !partyPlayers().some((p) => p.uid === id));
  const body = document.querySelector('#modal .mbody'); if (!body) return;
  body.insertAdjacentHTML('beforeend', '<div class="h3 o2 fr-h">' + 'Друзі в мережі' + '</div>' + (on.length ? on.map((id) => '<div class="mrow2"><img alt="" style="width:48px;height:48px;border-radius:10px" src="' + portraitURL(BR[FR.pub[id].br] ? FR.pub[id].br : 'klepka', 'base', 64) + '"><div class="mt3"><b class="fit">' + esc(FR.pub[id].name) + '</b></div>' + B('Запросити', 'frInvite', { c: 'green', cls: 'sm', arg: id }) + '</div>').join('') : '<p class="muted">' + 'Зараз ніхто з друзів не в мережі. Додай друзів на екрані «Друзі».' + '</p>') + (partyBig() ? B('💬 ' + 'Чат команди', 'partyChat', { c: 'blue', cls: 'sm' }) : ''));
};
/* після бою: готовність скидається; гравець повертається в лобі команди */
const _exitNet2 = UI.exitBattle;
UI.exitBattle = function (again) { const r = _exitNet2.call(this, again); setTimeout(() => { PARTY._rk = ''; partySync(); frPresence(); }, 300); return r; };
(function () { const st = document.createElement('style'); st.textContent = '#psBar{position:absolute;left:50%;top:calc(var(--st,0px) + 92px);transform:translateX(-50%);z-index:30;display:flex;align-items:center;gap:10px;padding:8px 10px 8px 16px;border-radius:16px;border:3px solid #160c2c;background:linear-gradient(#167a80,#0b4250);box-shadow:0 5px 0 #160c2c;font:800 18px/1.1 var(--font-body);max-width:640px;white-space:nowrap}.pchat-btn{position:absolute;left:calc(var(--sl,0px) + 250px);bottom:calc(var(--sb,0px) + 128px);width:58px;height:54px;font-size:26px;z-index:5}.pchat{display:flex;flex-direction:column;gap:6px;max-height:300px;overflow:auto;margin-bottom:10px}.pchat .msg{align-self:flex-start;background:#fff;color:#160c2c;border-radius:12px;padding:6px 10px;max-width:80%;display:flex;flex-direction:column;font:600 16px/1.2 var(--font-body)}.pchat .msg b{color:#d1294b;font-size:13px}.pchat .msg.me{align-self:flex-end;background:#b8ffe8}.fr-h{margin:12px 4px 6px}.fr-note{padding:12px 14px;font:600 15px/1.3 var(--font-body);margin-bottom:8px}.fr-req .fr-ic{font-size:34px;width:56px;text-align:center}.frow .btn.sm{flex:0 0 auto;min-width:0;padding:0 12px}.flist .fr-h,.flist .fr-note,.flist>p.muted{grid-column:1/-1}'; document.head.appendChild(st); })();
