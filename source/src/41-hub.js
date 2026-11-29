/* ===================== НОВЕ МЕНЮ РЕЖИМІВ, СПІЛЬНОТА, КАРТКИ ПЕРЕД МАТЧЕМ ===================== */
/* Меню режимів — це довга стрічка колонок, яку гортаєш управо: Особливий, Трофеї, Ранговий бій, Вільна гра, Спільнота.
   Унизу — вкладки, щоб одразу перескочити до потрібної колонки. */
const HUB_SECT = [['spec', 'Особливий'], ['tro', 'Трофеї'], ['rank', 'Ранговий бій'], ['free', 'Вільна гра'], ['comm', 'Спільнота']];
const _modesHub = SCREENS.modes;
SCREENS.modes = function () {
  const h = _modesHub.call(this);
  const head = h.slice(0, h.indexOf('<div class="body'));
  const tmp = document.createElement('div'); tmp.innerHTML = h;
  const groups = { spec: [], tro: [], rank: [], free: [], comm: [] };
  tmp.querySelectorAll('.mcard').forEach((b) => {
    const a = b.dataset.act; const k = a === 'pickMode' ? 'tro' : a === 'ranked' ? 'rank' : a === 'training' ? 'free' : 'spec';
    groups[k].push(b.outerHTML);
  });
  const card = (act, c1, c2, icon, chip, name, sub) => '<button class="mcard" data-act="' + act + '" style="--m1:' + c1 + ';--m2:' + c2 + '"><span class="mi">' + ico(icon) + '</span><span class="mt"><span class="chip">' + chip + '</span><span class="mname o2 fit">' + name + '</span><span class="mmap o2 fit">' + sub + '</span></span></button>';
  groups.free.push(card('mapEditor', '#ff8a1a', '#8a3a0a', 'mTrain', 'Редактор', 'Мейкер мап', 'Намалюй мапу й виклади в Спільноту'));
  groups.rank.push('<div class="hub-note"><b class="o2">' + 'Ліга' + ': ' + esc(LEAGUES[leagueIdx(S.ranked.pts)].name) + '</b><small>' + 'Очки ліги' + ': ' + S.ranked.pts + '</small><small>' + 'Перед кожним матчем показуються картки всіх бійців.' + '</small></div>');
  groups.comm.push('<div id="hubComm" class="hub-comm">' + cmListHtml() + '</div>');
  const col = ([k, t]) => '<div class="hubcol hub-' + k + '" id="hub_' + k + '"><div class="hubt o2 fit">' + t + '</div><div class="hubcards scroller y">' + groups[k].join('') + '</div></div>';
  const tabs = HUB_SECT.map(([k, t]) => '<button class="hubtab ' + (UI.hubTab === k ? 'on' : '') + '" data-act="hubTab" data-arg="' + k + '"><span class="o2 fit">' + t + '</span></button>').join('');
  setTimeout(() => { hubWire(); cmLoad(); }, 30);
  return head + '<div class="body hubb"><div class="hub scroller x" id="hubScroll">' + HUB_SECT.map(col).join('') + '</div><div class="hubtabs">' + tabs + '</div></div>';
};
function hubWire() {
  const sc = document.getElementById('hubScroll'); if (!sc || sc.dataset.w) return; sc.dataset.w = 1;
  if (UI.hubTab) { const c = document.getElementById('hub_' + UI.hubTab); if (c) sc.scrollLeft = c.offsetLeft - 10; }
  sc.addEventListener('scroll', () => {
    let best = null, bd = 1e9; for (const [k] of HUB_SECT) { const c = document.getElementById('hub_' + k); if (!c) continue; const d = Math.abs(c.offsetLeft - sc.scrollLeft - 10); if (d < bd) { bd = d; best = k; } }
    if (best && best !== UI.hubTab) { UI.hubTab = best; document.querySelectorAll('.hubtab').forEach((b) => b.classList.toggle('on', b.dataset.arg === best)); }
  }, { passive: true });
}
ACT.hubTab = function (k) { UI.hubTab = k; const sc = document.getElementById('hubScroll'), c = document.getElementById('hub_' + k); if (sc && c) sc.scrollTo({ left: c.offsetLeft - 10, behavior: 'smooth' }); document.querySelectorAll('.hubtab').forEach((b) => b.classList.toggle('on', b.dataset.arg === k)); };

/* ---- СПІЛЬНОТА: мапи, які гравці викладають з мейкера ---- */
const CM = { list: null, loading: false, at: 0, liked: {} };
const CM_OK = /^[.#b~xDMT1KHVBJWQ]+$/;
function cmClean(m) {
  if (!m || !Array.isArray(m.rows) || m.rows.length < 5 || m.rows.length > 40) return null;
  const w = m.rows[0].length; if (w < 5 || w > 40) return null;
  if (!m.rows.every((r) => typeof r === 'string' && r.length === w && CM_OK.test(r))) return null;
  if (!m.rows.some((r) => r.includes('1'))) return null;
  return { name: String(m.name || 'Мапа').slice(0, 28), by: String(m.by || '???').slice(0, 20), rows: m.rows, theme: THEMES[m.theme] ? m.theme : 'meadow', likes: +m.likes || 0, plays: +m.plays || 0, at: +m.at || 0 };
}
function cmLoad(force) {
  if (!NET.db || CM.loading || (!force && CM.list && Date.now() - CM.at < 60000)) return;
  CM.loading = true;
  NET.db.ref('cmaps').orderByChild('at').limitToLast(40).once('value').then((s) => {
    const v = s.val() || {}; CM.list = Object.keys(v).map((k) => Object.assign({ key: k }, cmClean(v[k]) || {})).filter((m) => m.rows).sort((a, b) => b.likes * 3 + b.plays - (a.likes * 3 + a.plays) || b.at - a.at);
    CM.at = Date.now(); CM.loading = false; const el = document.getElementById('hubComm'); if (el) el.innerHTML = cmListHtml();
  }).catch(() => { CM.loading = false; });
}
function cmListHtml() {
  const mine = (S.maps || []).map((m, i) => (m && m.rows ? '<div class="cm-it mine"><b class="o2 fit">🗺️ ' + esc(m.name || ('Моя мапа ' + (i + 1))) + '</b><small>' + 'Твоя мапа' + '</small><div class="cm-b"><button class="btn sm green" data-act="cmPlayMine" data-arg="' + i + '"><span class="lbl o2">▶</span></button><button class="btn sm yellow" data-act="cmPublish" data-arg="' + i + '"><span class="lbl o2 fit">📤 ' + 'Викласти' + '</span></button></div></div>' : '')).join('');
  let pub = '';
  if (!NET.db) pub = '<p class="muted">' + 'Немає з’єднання з сервером.' + '</p>';
  else if (!NET.user) pub = '<p class="muted">' + 'Увійди в акаунт (Онлайн), щоб бачити й викладати мапи гравців.' + '</p>';
  else if (!CM.list) pub = '<p class="muted">' + 'Завантаження мап гравців…' + '</p>';
  else if (!CM.list.length) pub = '<p class="muted">' + 'Поки що мап немає. Виклади першу!' + '</p>';
  else pub = CM.list.map((m) => '<div class="cm-it"><b class="o2 fit">' + esc(m.name) + '</b><small>' + 'Автор' + ': ' + esc(m.by) + ' · 👍 ' + m.likes + ' · ▶ ' + m.plays + '</small><div class="cm-b"><button class="btn sm green" data-act="cmPlay" data-arg="' + m.key + '"><span class="lbl o2 fit">▶ ' + 'Грати' + '</span></button><button class="btn sm ' + (CM.liked[m.key] ? 'dark' : 'blue') + '" data-act="cmLike" data-arg="' + m.key + '"><span class="lbl o2">👍</span></button></div></div>').join('');
  return '<div class="cm-h o2">' + 'Мапи гравців' + ' <button class="btn sm dark" data-act="cmRefresh"><span class="lbl o2">↻</span></button></div>' + pub + (mine ? '<div class="cm-h o2">' + 'Мої мапи' + '</div>' + mine : '<p class="muted">' + 'Зроби свою мапу в «Мейкері мап» (вкладка «Вільна гра»).' + '</p>');
}
function cmLaunch(m, key) {
  MAPS.custom = { mode: 'training', name: m.name, theme: m.theme || 'meadow', full: m.rows.slice() };
  UI.customMap = true; UI.cmNext = key || 'mine'; S.trainSide = 'bottom'; UI.launch('training', false);
}
ACT.cmRefresh = function () { CM.list = null; const el = document.getElementById('hubComm'); if (el) el.innerHTML = cmListHtml(); cmLoad(true); };
ACT.cmPlayMine = function (i) { const m = (S.maps || [])[+i]; if (m && m.rows) { if (!m.rows.some((r) => r.includes('1'))) { toast('Постав точку «Ти», щоб почати', 'bad'); return; } cmLaunch(m, null); } };
ACT.cmPlay = function (k) { const m = CM.list && CM.list.find((x) => x.key === k); if (!m) return; try { NET.db.ref('cmaps/' + k + '/plays').transaction((v) => (v || 0) + 1); } catch (e) { /* не страшно */ } cmLaunch(m, k); };
ACT.cmLike = function (k) { if (CM.liked[k] || !NET.db) return; CM.liked[k] = 1; const m = CM.list && CM.list.find((x) => x.key === k); if (m) m.likes++; try { NET.db.ref('cmaps/' + k + '/likes').transaction((v) => (v || 0) + 1); } catch (e) { /* не страшно */ } const el = document.getElementById('hubComm'); if (el) el.innerHTML = cmListHtml(); Sound.play('coin'); };
ACT.cmPublish = function (i) {
  const m = (S.maps || [])[+i];
  if (!NET.db || !NET.user) { toast('Увійди в акаунт (Онлайн), щоб викладати мапи', 'bad'); return; }
  if (!m || !m.rows || !m.rows.some((r) => r.includes('1'))) { toast('Постав точку «Ти», щоб викласти мапу', 'bad'); return; }
  if (Date.now() - (S.cmLast || 0) < 60000) { toast('Зачекай хвилину перед наступною мапою', 'bad'); return; }
  const rec = { name: String(m.name || 'Мапа').slice(0, 28), by: String(S.name || '???').slice(0, 20), uid: NET.user.uid, rows: m.rows.slice(), theme: m.theme || 'meadow', likes: 0, plays: 0, at: netNow() };
  if (!cmClean(rec)) { toast('Ця мапа не підходить', 'bad'); return; }
  NET.db.ref('cmaps').push(rec).then(() => { S.cmLast = Date.now(); saveSoon(); toast('📤 ' + 'Мапу викладено в Спільноту!', 'good'); ACT.cmRefresh(); }).catch(() => toast('Не вдалося викласти мапу', 'bad'));
};
/* кнопка «Викласти» прямо в редакторі мап */
const _meScrHub = SCREENS.mapedit;
SCREENS.mapedit = function () { const h = _meScrHub.call(this); const btn = '<button class="btn yellow sm me-pub" data-act="mePublish"><span class="lbl o2 fit">📤 ' + 'У Спільноту' + '</span></button>'; const i = h.lastIndexOf('</div></div></div>'); return i > 0 ? h.slice(0, i) + btn + h.slice(i) : h + btn; };
ACT.mePublish = function () { ACT.meSave(); ACT.cmPublish(ME.slot); };
/* після гри на мапі зі Спільноти — назад у меню режимів */
const _startMatchCM = startMatch;
startMatch = function (cfg) { const k = UI.cmNext; UI.cmNext = null; const r = _startMatchCM(cfg); if (G && k) G.cmMap = k; return r; };
const _exitCM = UI.exitBattle;
UI.exitBattle = function (again) { const cm = G && G.cmMap; const r = _exitCM.call(this, again); if (cm) { UI.hubTab = 'comm'; this.show('modes'); } return r; };

/* ---- КАРТКИ БІЙЦІВ ПЕРЕД МАТЧЕМ ---- */
const INTRO_LINE = { gem: 'Збери 10 самоцвітів і втримай їх!', solo: 'Кожен сам за себе!', duo: 'Усі команди одна проти одної!', ball: 'Забий 2 голи!', heist: 'Зламай сейф суперника!', bounty: 'Збирай зірки за перемоги!', ko: 'Перемагай раунди!', hot: 'Утримуй зони!' };
const INTRO_TITLES = ['Прихильник', 'Відчайдух', 'Безстрашний', 'Єдиний і неповторний', 'Непереверщений', 'Красунчик', 'Невмирущий', 'Ковбаска', 'Єдиноріг', 'Легенда арени'];
function vsIntroShow() {
  if (!G || !G.fighters) return; const old = document.getElementById('vsIntro'); if (old) old.remove();
  const list = G.fighters.filter((f) => !f.dummy && !f.zombie && f.def && BR[f.def.id]).slice(0, 12); if (list.length < 2) return;
  const my = G.player ? G.player.team : 0;
  const card = (f, i) => {
    const mine = f.team === my, tl = f.isPlayer ? (S.title || INTRO_TITLES[0]) : INTRO_TITLES[(f.id * 7 + i) % INTRO_TITLES.length];
    return '<div class="vs-c ' + (mine ? 'me' : 'en') + (f.isPlayer ? ' you' : '') + '" style="animation-delay:' + (i * 0.06).toFixed(2) + 's"><img alt="" src="' + portraitURL(f.def.id, f.skin || 'base', 160) + '"><span class="vs-lv o2">' + (f.level || 1) + '</span><div class="vs-n"><b class="o2 fit">' + esc(f.name || BR[f.def.id].name) + '</b><small class="fit">' + esc(tl) + '</small></div></div>';
  };
  const el = document.createElement('div'); el.id = 'vsIntro';
  el.innerHTML = '<div class="vs-grid" style="--n:' + Math.ceil(list.length / 2) + '">' + list.map(card).join('') + '</div><div class="vs-line o3">' + esc(INTRO_LINE[G.modeId] || (G.mode && G.mode.name) || '') + '</div><div class="vs-cd"><small class="o2">' + 'Матч починається за' + '</small><b class="o3" id="vsCd">3</b></div>';
  document.body.appendChild(el);
  const tick = () => { const e = document.getElementById('vsIntro'); if (!e) return; if (!G || G.state !== 'countdown' || G.cd < 1.1) { e.classList.add('out'); setTimeout(() => e.remove(), 300); return; } const n = document.getElementById('vsCd'); if (n) n.textContent = Math.ceil(G.cd - 1); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
const _bcHub = beginCountdown;
beginCountdown = function () {
  _bcHub();
  if (!G || G.storyF || G.storyWorld || G.wild || G.special || G.modeId === 'training' || (G.cfg && G.cfg.customMap)) return;
  if (!G.net) G.cd = 5.2; /* онлайн-відлік не чіпаємо, щоб не збити синхронізацію */
  vsIntroShow();
};
(function () {
  const st = document.createElement('style');
  st.textContent = '.hubb{padding:0!important;overflow:hidden}.hub{display:flex;gap:18px;height:calc(100% - 60px);overflow-x:auto;overflow-y:hidden;padding:8px 14px;-webkit-overflow-scrolling:touch}.hubcol{flex:0 0 auto;width:min(430px,78vw);display:flex;flex-direction:column;gap:8px;background:linear-gradient(rgba(42,106,216,.35),rgba(20,30,90,.35));border:3px solid #160c2c;border-radius:18px;padding:10px;min-height:0}.hubt{font:900 26px/1.1 var(--font-head,var(--font-body));color:#fff;text-align:center;padding:4px 0}.hubcards{display:flex;flex-direction:column;gap:12px;min-height:0;flex:1;overflow-y:auto}.hubcards .mcard{width:100%;flex:0 0 auto}.hub-rank .mcard{min-height:200px}' +
    '.hubtabs{position:absolute;left:0;right:0;bottom:0;height:56px;display:flex;justify-content:center;align-items:center;gap:22px;background:rgba(10,20,60,.85);border-top:3px solid #160c2c;padding-bottom:var(--sb,0px)}.hubtab{background:none;border:0;color:#9fb0e8;font:900 20px/1 var(--font-body);padding:8px 6px;max-width:170px}.hubtab.on{color:#ffe46b}.hub-note{display:flex;flex-direction:column;gap:4px;padding:12px;border-radius:14px;background:rgba(0,0,0,.3);color:#fff;font:800 16px/1.3 var(--font-body)}.hub-note b{font-size:20px;color:#ffe46b}' +
    '.hub-comm{display:flex;flex-direction:column;gap:8px}.cm-h{display:flex;align-items:center;justify-content:space-between;font:900 20px/1 var(--font-body);color:#ffe46b;padding:4px 2px}.cm-it{display:flex;flex-direction:column;gap:4px;padding:10px;border-radius:14px;border:3px solid #160c2c;background:linear-gradient(#5a4fc9,#3b2f9a);color:#fff}.cm-it.mine{background:linear-gradient(#2f9a3a,#155a3a)}.cm-it b{font:900 19px/1.1 var(--font-body)}.cm-it small{font:700 14px/1.2 var(--font-body);opacity:.85}.cm-b{display:flex;gap:8px}.cm-b .btn{height:42px;min-width:56px}.me-pub{margin-top:8px;height:48px;width:100%}' +
    '#vsIntro{position:fixed;inset:0;z-index:80;pointer-events:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:rgba(10,5,25,.45);transition:opacity .3s}#vsIntro.out{opacity:0}.vs-grid{display:grid;grid-template-columns:repeat(var(--n),minmax(0,150px));gap:10px}.vs-c{position:relative;width:150px;height:150px;border:4px solid #160c2c;border-radius:6px;overflow:hidden;transform:rotate(-2deg);animation:vsIn .35s both;background:linear-gradient(#ff5a2a,#d8202c)}.vs-c.me{background:linear-gradient(#38b6ff,#1a5ad8)}.vs-c.you{outline:4px solid #fff}.vs-c:nth-child(2n){transform:rotate(2deg)}.vs-c img{position:absolute;left:0;top:-6px;width:100%;height:100%;object-fit:cover}.vs-lv{position:absolute;right:6px;top:6px;width:30px;height:34px;display:flex;align-items:center;justify-content:center;background:#5a2ab8;border:3px solid #160c2c;border-radius:8px;color:#fff;font:900 16px/1 var(--font-body)}.vs-n{position:absolute;left:0;right:0;bottom:0;padding:4px 6px;background:rgba(0,0,0,.75);display:flex;flex-direction:column}.vs-n b{font:900 15px/1.1 var(--font-body);color:#ffe46b}.vs-c.me .vs-n b{color:#7ff0ff}.vs-n small{font:800 12px/1.1 var(--font-body);color:#fff}' +
    '.vs-line{font:900 30px/1.1 var(--font-head,var(--font-body));color:#fff;text-align:center;margin-top:8px;max-width:calc(100% - 340px)}.vs-cd{position:absolute;right:calc(var(--sr,0px) + 24px);bottom:calc(var(--sb,0px) + 18px);display:flex;align-items:center;gap:10px;color:#fff}.vs-cd small{font:900 16px/1.1 var(--font-body);max-width:110px;text-align:right}.vs-cd b{font:900 78px/1 var(--font-head,var(--font-body))}@keyframes vsIn{from{opacity:0;transform:scale(.6) rotate(-8deg)}}@media (max-height:430px){.vs-c{width:118px;height:118px}.vs-grid{grid-template-columns:repeat(var(--n),minmax(0,118px))}.vs-line{font-size:26px}}';
  document.head.appendChild(st);
})();
