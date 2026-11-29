/* ===================== ОНЛАЙН: АКАУНТ ТА МУЛЬТИПЛЕЄР (Firebase) ===================== */
const NET = {
  cfg: null, fb: null, auth: null, db: null, user: null, state: 'off', err: '',
  room: null, roomRef: null, roomCode: '', isHost: false, roomData: null,
  inSeq: 0, acts: [], lastSnapT: 0, snapRate: 1 / 12, inT: 0, snaps: [], seen: {}, srvOff: 0,
};
const FB_VER = '10.12.2';
function fbConfigured() { return !!(window.GUNRUN_FIREBASE && window.GUNRUN_FIREBASE.apiKey && window.GUNRUN_FIREBASE.databaseURL) || !!window.__FAKE_FB; }
function loadScript(src) { return new Promise((ok, bad) => { const s = document.createElement('script'); s.src = src; s.async = true; s.onload = ok; s.onerror = () => bad(new Error('Не вдалося завантажити ' + src)); document.head.appendChild(s); }); }
function netInit() {
  if (NET.state !== 'off') return NET._p || Promise.resolve();
  if (!fbConfigured()) { NET.state = 'nocfg'; return Promise.resolve(); }
  NET.state = 'loading';
  NET._p = (async () => {
    try {
      let fb = window.__FAKE_FB;
      if (!fb) {
        const base = 'https://www.gstatic.com/firebasejs/' + FB_VER + '/';
        await loadScript(base + 'firebase-app-compat.js');
        await Promise.all([loadScript(base + 'firebase-auth-compat.js'), loadScript(base + 'firebase-database-compat.js')]);
        fb = window.firebase; fb.initializeApp(window.GUNRUN_FIREBASE);
      }
      NET.fb = fb; NET.auth = fb.auth(); NET.db = fb.database();
      try { NET.db.ref('.info/serverTimeOffset').on('value', (s) => { NET.srvOff = s.val() || 0; }); } catch (e) { /* без зсуву */ }
      NET.state = 'ready';
      NET.auth.onAuthStateChanged((u) => { NET.user = u || null; if (u) accPull(); if (UI.cur === 'online') UI.render('online'); refreshAccRow(); });
    } catch (e) { NET.state = 'error'; NET.err = String(e.message || e); }
  })();
  return NET._p;
}
function netNow() { return Date.now() + NET.srvOff; }

/* ---------- акаунт ---------- */
function accErr(e) {
  const c = (e && e.code) || '';
  if (c.includes('email-already')) return 'Ця пошта вже зареєстрована. Спробуй увійти.';
  if (c.includes('invalid-email')) return 'Неправильна адреса пошти.';
  if (c.includes('weak-password')) return 'Пароль закороткий: потрібно щонайменше 6 символів.';
  if (c.includes('wrong-password') || c.includes('invalid-credential') || c.includes('invalid-login')) return 'Неправильна пошта або пароль.';
  if (c.includes('user-not-found')) return 'Акаунт не знайдено. Зареєструйся.';
  if (c.includes('too-many')) return 'Забагато спроб. Зачекай хвилину.';
  if (c.includes('network')) return 'Немає з’єднання з інтернетом.';
  if (c.includes('operation-not-allowed')) return 'У Firebase не ввімкнено цей спосіб входу (див. інструкцію).';
  if (c.includes('unauthorized-domain')) return 'Додай адресу сайту в Firebase: Authentication → Settings → Authorized domains.';
  return (e && e.message) || 'Помилка';
}
function accountSettingsHTML() {
  if (!fbConfigured()) return '<div class="acc-box"><p><b>Онлайн ще не підключено.</b></p><p class="muted">Щоб з’явилися акаунт з паролем, хмарне збереження й бої з живими гравцями, власник гри має один раз вписати ключі Firebase у файл <b>firebase-config.js</b>. Покрокова інструкція — у файлі README.</p></div>';
  if (NET.state !== 'ready') { netInit().then(() => { if (modalOpen() && ACT._setTab === 'acc') ACT.settings('acc'); }); return '<p class="muted">' + (NET.state === 'error' ? 'Не вдалося підключитися: ' + esc(NET.err) : 'Підключення…') + '</p>'; }
  const u = NET.user;
  if (u) return '<div class="mrow2">' + ico('person') + '<div class="mt3"><b class="fit">' + esc(u.email || 'Гравець') + '</b><small>Прогрес зберігається в хмарі автоматично' + (S.cloudAt ? ' · ' + new Date(S.cloudAt).toLocaleString('uk-UA') : '') + '</small></div>' + B('Зберегти зараз', 'accPushNow', { c: 'blue', cls: 'sm' }) + B('Вийти', 'accLogout', { c: 'red', cls: 'sm' }) + '</div>';
  return '<div class="acc-form"><p class="muted">Увійди або створи акаунт: прогрес не зникне навіть на новому телефоні.</p>' +
    B('Увійти через Google', 'accGoogle', { c: 'blue', cls: 'accg' }) + '<p class="muted acc-or">або поштою й паролем</p>' +
    '<input class="minput" id="accEmail" type="email" autocomplete="email" placeholder="Пошта" maxlength="80">' +
    '<input class="minput" id="accPass" type="password" autocomplete="current-password" placeholder="Пароль (від 6 символів)" maxlength="64">' +
    '<div class="acc-btns">' + B('Увійти', 'accLogin', { c: 'green' }) + B('Створити акаунт', 'accRegister', { c: 'yellow' }) + B('Забув пароль', 'accReset', { c: 'dark', cls: 'sm' }) + '</div><p class="acc-err" id="accErr"></p></div>';
}
function refreshAccRow() { if (modalOpen() && ACT._setTab === 'acc') ACT.settings('acc'); }
function accVals() { return { e: ((document.getElementById('accEmail') || {}).value || '').trim(), p: (document.getElementById('accPass') || {}).value || '' }; }
function accShowErr(t) { const n = document.getElementById('accErr'); if (n) n.textContent = t; else toast(t, 'bad'); }
async function accPull() {
  if (!NET.user || !NET.db) return;
  try {
    const snap = await NET.db.ref('users/' + NET.user.uid + '/save').once('value'); const v = snap.val();
    if (v && v.data) {
      const remote = typeof v.data === 'string' ? JSON.parse(v.data) : v.data;
      if ((v.at || 0) > (S.savedAt || 0) + 1000) { applyRemoteSave(remote); S.cloudAt = v.at; saveNow(true); toast('Прогрес завантажено з акаунта', 'good'); UI.refresh(); refreshCurrencies(); return; }
    }
    accPush();
  } catch (e) { /* офлайн */ }
}
let _accT = 0;
function accPush(force) {
  if (!NET.user || !NET.db) return;
  const now = Date.now(); if (!force && now - _accT < 8000) { clearTimeout(accPush._t); accPush._t = setTimeout(() => accPush(true), 8000); return; }
  _accT = now;
  const at = S.savedAt || now;
  NET.db.ref('users/' + NET.user.uid + '/save').set({ at, data: JSON.stringify(S), name: S.name }).then(() => { S.cloudAt = at; }).catch(() => {});
}
const _saveNow0 = saveNow;
saveNow = function (imm) { const r = _saveNow0(imm); if (NET.user) accPush(); return r; };
Object.assign(ACT, {
  async accLogin() { const v = accVals(); if (!v.e || !v.p) { accShowErr('Введи пошту й пароль.'); return; } try { await NET.auth.signInWithEmailAndPassword(v.e, v.p); toast('Вхід виконано', 'good'); } catch (e) { accShowErr(accErr(e)); } },
  async accRegister() { const v = accVals(); if (!v.e || v.p.length < 6) { accShowErr('Потрібні пошта й пароль від 6 символів.'); return; } try { await NET.auth.createUserWithEmailAndPassword(v.e, v.p); toast('Акаунт створено!', 'good'); } catch (e) { accShowErr(accErr(e)); } },
  async accGoogle() {
    try {
      const fb = NET.fb; if (!fb || !fb.auth || !fb.auth.GoogleAuthProvider) { accShowErr('Вхід через Google недоступний.'); return; }
      const pr = new fb.auth.GoogleAuthProvider(); pr.setCustomParameters({ prompt: 'select_account' });
      try { await NET.auth.signInWithPopup(pr); toast('Вхід виконано', 'good'); }
      catch (e) { const c = (e && e.code) || ''; if (c.includes('popup-closed') || c.includes('cancelled')) return; if (c.includes('popup-blocked')) { accShowErr('Браузер заблокував вікно входу. Дозволь спливаючі вікна для цього сайту й натисни ще раз.'); return; } if (c.includes('operation-not-supported') || c.includes('web-storage') || c.includes('internal')) { accShowErr('Тут вхід через Google не працює. Відкрий гру у звичайному Chrome (не з іконки на екрані) або увійди через пошту й пароль.'); return; } throw e; }
    } catch (e) { accShowErr(accErr(e)); }
  },
  async accReset() { const v = accVals(); if (!v.e) { accShowErr('Спершу введи пошту.'); return; } try { await NET.auth.sendPasswordResetEmail(v.e); accShowErr('Лист для зміни пароля надіслано на ' + v.e); } catch (e) { accShowErr(accErr(e)); } },
  async accLogout() { accPush(true); await NET.auth.signOut(); toast('Ти вийшов з акаунта'); refreshAccRow(); },
  accPushNow() { accPush(true); toast('Збережено в хмарі', 'good'); },
});

/* ---------- кімнати ---------- */
const ONLINE_MODES = ['gem', 'bounty', 'knockout', 'ball', 'zone', 'heist'];
function roomCode() { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 5; i++) s += a[Math.floor(Math.random() * a.length)]; return s; }
function myNetPlayer() { const b = S.b[S.sel]; return { name: S.name, brawler: S.sel, skin: b.skin, level: b.lvl, gad: !!b.gad, star: !!b.star, hyp: !!b.hyp, at: netNow() }; }
function needOnline() {
  if (!fbConfigured()) { openModal({ title: 'Онлайн', body: accountSettingsHTML(), actions: [{ label: 'Добре', c: 'yellow', act: 'closeModal' }] }); return false; }
  if (NET.state !== 'ready') { toast('Підключення до сервера…'); netInit().then(() => UI.show('online')); return false; }
  if (!NET.user) { toast('Спершу увійди в акаунт', 'bad'); ACT.settings('acc'); return false; }
  return true;
}
function roomListen(code) {
  roomLeaveRefs();
  NET.roomCode = code; NET.roomRef = NET.db.ref('rooms/' + code);
  NET.roomRef.child('p/' + NET.user.uid).onDisconnect().remove();
  NET.roomRef.on('value', (s) => {
    const d = s.val();
    if (!d || !d.p || !d.p[NET.user.uid]) { if (NET.roomData && !G) { toast('Кімнату закрито'); } NET.roomData = null; NET.roomCode = ''; roomLeaveRefs(); if (UI.cur === 'online') UI.render('online'); return; }
    const prevSt = NET.roomData && NET.roomData.st;
    NET.roomData = d; NET.isHost = d.host === NET.user.uid;
    if (NET.isHost && !d.p[d.host]) { /* хост вийшов — вирішує сервер */ }
    if (!d.p[d.host] && !G) { const ids = Object.keys(d.p).sort(); if (ids[0] === NET.user.uid) NET.roomRef.update({ host: NET.user.uid }); }
    if (d.st === 'play' && prevSt !== 'play' && !G && d.match) netStartFromRoom(d);
    if (UI.cur === 'online') UI.render('online');
  });
}
function roomLeaveRefs() { if (NET.roomRef) { try { NET.roomRef.off(); } catch (e) { /* */ } } NET.roomRef = null; }
async function roomCreate(pub) {
  const code = roomCode();
  await NET.db.ref('rooms/' + code).set({ host: NET.user.uid, st: 'wait', pub: !!pub, mode: 'gem', at: netNow(), p: { [NET.user.uid]: Object.assign(myNetPlayer(), { team: 0 }) } });
  roomListen(code); UI.render('online');
}
async function roomJoin(code) {
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== 5) { toast('Код кімнати — 5 символів', 'bad'); return false; }
  const s = await NET.db.ref('rooms/' + code).once('value'); const d = s.val();
  if (!d || !d.p) { toast('Кімнату не знайдено', 'bad'); return false; }
  if (d.st !== 'wait') { toast('У цій кімнаті вже йде бій', 'bad'); return false; }
  const n = Object.keys(d.p).length; if (n >= 6) { toast('Кімната заповнена', 'bad'); return false; }
  const t0 = Object.values(d.p).filter((x) => x.team === 0).length, t1 = n - t0;
  await NET.db.ref('rooms/' + code + '/p/' + NET.user.uid).set(Object.assign(myNetPlayer(), { team: t0 <= t1 ? (t0 < 3 ? 0 : 1) : (t1 < 3 ? 1 : 0) }));
  roomListen(code); UI.render('online'); return true;
}
async function roomQuick() {
  toast('Шукаємо гравців…');
  try {
    const s = await NET.db.ref('rooms').orderByChild('st').equalTo('wait').limitToLast(20).once('value'); const all = s.val() || {};
    const now = netNow();
    const open = Object.keys(all).filter((k) => { const r = all[k]; return r && r.pub && r.p && Object.keys(r.p).length < 6 && now - (r.at || 0) < 15 * 60 * 1000; });
    if (open.length) { if (await roomJoin(open[Math.floor(Math.random() * open.length)])) return; }
  } catch (e) { /* немає індексу — створимо свою */ }
  await roomCreate(true); toast('Відкрито нову кімнату. Чекаємо на гравців…');
}
async function roomLeave() {
  const code = NET.roomCode; if (!code) return;
  const d = NET.roomData; roomLeaveRefs();
  try {
    await NET.db.ref('rooms/' + code + '/p/' + NET.user.uid).remove();
    if (d && Object.keys(d.p || {}).length <= 1) await NET.db.ref('rooms/' + code).remove();
  } catch (e) { /* */ }
  NET.roomData = null; NET.roomCode = ''; NET.isHost = false;
}
Object.assign(ACT, {
  online() { UI.show('online'); netInit().then(() => { if (UI.cur === 'online') UI.render('online'); }); },
  onQuick() { if (needOnline()) roomQuick(); },
  onCreate() { if (needOnline()) roomCreate(false); },
  onJoinAsk() { if (!needOnline()) return; openModal({ title: 'Код кімнати', body: '<input class="minput code" id="roomIn" maxlength="5" placeholder="Напр. K7QX2" autocapitalize="characters" autocomplete="off">', actions: [{ label: 'Скасувати', c: 'dark', act: 'closeModal' }, { label: 'Увійти', c: 'green', act: 'onJoinGo' }] }); setTimeout(() => { const i = document.getElementById('roomIn'); if (i) i.focus(); }, 60); },
  async onJoinGo() { const v = (document.getElementById('roomIn') || {}).value; closeModal(); await roomJoin(v); },
  async onLeave() { await roomLeave(); UI.render('online'); },
  onTeam(t) { if (!NET.roomRef) return; const d = NET.roomData; const n = Object.values(d.p).filter((x) => x.team === +t).length; if (n >= 3) { toast('У цій команді вже 3 гравці', 'bad'); return; } NET.roomRef.child('p/' + NET.user.uid + '/team').set(+t); },
  onMode(m) { if (NET.isHost && NET.roomRef && ONLINE_MODES.includes(m)) NET.roomRef.update({ mode: m }); },
  onPub() { if (NET.isHost && NET.roomRef) NET.roomRef.update({ pub: !NET.roomData.pub }); },
  onSync() { if (NET.roomRef) NET.roomRef.child('p/' + NET.user.uid).update(myNetPlayer()); toast('Бійця оновлено', 'good'); },
  onCopy() { const c = NET.roomCode; try { navigator.clipboard.writeText(c); toast('Код ' + c + ' скопійовано', 'good'); } catch (e) { toast('Код: ' + c); } },
  onStart() {
    const d = NET.roomData; if (!NET.isHost || !d) return;
    const ps = Object.keys(d.p).map((uid) => Object.assign({ uid }, d.p[uid]));
    const t0 = ps.filter((p) => p.team === 0).length, t1 = ps.length - t0;
    if (ps.length < 2) { toast('Потрібно хоча б 2 гравці', 'bad'); return; }
    if (!t0 || !t1) { toast('У кожній команді має бути хоча б один гравець', 'bad'); return; }
    const mapId = currentMap(d.mode).id;
    NET.roomRef.child('snap').remove(); NET.roomRef.child('in').remove();
    NET.roomRef.update({ st: 'play', match: { mode: d.mode, mapId, players: ps, seed: Math.floor(Math.random() * 1e9), at: netNow() } });
  },
});
SCREENS.online = function () {
  const cfg = fbConfigured(), st = NET.state, u = NET.user, d = NET.roomData;
  let inner;
  if (!cfg) inner = '<div class="on-empty panel">' + accountSettingsHTML() + '</div>';
  else if (st !== 'ready') inner = '<div class="on-empty panel"><p>' + (st === 'error' ? 'Не вдалося підключитися до сервера: ' + esc(NET.err) : 'Підключення до сервера…') + '</p></div>';
  else if (!u) inner = '<div class="on-empty panel"><p><b>Увійди в акаунт</b>, щоб грати з живими гравцями.</p>' + B('Увійти або зареєструватися', 'settings', { c: 'yellow', arg: 'acc' }) + '</div>';
  else if (!d) inner = '<div class="on-menu">' +
    '<button class="btn on-big green" data-act="onQuick">' + ico('swords', 'bi') + '<span class="lbl o3 fit">Швидкий пошук</span><small class="fit">гра з будь-ким онлайн</small></button>' +
    '<button class="btn on-big yellow" data-act="onCreate">' + ico('plus', 'bi') + '<span class="lbl o3 fit">Створити кімнату</span><small class="fit">для друзів за кодом</small></button>' +
    '<button class="btn on-big blue" data-act="onJoinAsk">' + ico('send', 'bi') + '<span class="lbl o3 fit">Увійти за кодом</span><small class="fit">друг дасть 5 символів</small></button></div>' +
    '<p class="on-note">Бої тільки з живими гравцями, без ботів. 1 на 1, 2 на 2 або 3 на 3 — скільки людей зайде. Ти граєш бійцем, якого обрав у лобі.</p>';
  else {
    const ps = Object.keys(d.p).map((uid) => Object.assign({ uid }, d.p[uid]));
    const col = (t) => '<div class="on-team t' + t + ' panel"><div class="h3 o2">' + (t === 0 ? 'Сині' : 'Червоні') + ' <small>' + ps.filter((p) => p.team === t).length + '/3</small></div>' + ps.filter((p) => p.team === t).map((p) => '<div class="on-p ' + (p.uid === u.uid ? 'me' : '') + '"><img alt="" src="' + portraitURL(BR[p.brawler] ? p.brawler : 'klepka', p.skin || 'base', 64) + '"><div><b class="fit">' + esc(p.name) + (p.uid === d.host ? ' ★' : '') + '</b><small class="fit">' + esc((BR[p.brawler] || BR.klepka).name) + ' · рів. ' + (p.level || 1) + '</small></div></div>').join('') + (ps.find((p) => p.uid === u.uid).team !== t ? B('Перейти', 'onTeam', { c: 'dark', cls: 'sm', arg: t }) : '') + '</div>';
    const modes = ONLINE_MODES.map((m) => '<button class="btn sm ' + (d.mode === m ? 'yellow' : 'dark') + '" data-act="onMode" data-arg="' + m + '"' + (NET.isHost ? '' : ' disabled') + '><span class="lbl o2 fit">' + esc(MODES[m].name) + '</span></button>').join('');
    inner = '<div class="on-room"><div class="on-top panel"><div class="on-code"><small>Код кімнати</small><b class="o3">' + NET.roomCode + '</b></div>' + B('Копіювати', 'onCopy', { c: 'blue', cls: 'sm' }) + (NET.isHost ? B(d.pub ? 'Відкрита для всіх' : 'Тільки за кодом', 'onPub', { c: d.pub ? 'green' : 'dark', cls: 'sm' }) : '') + B('Оновити бійця', 'onSync', { c: 'dark', cls: 'sm' }) + B('Вийти', 'onLeave', { c: 'red', cls: 'sm' }) + '</div>' +
      '<div class="on-modes">' + modes + '</div><div class="on-teams">' + col(0) + col(1) + '</div>' +
      (NET.isHost ? B('Почати бій', 'onStart', { c: 'yellow', cls: 'on-start', ico: 'swords' }) : '<div class="on-wait o2">Чекаємо, поки господар кімнати почне бій…</div>') + '</div>';
  }
  return header('Онлайн') + '<div class="body"><div class="online">' + inner + '</div></div>';
};

/* ---------- бій по мережі ---------- */
function netMatchCfg(m, myUid) {
  const me = m.players.find((p) => p.uid === myUid) || m.players[0];
  return { modeId: m.mode, mapId: m.mapId, brawler: BR[me.brawler] ? me.brawler : 'klepka', skin: me.skin || 'base', level: me.level || 1, gad: !!me.gad, star: !!me.star, hyp: !!me.hyp, friends: [], skill: 0.5, ranked: false, online: { players: m.players, me: myUid, host: NET.roomData.host } };
}
/* Після звичайного startMatch замінюємо всіх бійців на живих гравців */
function netBuildFighters(cfg) {
  const on = cfg.online, pm = G.pm, list = [];
  for (let team = 0; team < 2; team++) {
    const sp = pm.spawns[team].slice().sort((a, b) => a.x - b.x), order = [1, 0, 2];
    on.players.filter((p) => p.team === team).sort((a, b) => (a.uid < b.uid ? -1 : 1)).forEach((p, i) => {
      const s = sp[order[i] % sp.length], def = BR[p.brawler] || BR.klepka;
      const f = makeFighter(def, { name: p.name, level: p.level || 1, skin: p.skin || 'base', gad: !!p.gad, star: !!p.star, hyp: !!p.hyp, team, x: s.x, y: s.y, isPlayer: p.uid === on.me, bot: false });
      f.uid = p.uid; f.netId = team * 10 + i; list.push(f);
    });
  }
  G.fighters = list; G.player = list.find((f) => f.uid === on.me) || list[0];
  for (const f of G.fighters) { f.id = 1000 + f.netId; f.vis = new Array(G.teams.length).fill(true); }
  G.cam.x = G.player.x; G.cam.y = G.player.y;
}
function netStartFromRoom(d) {
  const m = d.match; if (!m) return;
  closeModal(); if (UI.overlays.drop) { UI.overlay('drop', false); UI.drop = null; }
  const cfg = netMatchCfg(m, NET.user.uid);
  startMatch(cfg); netBuildFighters(cfg);
  G.net = { host: d.host === NET.user.uid, code: NET.roomCode, inN: {}, snapT: 0, inT: 0, seq: 0, acts: [], tiles: '', ended: false };
  resetInput();
  UI.renderVS(); UI.overlay('vs', true); UI.vsT = 2.3; Sound.play('match');
  if (G.net.host) NET.roomRef.child('in').on('value', (s) => { if (G && G.net) G.net.inputs = s.val() || {}; });
  else NET.roomRef.child('snap').on('value', (s) => { const v = s.val(); if (v && G && G.net) netGotSnap(v); });
}
/* ---- клієнт: введення ---- */
const _applyPlayerInput0 = applyPlayerInput;
applyPlayerInput = function () {
  if (!G || !G.net) return _applyPlayerInput0();
  if (G.net.host) { _applyPlayerInput0(); netApplyRemote(); return; }
  /* клієнт: збираємо дії й відсилаємо господарю */
  const p = G.player; const N = G.net;
  for (const a of Input.actions) { N.seq++; N.acts.push(Object.assign({ n: N.seq }, a)); }
  Input.actions.length = 0; if (N.acts.length > 10) N.acts.splice(0, N.acts.length - 10);
  if (p && !p.dead) { p.moveX = Input.move.x; p.moveY = Input.move.y; if (Input.aim && Input.aim.active) p.facing = Input.aim.ang; }
};
function netSendInput(dt) {
  const N = G.net; N.inT -= dt; if (N.inT > 0) return; N.inT = 1 / 15;
  const a = Input.aim && Input.aim.active ? [r2(Input.aim.ang), r2(Input.aim.mag), Input.aim.kind === 'super' ? 1 : 0] : 0;
  const msg = { mx: r2(Input.move.x), my: r2(Input.move.y), a, acts: N.acts.map((x) => ({ n: x.n, t: x.type, u: x.auto ? 1 : 0, g: r2(x.ang || 0), m: r2(x.mag == null ? 1 : x.mag) })), t: netNow() };
  const key = JSON.stringify([msg.mx, msg.my, msg.a, msg.acts.length && msg.acts[msg.acts.length - 1].n]);
  if (key === N.lastIn && N.inKeep > 0) { N.inKeep -= 1; return; }
  N.lastIn = key; N.inKeep = 6;
  NET.roomRef.child('in/' + NET.user.uid).set(msg);
}
function r2(v) { return Math.round(v * 100) / 100; }
/* ---- господар: застосування дій інших гравців ---- */
function netApplyRemote() {
  const N = G.net, I = N.inputs || {};
  for (const f of G.fighters) {
    if (!f.uid || f.isPlayer) continue;
    const m = I[f.uid]; if (!m) { f.moveX = 0; f.moveY = 0; continue; }
    if (f.dead) continue;
    f.moveX = clamp(m.mx || 0, -1, 1); f.moveY = clamp(m.my || 0, -1, 1);
    if (m.a) { f.facing = m.a[0]; f.aimT = Math.max(f.aimT, 0.08); }
    const lastN = N.inN[f.uid] || 0; let mx = lastN;
    for (const a of m.acts || []) {
      if (a.n <= lastN) continue; mx = Math.max(mx, a.n);
      netDoAction(f, { type: a.t, auto: !!a.u, ang: a.g, mag: a.m });
    }
    N.inN[f.uid] = mx;
  }
}
function netDoAction(p, a) {
  if (a.type === 'gadget') { useGadget(p); return; }
  if (a.type === 'hyper') { useHyper(p); return; }
  const ab = a.type === 'super' ? p.def.super : p.def.attack;
  let ang = a.ang, d = a.mag * (ab.range || 3);
  if (a.auto) {
    const r = p.hasBall ? 9 : ab.kind === 'turret' ? 7 : ab.kind === 'zone' ? ab.range + 1 : ab.range || 4;
    const t = p.hasBall ? null : autoTarget(p, r);
    if (p.hasBall && G.goals) { const g = G.goals[1 - p.team]; ang = Math.atan2(g.y - p.y, g.x - p.x); d = 6; }
    else if (t) { ang = Math.atan2(t.y - p.y, t.x - p.x); d = dist(p.x, p.y, t.x, t.y); }
    else { ang = p.facing; d = ab.kind === 'zone' || ab.kind === 'turret' ? 1.2 : ab.range || 3; }
    if (ab.kind === 'zone' && !t) d = 0;
  }
  if (a.type === 'super') { if (p.superC >= 1) useSuper(p, ang, d); } else useAttack(p, ang, d);
}
/* ---- знімок стану ---- */
const SNAP_SKIP = { isPlayer: 1, uid: 1, netId: 1, nx: 1, ny: 1, def: 1, look: 1, bot: 1, st: 0, vis: 1, owner: 1, tgt: 1, hit: 1, healed: 1, dash: 1, burst: 1, mods: 1, ai: 1, path: 1 };
function primCopy(o, deep) {
  const out = {};
  for (const k in o) {
    if (SNAP_SKIP[k]) continue;
    const v = o[k];
    if (typeof v === 'number') out[k] = Math.round(v * 1000) / 1000;
    else if (typeof v === 'string' || typeof v === 'boolean') out[k] = v;
    else if (v && typeof v === 'object' && deep > 0 && !(v instanceof Set) && !(v instanceof Map)) out[k] = Array.isArray(v) ? v.map((x) => (x && typeof x === 'object' ? primCopy(x, deep - 1) : x)) : primCopy(v, deep - 1);
  }
  return out;
}
function netMakeSnap() {
  const N = G.net;
  const tiles = Array.prototype.join.call(G.tiles, '');
  const s = {
    t: netNow(), time: r2(G.time), clock: r2(G.clock), state: G.state, cd: r2(G.cd), pauseT: r2(G.pauseT || 0), round: G.round, rw: G.roundWins, mapVer: G.mapVer,
    teams: G.teams.map((t) => primCopy(t, 0)),
    f: G.fighters.map((f) => Object.assign(primCopy(f, 1), { uid: f.uid, vis: f.vis.map((x) => (x ? 1 : 0)), st: primCopy(f.st, 0) })),
    pr: G.projs.map((p) => primCopy(p, 0)),
    z: G.zones.map((z) => primCopy(z, 0)), o: G.objs.map((o) => primCopy(o, 0)), pk: G.pickups.map((p) => primCopy(p, 0)),
    ball: G.ball ? primCopy(G.ball, 1) : null, gas: G.gas ? primCopy(G.gas, 1) : null, zone: G.zone ? primCopy(G.zone, 1) : null, mine: G.mine ? primCopy(G.mine, 1) : null, gemCd: G.gemCd ? primCopy(G.gemCd, 1) : null,
    banner: G.banner ? primCopy(G.banner, 0) : null,
    feed: G.feed.map((x) => ({ k: x.k ? x.k.id : 0, v: x.v ? x.v.id : 0, t: r2(x.t) })),
    nums: G.nums.filter((n) => n.age < 0.05 && n.tgt).map((n) => ({ id: n.tgt.id, v: Math.round(n.v), c: n.col })),
    out: G.outcome ? { result: G.outcome.result, winTeam: G.outcome.winTeam, mvp: G.outcome.mvp ? G.outcome.mvp.id : null } : null,
  };
  if (tiles !== N.tiles) { s.tiles = tiles; N.tiles = tiles; N.tilesK = 20; } else if (N.tilesK > 0) { N.tilesK--; s.tiles = tiles; }
  return s;
}
function netHostTick(dt) {
  const N = G.net; N.snapT -= dt; if (N.snapT > 0) return; N.snapT = NET.snapRate;
  NET.roomRef.child('snap').set(netMakeSnap());
}
/* ---- клієнт: застосування знімка ---- */
function netGotSnap(s) {
  const N = G.net; if (N.ended) return;
  if (s.time != null) G.time = s.time;
  if (s.tiles && s.tiles.length === G.tiles.length) { for (let i = 0; i < s.tiles.length; i++) { const v = +s.tiles[i]; if (G.tiles[i] !== v) { if (G.tiles[i] === T_WALL && v === T_FLOOR) G.rubble.push({ x: i % G.w, y: Math.floor(i / G.w), s: Math.random() }); G.tiles[i] = v; } } G.mapVer = s.mapVer + 1000; }
  G.clock = s.clock; G.cd = s.cd; G.round = s.round; if (s.rw) G.roundWins = s.rw;
  if (s.state !== G.state) { if (s.state === 'countdown' && G.state !== 'countdown') { G.lastCd = 4; } if (s.state === 'play' && G.state === 'countdown') { setBanner('БІЙ!', 'go', 1); Sound.play('go'); } G.state = s.state === 'end' ? 'play' : s.state; }
  if (G.state === 'countdown') { const c = Math.ceil(s.cd); if (c !== G.lastCd && c > 0) { G.lastCd = c; Sound.play('count'); setBanner(String(c), 'count', 0.9); } }
  (s.teams || []).forEach((t, i) => { if (G.teams[i]) Object.assign(G.teams[i], t); });
  const byId = {}; for (const f of G.fighters) byId[f.id] = f;
  for (const sf of s.f || []) {
    const f = byId[sf.id]; if (!f) continue;
    const wasDead = f.dead, oldHp = f.hp, me = f === G.player;
    const keep = { x: f.x, y: f.y, facing: f.facing, moveX: f.moveX, moveY: f.moveY };
    for (const k in sf) { if (k === 'vis') f.vis = sf.vis.map((x) => !!x); else if (k === 'st') Object.assign(f.st, sf.st); else if (k !== 'uid') f[k] = sf[k]; }
    f.nx = sf.x; f.ny = sf.y; f.x = keep.x; f.y = keep.y;
    if (me) { f.moveX = keep.moveX; f.moveY = keep.moveY; if (Input.aim && Input.aim.active) f.facing = keep.facing; }
    if (wasDead && !f.dead) { f.x = f.nx; f.y = f.ny; }
    if (!wasDead && f.dead) { burstFx(f.x, f.y, 18, '#ffffff', { smax: 4, life: 0.6 }); if (me) Sound.play('die'); }
    if (oldHp - f.hp > 1 && !f.dead) { f.flash = 0.12; }
  }
  const nb = (s.pr || []).length, ob = G.projs.length;
  G.projs = (s.pr || []).map((p) => Object.assign({ dead: false }, p));
  if (nb > ob && G.player) Sound.play('pew', 0.35);
  G.zones = (s.z || []).map((z) => Object.assign({}, z));
  const objById = {}; for (const o of G.objs) objById[o.id] = o;
  G.objs = (s.o || []).map((o) => Object.assign(objById[o.id] || {}, o));
  G.pickups = (s.pk || []).map((p) => Object.assign({}, p));
  if (s.ball && G.ball) Object.assign(G.ball, s.ball);
  if (s.gas && G.gas) Object.assign(G.gas, s.gas);
  if (s.zone && G.zone) Object.assign(G.zone, s.zone);
  if (s.mine && G.mine) Object.assign(G.mine, s.mine);
  if (s.gemCd !== undefined) G.gemCd = s.gemCd;
  if (s.banner && (!G.banner || G.banner.txt !== s.banner.txt || s.banner.t > G.banner.t + 0.3)) G.banner = s.banner;
  if (s.feed) G.feed = s.feed.map((x) => ({ k: byId[x.k] || null, v: byId[x.v] || G.player, t: x.t })).filter((x) => x.v);
  for (const n of s.nums || []) { const t = byId[n.id]; if (t && S.settings.dmgNums) G.nums.push({ tgt: t, x: t.x + rand(-0.25, 0.25), y: t.y, v: n.v, col: n.c, age: 0, pop: 1 }); }
  if (s.out && !N.ended && s.state === 'end') { N.ended = true; netClientEnd(s.out); }
}
function netClientEnd(o) {
  const p = G.player, byId = {}; for (const f of G.fighters) byId[f.id] = f;
  const result = o.winTeam === -1 || o.winTeam == null ? 'draw' : o.winTeam === p.team ? 'win' : 'lose';
  G.outcome = { result, winTeam: o.winTeam, mvp: byId[o.mvp] || null };
  setBanner(result === 'win' ? 'ПЕРЕМОГА!' : result === 'lose' ? 'ПОРАЗКА' : 'НІЧИЯ', result === 'win' ? 'good' : result === 'lose' ? 'bad' : 'warn', 3);
  Sound.play(result === 'win' ? 'win' : 'lose');
  G.state = 'end'; G.endT = 2.4; G.slow = 0.35;
}
function netClientUpdate(dt) {
  G.time += dt; updateFx(dt);
  if (G.banner) { G.banner.t -= dt; if (G.banner.t <= 0) G.banner = null; }
  const k = Math.min(1, dt * 14);
  for (const f of G.fighters) {
    if (f.nx == null) continue;
    if (f === G.player && !f.dead && G.state === 'play') {
      /* передбачення руху: рухаємося одразу, а потім м’яко підтягуємося до сервера */
      const sp = (f.def.speed || 2.7) * (f.slowT > 0 ? f.slowF || 0.6 : 1) * (f.boostT > 0 ? f.boostF || 1.2 : 1);
      moveCollide(f, Input.move.x * sp * dt, Input.move.y * sp * dt);
      const ex = f.nx - f.x, ey = f.ny - f.y, e = Math.hypot(ex, ey);
      if (e > 2.5) { f.x = f.nx; f.y = f.ny; } else { f.x += ex * Math.min(1, dt * 4); f.y += ey * Math.min(1, dt * 4); }
      f.moving = Math.hypot(Input.move.x, Input.move.y) > 0.1; if (f.moving) f.walk += dt * 10;
    } else {
      const ex = f.nx - f.x, ey = f.ny - f.y;
      if (Math.hypot(ex, ey) > 3) { f.x = f.nx; f.y = f.ny; } else { f.x += ex * k; f.y += ey * k; }
      if (f.moving) f.walk += dt * 10;
    }
    if (f.flash > 0) f.flash -= dt; if (f.recoil > 0) f.recoil = Math.max(0, f.recoil - dt * 5);
  }
  for (const p of G.projs) { if (p.t === 'l') { p.el += dt; const kk = Math.min(1, p.el / p.dur); p.x = lerp(p.sx, p.tx, kk); p.y = lerp(p.sy, p.ty, kk); p.z = Math.sin(Math.PI * kk) * p.h; } else { p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt; p.life = (p.life || 0) + dt; p.trav = (p.trav || 0) + Math.hypot(p.vx || 0, p.vy || 0) * dt; } }
  for (const z of G.zones) z.t -= dt;
  if (G.ball && G.ball.vx != null && !G.fighters.some((f) => f.hasBall)) { G.ball.x += (G.ball.vx || 0) * dt; G.ball.y += (G.ball.vy || 0) * dt; }
  G.cam.x = lerp(G.cam.x, G.player.x, Math.min(1, dt * 8)); G.cam.y = lerp(G.cam.y, G.player.y, Math.min(1, dt * 8));
  if (G.state === 'end') { G.endT -= dt; if (G.endT <= 0 && !G.over) { G.over = true; onMatchOver(G.outcome); } }
  applyPlayerInput();
  netSendInput(dt);
}
const _updateMatch1 = updateMatch;
updateMatch = function (dt) {
  if (!G || !G.net) return _updateMatch1(dt);
  if (G.paused) return;
  if (G.net.host) {
    _updateMatch1(dt);
    if (G && G.net) netHostTick(dt);
    return;
  }
  if (G.state === 'vs') { G.time += dt; return; }
  netClientUpdate(dt);
};
/* камера клієнта рухається сама в netClientUpdate; рендер не змінюємо */
/* ---- вихід з онлайн-бою ---- */
const _exitBattle0 = UI.exitBattle.bind(UI);
UI.exitBattle = function (again) {
  const wasNet = G && G.net;
  if (wasNet) {
    try { NET.roomRef && NET.roomRef.child('snap').off(); NET.roomRef && NET.roomRef.child('in').off(); } catch (e) { /* */ }
    if (wasNet.host && NET.roomRef) NET.roomRef.update({ st: 'wait', match: null, snap: null, in: null });
    this.overlay('result', false); closeModal(); G = null; resetInput();
    this.show('online');
    if (NET.roomRef) roomListen(NET.roomCode);
    return;
  }
  return _exitBattle0(again);
};
/* у бою по мережі пауза не зупиняє гру */
const _pause0 = UI.pauseBattle.bind(UI);
UI.pauseBattle = function () {
  if (G && G.net) { openModal({ title: 'Онлайн-бій', body: '<p>Гра по мережі не ставиться на паузу.</p>', actions: [{ label: 'Продовжити', c: 'green', act: 'closeModal' }, { label: 'Покинути бій', c: 'red', act: 'netQuit' }] }); return; }
  return _pause0();
};
ACT.netQuit = async function () { closeModal(); const host = G && G.net && G.net.host; G = null; resetInput(); if (host && NET.roomRef) await NET.roomRef.update({ st: 'wait', match: null, snap: null, in: null }); await roomLeave(); UI.show('online'); };
/* результат онлайн-бою: позначаємо, щоб не давати пил івенту за онлайн-фарм з ботами (ботів немає) */
const _showResult0 = UI.showResult.bind(UI);
UI.showResult = function (o) { if (G && G.net) G.cfg.ranked = false; return _showResult0(o); };
window.addEventListener('load', () => { if (fbConfigured()) netInit(); });
