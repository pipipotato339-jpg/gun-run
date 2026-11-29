/* ===================== НАВЧАННЯ: 7 КРОКІВ НА ПОЛІГОНІ ===================== */
/* Новий гравець проходить коротке навчання: рух, постріл, прицілювання, перемога над манекеном, суперудар, кущі, емоція.
   Велика стрілка показує, куди натискати. Наприкінці — нагорода. Навчання можна пройти ще раз з меню. */
const TUT_STEPS = [
  { t: 'Рухайся! Тягни лівий джойстик або тисни WASD', el: 'cMove', ok: (T, p) => Math.hypot(p.x - T.x0, p.y - T.y0) > 3 },
  { t: 'Стріляй! Коротко натисни червону кнопку — постріл полетить у найближчу ціль', el: 'cAtk', ok: (T) => T.shots >= 2 },
  { t: 'Цілься сам! Затисни червону кнопку й тягни в потрібний бік, потім відпусти', el: 'cAtk', ok: (T) => T.aimed && T.shots >= 3 },
  { t: 'Збий манекен! Стріляй, поки в нього не закінчиться здоров’я', el: null, ok: (T) => T.kill },
  { t: 'Суперудар заряджено! Натисни жовту кнопку', el: 'cSup', on: (p) => { p.superC = 1; }, ok: (T) => T.sup },
  { t: 'Сховайся в кущах — у них тебе не видно суперникам', el: null, ok: (T, p) => p.inBush },
  { t: 'Покажи емоцію! Натисни жовту круглу кнопку вгорі праворуч', el: 'hud-emote', ok: (T, p) => p.emote && p.emoteT > 0 },
];
function tutStart() {
  closeModal(); G = null;
  startMatch({ modeId: 'training', mapId: 'train', brawler: S.sel, skin: S.b[S.sel].skin, level: S.b[S.sel].lvl, gad: S.b[S.sel].gad, star: S.b[S.sel].star, hyp: S.b[S.sel].hyp, friends: [], skill: 0.5, ranked: false });
  resetInput(); UI.enterBattle();
  for (const f of G.fighters) if (f.dummy && f.dummy.kind === 'shoot') f.dummy.kind = 'static';
  G.tut = { i: -1, x0: G.player.x, y0: G.player.y, shots: 0, aimed: false, kill: false, sup: false, t: 0 };
  tutNext();
}
function tutNext() {
  const T = G && G.tut; if (!T) return; T.i++; T.t = 0; const p = G.player;
  if (T.i >= TUT_STEPS.length) { tutDone(); return; }
  if (T.i > 0) { Sound.play('reward'); burstFx(p.x, p.y, 20, '#ffe46b', { smax: 4, life: 0.6 }); }
  const st = TUT_STEPS[T.i]; if (st.on) st.on(p); T.x0 = p.x; T.y0 = p.y;
  tutUi();
}
function tutUi() {
  const T = G && G.tut; if (!T || !HUD.el) return; let el = document.getElementById('tutBox');
  if (!el) { el = document.createElement('div'); el.id = 'tutBox'; HUD.el.appendChild(el); }
  const st = TUT_STEPS[T.i]; if (!st) { el.remove(); return; }
  el.innerHTML = '<div class="tut-card"><div class="tut-n o2">' + 'Навчання' + ' ' + (T.i + 1) + '/' + TUT_STEPS.length + '</div><div class="tut-t o2">' + st.t + '</div><div class="tut-dots">' + TUT_STEPS.map((_, i) => '<i class="' + (i < T.i ? 'done' : i === T.i ? 'on' : '') + '"></i>').join('') + '</div><button class="tut-skip" data-tutskip="1">' + 'Пропустити' + '</button></div><div class="tut-arrow"></div>';
  el.querySelector('[data-tutskip]').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); tutDone(true); });
  tutArrow();
}
function tutArrow() {
  const T = G && G.tut, el = document.getElementById('tutBox'); if (!T || !el) return; const a = el.querySelector('.tut-arrow'), st = TUT_STEPS[T.i]; if (!a || !st) return;
  const tgt = st.el ? (document.getElementById(st.el) || document.querySelector('.' + st.el)) : null;
  if (!tgt) { a.style.display = 'none'; return; }
  const r = tgt.getBoundingClientRect(), hr = HUD.el.getBoundingClientRect(), k = hr.width / HUD.el.offsetWidth || 1;
  a.style.display = ''; a.style.left = ((r.left + r.width / 2 - hr.left) / k) + 'px'; a.style.top = ((r.top - hr.top) / k - 20) + 'px';
}
function tutDone(skipped) {
  const el = document.getElementById('tutBox'); if (el) el.remove(); if (!G) return; G.tut = null;
  const first = !S.tutDone; S.tutDone = 1; saveSoon();
  if (skipped) { toast('Навчання можна пройти будь-коли в меню ⋮', ''); return; }
  Sound.play('win'); setBanner('НАВЧАННЯ ПРОЙДЕНО!', 'go', 2);
  setTimeout(() => {
    if (first) grant({ coins: 200, gems: 10 });
    openModal({ title: '🎓 ' + 'Ти готовий!', body: '<p>' + 'Ти знаєш усе, щоб перемагати. Натисни «ГРАТИ», щоб битися з живими гравцями, або «Боти», щоб потренуватися.' + '</p>' + (first ? '<p class="o2" style="color:#ffe46b">' + 'Нагорода: 200 монет і 10 самоцвітів' + '</p>' : ''), actions: [{ label: 'Ще потренуюсь', c: 'dark', act: 'closeModal' }, { label: 'У лобі', c: 'yellow', act: 'tutLobby' }] });
  }, 1400);
}
ACT.tutLobby = function () { closeModal(); UI.exitBattle(false); };
ACT.tutorial = function () { if (typeof ACT.menuClose === 'function') ACT.menuClose(); tutStart(); };
/* відстеження дій */
const _uaTUT = useAttack; useAttack = function (f, ang, d) { const r = _uaTUT(f, ang, d); if (r !== false && f && f.isPlayer && G && G.tut) { G.tut.shots++; if (Input.aim && Input.aim.active && Input.aim.kind !== 'super') G.tut.aimed = true; } return r; };
const _usTUT = useSuper; useSuper = function (f, ang, d) { const r = _usTUT(f, ang, d); if (r !== false && f && f.isPlayer && G && G.tut) G.tut.sup = true; return r; };
const _killTUT = kill; kill = function (t, src) { const r = _killTUT(t, src); if (G && G.tut && t && t.dummy) G.tut.kill = true; return r; };
const _stTUT = stepPlay;
stepPlay = function (dt) {
  _stTUT(dt); const T = G && G.tut; if (!T || !G.player) return;
  if (Input.aim && Input.aim.active && Input.aim.kind !== 'super' && (Input.aim.mag || 0) > 0.3) T.aimDrag = true; if (T.aimDrag) T.aimed = true;
  T.t += dt; const st = TUT_STEPS[T.i]; if (st && T.t > 0.6 && st.ok(T, G.player)) { tutNext(); return; }
  if (Math.floor(T.t * 4) !== Math.floor((T.t - dt) * 4)) tutArrow();
};
/* пропозиція навчання новачкам і пункт у меню */
setInterval(() => {
  if (S.tutDone || S.tutAsked || G || UI.cur !== 'lobby' || modalOpen() || !S.stats || S.stats.m > 3) return;
  S.tutAsked = 1; saveSoon();
  openModal({ title: '🎓 ' + 'Привіт! Ти тут уперше?', body: '<p>' + 'Пройди коротке навчання: 2 хвилини — і ти знатимеш, як рухатися, стріляти й ховатися.' + '</p>', actions: [{ label: 'Пізніше', c: 'dark', act: 'closeModal' }, { label: 'Почати навчання', c: 'yellow', act: 'tutorial' }] });
}, 2500);
const _menuTUT = ACT.menu;
ACT.menu = function () { const r = _menuTUT.apply(this, arguments); const p = document.querySelector('#sideMenu .sm-panel'); if (p && !p.querySelector('[data-act=tutorial]')) { p.insertAdjacentHTML('beforeend', '<button class="sm-it" data-act="tutorial">' + ico('info') + '<span class="lbl o2 fit">' + 'Навчання' + '</span></button>'); fitAll(p); } return r; };
(function () { const st = document.createElement('style'); st.textContent = '#tutBox{position:absolute;inset:0;pointer-events:none;z-index:20}.tut-card{position:absolute;left:50%;top:calc(var(--st,0px) + 78px);transform:translateX(-50%);max-width:min(620px,70%);background:rgba(16,8,40,.9);border:4px solid #ffc531;border-radius:18px;padding:10px 16px 12px;text-align:center;animation:popIn .25s ease;pointer-events:auto}.tut-n{font:900 13px/1 var(--font-body);color:#ffc531;text-transform:uppercase;letter-spacing:.05em}.tut-t{font:900 20px/1.2 var(--font-display);color:#fff;margin-top:4px}.tut-dots{display:flex;gap:5px;justify-content:center;margin-top:8px}.tut-dots i{width:12px;height:12px;border-radius:50%;background:rgba(255,255,255,.2);border:2px solid #160c2c}.tut-dots i.done{background:#2fe08f}.tut-dots i.on{background:#ffc531}' +
  '.tut-skip{position:absolute;right:-10px;top:-14px;background:#3a2a6a;color:#cfc3f5;border:3px solid #160c2c;border-radius:10px;font:800 11px/1 var(--font-body);padding:5px 8px}.tut-arrow{position:absolute;width:0;height:0;transform:translate(-50%,-100%);animation:tutB .7s ease-in-out infinite}.tut-arrow::before{content:"";position:absolute;left:-22px;top:-58px;width:44px;height:58px;background:#ffe46b;clip-path:polygon(30% 0,70% 0,70% 55%,100% 55%,50% 100%,0 55%,30% 55%);filter:drop-shadow(0 0 0 #160c2c) drop-shadow(3px 3px 0 #160c2c)}@keyframes tutB{50%{transform:translate(-50%,calc(-100% - 14px))}}'; document.head.appendChild(st); })();
