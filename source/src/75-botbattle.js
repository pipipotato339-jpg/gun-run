/* ===================== БЕЗ БОТІВ У ЗВИЧАЙНИХ БОЯХ + ОКРЕМИЙ РЕЖИМ «БІЙ З БОТАМИ» ===================== */
/* Кнопка «ГРАТИ» шукає лише живих гравців і більше не підставляє ботів сама.
   Боти — тільки там, де ти сам їх обрав: у режимі «Бій з ботами» (режим, скільки союзників і суперників, складність,
   які бійці) і в дружньому бою. Без інтернету гра чесно пропонує бій з ботами. */
const BB = { mode: 'gem', allies: 2, foes: 3, diff: 1, foeIds: [], allyIds: [], pending: null };
const BB_DIFF = [['Легко', 0.18], ['Нормально', 0.45], ['Важко', 0.72], ['Шалено', 0.95]];
/* пошук живих гравців: без автоматичних ботів через 10 секунд */
partySearchTick = function () { return _psTick3(); };
ACT.partyBots = async function () { try { await ACT.partyCancel(); } catch (e) { /* */ } bbOpen(PARTY.search ? PARTY.search.mode : S.mode); };
const _playBB = ACT.play;
ACT.play = function () {
  if (S.mode === 'training' || (typeof partyBig === 'function' && partyBig())) return _playBB();
  if (!fbConfigured() || !navigator.onLine) { bbAsk('Немає інтернету', 'Без інтернету можна грати лише з ботами.'); return; }
  if (!onlineReady()) { openModal({ title: 'Бій з живими гравцями', body: '<p>' + 'Щоб грати з людьми, увійди в акаунт. Або зіграй з ботами.' + '</p>', actions: [{ label: 'Бій з ботами', c: 'dark', act: 'bbOpen' }, { label: 'Увійти', c: 'yellow', act: 'bbLogin' }] }); return; }
  if (!ONLINE_MODES.includes(S.mode)) { bbAsk(MODES[S.mode] ? MODES[S.mode].name + (MODES[S.mode].tag ? ' · ' + MODES[S.mode].tag : '') : '', 'Цей режим поки що є лише з ботами. Для боїв з людьми обери командний режим 3 на 3.'); return; }
  return _playBB();
};
function bbAsk(title, txt) { openModal({ title, body: '<p>' + txt + '</p>', actions: [{ label: 'Скасувати', c: 'dark', act: 'closeModal' }, { label: '🤖 ' + 'Бій з ботами', c: 'yellow', act: 'bbOpen' }] }); }
ACT.bbLogin = function () { closeModal(); needOnline(); };
/* ---- вікно налаштування ---- */
function bbOpen(mode) {
  if (mode && MODES[mode] && mode !== 'training') BB.mode = mode; else if (MODES[S.mode] && S.mode !== 'training') BB.mode = S.mode;
  const team = TEAM_MODES.includes(BB.mode);
  const seg = (k, vals, labs) => '<div class="bb-seg">' + vals.map((v, i) => '<button class="btn ' + (BB[k] === v ? 'yellow' : 'dark') + ' sm" data-act="bbSet" data-arg="' + k + ':' + v + '"><span class="lbl o2">' + labs[i] + '</span></button>').join('') + '</div>';
  const modes = MODE_ORDER.map((m) => '<button class="bb-mode' + (m === BB.mode ? ' on' : '') + '" data-act="bbSet" data-arg="mode:' + m + '" style="--c:' + MODES[m].color + '">' + ico(MODES[m].icon) + '<b>' + esc(MODES[m].name) + '</b><small>' + esc(MODES[m].tag || '') + '</small></button>').join('');
  const slot = (side, i) => { const ids = side ? BB.foeIds : BB.allyIds, id = ids[i]; return '<button class="bb-slot' + (id ? ' set' : '') + '" data-act="bbPick" data-arg="' + side + ':' + i + '">' + (id && BR[id] ? '<img alt="" src="' + portraitURL(id, 'base', 64) + '"><small>' + esc(BR[id].name) + '</small>' : '<b>?</b>') + '</button>'; };
  let slots = '';
  if (team) slots = '<div class="bb-row"><span>' + 'Союзники' + '</span>' + seg('allies', [0, 1, 2], ['0', '1', '2']) + '<div class="bb-slots">' + Array.from({ length: BB.allies }, (_, i) => slot(0, i)).join('') + '</div></div>' +
    '<div class="bb-row"><span>' + 'Суперники' + '</span>' + seg('foes', [1, 2, 3], ['1', '2', '3']) + '<div class="bb-slots">' + Array.from({ length: BB.foes }, (_, i) => slot(1, i)).join('') + '</div></div>';
  const body = '<div class="bb-modes">' + modes + '</div>' + slots + '<div class="bb-row"><span>' + 'Складність' + '</span>' + seg('diff', [0, 1, 2, 3], BB_DIFF.map((d) => d[0])) + '</div><p class="muted">' + 'Бій з ботами — для тренування: нагород за нього немає.' + '</p>';
  if (modalOpen()) { BB.skip = true; closeModal(); }
  openModal({ title: '🤖 ' + 'Бій з ботами', cls: 'wide', body, actions: [{ label: 'Назад', c: 'dark', act: 'closeModal' }, { label: '▶ ' + 'Почати бій', c: 'yellow', act: 'bbGo' }] });
}
ACT.bbOpen = function (m) { bbOpen(m); };
ACT.bbSet = function (a) { const [k, v] = String(a).split(':'); BB[k] = k === 'mode' ? v : +v; Sound.play('click'); bbOpen(); };
ACT.bbPick = function (a) {
  const [side, i] = String(a).split(':').map(Number); BB.pickAt = [side, i]; BB.q = BB.q || '';
  const list = BRAWLERS.filter((b) => !BB.q || b.name.toLowerCase().includes(BB.q.toLowerCase())).slice(0, 48);
  const grid = '<button class="bb-cell" data-act="bbChoose" data-arg=""><b>?</b><small>' + 'Випадковий' + '</small></button>' + list.map((b) => '<button class="bb-cell" data-act="bbChoose" data-arg="' + b.id + '"><img alt="" loading="lazy" src="' + portraitURL(b.id, 'base', 64) + '"><small>' + esc(b.name) + '</small></button>').join('');
  BB.skip = true; closeModal();
  openModal({ title: side ? 'Суперник' : 'Союзник', cls: 'wide', body: '<input class="minput" id="bbQ" placeholder="' + 'Пошук бійця' + '" value="' + esc(BB.q) + '" autocomplete="off"><div class="bb-grid">' + grid + '</div>', actions: [{ label: 'Назад', c: 'dark', act: 'bbOpen' }] });
  const q = document.getElementById('bbQ'); if (q) { q.addEventListener('input', () => { clearTimeout(BB.qt); BB.qt = setTimeout(() => { BB.q = q.value; ACT.bbPick(BB.pickAt.join(':')); const n = document.getElementById('bbQ'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 350); }); }
};
ACT.bbChoose = function (id) { const [side, i] = BB.pickAt || [1, 0]; (side ? BB.foeIds : BB.allyIds)[i] = id || null; Sound.play('click'); bbOpen(); };
ACT.bbGo = function () {
  closeModal(); if (!MODES[BB.mode]) return;
  BB.pending = { allies: BB.allies, foes: BB.foes, skill: BB_DIFF[BB.diff][1], foeIds: BB.foeIds.slice(0, BB.foes), allyIds: BB.allyIds.slice(0, BB.allies) };
  S.mode = BB.mode; UI.show('lobby'); UI.launch(BB.mode, false);
};
/* ---- застосовуємо вибір до бою ---- */
const _smBB = startMatch;
startMatch = function (cfg) {
  const P = BB.pending; BB.pending = null;
  if (P && cfg && !cfg.net) { cfg = Object.assign({}, cfg, { skill: P.skill, bb: 1, friends: P.allyIds.filter(Boolean).map((id) => ({ name: BR[id].name, brawler: id })) }); }
  const r = _smBB(cfg);
  if (!P || !G || !TEAM_MODES.includes(G.modeId)) return r;
  const keep = (team, n, ids) => {
    const bots = G.fighters.filter((f) => f.team === team && !f.isPlayer);
    bots.forEach((f, i) => {
      if (i >= n) { f.removed = true; return; }
      const id = ids[i]; if (team === 1 && id && BR[id] && f.def.id !== id) { const nf = makeFighter(BR[id], { name: BR[id].name, level: f.level, skin: 'base', team, x: f.x, y: f.y, bot: true, skill: P.skill, gad: f.hasGad, star: f.hasStar, hyp: f.hasHyp }); nf.vis = f.vis; G.fighters[G.fighters.indexOf(f)] = nf; }
    });
  };
  keep(0, P.allies, P.allyIds); keep(1, P.foes, P.foeIds);
  G.fighters = G.fighters.filter((f) => !f.removed);
  if (G.modeId === 'ball' || G.modeId === 'heist') for (let team = 0; team < 2; team++) { const bots = G.fighters.filter((f) => f.team === team && f.bot); bots.forEach((f, i) => { f.bot.role = i === bots.length - 1 ? 'def' : 'atk'; }); }
  return r;
};
/* за бій з ботами нагород немає: ні трофеїв, ні монет, ні досвіду, ні жетонів, ні майстерності, ні зіркових призів */
const _amrBB = applyMatchResult;
applyMatchResult = function (res) {
  if (G && G.cfg && G.cfg.bb) return { trophies: 0, xp: 0, tokens: 0, coins: 0, ranked: 0, drop: null, lvlUp: 0, tiers: 0, league: -1, quests: [], bb: 1 };
  return _amrBB(res);
};
/* кнопка в лобі */
setInterval(() => {
  const col = UI.cur === 'lobby' && !G ? document.querySelector('#stage .lcol') : null; let b = document.getElementById('bbBtn');
  if (!col) { if (b) b.remove(); return; }
  if (!b || b.parentNode !== col) { if (b) b.remove(); b = document.createElement('button'); b.id = 'bbBtn'; b.className = 'btn dark side'; b.innerHTML = '<svg class="emo" viewBox="0 0 64 64"><rect x="12" y="18" width="40" height="34" rx="10" fill="#9aa6bb" stroke="#160c2c" stroke-width="4"/><circle cx="25" cy="34" r="6" fill="#7ff0ff" stroke="#160c2c" stroke-width="3"/><circle cx="39" cy="34" r="6" fill="#7ff0ff" stroke="#160c2c" stroke-width="3"/><path d="M26 45h12" stroke="#160c2c" stroke-width="4" stroke-linecap="round"/><path d="M32 18V8" stroke="#160c2c" stroke-width="4"/><circle cx="32" cy="7" r="4" fill="#ff4867" stroke="#160c2c" stroke-width="3"/><path d="M12 32H6M58 32h-6" stroke="#160c2c" stroke-width="5" stroke-linecap="round"/></svg><span class="lbl o2 fit">' + 'Боти' + '</span>'; b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); Sound.play('click'); bbOpen(); }); col.appendChild(b); fitAll(b); }
}, 700);
(function () { const st = document.createElement('style'); st.textContent = '#bbBtn .emo{width:34px;height:34px}.bb-modes{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px}.bb-mode{display:flex;flex-direction:column;align-items:center;gap:1px;padding:6px 4px;border-radius:12px;border:3px solid #160c2c;background:linear-gradient(var(--c),rgba(10,6,24,.6));color:#fff;min-width:0;opacity:.65}.bb-mode.on{opacity:1;outline:3px solid #ffe46b}.bb-mode .ico{width:30px;height:30px}.bb-mode b{font:900 12px/1.1 var(--font-display);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}.bb-mode small{font:700 10px/1 var(--font-body);opacity:.85}' +
  '.bb-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0}.bb-row>span{font:900 14px/1 var(--font-display);color:#fff;min-width:96px}.bb-seg{display:flex;gap:4px}.bb-slots{display:flex;gap:6px}.bb-slot,.bb-cell{display:flex;flex-direction:column;align-items:center;justify-content:center;width:64px;height:70px;border-radius:12px;border:3px solid #160c2c;background:#2a1a5a;color:#fff;min-width:0;padding:2px}.bb-slot.set{background:#3a2a8a}.bb-slot img,.bb-cell img{width:40px;height:40px;border-radius:8px}.bb-slot b,.bb-cell b{font:900 26px/1 var(--font-display);color:#ffe46b}.bb-slot small,.bb-cell small{font:800 9px/1.1 var(--font-body);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
  '.bb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(66px,1fr));gap:6px;max-height:46vh;overflow-y:auto;margin-top:8px}.bb-cell{width:auto}'; document.head.appendChild(st); })();
/* «Грати ще» після бою з ботами — знову бій з ботами з тими самими налаштуваннями */
const _ebBB = UI.exitBattle;
UI.exitBattle = function (again) { const bb = G && G.cfg && G.cfg.bb; if (bb && again) { _ebBB.call(this, false); setTimeout(() => ACT.bbGo(), 50); return; } return _ebBB.call(this, again); };
