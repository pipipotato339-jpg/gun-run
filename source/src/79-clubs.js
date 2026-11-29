/* ===================== СПРАВЖНІ КЛУБИ ТА ДРУЗІ БЕЗ БОТІВ ===================== */
/* Раніше клуб і список друзів були заповнені ботами з вигаданими повідомленнями. Тепер:
   клуби — справжні, у базі гри: створюєш свій або вступаєш у чужий, бачиш справжніх учасників і пишеш у спільний чат.
   Друзі — лише справжні гравці. Без акаунта гра чесно пише, що для цього треба увійти. */
const CLR = { id: null, data: null, ref: null, list: null, loading: false };
function clSys(txt) { return [{ who: 'GUN RUN', txt, t: Date.now(), me: false, sys: true }]; }
function clStub() {
  if (!S.club || typeof S.club !== 'object') S.club = {};
  const C = S.club; C.members = C.members && S.clubR ? C.members : []; if (!S.clubR) { C.name = ''; C.tag = ''; C.members = []; C.chat = clSys('Вступи в клуб — тут будуть повідомлення справжніх одноклубників'); }
  if (!Array.isArray(C.chat) || !C.chat.length) C.chat = clSys(S.clubR ? 'Напиши першим у чат клубу!' : 'Вступи в клуб — тут будуть повідомлення справжніх одноклубників');
  S.clubOut = !S.clubR; S.friends = [];
}
clStub();
nextClubMessage = function () { };
ACT.clubBattle = ACT.clubGo = function () { closeModal(); toast('Запроси одноклубників у свою команду (кнопка «+» у лобі) і натисни «ГРАТИ»', ''); };
function clMe() { return { n: String(S.name || 'Гравець').slice(0, 20), tr: totalTr(), b: S.icon || S.sel || 'klepka', at: netNow() }; }
function clListen() {
  const id = S.clubR && S.clubR.id; if (!onlineReady() || !id) return; if (CLR.id === id && CLR.ref) return;
  if (CLR.ref) try { CLR.ref.off(); } catch (e) { /* */ }
  CLR.id = id; CLR.ref = NET.db.ref('clubs/' + id);
  CLR.ref.on('value', (s) => {
    const d = s.val(); CLR.data = d;
    if (!d || !d.m || !d.m[NET.user.uid]) { if (S.clubR && S.clubR.id === id && d !== undefined) { S.clubR = null; clStub(); saveSoon(); toast('Ти більше не в клубі', ''); } CLR.ref.off(); CLR.ref = null; CLR.id = null; if (UI.cur === 'club') UI.render('club'); return; }
    const C = S.club; C.name = d.name; C.tag = d.tag || ''; S.clubR.name = d.name;
    C.members = Object.keys(d.m).filter((u) => u !== NET.user.uid).map((u) => { const m = d.m[u]; return { name: m.n, tr: +m.tr || 0, br: BR[m.b] ? m.b : 'klepka', on: netNow() - (m.at || 0) < 5 * 60 * 1000, role: m.role || 'Учасник', uid: u }; }).sort((a, b) => b.tr - a.tr);
    const ch = d.chat ? Object.keys(d.chat).map((k) => Object.assign({ k }, d.chat[k])).sort((a, b) => a.t - b.t) : [];
    C.chat = ch.length ? ch.slice(-40).map((m) => ({ who: m.n, txt: m.x, t: m.t, me: m.u === NET.user.uid })) : clSys('Напиши першим у чат клубу!');
    if (ch.length > 45) for (const m of ch.slice(0, ch.length - 40)) CLR.ref.child('chat/' + m.k).remove();
    const tr = Object.values(d.m).reduce((s, m) => s + (+m.tr || 0), 0), n = Object.keys(d.m).length;
    if (d.tr !== tr || d.n !== n) CLR.ref.update({ tr, n });
    if (UI.cur === 'club') UI.render('club'); else if (UI.cur === 'lobby') UI.updateClubBubble();
  });
}
setInterval(() => {
  if (!onlineReady()) return; clListen();
  if (S.clubR && CLR.ref && (!CLR.lastMe || Date.now() - CLR.lastMe > 120000)) { CLR.lastMe = Date.now(); const me = clMe(); const old = CLR.data && CLR.data.m && CLR.data.m[NET.user.uid]; CLR.ref.child('m/' + NET.user.uid).update(Object.assign(me, { role: (old && old.role) || 'Учасник' })); }
}, 3000);
function clLoadList() {
  if (CLR.loading || !onlineReady()) return; CLR.loading = true;
  NET.db.ref('clubs').orderByChild('tr').limitToLast(40).once('value').then((s) => { const v = s.val() || {}; CLR.list = Object.keys(v).map((id) => ({ id, name: v[id].name, tag: v[id].tag, n: v[id].n || Object.keys(v[id].m || {}).length, tr: v[id].tr || 0 })).filter((c) => c.name && c.n > 0).sort((a, b) => b.tr - a.tr); CLR.loading = false; if (UI.cur === 'club') UI.render('club'); })
    .catch(() => { CLR.list = []; CLR.loading = false; CLR.err = true; if (UI.cur === 'club') UI.render('club'); });
}
SCREENS.club = function () {
  clStub();
  if (!onlineReady()) return header('Клуб') + '<div class="body"><div class="cl-out panel"><div class="h3 o2">' + 'Клуби — це справжні гравці' + '</div><p class="muted">' + 'Щоб створити клуб або вступити в клуб друзів, увійди в акаунт.' + '</p>' + B('Увійти', 'clLogin', { c: 'yellow' }) + '</div></div>';
  if (!S.clubR) {
    if (!CLR.list && !CLR.loading) clLoadList();
    const list = (CLR.list || []).map((c) => '<div class="mrow2"><div class="mt3"><b class="fit">' + esc(c.name) + '</b><small>' + esc(c.tag || '') + ' · ' + c.n + '/30 · ' + fmtK(c.tr) + ' ' + ico('trophy') + '</small></div>' + (c.n < 30 ? B('Вступити', 'clJoin', { c: 'green', cls: 'sm', arg: c.id }) : '<small class="muted">' + 'Повний' + '</small>') + '</div>').join('');
    return header('Клуб') + '<div class="body"><div class="cl-real"><div class="cl-new panel"><div class="h3 o2">' + 'Створити свій клуб' + '</div><input class="minput" id="clName" maxlength="20" placeholder="' + 'Назва клубу' + '" autocomplete="off">' + B('Створити', 'clCreate', { c: 'yellow' }) + '<p class="muted">' + 'Поклич друзів: вони знайдуть твій клуб у списку праворуч.' + '</p></div>' +
      '<div class="cl-list panel"><div class="h3 o2">' + 'Клуби гравців' + ' ' + B('↻', 'clRefresh', { c: 'dark', cls: 'sm' }) + '</div><div class="mlist scroller y">' + (CLR.loading && !CLR.list ? '<p class="muted">' + 'Завантаження…' + '</p>' : list || '<p class="muted">' + (CLR.err ? 'Немає зв’язку з сервером' : 'Поки немає жодного клубу. Створи перший!') + '</p>') + '</div></div></div></div>';
  }
  clListen();
  const C = S.club, d = CLR.data, n = C.members.length + 1, sum = C.members.reduce((s, m) => s + m.tr, 0) + totalTr();
  const all = C.members.concat([{ name: S.name, role: (d && d.m && d.m[NET.user.uid] && d.m[NET.user.uid].role) || 'Учасник', tr: totalTr(), br: S.icon || 'klepka', on: true, me: true }]).sort((a, b) => b.tr - a.tr);
  const mem = all.map((m) => '<div class="mrow ' + (m.me ? 'me' : '') + '"><img alt="" src="' + portraitURL(BR[m.br] ? m.br : 'klepka', 'base', 64) + '"><div class="mi2"><b class="fit">' + esc(m.name) + '</b><small class="fit">' + (m.on ? '<i class="st on"></i> ' : '') + esc(m.role) + '</small></div><span class="o2">' + fmt(m.tr) + ' ' + ico('trophy') + '</span></div>').join('');
  const msgs = C.chat.map((m) => '<div class="msg ' + (m.me ? 'mine' : '') + (m.sys ? ' sys' : '') + '"><b>' + esc(m.who) + '</b><span>' + esc(m.txt) + '</span></div>').join('');
  return header('Клуб') + '<div class="body"><div class="cl-real in"><div class="cl-side panel"><div class="cl-hd"><div class="h3 o2">' + esc(C.name) + '</div><small>' + esc(C.tag) + ' · ' + n + '/30 · ' + fmtK(sum) + ' ' + ico('trophy') + '</small></div><div class="members scroller y">' + mem + '</div>' + B('Вийти з клубу', 'clLeaveAsk', { c: 'red', cls: 'sm' }) + '</div>' +
    '<div class="cl-chat panel"><div class="msgs scroller y" id="clMsgs">' + msgs + '</div><div class="cl-in"><input class="minput" id="chatInput" maxlength="80" placeholder="' + 'Напиши одноклубникам…' + '" autocomplete="off">' + B('➤', 'sendChat', { c: 'green', cls: 'sm' }) + '</div></div></div></div>';
};
const _rendCL = UI.render.bind(UI);
UI.render = function (s) { const r = _rendCL(s); if (s === 'club') { const m = document.getElementById('clMsgs'); if (m) m.scrollTop = m.scrollHeight; } return r; };
Object.assign(ACT, {
  clLogin() { needOnline(); },
  clRefresh() { CLR.list = null; CLR.err = false; UI.render('club'); },
  async clCreate() {
    const nm = ((document.getElementById('clName') || {}).value || '').replace(/[<>&"]/g, '').trim().slice(0, 20); if (nm.length < 3) { toast('Назва — щонайменше 3 літери', 'bad'); return; }
    const id = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), tag = '#' + roomCode();
    try { await NET.db.ref('clubs/' + id).set({ name: nm, tag, at: netNow(), n: 1, tr: totalTr(), m: { [NET.user.uid]: Object.assign(clMe(), { role: 'Президент' }) } }); S.clubR = { id, name: nm }; saveSoon(); Sound.play('reward'); toast('🎉 ' + 'Клуб створено!', 'good'); clListen(); UI.render('club'); } catch (e) { toast('Не вдалося. Перевір інтернет', 'bad'); }
  },
  async clJoin(id) {
    try {
      const s = await NET.db.ref('clubs/' + id).once('value'), d = s.val(); if (!d || !d.m) { toast('Клубу вже немає', 'bad'); ACT.clRefresh(); return; }
      if (Object.keys(d.m).length >= 30) { toast('Клуб заповнений', 'bad'); return; }
      await NET.db.ref('clubs/' + id + '/m/' + NET.user.uid).set(Object.assign(clMe(), { role: 'Учасник' }));
      await NET.db.ref('clubs/' + id + '/chat/' + Date.now().toString(36)).set({ u: NET.user.uid, n: S.name, x: '👋 ' + 'приєднався до клубу', t: netNow() });
      S.clubR = { id, name: d.name }; saveSoon(); Sound.play('reward'); toast('🎉 ' + 'Ти в клубі' + ' «' + d.name + '»!', 'good'); clListen(); UI.render('club');
    } catch (e) { toast('Не вдалося. Перевір інтернет', 'bad'); }
  },
  clLeaveAsk() { openModal({ title: 'Вийти з клубу?', body: '<p>' + 'Ти зможеш вступити в інший клуб або створити свій.' + '</p>', actions: [{ label: 'Скасувати', c: 'dark', act: 'closeModal' }, { label: 'Вийти', c: 'red', act: 'clLeave' }] }); },
  async clLeave() {
    closeModal(); const id = S.clubR && S.clubR.id; if (!id) return;
    try { const d = CLR.data; if (CLR.ref) { CLR.ref.off(); CLR.ref = null; CLR.id = null; } if (d && d.m && Object.keys(d.m).length <= 1) await NET.db.ref('clubs/' + id).remove(); else await NET.db.ref('clubs/' + id + '/m/' + NET.user.uid).remove(); } catch (e) { /* */ }
    S.clubR = null; clStub(); CLR.list = null; saveSoon(); UI.render('club');
  },
  sendChat() {
    const inp = document.getElementById('chatInput'); const v = inp ? inp.value.replace(/\s+/g, ' ').trim() : ''; if (!v || !S.clubR || !CLR.ref) return;
    CLR.ref.child('chat/' + Date.now().toString(36) + Math.random().toString(36).slice(2, 4)).set({ u: NET.user.uid, n: S.name, x: v.slice(0, 80), t: netNow() }); inp.value = ''; Sound.play('click');
  },
});
/* таблиця лідерів: клуб — лише справжній */
topPush.last = '';
const _tpCL = topPush;
topPush = function () { const c = S.club, nm = c && c.name; if (c && !S.clubR) c.name = ''; try { return _tpCL(); } finally { if (c) c.name = S.clubR ? nm : ''; } };
/* друзі: без акаунта — лише пояснення, без вигаданих друзів */
const _frCL = SCREENS.friends;
SCREENS.friends = function () { if (onlineReady()) return _frCL.call(this); return header('Друзі') + '<div class="body"><div class="cl-out panel"><div class="h3 o2">' + 'Друзі — це справжні гравці' + '</div><p class="muted">' + 'Увійди в акаунт, щоб додавати друзів за кодом і кликати їх у бій.' + '</p>' + B('Увійти', 'clLogin', { c: 'yellow' }) + '</div></div>'; };
(function () { const st = document.createElement('style'); st.textContent = '.cl-out{max-width:560px;margin:30px auto;height:auto!important;align-self:start;text-align:center;padding:22px;display:flex;flex-direction:column;gap:10px;align-items:center}.cl-real{display:grid;grid-template-columns:minmax(240px,1fr) 2fr;gap:12px;height:100%;min-height:0}.cl-new,.cl-list,.cl-side,.cl-chat{display:flex;flex-direction:column;gap:8px;padding:12px;min-height:0}.cl-list .mlist,.cl-side .members{flex:1;min-height:0;overflow-y:auto}.cl-list .h3 .btn{margin-left:8px}.cl-real .ico{width:16px!important;height:16px!important;vertical-align:-3px;flex:none}.cl-side .mrow{height:auto;display:flex;align-items:center;gap:8px;padding:6px}.cl-side .mrow img{width:40px;height:40px;border-radius:8px}.cl-side .mrow .mi2{flex:1;min-width:0}.cl-hd small{color:#cfc3f5;font:700 13px/1.2 var(--font-body)}.cl-hd small .ico{width:14px;height:14px;vertical-align:-2px}' +
  '.cl-chat .msgs{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:6px}.cl-chat .msg{align-self:flex-start;max-width:80%;background:#3a2a6a;border-radius:12px;padding:6px 10px;color:#fff}.cl-chat .msg.mine{align-self:flex-end;background:#2a8a5a}.cl-chat .msg.sys{align-self:center;background:transparent;color:#cfc3f5;font-style:italic}.cl-chat .msg b{display:block;font:900 11px/1.2 var(--font-body);color:#ffe46b}.cl-chat .msg span{font:700 14px/1.25 var(--font-body)}.cl-in{display:flex;gap:6px}.cl-in .minput{flex:1}.mrow .st.on,.mrow2 .st.on{display:inline-block;width:8px;height:8px;border-radius:50%;background:#2fe08f}'; document.head.appendChild(st); })();
/* «Про гру» — актуальний опис */
ACT.about = function () { openModal({ title: 'Про гру', body: '<p><b>GUN RUN</b> — ' + 'аркадна арена 3 на 3 і королівська битва.' + '</p><p>' + '1001 боєць, 8 режимів, бої з живими гравцями онлайн, клуби й друзі, сюжет на три частини, дикий світ із будівництвом, редактор мап, ган-пас, майстерність і зіркові призи.' + '</p><p class="muted">' + 'Прогрес зберігається на цьому пристрої, а після входу в акаунт — ще й у хмарі.' + '</p>', actions: [{ label: 'Добре', c: 'yellow', act: 'closeModal' }] }); };
/* у застосунку для Android не пропонуємо «встановити на робочий стіл» — гра вже встановлена */
const _isSAapp = isStandalone; isStandalone = function () { return /GunRunApp/.test(navigator.userAgent) || _isSAapp(); };
