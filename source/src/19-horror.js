/* ===================== ПОЛІГОН: ВИБІР БОКУ ТА СЕКРЕТ «ШЕПОТУН» ===================== */
/* Таємна кімната в лівому верхньому куті полігону */
(function () {
  const m = MAPS.train.full;
  const row = (r, s) => { m[r] = s + m[r].slice(s.length); };
  row(0, '....#'); row(1, '....#'); row(2, '....#'); row(3, '#####');
})();
const HORROR_LOOK = { type: 'shepit', robe: '#120a1e', hood: '#1c1030', eye: '#ff2a3c', hand: '#d8d2e6' };
CHAR_DRAW.shepit = function (ctx, P) {
  const { C, L, t } = P;
  const sway = Math.sin(t * 1.7) * 0.04;
  ctx.save(); ctx.translate(sway, 0);
  ctx.beginPath(); ctx.moveTo(-0.34, 0); ctx.quadraticCurveTo(-0.3, -0.7, -0.17, -1.12); ctx.lineTo(0.17, -1.12); ctx.quadraticCurveTo(0.3, -0.7, 0.34, 0);
  for (let i = 0; i < 5; i++) ctx.lineTo(0.34 - (i + 0.5) * 0.136, i % 2 ? 0 : -0.07);
  ctx.closePath(); fs(ctx, C(L.robe));
  ctx.lineWidth = 0.035;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 0.2, -0.85); ctx.quadraticCurveTo(s * 0.42, -0.5, s * 0.36, -0.12); ctx.stroke(); for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(s * 0.36, -0.12); ctx.lineTo(s * (0.38 + k * 0.03), -0.02); ctx.strokeStyle = C(L.hand); ctx.stroke(); ctx.strokeStyle = INK; } }
  ctx.lineWidth = 0.05;
  ctx.beginPath(); ctx.ellipse(0, -1.2, 0.22, 0.27, 0, 0, TAU); fs(ctx, C(L.hood));
  ctx.beginPath(); ctx.ellipse(0, -1.16, 0.13, 0.17, 0, 0, TAU); ctx.fillStyle = '#05020a'; ctx.fill();
  const gl = 0.6 + 0.4 * Math.sin(t * 9) ** 2;
  ctx.fillStyle = rgba(L.eye, 0.35 * gl); circPath(ctx, -0.05, -1.18, 0.07); ctx.fill(); circPath(ctx, 0.05, -1.18, 0.07); ctx.fill();
  ctx.fillStyle = L.eye; circPath(ctx, -0.05, -1.18, 0.025); ctx.fill(); circPath(ctx, 0.05, -1.18, 0.025); ctx.fill();
  ctx.restore();
};
MODEL3.shepit = (L) => [
  P3('cone', L.robe, [0, 0.55, 0], [0.32, 0.55, 0.3]),
  P3('sph', L.hood, [0, 1.18, 0], [0.22, 0.26, 0.22]), P3('sph', '#05020a', [0, 1.15, 0.12], [0.13, 0.16, 0.08], { ol: 0 }),
  P3('sph', L.eye, [-0.05, 1.17, 0.2], [0.025, 0.025, 0.02], { em: 1, ol: 0 }), P3('sph', L.eye, [0.05, 1.17, 0.2], [0.025, 0.025, 0.02], { em: 1, ol: 0 }),
  P3('cyl', L.robe, [-0.3, 0.6, 0.05], [0.03, 0.32, 0.03], { r: [0.2, 0, 0.25] }), P3('cyl', L.robe, [0.3, 0.6, 0.05], [0.03, 0.32, 0.03], { r: [0.2, 0, -0.25] }),
  P3('sph', L.hand, [-0.38, 0.3, 0.12], [0.05, 0.07, 0.04]), P3('sph', L.hand, [0.38, 0.3, 0.12], [0.05, 0.07, 0.04]),
];

/* ---- вибір боку перед тренуванням ---- */
ACT.training = function () {
  openModal({ title: 'Полігон', body: '<p>На якому боці арени хочеш тренуватися?</p>', actions: [
    { label: 'Знизу', c: 'blue', act: 'trainGo', arg: 'bottom' }, { label: 'Згори', c: 'red', act: 'trainGo', arg: 'top' },
  ] });
};
ACT.trainGo = function (side) { closeModal(); S.trainSide = side === 'top' ? 'top' : 'bottom'; UI.launch('training', false); };
const _launchT = UI.launch;
UI.launch = function (mode, ranked) {
  if (mode === 'training' && !this._trainAsked && !S.trainSide) { S.trainSide = 'bottom'; }
  return _launchT.call(this, mode, ranked);
};

/* ---- налаштування полігону після старту ---- */
const _startMatchH = startMatch;
startMatch = function (cfg) {
  const r = _startMatchH(cfg);
  if (G && G.modeId === 'training') {
    const p = G.player;
    if (S.trainSide === 'top') { p.y = 1.5 + 4; p.x = G.w - 3.5; p.spawn = { x: p.x, y: p.y }; G.cam.x = p.x; G.cam.y = p.y; }
    const h = makeFighter(DUMMY_DEF, { name: '???', level: 1, team: 1, x: 1.6, y: 1.2, dummy: { kind: 'horror' } });
    h.look = Object.assign({}, HORROR_LOOK); h.horror = true; h.invisT = 1e9; h.maxHp = h.hp = 999999;
    G.fighters.push(h);
    G.horror = { f: h, open: false, near: 0, hinted: false, scared: false };
  }
  return r;
};
const _dealDamageH = dealDamage;
dealDamage = function (t, amount, src, o) { if (t && t.horror) return 0; return _dealDamageH(t, amount, src, o); };
const _updateDummyH = updateDummy;
updateDummy = function (f, dt) {
  if (!f.horror) return _updateDummyH(f, dt);
  const H = G.horror, p = G.player; f.moveX = 0; f.moveY = 0;
  if (!H || !H.open || H.scared || !p || p.dead) return;
  const d = dist(f.x, f.y, p.x, p.y);
  f.facing = Math.atan2(p.y - f.y, p.x - f.x);
  if (d < 7) { const sp = 1.2 * dt; moveCollide(f, ((p.x - f.x) / d) * sp, ((p.y - f.y) / d) * sp); }
};
const _updateMatchH = updateMatch;
updateMatch = function (dt) {
  _updateMatchH(dt);
  if (!G || G.modeId !== 'training' || !G.horror || G.paused) return;
  const H = G.horror, p = G.player; if (!p || p.dead) return;
  if (!H.open) {
    const d = dist(p.x, p.y, 4.5, 1.5);
    if (d < 1.25) {
      if (!H.hinted) { H.hinted = true; toast('Ця стіна звучить порожньо… Постій біля неї', ''); }
      H.near += dt;
      if (H.near > 1.3) {
        H.open = true; G.tiles[1 * G.w + 4] = T_FLOOR; G.mapVer++; G.rubble.push({ x: 4, y: 1, s: 0.5 });
        burstFx(4.5, 1.5, 14, '#5a4a6a', { smax: 3, life: 0.6 }); Sound.play('break', 0.9); shake(0.4, 4.5, 1.5);
        H.f.invisT = 0; setBanner('ЩО ЦЕ?..', 'bad', 1.6); Sound.play('deny', 1);
      }
    } else H.near = Math.max(0, H.near - dt);
  } else if (!H.scared && dist(p.x, p.y, H.f.x, H.f.y) < 1.6) {
    H.scared = true; horrorScare();
  }
};
function horrorScare() {
  const H = G.horror;
  const ov = document.createElement('div'); ov.id = 'scare';
  const cv = document.createElement('canvas'); cv.width = 600; cv.height = 600; ov.appendChild(cv);
  document.getElementById('stage').appendChild(ov);
  const c = cv.getContext('2d'); const t0 = performance.now();
  try { Sound.play('boom', 1); Sound.play('die', 1); } catch (e) { /* */ }
  vibrate([80, 40, 160]);
  shake(1.2, G.player.x, G.player.y);
  const draw = () => {
    const k = (performance.now() - t0) / 1000;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 600, 600);
    const s = 340 + Math.min(1, k * 6) * 120 + Math.sin(k * 60) * 6;
    _drawChar2D(c, HORROR_LOOK, 300 + Math.sin(k * 47) * 8, 300 + s * 1.05, s, { t: k * 3, aim: Math.PI / 2, noShadow: true, flat: true });
    if (k < 1.4) requestAnimationFrame(draw);
  };
  draw();
  setTimeout(() => {
    ov.classList.add('out'); setTimeout(() => ov.remove(), 600);
    if (H && H.f) { H.f.hp = 0; H.f.dead = true; H.f.invisT = 1e9; H.f.respawnT = 1e9; }
    if (!S.horrorFound) {
      S.horrorFound = true; saveSoon();
      showRewards(grant({ gems: 50 }), 'Ти знайшов Шепотуна!');
    } else toast('Шепотун зник… поки що', 'bad');
  }, 1300);
}
(function () { const p = document.createElement('style'); p.textContent = '#scare{position:absolute;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,#3a0008 0%,#000 75%);animation:scareIn .08s steps(2) 4}#scare canvas{width:auto;height:100%;max-height:720px;image-rendering:auto}#scare.out{opacity:0;transition:opacity .6s}@keyframes scareIn{50%{background:#fff}}'; document.head.appendChild(p); })();
