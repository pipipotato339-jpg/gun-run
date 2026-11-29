/* ===================== КОМАНДА В ЛОБІ ТА ОНЛАЙН-ПОШУК ЧЕРЕЗ «ГРАТИ» ===================== */
const PARTY = { search: null, tick: null, viaQuick: false };
function onlineReady() { return fbConfigured() && NET.state === 'ready' && !!NET.user; }
function partyPlayers() { const d = NET.roomData; return d && d.p ? Object.keys(d.p).map((uid) => Object.assign({ uid }, d.p[uid])) : []; }
function partySync() {
  if (!NET.roomData || !NET.user) { if (UI.teamSlots.some((s) => s && s.net)) { UI.teamSlots = UI.teamSlots.map((s) => (s && s.net ? null : s)); if (UI.cur === 'lobby' && !G) UI.refresh(); } return; }
  const me = partyPlayers().find((p) => p.uid === NET.user.uid); if (!me) return;
  const mates = partyPlayers().filter((p) => p.uid !== NET.user.uid && p.team === me.team).slice(0, 2);
  const slots = [null, null]; mates.forEach((p, i) => { slots[i] = { id: p.uid, name: p.name, brawler: BR[p.brawler] ? p.brawler : 'klepka', skin: p.skin || 'base', net: true }; });
  const key = JSON.stringify(slots);
  if (key !== PARTY._key) { PARTY._key = key; UI.teamSlots = slots; if (UI.cur === 'lobby' && !G) UI.refresh(); }
  if (PARTY.search) partySearchModal();
}
/* слухач кімнати: синхронізуємо слоти після кожної зміни */
const _roomListen0 = roomListen;
roomListen = function (code) {
  _roomListen0(code);
  if (NET.roomRef) NET.roomRef.on('value', () => setTimeout(partySync, 0));
};
/* друзі по команді заходять у ту саму команду (синю) */
const _roomJoin0 = roomJoin;
roomJoin = async function (code, asParty) {
  if (!asParty) return _roomJoin0(code);
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== 5) { toast('Код команди — 5 символів', 'bad'); return false; }
  const d = (await NET.db.ref('rooms/' + code).once('value')).val();
  if (!d || !d.p) { toast('Команду не знайдено', 'bad'); return false; }
  if (d.st !== 'wait') { toast('Ця команда зараз у бою. Спробуй за хвилину', 'bad'); return false; }
  const mine = Object.values(d.p).filter((x) => x.team === 0).length; if (mine >= 3) { toast('У команді вже 3 гравці', 'bad'); return false; }
  await roomLeave();
  await NET.db.ref('rooms/' + code + '/p/' + NET.user.uid).set(Object.assign(myNetPlayer(), { team: 0, party: true }));
  PARTY.viaQuick = false; roomListen(code); return true;
};
async function partyEnsure() {
  if (NET.roomCode) return NET.roomCode;
  const code = roomCode();
  await NET.db.ref('rooms/' + code).set({ host: NET.user.uid, st: 'wait', pub: false, mode: S.mode, at: netNow(), p: { [NET.user.uid]: Object.assign(myNetPlayer(), { team: 0 }) } });
  PARTY.viaQuick = false; roomListen(code); return code;
}
/* ---- слоти команди в лобі ---- */
const _slot0 = ACT.slot;
ACT.slot = async function (i) {
  if (!fbConfigured()) return _slot0(i);
  if (NET.state !== 'ready') { await netInit(); }
  if (!NET.user) {
    openModal({ title: 'Грати з друзями', body: '<p>Щоб кликати в команду живих гравців, увійди в акаунт. Це займе хвилину.</p>', actions: [{ label: 'Боти-друзі', c: 'dark', act: 'slotBots', arg: i }, { label: 'Увійти', c: 'yellow', act: 'settings', arg: 'acc' }] });
    return;
  }
  const f = UI.teamSlots[+i];
  if (f && !f.net) return _slot0(i);
  partyModal(+i);
};
ACT.slotBots = function (i) { closeModal(); _slot0(i); };
function partyModal(i) {
  const ps = partyPlayers(), me = NET.user && ps.find((p) => p.uid === NET.user.uid);
  const mates = me ? ps.filter((p) => p.team === me.team) : [];
  const list = mates.map((p) => '<div class="mrow2"><img alt="" style="width:56px;height:56px;border-radius:12px" src="' + portraitURL(BR[p.brawler] ? p.brawler : 'klepka', p.skin || 'base', 96) + '"><div class="mt3"><b class="fit">' + esc(p.name) + (p.uid === NET.roomData.host ? ' ★' : '') + (p.uid === NET.user.uid ? ' (ти)' : '') + '</b><small>' + esc((BR[p.brawler] || BR.klepka).name) + ' · рів. ' + (p.level || 1) + '</small></div></div>').join('');
  const code = NET.roomCode;
  openModal({ title: 'Команда', cls: 'wide', body:
    '<div class="party-code"><div><small>Код твоєї команди — дай його другу</small><b class="o3">' + (code || '· · · · ·') + '</b></div>' + (code ? B('Копіювати', 'onCopy', { c: 'blue', cls: 'sm' }) : B('Створити код', 'partyCreate', { c: 'yellow', cls: 'sm', arg: i })) + '</div>' +
    '<div class="mlist">' + (list || '<p class="muted">Поки в команді тільки ти. Надішли код другу — він натисне «+» у своєму лобі й введе його.</p>') + '</div>',
    actions: [
      { label: 'Увійти за кодом друга', c: 'green', act: 'partyJoinAsk' },
      code ? { label: 'Вийти з команди', c: 'red', act: 'partyLeave' } : { label: 'Боти-друзі', c: 'dark', act: 'slotBots', arg: i },
    ] });
  if (!code) partyEnsure().then(() => { if (modalOpen()) partyModal(i); }).catch(() => toast('Немає з’єднання з сервером', 'bad'));
}
Object.assign(ACT, {
  async partyCreate(i) { await partyEnsure(); partyModal(+i || 0); },
  partyJoinAsk() { openModal({ title: 'Код команди друга', body: '<input class="minput code" id="roomIn" maxlength="5" placeholder="Напр. K7QX2" autocapitalize="characters" autocomplete="off">', actions: [{ label: 'Скасувати', c: 'dark', act: 'closeModal' }, { label: 'Приєднатися', c: 'green', act: 'partyJoinGo' }] }); setTimeout(() => { const n = document.getElementById('roomIn'); if (n) n.focus(); }, 60); },
  async partyJoinGo() { const v = (document.getElementById('roomIn') || {}).value; closeModal(); if (await roomJoin(v, true)) { toast('Ти в команді!', 'good'); UI.show('lobby'); } },
  async partyLeave() { closeModal(); partyStopSearch(true); await roomLeave(); PARTY._key = ''; partySync(); toast('Ти вийшов з команди'); },
});
/* ---- кнопка «ГРАТИ»: шукає живих гравців ---- */
const _play0 = ACT.play;
ACT.play = function () {
  if (!onlineReady() || !ONLINE_MODES.includes(S.mode)) return _play0();
  if (S.mode === 'training') return _play0();
  partyStartSearch();
};
async function partyStartSearch() {
  try {
    if (NET.roomCode && NET.roomData && NET.roomData.host !== NET.user.uid) { toast('Бій запускає господар команди ★', 'bad'); return; }
    PARTY.search = { t0: Date.now(), mode: S.mode };
    if (NET.roomCode && partyPlayers().length > 1) {
      await NET.roomRef.update({ pub: true, mode: S.mode, q: netNow(), st: 'wait' });
    } else {
      if (NET.roomCode) await roomLeave();
      const s = await NET.db.ref('rooms').orderByChild('st').equalTo('wait').limitToLast(30).once('value'); const all = s.val() || {};
      const now = netNow();
      const open = Object.keys(all).filter((k) => { const r = all[k]; return r && r.pub && r.q && r.mode === S.mode && r.p && Object.keys(r.p).length < 6 && now - r.q < 5 * 60 * 1000; });
      if (open.length) { open.sort((a, b) => all[a].q - all[b].q); if (await _roomJoin0(open[0])) PARTY.viaQuick = true; }
      if (!NET.roomCode) { const code = roomCode(); await NET.db.ref('rooms/' + code).set({ host: NET.user.uid, st: 'wait', pub: true, q: netNow(), mode: S.mode, at: netNow(), p: { [NET.user.uid]: Object.assign(myNetPlayer(), { team: 0 }) } }); PARTY.viaQuick = false; roomListen(code); }
    }
    partySearchModal();
    clearInterval(PARTY.tick); PARTY.tick = setInterval(partySearchTick, 1000);
  } catch (e) { PARTY.search = null; toast('Немає з’єднання з сервером. Граємо з ботами', 'bad'); _play0(); }
}
function partySearchModal() {
  if (!PARTY.search) return;
  const ps = partyPlayers(), n = ps.length, sec = Math.floor((Date.now() - PARTY.search.t0) / 1000);
  const dots = ps.map((p) => '<img alt="" src="' + portraitURL(BR[p.brawler] ? p.brawler : 'klepka', p.skin || 'base', 64) + '" class="ps-av t' + p.team + '">').join('') + '<span class="ps-empty"></span>'.repeat(Math.max(0, 6 - n));
  const html = '<div class="psearch"><div class="ps-mode o2">' + esc(MODES[PARTY.search.mode].name) + '</div><div class="ps-avs">' + dots + '</div><div class="ps-t o2">Шукаємо живих гравців… ' + n + '/6 · ' + fmtClock(sec) + '</div><p class="muted">Бій почнеться, щойно знайдеться суперник. Чим більше людей онлайн, тим швидше.</p></div>';
  const box = modalOpen() && document.querySelector('#modal .psearch');
  if (box && (sec < 20 || PARTY.search.bots)) { box.outerHTML = html; return; }
  const acts = [{ label: 'Скасувати', c: 'red', act: 'partyCancel' }];
  if (sec >= 20) { acts.unshift({ label: 'Грати з ботами', c: 'dark', act: 'partyBots' }); PARTY.search.bots = true; }
  openModal({ title: 'Пошук бою', body: html, actions: acts });
}
function psClock(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function partySearchTick() {
  if (!PARTY.search) { clearInterval(PARTY.tick); return; }
  if (G) { PARTY.search = null; clearInterval(PARTY.tick); return; }
  partySearchModal();
  const d = NET.roomData; if (!d || !NET.user) return;
  if (d.host !== NET.user.uid || d.st !== 'wait') return;
  const ps = partyPlayers(), t0 = ps.filter((p) => p.team === 0).length, t1 = ps.length - t0;
  /* перекидаємо гравця в порожню команду суперників */
  if (ps.length >= 2 && (!t0 || !t1)) { const mv = ps.filter((p) => p.uid !== d.host && !p.party).sort((a, b) => (a.at || 0) - (b.at || 0)).pop(); if (mv) NET.roomRef.child('p/' + mv.uid + '/team').set(t0 ? 1 : 0); return; }
  const lastJoin = Math.max(...ps.map((p) => p.at || 0)), now = netNow();
  if (ps.length >= 6 || (ps.length >= 2 && t0 && t1 && now - lastJoin > 6000)) { ACT.onStart(); return; }
  /* сам у кімнаті: пробуємо злитися зі старішою кімнатою */
  if (ps.length === 1 && (Date.now() - PARTY.search.t0) % 4000 < 1000) {
    NET.db.ref('rooms').orderByChild('st').equalTo('wait').limitToLast(30).once('value').then(async (s) => {
      const all = s.val() || {}; const mine = NET.roomCode; if (!mine || !PARTY.search) return;
      const other = Object.keys(all).filter((k) => k !== mine && all[k].pub && all[k].q && all[k].mode === PARTY.search.mode && all[k].p && Object.keys(all[k].p).length < 6 && all[k].q < (d.q || 0) && netNow() - all[k].q < 5 * 60 * 1000)[0];
      if (other) { await roomLeave(); if (await _roomJoin0(other)) PARTY.viaQuick = true; }
    }).catch(() => {});
  }
}
function partyStopSearch(silent) {
  PARTY.search = null; clearInterval(PARTY.tick);
  if (!silent && modalOpen()) closeModal();
}
Object.assign(ACT, {
  async partyCancel() {
    partyStopSearch();
    if (PARTY.viaQuick || partyPlayers().length <= 1) { await roomLeave(); PARTY.viaQuick = false; }
    else if (NET.roomRef && NET.roomData && NET.roomData.host === NET.user.uid) NET.roomRef.update({ pub: false, q: null });
    partySync();
  },
  async partyBots() { await ACT.partyCancel(); _play0(); },
});
/* після онлайн-бою — назад у лобі, команда лишається */
const _exitNet0 = UI.exitBattle;
UI.exitBattle = function (again) {
  const wasNet = G && G.net;
  if (!wasNet) return _exitNet0.call(this, again);
  try { NET.roomRef && NET.roomRef.child('snap').off(); NET.roomRef && NET.roomRef.child('in').off(); } catch (e) { /* */ }
  if (wasNet.host && NET.roomRef) NET.roomRef.update({ st: 'wait', match: null, snap: null, in: null, pub: false, q: null });
  this.overlay('result', false); closeModal(); G = null; resetInput();
  const quick = PARTY.viaQuick;
  this.show('lobby');
  if (quick) { roomLeave().then(() => { PARTY.viaQuick = false; partySync(); }); }
  else if (NET.roomRef) roomListen(NET.roomCode);
  if (again) setTimeout(() => ACT.play(), 400);
};
const _netQuit0 = ACT.netQuit;
ACT.netQuit = async function () { await _netQuit0(); partySync(); UI.show('lobby'); };
