/* ===================== ФІНАЛЬНИЙ БОС ЧАСТИНИ 2: «???» — ДУШІ, СЕРЦЕ Й РАМКА ===================== */
/* Бій як у старих покрокових іграх: тиснеш «БИТИ» в такт смужці, потім ухиляєшся сердечком у рамці.
   Ні «ДІЇ», ні пощади. Спочатку допомагають бійці, потім чудовисько їх ковтає. Хто це — дізнаєшся в кінці. */
ST_MUS.st_p2rock = { bpm: 176, root: 40, boss: true, ch: [[0, 7, 12], [-2, 5, 10], [3, 10, 15], [5, 12, 17], [0, 7, 12], [7, 14, 19], [3, 10, 15], [-2, 5, 10]],
  mel: [[0, 24, 1], [1, 27, 1], [2, 24, 1], [3, 22, 1], [4, 24, 2], [6, 31, 2], [8, 29, 1], [9, 27, 1], [10, 24, 2], [12, 22, 2], [14, 19, 2], [0, 31, 2], [2, 34, 2], [4, 31, 1], [5, 29, 1], [6, 27, 2], [8, 24, 4], [12, 36, 4]] };
const _noteRock = stMusNote;
stMusNote = function (S0, M, step, t, sd) {
  _noteRock(S0, M, step, t, sd);
  if (M !== ST_MUS.st_p2rock) return;
  const d = S0.mus, delay = Math.max(0, t - S0.ctx.currentTime), s = step % 16, bar = Math.floor(step / 16), ch = M.ch[bar % M.ch.length];
  /* «гітара»: квінти на кожну восьму, хай-хет на кожну шістнадцяту */
  if (s % 2 === 0) for (const n of [ch[0], ch[1]]) S0.tone(S0.midi(M.root + 12 + n), sd * 1.8, { type: 'sawtooth', vol: 0.035, dest: d, delay });
  S0.noise(0.03, { ft: 'highpass', f: 7000, vol: s % 4 === 2 ? 0.07 : 0.035, dest: d, delay });
  if (s === 0 || s === 8 || s === 10) S0.tone(150, 0.12, { type: 'sine', vol: 0.35, to: 45, dest: d, delay });
  if (s === 4 || s === 12) S0.noise(0.14, { ft: 'bandpass', f: 1500, vol: 0.16, dest: d, delay, q: 0.6 });
};
/* чудовисько: власний малюнок, не схожий ні на кого */
CHAR_DRAW.p2mon = function (ctx, P) {
  const t = P.t, k = ST.B ? 1 - ST.B.hp / ST.B.max : 0;
  ctx.save(); ctx.translate(0, 0.42); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const INKc = '#0a0610', FLESH = '#cfc4b8', DARK = '#2a1e2e', BONE = '#efe6d8';
  /* щупальця й кабелі за спиною */
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI + (i + 0.5) * Math.PI / 10, L = 2.2 + (i % 3) * 0.3, w = Math.sin(t * 1.3 + i) * 0.25;
    const x1 = Math.cos(a) * L * 0.5 + w, y1 = -0.55 + Math.sin(a) * L * 0.45, x2 = Math.cos(a + w * 0.3) * L, y2 = -0.55 + Math.sin(a) * L * 0.75 + w * 0.2;
    for (const [col, lw] of [[INKc, 0.16], [i % 2 ? '#3a2a44' : '#4a3a52', 0.11]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(0, -0.5); ctx.quadraticCurveTo(x1, y1, x2, y2); ctx.stroke(); }
    ctx.fillStyle = '#ff2a3c'; circPath(ctx, x2, y2, 0.025); ctx.fill();
  }
  /* грудна клітка */
  ctx.fillStyle = DARK; ctx.beginPath(); ctx.ellipse(0, 0.2, 0.62, 0.6, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = INKc; ctx.lineWidth = 0.03; ctx.stroke();
  ctx.strokeStyle = BONE; ctx.lineWidth = 0.045;
  for (let r = 0; r < 5; r++) { const y = -0.12 + r * 0.13, w = 0.5 - r * 0.04; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.quadraticCurveTo(s * w, y - 0.06, s * w * 0.95, y + 0.1); ctx.stroke(); } }
  ctx.lineWidth = 0.06; ctx.beginPath(); ctx.moveTo(0, -0.2); ctx.lineTo(0, 0.55); ctx.stroke();
  const heart = (0.07 + Math.abs(Math.sin(t * 4)) * 0.03) * (ST.B && ST.B.pi >= 3 ? 2.4 : 1); ctx.fillStyle = '#ff2a3c'; circPath(ctx, 0.08, 0.15, heart); ctx.fill();
  /* величезні руки з довгими пальцями */
  for (const s of [-1, 1]) {
    if (ST.B && ST.B.parts && ((s < 0 && ST.B.pi >= 1) || (s > 0 && ST.B.pi >= 2))) { ctx.fillStyle = '#6a0a1a'; ctx.strokeStyle = INKc; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.ellipse(s * 0.62, -0.2, 0.12, 0.09, 0, 0, TAU); ctx.fill(); ctx.stroke(); continue; }
    const sw = Math.sin(t * 1.1 + (s > 0 ? 1.7 : 0)), sx = s * 0.55, sy = -0.2, ex = s * (1.45 + sw * 0.06), ey = -0.75 + sw * 0.08, wx = s * (1.75 + sw * 0.05), wy = 0.35 + Math.cos(t * 1.3 + s) * 0.06;
    for (const [col, lw] of [[INKc, 0.26], [FLESH, 0.19]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(wx, wy); ctx.stroke(); }
    ctx.strokeStyle = '#8a7a80'; ctx.lineWidth = 0.02; for (let v = 0; v < 3; v++) { ctx.beginPath(); ctx.moveTo(sx + (ex - sx) * 0.2, sy + (ey - sy) * 0.2 + v * 0.03); ctx.quadraticCurveTo(sx + (ex - sx) * 0.5 + 0.05, sy + (ey - sy) * 0.5, ex, ey + v * 0.02); ctx.stroke(); }
    ctx.fillStyle = BONE; for (const [px, py] of [[ex, ey], [sx + (ex - sx) * 0.5, sy + (ey - sy) * 0.5 - 0.1]]) { ctx.beginPath(); ctx.moveTo(px - 0.05, py); ctx.lineTo(px, py - 0.16); ctx.lineTo(px + 0.05, py); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = FLESH; ctx.strokeStyle = INKc; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.ellipse(wx, wy + 0.06, 0.15, 0.12, 0, 0, TAU); ctx.fill(); ctx.stroke();
    for (let f = 0; f < 4; f++) {
      const fa = Math.PI / 2 + s * (-0.5 + f * 0.33) + Math.sin(t * 2 + f) * 0.06, fl = 0.34 + (f === 1 || f === 2 ? 0.08 : 0);
      const mx = wx + Math.cos(fa) * fl * 0.55, my = wy + 0.08 + Math.sin(fa) * fl * 0.55, tx = wx + Math.cos(fa + s * 0.25) * fl, ty = wy + 0.08 + Math.sin(fa + s * 0.25) * fl;
      for (const [col, lw] of [[INKc, 0.07], [FLESH, 0.045]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(wx, wy + 0.08); ctx.lineTo(mx, my); ctx.lineTo(tx, ty); ctx.stroke(); }
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(tx - 0.02, ty); ctx.lineTo(tx + Math.cos(fa) * 0.1, ty + Math.sin(fa) * 0.1); ctx.lineTo(tx + 0.02, ty); ctx.closePath(); ctx.fill();
    }
  }
  /* голова-череп */
  const hy = -0.72, bob = Math.sin(t * 1.6) * 0.02;
  ctx.save(); ctx.translate(0, bob);
  ctx.fillStyle = FLESH; ctx.strokeStyle = INKc; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(-0.42, hy - 0.1); ctx.quadraticCurveTo(-0.46, hy - 0.62, 0, hy - 0.66); ctx.quadraticCurveTo(0.46, hy - 0.62, 0.42, hy - 0.1); ctx.quadraticCurveTo(0.4, hy + 0.3, 0, hy + 0.36); ctx.quadraticCurveTo(-0.4, hy + 0.3, -0.42, hy - 0.1); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(42,30,46,0.25)'; ctx.beginPath(); ctx.ellipse(-0.25, hy - 0.05, 0.1, 0.06, 0.4, 0, TAU); ctx.ellipse(0.25, hy - 0.05, 0.1, 0.06, -0.4, 0, TAU); ctx.fill();
  /* розколота жовта каска */
  ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(-0.38, hy - 0.42); ctx.quadraticCurveTo(0, hy - 0.86, 0.38, hy - 0.42); ctx.lineTo(0.3, hy - 0.4); ctx.lineTo(0.12, hy - 0.5); ctx.lineTo(0.02, hy - 0.42); ctx.lineTo(-0.1, hy - 0.52); ctx.lineTo(-0.38, hy - 0.42); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#8a6a10'; ctx.lineWidth = 0.015; ctx.beginPath(); ctx.moveTo(-0.05, hy - 0.72); ctx.lineTo(0.02, hy - 0.6); ctx.lineTo(-0.04, hy - 0.52); ctx.stroke();
  /* тріщини на обличчі */
  ctx.strokeStyle = '#6a5a60'; ctx.lineWidth = 0.012; ctx.beginPath(); ctx.moveTo(0.3, hy - 0.4); ctx.lineTo(0.22, hy - 0.28); ctx.lineTo(0.27, hy - 0.18); ctx.moveTo(-0.33, hy - 0.2); ctx.lineTo(-0.25, hy - 0.3); ctx.stroke();
  /* очі */
  const bl = Math.sin(t * 1.3) > 0.95 ? 0.12 : 1;
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(-0.17, hy - 0.22, 0.11, 0.1 * bl, -0.15, 0, TAU); ctx.fill(); ctx.strokeStyle = INKc; ctx.lineWidth = 0.02; ctx.stroke();
  ctx.fillStyle = '#ff2a3c'; circPath(ctx, -0.17 + Math.sin(t * 0.9) * 0.03, hy - 0.22, 0.05 * bl); ctx.fill(); ctx.fillStyle = INKc; circPath(ctx, -0.17 + Math.sin(t * 0.9) * 0.03, hy - 0.22, 0.022 * bl); ctx.fill();
  ctx.fillStyle = INKc; ctx.beginPath(); ctx.ellipse(0.18, hy - 0.24, 0.09, 0.11, 0.2, 0, TAU); ctx.fill(); ctx.fillStyle = '#ff2a3c'; circPath(ctx, 0.18, hy - 0.24, 0.018 + Math.abs(Math.sin(t * 5)) * 0.01); ctx.fill();
  const small = [[-0.32, hy - 0.36], [0.33, hy - 0.34], [-0.05, hy - 0.42], [0.08, hy - 0.4], [-0.36, hy + 0.0], [0.36, hy + 0.02]];
  small.forEach(([x, y], i) => { if (i >= 1 + k * 6) return; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(x, y, 0.035, 0.028, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#ff2a3c'; circPath(ctx, x, y, 0.014); ctx.fill(); });
  /* паща */
  const open = 0.1 + Math.abs(Math.sin(t * 2.3)) * 0.09 + k * 0.08, my = hy + 0.1;
  ctx.fillStyle = '#6a0a1a'; ctx.beginPath(); ctx.ellipse(0, my, 0.34, open + 0.04, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = INKc; ctx.lineWidth = 0.03; ctx.stroke();
  ctx.fillStyle = '#12040a'; ctx.beginPath(); ctx.ellipse(0, my + 0.01, 0.28, open * 0.75, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#c84a6a'; ctx.beginPath(); ctx.ellipse(0.03, my + open * 0.5, 0.14, open * 0.3, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#2a1e2e'; ctx.lineWidth = 0.006;
  const N = 12; for (let i = 0; i < N; i++) { const x = -0.31 + (i + 0.5) * 0.62 / N, f = Math.sqrt(Math.max(0, 1 - (x / 0.34) ** 2)), hgt = 0.06 + (i % 3 === 1 ? 0.04 : 0) + (i === 2 || i === N - 3 ? 0.05 : 0);
    const yt = my - (open + 0.04) * f + 0.01; ctx.beginPath(); ctx.moveTo(x - 0.024, yt); ctx.lineTo(x + 0.024, yt); ctx.lineTo(x, yt + hgt); ctx.closePath(); ctx.fill(); ctx.stroke();
    const yb = my + (open + 0.04) * f - 0.01; ctx.beginPath(); ctx.moveTo(x - 0.024, yb); ctx.lineTo(x + 0.024, yb); ctx.lineTo(x, yb - hgt * 0.85); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  /* шви в кутиках пащі */
  ctx.strokeStyle = INKc; ctx.lineWidth = 0.012; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = s * (0.34 + i * 0.03); ctx.beginPath(); ctx.moveTo(x, my - 0.03); ctx.lineTo(x, my + 0.03); ctx.stroke(); }
  ctx.fillStyle = 'rgba(220,240,255,0.75)'; for (let i = 0; i < 3; i++) { const x = -0.18 + i * 0.17, l = 0.06 + ((t * 0.6 + i * 0.41) % 1) * 0.22; ctx.fillRect(x - 0.005, my + open * 0.9, 0.01, l); }
  ctx.restore();
  /* перешкоди: зсунуті кольорові смуги */
  if (Math.random() < 0.2 + k * 0.45) { const y = -1.3 + Math.random() * 1.8, h = 0.02 + Math.random() * 0.06; ctx.fillStyle = Math.random() < 0.5 ? 'rgba(255,42,60,0.3)' : 'rgba(127,240,255,0.25)'; ctx.fillRect(-2.4 + Math.random() * 0.2, y, 4.8, h); }
  ctx.restore();
};
FOES.p2mon = { name: '?̷?̷?̷', look: () => ({ type: 'p2mon' }), size: 300, hp: 720, atk: 3, spareNeed: 99, boltsWin: 0,
  intro: 'Колби тріскають. Із темряви лабораторії виповзає ЩОСЬ величезне. У нього надто багато зубів.',
  idle: ['Чудовисько клацає зубами.', 'Кінцівки шкрябають по стінах.', 'Десь усередині плачуть душі.', 'Звідкись лунає знайомий сміх.', 'Очі дивляться в різні боки. І всі — на тебе.'],
  phases: [
    { at: 0.3, say: 'ЧУДОВИСЬКО РЕВЕ. Усе довкола тріщить, екран плавиться. Протримайся!', turns: [
      { p: [['spiral', { rate: 12, sp: 190, arms: 4, col: '#ff2a3c' }], ['laser', { rate: 1.6, aim: 1 }]], dur: 9, say: 'МОЇ. ВСІ. МОЇ.' },
      { p: [['blink', { rate: 5, sp: 230, blink: 0.3 }], ['wall', { rate: 1.1, gap: 95 }]], dur: 9, dark: 170 },
      { p: [['rain', { rate: 9, sp: 250 }], ['ring', { rate: 1.4, n: 16, sp: 170, col: '#ffe46b' }], ['home', { rate: 0.9, sp: 140 }]], dur: 9, box: [420, 240] },
      { mode: 'blue', p: [['low', { rate: 2.4, sp: 300 }], ['fall', { rate: 3, g: 420 }]], dur: 9, box: [420, 190] }] },
    { at: 0.62, say: 'Чудовисько роззявляє пащу… і КОВТАЄ всіх, хто прийшов тобі на допомогу! Ти лишився сам.', turns: [
      { mode: 'blue', p: [['low', { rate: 1.8, sp: 260 }], ['fall', { rate: 2 }]], dur: 8, box: [380, 190], say: 'Стрибай, маленька душе!' },
      { p: [['bomb', { rate: 1.6, diag: 1 }], ['home', { rate: 1.4, sp: 150 }]], dur: 8 },
      { mode: 'yellow', p: [['drone', { rate: 1.2, max: 3, hp: 3, cd: 1.0 }], ['rain', { rate: 3, sp: 180 }]], dur: 8, box: [380, 240] },
      { p: [['squeeze', { min: 110, max: 380, speed: 1.6 }], ['sides', { rate: 4, sp: 220 }]], dur: 8 },
      { mode: 'green', p: [['arrow', { rate: 2.6, sp: 290 }]], dur: 8 }] },
    { at: 1, turns: [
      { p: [['rain', { rate: 6, sp: 200 }], ['aimed', { rate: 2, sp: 220 }]], dur: 7, say: 'Хто посмів відкрити мої колби?' },
      { p: [['spiral', { rate: 9, sp: 160, arms: 3 }]], dur: 7 },
      { mode: 'green', p: [['arrow', { rate: 2, sp: 250 }]], dur: 7, say: 'Закривайся, якщо встигнеш!' },
      { p: [['laser', { rate: 1.3 }], ['ring', { rate: 1, n: 12, sp: 150 }]], dur: 7, box: [360, 220] }] },
  ] };
FOES.p2mon.turns = FOES.p2mon.phases[2].turns;
BGS.p2boss = ['#000000', '#1a0010', '#ff2a3c'];
const P2U_HELP = [['kotyk', 'Мурчик'], ['pyrizhok', 'Пиріжок'], ['hayka', 'Гайка'], ['korolevna', 'Королівна']].filter((h) => BR[h[0]]);
function p2uStart() {
  if (ST.on) return;
  if (G) G.paused = true; closeModal();
  ST.on = true; ST.p2u = true; Sound.stopMusic();
  const el = document.createElement('div'); el.id = 'story'; el.innerHTML = '<canvas id="stCv"></canvas><div id="stUi"></div>';
  document.getElementById('stage').appendChild(el); ST.el = el; ST.cv = el.querySelector('canvas'); ST.ui = el.querySelector('#stUi');
  ST.W = SCALE.W; ST.H = SCALE.H; ST.cv.width = Math.round(ST.W * R.k); ST.cv.height = Math.round(ST.H * R.k); ST.cv.style.width = ST.W + 'px'; ST.cv.style.height = ST.H + 'px'; ST.ctx = ST.cv.getContext('2d');
  stBindInput(); ST.bg = 'p2boss'; ST.loading = null; ST.scene = null; ST.fighting = false; ST.pick = false; ST.t = 0;
  const E = FOES.p2mon, all = G && G.p2w && G.p2w.flasks.every((f) => f.freed);
  const hp = all ? Math.round(E.hp * 0.8) : E.hp;
  ST.B = { id: 'p2mon', E, hp, max: hp, spare: 0, turn: 0, phase: 'text', php: 150, pmax: 150, text: stTxt(E.intro) + (all ? ' ' + stTxt('Звільнені душі вчепилися в нього — він слабший!') : ''), chars: 0, bul: [], soul: { x: 0, y: 0, vy: 0, inv: 0, shield: 0, ground: false }, box: { x: 0, y: 0, w: 280, h: 200, tw: 280, th: 200 }, mode: 'red', shots: [], dmgPops: [], shake: 0, gun: GUNS[4], after: 'menu', p2: true, helpers: P2U_HELP.map((h) => ({ id: h[0], n: h[1], alive: true })), chaos: 0 };
  Sound.startMusic('st_p2rock');
  ST.last = performance.now(); ST.raf = requestAnimationFrame(p2uLoop);
}
function p2uLoop(now) {
  if (!ST.on || !ST.p2u) return;
  const dt = Math.min(0.05, (now - ST.last) / 1000); ST.last = now; ST.t += dt;
  const c = ST.ctx, B = ST.B; c.setTransform(R.k, 0, 0, R.k, 0, 0);
  stDrawBg(c);
  if (B) {
    const k = 1 - B.hp / B.max; B.chaos = Math.max(0, B.chaos - dt);
    /* хаос: тремтіння, спалахи, перешкоди */
    const sh = (k * 6 + B.chaos * 14) * (B.phase === 'dodge' ? 1 : 0.4);
    c.save(); c.translate((Math.random() - 0.5) * sh, (Math.random() - 0.5) * sh);
    if (Math.random() < 0.04 + k * 0.08) { c.fillStyle = ['rgba(255,42,60,0.12)', 'rgba(127,240,255,0.1)', 'rgba(255,255,255,0.08)'][Math.floor(Math.random() * 3)]; c.fillRect(0, 0, ST.W, ST.H); }
    stBattle(c, dt);
    c.restore();
    for (let i = 0; i < 2 + k * 6; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.03 + Math.random() * 0.05) + ')'; c.fillRect(0, Math.random() * ST.H, ST.W, 1 + Math.random() * 3); }
    /* помічники внизу */
    const al = (B.helpers || []).filter((h) => h.alive);
    al.forEach((h, i) => { const x = 70 + i * 90, y = ST.H - 30; try { _drawChar2D(c, lookOf(h.id, 'base'), x, y, 70, { t: ST.t + i, aim: -Math.PI / 2, noShadow: true, flat: true }); } catch (e) { /* */ } c.fillStyle = '#fff'; c.font = '800 14px ' + FONT; c.textAlign = 'center'; c.fillText(stTxt(h.n), x, y + 18); });
    if (al.length) { c.fillStyle = '#7ff0ff'; c.font = '900 16px ' + FONT; c.textAlign = 'left'; c.fillText('🤝 ' + stTxt('Допомагають'), 30, ST.H - 132); }
  }
  ST.raf = requestAnimationFrame(p2uLoop);
}
function p2uClose() {
  ST.on = false; ST.p2u = false; cancelAnimationFrame(ST.raf); if (ST.el) ST.el.remove(); ST.el = null; ST.B = null; ST.joy = null;
  Sound.stopMusic(); if (G) { G.paused = false; resetInput(); }
}
/* лише «БИТИ» */
const _menuP2U = stBattleMenu;
stBattleMenu = function () {
  const B = ST.B; if (!B || !B.p2) return _menuP2U();
  B.phase = 'menu';
  const al = (B.helpers || []).filter((h) => h.alive);
  if (al.length && B.turn > 0 && B.php < B.pmax) { const h = al[B.turn % al.length]; B.php = Math.min(B.pmax, B.php + 6); toast('💚 ' + stTxt(h.n) + ' ' + stTxt('лікує тебе') + ' +6', 'good'); }
  ST.ui.innerHTML = '<div class="st-menu"><button class="btn red" data-stb="fight"><span class="lbl o2 fit">🔫 ' + 'БИТИ' + '</span></button></div>';
  fitAll(ST.ui); stUiBind(stMenuPick);
};
/* помічники б’ють разом із тобою */
const _aimP2U = stAimHit;
stAimHit = function () {
  const B = ST.B; if (!B || !B.p2) return _aimP2U();
  _aimP2U();
  const al = (B.helpers || []).filter((h) => h.alive); if (!al.length || B.hp <= 0) return;
  let tot = 0; for (const h of al) tot += 5 + Math.floor(Math.random() * 6);
  B.hp = Math.max(1, B.hp - tot); B.dmgPops.push({ v: tot, t: -0.3, crit: false }); B.chaos = 0.3;
  toast('🤝 ' + al.map((h) => stTxt(h.n)).join(', ') + ' ' + stTxt('б’ють разом із тобою!') + ' −' + tot, 'good');
};
/* на 62% чудовисько ковтає помічників */
const _turnP2U = stEnemyTurn;
stEnemyTurn = function () {
  const B = ST.B; if (B && B.p2 && !B.parts && !B.ate && B.hp / B.max <= 0.62) { B.ate = true; for (const h of B.helpers) h.alive = false; B.chaos = 1.5; Sound.play('boom'); }
  if (B && B.p2) B.chaos = Math.max(B.chaos, 0.4);
  return _turnP2U();
};
const _winP2U = stWin;
stWin = function (spared) {
  const B = ST.B; if (!B || !B.p2) return _winP2U(spared);
  B.phase = 'done'; ST.ui.innerHTML = ''; Sound.stopMusic(); Sound.play('win');
  setTimeout(() => { p2uClose(); if (G && G.p2w) { G.p2w.won = true; p2wEnd(); } }, 900);
};
const _loseP2U = stLose;
stLose = function () {
  const B = ST.B; if (!B || !B.p2) return _loseP2U();
  B.phase = 'lost'; Sound.stopMusic(); Sound.play('lose');
  ST.ui.innerHTML = '<div class="st-menu"><button class="btn green" data-stb="retry"><span class="lbl o2 fit">' + 'Ще раз' + '</span></button><button class="btn dark" data-stb="quit"><span class="lbl o2 fit">' + 'Відступити' + '</span></button></div>';
  fitAll(ST.ui);
  stUiBind((k) => { p2uClose(); if (k === 'retry') p2uStart(); else if (G && G.p2w) { G.p2w.boss = null; const p = G.player; p.x -= 6; unstick(p); Sound.startMusic('lobby'); } });
};
/* у лабораторії тепер не Нуль, а «???» — правду дізнаєшся лише в кінці */
P2W_BOB.splice(0, P2W_BOB.length, ['🎩 Боб', 'Шепотуне?.. Ти вийшов із кута? Що сталося?'], ['👁 Шепотун', 'Хтось ховає душі гравців у колби. Усі боти — це люди, які колись пішли з гри.'], ['🎩 Боб', 'Що?! Я… я нічого про це не знав. Я зробив цю гру разом із Нулем, моїм найкращим другом. Ми б ніколи…'], ['🎩 Боб', 'Знайди того, хто це робить. А я покличу Нуля — разом ми щось придумаємо.']);
P2W_REGS[P2W_REGS.length - 1].say = [['👁 Шепотун', 'Лабораторія. Сотні порожніх місць для колб. Хтось збирався забрати ВСІХ.'], ['👁 Шепотун', 'Тут холодно. І чути, як щось дихає в темряві. Іди в центр… обережно.']];
const P2U_INTRO = [['❓ ???', 'Ти відкрив мої колби… Мої душі… МОЇ ГРАВЦІ…'], ['📢', 'Із темряви тягнуться довгі кінцівки. Розкривається паща, повна білих зубів.'], ['🐱 Мурчик', 'Шепотуне, ми з тобою! Усі бійці, кого ти звільнив, прибігли допомогти!']];
const _stepP2U = stepPlay;
stepPlay = function (dt) {
  const W2 = G && G.p2w;
  if (W2 && W2.nul) { G.fighters = G.fighters.filter((f) => f !== W2.nul); W2.labX = W2.nul.x; W2.labY = W2.nul.y; W2.nul = null; }
  _stepP2U(dt);
  if (!W2 || !G || G.paused || W2.won || W2.boss || !G.player || W2.labX == null || W2.sayPending || modalOpen()) return;
  const p = G.player; if (Math.hypot(p.x - W2.labX, p.y - W2.labY) < 4.5) { W2.boss = 'ut'; p2wTalk(P2U_INTRO, () => p2uStart()); }
};
/* кінець: маска тріскається — це був Нуль */
const P2U_REVEAL = [['📢', 'Чудовисько падає. Зуби кришаться, кінцівки розсипаються пікселями. Залишається маленька постать.'], ['📢', 'Маска з обличчя чудовиська тріскається… і під нею — НУЛЬ.'], ['🎩 Боб', 'Нулю?!. Це… це був ТИ? Мій найкращий друг?'], ['🙂 Нуль', 'Я не хотів, щоб гра спорожніла, Бобе. Щоб ти знову лишився сам. Гравці йшли… і я їх не відпускав.'], ['🎩 Боб', 'Нулю. Я ніколи не був сам. У мене був ти. А гравці повертаються, бо хочуть, а не бо їх тримають у колбах.']];
const _endP2U = p2wEnd;
p2wEnd = function () {
  const W2 = G && G.p2w; if (!W2) return;
  p2wTalk(P2U_REVEAL, () => _endP2U());
};
/* стара частина з викриттям Нуля на початку більше не потрібна */
P2W_NUL.length = 0;
