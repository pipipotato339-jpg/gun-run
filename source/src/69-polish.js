/* ===================== ПОЛІРУВАННЯ: ЧЕСНИЙ ТОП, ТЕКСТ У КНОПКАХ, ЦІКАВІША ЧАСТИНА 3 ===================== */
/* ---- топ лише зі справжніх гравців: кожен записує свої кубки в rooms/_top ---- */
function topPush() {
  if (typeof NET === 'undefined' || NET.state !== 'ready' || !NET.db || !NET.user) return;
  const v = totalTr(), k = v + '|' + S.name + '|' + S.icon; if (topPush.last === k) return; topPush.last = k;
  NET.db.ref('rooms/_top/' + NET.user.uid).set({ n: String(S.name || 'Гравець').slice(0, 20), v, b: S.icon || 'klepka', c: S.club ? String(S.club.name).slice(0, 24) : '', at: netNow() }).catch(() => {});
}
setInterval(topPush, 20000);
ACT.leaders = function (tab) {
  tab = tab || 'p';
  const draw = (list) => {
    const me = totalTr(), uid = NET && NET.user && NET.user.uid;
    let rows;
    if (tab === 'p') {
      const L = list.filter((x) => x.uid !== uid).concat([{ n: S.name, v: me, b: S.icon, me: true }]).sort((a, b) => b.v - a.v).slice(0, 50);
      rows = L.map((x, i) => '<div class="mrow2 ' + (x.me ? 'lb-me' : '') + '"><b class="lb-n o2">' + (i + 1) + '</b><img alt="" src="' + portraitURL(BR[x.b] ? x.b : 'klepka', 'base', 64) + '" style="width:44px;height:44px;border-radius:10px"><div class="mt3"><b class="fit">' + esc(x.n) + '</b>' + (x.c ? '<small>' + esc(x.c) + '</small>' : '') + '</div><b class="o2">' + fmt(x.v) + ' ' + ico('trophy') + '</b></div>');
    } else {
      const C = {}; for (const x of list) if (x.c) C[x.c] = (C[x.c] || 0) + (+x.v || 0);
      if (S.club) C[S.club.name] = Math.max(C[S.club.name] || 0, me);
      rows = Object.keys(C).sort((a, b) => C[b] - C[a]).slice(0, 30).map((n, i) => '<div class="mrow2 ' + (S.club && S.club.name === n ? 'lb-me' : '') + '"><b class="lb-n o2">' + (i + 1) + '</b>' + ico('club') + '<div class="mt3"><b class="fit">' + esc(n) + '</b></div><b class="o2">' + fmt(C[n]) + ' ' + ico('trophy') + '</b></div>');
    }
    const note = list.loaded ? '' : '<p class="muted">' + (list.failed ? 'Немає зв’язку з сервером: показано лише тебе.' : 'Завантаження…') + '</p>';
    const tabs = '<div class="stabs">' + [['p', 'Гравці'], ['c', 'Клуби']].map((t) => '<button class="btn ' + (t[0] === tab ? 'yellow' : 'dark') + ' sm" data-act="leaders" data-arg="' + t[0] + '"><span class="lbl o2 fit">' + t[1] + '</span></button>').join('') + '</div>';
    openModal({ title: 'Таблиці лідерів', cls: 'wide', body: tabs + '<p class="muted">' + 'Тут лише справжні гравці, без ботів.' + '</p>' + note + '<div class="mlist">' + (rows.join('') || '<p class="muted">' + 'Поки що нікого немає' + '</p>') + '</div>' });
  };
  const empty = []; draw(empty);
  if (typeof NET === 'undefined' || NET.state !== 'ready' || !NET.db) { empty.failed = true; draw(empty); return; }
  topPush();
  NET.db.ref('rooms/_top').orderByChild('v').limitToLast(60).once('value').then((s) => {
    const out = []; s.forEach((c) => { const v = c.val(); if (v && v.n && netNow() - (v.at || 0) < 60 * 864e5) out.push({ uid: c.key, n: v.n, v: +v.v || 0, b: v.b, c: v.c }); }); out.loaded = true;
    if (document.querySelector('#modal .lb-n') || document.querySelector('#modal.on')) draw(out);
  }).catch(() => { empty.failed = true; draw(empty); });
};
/* ---- текст ніколи не вилазить за кнопку ---- */
(function () { const st = document.createElement('style'); st.textContent = '.btn{min-width:0;max-width:100%}.btn .lbl{max-width:100%;overflow:hidden;text-overflow:ellipsis}.wbtn{min-width:0;max-width:150px;overflow:hidden}.wbtn small{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mrow2 .mt3{min-width:0;overflow:hidden}.mrow2 .mt3 b,.mrow2 .mt3 small{overflow:hidden;text-overflow:ellipsis}#modal .mfoot .btn{flex:0 1 auto}'; document.head.appendChild(st); })();
const _omFit = openModal;
openModal = function (o) { const r = _omFit(o); requestAnimationFrame(() => { const m = document.getElementById('modal'); if (m) { m.querySelectorAll('.btn .lbl:not(.fit)').forEach((l) => l.classList.add('fit')); fitAll(m); } }); return r; };
/* ---- частина 3: події на вулицях і вцілілі, що приєднуються до тебе ---- */
const P3_SURV = [
  { n: 'Водій Петро', look: { body: '#d8803a', skin: '#e8b88a', hair: '#3a2a1a', hs: 1, hat: 1, hatc: '#3a6ad8', wp: 0, wc: '#6a768b' }, b: 'hayka', say: [['🧔 Водій Петро', 'Слава богу, людина! Я тут дві доби в тролейбусі ховався.'], ['🧔 Водій Петро', 'Беру гайковий ключ і йду з тобою. Удвох не страшно!']] },
  { n: 'Лікарка Оля', look: { body: '#f4f4f4', skin: '#f2c49c', hair: '#c98a4a', hs: 3, hat: 0, wp: 4, wc: '#2fe08f' }, b: 'kulbaba', say: [['👩‍⚕️ Лікарка Оля', 'Я з лікарні. Ми всіх пацієнтів вивезли, а я… не встигла.'], ['👩‍⚕️ Лікарка Оля', 'Я піду з тобою. Буду лікувати, якщо тебе поранять.']] },
  { n: 'Школяр Макс', look: { body: '#38b6ff', skin: '#f2c49c', hair: '#ffd23f', hs: 2, hat: 0, wp: 3, wc: '#8a5a34' }, b: 'sova', say: [['👦 Школяр Макс', 'Не стріляйте! Я Макс, я з сьомої школи!'], ['👦 Школяр Макс', 'Я знаю всіх цих бійців, я в цю гру грав! У них є слабкі місця. Я з тобою!']] },
];
function p3Ally(i) {
  const s = P3_SURV[i], def = BR[s.b] || BR.klepka, p = G.player;
  const f = makeFighter(def, { name: s.n, level: 7, team: p.team, x: p.x - 1.2, y: p.y + 0.6, bot: true, skill: 0.6 }); f.look = NPC_LOOK(s.look); f.p3ally = true; f.vis = new Array(G.teams.length).fill(true); unstick(f); G.fighters.push(f); return f;
}
const _smP3x = startMatch;
startMatch = function (cfg) {
  const r = _smP3x(cfg); if (!cfg || !cfg.p3 || !G || !G.p3) return r;
  const v = p3Save(); v.allies = v.allies || {}; G.p3.evT = 50; G.p3.ev = null;
  for (const k in v.allies) p3Ally(+k);
  return r;
};
const _stepP3x = stepPlay;
stepPlay = function (dt) {
  _stepP3x(dt);
  const W = G && G.p3; if (!W || G.paused || !G.player || G.player.dead || W.boss) return; const p = G.player, v = p3Save();
  /* союзники не відстають */
  for (const f of G.fighters) if (f.p3ally) { if (f.dead) { f.dead = false; f.hp = f.maxHp; f.x = p.x - 1; f.y = p.y; unstick(f); } else if (Math.hypot(f.x - p.x, f.y - p.y) > 12) { f.x = p.x - 1; f.y = p.y + 0.5; unstick(f); } if (f.bot && !f.bot.target && Math.hypot(f.x - p.x, f.y - p.y) > 3) { f.bot.goal = { x: p.x, y: p.y, tol: 2 }; } }
  /* події */
  W.evT -= dt;
  if (!W.ev && W.evT <= 0) {
    W.evT = 70 + Math.random() * 40; const free = P3_SURV.map((s, i) => i).filter((i) => !v.allies[i]);
    const kind = free.length && Math.random() < 0.5 ? 'surv' : 'drop';
    let x, y; for (let t = 0; t < 40; t++) { x = 4 + Math.random() * (P3_W - 8); y = 4 + Math.random() * (P3_H - 8); const d = Math.hypot(x - p.x, y - p.y); if (tAt(Math.floor(x), Math.floor(y)) === T_FLOOR && d > 10 && d < 24) break; }
    W.ev = { kind, x, y, t: 0, who: kind === 'surv' ? free[Math.floor(Math.random() * free.length)] : -1 };
    if (kind === 'drop') { setBanner('📦 ' + 'Літак скинув ящик із припасами!', 'go', 2); for (let k = 0; k < 2; k++) p3Enemy(x + (k ? 1.5 : -1.5), y + 1, Math.min(6, v.day)); }
    else setBanner('🆘 ' + 'Хтось кличе на допомогу!', 'warn', 2);
    Sound.play('warn');
  }
  const E = W.ev; if (!E) return; E.t += dt;
  if (E.t > 100) { W.ev = null; return; }
  if (Math.hypot(p.x - E.x, p.y - E.y) < 1.4 && !modalOpen()) {
    W.ev = null;
    if (E.kind === 'drop') { const k = ['food', 'water', 'med', 'parts', 'battery']; const g = { [k[Math.floor(Math.random() * 2)]]: 2, [k[2 + Math.floor(Math.random() * 3)]]: 1 }; burstFx(E.x, E.y, 26, '#ffc531', { smax: 4, life: 0.7 }); Sound.play('reward'); p3Give(g); grant({ coins: 50 }); }
    else { const s = P3_SURV[E.who]; p2wTalk(s.say, () => { v.allies[E.who] = 1; saveSoon(); p3Ally(E.who); toast('🤝 ' + s.n + ': ' + 'тепер з тобою!', 'good'); }); }
  }
};
const _rbP3x = renderBattle;
renderBattle = function (dt) {
  _rbP3x(dt); const W = G && G.p3, E = W && W.ev; if (!E || !G.player) return;
  const c = R.ctx, ts = R.ts, x = R.W / 2 + (E.x - G.cam.x) * ts, y = R.H / 2 + (E.y - G.cam.y) * ts, p = G.player; c.save(); c.setTransform(R.k, 0, 0, R.k, 0, 0);
  if (E.kind === 'drop') { c.strokeStyle = '#160c2c'; c.lineWidth = 3; const bob = Math.sin(R.t * 2) * 3; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y - ts * 1.6 + bob, ts * 0.7, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x - ts * 0.7, y - ts * 1.6 + bob); c.lineTo(x - ts * 0.3, y - ts * 0.5); c.moveTo(x + ts * 0.7, y - ts * 1.6 + bob); c.lineTo(x + ts * 0.3, y - ts * 0.5); c.stroke(); c.fillStyle = '#d9a05a'; c.fillRect(x - ts * 0.4, y - ts * 0.6, ts * 0.8, ts * 0.7); c.strokeRect(x - ts * 0.4, y - ts * 0.6, ts * 0.8, ts * 0.7); c.fillStyle = '#d8303c'; c.fillRect(x - ts * 0.08, y - ts * 0.6, ts * 0.16, ts * 0.7); }
  else { try { _drawChar2D(c, NPC_LOOK(P3_SURV[E.who].look), x, y, ts, { t: R.t * 3, aim: Math.sin(R.t * 3) }); } catch (e) { /* */ } c.fillStyle = '#ffe46b'; c.font = '900 ' + Math.round(ts * 0.5) + 'px sans-serif'; c.textAlign = 'center'; c.fillText('SOS!', x, y - ts * 1.5 + Math.sin(R.t * 6) * 3); }
  const d = Math.hypot(E.x - p.x, E.y - p.y); if (d > 5) { const a = Math.atan2(E.y - p.y, E.x - p.x), ax = R.W / 2 + Math.cos(a) * 110, ay = R.H / 2 + Math.sin(a) * 110; c.translate(ax, ay); c.rotate(a); c.fillStyle = E.kind === 'drop' ? '#ffc531' : '#ff5a6a'; c.strokeStyle = '#160c2c'; c.lineWidth = 3; c.beginPath(); c.moveTo(18, 0); c.lineTo(-10, -12); c.lineTo(-4, 0); c.lineTo(-10, 12); c.closePath(); c.fill(); c.stroke(); }
  c.restore();
};
const _ddP3x = dealDamage;
dealDamage = function (t, amount, src, o) { if (G && G.p3 && t && t.p3ally) amount *= 0.5; return _ddP3x(t, amount, src, o); };
if (typeof dlgPortrait === 'function') { const _dpx = dlgPortrait; dlgPortrait = function (who) { const w = String(who); const s = P3_SURV.find((q) => w.includes(q.n)); if (s) return NPC_LOOK(s.look); return _dpx(who); }; }
