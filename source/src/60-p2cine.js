/* ===================== ЧАСТИНА 2: ДІАЛОГИ З ПОРТРЕТАМИ, КАТСЦЕНИ, СТРАХ, ФІНАЛ «СПРАВЖНЄ ЖИТТЯ» ===================== */
/* ---- стіни в другій частині не руйнуються (інакше можна обійти двері) ---- */
const _btCINE = breakTile;
breakTile = function (tx, ty) { if (G && (G.p2w || G.sec)) return; return _btCINE(tx, ty); };
/* ---- портрети ---- */
const RICH_LOOK = NPC_LOOK({ body: '#4a6a9a', skin: '#f2c49c', hair: '#5a3a1a', hs: 1, wp: 0 });
function dlgPortrait(who) {
  const w = String(who || '');
  if (w.includes('Шепотун')) return HORROR_LOOK; if (w.includes('Боб')) return lookOf(BR.bob ? 'bob' : 'klepka', 'base'); if (w.includes('Нуль')) return lookOf('klepka', 'base');
  if (w.includes('Річард')) return RICH_LOOK; if (w.includes('Мурчик')) return lookOf(BR.kotyk ? 'kotyk' : 'klepka', 'base'); if (w.includes('???') || w.includes('❓')) return { type: 'p2mon' }; if (w.includes('👻')) return 'ghost';
  const W2 = G && G.p2w; if (W2 && W2.npcs) { const n = W2.npcs.find((q) => w.includes(stTxt(q.N.n)) || w.includes(q.N.n)); if (n) return n.f.look; }
  return null;
}
/* ---- діалог: рамка внизу, портрет, текст друкується по літері ---- */
const DLG = { on: false };
const _moCINE = modalOpen;
modalOpen = function () { return _moCINE() || DLG.on || CINE.on; };
function dlgEl() {
  let el = document.getElementById('p2dlg');
  if (!el) { el = document.createElement('div'); el.id = 'p2dlg'; el.innerHTML = '<canvas width="220" height="220"></canvas><div class="dl-r"><b></b><p></p><small>▼</small></div>'; document.getElementById('stage').appendChild(el); el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); dlgTap(); }); }
  return el;
}
function dlgShow(who, txt, done) {
  const el = dlgEl(); DLG.on = true; DLG.done = done; DLG.full = stTxt(txt); DLG.n = 0; DLG.who = who; DLG.look = dlgPortrait(who);
  el.classList.add('on'); el.classList.toggle('nar', !DLG.look); el.querySelector('b').textContent = stTxt(who); el.querySelector('p').textContent = '';
  cancelAnimationFrame(DLG.raf); const cv = el.querySelector('canvas'), c = cv.getContext('2d'), t0 = performance.now();
  const tick = (now) => {
    if (!DLG.on) return; const t = (now - t0) / 1000;
    if (DLG.n < DLG.full.length) { DLG.n = Math.min(DLG.full.length, DLG.n + 1); el.querySelector('p').textContent = DLG.full.slice(0, DLG.n); if (DLG.n % 3 === 0) Sound.play('click', 0.12); }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, 220, 220);
    if (DLG.look === 'ghost') { c.fillStyle = '#e0f8ff'; c.beginPath(); c.arc(110, 100, 60, Math.PI, 0); c.lineTo(170, 190); for (let i = 0; i < 5; i++) c.lineTo(170 - i * 15 - 7, 175 + (i % 2) * 15); c.lineTo(50, 190); c.closePath(); c.fill(); c.fillStyle = '#160c2c'; c.beginPath(); c.arc(88, 100, 10, 0, TAU); c.arc(132, 100, 10, 0, TAU); c.fill(); }
    else if (DLG.look) { try { _drawChar2D(c, DLG.look, 110, DLG.look.type === 'p2mon' ? 330 : 205 + Math.sin(t * 2) * 3, DLG.look.type === 'p2mon' ? 170 : 150, { t, aim: Math.PI / 2, noShadow: true, flat: true }); } catch (e) { /* */ } }
    DLG.raf = requestAnimationFrame(tick);
  };
  DLG.raf = requestAnimationFrame(tick);
}
function dlgTap() { if (!DLG.on) return; if (DLG.n < DLG.full.length) { DLG.n = DLG.full.length; dlgEl().querySelector('p').textContent = DLG.full; return; } const d = DLG.done; DLG.on = false; dlgEl().classList.remove('on'); cancelAnimationFrame(DLG.raf); if (d) d(); }
function dlgRun(lines, after) { let i = 0; const next = () => { if (i >= lines.length) { if (after) after(); return; } const [w, t] = lines[i++]; dlgShow(w, t, next); }; next(); }
/* p2wTalk тепер показує гарний діалог замість вікна */
p2wTalk = function (lines, after) {
  if (!G) return; G.paused = true;
  ACT.p2wNext = () => dlgTap();
  dlgRun(lines, () => { if (G) G.paused = false; if (after) after(); });
};
/* ---- катсцени: чорні смуги, кадри, діалоги ---- */
const CINE = { on: false };
function cinePlay(shots, done) {
  if (G) G.paused = true; CINE.on = true;
  let el = document.getElementById('cine'); if (!el) { el = document.createElement('div'); el.id = 'cine'; el.innerHTML = '<canvas></canvas><i class="cb t"></i><i class="cb b"></i>'; document.getElementById('stage').appendChild(el); }
  el.classList.add('on'); const cv = el.querySelector('canvas'), c = cv.getContext('2d');
  let si = 0, st = 0, last = performance.now(), waiting = false;
  const loop = (now) => {
    if (!CINE.on) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; st += dt;
    const W = el.clientWidth, H = el.clientHeight; if (cv.width !== W) { cv.width = W; cv.height = H; }
    const S0 = shots[si]; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.save(); try { S0.draw(c, st, W, H); } catch (e) { /* */ } c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
    if (S0.fadeIn && st < S0.fadeIn) { c.fillStyle = 'rgba(0,0,0,' + (1 - st / S0.fadeIn) + ')'; c.fillRect(0, 0, W, H); }
    if (!waiting && st >= (S0.wait || 0.6)) { waiting = true; dlgRun(S0.lines || [], () => { const go = () => { si++; st = 0; waiting = false; if (si >= shots.length) { CINE.on = false; el.classList.remove('on'); if (G) G.paused = false; if (done) done(); } }; if (S0.after) setTimeout(go, S0.after * 1000); else go(); }); }
    CINE.raf = requestAnimationFrame(loop);
  };
  CINE.raf = requestAnimationFrame(loop);
}
/* ---- малюнки для катсцен ---- */
function cnLab(c, t, W, H, dark) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#030008'); g.addColorStop(1, '#12001a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 14; i++) { const x = ((i * 120 + row * 60 - t * 20 * (row + 1)) % (W + 120) + W + 120) % (W + 120) - 60, y = H * (0.15 + row * 0.22), s = 1 - row * 0.2;
    c.fillStyle = 'rgba(127,240,255,' + (0.1 + 0.08 * Math.sin(t * 2 + i + row)) * s + ')'; c.fillRect(x - 12 * s, y, 24 * s, 70 * s); c.strokeStyle = 'rgba(200,240,255,' + 0.3 * s + ')'; c.strokeRect(x - 12 * s, y, 24 * s, 70 * s);
    c.fillStyle = 'rgba(230,250,255,' + 0.6 * s + ')'; c.beginPath(); c.arc(x, y + 40 * s + Math.sin(t * 2 + i) * 4, 5 * s, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(0,0,0,' + (dark || 0.35) + ')'; c.fillRect(0, 0, W, H);
}
function cnShake(c, k) { c.translate((Math.random() - 0.5) * k, (Math.random() - 0.5) * k); }
function cnRich(c, x, y, s, t, back) { c.save(); try { _drawChar2D(c, RICH_LOOK, x, y, s, { t, aim: back ? -Math.PI / 2 : Math.PI / 2, noShadow: true, flat: true }); } catch (e) { /* */ } c.restore(); }
function cnCity(c, t, W, H, x0, y0, w, h, portal) {
  c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip();
  const sky = c.createLinearGradient(0, y0, 0, y0 + h); sky.addColorStop(0, portal ? '#3a1060' : '#6ab8ff'); sky.addColorStop(1, portal ? '#a04080' : '#ffe0b0'); c.fillStyle = sky; c.fillRect(x0, y0, w, h);
  if (!portal) { c.fillStyle = '#fff6c2'; c.beginPath(); c.arc(x0 + w * 0.8, y0 + h * 0.2, h * 0.08, 0, TAU); c.fill(); }
  for (let i = 0; i < 4; i++) { const cx = x0 + ((i * w * 0.31 + t * 12) % (w + 160)) - 80, cy = y0 + h * (0.12 + (i % 2) * 0.08); c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.ellipse(cx, cy, 50, 16, 0, 0, TAU); c.ellipse(cx + 30, cy - 8, 30, 14, 0, 0, TAU); c.fill(); }
  /* три шари будинків з вікнами */
  const rnd = mulberry(7);
  for (let layer = 0; layer < 3; layer++) {
    const base = y0 + h * (0.55 + layer * 0.14), col = ['#7a8aa8', '#4a5a7a', '#2a3048'][layer];
    let x = x0 - 20; while (x < x0 + w + 20) { const bw = 30 + rnd() * (50 + layer * 20), bh = h * (0.18 + rnd() * (0.4 - layer * 0.08));
      c.fillStyle = col; c.fillRect(x, base - bh, bw, bh + h); if (rnd() < 0.3) { c.fillRect(x + bw * 0.4, base - bh - 18, 3, 18); }
      c.fillStyle = layer === 2 ? 'rgba(255,230,150,0.85)' : 'rgba(255,240,200,0.45)'; for (let wy = base - bh + 6; wy < base - 4; wy += 10 + layer * 2) for (let wx = x + 4; wx < x + bw - 6; wx += 8 + layer * 2) if (rnd() < 0.55) c.fillRect(wx, wy, 4 + layer, 5 + layer);
      x += bw + 2 + rnd() * 6; }
  }
  /* дорога й машини */
  const ry = y0 + h * 0.9; c.fillStyle = '#2a2a33'; c.fillRect(x0, ry, w, h * 0.1); c.fillStyle = '#ffe46b'; for (let x = x0; x < x0 + w; x += 40) c.fillRect(x + ((t * 60) % 40), ry + h * 0.05, 18, 3);
  for (let i = 0; i < 6; i++) { const cx = x0 + ((i * 170 + t * (60 + i * 15) * (i % 2 ? -1 : 1)) % (w + 100) + w + 100) % (w + 100) - 50, cy = ry + (i % 2 ? h * 0.065 : h * 0.02); c.fillStyle = ['#ff4867', '#38b6ff', '#ffd23f', '#ffffff', '#7dff6a', '#ff8a1a'][i]; c.fillRect(cx, cy, 26, 9); c.fillStyle = '#111'; c.fillRect(cx + 4, cy + 8, 5, 3); c.fillRect(cx + 17, cy + 8, 5, 3); }
  /* птахи */
  if (!portal) { c.strokeStyle = '#222'; c.lineWidth = 1.5; for (let i = 0; i < 5; i++) { const bx = x0 + ((i * 90 + t * 40) % (w + 50)), by = y0 + h * (0.3 + (i % 3) * 0.05) + Math.sin(t * 3 + i) * 5; c.beginPath(); c.moveTo(bx - 6, by); c.quadraticCurveTo(bx - 3, by - 4 * Math.abs(Math.sin(t * 8 + i)), bx, by); c.quadraticCurveTo(bx + 3, by - 4 * Math.abs(Math.sin(t * 8 + i)), bx + 6, by); c.stroke(); } }
  if (portal) {
    const px = x0 + w * 0.5, py = y0 + h * 0.3, R0 = Math.min(h * 0.28, portal * 160);
    for (let i = 0; i < 6; i++) { c.strokeStyle = 'hsla(' + (270 + i * 12) + ',90%,' + (55 + i * 5) + '%,0.8)'; c.lineWidth = 6; c.beginPath(); for (let a = 0; a < TAU * 1.5; a += 0.1) { const r = R0 * (a / (TAU * 1.5)) * (1 - i * 0.1); c.lineTo(px + Math.cos(a + t * 3 + i) * r, py + Math.sin(a + t * 3 + i) * r * 0.6); } c.stroke(); }
    c.fillStyle = 'rgba(255,200,255,0.6)'; c.beginPath(); c.ellipse(px, py, R0 * 0.3, R0 * 0.18, 0, 0, TAU); c.fill();
    /* бійці виходять із порталу */
    if (portal > 0.6) { const n = Math.min(14, Math.floor((portal - 0.6) * 12)); for (let i = 0; i < n; i++) { const d = BRAWLERS[(i * 37) % BRAWLERS.length], k = ((portal - 0.6) * 1.2 - i * 0.08), fx = px + Math.sin(i * 2.3) * R0 * 0.8 * Math.min(1, k * 2), fy = py + Math.max(0, k) * h * 0.5; if (k <= 0) continue; try { _drawChar2D(c, i === 0 ? HORROR_LOOK : d.look, fx, fy, 30 + Math.min(1, k) * 14, { t: t + i, aim: Math.PI / 2, noShadow: true, flat: true }); } catch (e) { /* */ } } }
  }
  c.restore();
}
function cnRoom(c, t, W, H, opts) {
  c.fillStyle = '#d8c8b0'; c.fillRect(0, 0, W, H); c.fillStyle = '#b89a78'; c.fillRect(0, H * 0.78, W, H * 0.22);
  const wx = W * 0.5, wy = H * 0.12, ww = W * 0.42, wh = H * 0.55;
  cnCity(c, t, W, H, wx, wy, ww, wh, opts.portal || 0);
  c.strokeStyle = '#f4f0e8'; c.lineWidth = 14; c.strokeRect(wx, wy, ww, wh); c.lineWidth = 6; c.beginPath(); c.moveTo(wx + ww / 2, wy); c.lineTo(wx + ww / 2, wy + wh); c.stroke();
  c.fillStyle = '#8a3a3a'; c.fillRect(wx - 30, wy - 20, 26, wh + 30); c.fillRect(wx + ww + 4, wy - 20, 26, wh + 30);
  /* ліжко, стіл, монітор із GUN RUN */
  c.fillStyle = '#3a5a9a'; c.fillRect(W * 0.04, H * 0.62, W * 0.3, H * 0.16); c.fillStyle = '#ffffff'; c.fillRect(W * 0.05, H * 0.58, W * 0.08, H * 0.06);
  c.fillStyle = '#6a4a2a'; c.fillRect(W * 0.36, H * 0.6, W * 0.12, H * 0.03); c.fillRect(W * 0.37, H * 0.63, 6, H * 0.15); c.fillRect(W * 0.47, H * 0.63, 6, H * 0.15);
  c.fillStyle = '#111'; c.fillRect(W * 0.375, H * 0.45, W * 0.09, H * 0.14); c.fillStyle = opts.portal ? '#ff2a3c' : '#2a1a5a'; c.fillRect(W * 0.38, H * 0.46, W * 0.08, H * 0.12);
  c.fillStyle = '#ffd23f'; c.font = '900 ' + Math.round(H * 0.035) + 'px ' + getComputedStyle(document.body).fontFamily; c.textAlign = 'center'; c.fillText(opts.portal ? '?̷?̷?̷' : 'GUN RUN', W * 0.42, H * 0.53);
  c.fillStyle = '#5dff7a'; c.fillRect(W * 0.06, H * 0.2, W * 0.1, H * 0.16); c.fillStyle = '#160c2c'; c.font = '800 ' + Math.round(H * 0.02) + 'px ' + getComputedStyle(document.body).fontFamily; c.fillText('12', W * 0.11, H * 0.29);
  if (opts.rich) cnRich(c, opts.rich[0] * W, opts.rich[1] * H, H * 0.38, t, opts.back);
}
function cnEyes(c, t, W, H, open) { const g = H / 2 * Math.min(1, open); c.fillStyle = '#000'; c.fillRect(0, 0, W, H / 2 - g); c.fillRect(0, H / 2 + g, W, H / 2 - g); if (open < 1) { c.fillStyle = 'rgba(0,0,0,' + (1 - open) * 0.6 + ')'; c.fillRect(0, 0, W, H); } }
/* ---- катсцени в лабораторії і на босі ---- */
const _stepCINE = stepPlay;
stepPlay = function (dt) {
  const W2 = G && G.p2w;
  /* перед входом у лабораторію — катсцена */
  if (W2 && !W2.labCine && P2W.regs && G.player && !G.paused && !modalOpen()) { const L = P2W.regs[P2W.regs.length - 1], p = G.player; if (p.x >= L.x0 && p.x < L.x1 && p.y >= L.y0 && p.y < L.y1) { W2.labCine = true; W2.seen[L.i] = 1; W2.sayPending = false;
    cinePlay([{ draw: (c, t, W, H) => cnLab(c, t, W, H, 0.3), fadeIn: 1, wait: 1, lines: [['👁 Шепотун', 'Лабораторія. Сотні полиць. Тисячі колб. Хтось збирав нас роками.'], ['👁 Шепотун', 'Тут холодно… і щось дихає в темряві.']] },
      { draw: (c, t, W, H) => { cnLab(c, t, W, H, 0.55); c.fillStyle = 'rgba(255,42,60,' + (0.5 + 0.5 * Math.sin(t * 6)) + ')'; for (const [x, y] of [[0.3, 0.4], [0.32, 0.4], [0.7, 0.35], [0.72, 0.35], [0.5, 0.25], [0.52, 0.25]]) { c.beginPath(); c.arc(x * W, y * H, 4, 0, TAU); c.fill(); } }, wait: 1.2, lines: [['📢', 'У темряві відкриваються очі. Багато очей.']] }]);
    return; } }
  _stepCINE(dt);
};
/* бос: катсцена появи замість простого діалогу */
const _p2uStartCINE = p2uStart;
p2uStart = function () {
  const W2 = G && G.p2w; if (W2 && !W2.bossCine) { W2.bossCine = true;
    cinePlay([{ draw: (c, t, W, H) => { cnLab(c, t, W, H, 0.4); cnShake(c, Math.min(12, t * 6)); c.fillStyle = 'rgba(200,240,255,0.7)'; for (let i = 0; i < 40; i++) { const a = i * 0.7, d = t * 120 * (1 + (i % 5) * 0.2); c.fillRect(W / 2 + Math.cos(a) * d, H * 0.6 + Math.sin(a) * d * 0.5, 4, 4); } }, wait: 0.8, lines: [['📢', 'Усі колби лопаються одночасно. Скло летить, як сніг.']] },
      { draw: (c, t, W, H) => { cnLab(c, t, W, H, 0.6); cnShake(c, 6); const s = Math.min(1, t / 2); try { _drawChar2D(c, { type: 'p2mon' }, W / 2, H * (1.25 - 0.35 * s), H * 0.55, { t, aim: Math.PI / 2, noShadow: true, flat: true }); } catch (e) { /* */ } if (Math.random() < 0.1) { c.fillStyle = 'rgba(255,42,60,0.25)'; c.fillRect(0, 0, W, H); } }, wait: 1.6, lines: [['❓ ???', 'Ти відкрив мої колби… Мої душі… МОЇ ГРАВЦІ…'], ['📢', 'Із темряви тягнуться довгі кінцівки. Розкривається паща, повна білих зубів.']] },
      { draw: (c, t, W, H) => { cnLab(c, t, W, H, 0.3); const n = P2U_HELP.length; P2U_HELP.forEach((h, i) => { try { _drawChar2D(c, lookOf(h[0], 'base'), W * (0.2 + i * 0.6 / Math.max(1, n - 1)), H * 0.78 - Math.abs(Math.sin(t * 6 + i)) * 20, H * 0.25, { t: t + i, aim: -Math.PI / 2, noShadow: true, flat: true }); } catch (e) { /* */ } }); }, wait: 0.6, lines: [['🐱 Мурчик', 'Шепотуне, ми з тобою! Усі бійці, кого ти звільнив, прибігли допомогти!']] }],
      () => _p2uStartCINE());
    return; }
  return _p2uStartCINE();
};
/* інтро вже показано в катсцені */
P2U_INTRO.length = 0; P2U_INTRO.push(['📢', '…'] );
const _stepP2Ufix = stepPlay;
stepPlay = function (dt) {
  const W2 = G && G.p2w;
  if (W2 && !W2.won && !W2.boss && W2.labX != null && G.player && !G.paused && !modalOpen() && W2.labCine && Math.hypot(G.player.x - W2.labX, G.player.y - W2.labY) < 4.5) { W2.boss = 'ut'; p2uStart(); return; }
  _stepP2Ufix(dt);
};
/* між етапами боса — коротка катсцена-наближення */
const _partCINE = p2xPart;
p2xPart = function (B, i, quiet) {
  _partCINE(B, i, quiet); if (quiet || !ST.on) return;
  const P = P2X_PARTS[i]; B.phase = 'cine';
  let el = document.getElementById('cineB'); if (!el) { el = document.createElement('div'); el.id = 'cineB'; el.innerHTML = '<canvas></canvas><i class="cb t"></i><i class="cb b"></i>'; document.getElementById('stage').appendChild(el); }
  el.classList.add('on'); const cv = el.querySelector('canvas'), c = cv.getContext('2d'); let t0 = performance.now();
  const loop = (now) => { if (!el.classList.contains('on')) return; const t = (now - t0) / 1000, W = el.clientWidth, H = el.clientHeight; if (cv.width !== W) { cv.width = W; cv.height = H; }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.save(); cnShake(c, 10 * Math.max(0, 1 - t)); const z = 1 + t * 0.15; try { _drawChar2D(c, { type: 'p2mon' }, W / 2, H * 1.05, H * 0.6 * z, { t, aim: Math.PI / 2, noShadow: true, flat: true }); } catch (e) { /* */ } c.restore();
    if (t < 0.25) { c.fillStyle = 'rgba(255,255,255,' + (1 - t * 4) + ')'; c.fillRect(0, 0, W, H); }
    c.strokeStyle = 'rgba(255,42,60,0.8)'; c.lineWidth = 3; if (Math.random() < 0.3) { c.beginPath(); let x = Math.random() * W, y = 0; c.moveTo(x, y); while (y < H) { x += (Math.random() - 0.5) * 60; y += 40; c.lineTo(x, y); } c.stroke(); }
    requestAnimationFrame(loop); };
  requestAnimationFrame(loop); Sound.play('boom', 1);
  dlgShow('❓ ???', P.intro, () => { el.classList.remove('on'); if (ST.B === B) { B.phase = 'menu'; stBattleMenu(); } });
};
/* ---- фінал: Нуль під маскою, потім — справжнє життя ---- */
const _endCINE = p2wEnd;
p2wEnd = function () {
  const W2 = G && G.p2w; if (!W2) return;
  cinePlay([{ draw: (c, t, W, H) => { cnLab(c, t, W, H, 0.5); const s = Math.max(0.3, 1 - t * 0.35); try { _drawChar2D(c, { type: 'p2mon' }, W / 2, H * (1.1 + (1 - s) * 0.3), H * 0.55 * s, { t, aim: Math.PI / 2, noShadow: true, flat: true }); } catch (e) { /* */ } c.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 30; i++) c.fillRect((i * 97 + t * 200) % W, (i * 53 + t * 300) % H, 3, 3); }, wait: 1.5, lines: [['📢', 'Чудовисько падає. Зуби кришаться, кінцівки розсипаються пікселями.']] },
    { draw: (c, t, W, H) => { cnLab(c, t, W, H, 0.45); try { _drawChar2D(c, lookOf('klepka', 'base'), W * 0.5, H * 0.8, H * 0.35, { t, aim: Math.PI / 2, noShadow: true, flat: true }); } catch (e) { /* */ } c.fillStyle = '#000'; c.globalAlpha = Math.max(0, 1 - t / 2); c.beginPath(); c.ellipse(W * 0.5, H * 0.55, H * 0.12, H * 0.14, 0, 0, TAU); c.fill(); c.globalAlpha = 1; if (BR.bob && t > 2) { try { _drawChar2D(c, lookOf('bob', 'base'), W * 0.25, H * 0.82, H * 0.35, { t, aim: 0, noShadow: true, flat: true }); } catch (e) { /* */ } } }, wait: 2, lines: P2U_REVEAL.slice(1) }],
    () => _endP2U());
};
P2U_REVEAL.length = 0; P2U_REVEAL.push(['📢', '…'], ['📢', 'Маска з обличчя чудовиська тріскається… і під нею — НУЛЬ.'], ['🎩 Боб', 'Нулю?!. Це… це був ТИ? Мій найкращий друг?'], ['🙂 Нуль', 'Я не хотів, щоб гра спорожніла, Бобе. Щоб ти знову лишився сам. Гравці йшли… і я їх не відпускав.'], ['🎩 Боб', 'Нулю. Я ніколи не був сам. У мене був ти. А гравці повертаються, бо хочуть, а не бо їх тримають у колбах.']);
/* після нагороди — пробудження Річарда */
const _exitCINE = ACT.p2wExit;
ACT.p2wExit = function () {
  if (!(G && G.p2w && G.p2w.won) || ST.richDone) return _exitCINE();
  closeModal(); ST.richDone = true; Sound.stopMusic(); Sound.startMusic('st_calm');
  cinePlay([
    { draw: (c, t, W, H) => { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); }, wait: 1, lines: [['📢', '…темрява. Тиша. Десь далеко дзвонить будильник.'], ['📢', 'Хтось кличе: «Річарде! Прокидайся, ти знову заснув за грою!»']] },
    { draw: (c, t, W, H) => { cnRoom(c, t, W, H, { rich: [0.2, 0.72] }); cnEyes(c, t, W, H, Math.min(1, t / 2.5) * (0.85 + 0.15 * Math.sin(t * 4))); }, wait: 2.6, lines: [['🧑 Річард', 'Ох… Який дивний сон. Чорна постать, колби, душі… Я що, справді заснув за телефоном?'], ['🧑 Річард', 'Я Річард. Мені тридцять чотири. Я бухгалтер. Живу на дванадцятому поверсі.'], ['📢', 'На екрані світиться: GUN RUN. «Дякуємо за гру».']] },
    { draw: (c, t, W, H) => cnRoom(c, t, W, H, { rich: [0.66, 0.9], back: true }), wait: 1, lines: [['🧑 Річард', 'Все нормально. Машини їдуть, хтось п’є каву внизу. Звичайна п’ятниця.'], ['🧑 Річард', 'Просто гра. Лише гра…']] },
    { draw: (c, t, W, H) => { cnShake(c, Math.min(6, t * 2)); cnRoom(c, t, W, H, { rich: [0.66, 0.9], back: true, portal: Math.min(2.2, t * 0.35) }); }, wait: 2, after: 1.5, lines: [['📢', 'Небо тріскається. Над містом розкривається фіолетовий портал.'], ['🧑 Річард', 'Ні… Ні-ні-ні. Це ж… вони.'], ['📢', 'Із порталу виходять бійці. Сотні бійців. А першим — чорна постать із червоними очима.'], ['👁 Шепотун', 'шшш… Річарде. Ти думав, це лише гра?']] },
    { draw: (c, t, W, H) => { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.globalAlpha = Math.min(1, t); c.fillStyle = '#ff2a3c'; c.textAlign = 'center'; c.font = '900 ' + Math.round(H * 0.12) + 'px ' + getComputedStyle(document.body).fontFamily; c.fillText(stTxt('ДАЛІ БУДЕ…'), W / 2, H * 0.5); c.fillStyle = '#fff'; c.font = '800 ' + Math.round(H * 0.04) + 'px ' + getComputedStyle(document.body).fontFamily; c.fillText('TO BE CONTINUED', W / 2, H * 0.6); c.globalAlpha = 1; }, wait: 3, lines: [] },
  ], () => { ST.richDone = false; _exitCINE(); });
};
/* ---- страшніше: темрява, що густішає, очі в темряві, серцебиття ---- */
const _rbFEAR = renderBattle;
renderBattle = function (dt) {
  _rbFEAR(dt);
  const W2 = G && G.p2w; if (!W2 || !P2W.regs) return;
  const k = W2.reg / Math.max(1, P2W.regs.length - 1), c = R.ctx; c.save(); c.setTransform(R.k, 0, 0, R.k, 0, 0);
  const g = c.createRadialGradient(R.W / 2, R.H / 2, R.H * (0.45 - k * 0.2), R.W / 2, R.H / 2, R.W * 0.62); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(5,0,10,' + (0.25 + k * 0.55) + ')'); c.fillStyle = g; c.fillRect(0, 0, R.W, R.H);
  W2.eyes = W2.eyes || []; if (k > 0.3 && Math.random() < 0.004 + k * 0.006 && W2.eyes.length < 3) { const side = Math.random() < 0.5; W2.eyes.push({ x: side ? 20 + Math.random() * 80 : R.W - 20 - Math.random() * 80, y: 60 + Math.random() * (R.H - 120), t: 0 }); }
  for (const e of W2.eyes) { e.t += R.dt || 0.016; const a = Math.min(1, e.t * 2) * Math.max(0, 1 - (e.t - 1.5) * 2); c.fillStyle = 'rgba(255,30,50,' + a + ')'; c.beginPath(); c.ellipse(e.x - 8, e.y, 4, 2.5, 0, 0, TAU); c.ellipse(e.x + 8, e.y, 4, 2.5, 0, 0, TAU); c.fill(); }
  W2.eyes = W2.eyes.filter((e) => e.t < 2);
  if (k > 0.5 && Math.random() < 0.01) { c.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 6; i++) c.fillRect(0, Math.random() * R.H, R.W, 2 + Math.random() * 4); }
  c.restore();
  if (k > 0.85 && !G.paused) { W2.hb = (W2.hb || 0) - (R.dt || 0.016); if (W2.hb <= 0) { W2.hb = 1.1; Sound.play('step', 0.5); setTimeout(() => Sound.play('step', 0.35), 220); } }
};
(function () { const st = document.createElement('style'); st.textContent = '#p2dlg{position:absolute;left:50%;bottom:calc(var(--sb,0px) + 14px);transform:translateX(-50%);width:min(820px,94%);min-height:118px;background:#000;border:4px solid #fff;border-radius:4px;display:none;align-items:center;gap:12px;padding:10px 16px;z-index:140;color:#fff;font:700 18px/1.4 var(--font-body)}#p2dlg.on{display:flex}#p2dlg canvas{width:96px;height:96px;flex:0 0 96px;background:#0a0a14;border:2px solid #444}#p2dlg.nar canvas{display:none}#p2dlg.nar p{font-style:italic;color:#d8d0ff}#p2dlg .dl-r{flex:1 1 auto;min-width:0}#p2dlg b{color:#ffd23f;font-size:15px}#p2dlg p{margin:4px 0 0;min-height:52px}#p2dlg small{position:absolute;right:12px;bottom:6px;animation:ldpulse 1s infinite}' +
  '#cine,#cineB{position:absolute;inset:0;z-index:135;display:none;background:#000}#cine.on,#cineB.on{display:block}#cine canvas,#cineB canvas{position:absolute;inset:0;width:100%;height:100%}.cb{position:absolute;left:0;right:0;height:9%;background:#000;z-index:2}.cb.t{top:0}.cb.b{bottom:0}'; document.head.appendChild(st); })();
