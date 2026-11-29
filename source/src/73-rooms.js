/* ===================== ПРОХІДНІ КІМНАТИ: ХОДИШ УСЕРЕДИНІ БУДИНКІВ, ЗАМКІВ І БУДІВЕЛЬ МІСТА ===================== */
/* Усередині будинку — справжні кімнати: ходиш пальцем (тягни в будь-якому місці екрана або тицяй, куди йти) чи WASD.
   Підходиш до меблів — з’являється кнопка дії. Великі будинки мають кілька кімнат, замки й палаци — цілі зали з колонами.
   Вихід — через двері внизу. Так само працюють будівлі в частині 3: полиці й холодильники треба обшукувати руками. */
const ROOM = { on: false };
function roomOpen(spec, onExit) {
  roomClose(true);
  const el = document.createElement('div'); el.id = 'roomOv'; el.innerHTML = '<canvas></canvas><div class="rm-top"><b class="o2"></b></div><div class="rm-act"></div><button class="btn dark sm rm-exit"><span class="lbl o2">' + 'Вийти' + '</span></button>';
  document.getElementById('stage').appendChild(el);
  const cv = el.querySelector('canvas'), W = SCALE.W, H = SCALE.H; cv.width = Math.round(W * R.k); cv.height = Math.round(H * R.k); cv.style.width = W + 'px'; cv.style.height = H + 'px';
  Object.assign(ROOM, { on: true, el, cv, ctx: cv.getContext('2d'), W, H, spec, onExit, px: spec.door.x + 0.5, py: spec.door.y - 0.8, vx: 0, vy: 0, aim: -Math.PI / 2, keys: {}, tgt: null, near: null, t: 0, walk: 0, last: performance.now(), drag: null, look: (G && G.player && G.player.look) || lookOf('klepka', 'base') });
  el.querySelector('.rm-top b').textContent = spec.title;
  el.querySelector('.rm-exit').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); Sound.play('click'); roomClose(); });
  el.querySelector('.rm-act').addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-rm]'); if (!b) return; e.preventDefault(); e.stopPropagation(); roomUse(); });
  cv.addEventListener('pointerdown', (e) => { const r = cv.getBoundingClientRect(); ROOM.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), sx: (e.clientX - r.left) / r.width * W, sy: (e.clientY - r.top) / r.height * H, moved: false }; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* */ } });
  cv.addEventListener('pointermove', (e) => { const d = ROOM.drag; if (!d || d.id !== e.pointerId) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.hypot(dx, dy) > 12) { d.moved = true; ROOM.tgt = null; } d.dx = dx; d.dy = dy; });
  const up = (e) => { const d = ROOM.drag; if (!d || d.id !== e.pointerId) return; ROOM.drag = null; if (!d.moved && performance.now() - d.t < 350) { const ts = ROOM.ts, wx = ROOM.cam.x + (d.sx - W / 2) / ts, wy = ROOM.cam.y + (d.sy - H / 2) / ts; const o = roomObjAt(wx, wy); ROOM.tgt = { x: wx, y: wy, obj: o, path: roomPath(o ? o.x + o.w / 2 : wx, o ? o.y + o.h + 0.4 : wy) }; } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  ROOM.kd = (e) => { ROOM.keys[e.key.toLowerCase()] = true; if (e.key === 'e' || e.key === 'E' || e.key === ' ') { if (ROOM.near) roomUse(); } if (e.key === 'Escape') roomClose(); e.stopPropagation(); };
  ROOM.ku = (e) => { ROOM.keys[e.key.toLowerCase()] = false; };
  window.addEventListener('keydown', ROOM.kd, true); window.addEventListener('keyup', ROOM.ku, true);
  if (G) G.paused = true; Sound.play('swish');
  ROOM.raf = requestAnimationFrame(roomLoop);
}
function roomClose(silent) {
  if (!ROOM.on) return; ROOM.on = false; cancelAnimationFrame(ROOM.raf);
  window.removeEventListener('keydown', ROOM.kd, true); window.removeEventListener('keyup', ROOM.ku, true);
  if (ROOM.el) ROOM.el.remove(); ROOM.el = null; const cb = ROOM.onExit; ROOM.onExit = null;
  if (!silent) { if (G) G.paused = false; if (G && G.player) { G.player.vx = 0; G.player.vy = 0; } if (typeof resetInput === 'function') resetInput(); Sound.play('swish'); if (cb) cb(); }
}
function roomSolid(x, y) {
  const S2 = ROOM.spec, tx = Math.floor(x), ty = Math.floor(y); if (tx < 0 || ty < 0 || tx >= S2.w || ty >= S2.h) return true;
  if (S2.g[ty][tx] === '#') return true;
  for (const o of S2.objs) if (o.solid && x > o.x + 0.08 && x < o.x + o.w - 0.08 && y > o.y + o.h * 0.35 && y < o.y + o.h - 0.02) return true;
  return false;
}
function roomPath(tx, ty) {
  const S2 = ROOM.spec, W = S2.w, H = S2.h, sx = Math.floor(ROOM.px), sy = Math.floor(ROOM.py), gx = Math.max(0, Math.min(W - 1, Math.floor(tx))), gy = Math.max(0, Math.min(H - 1, Math.floor(ty)));
  const free = (x, y) => !roomSolid(x + 0.5, y + 0.5) && !roomSolid(x + 0.2, y + 0.5) && !roomSolid(x + 0.8, y + 0.5);
  const prev = new Int32Array(W * H).fill(-1), q = [sy * W + sx]; prev[sy * W + sx] = sy * W + sx; let best = sy * W + sx, bd = 1e9;
  while (q.length) { const c = q.shift(), x = c % W, y = (c - x) / W, d = Math.abs(x - gx) + Math.abs(y - gy); if (d < bd) { bd = d; best = c; } if (!d) break;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const n = ny * W + nx; if (prev[n] >= 0 || !free(nx, ny)) continue; prev[n] = c; q.push(n); } }
  const path = []; let c = best; while (prev[c] !== c && c >= 0) { path.push({ x: (c % W) + 0.5, y: Math.floor(c / W) + 0.6 }); c = prev[c]; } path.reverse(); return path;
}
function roomObjAt(x, y) { for (const o of ROOM.spec.objs) if (o.use && x > o.x - 0.2 && x < o.x + o.w + 0.2 && y > o.y - 0.8 && y < o.y + o.h + 0.2) return o; return null; }
function roomUse() { const o = ROOM.near; if (!o || !o.use) return; Sound.play('click'); const r = o.use(o); if (r !== false) { o.flash = 1; } roomUi(true); }
function roomUi(force) {
  const box = ROOM.el && ROOM.el.querySelector('.rm-act'); if (!box) return; const o = ROOM.near, k = o ? o.label() : '';
  if (!force && box.dataset.k === k) return; box.dataset.k = k;
  box.innerHTML = o ? '<button class="btn ' + (o.done && o.done() ? 'dark' : 'yellow') + '" data-rm="1"><span class="lbl o2 fit">' + k + '</span></button>' : '';
  fitAll(box);
}
function roomLoop(now) {
  if (!ROOM.on) return; ROOM.raf = requestAnimationFrame(roomLoop);
  const dt = Math.min(0.05, (now - ROOM.last) / 1000); ROOM.last = now; ROOM.t += dt; const S2 = ROOM.spec;
  /* рух */
  let mx = 0, my = 0; const K = ROOM.keys;
  if (K.a || K.arrowleft) mx--; if (K.d || K.arrowright) mx++; if (K.w || K.arrowup) my--; if (K.s || K.arrowdown) my++;
  const d = ROOM.drag; if (d && d.moved) { const l = Math.hypot(d.dx, d.dy); if (l > 8) { mx = d.dx / l; my = d.dy / l; } }
  if (!mx && !my && ROOM.tgt) { const T = ROOM.tgt; if (!T.path) T.path = roomPath(T.obj ? T.obj.x + T.obj.w / 2 : T.x, T.obj ? T.obj.y + T.obj.h + 0.4 : T.y); while (T.path.length && Math.hypot(T.path[0].x - ROOM.px, T.path[0].y - ROOM.py) < 0.3) T.path.shift(); const wp = T.path[0], tx = wp ? wp.x : T.obj ? T.obj.x + T.obj.w / 2 : T.x, ty = wp ? wp.y : T.obj ? T.obj.y + T.obj.h + 0.35 : T.y, l = Math.hypot(tx - ROOM.px, ty - ROOM.py); if ((l < 0.25 && !wp) || (T.obj && ROOM.near === T.obj)) { if (T.obj && ROOM.near === T.obj) roomUse(); ROOM.tgt = null; } else { mx = (tx - ROOM.px) / l; my = (ty - ROOM.py) / l; } T.left = (T.left == null ? 8 : T.left) - dt; if (T.left <= 0) ROOM.tgt = null; }
  else if (mx || my) ROOM.tgt = null;
  const l = Math.hypot(mx, my); if (l > 1) { mx /= l; my /= l; }
  const sp = 4.2, r = 0.28; ROOM.moving = !!(mx || my);
  if (ROOM.moving) { ROOM.aim = Math.atan2(my, mx); ROOM.walk += dt * 10; }
  const nx = ROOM.px + mx * sp * dt, ny = ROOM.py + my * sp * dt;
  if (!roomSolid(nx + Math.sign(mx) * r, ROOM.py) && !roomSolid(nx + Math.sign(mx) * r, ROOM.py - 0.2)) ROOM.px = nx;
  if (!roomSolid(ROOM.px, ny + Math.sign(my) * r * 0.6) && !roomSolid(ROOM.px - r * 0.8, ny) && !roomSolid(ROOM.px + r * 0.8, ny)) ROOM.py = ny;
  /* вихід */
  if (ROOM.py > S2.door.y + 0.55 && Math.abs(ROOM.px - (S2.door.x + 0.5)) < 1.2) { roomClose(); return; }
  /* найближчий предмет */
  let best = null, bd = 1.25; for (const o of S2.objs) { if (!o.use) continue; const cx = Math.max(o.x, Math.min(o.x + o.w, ROOM.px)), cy = Math.max(o.y + o.h * 0.4, Math.min(o.y + o.h, ROOM.py)), dd = Math.hypot(cx - ROOM.px, cy - ROOM.py); if (dd < bd) { bd = dd; best = o; } }
  if (best !== ROOM.near) { ROOM.near = best; roomUi(true); } else roomUi(false);
  roomDraw(dt);
}
function roomDraw(dt) {
  const c = ROOM.ctx, W = ROOM.W, H = ROOM.H, S2 = ROOM.spec, ts = ROOM.ts = Math.max(40, Math.min(64, Math.min(W / Math.min(S2.w, 16), H / Math.min(S2.h + 2, 11)))), INKc = '#160c2c';
  const cx = Math.max(W / 2 / ts, Math.min(S2.w - W / 2 / ts, ROOM.px)), cy = Math.max(H / 2 / ts - 1.5, Math.min(S2.h + 0.5 - H / 2 / ts, ROOM.py - 0.5));
  ROOM.cam = { x: S2.w * ts < W ? S2.w / 2 : cx, y: (S2.h + 1.5) * ts < H ? S2.h / 2 - 0.5 : cy };
  const X = (x) => W / 2 + (x - ROOM.cam.x) * ts, Y = (y) => H / 2 + (y - ROOM.cam.y) * ts;
  c.setTransform(R.k, 0, 0, R.k, 0, 0); c.fillStyle = '#0a0618'; c.fillRect(0, 0, W, H); c.lineJoin = 'round'; c.lineCap = 'round';
  /* підлога */
  for (let y = 0; y < S2.h; y++) for (let x = 0; x < S2.w; x++) { if (S2.g[y][x] === '#') continue; const fx = X(x), fy = Y(y); if (fx > W || fy > H || fx < -ts || fy < -ts) continue; c.fillStyle = (x + y) % 2 ? S2.floorA : S2.floorB; c.fillRect(fx, fy, ts + 0.5, ts + 0.5); if (S2.floorLine) { c.fillStyle = 'rgba(0,0,0,0.08)'; c.fillRect(fx, fy + ts - 2, ts, 2); } }
  for (const rg of S2.rugs || []) { c.fillStyle = rg.c; c.strokeStyle = INKc; c.lineWidth = 3; rrPath(c, X(rg.x), Y(rg.y), rg.w * ts, rg.h * ts, ts * 0.2); c.fill(); c.stroke(); c.strokeStyle = rg.b || '#ffc531'; c.lineWidth = 3; rrPath(c, X(rg.x) + ts * 0.18, Y(rg.y) + ts * 0.18, rg.w * ts - ts * 0.36, rg.h * ts - ts * 0.36, ts * 0.12); c.stroke(); }
  /* стіни: верх і передня грань */
  const wallH = ts * 1.1;
  for (let y = 0; y < S2.h; y++) for (let x = 0; x < S2.w; x++) {
    if (S2.g[y][x] !== '#') continue; const fx = X(x), fy = Y(y); if (fx > W + ts || fy > H + ts * 2 || fx < -ts * 2 || fy < -ts * 2) continue;
    const below = y + 1 < S2.h && S2.g[y + 1][x] !== '#';
    c.fillStyle = S2.wallTop; c.fillRect(fx, fy - wallH * 0.45, ts + 0.5, ts + 0.5);
    if (below) { c.fillStyle = S2.wall; c.fillRect(fx, fy + ts * 0.55 - wallH * 0.45, ts + 0.5, wallH * 0.9); c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(fx, fy + ts * 0.55 - wallH * 0.45 + wallH * 0.9 - 4, ts + 0.5, 4);
      if (S2.stone) { c.strokeStyle = 'rgba(0,0,0,0.15)'; c.lineWidth = 1.5; c.strokeRect(fx + ((y % 2) ? ts * 0.5 : 0) - ts * 0.5, fy + ts * 0.15, ts, wallH * 0.42); c.strokeRect(fx + ((y % 2) ? 0 : ts * 0.5) - ts * 0.5, fy + ts * 0.15 + wallH * 0.42, ts, wallH * 0.42); }
      const win = S2.windows && S2.windows.has(x + ',' + y); if (win) { const wx = fx + ts * 0.15, wy = fy + ts * 0.2 - wallH * 0.3, ww = ts * 0.7, wh = wallH * 0.6; c.fillStyle = S2.night ? '#1a2a4a' : '#8fd0ff'; c.fillRect(wx, wy, ww, wh); c.strokeStyle = INKc; c.lineWidth = 3; c.strokeRect(wx, wy, ww, wh); c.beginPath(); c.moveTo(wx + ww / 2, wy); c.lineTo(wx + ww / 2, wy + wh); c.stroke(); if (S2.curtain) { c.fillStyle = S2.curtain; c.fillRect(wx - ts * 0.12, wy - 4, ts * 0.14, wh + 8); c.fillRect(wx + ww - 2, wy - 4, ts * 0.14, wh + 8); } }
      const tor = S2.torches && S2.torches.has(x + ',' + y); if (tor) { const tx = fx + ts * 0.5, ty = fy + ts * 0.05; const g = c.createRadialGradient(tx, ty, 0, tx, ty, ts * 1.6); g.addColorStop(0, 'rgba(255,180,60,0.45)'); g.addColorStop(1, 'rgba(255,180,60,0)'); c.fillStyle = g; c.fillRect(tx - ts * 1.6, ty - ts * 1.6, ts * 3.2, ts * 3.2); c.fillStyle = '#6a3a1a'; c.fillRect(tx - 3, ty, 6, ts * 0.35); const f = Math.sin(ROOM.t * 12 + x) * 2; c.fillStyle = '#ff7a1a'; c.beginPath(); c.moveTo(tx - 6, ty); c.quadraticCurveTo(tx + f, ty - ts * 0.4, tx + 6, ty); c.fill(); c.fillStyle = '#ffe46b'; c.beginPath(); c.moveTo(tx - 3, ty); c.quadraticCurveTo(tx + f * 0.5, ty - ts * 0.22, tx + 3, ty); c.fill(); }
      const pic = S2.pics && S2.pics.get(x + ',' + y); if (pic) { const px = fx + ts * 0.18, py = fy + ts * 0.2 - wallH * 0.28, pw = ts * 0.64, ph = wallH * 0.5; c.fillStyle = '#ffc531'; c.fillRect(px - 3, py - 3, pw + 6, ph + 6); c.fillStyle = pic; c.fillRect(px, py, pw, ph); c.fillStyle = '#2fe08f'; c.beginPath(); c.moveTo(px, py + ph); c.lineTo(px + pw * 0.4, py + ph * 0.45); c.lineTo(px + pw * 0.7, py + ph * 0.7); c.lineTo(px + pw, py + ph * 0.5); c.lineTo(px + pw, py + ph); c.closePath(); c.fill(); }
    }
  }
  /* двері виходу */
  { const dx = X(S2.door.x), dy = Y(S2.door.y); c.fillStyle = 'rgba(255,228,107,' + (0.25 + 0.15 * Math.sin(ROOM.t * 4)) + ')'; c.fillRect(dx - ts * 0.5, dy + ts * 0.3, ts * 2, ts * 0.7); c.fillStyle = '#fff'; c.font = '900 ' + Math.round(ts * 0.28) + 'px ' + getComputedStyle(document.body).fontFamily; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = INKc; c.lineWidth = 4; const tx = stTxt('ВИХІД') + ' ▼'; c.strokeText(tx, dx + ts * 0.5, dy + ts * 0.65); c.fillText(tx, dx + ts * 0.5, dy + ts * 0.65); }
  /* предмети й гравець за глибиною */
  const list = S2.objs.map((o) => ({ y: o.y + o.h, o })); list.push({ y: ROOM.py, me: true }); list.sort((a, b) => a.y - b.y);
  for (const it of list) {
    if (it.me) { try { _drawChar2D(c, ROOM.look, X(ROOM.px), Y(ROOM.py), ts, { t: ROOM.t * 3, aim: ROOM.aim, moving: ROOM.moving, walk: ROOM.walk }); } catch (e) { /* */ } continue; }
    const o = it.o, x = X(o.x), y = Y(o.y); if (x > W + ts * 3 || x + o.w * ts < -ts * 3 || y > H + ts * 3 || y + o.h * ts < -ts * 4) continue;
    c.save(); if (o.flash > 0) { o.flash -= dt * 2; c.globalAlpha = 1; c.filter = 'brightness(' + (1 + o.flash * 0.6) + ')'; }
    try { o.draw(c, x, y, o.w * ts, o.h * ts, ts); } catch (e) { /* */ } c.restore();
    if (o === ROOM.near) { const bx = x + o.w * ts / 2, by = y - ts * 0.35 + Math.sin(ROOM.t * 5) * 3; c.fillStyle = '#ffe46b'; c.strokeStyle = INKc; c.lineWidth = 3; c.beginPath(); c.moveTo(bx, by + ts * 0.25); c.lineTo(bx - ts * 0.2, by); c.lineTo(bx + ts * 0.2, by); c.closePath(); c.fill(); c.stroke(); }
    if (o.done && o.done()) { c.fillStyle = '#2fe08f'; c.strokeStyle = INKc; c.lineWidth = 3; circPath(c, x + o.w * ts - ts * 0.15, y + ts * 0.15, ts * 0.17); c.fill(); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + o.w * ts - ts * 0.24, y + ts * 0.15); c.lineTo(x + o.w * ts - ts * 0.17, y + ts * 0.22); c.lineTo(x + o.w * ts - ts * 0.05, y + ts * 0.07); c.stroke(); }
  }
  /* світло: вечір у кімнаті */
  if (S2.dark) { c.fillStyle = 'rgba(8,6,30,' + S2.dark + ')'; c.fillRect(0, 0, W, H); }
  if (ROOM.tgt && !ROOM.tgt.obj) { c.strokeStyle = 'rgba(255,228,107,0.8)'; c.lineWidth = 3; circPath(c, X(ROOM.tgt.x), Y(ROOM.tgt.y), ts * 0.25 + Math.sin(ROOM.t * 8) * 2); c.stroke(); }
}
/* ---- побудова плану: кілька кімнат у ряд з проходами; зал із колонами для замків ---- */
function roomPlan(rooms, rw, rh, opt) {
  opt = opt || {}; const w = rooms * (rw + 1) + 1, h = rh + 2, g = []; for (let y = 0; y < h; y++) g.push(new Array(w).fill('.'));
  for (let x = 0; x < w; x++) { g[0][x] = '#'; g[h - 1][x] = '#'; } for (let y = 0; y < h; y++) { g[y][0] = '#'; g[y][w - 1] = '#'; }
  for (let i = 1; i < rooms; i++) { const wx = i * (rw + 1); for (let y = 0; y < h; y++) g[y][wx] = '#'; for (let y = Math.floor(h / 2) - 1; y <= Math.floor(h / 2) + 1; y++) g[y][wx] = '.'; }
  const mid = Math.floor(rooms / 2) * (rw + 1) + Math.floor(rw / 2) + 1; g[h - 1][mid] = '.'; const door = { x: mid, y: h - 1 };
  const windows = new Set(), torches = new Set(), pics = new Map();
  for (let i = 0; i < rooms; i++) { const x0 = i * (rw + 1) + 1; windows.add((x0 + 1) + ',0'); windows.add((x0 + rw - 2) + ',0'); if (opt.torch) { torches.add((x0 + Math.floor(rw / 2) - 1) + ',0'); torches.add((x0 + Math.floor(rw / 2) + 1) + ',0'); } else pics.set((x0 + Math.floor(rw / 2)) + ',0', ['#38b6ff', '#ff8ac0', '#ffe46b', '#c873ff'][i % 4]); }
  return { w, h, g: g.map((r) => r.join('')), door, windows, torches, pics, rw, rh, rooms };
}
/* ---- предмети ---- */
function rObj(x, y, w, h, draw, o) { return Object.assign({ x, y, w, h, draw, solid: true }, o || {}); }
function rSprite(d) { return (c, x, y, w, h) => { const s = Math.max(w, h) * 1.25; c.drawImage(w100Sprite(d, true), x + w / 2 - s / 2, y + h - s * 0.93, s, s); }; }
const RDRAW = {
  shelf: (cols) => (c, x, y, w, h, ts) => { const K = '#160c2c'; c.strokeStyle = K; c.lineWidth = 3; c.fillStyle = '#8a5a34'; c.fillRect(x, y - h * 0.6, w, h * 1.5); c.strokeRect(x, y - h * 0.6, w, h * 1.5); for (let i = 0; i < 3; i++) { const sy = y - h * 0.6 + 6 + i * h * 0.47; c.fillStyle = '#5a3a1a'; c.fillRect(x + 3, sy + h * 0.36, w - 6, 4); for (let j = 0; j < Math.floor(w / (ts * 0.28)); j++) { c.fillStyle = cols[(i * 3 + j) % cols.length]; const bw = ts * 0.2, bh = h * 0.3 - (j % 2) * 4; c.fillRect(x + 6 + j * ts * 0.28, sy + h * 0.36 - bh, bw, bh); c.strokeStyle = K; c.lineWidth = 1.5; c.strokeRect(x + 6 + j * ts * 0.28, sy + h * 0.36 - bh, bw, bh); } } },
  fridge: (c, x, y, w, h) => { c.strokeStyle = '#160c2c'; c.lineWidth = 3; c.fillStyle = '#e8eef8'; rrPath(c, x, y - h * 0.8, w, h * 1.75, 6); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x, y - h * 0.1); c.lineTo(x + w, y - h * 0.1); c.stroke(); c.fillStyle = '#9aa6bb'; c.fillRect(x + w - 10, y - h * 0.6, 4, h * 0.35); c.fillRect(x + w - 10, y + h * 0.05, 4, h * 0.4); c.fillStyle = 'rgba(56,182,255,0.5)'; c.fillRect(x + 6, y - h * 0.7, w * 0.4, h * 0.45); },
  counter: (c, x, y, w, h) => { c.strokeStyle = '#160c2c'; c.lineWidth = 3; c.fillStyle = '#b06a22'; c.fillRect(x, y, w, h); c.strokeRect(x, y, w, h); c.fillStyle = '#d9a05a'; c.fillRect(x - 4, y - 8, w + 8, 12); c.strokeRect(x - 4, y - 8, w + 8, 12); c.fillStyle = '#3a3d46'; c.fillRect(x + w * 0.6, y - 34, w * 0.3, 26); c.strokeRect(x + w * 0.6, y - 34, w * 0.3, 26); c.fillStyle = '#7dff6a'; c.fillRect(x + w * 0.64, y - 30, w * 0.22, 10); },
  cabinet: (col) => (c, x, y, w, h) => { c.strokeStyle = '#160c2c'; c.lineWidth = 3; c.fillStyle = col || '#9aa6bb'; rrPath(c, x, y - h * 0.5, w, h * 1.45, 5); c.fill(); c.stroke(); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x, y - h * 0.5 + (i + 1) * h * 0.36); c.lineTo(x + w, y - h * 0.5 + (i + 1) * h * 0.36); c.stroke(); c.fillStyle = '#ffc531'; c.fillRect(x + w / 2 - 6, y - h * 0.5 + i * h * 0.36 + h * 0.15, 12, 4); } },
  oven: (c, x, y, w, h) => { c.strokeStyle = '#160c2c'; c.lineWidth = 3; c.fillStyle = '#9aa6bb'; c.fillRect(x, y - h * 0.4, w, h * 1.35); c.strokeRect(x, y - h * 0.4, w, h * 1.35); c.fillStyle = '#160c2c'; c.fillRect(x + w * 0.15, y, w * 0.7, h * 0.7); const g = c.createRadialGradient(x + w / 2, y + h * 0.4, 0, x + w / 2, y + h * 0.4, w * 0.4); g.addColorStop(0, '#ffb43c'); g.addColorStop(1, 'rgba(255,122,26,0.1)'); c.fillStyle = g; c.fillRect(x + w * 0.18, y + 3, w * 0.64, h * 0.64); },
  desk: (c, x, y, w, h) => { c.strokeStyle = '#160c2c'; c.lineWidth = 3; c.fillStyle = '#d9a05a'; c.fillRect(x, y, w, h * 0.35); c.strokeRect(x, y, w, h * 0.35); c.fillStyle = '#8a5a34'; c.fillRect(x + 4, y + h * 0.35, 6, h * 0.6); c.fillRect(x + w - 10, y + h * 0.35, 6, h * 0.6); c.fillStyle = '#fff'; c.fillRect(x + w * 0.2, y + 3, w * 0.3, h * 0.2); c.fillStyle = '#38b6ff'; c.fillRect(x + w * 0.58, y - h * 0.2, w * 0.25, h * 0.35); c.strokeRect(x + w * 0.58, y - h * 0.2, w * 0.25, h * 0.35); },
  bed: (c, x, y, w, h) => { c.strokeStyle = '#160c2c'; c.lineWidth = 3; c.fillStyle = '#8a4a12'; c.fillRect(x, y - h * 0.3, w, h * 1.25); c.strokeRect(x, y - h * 0.3, w, h * 1.25); c.fillStyle = '#fff'; rrPath(c, x + 6, y - h * 0.2, w * 0.3, h * 0.45, 6); c.fill(); c.stroke(); c.fillStyle = '#38b6ff'; rrPath(c, x + w * 0.38, y - h * 0.22, w * 0.58, h * 1.05, 6); c.fill(); c.stroke(); },
  chest: (c, x, y, w, h) => { c.strokeStyle = '#160c2c'; c.lineWidth = 3; c.fillStyle = '#b06a22'; rrPath(c, x, y, w, h * 0.9, 6); c.fill(); c.stroke(); c.fillStyle = '#d9a05a'; rrPath(c, x - 2, y - h * 0.15, w + 4, h * 0.4, 8); c.fill(); c.stroke(); c.fillStyle = '#ffc531'; c.fillRect(x + w / 2 - 6, y + h * 0.1, 12, 14); c.strokeRect(x + w / 2 - 6, y + h * 0.1, 12, 14); },
  pillar: (c, x, y, w, h, ts) => { c.strokeStyle = '#160c2c'; c.lineWidth = 3; c.fillStyle = 'rgba(0,0,0,0.25)'; ellPath(c, x + w / 2, y + h, w * 0.6, h * 0.25); c.fill(); c.fillStyle = '#e8e4d8'; c.fillRect(x + w * 0.2, y - ts * 1.6, w * 0.6, ts * 1.6 + h); c.strokeRect(x + w * 0.2, y - ts * 1.6, w * 0.6, ts * 1.6 + h); c.fillStyle = '#c8c0b0'; c.fillRect(x + w * 0.1, y - ts * 1.7, w * 0.8, ts * 0.2); c.strokeRect(x + w * 0.1, y - ts * 1.7, w * 0.8, ts * 0.2); c.fillRect(x + w * 0.1, y + h - ts * 0.15, w * 0.8, ts * 0.15); c.strokeRect(x + w * 0.1, y + h - ts * 0.15, w * 0.8, ts * 0.15); },
  throne: (c, x, y, w, h, ts) => { c.strokeStyle = '#160c2c'; c.lineWidth = 3; c.fillStyle = '#ffc531'; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y - ts * 1.1); c.lineTo(x + w * 0.25, y - ts * 1.5); c.lineTo(x + w / 2, y - ts * 1.2); c.lineTo(x + w * 0.75, y - ts * 1.5); c.lineTo(x + w, y - ts * 1.1); c.lineTo(x + w, y + h); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#d8303c'; c.fillRect(x + w * 0.15, y - ts * 0.8, w * 0.7, ts * 0.8 + h * 0.4); c.strokeRect(x + w * 0.15, y - ts * 0.8, w * 0.7, ts * 0.8 + h * 0.4); c.fillStyle = '#ff5a6a'; circPath(c, x + w / 2, y - ts * 1.05, ts * 0.12); c.fill(); c.stroke(); },
  plant: (c, x, y, w, h) => { c.strokeStyle = '#160c2c'; c.lineWidth = 3; c.fillStyle = '#b0501a'; c.beginPath(); c.moveTo(x + w * 0.2, y + h * 0.3); c.lineTo(x + w * 0.8, y + h * 0.3); c.lineTo(x + w * 0.7, y + h); c.lineTo(x + w * 0.3, y + h); c.closePath(); c.fill(); c.stroke(); for (const [dx, dy, r] of [[0.3, -0.1, 0.3], [0.7, -0.1, 0.3], [0.5, -0.45, 0.35]]) { c.fillStyle = '#2fa84a'; circPath(c, x + w * dx, y + h * dy, w * r); c.fill(); c.stroke(); } },
  armor: (c, x, y, w, h, ts) => { c.strokeStyle = '#160c2c'; c.lineWidth = 3; c.fillStyle = '#6a768b'; c.fillRect(x + w * 0.44, y - ts * 0.2, w * 0.12, h + ts * 0.2); c.fillStyle = '#c8d0e0'; rrPath(c, x + w * 0.2, y - ts * 0.9, w * 0.6, ts * 0.8, 8); c.fill(); c.stroke(); circPath(c, x + w / 2, y - ts * 1.15, ts * 0.26); c.fill(); c.stroke(); c.fillStyle = '#160c2c'; c.fillRect(x + w / 2 - ts * 0.15, y - ts * 1.2, ts * 0.3, ts * 0.06); },
};
/* ---- будинки дикого світу ---- */
function roomHome(z) {
  const d = W100[z.bld], tier = d.cat.k === 'wonder' ? 9 : d.t, castle = tier >= 7, rooms = tier >= 7 ? 3 : tier >= 4 ? 2 : 1, rw = castle ? 11 : tier >= 2 ? 9 : 7, rh = castle ? 8 : 6;
  const P = roomPlan(rooms, rw, rh, { torch: castle }), objs = [], furn = hiFurn(z);
  const pal = [['#a8764a', '#9a6a40', '#c9a87a', '#8a6a4a'], ['#a8764a', '#9a6a40', '#b89a78', '#7a5a3a'], ['#c9a05a', '#b8904a', '#e8d8b8', '#a8865a'], ['#b06a22', '#a05a1a', '#d8c8a8', '#8a6a4a'], ['#9aa6bb', '#8a96ab', '#c8d0e0', '#6a768b'], ['#c9a05a', '#b8904a', '#e8dcf0', '#a89ac0'], ['#8a4a12', '#7a3a0a', '#fff3d0', '#c9a05a'], ['#8a8f9a', '#7a7f8a', '#b8bcc6', '#6a6f7a'], ['#6a6f7a', '#5a5f6a', '#a8acb6', '#4a4f5a'], ['#e8e4d8', '#d8d4c8', '#fff3b0', '#c9a05a']][tier];
  const spec = { title: d.name, w: P.w, h: P.h, g: P.g, door: P.door, windows: P.windows, torches: P.torches, pics: P.pics, floorA: pal[0], floorB: pal[1], wall: pal[2], wallTop: pal[3], floorLine: true, stone: castle, curtain: tier >= 2 ? '#d8303c' : null, objs, rugs: [] };
  const p = G.player;
  const rest = rObj(0, 0, 2, 1.2, RDRAW.bed, { use: () => { p.hp = p.maxHp; Sound.play('bloom'); toast('💚 ' + 'Ти відпочив удома. Здоров’я повне!', 'good'); }, label: () => 'Відпочити' });
  const chest = rObj(0, 0, 1, 0.8, RDRAW.chest, { use: () => { const sv = isSave(); sv.chest = sv.chest || {}; const k = z.f.wx + ',' + z.f.wy, day = dayKey(); if (sv.chest[k] === day) { toast('Скриня порожня. Завтра тут знову щось буде', ''); return false; } sv.chest[k] = day; isGive({ [['wood', 'stone', 'iron', 'gold', 'berry', 'meat'][Math.floor(Math.random() * 6)]]: 4 + tier * 2 }); saveSoon(); }, label: () => 'Скриня', done: () => { const sv = isSave(); return sv.chest && sv.chest[z.f.wx + ',' + z.f.wy] === dayKey(); } });
  const place = (o, x, y) => { o.x = x; o.y = y; objs.push(o); };
  const R0 = (i) => i * (rw + 1) + 1;
  /* спальня — ліва кімната */
  place(rest, R0(0) + 1, 1.4); place(chest, R0(0) + rw - 2, 1.6);
  RDRAW.plant && place(rObj(0, 0, 0.8, 0.7, RDRAW.plant), R0(0) + 0.2, rh - 0.2);
  /* меблі гравця по кімнатах, уздовж верхньої стіни */
  let slot = 0; const slots = []; for (let i = 0; i < rooms; i++) for (let k = 0; k < Math.floor((rw - 1) / 2.4); k++) slots.push([R0(i) + 0.6 + k * 2.4, i === 0 && k < 2 ? 4.4 : 1.6]);
  const used = (x, y) => objs.some((o) => Math.abs(o.x - x) < 1.9 && Math.abs(o.y - y) < 1.4);
  for (const fd of furn.slice(0, 14)) { while (slot < slots.length && used(slots[slot][0], slots[slot][1])) slot++; if (slot >= slots.length) break; const [sx, sy] = slots[slot++];
    const o = rObj(sx, sy, 1.6, 1.0, rSprite(fd), {}); if (fd.heal) { o.use = () => { p.hp = Math.min(p.maxHp, p.hp + fd.heal * 3); Sound.play('bloom'); toast('💚 ' + fd.name, 'good'); }; o.label = () => fd.name + ': ' + 'відпочити'; } else if (fd.eff === 'prod') { o.use = () => { const sv = isSave(); sv.fr = sv.fr || {}; const k = z.f.wx + ',' + z.f.wy + fd.id; if (sv.fr[k] === dayKey()) { toast('Порожньо. Завтра буде ще', ''); return false; } sv.fr[k] = dayKey(); isGive({ [fd.res]: 5 }); saveSoon(); }; o.label = () => fd.name; o.done = () => { const sv = isSave(); return sv.fr && sv.fr[z.f.wx + ',' + z.f.wy + fd.id] === dayKey(); }; } place(o, sx, sy); }
  /* друга кімната — їдальня/кухня, третя — тронна зала */
  if (rooms >= 2) { spec.rugs.push({ x: R0(1) + 1.5, y: 2.6, w: rw - 3, h: rh - 3.2, c: '#8a3df0' }); place(rObj(0, 0, 2.4, 1.0, RDRAW.desk), R0(1) + Math.floor(rw / 2) - 1.2, rh - 2.5); }
  if (rooms >= 3) { const x0 = R0(2); spec.rugs.push({ x: x0 + Math.floor(rw / 2) - 1, y: 1.6, w: 3, h: rh - 1.8, c: '#d8303c' }); place(rObj(0, 0, 1.6, 1.0, RDRAW.throne, { use: () => { Sound.play('win'); setBanner('👑 ' + 'Ти — володар замку!', 'good', 1.6); burstFx(p.x, p.y, 30, '#ffc531', { smax: 4, life: 0.8 }); }, label: () => 'Сісти на трон' }), x0 + Math.floor(rw / 2) - 0.3, 1.3);
    for (const dx of [1, rw - 2]) for (const dy of [2.8, rh - 1.6]) place(rObj(0, 0, 1, 0.5, RDRAW.pillar), x0 + dx - 0.5, dy); place(rObj(0, 0, 1, 0.6, RDRAW.armor), x0 + 0.4, 1.2); place(rObj(0, 0, 1, 0.6, RDRAW.armor), x0 + rw - 1.4, 1.2); }
  if (castle) { const x0 = R0(1); for (const dx of [1.5, rw - 2.5]) place(rObj(0, 0, 1, 0.5, RDRAW.pillar), x0 + dx - 0.5, 2.2); }
  return spec;
}
ACT.hiEnter = function () { const I = G && G.isl, z = I && I.nearHome; if (!z || ROOM.on) return; roomOpen(roomHome(z), () => isHud()); };
/* ---- частина 3: будівлі міста ---- */
function roomCity(b) {
  const v = p3Save(), isHome = b === P3C.home, T = P3_T[b.type] || P3_T.house, big = ['market', 'school', 'hospital', 'police', 'bank'].includes(b.type);
  const P = roomPlan(big ? 2 : 1, big ? 10 : 8, 6, {}), objs = [], rw = P.rw;
  const spec = { title: b.name, w: P.w, h: P.h, g: P.g, door: P.door, windows: P.windows, pics: P.pics, floorA: b.type === 'hospital' || b.type === 'pharmacy' ? '#e8eef8' : b.type === 'market' ? '#d8dce8' : '#c8b89a', floorB: b.type === 'hospital' || b.type === 'pharmacy' ? '#d8e0ec' : b.type === 'market' ? '#c8ccd8' : '#b8a888', wall: mix(T[0], '#ffffff', 0.15), wallTop: shade(T[0], -0.25), floorLine: true, curtain: isHome ? '#3a6ad8' : null, objs, dark: p3Night() > 0.5 ? 0.35 : 0, night: p3Night() > 0.5 };
  const place = (o, x, y) => { o.x = x; o.y = y; objs.push(o); };
  if (isHome) {
    const st = P3_STEPS[v.step], can = () => st && st.t === 'home' && (!st.use || Object.keys(st.use).every((k) => (v.inv[k] || 0) >= st.use[k]));
    place(rObj(0, 0, 2, 1.2, RDRAW.bed, { use: () => { roomClose(true); if (G) G.paused = false; ACT.p3Home(); }, label: () => can() ? (st.use ? 'Виконати завдання й спати' : 'Лягти спати') : 'Відпочити (здоров’я)' }), 1.2, 1.4);
    place(rObj(0, 0, 1, 1, RDRAW.fridge), rw - 1.4, 1.6); place(rObj(0, 0, 2.2, 1, RDRAW.desk), 4, 1.6); place(rObj(0, 0, 0.8, 0.7, RDRAW.plant), 0.3, 5.2);
    return spec;
  }
  const L = P3_LOOT[b.type] || [], kinds = [['Холодильник', RDRAW.fridge], ['Кулер', RDRAW.cabinet('#bfe8ff')], ['Автомат', RDRAW.cabinet('#38b6ff')], ['Каса', RDRAW.counter], ['Стійка', RDRAW.counter], ['Барна', RDRAW.counter], ['Кухня', RDRAW.oven], ['Піч', RDRAW.oven], ['Шафк', RDRAW.cabinet('#9aa6bb')], ['Аптечна', RDRAW.cabinet('#fff')], ['Кабінет', RDRAW.desk], ['Кімната', RDRAW.desk], ['Майстерня', RDRAW.desk], ['Гараж', RDRAW.cabinet('#6a768b')], ['Приймальня', RDRAW.counter], ['Медпункт', RDRAW.cabinet('#fff')], ['Їдальня', RDRAW.counter], ['Склад', RDRAW.shelf(['#d9a05a', '#b06a22', '#c98a4a'])], ['Комора', RDRAW.shelf(['#d9a05a', '#ffb43c', '#e8a64a'])]];
  const pick = (n) => { for (const [k, f] of kinds) if (n.includes(k)) return f; return RDRAW.shelf(['#ff5a6a', '#ffc531', '#2fe08f', '#38b6ff', '#fff']); };
  const slots = []; for (const [ax, ay] of [[0.6, 1.6], [-2.8, 1.6], [0.6, 4], [-2.8, 4]]) for (let i = 0; i < P.rooms; i++) { const x0 = i * (rw + 1) + 1; slots.push([ax > 0 ? x0 + ax : x0 + rw + ax, ay]); }
  L.forEach((q, i) => { const key = b.id + ':' + i, s = slots[i % slots.length]; place(rObj(0, 0, 2.2, 1, pick(q[0]), { use: () => { if (v.looted[key]) { toast('Тут уже порожньо', ''); return false; } v.looted[key] = 1; Sound.play('coin'); p3Give(q[1]); if (v.day >= 2 && Math.random() < 0.12) { roomClose(); toast('⚠ ' + 'Із-за полиці вискакує боєць із порталу!', 'bad'); Sound.play('warn'); p3Enemy(b.dx, b.dy + 2.5, Math.min(6, v.day)); } }, label: () => (v.looted[key] ? '✓ ' : 'Обшукати: ') + q[0], done: () => !!v.looted[key] }), s[0], s[1]); });
  const fill = { market: RDRAW.shelf(['#ff5a6a', '#ffc531', '#2fe08f', '#38b6ff']), pharmacy: RDRAW.cabinet('#fff'), electro: RDRAW.shelf(['#3a3d46', '#9aa6bb', '#38b6ff']), school: RDRAW.desk, hospital: RDRAW.bed, police: RDRAW.desk, bank: RDRAW.counter, cafe: RDRAW.desk, bakery: RDRAW.shelf(['#e8a64a', '#c9803a', '#ffe0b0']) }[b.type];
  if (fill) for (let i = L.length; i < slots.length; i++) place(rObj(0, 0, 2.2, 1, fill), slots[i][0], slots[i][1]);
  for (let i = 0; i < P.rooms; i++) place(rObj(0, 0, 0.8, 0.7, RDRAW.plant), i * (rw + 1) + Math.floor(rw / 2) + 0.6, 1.5);
  return spec;
}
p3Enter = function () { const W = G && G.p3, b = W && W.near; if (!b || ROOM.on || modalOpen()) return; W.inB = b; roomOpen(roomCity(b), () => p3Hud()); };
ACT.p3Enter = p3Enter;
const _moROOM = modalOpen; modalOpen = function () { return ROOM.on || _moROOM(); };
const _stROOM = stepPlay; stepPlay = function (dt) { if (ROOM.on && G) { G.paused = true; } return _stROOM(dt); };
(function () { const st = document.createElement('style'); st.textContent = '#roomOv{position:absolute;inset:0;z-index:40;background:#0a0618;touch-action:none}#roomOv canvas{position:absolute;left:0;top:0}#roomOv .rm-top{position:absolute;left:50%;top:calc(var(--st,0px) + 10px);transform:translateX(-50%);background:rgba(10,6,24,.75);border:3px solid #160c2c;border-radius:12px;padding:6px 16px}#roomOv .rm-top b{font:900 18px/1 var(--font-display);color:#fff}' +
  '#roomOv .rm-exit{position:absolute;left:calc(var(--sl,0px) + 12px);top:calc(var(--st,0px) + 10px)}#roomOv .rm-act{position:absolute;left:50%;bottom:calc(var(--sb,0px) + 18px);transform:translateX(-50%);max-width:80%}#roomOv .rm-act .btn{min-width:220px;animation:sdP 1s ease-in-out infinite}'; document.head.appendChild(st); })();
