/* ===================== ДИКИЙ СВІТ: ЗАХОДЬ У ВЛАСНІ БУДИНКИ ===================== */
/* Підходиш до свого будинку (розділ «Житло» або «Чудеса») — з’являється кнопка «Увійти». Усередині — кімната:
   що кращий будинок, то більша й гарніша. Меблі, які ти поставив поруч із будинком, стоять усередині. Там можна відпочити. */
const _stepHI = stepPlay;
stepPlay = function (dt) {
  _stepHI(dt);
  const I = G && G.isl; if (!I || !G.player || G.player.dead) return; const p = G.player;
  let best = null, bd = 1.9; for (const z of G.zones) { const d = z.bld && W100[z.bld]; if (!d || (d.cat.k !== 'home' && d.cat.k !== 'wonder')) continue; const dd = Math.hypot(p.x - z.x, p.y - (z.y + 0.6)); if (dd < bd) { bd = dd; best = z; } }
  if (best !== I.nearHome) { I.nearHome = best; isHud(); }
};
function hiFurn(z) { const out = []; for (const q of G.zones) { const d = q.bld && W100[q.bld]; if (d && d.cat.k === 'furn' && Math.hypot(q.x - z.x, q.y - z.y) < 7) out.push(d); } return out; }
function hiDraw(c, d, furn, t) {
  const W = 560, H = 260, K = '#160c2c', tier = d.cat.k === 'wonder' ? 9 : d.t;
  const wall = ['#c9a87a', '#b89a78', '#e8d8b8', '#d8c8a8', '#c8d0e0', '#e8dcf0', '#fff3d0', '#ffe0e8', '#d8c0f0', '#fff3b0'][tier], floor = ['#8a6a4a', '#7a5a3a', '#a8764a', '#b06a22', '#9aa6bb', '#c9a05a', '#8a4a12', '#e8e4d8', '#4a3a6a', '#f4f4f4'][tier];
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.lineJoin = 'round'; c.strokeStyle = K; c.lineWidth = 3;
  c.fillStyle = wall; c.fillRect(0, 0, W, 170);
  if (tier >= 3) { c.fillStyle = 'rgba(0,0,0,0.05)'; for (let x = 0; x < W; x += 28) c.fillRect(x, 0, 14, 170); }
  if (tier >= 6) { c.fillStyle = '#c9a05a'; c.fillRect(0, 150, W, 20); c.strokeRect(-2, 150, W + 4, 20); }
  c.fillStyle = floor; c.fillRect(0, 170, W, 90); c.strokeStyle = 'rgba(0,0,0,0.18)'; c.lineWidth = 2; for (let x = 0; x < W; x += 46) { c.beginPath(); c.moveTo(x, 170); c.lineTo(x - 30, 260); c.stroke(); } c.strokeStyle = K; c.lineWidth = 3;
  if (tier >= 5) { c.fillStyle = tier >= 8 ? '#8a1a3a' : '#d8303c'; c.beginPath(); c.ellipse(W / 2, 220, 150, 26, 0, 0, 6.2832); c.fill(); c.stroke(); c.strokeStyle = '#ffc531'; c.beginPath(); c.ellipse(W / 2, 220, 130, 20, 0, 0, 6.2832); c.stroke(); c.strokeStyle = K; }
  /* вікно з небом, що змінюється */
  const wx = 60, wy = 26, ww = 110, wh = 90; const day = 0.5 + 0.5 * Math.sin(t * 0.2); const sky = c.createLinearGradient(0, wy, 0, wy + wh); sky.addColorStop(0, day > 0.3 ? '#6ab8ff' : '#0a1a3a'); sky.addColorStop(1, day > 0.3 ? '#ffe0b0' : '#3a2a6a'); c.fillStyle = sky; c.fillRect(wx, wy, ww, wh);
  c.fillStyle = '#5aa04a'; c.fillRect(wx, wy + wh - 22, ww, 22); c.fillStyle = '#3a8a3a'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(wx + 14 + i * 28, wy + wh - 22, 12, Math.PI, 0); c.fill(); }
  c.fillStyle = '#fff6c2'; c.beginPath(); c.arc(wx + ww * 0.75, wy + 22, 10, 0, 6.2832); c.fill();
  c.lineWidth = 6; c.strokeRect(wx, wy, ww, wh); c.beginPath(); c.moveTo(wx + ww / 2, wy); c.lineTo(wx + ww / 2, wy + wh); c.moveTo(wx, wy + wh / 2); c.lineTo(wx + ww, wy + wh / 2); c.stroke(); c.lineWidth = 3;
  if (tier >= 2) { c.fillStyle = '#d8303c'; c.fillRect(wx - 16, wy - 8, 16, wh + 16); c.fillRect(wx + ww, wy - 8, 16, wh + 16); c.strokeRect(wx - 16, wy - 8, 16, wh + 16); c.strokeRect(wx + ww, wy - 8, 16, wh + 16); }
  /* картина / люстра */
  if (tier >= 1) { c.fillStyle = '#ffc531'; c.fillRect(240, 34, 80, 58); c.strokeRect(240, 34, 80, 58); c.fillStyle = '#38b6ff'; c.fillRect(248, 42, 64, 42); c.fillStyle = '#2fe08f'; c.beginPath(); c.moveTo(248, 84); c.lineTo(272, 56); c.lineTo(292, 74); c.lineTo(312, 60); c.lineTo(312, 84); c.closePath(); c.fill(); }
  if (tier >= 4) { c.beginPath(); c.moveTo(W / 2 + 60, 0); c.lineTo(W / 2 + 60, 22); c.stroke(); c.fillStyle = '#ffc531'; c.beginPath(); c.moveTo(W / 2 + 36, 22); c.lineTo(W / 2 + 84, 22); c.lineTo(W / 2 + 72, 40); c.lineTo(W / 2 + 48, 40); c.closePath(); c.fill(); c.stroke(); const g = c.createRadialGradient(W / 2 + 60, 44, 0, W / 2 + 60, 44, 90); g.addColorStop(0, 'rgba(255,228,107,0.35)'); g.addColorStop(1, 'rgba(255,228,107,0)'); c.fillStyle = g; c.fillRect(W / 2 - 40, 0, 200, 160); }
  /* двері */
  c.fillStyle = '#8a4a12'; c.fillRect(W - 90, 70, 60, 100); c.strokeRect(W - 90, 70, 60, 100); c.fillStyle = '#ffc531'; c.beginPath(); c.arc(W - 42, 124, 5, 0, 6.2832); c.fill(); c.stroke();
  /* меблі: поставлені поруч + ліжко за замовчуванням */
  const list = furn.length ? furn.slice(0, 7) : [W100.x_furn2, W100.x_furn0];
  const xs = list.map((q, i) => 40 + i * (440 / Math.max(1, list.length)));
  list.forEach((q, i) => { const s = 120; c.drawImage(w100Sprite(q, true), xs[i], 248 - s, s, s); });
  /* господар */
  try { const p = G.player; _drawChar2D(c, p.look, W / 2 + 40 + Math.sin(t * 0.7) * 60, 236, 70, { t, aim: Math.cos(t * 0.7) > 0 ? 0.2 : Math.PI - 0.2, moving: true, walk: t * 8, noShadow: false }); } catch (e) { /* */ }
}
ACT.hiEnter = function () {
  const I = G && G.isl, z = I && I.nearHome; if (!z) return; const d = W100[z.bld]; G.paused = true; const furn = hiFurn(z);
  openModal({ title: '🏠 ' + d.name, cls: 'wide', body: '<canvas id="hiCv" width="560" height="260" style="width:100%;border-radius:12px;border:3px solid #160c2c"></canvas><p class="muted" style="margin:6px 0">' + (furn.length ? 'Меблі, що стоять біля будинку, тепер усередині' + ': ' + furn.length : 'Порада: постав меблі з каталогу поруч із будинком — і вони з’являться всередині.') + '</p>',
    onClose: () => { if (G) G.paused = false; }, actions: [{ label: '💚 ' + 'Відпочити', c: 'green', act: 'hiRest' }, { label: 'Вийти', c: 'blue', act: 'closeModal' }] });
  const t0 = performance.now(); const loop = () => { const cv = document.getElementById('hiCv'); if (!cv) return; try { hiDraw(cv.getContext('2d'), d, furn, (performance.now() - t0) / 1000); } catch (e) { /* */ } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
};
ACT.hiRest = function () { const p = G && G.player; if (!p) return; p.hp = p.maxHp; Sound.play('bloom'); toast('💚 ' + 'Ти відпочив удома. Здоров’я повне!', 'good'); closeModal(); };
const _isHudHI = isHud;
isHud = function () {
  _isHudHI(); const I = G && G.isl, el = document.getElementById('isleUI'); if (!I || !el) return; const bt = el.querySelector('.is-btns'); if (!bt) return;
  const have = bt.querySelector('[data-isa=hiEnter]');
  if (I.nearHome && !have) bt.insertAdjacentHTML('afterbegin', '<button class="wbtn w1-x hi-go" data-isa="hiEnter"><img src="' + w100Url(W100[I.nearHome.bld]) + '"><small>' + 'Увійти' + '</small></button>');
  else if (!I.nearHome && have) have.remove();
};
(function () { const st = document.createElement('style'); st.textContent = '.wbtn.hi-go{background:linear-gradient(#ffe46b,#ff9a14)!important;animation:sdP 1s ease-in-out infinite}'; document.head.appendChild(st); })();
