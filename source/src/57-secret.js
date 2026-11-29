/* ===================== ТАЄМНА КНОПКА В МЕНЮ: «ДАЛІ БУДЕ…» ===================== */
/* Ледь помітна червона кнопка на фоні лобі. Сцена: Боб і Нуль — мутанти — говорять про ритуал Великого Мага.
   Вони помічають тебе (Шепотуна), і треба тікати коридором до дверей. Потім — «Далі буде…». */
CHAR_DRAW.mutnul = function (ctx, P) {
  const t = P.t; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const sw = Math.sin(t * 7) * 0.03;
  /* ноги */
  ctx.strokeStyle = '#2a2238'; ctx.lineWidth = 0.13; ctx.beginPath(); ctx.moveTo(-0.12, -0.45); ctx.lineTo(-0.16 - sw, 0); ctx.moveTo(0.12, -0.45); ctx.lineTo(0.18 + sw, 0); ctx.stroke();
  /* тулуб — порваний комбінезон */
  ctx.fillStyle = '#3a5aa0'; ctx.strokeStyle = '#0a0610'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(-0.24, -0.45); ctx.lineTo(-0.2, -0.95); ctx.lineTo(0.22, -0.97); ctx.lineTo(0.26, -0.45); ctx.lineTo(0.1, -0.5); ctx.lineTo(0, -0.42); ctx.lineTo(-0.1, -0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#6a0a1a'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(-0.15, -0.8); ctx.lineTo(-0.05, -0.65); ctx.lineTo(-0.12, -0.55); ctx.moveTo(0.1, -0.9); ctx.lineTo(0.16, -0.7); ctx.stroke();
  /* одна довга рука з кігтями, замість другої — обрубок */
  ctx.strokeStyle = '#0a0610'; ctx.lineWidth = 0.12; ctx.beginPath(); ctx.moveTo(0.2, -0.9); ctx.lineTo(0.48, -0.6 + sw); ctx.lineTo(0.55, -0.2); ctx.stroke();
  ctx.strokeStyle = '#d8cfc4'; ctx.lineWidth = 0.08; ctx.beginPath(); ctx.moveTo(0.2, -0.9); ctx.lineTo(0.48, -0.6 + sw); ctx.lineTo(0.55, -0.2); ctx.stroke();
  ctx.fillStyle = '#ffffff'; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(0.55, -0.2); ctx.lineTo(0.55 + i * 0.07, -0.05); ctx.lineTo(0.57 + i * 0.02, -0.16); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = '#6a0a1a'; ctx.strokeStyle = '#0a0610'; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.ellipse(-0.24, -0.88, 0.07, 0.06, 0, 0, TAU); ctx.fill(); ctx.stroke();
  /* голова: розколота жовта каска, одне око червоне, другого немає */
  ctx.fillStyle = '#e8c8a8'; ctx.beginPath(); ctx.ellipse(0, -1.12, 0.2, 0.2, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(-0.22, -1.14); ctx.quadraticCurveTo(0, -1.45, 0.22, -1.14); ctx.lineTo(0.12, -1.18); ctx.lineTo(0.05, -1.12); ctx.lineTo(-0.04, -1.2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#0a0610'; circPath(ctx, 0.08, -1.1, 0.055); ctx.fill();
  ctx.fillStyle = '#fff'; circPath(ctx, -0.08, -1.1, 0.05); ctx.fill(); ctx.fillStyle = '#ff2a3c'; circPath(ctx, -0.08, -1.1, 0.025); ctx.fill();
  ctx.strokeStyle = '#2a1e2e'; ctx.lineWidth = 0.015; ctx.beginPath(); ctx.moveTo(-0.1, -0.99); ctx.lineTo(0.1, -1.0); ctx.stroke();
  /* темно-червоні патьоки й тріщини (мультяшно) */
  ctx.fillStyle = '#7a0a1a'; for (const [x, y, l] of [[0.08, -1.05, 0.1], [-0.2, -0.82, 0.14], [0.02, -0.7, 0.08]]) { ctx.fillRect(x - 0.012, y, 0.024, l); circPath(ctx, x, y + l, 0.018); ctx.fill(); }
  if (Math.random() < 0.15) { ctx.fillStyle = 'rgba(255,42,60,0.4)'; ctx.fillRect(-0.4, -1.3 + Math.random() * 1.2, 0.8, 0.03); }
  ctx.restore();
};
CHAR_DRAW.mutbob = function (ctx, P) {
  const t = P.t; ctx.save(); ctx.lineCap = 'round';
  /* чорне тіло-плащ із щупальцями */
  ctx.fillStyle = '#050308'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.02;
  ctx.beginPath(); ctx.moveTo(-0.32, 0); ctx.quadraticCurveTo(-0.4, -0.7, -0.18, -1.15); ctx.quadraticCurveTo(0, -1.35, 0.18, -1.15); ctx.quadraticCurveTo(0.4, -0.7, 0.32, 0);
  for (let i = 0; i < 6; i++) ctx.lineTo(0.32 - (i + 0.5) * 0.107, (i % 2 ? 0 : -0.08) + Math.sin(t * 5 + i) * 0.03); ctx.closePath(); ctx.fill(); ctx.stroke();
  /* зайві руки */
  for (const s of [-1, 1]) for (let j = 0; j < 2; j++) { const y = -0.85 + j * 0.25, a = Math.sin(t * 3 + j + s) * 0.1; ctx.strokeStyle = '#050308'; ctx.lineWidth = 0.07; ctx.beginPath(); ctx.moveTo(s * 0.2, y); ctx.quadraticCurveTo(s * 0.5, y - 0.15 + a, s * 0.62, y + 0.1 + a); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.012; ctx.stroke(); }
  /* багато очей */
  const eyes = [[-0.08, -1.0, 0.04], [0.08, -1.0, 0.04], [0, -1.12, 0.03], [-0.16, -0.88, 0.025], [0.16, -0.88, 0.025], [0, -0.82, 0.03]];
  for (const [x, y, r] of eyes) { const bl = Math.sin(t * 2 + x * 20) > 0.92 ? 0.15 : 1; ctx.fillStyle = '#ff2a3c'; ctx.shadowColor = '#ff2a3c'; ctx.shadowBlur = 8; ctx.beginPath(); ctx.ellipse(x, y, r, r * bl, 0, 0, TAU); ctx.fill(); }
  ctx.shadowBlur = 0;
  /* розірвана посмішка */
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.015; ctx.beginPath(); ctx.moveTo(-0.12, -0.72); for (let i = 0; i <= 8; i++) ctx.lineTo(-0.12 + i * 0.03, -0.72 + (i % 2 ? 0.025 : -0.01)); ctx.stroke();
  if (Math.random() < 0.2) { ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(-0.4, -1.3 + Math.random() * 1.3, 0.8, 0.02); }
  ctx.restore();
};
const SEC_LINES = [['🎩 Боб', 'Нулю… Колби майже повні. Ще трохи душ — і ритуал можна починати.'], ['🙂 Нуль', 'Гравці такі довірливі, Бобе. Натиснув «Грати» — і душа вже наша. Ха-ха…'], ['🎩 Боб', 'Великий Маг повстане, коли зберемо тисячу. Він дасть нам нові тіла. Наші вже… розвалюються.'],
  ['🙂 Нуль', 'Подивись на мене. Ні руки, ні ока. Код тріщить по швах. Я більше не можу так.'], ['🎩 Боб', 'Терпи. Залишилась остання душа. Найстаріша. Та, що сто років стоїть у кутку полігону.'], ['🙂 Нуль', 'Шепотун… Його душа — ключ до ритуалу.'], ['📢', '…хрусь. Під твоєю ногою тріснула колба.'], ['🎩 Боб', 'Хто тут?!'], ['🙂 Нуль', 'ЦЕ ВІН! ЛОВИ ЙОГО!']];
function secTalk(i) {
  if (i >= SEC_LINES.length) { secShowEnd(); return; }
  const [who, txt] = SEC_LINES[i];
  const el = document.getElementById('secScene'); if (!el) return;
  el.querySelector('.sec-who').textContent = stTxt(who); el.querySelector('.sec-txt').textContent = stTxt(txt);
  el.dataset.i = i; if (i === SEC_LINES.length - 1) { el.classList.add('shake'); Sound.play('warn', 1); vibrate([60, 30, 120]); }
}
function secStart() {
  if (document.getElementById('secScene')) return;
  Sound.stopMusic(); Sound.startMusic('st_dread');
  const el = document.createElement('div'); el.id = 'secScene';
  el.innerHTML = '<canvas></canvas><div class="sec-box"><b class="sec-who"></b><p class="sec-txt"></p><small>' + stTxt('Натисни, щоб продовжити') + '</small></div>';
  document.getElementById('stage').appendChild(el);
  const cv = el.querySelector('canvas'), c = cv.getContext('2d'); let raf = 0, t0 = performance.now();
  const draw = (now) => {
    if (!document.getElementById('secScene')) return; const t = (now - t0) / 1000, W = el.clientWidth, H = el.clientHeight; if (cv.width !== W) { cv.width = W; cv.height = H; }
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#050008'); g.addColorStop(1, '#1a0010'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 7; i++) { const x = W * (0.08 + i * 0.14); c.fillStyle = 'rgba(127,240,255,' + (0.12 + 0.08 * Math.sin(t * 2 + i)) + ')'; c.fillRect(x - 14, H * 0.2, 28, H * 0.45); c.strokeStyle = 'rgba(200,240,255,0.4)'; c.strokeRect(x - 14, H * 0.2, 28, H * 0.45); }
    c.fillStyle = 'rgba(255,42,60,' + (0.15 + 0.1 * Math.sin(t * 3)) + ')'; c.beginPath(); c.ellipse(W / 2, H * 0.72, W * 0.28, H * 0.06, 0, 0, TAU); c.fill();
    const s = Math.min(W, H) * 0.5;
    try { _drawChar2D(c, { type: 'mutbob' }, W * 0.33, H * 0.72, s, { t, aim: 0, noShadow: true, flat: true }); _drawChar2D(c, { type: 'mutnul' }, W * 0.66, H * 0.72, s * 0.85, { t, aim: Math.PI, noShadow: true, flat: true }); } catch (e) { /* */ }
    if (Math.random() < 0.05) { c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(0, Math.random() * H, W, 3); }
    raf = requestAnimationFrame(draw);
  };
  raf = requestAnimationFrame(draw); el._raf = raf;
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); Sound.play('click'); secTalk(+(el.dataset.i || 0) + 1); });
  secTalk(0);
}
function secClose() { const el = document.getElementById('secScene'); if (el) { cancelAnimationFrame(el._raf); el.remove(); } }
/* погоня: коридор, двоє мутантів, двері */
function secShowEnd() {
  secClose();
  const rows = []; const W = 70, H = 11; for (let y = 0; y < H; y++) { let r = ''; for (let x = 0; x < W; x++) { const edge = y === 0 || y === H - 1 || x === 0 || x === W - 1; let ch = edge ? '#' : '.'; if (!edge && x > 6 && x < W - 4 && x % 7 === 0 && (y < 4 || y > 6) && (x / 7) % 2 === 0) ch = '#'; if (!edge && x > 6 && x < W - 4 && x % 7 === 3 && (y > 3 && y < 7) && (x % 2)) ch = '#'; r += ch; } rows.push(r); }
  rows[5] = rows[5].slice(0, 12) + '1' + rows[5].slice(13);
  MAPS.secret = { mode: 'training', name: '', theme: 'st_core', full: rows };
  G = null; const side = S.trainSide; S.trainSide = 'bottom';
  startMatch({ modeId: 'training', mapId: 'secret', brawler: 'klepka', skin: 'base', level: 6, gad: false, star: false, hyp: false, friends: [], skill: 0.5, ranked: false, customMap: true, secretRun: true });
  S.trainSide = side; resetInput(); UI.enterBattle(); Sound.stopMusic(); Sound.startMusic('st_p2rock');
}
const _smSEC = startMatch;
startMatch = function (cfg) {
  const r = _smSEC(cfg); if (!cfg || !cfg.secretRun || !G) return r;
  G.custom = true; G.horror = null; G.fighters = G.fighters.filter((f) => f.isPlayer);
  const p = G.player; p.look = Object.assign({}, HORROR_LOOK); p.name = stTxt('Шепотун'); p.spawn = { x: p.x, y: p.y };
  const mk = (type, name, x, y, sp) => { const f = makeFighter(DUMMY_DEF, { name, level: 1, team: 1, x, y, dummy: { kind: 'static' } }); f.look = { type }; f.invuln = 1e9; f.maxHp = f.hp = 100; f.secMut = sp; f.giant = 1.5; f.vis = new Array(G.teams.length).fill(true); G.fighters.push(f); return f; };
  G.sec = { door: { x: G.w - 2.5, y: 5.5 }, a: mk('mutnul', stTxt('Нуль'), 1.6, 3.5, 0.9), b: mk('mutbob', stTxt('Боб'), 1.6, 7.5, 0.84), t: 0, over: false };
  setTimeout(() => { if (G && G.sec) setBanner('🏃 ' + stTxt('ТІКАЙ ДО ДВЕРЕЙ!'), 'bad', 1.8); }, 300);
  return r;
};
const _stepSEC = stepPlay;
stepPlay = function (dt) {
  _stepSEC(dt);
  const Sx = G && G.sec; if (!Sx || Sx.over || !G.player || G.paused) return; const p = G.player; Sx.t += dt;
  for (const m of [Sx.a, Sx.b]) {
    const d = Math.hypot(p.x - m.x, p.y - m.y); if (Sx.t < 2) continue;
    const sp = speedOf(p) * m.secMut * dt * (1 + Math.min(0.15, Sx.t * 0.004)); moveCollide(m, (p.x - m.x) / d * sp, (p.y - m.y) / d * sp); m.facing = Math.atan2(p.y - m.y, p.x - m.x); m.moving = true;
    if (d < 0.85 && !p.dead) { Sx.over = true; shake(1, p.x, p.y); Sound.play('die', 1); setTimeout(() => { if (G && G.sec === Sx) secCaught(); }, 600); return; }
  }
  if (Math.hypot(p.x - Sx.door.x, p.y - Sx.door.y) < 1.3) { Sx.over = true; secToBe(); }
};
function secCaught() {
  G.paused = true; ACT.secRetry = () => { closeModal(); secShowEnd(); }; ACT.secQuit = () => { closeModal(); G = null; resetInput(); UI.show('lobby'); Sound.stopMusic(); Sound.startMusic('lobby'); };
  openModal({ title: '💀 ' + stTxt('Тебе спіймали'), body: '<p>' + stTxt('Нуль і Боб схопили Шепотуна. Спробуй ще раз — двері зовсім близько.') + '</p>', actions: [{ label: 'Ще раз', c: 'green', act: 'secRetry' }, { label: 'У лобі', c: 'dark', act: 'secQuit' }] });
}
function secToBe() {
  Sound.stopMusic(); Sound.play('boom', 1);
  const el = document.createElement('div'); el.id = 'secEnd'; el.innerHTML = '<div class="o3">' + stTxt('ДАЛІ БУДЕ…') + '</div><small>TO BE CONTINUED</small>';
  document.getElementById('stage').appendChild(el);
  el.addEventListener('pointerdown', () => { el.remove(); G = null; resetInput(); UI.show('lobby'); Sound.startMusic('lobby'); });
  setTimeout(() => el.classList.add('on'), 30);
}
/* мутанти й двері в коридорі */
const _rbSEC = renderBattle;
renderBattle = function (dt) {
  _rbSEC(dt);
  const Sx = G && G.sec; if (!Sx) return; const c = R.ctx, ts = R.ts, x = R.W / 2 + (Sx.door.x - G.cam.x) * ts, y = R.H / 2 + (Sx.door.y - G.cam.y) * ts;
  c.save(); c.setTransform(R.k, 0, 0, R.k, 0, 0);
  c.fillStyle = 'rgba(255,255,255,' + (0.25 + 0.15 * Math.sin(R.t * 4)) + ')'; c.fillRect(x - ts * 0.6, y - ts * 1.6, ts * 1.2, ts * 2); c.fillStyle = '#3a2a1a'; c.strokeStyle = '#160c2c'; c.lineWidth = 3; c.fillRect(x - ts * 0.5, y - ts * 1.5, ts, ts * 1.8); c.strokeRect(x - ts * 0.5, y - ts * 1.5, ts, ts * 1.8); c.fillStyle = '#ffd23f'; circPath(c, x + ts * 0.3, y - ts * 0.6, ts * 0.08); c.fill();
  const g = c.createRadialGradient(R.W / 2, R.H / 2, R.H * 0.2, R.W / 2, R.H / 2, R.W * 0.65); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,0,10,0.8)'); c.fillStyle = g; c.fillRect(0, 0, R.W, R.H);
  c.restore();
};
/* сама кнопка — маленька червона на фоні лобі */
const _renderSEC = UI.render;
UI.render = function (id, a) {
  const r = _renderSEC.call(this, id, a);
  if (id === 'lobby') { const scr = document.getElementById('s-lobby'); if (scr && !scr.querySelector('#secBtn')) { const b = document.createElement('button'); b.id = 'secBtn'; b.setAttribute('aria-label', '?'); b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); setTimeout(secStart, 120); }, true); scr.appendChild(b); } }
  return r;
};
(function () { const st = document.createElement('style'); st.textContent = '#secBtn{position:absolute;left:23%;top:44%;width:18px;height:18px;border-radius:50%;background:#c0101e;border:2px solid #5a0010;opacity:.6;z-index:30;padding:0;box-shadow:0 0 6px rgba(255,0,30,.5)}#secBtn:active{opacity:1}' +
  '#secScene{position:absolute;inset:0;z-index:120;background:#000}#secScene canvas{position:absolute;inset:0;width:100%;height:100%}#secScene.shake{animation:secsh .3s 4}@keyframes secsh{0%,100%{transform:translate(0,0)}25%{transform:translate(-8px,4px)}75%{transform:translate(8px,-4px)}}' +
  '.sec-box{position:absolute;left:50%;bottom:calc(var(--sb,0px) + 16px);transform:translateX(-50%);width:min(760px,92%);background:rgba(0,0,0,.85);border:3px solid #fff;border-radius:6px;padding:12px 18px;color:#fff;font:700 18px/1.35 var(--font-body)}.sec-box b{color:#ff4867}.sec-box p{margin:6px 0}.sec-box small{opacity:.6}' +
  '#secEnd{position:absolute;inset:0;z-index:130;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;opacity:0;transition:opacity 1.5s}#secEnd.on{opacity:1}#secEnd .o3{font:900 64px var(--font-display);color:#ff2a3c;letter-spacing:4px}#secEnd small{font:800 20px var(--font-body);opacity:.7;margin-top:8px}'; document.head.appendChild(st); })();
