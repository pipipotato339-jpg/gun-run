/* ===================== ЧАТ ЯК У БРАВЛ СТАРС: У ЛОБІ ТА В КІМНАТІ (у бою чату більше немає) ===================== */
ACT.tcOpen = function () {};
const LC = { open: false, ch: 'all', ref: null, key: '', msgs: [], unread: 0 };
const LC_QUICK = ['👋', 'GG!', '😂', '🔥', 'Хто зі мною?', 'Го в кімнату!', 'Дай код!', 'Дякую!'];
function lcPath() { return LC.ch === 'room' && NET.roomCode && NET.roomData ? 'rooms/' + NET.roomCode + '/chat' : 'rooms/_lchat/m'; }
function lcReady() { return !!(NET.db && NET.user); }
function lcListen() {
  if (!lcReady()) return;
  if (LC.ch === 'room' && !(NET.roomCode && NET.roomData)) LC.ch = 'all';
  const path = lcPath(); if (LC.key === path) return;
  try { if (LC.ref) LC.ref.off(); } catch (e) { /* */ }
  LC.key = path; LC.msgs = [];
  try {
    LC.ref = NET.db.ref(path).limitToLast(40);
    LC.ref.on('child_added', (s) => { const v = s.val(); if (!v || !v.t) return; LC.msgs.push({ n: String(v.n || '?').slice(0, 20), t: String(v.t).slice(0, 80), me: NET.user && v.uid === NET.user.uid, at: v.at || 0 }); if (LC.msgs.length > 60) LC.msgs.shift(); if (!LC.open && !(NET.user && v.uid === NET.user.uid)) { LC.unread++; lcBadge(); } lcDraw(); });
  } catch (e) { LC.ref = null; }
}
function lcSend(txt) {
  txt = String(txt || '').trim().slice(0, 80); if (!txt) return;
  if (!lcReady()) { toast('Увійди в акаунт, щоб писати в чат', 'bad'); return; }
  lcListen();
  try { NET.db.ref(lcPath()).push({ n: S.name || '?', t: txt, uid: NET.user.uid, at: netNow() }); Sound.play('click'); } catch (e) { toast('Не вдалося надіслати', 'bad'); }
}
function lcBadge() { const b = document.getElementById('lcBtn'); if (b) { const s = b.querySelector('.lcn'); if (s) { s.textContent = LC.unread > 9 ? '9+' : String(LC.unread); s.style.display = LC.unread ? '' : 'none'; } } }
function lcDraw() {
  const box = document.getElementById('lcMsgs'); if (!box) return;
  if (!lcReady()) { box.innerHTML = '<div class="lc-empty">' + (fbConfigured() ? 'Увійди в акаунт, щоб бачити чат' : 'Чат працює, коли є сервер') + '</div>'; return; }
  box.innerHTML = LC.msgs.length ? LC.msgs.map((m) => '<div class="lc-m' + (m.me ? ' mine' : '') + '"><b>' + esc(m.n) + '</b><span>' + esc(m.t) + '</span></div>').join('') : '<div class="lc-empty">' + 'Тут поки тихо. Напиши першим!' + '</div>';
  box.scrollTop = box.scrollHeight;
}
function lcPanel() {
  let el = document.getElementById('lcPanel');
  if (!el) {
    el = document.createElement('div'); el.id = 'lcPanel';
    document.getElementById('stage').appendChild(el);
    el.addEventListener('pointerdown', (e) => { const t = e.target.closest('[data-lc]'); if (!t) return; e.preventDefault(); const a = t.dataset.lc, v = t.dataset.v;
      if (a === 'x') lcToggle(false); else if (a === 'ch') { LC.ch = v; LC.key = ''; lcListen(); lcPanelFill(); } else if (a === 'q') lcSend(LC_QUICK[+v]); else if (a === 'go') { const i = document.getElementById('lcIn'); if (i) { lcSend(i.value); i.value = ''; } } });
  }
  return el;
}
function lcPanelFill() {
  const el = lcPanel(), room = !!(NET.roomCode && NET.roomData);
  el.innerHTML = '<div class="lc-top"><button class="lc-tab' + (LC.ch === 'all' ? ' on' : '') + '" data-lc="ch" data-v="all">🌍 ' + 'Загальний' + '</button>' + (room ? '<button class="lc-tab' + (LC.ch === 'room' ? ' on' : '') + '" data-lc="ch" data-v="room">🚪 ' + 'Кімната' + ' ' + esc(NET.roomCode) + '</button>' : '') + '<button class="lc-x" data-lc="x">✕</button></div>' +
    '<div id="lcMsgs" class="lc-msgs"></div><div class="lc-q">' + LC_QUICK.map((q, i) => '<button data-lc="q" data-v="' + i + '">' + esc(q) + '</button>').join('') + '</div>' +
    '<div class="lc-in"><input id="lcIn" maxlength="80" placeholder="' + 'Напиши повідомлення…' + '"><button data-lc="go">➤</button></div>';
  const i = el.querySelector('#lcIn'); i.addEventListener('keydown', (e) => { if (e.key === 'Enter') { lcSend(i.value); i.value = ''; } });
  lcDraw();
}
function lcToggle(on) {
  LC.open = on == null ? !LC.open : on; const el = lcPanel();
  if (LC.open) { LC.unread = 0; lcBadge(); lcListen(); lcPanelFill(); }
  el.classList.toggle('on', LC.open);
}
function lcButton(scr) {
  if (!scr || scr.querySelector('#lcBtn')) return;
  const b = document.createElement('button'); b.id = 'lcBtn'; b.className = 'btn blue sq'; b.innerHTML = '<span class="lbl o2">💬</span><i class="lcn" style="display:none">0</i>';
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); setTimeout(() => lcToggle(), 60); }, true);
  scr.appendChild(b); lcBadge();
}
const _renderLC = UI.render;
UI.render = function (id, a) {
  const r = _renderLC.call(this, id, a);
  if (id === 'lobby' || id === 'online') { lcButton(document.getElementById('s-' + id)); if (lcReady()) lcListen(); if (id === 'online' && NET.roomData && LC.ch !== 'room' && !LC.roomSeen) { LC.roomSeen = NET.roomCode; LC.ch = 'room'; LC.key = ''; lcListen(); } if (!NET.roomData) LC.roomSeen = null; if (LC.open) lcPanelFill(); }
  return r;
};
const _showLC = UI.show;
UI.show = function (id, a, np) { if (id !== 'lobby' && id !== 'online' && LC.open) lcToggle(false); return _showLC.call(this, id, a, np); };
(function () {
  const st = document.createElement('style');
  st.textContent = '#tcBtn,#tcLog{display:none!important}' +
    '#s-online #lcBtn{bottom:calc(var(--sb,0px) + 66px)}#lcBtn{position:absolute;left:calc(var(--sl,0px) + 12px);bottom:calc(var(--sb,0px) + 12px);z-index:30;width:58px;height:58px}#lcBtn .lcn{position:absolute;right:-6px;top:-6px;background:#ff2a3c;color:#fff;border:3px solid #160c2c;border-radius:12px;font:900 13px/1 var(--font-display);padding:3px 6px;font-style:normal}' +
    '#lcPanel{position:absolute;left:calc(var(--sl,0px) + 8px);top:8px;bottom:8px;width:min(380px,70vw);z-index:95;background:rgba(16,8,36,.96);border:4px solid #160c2c;border-radius:18px;display:none;flex-direction:column;box-shadow:0 8px 0 rgba(0,0,0,.35)}#lcPanel.on{display:flex}' +
    '.lc-top{display:flex;gap:6px;padding:8px;align-items:center}.lc-tab{flex:1 1 0;border:3px solid #160c2c;border-radius:12px;background:#2a1a5a;color:#fff;font:800 14px var(--font-body);padding:8px 4px}.lc-tab.on{background:#ffd23f;color:#160c2c}.lc-x{width:40px;height:40px;border:3px solid #160c2c;border-radius:12px;background:#ff4867;color:#fff;font:900 18px var(--font-body)}' +
    '.lc-msgs{flex:1 1 auto;overflow-y:auto;padding:4px 10px;display:flex;flex-direction:column;gap:6px;touch-action:pan-y}.lc-m{background:#2a1a5a;border-radius:12px;padding:6px 10px;align-self:flex-start;max-width:90%;color:#fff;font:600 14px/1.25 var(--font-body)}.lc-m b{display:block;color:#7ff0ff;font-size:12px}.lc-m.mine{align-self:flex-end;background:#1e5fb0}.lc-m.mine b{color:#ffe46b}.lc-empty{opacity:.7;color:#fff;text-align:center;margin-top:30px;font:600 14px var(--font-body)}' +
    '.lc-q{display:flex;gap:5px;overflow-x:auto;padding:6px 8px}.lc-q button{flex:0 0 auto;border:3px solid #160c2c;border-radius:12px;background:#3a2a7a;color:#fff;font:700 13px var(--font-body);padding:6px 9px}' +
    '.lc-in{display:flex;gap:6px;padding:0 8px 8px}.lc-in input{flex:1 1 auto;min-width:0;border:3px solid #160c2c;border-radius:12px;padding:8px 10px;font:600 15px var(--font-body)}.lc-in button{width:48px;border:3px solid #160c2c;border-radius:12px;background:#2fe08f;font:900 18px var(--font-body)}';
  document.head.appendChild(st);
})();
/* ===================== КІМНАТИ: вибір мапи й модифікатори бою ===================== */
const ROOM_MUTS = [['none', 'Звичайний бій'], ['fast', '⚡ Швидкі бійці'], ['glass', '💔 Половина здоров’я'], ['super', '🌟 Ульта вдвічі швидше'], ['regen', '💚 Швидке лікування']];
const _curMapRM = currentMap;
currentMap = function (modeId) {
  const d = NET && NET.roomData; const list = MODE_MAPS[modeId] || [];
  if (d && d.mode === modeId && d.mapId && !(G && G.net) && list.includes(d.mapId)) return { id: d.mapId, left: 0 };
  return _curMapRM(modeId);
};
Object.assign(ACT, {
  onMap() { const d = NET.roomData; if (!NET.isHost || !d) return; const list = MODE_MAPS[d.mode] || []; if (!list.length) return; const i = list.indexOf(d.mapId || currentMap(d.mode).id); NET.roomRef.update({ mapId: list[(i + 1) % list.length] }); },
  onMut() { const d = NET.roomData; if (!NET.isHost || !d) return; const i = ROOM_MUTS.findIndex((m) => m[0] === (d.mut || 'none')); NET.roomRef.update({ mut: ROOM_MUTS[(i + 1) % ROOM_MUTS.length][0] }); },
});
const _onModeRM = ACT.onMode;
ACT.onMode = function (m) { _onModeRM(m); if (NET.isHost && NET.roomRef) NET.roomRef.update({ mapId: null }); };
const _scrOnRM = SCREENS.online;
SCREENS.online = function () {
  const h = _scrOnRM.call(this), d = NET.roomData;
  if (!d || !d.mode) return h;
  const mp = currentMap(d.mode), mut = ROOM_MUTS.find((m) => m[0] === (d.mut || 'none')) || ROOM_MUTS[0];
  const dis = NET.isHost ? '' : ' disabled';
  const bar = '<div class="on-opts"><button class="btn sm blue" data-act="onMap"' + dis + '><span class="lbl o2 fit">🗺 ' + esc(mp && MAPS[mp.id] ? MAPS[mp.id].name : '?') + '</span></button><button class="btn sm red" data-act="onMut"' + dis + '><span class="lbl o2 fit">' + esc(mut[1]) + '</span></button></div>';
  return h.replace('<div class="on-teams">', bar + '<div class="on-teams">');
};
function roomMut() { return G && G.net && NET.roomData ? NET.roomData.mut || 'none' : 'none'; }
const _nbfRM = netBuildFighters;
netBuildFighters = function (cfg) { _nbfRM(cfg); const m = NET.roomData && NET.roomData.mut; G.mut = m || 'none'; if (m === 'glass') for (const f of G.fighters) { f.maxHp = Math.round(f.maxHp * 0.5); f.hp = f.maxHp; } };
const _spdRM = speedOf;
speedOf = function (f) { const s = _spdRM(f); return G && G.mut === 'fast' ? s * 1.3 : s; };
const _ddRM = dealDamage;
dealDamage = function (t, amount, src, o) { if (G && G.mut === 'super' && o && o.sph) o = Object.assign({}, o, { sph: o.sph * 2 }); return _ddRM(t, amount, src, o); };
const _stepRM = stepPlay;
stepPlay = function (dt) { _stepRM(dt); if (G && G.mut === 'regen' && G.state === 'play' && (!G.net || G.net.host)) for (const f of G.fighters) if (!f.dead && f.hp < f.maxHp && G.time - (f.lastHurt || 0) > 1.2) f.hp = Math.min(f.maxHp, f.hp + f.maxHp * 0.06 * dt); };
(function () { const st = document.createElement('style'); st.textContent = '.on-opts{display:flex;gap:8px;justify-content:center;margin:4px 0}.on-opts .btn{min-width:0;max-width:48%}'; document.head.appendChild(st); })();
