/* ===================== ЧАСТИНА 2: СПРАВЖНІ ГОНКИ З ПРИВИДОМ + ТРИ МІНІ-БОСИ ===================== */
/* Гонки: старт із відліком, суперник-привид летить трасою, на трасі — прискорювачі.
   Міні-боси: Кришталевий голем, Крижаний страж і Вірус — бій із сердечком у рамці, як у фіналі. */
(function () {
  for (const R2 of P2W_REGS) if (R2.task && R2.task.t === 'race') R2.task = { t: 'race2', n: Math.max(6, R2.task.n + 1), ic: '🏁', txt: 'Гонка! Стань на СТАРТ і обжени Привида-гонщика' };
  const B = { gem2: { t: 'boss', foe: 'mbGolem', txt: 'Переможи Кришталевого голема' }, zarena: { t: 'boss', foe: 'mbIce', txt: 'Переможи Крижаного стража' }, serv: { t: 'boss', foe: 'mbVirus', txt: 'Знищ Вірус у серверній' } };
  for (const R2 of P2W_REGS) if (B[R2.k]) R2.task = B[R2.k];
})();
/* ---- малюнки міні-босів ---- */
CHAR_DRAW.mbGolem = function (ctx, P) {
  const t = P.t; ctx.save(); ctx.translate(0, 0.3); ctx.lineJoin = 'round'; const INKc = '#0a0620';
  const gem = (x, y, w, h, c1, c2, rot) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.fillStyle = c1; ctx.strokeStyle = INKc; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(0, -h); ctx.lineTo(w, -h * 0.3); ctx.lineTo(w * 0.7, h); ctx.lineTo(-w * 0.7, h); ctx.lineTo(-w, -h * 0.3); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = c2; ctx.beginPath(); ctx.moveTo(0, -h); ctx.lineTo(w, -h * 0.3); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.moveTo(-w * 0.5, -h * 0.4); ctx.lineTo(-w * 0.2, -h * 0.75); ctx.lineTo(-w * 0.1, -h * 0.3); ctx.closePath(); ctx.fill(); ctx.restore(); };
  for (let i = 0; i < 6; i++) { const a = -Math.PI + (i + 0.5) * Math.PI / 6; gem(Math.cos(a) * 0.75, -0.55 + Math.sin(a) * 0.5, 0.13, 0.36, '#8a5cff', '#c9a8ff', a + Math.PI / 2 + Math.sin(t + i) * 0.08); }
  for (const s of [-1, 1]) { const sw = Math.sin(t * 1.4 + s) * 0.1; gem(s * 0.95, -0.1 + sw, 0.2, 0.3, '#5a3ad0', '#9a7cff', s * 0.3); gem(s * 1.2, 0.35 + sw * 1.5, 0.26, 0.3, '#7f5cff', '#d0b8ff', s * -0.2); gem(s * 0.35, 0.75, 0.2, 0.22, '#4a2ab0', '#7f5cff', 0); }
  gem(0, 0.1, 0.62, 0.62, '#6a48e8', '#a88cff', 0);
  ctx.fillStyle = '#7ff0ff'; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 4); ctx.beginPath(); ctx.moveTo(0, -0.1); ctx.lineTo(0.14, 0.12); ctx.lineTo(0, 0.36); ctx.lineTo(-0.14, 0.12); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  gem(0, -0.72 + Math.sin(t * 2) * 0.03, 0.36, 0.3, '#8a5cff', '#d0b8ff', 0);
  ctx.fillStyle = '#fff'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 0.06, -0.72); ctx.lineTo(s * 0.24, -0.82); ctx.lineTo(s * 0.2, -0.66); ctx.closePath(); ctx.fill(); }
  ctx.strokeStyle = INKc; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(-0.16, -0.54); for (let i = 0; i < 6; i++) ctx.lineTo(-0.16 + (i + 1) * 0.055, -0.54 + (i % 2 ? 0 : 0.06)); ctx.stroke();
  ctx.restore();
};
CHAR_DRAW.mbIce = function (ctx, P) {
  const t = P.t; ctx.save(); ctx.translate(0, 0.3); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; const INKc = '#06182e';
  ctx.fillStyle = 'rgba(160,220,255,0.18)'; circPath(ctx, 0, -0.1, 1.5 + Math.sin(t * 2) * 0.05); ctx.fill();
  for (const s of [-1, 1]) { const sw = Math.sin(t * 1.2 + s) * 0.08; for (const [col, lw] of [[INKc, 0.4], ['#8fd0ff', 0.32]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(s * 0.5, -0.3); ctx.lineTo(s * 1.05, 0 + sw); ctx.lineTo(s * 1.1, 0.55 + sw); ctx.stroke(); }
    ctx.fillStyle = '#dff4ff'; ctx.strokeStyle = INKc; ctx.lineWidth = 0.03; for (let i = 0; i < 3; i++) { const x = s * (0.98 + i * 0.1), y = 0.72 + sw; ctx.beginPath(); ctx.moveTo(x - 0.05, y - 0.08); ctx.lineTo(x + 0.05, y - 0.08); ctx.lineTo(x, y + 0.2); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
  ctx.fillStyle = '#6ab8f0'; ctx.strokeStyle = INKc; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.moveTo(-0.6, -0.4); ctx.lineTo(0.6, -0.4); ctx.lineTo(0.7, 0.5); ctx.lineTo(0.35, 0.85); ctx.lineTo(-0.35, 0.85); ctx.lineTo(-0.7, 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#b8e4ff'; ctx.beginPath(); ctx.moveTo(-0.6, -0.4); ctx.lineTo(0.1, -0.4); ctx.lineTo(-0.3, 0.3); ctx.lineTo(-0.66, 0.2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#eaf8ff'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(0.2, -0.3); ctx.lineTo(0.05, 0.1); ctx.lineTo(0.3, 0.3); ctx.lineTo(0.15, 0.7); ctx.moveTo(0.05, 0.1); ctx.lineTo(-0.2, 0.25); ctx.stroke();
  for (let i = 0; i < 5; i++) { const x = -0.5 + i * 0.25, h = 0.3 + (i % 2) * 0.2 + Math.sin(t * 2 + i) * 0.03; ctx.fillStyle = i % 2 ? '#dff4ff' : '#a8dcff'; ctx.strokeStyle = INKc; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(x - 0.1, -0.4); ctx.lineTo(x, -0.4 - h); ctx.lineTo(x + 0.1, -0.4); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  const hy = -0.55 + Math.sin(t * 1.7) * 0.02; ctx.fillStyle = '#8fd0ff'; ctx.strokeStyle = INKc; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.moveTo(-0.3, hy - 0.5); ctx.lineTo(0.3, hy - 0.5); ctx.lineTo(0.36, hy); ctx.lineTo(0, hy + 0.22); ctx.lineTo(-0.36, hy); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#06182e'; ctx.fillRect(-0.26, hy - 0.34, 0.52, 0.14); ctx.fillStyle = '#7ff0ff'; const ex = Math.sin(t * 1.5) * 0.05; circPath(ctx, -0.13 + ex, hy - 0.27, 0.045); ctx.fill(); circPath(ctx, 0.13 + ex, hy - 0.27, 0.045); ctx.fill();
  ctx.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { const x = -0.2 + i * 0.1; ctx.beginPath(); ctx.moveTo(x - 0.04, hy - 0.08); ctx.lineTo(x + 0.04, hy - 0.08); ctx.lineTo(x, hy + 0.06); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 12; i++) { const k = (t * 0.25 + i / 12) % 1; circPath(ctx, -1.4 + ((i * 0.37) % 1) * 2.8 + Math.sin(t + i) * 0.1, -1.4 + k * 2.4, 0.02); ctx.fill(); }
  ctx.restore();
};
CHAR_DRAW.mbVirus = function (ctx, P) {
  const t = P.t; ctx.save(); ctx.translate(0, 0.15); const INKc = '#020a04', gl = Math.floor(t * 8);
  const rn = (i) => { const v = Math.sin(i * 127.1 + gl * 31.7) * 43758.5; return v - Math.floor(v); };
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t * 0.4, L = 1.05 + Math.sin(t * 3 + i * 2) * 0.12; ctx.strokeStyle = INKc; ctx.lineWidth = 0.1; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 0.5, Math.sin(a) * 0.5); ctx.lineTo(Math.cos(a) * L, Math.sin(a) * L); ctx.stroke(); ctx.strokeStyle = '#2dff6a'; ctx.lineWidth = 0.05; ctx.stroke(); ctx.fillStyle = i % 3 ? '#2dff6a' : '#ff2a6a'; ctx.fillRect(Math.cos(a) * L - 0.08, Math.sin(a) * L - 0.08, 0.16, 0.16); }
  ctx.fillStyle = '#062a12'; ctx.strokeStyle = INKc; ctx.lineWidth = 0.05; circPath(ctx, 0, 0, 0.72); ctx.fill(); ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 0.7, 0, TAU); ctx.clip(); ctx.fillStyle = '#2dff6a'; ctx.font = '700 0.13px monospace'; ctx.textAlign = 'center';
  for (let c0 = 0; c0 < 10; c0++) for (let r0 = 0; r0 < 11; r0++) { ctx.globalAlpha = 0.15 + rn(c0 * 13 + r0) * 0.5; ctx.fillText(rn(c0 + r0 * 7 + 3) > 0.5 ? '1' : '0', -0.63 + c0 * 0.14, -0.7 + ((r0 * 0.14 + t * 0.5 + c0 * 0.05) % 1.5)); }
  ctx.globalAlpha = 1; ctx.restore();
  ctx.fillStyle = '#ff2a6a'; ctx.beginPath(); ctx.moveTo(-0.42, -0.25); ctx.lineTo(-0.1, -0.1); ctx.lineTo(-0.38, 0); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(0.42, -0.25); ctx.lineTo(0.1, -0.1); ctx.lineTo(0.38, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = INKc; ctx.fillRect(-0.36, 0.18, 0.72, 0.2); ctx.fillStyle = '#fff'; for (let i = 0; i < 6; i++) ctx.fillRect(-0.34 + i * 0.118, 0.18 + (i % 2) * 0.08, 0.09, 0.12);
  for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? 'rgba(45,255,106,0.35)' : 'rgba(255,42,106,0.35)'; ctx.fillRect(-1.3 + rn(i) * 0.4, -1 + rn(i + 9) * 2, 2.2, 0.03 + rn(i + 5) * 0.07); }
  ctx.restore();
};
FOES.mbGolem = { name: 'Кришталевий голем', look: () => ({ type: 'mbGolem' }), size: 230, hp: 190, atk: 3, spareNeed: 99, boltsWin: 0, bg: ['#06021a', '#1a0a40', '#8a5cff'],
  intro: 'Кристали зсуваються докупи. Печера ожила й дивиться на тебе сотнею граней.', idle: ['Голем дзвенить, як люстра.', 'З нього сиплеться блискучий пил.', 'У кожній грані — твоє відображення.'],
  phases: [{ at: 0.45, say: 'Голем тріскається — і з тріщин б’є світло!', turns: [{ p: [['ring', { rate: 1.5, n: 14, sp: 170, col: '#c9a8ff' }], ['aimed', { rate: 2, sp: 230 }]], dur: 8 }, { p: [['spiral', { rate: 10, sp: 180, arms: 3, col: '#7ff0ff' }]], dur: 8 }, { p: [['laser', { rate: 1.5, aim: 1 }], ['rain', { rate: 4, sp: 200 }]], dur: 8 }] },
    { at: 1, turns: [{ p: [['rain', { rate: 5, sp: 190 }]], dur: 7, say: 'Дзень. Дзень. ДЗЕНЬ.' }, { p: [['ring', { rate: 1.1, n: 10, sp: 150, col: '#c9a8ff' }]], dur: 7 }, { p: [['sides', { rate: 3.5, sp: 210 }]], dur: 7 }] }] };
FOES.mbIce = { name: 'Крижаний страж', look: () => ({ type: 'mbIce' }), size: 230, hp: 220, atk: 3, spareNeed: 99, boltsWin: 0, bg: ['#020a18', '#0a2a4a', '#8fd0ff'],
  intro: 'Лід на арені ламається. Із замету встає страж, якого забули вимкнути після зимового сезону.', idle: ['Від стража віє холодом.', 'Бурульки на його плечах дзеленчать.', 'Він охороняє порожні трибуни.'],
  phases: [{ at: 0.45, say: 'Страж б’є кулаками об лід — підлога слизька! Стрибай!', turns: [{ mode: 'blue', p: [['low', { rate: 2, sp: 280 }], ['fall', { rate: 2.4 }]], dur: 8, box: [400, 190] }, { p: [['wall', { rate: 1.1, gap: 100 }], ['aimed', { rate: 1.6, sp: 220 }]], dur: 8 }, { p: [['squeeze', { min: 130, max: 380, speed: 1.4 }], ['rain', { rate: 3.5, sp: 200 }]], dur: 8 }] },
    { at: 1, turns: [{ p: [['fall', { rate: 3 }], ['sides', { rate: 2, sp: 190 }]], dur: 7, say: 'СТІЙ. ХОЛОДНО.' }, { mode: 'blue', p: [['low', { rate: 1.6, sp: 250 }]], dur: 7, box: [380, 190] }, { p: [['wall', { rate: 0.9, gap: 110 }]], dur: 7 }] }] };
FOES.mbVirus = { name: 'В1РУС.exe', look: () => ({ type: 'mbVirus' }), size: 220, hp: 240, atk: 3, spareNeed: 99, boltsWin: 0, bg: ['#000000', '#02200c', '#2dff6a'],
  intro: 'Сервери блимають червоним. Із дротів вилазить щось зелене й голодне: воно їсть файли гри.', idle: ['Вірус жує чийсь рекорд.', 'На екранах — самі нулі й одиниці.', 'ПОМИЛКА 404: совість не знайдено.'],
  phases: [{ at: 0.5, say: 'Вірус копіює сам себе! Збивай копії жовтим серцем!', turns: [{ mode: 'yellow', p: [['drone', { rate: 1.1, max: 3, hp: 2, cd: 1.1 }], ['rain', { rate: 3, sp: 180 }]], dur: 9, box: [380, 240] }, { p: [['blink', { rate: 5, sp: 220, blink: 0.3 }], ['home', { rate: 1, sp: 140 }]], dur: 8 }, { mode: 'green', p: [['arrow', { rate: 2.4, sp: 280 }]], dur: 8 }, { p: [['bomb', { rate: 1.5, diag: 1 }], ['laser', { rate: 1.2 }]], dur: 8 }] },
    { at: 1, turns: [{ p: [['blink', { rate: 4, sp: 200, blink: 0.35 }]], dur: 7, say: 'ВИДАЛИТИ ГРАВЦЯ? [ТАК] [ТАК]' }, { mode: 'green', p: [['arrow', { rate: 1.9, sp: 240 }]], dur: 7 }, { p: [['home', { rate: 1.2, sp: 140 }], ['sides', { rate: 2, sp: 190 }]], dur: 7 }] }] };
const MB_TALK = {
  mbGolem: [['📢', 'Найбільший кристал у печері розплющує очі.'], ['💎 Голем', 'ДЗЕНЬ… хто… чіпає… мої… колби?'], ['👁 Шепотун', 'Вони не твої. Відійди.'], ['💎 Голем', 'Той, у касці… сказав… НЕ ПУСКАТИ.']],
  mbIce: [['📢', 'Замет посеред арени ворушиться.'], ['🧊 Страж', 'ЗИМОВИЙ СЕЗОН… НЕ… ЗАКІНЧЕНО.'], ['👁 Шепотун', 'Він закінчився три роки тому.'], ['🧊 Страж', 'ТОДІ… Я… ЗАМОРОЖУ… ЧАС.']],
  mbVirus: [['📢', 'Усі екрани серверної показують одне й те саме обличчя.'], ['🦠 В1РУС', 'пр1в1т :) я з’їв 4 000 рекордів. смачно.'], ['👁 Шепотун', 'Хто тебе сюди пустив?'], ['🦠 В1РУС', 'той, хто дуже боявся, що гравці п1дуть. я — його замок на дверях.']] };
const MB_WIN = { mbGolem: [['💎 Голем', 'Дзень… тихо… нарешті… тихо.'], ['📢', 'Голем розсипається на тисячу добрих маленьких кристаликів. Колби в печері тріскаються.']], mbIce: [['🧊 Страж', 'ТЕПЛО… ось яке воно…'], ['📢', 'Страж тане. На льоду лишається маленький сніговик із усмішкою.']], mbVirus: [['🦠 В1РУС', 'н1… не видаляй… я прост0 хот1в друз1в…'], ['📢', 'Вірус стискається до одного зеленого пікселя й гасне. Сервери гудуть рівно.']] };
for (const k of ['mbGolem', 'mbIce', 'mbVirus']) { FOES[k].turns = FOES[k].phases[FOES[k].phases.length - 1].turns; BGS[k] = FOES[k].bg; }
if (typeof dlgPortrait === 'function') { const _dp = dlgPortrait; dlgPortrait = function (who) { const w = String(who); if (w.includes('Голем')) return { type: 'mbGolem' }; if (w.includes('Страж')) return { type: 'mbIce' }; if (w.includes('В1РУС')) return { type: 'mbVirus' }; return _dp(who); }; }
function p2mbStart(id, onWin) {
  if (ST.on) return; if (G) G.paused = true; closeModal();
  ST.on = true; ST.p2u = true; Sound.stopMusic();
  const el = document.createElement('div'); el.id = 'story'; el.innerHTML = '<canvas id="stCv"></canvas><div id="stUi"></div>';
  document.getElementById('stage').appendChild(el); ST.el = el; ST.cv = el.querySelector('canvas'); ST.ui = el.querySelector('#stUi');
  ST.W = SCALE.W; ST.H = SCALE.H; ST.cv.width = Math.round(ST.W * R.k); ST.cv.height = Math.round(ST.H * R.k); ST.cv.style.width = ST.W + 'px'; ST.cv.style.height = ST.H + 'px'; ST.ctx = ST.cv.getContext('2d');
  stBindInput(); ST.bg = id; ST.loading = null; ST.scene = null; ST.fighting = false; ST.pick = false; ST.t = 0;
  const E = FOES[id];
  ST.B = { id, E, hp: E.hp, max: E.hp, spare: 0, turn: 0, phase: 'text', php: 150, pmax: 150, text: stTxt(E.intro), chars: 0, bul: [], soul: { x: 0, y: 0, vy: 0, inv: 0, shield: 0, ground: false }, box: { x: 0, y: 0, w: 280, h: 200, tw: 280, th: 200 }, mode: 'red', shots: [], dmgPops: [], shake: 0, gun: GUNS[4], after: 'menu', p2: true, helpers: [], chaos: 0, ate: true, mb: { id, onWin } };
  Sound.startMusic('st_p2rock'); ST.last = performance.now(); ST.raf = requestAnimationFrame(p2uLoop);
}
const _winMB = stWin;
stWin = function (spared) {
  const B = ST.B; if (!B || !B.mb) return _winMB(spared);
  B.phase = 'done'; ST.ui.innerHTML = ''; Sound.stopMusic(); Sound.play('win'); const mb = B.mb;
  setTimeout(() => { p2uClose(); Sound.startMusic('lobby'); if (mb.onWin) mb.onWin(); }, 900);
};
const _loseMB = stLose;
stLose = function () {
  const B = ST.B; if (!B || !B.mb) return _loseMB();
  B.phase = 'lost'; Sound.stopMusic(); Sound.play('lose'); const mb = B.mb;
  ST.ui.innerHTML = '<div class="st-menu"><button class="btn green" data-stb="retry"><span class="lbl o2 fit">' + 'Ще раз' + '</span></button><button class="btn dark" data-stb="quit"><span class="lbl o2 fit">' + 'Відступити' + '</span></button></div>';
  fitAll(ST.ui);
  stUiBind((k) => { p2uClose(); if (k === 'retry') p2mbStart(mb.id, mb.onWin); else { Sound.startMusic('lobby'); if (mb.onQuit) mb.onQuit(); } });
};
/* ---- підготовка завдань ---- */
const _smFUN = startMatch;
startMatch = function (cfg) {
  const r = _smFUN(cfg);
  if (!cfg || !cfg.p2w || !G || !G.p2w || !G.p2w.tasks) return r;
  const W2 = G.p2w;
  for (const R2 of P2W.regs) {
    const st = W2.tasks[R2.i]; if (!st) continue; const fl = W2.flasks.filter((f) => f.reg === R2.i).map((f) => [f.x, f.y]);
    if (st.t === 'race2') {
      const raw = p2xSpots(R2, st.def.n, 5, fl), ord = []; let cx = R2.sx, cy = R2.sy;
      while (raw.length) { let bi = 0, bd = 1e9; raw.forEach((q, i) => { const d = Math.hypot(q[0] - cx, q[1] - cy); if (d < bd) { bd = d; bi = i; } }); const q = raw.splice(bi, 1)[0]; ord.push(q); cx = q[0]; cy = q[1]; }
      st.items = ord.map((q, i) => ({ x: q[0], y: q[1], got: false, i }));
      st.pads = p2xSpots(R2, 4, 3, fl.concat(ord)).map((q) => ({ x: q[0], y: q[1], cd: 0 })); st.run = false; st.cd = 0; st.fails = 0; st.wait = 0;
    }
    if (st.t === 'boss') { const q = p2xSpots(R2, 1, 5, fl)[0] || [R2.cx + 0.5, R2.cy + 0.5]; st.spot = { x: q[0], y: q[1] }; st.away = true; }
  }
  return r;
};
const _stepFUN = stepPlay;
stepPlay = function (dt) {
  _stepFUN(dt);
  const W2 = G && G.p2w; if (!W2 || !W2.tasks || G.paused || !G.player || G.player.dead) return;
  const p = G.player, R2 = P2W.regs[W2.reg]; if (!R2) return; const st = W2.tasks[R2.i]; if (!st || st.done) return;
  const near = (o, d) => Math.hypot(p.x - o.x, p.y - o.y) < d;
  if (st.t === 'race2' && st.items.length > 1) {
    const it0 = st.items[0]; st.wait = Math.max(0, st.wait - dt);
    for (const pd of st.pads) pd.cd = Math.max(0, pd.cd - dt);
    if (!st.run) {
      if (!st.cd && !st.wait && near(it0, 1.2)) { st.cd = 3; st.shown = 4; }
      if (st.cd > 0) { st.cd -= dt; const n = Math.ceil(st.cd); if (n !== st.shown && n > 0) { st.shown = n; setBanner(String(n), 'warn', 0.8); Sound.play('click'); }
        if (st.cd <= 0) { st.cd = 0; st.run = true; st.step = 1; st.time = 0; for (const q of st.items) q.got = false; it0.got = true; st.rv = { seg: 0, k: 0, x: it0.x, y: it0.y }; setBanner(stTxt('ВПЕРЕД!'), 'go', 0.9); Sound.play('super'); } }
    } else {
      st.time += dt; const v = p.def.speed * Math.max(0.42, 0.62 - st.fails * 0.05), rv = st.rv; let left = v * dt;
      while (left > 0 && rv.seg < st.items.length - 1) { const a = st.items[rv.seg], b = st.items[rv.seg + 1], L = Math.hypot(b.x - a.x, b.y - a.y) || 1, rest = (1 - rv.k) * L; if (left >= rest) { left -= rest; rv.seg++; rv.k = 0; } else { rv.k += left / L; left = 0; } }
      { const a = st.items[rv.seg], b = st.items[Math.min(rv.seg + 1, st.items.length - 1)]; rv.x = a.x + (b.x - a.x) * rv.k; rv.y = a.y + (b.y - a.y) * rv.k; rv.aim = Math.atan2(b.y - a.y, b.x - a.x); }
      const it = st.items[st.step]; if (it && near(it, 1.2)) { it.got = true; st.step++; Sound.play('coin', 0.7); burstFx(it.x, it.y, 10, '#ffe46b', { smax: 3, life: 0.4 }); }
      for (const pd of st.pads) if (!pd.cd && near(pd, 0.9)) { pd.cd = 4; p.boostT = 2.2; p.boostF = 1.55; Sound.play('swish'); burstFx(pd.x, pd.y, 12, '#7ff0ff', { smax: 4, life: 0.4 }); toast('⚡ ' + stTxt('Прискорення!'), 'good'); }
      if (st.step >= st.items.length) { st.run = false; toast('🏆 ' + stTxt('Ти обігнав Привида!') + ' ' + st.time.toFixed(1) + stTxt('с'), 'good'); p2xTaskDone(W2, R2, st); }
      else if (rv.seg >= st.items.length - 1) { st.run = false; st.fails++; st.wait = 2; for (const q of st.items) q.got = false; Sound.play('deny'); setBanner(stTxt('Привид переміг!'), 'bad', 1.4); toast('👻 ' + stTxt('Спробуй ще: стань на СТАРТ. Привид трохи втомився.'), 'bad'); }
    }
  }
  if (st.t === 'boss' && st.spot) {
    if (!near(st.spot, 5)) st.away = true;
    if (st.away && !st.busy && near(st.spot, 3) && !modalOpen() && !W2.sayPending) {
      st.busy = true; st.away = false; const id = st.def.foe;
      const win = () => { p2wTalk(MB_WIN[id], () => { st.busy = false; p2xTaskDone(W2, R2, st); burstFx(st.spot.x, st.spot.y, 40, '#7ff0ff', { smax: 6, life: 1 }); shake(0.5, st.spot.x, st.spot.y); }); };
      p2wTalk(MB_TALK[id], () => { p2mbStart(id, win); if (ST.B && ST.B.mb) ST.B.mb.onQuit = () => { st.busy = false; }; });
    }
  }
};
const _rbFUN = renderBattle;
renderBattle = function (dt) {
  _rbFUN(dt);
  const W2 = G && G.p2w; if (!W2 || !W2.tasks) return; const R2 = P2W.regs[W2.reg], st = R2 && W2.tasks[R2.i]; if (!st || st.done) return;
  const c = R.ctx, ts = R.ts, sx = (x) => R.W / 2 + (x - G.cam.x) * ts, sy = (y) => R.H / 2 + (y - G.cam.y) * ts, p = G.player, font = getComputedStyle(document.body).fontFamily;
  c.save(); c.setTransform(R.k, 0, 0, R.k, 0, 0); c.textAlign = 'center'; c.textBaseline = 'middle';
  if (st.t === 'race2' && st.items.length > 1) {
    c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 3; c.setLineDash([10, 10]); c.lineDashOffset = -R.t * 30; c.beginPath(); st.items.forEach((it, i) => { if (i) c.lineTo(sx(it.x), sy(it.y)); else c.moveTo(sx(it.x), sy(it.y)); }); c.stroke(); c.setLineDash([]);
    for (const pd of st.pads) { const x = sx(pd.x), y = sy(pd.y); c.globalAlpha = pd.cd ? 0.25 : 0.9; c.fillStyle = '#0a2a4a'; rrPath(c, x - ts * 0.4, y - ts * 0.4, ts * 0.8, ts * 0.8, ts * 0.15); c.fill(); c.strokeStyle = '#7ff0ff'; c.lineWidth = 3; c.stroke(); for (let i = 0; i < 3; i++) { const o = ((R.t * 2 + i / 3) % 1 - 0.5) * ts * 0.5; c.beginPath(); c.moveTo(x - ts * 0.2, y + o + ts * 0.08); c.lineTo(x, y + o - ts * 0.08); c.lineTo(x + ts * 0.2, y + o + ts * 0.08); c.stroke(); } c.globalAlpha = 1; }
    st.items.forEach((it, i) => {
      const x = sx(it.x), y = sy(it.y), next = st.run ? i === st.step : i === 0, last = i === st.items.length - 1;
      c.strokeStyle = it.got ? '#5dff7a' : next ? '#ffe46b' : 'rgba(255,255,255,0.7)'; c.lineWidth = next ? 6 : 4; circPath(c, x, y, ts * (0.5 + (next ? Math.sin(R.t * 6) * 0.06 : 0))); c.stroke();
      if (last || i === 0) { for (let a = 0; a < 4; a++) for (let b = 0; b < 2; b++) { c.fillStyle = (a + b) % 2 ? '#160c2c' : '#fff'; c.fillRect(x - ts * 0.3 + a * ts * 0.15, y - ts * 1.05 + b * ts * 0.15, ts * 0.15, ts * 0.15); } }
      c.fillStyle = '#fff'; c.strokeStyle = '#160c2c'; c.lineWidth = 4; c.font = '900 ' + Math.round(ts * 0.36) + 'px ' + font; const lb = i === 0 ? stTxt('СТАРТ') : last ? stTxt('ФІНІШ') : String(i); c.strokeText(lb, x, y); c.fillText(lb, x, y);
    });
    const rv = st.run ? st.rv : { x: st.items[0].x + 0.9, y: st.items[0].y, aim: 0 };
    { const x = sx(rv.x), y = sy(rv.y) + Math.sin(R.t * 5) * 3; c.globalAlpha = 0.7; c.fillStyle = 'rgba(127,240,255,0.25)'; circPath(c, x, y - ts * 0.3, ts * 0.75); c.fill(); try { _drawChar2D(c, lookOf('klepka', 'base'), x, y, ts, { t: R.t * (st.run ? 3 : 1), aim: rv.aim || 0, noShadow: true, flat: true }); } catch (e) { /* */ } c.globalAlpha = 1; c.fillStyle = '#7ff0ff'; c.font = '800 13px ' + font; c.fillText('👻 ' + stTxt('Привид-гонщик'), x, y - ts * 1.1); }
    if (st.run && p) { const it = st.items[st.step]; if (it) { const a = Math.atan2(it.y - p.y, it.x - p.x), cx = R.W / 2 + Math.cos(a) * 90, cy = R.H / 2 + Math.sin(a) * 90; c.translate(cx, cy); c.rotate(a); c.fillStyle = '#ffe46b'; c.strokeStyle = '#160c2c'; c.lineWidth = 3; c.beginPath(); c.moveTo(18, 0); c.lineTo(-10, -12); c.lineTo(-4, 0); c.lineTo(-10, 12); c.closePath(); c.fill(); c.stroke(); c.setTransform(R.k, 0, 0, R.k, 0, 0); }
      const t = '🏁 ' + stTxt('Ти') + ': ' + (st.step - 1) + '/' + (st.items.length - 1) + '   👻 ' + st.rv.seg + '/' + (st.items.length - 1) + '   ⏱ ' + st.time.toFixed(1); c.font = '900 20px ' + font; c.strokeStyle = '#160c2c'; c.lineWidth = 5; c.fillStyle = '#fff'; c.strokeText(t, R.W / 2, 96); c.fillText(t, R.W / 2, 96); }
  }
  if (st.t === 'boss' && st.spot) { const x = sx(st.spot.x), y = sy(st.spot.y); c.fillStyle = 'rgba(255,42,60,' + (0.12 + 0.08 * Math.sin(R.t * 3)) + ')'; circPath(c, x, y, ts * 3); c.fill(); try { _drawChar2D(c, { type: st.def.foe }, x, y + ts * 0.4, ts * 2.2, { t: R.t, aim: Math.PI / 2, noShadow: true, flat: true }); } catch (e) { /* */ } c.fillStyle = '#ff5a6a'; c.strokeStyle = '#160c2c'; c.lineWidth = 4; c.font = '900 15px ' + font; const n = '☠ ' + stTxt(FOES[st.def.foe].name); c.strokeText(n, x, y - ts * 2.3); c.fillText(n, x, y - ts * 2.3); }
  c.restore();
};
