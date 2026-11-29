/* ===================== ПОВЕРНЕННЯ В ОНЛАЙН-БІЙ + НАПИС «ОФЛАЙН» У ЛОБІ ===================== */
/* Якщо гра закрилась або телефон вимкнув екран посеред онлайн-бою, то після входу ти повертаєшся в той самий бій
   (поки він ще йде і не минуло 6 хвилин). У лобі вгорі видно «Офлайн», коли немає інтернету чи зв’язку з сервером. */
const _nsfrRJ = netStartFromRoom;
netStartFromRoom = function (d) {
  const r = _nsfrRJ(d);
  if (G && G.net && d && d.match) { S.netLast = { code: NET.roomCode, at: d.match.at, uid: NET.user.uid }; saveSoon(); }
  return r;
};
function rjClear() { if (S.netLast) { S.netLast = null; saveSoon(); } }
const _ebRJ = UI.exitBattle; UI.exitBattle = function (a) { rjClear(); return _ebRJ.call(this, a); };
const _nqRJ = ACT.netQuit; ACT.netQuit = function () { rjClear(); return _nqRJ.apply(this, arguments); };
const _omoRJ = onMatchOver; onMatchOver = function (o) { if (G && G.net) rjClear(); return _omoRJ(o); };
let rjTried = false;
async function rjTry() {
  const L = S.netLast; if (rjTried || !L || G || !onlineReady()) return; rjTried = true;
  if (NET.user.uid !== L.uid || netNow() - L.at > 6 * 60 * 1000) { rjClear(); return; }
  try {
    const s = await NET.db.ref('rooms/' + L.code).once('value'), d = s.val();
    const me = d && d.match && d.st === 'play' && d.match.at === L.at && (d.match.players || []).find((p) => p.uid === L.uid);
    if (!me) { rjClear(); return; }
    toast('🔄 ' + 'Повертаємо тебе в бій…', 'good');
    await NET.db.ref('rooms/' + L.code + '/p/' + L.uid).set(Object.assign(myNetPlayer(), { team: me.team }));
    roomListen(L.code);
  } catch (e) { rjClear(); }
}
setInterval(() => { if (!rjTried && S.netLast && !G && onlineReady()) rjTry(); }, 1500);
/* ---- офлайн ---- */
const NETC = { conn: true, hooked: false };
function netOffline() { if (!navigator.onLine) return true; if (!fbConfigured()) return false; if (NET.state === 'error') return true; return NET.state === 'ready' && NETC.hooked && !NETC.conn; }
setInterval(() => {
  if (!NETC.hooked && NET.state === 'ready' && NET.db && !window.__FAKE_FB) { NETC.hooked = true; try { NET.db.ref('.info/connected').on('value', (s) => { NETC.conn = !!s.val(); }); } catch (e) { /* */ } }
  let el = document.getElementById('offPill'); const show = UI.cur === 'lobby' && !G && netOffline();
  if (!show) { if (el) el.remove(); return; }
  const stg = document.getElementById('stage'); if (!stg) return;
  if (!el) { el = document.createElement('div'); el.id = 'offPill'; stg.appendChild(el); }
  const h = '<svg viewBox="0 0 64 64"><path d="M8 26a34 34 0 0 1 48 0M16 35a22 22 0 0 1 32 0M24 44a10 10 0 0 1 16 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="32" cy="53" r="5" fill="#fff"/><path d="M10 10l44 44" stroke="#ff4867" stroke-width="7" stroke-linecap="round"/></svg><b class="o2">' + 'Офлайн' + '</b>';
  if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; }
}, 1000);
(function () { const st = document.createElement('style'); st.textContent = '#offPill{position:absolute;left:50%;top:calc(var(--st,0px) + 10px);transform:translateX(-50%);z-index:7;display:flex;align-items:center;gap:6px;background:rgba(255,72,103,.9);border:3px solid #160c2c;border-radius:14px;padding:4px 14px;pointer-events:none}#offPill svg{width:26px;height:26px}#offPill b{font:900 18px/1 var(--font-display);color:#fff;text-transform:uppercase}'; document.head.appendChild(st); })();
