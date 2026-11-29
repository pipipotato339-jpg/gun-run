/* ===================== СЮЖЕТНІ БОЇ: БЕЗ ПОЩАДИ, З УХИЛОМ І ВТЕЧЕЮ ===================== */
/* Кнопки ПОЩАДА більше немає. Якщо суперника вислухати («ДІЯ») і ослабити, він здається сам.
   Нові механіки: 🌀 УХИЛ (перекат, під час якого кулі не влучають; ідеальний ухил заряджає супер)
   і 🏃 ВТЕКТИ (повертає в локацію, бій можна почати знову пізніше). */
const _stfHudPL = stfHud;
stfHud = function () {
  _stfHudPL();
  const bt = document.getElementById('stfBtns'); if (!bt || bt.dataset.pl) return; bt.dataset.pl = 1;
  const m = bt.querySelector('[data-stfa="mercy"]'); if (m) m.remove();
  const add = (k, c, label) => { const b = document.createElement('button'); b.className = 'btn ' + c + ' sm'; b.dataset.stfx = k; b.innerHTML = '<span class="lbl o2 fit">' + label + '</span>'; b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (k === 'flee') stFlee(); }, true); bt.appendChild(b); };
  add('flee', 'red', '🏃 ' + stTxt('ВТЕКТИ'));
};
/* суперник здається сам, коли вислухав і ослаб */
const _stfActPL = stfAction;
stfAction = function (k) {
  if (k === 'mercy') return;
  _stfActPL(k);
  if (k === 'act' && ACT.stfAct && !ACT.stfAct.pl) {
    const orig = ACT.stfAct;
    ACT.stfAct = function (i) { orig(i); const Fi = G && G.storyF; if (Fi && !Fi.over && !stMercyWhy(Fi)) { setTimeout(() => { if (G && G.storyF === Fi && !Fi.over) { toast('🤝 ' + stTxt(Fi.E.name) + ' ' + stTxt('опускає зброю й здається'), 'good'); stFightWon(true); } }, 700); } };
    ACT.stfAct.pl = true;
  }
};
const _whyPL = stMercyWhy;
stMercyWhy = function (Fi) { const w = _whyPL(Fi); return w ? w.replace('Пощада не діє.', 'Він не здасться.') : w; };
/* ---- 🏃 втеча ---- */
function stFlee() {
  const Fi = G && G.storyF; if (!Fi || Fi.over) return;
  const W = worldAt(ST.step);
  if (!W || Fi.id === 'bob') { toast(stTxt('Від цього бою не втечеш!'), 'bad'); Sound.play('warn'); return; }
  if (Fi.fleeT > 0) { toast(stTxt('Ще не можна тікати'), 'bad'); return; }
  Fi.over = true; ST.fight = null; Sound.play('swish');
  setBanner('ВТЕЧА!', 'info', 1.2);
  setTimeout(() => { stBackToStory(); ST.scene = null; ST.target = null; ST.inWorld = false; worldStart(W); toast(stTxt('Ти втік. Повернись, коли будеш готовий.'), ''); }, 700);
}
const _sbsPL = stStartBattle;
stStartBattle = function (id) { const r = _sbsPL(id); if (G && G.storyF) G.storyF.fleeT = 4; return r; };
/* ---- 🌀 ухил ---- */
function stLeapDodge() {
  if (!G || !stIsStory() || G.state !== 'play' || G.paused) return;
  const p = G.player; if (!p || p.dead || p.leap || p.stunT > 0) return;
  if ((p.dodgeCd || 0) > 0) return;
  let dx = Input.move ? Input.move.x : 0, dy = Input.move ? Input.move.y : 0;
  if (Math.hypot(dx, dy) < 0.2) { dx = Math.cos(p.facing || 0); dy = Math.sin(p.facing || 0); }
  const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
  let tx = p.x, ty = p.y; for (let d = 0.25; d <= 3.2; d += 0.25) { const x = p.x + dx * d, y = p.y + dy * d; const t = tAt(Math.floor(x), Math.floor(y)); if (t !== T_FLOOR && t !== T_BUSH) break; tx = x; ty = y; }
  if (Math.hypot(tx - p.x, ty - p.y) < 0.5) return;
  /* ідеальний ухил: ворожа куля зовсім поруч */
  const close = G.projs.some((q) => q.team !== p.team && dist2(q.x, q.y, p.x, p.y) < 1.7 * 1.7);
  startLeap(p, tx, ty, { flight: 0.26, splash: 0 }, 0);
  p.dodgeCd = 2.2; Sound.play('swish');
  burstFx(p.x, p.y, 10, '#7ff0ff', { smax: 2.5, life: 0.4 });
  if (close) { p.superC = Math.min(1, (p.superC || 0) + 0.3); heal(p, p.maxHp * 0.03, p); setBanner(stTxt('ІДЕАЛЬНО!'), 'good', 0.8); Sound.play('reward'); }
}
const _stepPL = stepPlay;
stepPlay = function (dt) {
  _stepPL(dt);
  if (!G || !stIsStory()) return;
  const p = G.player; if (p && p.dodgeCd > 0) p.dodgeCd -= dt;
  if (G.storyF && G.storyF.fleeT > 0) G.storyF.fleeT -= dt;
  const ob = document.getElementById('stDodge'); if (ob) ob.remove();
};
/* ухил прибрано */
(function () { const st = document.createElement('style'); st.textContent = '#stDodge{position:absolute;right:calc(var(--sr,0px) + 200px);bottom:calc(var(--sb,0px) + 150px);width:86px;height:86px;border-radius:50%;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0}#stDodge .lbl{font-size:34px;line-height:1}#stDodge small{font:900 13px/1 var(--font-body);color:#fff}'; document.head.appendChild(st); })();
