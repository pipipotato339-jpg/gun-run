/* ===================== МАЛЮВАННЯ ===================== */
const R = { cv: null, ctx: null, W: 1280, H: 720, s: 1, pr: 1, k: 1, ts: 56, sprites: null, spriteKey: '', lobbyBg: null, loadBg: null, t: 0 };
const FONT = '"Rubik", "Segoe UI", Roboto, system-ui, sans-serif';

function initRender() { R.cv = document.getElementById('cv'); R.ctx = R.cv.getContext('2d'); }
function resizeCanvas() {
  const q = S.settings.quality, dpr = window.devicePixelRatio || 1;
  R.pr = q === 'low' ? 1 : q === 'med' ? Math.min(dpr, 1.5) : Math.min(dpr, 2);
  R.W = SCALE.W; R.H = SCALE.H; R.s = SCALE.s;
  const bw = Math.min(4096, Math.round(R.W * R.s * R.pr)), bh = Math.min(4096, Math.round(R.H * R.s * R.pr));
  R.cv.width = bw; R.cv.height = bh; R.cv.style.width = R.W + 'px'; R.cv.style.height = R.H + 'px';
  R.k = bw / R.W; R.lobbyBg = null; R.loadBg = null; R.sprites = null; R.spriteKey = '';
}
function beginFrame() { const c = R.ctx; c.setTransform(R.k, 0, 0, R.k, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; return c; }
function offCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * R.k)); c.height = Math.max(1, Math.round(h * R.k)); const x = c.getContext('2d'); x.scale(R.k, R.k); return { c, x }; }
function outlinedText(ctx, txt, x, y, size, fill, weight, stroke) {
  ctx.font = (weight || 800) + ' ' + size + 'px ' + FONT;
  ctx.lineJoin = 'round'; ctx.lineWidth = stroke == null ? Math.max(2, size * 0.24) : stroke; ctx.strokeStyle = INK;
  ctx.strokeText(txt, x, y); ctx.fillStyle = fill; ctx.fillText(txt, x, y);
}

/* ---------- спрайти мапи ---------- */
function buildSprites(ts, th) {
  const S2 = {};
  const top = offCanvas(ts, ts), tx = top.x;
  tx.fillStyle = th.wallTop; tx.fillRect(0, 0, ts, ts);
  tx.strokeStyle = shade(th.wallTop, -0.16); tx.lineWidth = Math.max(1, ts * 0.04);
  tx.fillStyle = shade(th.wallTop, 0.16);
  switch (th.style) {
    case 'crate':
      tx.beginPath(); tx.moveTo(0, ts * 0.33); tx.lineTo(ts, ts * 0.33); tx.moveTo(0, ts * 0.66); tx.lineTo(ts, ts * 0.66); tx.stroke();
      tx.fillRect(ts * 0.06, ts * 0.05, ts * 0.5, ts * 0.06); break;
    case 'brick':
      tx.beginPath(); tx.moveTo(0, ts * 0.5); tx.lineTo(ts, ts * 0.5); tx.moveTo(ts * 0.5, 0); tx.lineTo(ts * 0.5, ts * 0.5); tx.moveTo(ts * 0.2, ts * 0.5); tx.lineTo(ts * 0.2, ts); tx.moveTo(ts * 0.8, ts * 0.5); tx.lineTo(ts * 0.8, ts); tx.stroke();
      tx.fillRect(ts * 0.06, ts * 0.06, ts * 0.36, ts * 0.06); break;
    case 'crystal':
      tx.beginPath(); tx.moveTo(ts * 0.5, ts * 0.1); tx.lineTo(ts * 0.85, ts * 0.5); tx.lineTo(ts * 0.5, ts * 0.9); tx.lineTo(ts * 0.15, ts * 0.5); tx.closePath(); tx.stroke();
      tx.beginPath(); tx.moveTo(ts * 0.5, ts * 0.1); tx.lineTo(ts * 0.15, ts * 0.5); tx.lineTo(ts * 0.5, ts * 0.5); tx.closePath(); tx.fill(); break;
    case 'metal':
      tx.strokeRect(ts * 0.1, ts * 0.1, ts * 0.8, ts * 0.8);
      tx.fillStyle = shade(th.wallTop, -0.3);[[0.18, 0.18], [0.82, 0.18], [0.18, 0.82], [0.82, 0.82]].forEach((p) => { tx.beginPath(); tx.arc(ts * p[0], ts * p[1], ts * 0.04, 0, TAU); tx.fill(); }); break;
    default:
      tx.beginPath(); tx.moveTo(ts * 0.2, ts * 0.2); tx.lineTo(ts * 0.42, ts * 0.45); tx.lineTo(ts * 0.35, ts * 0.7); tx.moveTo(ts * 0.65, ts * 0.3); tx.lineTo(ts * 0.8, ts * 0.55); tx.stroke();
      tx.fillStyle = shade(th.bushA, 0.1); tx.beginPath(); tx.arc(ts * 0.78, ts * 0.2, ts * 0.12, 0, TAU); tx.fill();
  }
  S2.wallTop = top.c;
  for (let v = 0; v < 2; v++) {
    const b = offCanvas(ts, ts * 1.5), bx = b.x; const oy = ts * 0.5;
    const blobs = v ? [[0.2, 0.62, 0.3], [0.55, 0.5, 0.34], [0.82, 0.7, 0.28], [0.35, 0.9, 0.3], [0.7, 0.95, 0.27]] : [[0.25, 0.55, 0.32], [0.72, 0.58, 0.3], [0.48, 0.82, 0.34], [0.12, 0.92, 0.24], [0.88, 0.93, 0.24]];
    bx.lineWidth = ts * 0.05; bx.strokeStyle = shade(th.bushB, -0.45);
    for (const p of blobs) { bx.fillStyle = th.bushB; bx.beginPath(); bx.arc(ts * p[0], oy + ts * p[1] - ts * 0.35, ts * p[2], 0, TAU); bx.fill(); bx.stroke(); }
    for (const p of blobs) { bx.fillStyle = th.bushA; bx.beginPath(); bx.arc(ts * p[0], oy + ts * p[1] - ts * 0.42, ts * p[2] * 0.78, 0, TAU); bx.fill(); }
    bx.fillStyle = shade(th.bushA, 0.22);
    for (const p of blobs) { bx.beginPath(); bx.arc(ts * (p[0] - p[2] * 0.3), oy + ts * (p[1] - 0.5 - p[2] * 0.3), ts * p[2] * 0.25, 0, TAU); bx.fill(); }
    S2['bush' + v] = b.c;
  }
  const box = offCanvas(ts, ts * 1.3), bo = box.x; const by = ts * 0.3;
  bo.fillStyle = '#8a5a34'; rrPath(bo, ts * 0.08, by + ts * 0.25, ts * 0.84, ts * 0.7, ts * 0.08); bo.fill();
  bo.fillStyle = '#c98a4a'; rrPath(bo, ts * 0.08, by - ts * 0.05, ts * 0.84, ts * 0.7, ts * 0.08); bo.fill();
  bo.lineWidth = ts * 0.05; bo.strokeStyle = INK; rrPath(bo, ts * 0.08, by - ts * 0.05, ts * 0.84, ts * 1.0, ts * 0.08); bo.stroke();
  bo.strokeStyle = '#7a4a24'; bo.lineWidth = ts * 0.04; bo.beginPath(); bo.moveTo(ts * 0.12, by); bo.lineTo(ts * 0.88, by + ts * 0.6); bo.moveTo(ts * 0.88, by); bo.lineTo(ts * 0.12, by + ts * 0.6); bo.stroke();
  bo.fillStyle = '#ff8a1a'; bo.strokeStyle = INK; bo.lineWidth = ts * 0.04; bo.beginPath(); bo.arc(ts * 0.5, by + ts * 0.3, ts * 0.16, 0, TAU); bo.fill(); bo.stroke();
  bo.fillStyle = '#fff3c4'; bo.beginPath(); bo.moveTo(ts * 0.53, by + ts * 0.18); bo.lineTo(ts * 0.44, by + ts * 0.32); bo.lineTo(ts * 0.5, by + ts * 0.32); bo.lineTo(ts * 0.47, by + ts * 0.43); bo.lineTo(ts * 0.56, by + ts * 0.28); bo.lineTo(ts * 0.5, by + ts * 0.28); bo.closePath(); bo.fill();
  S2.box = box.c;
  return S2;
}

/* ---------- камера ---------- */
function battleView() {
  let ts = R.H / 12.6; if (R.W / ts < 18) ts = R.W / 18;
  if (G.modeId === 'solo' || G.modeId === 'duo') ts *= 0.96;
  R.ts = ts;
  const p = G.player; const cam = G.cam;
  let fx = cam.x, fy = cam.y;
  let focus = p;
  if (p && p.dead) { const mate = G.fighters.find((f) => f.team === p.team && !f.dead && f !== p); if (mate && (G.modeId !== 'solo')) focus = mate; }
  if (focus) { fx = focus.x; fy = focus.y - (TEAM_MODES.includes(G.modeId) ? (p.team === 0 ? 1.1 : -1.1) : 0.3); }
  const vw = R.W / ts, vh = R.H / ts;
  if (G.w + 2 <= vw) fx = G.w / 2; else fx = clamp(fx, vw / 2 - 1, G.w - vw / 2 + 1);
  if (G.h + 2 <= vh) fy = G.h / 2; else fy = clamp(fy, vh / 2 - 1.2, G.h - vh / 2 + 1);
  return { fx, fy };
}

/* ---------- бій ---------- */
function renderBattle(dt) {
  const ctx = beginFrame(); R.t += dt; R.dt = dt;
  if (!G) return;
  const { fx, fy } = battleView(); const ts = R.ts, th = G.theme;
  const key = ts.toFixed(2) + G.map.theme + R.k;
  if (R.spriteKey !== key) { R.sprites = buildSprites(ts, th); R.spriteKey = key; }
  const cam = G.cam; const k = 1 - Math.exp(-9 * dt);
  cam.x += (fx - cam.x) * k; cam.y += (fy - cam.y) * k;
  if (Math.abs(cam.x - fx) > 6 || Math.abs(cam.y - fy) > 6) { cam.x = fx; cam.y = fy; }
  cam.shake = Math.max(0, cam.shake - dt * 2.2);
  const sh = cam.shake * ts * 0.5;
  const ox = R.W / 2 - cam.x * ts + (sh ? rand(-sh, sh) : 0), oy = R.H / 2 - cam.y * ts + (sh ? rand(-sh, sh) : 0);
  const X = (x) => ox + x * ts, Y = (y) => oy + y * ts;
  ctx.fillStyle = th.border; ctx.fillRect(0, 0, R.W, R.H);
  const tx0 = Math.max(0, Math.floor(-ox / ts) - 1), tx1 = Math.min(G.w - 1, Math.ceil((R.W - ox) / ts) + 1);
  const ty0 = Math.max(0, Math.floor(-oy / ts) - 1), ty1 = Math.min(G.h - 1, Math.ceil((R.H - oy) / ts) + 2);
  // рамка мапи
  ctx.fillStyle = shade(th.border, -0.25); ctx.fillRect(X(0) - ts * 0.35, Y(0) - ts * 0.35, G.w * ts + ts * 0.7, G.h * ts + ts * 0.7);
  ctx.fillStyle = th.floorA; ctx.fillRect(X(0), Y(0), G.w * ts, G.h * ts);
  ctx.fillStyle = th.floorB;
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0 + ((tx0 + ty) & 1); tx <= tx1; tx += 2) ctx.fillRect(X(tx), Y(ty), ts, ts);
  // декор підлоги
  const hq = S.settings.quality !== 'low';
  if (hq) {
    ctx.fillStyle = th.deco;
    for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
      const hsh = ((tx * 73856093) ^ (ty * 19349663)) >>> 0; if (hsh % 7) continue;
      const t = G.tiles[ty * G.w + tx]; if (t !== T_FLOOR) continue;
      const px = X(tx) + ((hsh >> 4) % 10) / 10 * ts * 0.7 + ts * 0.15, py = Y(ty) + ((hsh >> 8) % 10) / 10 * ts * 0.7 + ts * 0.15;
      ctx.fillRect(px, py, ts * 0.06, ts * 0.16); ctx.fillRect(px + ts * 0.08, py + ts * 0.04, ts * 0.06, ts * 0.12);
    }
  }
  // уламки
  ctx.fillStyle = shade(th.wallSide, -0.1);
  for (const r of G.rubble) { if (r.x < tx0 || r.x > tx1 || r.y < ty0 || r.y > ty1) continue; const a = X(r.x), b = Y(r.y); ctx.fillRect(a + ts * 0.15, b + ts * 0.55, ts * 0.2, ts * 0.14); ctx.fillRect(a + ts * 0.55, b + ts * (0.3 + r.s * 0.3), ts * 0.24, ts * 0.16); ctx.fillRect(a + ts * 0.35, b + ts * 0.2, ts * 0.12, ts * 0.1); }
  // вода
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    if (G.tiles[ty * G.w + tx] !== T_WATER) continue;
    const a = X(tx), b = Y(ty);
    ctx.fillStyle = th.water; ctx.fillRect(a, b, ts + 0.5, ts + 0.5);
    if (tAt(tx, ty - 1) !== T_WATER) { ctx.fillStyle = th.waterHi; ctx.fillRect(a, b, ts + 0.5, ts * 0.14); }
    ctx.strokeStyle = rgba(th.waterHi, 0.55); ctx.lineWidth = ts * 0.04;
    const w = Math.sin(R.t * 2 + tx * 1.3 + ty) * ts * 0.08;
    ctx.beginPath(); ctx.moveTo(a + ts * 0.18, b + ts * 0.55 + w); ctx.quadraticCurveTo(a + ts * 0.35, b + ts * 0.45 + w, a + ts * 0.52, b + ts * 0.55 + w); ctx.stroke();
  }
  // ворота
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    if (G.tiles[ty * G.w + tx] !== T_GOAL) continue;
    const a = X(tx), b = Y(ty), team = ty < G.h / 2 ? 1 : 0;
    ctx.fillStyle = rgba(TEAM_COLORS[team], 0.45); ctx.fillRect(a, b, ts + 0.5, ts + 0.5);
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = ts * 0.03; ctx.beginPath();
    for (let i = 1; i < 4; i++) { ctx.moveTo(a + (ts * i) / 4, b); ctx.lineTo(a + (ts * i) / 4, b + ts); ctx.moveTo(a, b + (ts * i) / 4); ctx.lineTo(a + ts, b + (ts * i) / 4); }
    ctx.stroke();
  }
  // декалі режиму
  drawModeDecals(ctx, X, Y, ts);
  // зони
  for (const z of G.zones) {
    if (window.drawWildZone && window.drawWildZone(ctx, z, X, Y, ts)) continue;
    if (z.kind === 'fire') {
      const cx = X(z.x), cy = Y(z.y), fl = Math.sin(R.t * 12) * 0.08;
      ctx.fillStyle = rgba('#ffb43c', 0.18); circPath(ctx, cx, cy, ts * 1.6); ctx.fill();
      ctx.fillStyle = '#6a3a1a'; rrPath(ctx, cx - ts * 0.4, cy - ts * 0.05, ts * 0.8, ts * 0.16, ts * 0.06); ctx.fill(); rrPath(ctx, cx - ts * 0.08, cy - ts * 0.35, ts * 0.16, ts * 0.5, ts * 0.06); ctx.fill();
      ctx.fillStyle = '#ff6a1a'; ctx.beginPath(); ctx.moveTo(cx - ts * 0.3, cy); ctx.quadraticCurveTo(cx - ts * 0.2, cy - ts * (0.7 + fl), cx, cy - ts * (0.9 - fl)); ctx.quadraticCurveTo(cx + ts * 0.25, cy - ts * 0.6, cx + ts * 0.3, cy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffe46b'; ctx.beginPath(); ctx.moveTo(cx - ts * 0.14, cy); ctx.quadraticCurveTo(cx - ts * 0.08, cy - ts * 0.4, cx, cy - ts * (0.5 + fl)); ctx.quadraticCurveTo(cx + ts * 0.12, cy - ts * 0.3, cx + ts * 0.14, cy); ctx.closePath(); ctx.fill();
      continue;
    }
    if (z.kind === 'boat') {
      const cx = X(z.x), cy = Y(z.y); ctx.save(); ctx.translate(cx, cy + ts * 0.1);
      ctx.fillStyle = '#8a5a34'; ctx.strokeStyle = INK; ctx.lineWidth = ts * 0.05; ctx.beginPath(); ctx.moveTo(-ts * 0.6, -ts * 0.1); ctx.lineTo(ts * 0.6, -ts * 0.1); ctx.lineTo(ts * 0.42, ts * 0.22); ctx.lineTo(-ts * 0.42, ts * 0.22); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; ellPath(ctx, 0, ts * 0.3, ts * 0.7, ts * 0.1); ctx.fill(); ctx.restore();
      continue;
    }
    if (z.kind === 'vortex') {
      const cx = X(z.x), cy = Y(z.y), al = Math.min(1, z.t / 0.4);
      ctx.fillStyle = rgba('#b45cff', 0.22 * al); circPath(ctx, cx, cy, z.r * ts); ctx.fill();
      ctx.strokeStyle = rgba('#e6c2ff', 0.8 * al); ctx.lineWidth = ts * 0.06;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(cx, cy, z.r * ts * (0.35 + i * 0.25), R.t * 6 + i * 2, R.t * 6 + i * 2 + 2.2); ctx.stroke(); }
      continue;
    }
    if (z.kind === 'meteor') {
      const k = 1 - z.t / z.max, cx = X(z.x), cy = Y(z.y);
      ctx.fillStyle = rgba('#ff3b5c', 0.18 + k * 0.25); circPath(ctx, cx, cy, z.r * ts); ctx.fill();
      ctx.strokeStyle = rgba('#ffd0d8', 0.9); ctx.lineWidth = ts * 0.07; circPath(ctx, cx, cy, z.r * ts * Math.max(0.05, 1 - k)); ctx.stroke();
      ctx.lineWidth = ts * 0.05; circPath(ctx, cx, cy, z.r * ts); ctx.stroke();
      const my = cy - (1 - k) * ts * 9, mx = cx + (1 - k) * ts * 4;
      ctx.strokeStyle = rgba('#9ff6ff', 0.5); ctx.lineWidth = ts * 0.25; ctx.beginPath(); ctx.moveTo(mx + ts * 1.6, my - ts * 3.2); ctx.lineTo(mx, my); ctx.stroke();
      ctx.fillStyle = '#7ff0ff'; ctx.strokeStyle = INK; ctx.lineWidth = ts * 0.05; circPath(ctx, mx, my, ts * 0.38); ctx.fill(); ctx.stroke();
      continue;
    }
    const al = Math.min(1, z.t / 0.5) * (z.kind === 'heal' ? 0.32 : 0.4);
    ctx.fillStyle = z.kind === 'heal' ? rgba('#5dff7a', al) : rgba('#d9a2ff', al); circPath(ctx, X(z.x), Y(z.y), z.r * ts); ctx.fill();
    ctx.strokeStyle = z.kind === 'heal' ? rgba('#c8ffd2', al * 2) : rgba('#f1d6ff', al * 2); ctx.lineWidth = ts * 0.06; ctx.setLineDash([ts * 0.2, ts * 0.15]); ctx.lineDashOffset = -R.t * ts; ctx.stroke(); ctx.setLineDash([]);
  }
  // приціл
  drawAim(ctx, X, Y, ts);
  // тіні снарядів-дуг
  for (const p of G.projs) if (p.t === 'l') { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellPath(ctx, X(p.x), Y(p.y), ts * 0.22, ts * 0.1); ctx.fill(); ctx.strokeStyle = rgba('#ffffff', 0.35); ctx.lineWidth = ts * 0.04; circPath(ctx, X(p.tx), Y(p.ty), p.splash * ts); ctx.stroke(); }
  // предмети
  for (const p of G.pickups) drawPickup(ctx, p, X(p.x), Y(p.y), ts);
  // рядки: стіни, сутності, кущі
  const ents = [];
  const pt = G.player ? G.player.team : 0;
  for (const f of G.fighters) if (!f.dead && (f.vis[pt] || f.team === pt)) ents.push(f);
  for (const o of G.objs) if (!o.dead) ents.push(o);
  if (G.ball) ents.push({ kind: 'ball', x: G.ball.x, y: G.ball.y + 0.01 });
  ents.sort((a, b) => a.y - b.y);
  let ei = 0;
  const wallH = ts * 0.42;
  for (let ty = ty0; ty <= ty1; ty++) {
    for (let tx = tx0; tx <= tx1; tx++) {
      if (G.tiles[ty * G.w + tx] !== T_WALL) continue;
      const a = X(tx), b = Y(ty);
      if (tAt(tx, ty + 1) !== T_WALL) { ctx.fillStyle = th.wallSide; ctx.fillRect(a, b + ts - wallH, ts + 0.5, wallH); ctx.fillStyle = th.wallDark; ctx.fillRect(a, b + ts - ts * 0.06, ts + 0.5, ts * 0.06); }
      ctx.drawImage(R.sprites.wallTop, a, b - wallH, ts + 0.5, ts + 0.5);
      ctx.fillStyle = th.wallDark;
      if (tAt(tx - 1, ty) !== T_WALL) ctx.fillRect(a, b - wallH, ts * 0.05, ts + 0.5);
      if (tAt(tx + 1, ty) !== T_WALL) ctx.fillRect(a + ts - ts * 0.05, b - wallH, ts * 0.05, ts + 0.5);
      if (tAt(tx, ty - 1) !== T_WALL) { ctx.fillRect(a, b - wallH, ts + 0.5, ts * 0.05); ctx.fillStyle = shade(th.wallTop, 0.25); ctx.fillRect(a + ts * 0.05, b - wallH + ts * 0.05, ts * 0.9, ts * 0.05); }
    }
    while (ei < ents.length && ents[ei].y < ty + 1) { drawEntity(ctx, ents[ei], X, Y, ts); ei++; }
    for (let tx = tx0; tx <= tx1; tx++) {
      if (G.tiles[ty * G.w + tx] !== T_BUSH) continue;
      let al = 1; const p = G.player;
      if (p && !p.dead && Math.abs(p.x - (tx + 0.5)) < 1.3 && Math.abs(p.y - (ty + 0.5)) < 1.3) al = 0.45;
      else for (const f of G.fighters) if (!f.dead && f.team === pt && f.inBush && Math.abs(f.x - (tx + 0.5)) < 0.9 && Math.abs(f.y - (ty + 0.5)) < 0.9) { al = 0.6; break; }
      const sway = Math.sin(R.t * 1.6 + tx * 0.7 + ty * 1.3) * ts * 0.03;
      ctx.globalAlpha = al; ctx.drawImage(R.sprites[(tx + ty) % 2 ? 'bush1' : 'bush0'], X(tx) + sway, Y(ty) - ts * 0.5, ts + 0.5, ts * 1.5); ctx.globalAlpha = 1;
    }
  }
  while (ei < ents.length) { drawEntity(ctx, ents[ei], X, Y, ts); ei++; }
  // снаряди
  for (const p of G.projs) drawProj(ctx, p, X, Y, ts);
  // ефекти
  drawFx(ctx, X, Y, ts);
  // отрута
  if (G.gas && G.gas.inset > 0) drawGas(ctx, X, Y, ts);
  // над головами
  for (const f of ents) if (f.kind === 'fighter') drawOverhead(ctx, f, X(f.x), Y(f.y), ts);
  for (const o of G.objs) if (!o.dead && (o.kind === 'turret' || o.kind === 'safe' || (o.kind === 'box' && o.hp < o.maxHp))) drawObjBar(ctx, o, X(o.x), Y(o.y), ts);
  drawNums(ctx, X, Y, ts);
  if (G.ball) drawBallArrow(ctx, X, Y, ts);
}
function drawModeDecals(ctx, X, Y, ts) {
  if (TEAM_MODES.includes(G.modeId)) {
    for (let team = 0; team < 2; team++) for (const s of G.pm.spawns[team]) { ctx.fillStyle = rgba(TEAM_COLORS[team], 0.22); rrPath(ctx, X(s.x - 0.5) + ts * 0.06, Y(s.y - 0.5) + ts * 0.06, ts * 0.88, ts * 0.88, ts * 0.18); ctx.fill(); }
  }
  if (G.mine) {
    const x = X(G.mine.x), y = Y(G.mine.y);
    ctx.fillStyle = '#2a1640'; ellPath(ctx, x, y, ts * 0.9, ts * 0.55); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = ts * 0.06; ctx.stroke();
    ctx.fillStyle = rgba('#b26bff', 0.35 + Math.sin(R.t * 3) * 0.1); ellPath(ctx, x, y, ts * 0.6, ts * 0.33); ctx.fill();
    for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + 0.4; ctx.fillStyle = i % 2 ? '#c98bff' : '#8a3df0'; const cx = x + Math.cos(a) * ts * 0.95, cy = y + Math.sin(a) * ts * 0.6; ctx.beginPath(); ctx.moveTo(cx, cy - ts * 0.22); ctx.lineTo(cx + ts * 0.1, cy); ctx.lineTo(cx, cy + ts * 0.06); ctx.lineTo(cx - ts * 0.1, cy); ctx.closePath(); ctx.fill(); ctx.lineWidth = ts * 0.03; ctx.stroke(); }
    if (G.mine.t < 1.2) { ctx.fillStyle = rgba('#ffffff', (1.2 - G.mine.t) * 0.5); ellPath(ctx, x, y, ts * 0.5, ts * 0.28); ctx.fill(); }
  }
  if (G.zone) {
    const z = G.zone, x = X(z.x), y = Y(z.y), r = z.r * ts;
    const col = z.owner >= 0 ? TEAM_COLORS[z.owner === G.player.team ? 0 : 1] : z.owner === -2 ? '#ffc531' : '#ffffff';
    ctx.fillStyle = rgba(col, 0.18 + (z.owner >= 0 ? Math.sin(R.t * 5) * 0.06 : 0)); circPath(ctx, x, y, r); ctx.fill();
    ctx.lineWidth = ts * 0.1; ctx.strokeStyle = rgba(col, 0.85); ctx.setLineDash([ts * 0.35, ts * 0.2]); ctx.lineDashOffset = R.t * ts * 0.5; ctx.stroke(); ctx.setLineDash([]);
  }
  if (G.gas && G.time < G.gas.start && G.gas.start - G.time < 6) {
    const g = G.gas; ctx.strokeStyle = rgba('#7dff6a', 0.5 + Math.sin(R.t * 8) * 0.3); ctx.lineWidth = ts * 0.08; ctx.strokeRect(X(0), Y(0), G.w * ts, G.h * ts); void g;
  }
}
function drawEntity(ctx, e, X, Y, ts) {
  const x = X(e.x), y = Y(e.y);
  if (e.kind === 'fighter') {
    const p = G.player, mine = p && e.team === p.team;
    let alpha = 1;
    if (e.invisT > 0) alpha = mine ? 0.45 : 0.6;
    else if (e.inBush && mine && e.revealT <= 0) alpha = 0.65;
    if (e.invuln > 0 && !e.dummy) alpha *= 0.55 + Math.sin(R.t * 30) * 0.25;
    if (e.superC >= 1) { ctx.fillStyle = rgba('#ffc531', 0.35 + Math.sin(R.t * 6) * 0.12); ellPath(ctx, x, y, ts * 0.5, ts * 0.2); ctx.fill(); }
    if (e.hyperT > 0) { ctx.fillStyle = rgba('#b45cff', 0.45); ellPath(ctx, x, y, ts * 0.6, ts * 0.24); ctx.fill(); }
    if (e.team === p.team && !e.isPlayer) { ctx.strokeStyle = rgba(TEAM_COLORS[0], 0.8); ctx.lineWidth = ts * 0.05; ellPath(ctx, x, y, ts * 0.42, ts * 0.17); ctx.stroke(); }
    else if (e.team !== p.team) { ctx.strokeStyle = rgba(TEAM_COLORS[1], 0.75); ctx.lineWidth = ts * 0.05; ellPath(ctx, x, y, ts * 0.42, ts * 0.17); ctx.stroke(); }
    else { ctx.strokeStyle = rgba('#5dff7a', 0.9); ctx.lineWidth = ts * 0.06; ellPath(ctx, x, y, ts * 0.44, ts * 0.18); ctx.stroke(); }
    const sc = ts * (e.def.id === 'burmylo' ? 1.34 : 1.22);
    if (e.dFace == null) e.dFace = e.facing; else { const df = Math.atan2(Math.sin(e.facing - e.dFace), Math.cos(e.facing - e.dFace)); e.dFace += df * Math.min(1, R.dt * 22); }
    if (e.muzzle > 0 && e.def.attack.kind !== 'melee') { const mk = e.muzzle / 0.09, mx = x + Math.cos(e.facing) * ts * 0.62, my = y - ts * 0.55 + Math.sin(e.facing) * ts * 0.3; ctx.fillStyle = rgba('#fff3a8', 0.85 * mk); starPath(ctx, mx, my, ts * (0.22 + 0.12 * mk), ts * 0.09, 6); ctx.fill(); }
    drawChar(ctx, e.look, x, y, sc, { t: R.t + e.id * 0.7, aim: e.dFace, moving: e.moving, walk: e.walk, flash: e.flash > 0 ? 0.75 : 0, alpha, recoil: e.recoil, z: e.z, boost: e.boostT > 0 });
    if (e.shieldT > 0) { ctx.strokeStyle = rgba('#ffc531', 0.7); ctx.lineWidth = ts * 0.05; circPath(ctx, x, y - ts * 0.6 - e.z * ts, ts * 0.62); ctx.stroke(); }
    if (e.stunT > 0.3) { for (let i = 0; i < 3; i++) { const a = R.t * 5 + (i * TAU) / 3; ctx.fillStyle = '#ffe066'; starPath(ctx, x + Math.cos(a) * ts * 0.3, y - ts * 1.35 + Math.sin(a) * ts * 0.08, ts * 0.08, ts * 0.04, 5); ctx.fill(); } }
    if (e.hasBall) drawBallSprite(ctx, X(G.ball.x), Y(G.ball.y), ts, 0, G.ball.spin);
    return;
  }
  if (e.kind === 'box') {
    const s = R.sprites.box; const w = ts * (1 + (e.flash > 0 ? 0.06 : 0));
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ellPath(ctx, x, y + ts * 0.36, ts * 0.45, ts * 0.14); ctx.fill();
    ctx.drawImage(s, x - w / 2, y - ts * 0.8, w, ts * 1.3);
    if (e.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x - w * 0.42, y - ts * 0.55, w * 0.84, ts); }
    return;
  }
  if (e.kind === 'safe') {
    if (e.dead) { ctx.fillStyle = '#3a3a4a'; rrPath(ctx, x - ts * 0.9, y - ts * 0.5, ts * 1.8, ts * 1.0, ts * 0.2); ctx.fill(); return; }
    const col = e.team === G.player.team ? '#7fb6ff' : '#ff8d9e';
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellPath(ctx, x, y + ts * 0.55, ts * 1.0, ts * 0.25); ctx.fill();
    ctx.lineWidth = ts * 0.06; ctx.strokeStyle = INK;
    rrPath(ctx, x - ts * 0.85, y - ts * 1.15, ts * 1.7, ts * 1.75, ts * 0.2); ctx.fillStyle = e.flash > 0 ? '#ffffff' : '#8c97b8'; ctx.fill(); ctx.stroke();
    rrPath(ctx, x - ts * 0.68, y - ts * 0.98, ts * 1.36, ts * 1.2, ts * 0.14); ctx.fillStyle = '#c7d0e6'; ctx.fill(); ctx.stroke();
    circPath(ctx, x, y - ts * 0.38, ts * 0.32); ctx.fillStyle = '#ffc531'; ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(x, y - ts * 0.38); ctx.rotate(R.t * 0.5); ctx.strokeStyle = INK; ctx.lineWidth = ts * 0.05; ctx.beginPath(); ctx.moveTo(-ts * 0.22, 0); ctx.lineTo(ts * 0.22, 0); ctx.moveTo(0, -ts * 0.22); ctx.lineTo(0, ts * 0.22); ctx.stroke(); ctx.restore();
    ctx.fillStyle = col; rrPath(ctx, x - ts * 0.85, y + ts * 0.42, ts * 1.7, ts * 0.18, ts * 0.08); ctx.fill(); ctx.stroke();
    return;
  }
  if (e.kind === 'turret') {
    const col = e.team === G.player.team ? '#38b6ff' : '#ff4867', L = e.owner ? e.owner.look : {};
    const born = clamp((G.time - e.born) / 0.3, 0, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellPath(ctx, x, y, ts * 0.36, ts * 0.13); ctx.fill();
    ctx.lineWidth = ts * 0.05; ctx.strokeStyle = INK;
    ctx.beginPath(); ctx.moveTo(x - ts * 0.3, y); ctx.lineTo(x, y - ts * 0.4 * born); ctx.lineTo(x + ts * 0.3, y); ctx.stroke();
    rrPath(ctx, x - ts * 0.26, y - ts * 0.75 * born, ts * 0.52, ts * 0.36, ts * 0.1); ctx.fillStyle = e.flash > 0 ? '#ffffff' : L.metal || '#2ec4b6'; ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(x, y - ts * 0.58 * born); ctx.rotate(e.ang); rrPath(ctx, 0, -ts * 0.07, ts * 0.4, ts * 0.14, ts * 0.05); ctx.fillStyle = L.dark || '#1b2a3a'; ctx.fill(); ctx.stroke(); ctx.restore();
    circPath(ctx, x, y - ts * 0.58 * born, ts * 0.08); ctx.fillStyle = col; ctx.fill();
    return;
  }
  if (e.kind === 'ball') { if (!G.ball.carrier) drawBallSprite(ctx, x, y, ts, G.ball.z, G.ball.spin); }
}
function drawBallSprite(ctx, x, y, ts, z, spin) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellPath(ctx, x, y + ts * 0.05, ts * 0.24, ts * 0.09); ctx.fill();
  const by = y - ts * 0.2 - (z || 0) * ts; const r = ts * 0.22;
  ctx.lineWidth = ts * 0.045; ctx.strokeStyle = INK; circPath(ctx, x, by, r); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.arc(x, by, r, 0, TAU); ctx.clip(); ctx.translate(x, by); ctx.rotate(spin || 0);
  ctx.fillStyle = INK; for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; circPath(ctx, Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.75, r * 0.26); ctx.fill(); } circPath(ctx, 0, 0, r * 0.3); ctx.fill();
  ctx.restore();
}
function drawPickup(ctx, p, x, y, ts) {
  const bob = Math.sin(R.t * 4 + p.id) * ts * 0.05; const z = p.z * ts + ts * 0.25 + bob;
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellPath(ctx, x, y + ts * 0.1, ts * 0.2, ts * 0.08); ctx.fill();
  ctx.lineWidth = ts * 0.04; ctx.strokeStyle = INK;
  if (p.kind === 'gem') {
    const s = ts * 0.22, cy = y - z;
    ctx.beginPath(); ctx.moveTo(x - s * 0.6, cy - s * 0.6); ctx.lineTo(x + s * 0.6, cy - s * 0.6); ctx.lineTo(x + s, cy - s * 0.1); ctx.lineTo(x, cy + s); ctx.lineTo(x - s, cy - s * 0.1); ctx.closePath();
    ctx.fillStyle = '#b26bff'; ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e6ccff'; ctx.beginPath(); ctx.moveTo(x - s * 0.5, cy - s * 0.45); ctx.lineTo(x, cy - s * 0.45); ctx.lineTo(x - s * 0.2, cy); ctx.closePath(); ctx.fill();
  } else if (p.kind === 'orb') {
    const cy = y - z;
    ctx.fillStyle = rgba('#ffb43c', 0.35); circPath(ctx, x, cy, ts * 0.32); ctx.fill();
    circPath(ctx, x, cy, ts * 0.2); ctx.fillStyle = '#ff8a1a'; ctx.fill(); ctx.stroke(); circPath(ctx, x - ts * 0.06, cy - ts * 0.06, ts * 0.07); ctx.fillStyle = '#ffe0a8'; ctx.fill();
  } else if (p.kind === 'bstar') {
    const cy = y - z - ts * 0.1; starPath(ctx, x, cy, ts * 0.34, ts * 0.15, 5, -Math.PI / 2 + R.t); ctx.fillStyle = '#ffd21f'; ctx.fill(); ctx.stroke();
  }
}
function drawProj(ctx, p, X, Y, ts) {
  const x = X(p.x), y = Y(p.y);
  if (p.t === 'l') {
    const cy = y - p.z * ts - ts * 0.3; ctx.save(); ctx.translate(x, cy); ctx.rotate(p.spin);
    ctx.lineWidth = ts * 0.045; ctx.strokeStyle = INK; const big = p.shape === 'cake';
    const r = ts * (big ? 0.38 : 0.22);
    ellPath(ctx, 0, 0, r, r * 0.62); ctx.fillStyle = big ? '#ffb3c8' : '#e8a64a'; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = big ? '#ffffff' : '#b06a22'; ctx.lineWidth = ts * 0.03; ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.2); ctx.lineTo(r * 0.6, r * 0.2); ctx.moveTo(-r * 0.2, -r * 0.45); ctx.lineTo(r * 0.3, r * 0.4); ctx.stroke();
    if (big) { ctx.fillStyle = '#ff4867'; circPath(ctx, 0, -r * 0.3, r * 0.16); ctx.fill(); }
    ctx.restore(); return;
  }
  const z = ts * 0.45, cy = y - z;
  const enemy = G.player && p.team !== G.player.team;
  const glow = enemy ? '#ff4867' : p.team === (G.player ? G.player.team : 0) ? '#7fd3ff' : '#ffffff';
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ellPath(ctx, x, y, ts * p.r * 0.9, ts * p.r * 0.4); ctx.fill();
  ctx.fillStyle = rgba(glow, 0.3); circPath(ctx, x, cy, ts * (p.r + 0.1)); ctx.fill();
  ctx.save(); ctx.translate(x, cy); ctx.rotate(p.ang);
  const r = ts * p.r;
  if (S.settings.trails !== false) { const tl = Math.min(ts * 1.6, Math.min(p.trav || 0, 1.6) * ts); const tg = ctx.createLinearGradient(-tl, 0, 0, 0); tg.addColorStop(0, rgba(glow, 0)); tg.addColorStop(1, rgba(glow, 0.55)); ctx.fillStyle = tg; ctx.beginPath(); ctx.moveTo(0, -r * 0.7); ctx.lineTo(-tl, 0); ctx.lineTo(0, r * 0.7); ctx.closePath(); ctx.fill(); }
  ctx.lineWidth = ts * 0.035; ctx.strokeStyle = INK;
  switch (p.shape) {
    case 'rivet': rrPath(ctx, -r * 1.2, -r * 0.55, r * 2.2, r * 1.1, r * 0.4); ctx.fillStyle = p.isSuper ? '#ffe27a' : '#c7d0e6'; ctx.fill(); ctx.stroke(); break;
    case 'bolt': ctx.fillStyle = '#7a4a24'; ctx.fillRect(-r * 2.2, -r * 0.18, r * 3, r * 0.36); ctx.beginPath(); ctx.moveTo(r * 1.4, 0); ctx.lineTo(r * 0.6, -r * 0.5); ctx.lineTo(r * 0.6, r * 0.5); ctx.closePath(); ctx.fillStyle = '#ffd34d'; ctx.fill(); ctx.stroke(); break;
    case 'arrow': { ctx.strokeStyle = rgba('#ffe27a', 0.6); ctx.lineWidth = r * 0.8; ctx.beginPath(); ctx.moveTo(-r * 5, 0); ctx.lineTo(0, 0); ctx.stroke(); ctx.lineWidth = ts * 0.035; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(r * 1.3, 0); ctx.lineTo(-r * 0.4, -r * 0.8); ctx.lineTo(-r * 0.1, 0); ctx.lineTo(-r * 0.4, r * 0.8); ctx.closePath(); ctx.fillStyle = '#fff6c2'; ctx.fill(); ctx.stroke(); break; }
    case 'seed': ellPath(ctx, 0, 0, r * 1.2, r * 0.7); ctx.fillStyle = '#f4ffe6'; ctx.fill(); ctx.stroke(); ctx.fillStyle = '#3fbf5a'; ellPath(ctx, -r * 0.5, 0, r * 0.4, r * 0.3); ctx.fill(); break;
    case 'nut': ctx.rotate(p.life * 14); ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fillStyle = '#c7d0e6'; ctx.fill(); ctx.stroke(); circPath(ctx, 0, 0, r * 0.35); ctx.fillStyle = INK; ctx.fill(); break;
    case 'star': ctx.rotate(p.life * 12); starPath(ctx, 0, 0, r * 1.3, r * 0.55, 5); ctx.fillStyle = '#ffe066'; ctx.fill(); ctx.stroke(); break;
    case 'spark': ctx.rotate(p.life * 10); ctx.fillStyle = rgba('#fff36b', 0.45); circPath(ctx, 0, 0, r * 1.6); ctx.fill(); circPath(ctx, 0, 0, r); ctx.fillStyle = '#fff6b0'; ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#ffb21f'; ctx.lineWidth = ts * 0.025; ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.2); ctx.lineTo(0, r * 0.3); ctx.lineTo(r * 0.5, -r * 0.2); ctx.stroke(); break;
    case 'nail': rrPath(ctx, -r * 2.4, -r * 0.2, r * 3, r * 0.4, r * 0.15); ctx.fillStyle = '#c7d0e6'; ctx.fill(); ctx.stroke(); rrPath(ctx, -r * 2.6, -r * 0.55, r * 0.35, r * 1.1, r * 0.1); ctx.fillStyle = '#9aa6bb'; ctx.fill(); ctx.stroke(); break;
    case 'glow': ctx.fillStyle = rgba('#fff6a8', 0.4); circPath(ctx, 0, 0, r * 1.7); ctx.fill(); circPath(ctx, 0, 0, r); ctx.fillStyle = '#fffbe0'; ctx.fill(); ctx.strokeStyle = rgba('#ffe14d', 0.9); ctx.stroke(); break;
    case 'shard': ctx.beginPath(); ctx.moveTo(r * 1.5, 0); ctx.lineTo(-r, -r * 0.6); ctx.lineTo(-r * 0.5, 0); ctx.lineTo(-r, r * 0.6); ctx.closePath(); ctx.fillStyle = '#d9dee8'; ctx.fill(); ctx.stroke(); break;
    case 'rocket': ctx.fillStyle = rgba('#ffb21f', 0.8); ctx.beginPath(); ctx.moveTo(-r * 1.2, -r * 0.4); ctx.lineTo(-r * (2.4 + Math.random()), 0); ctx.lineTo(-r * 1.2, r * 0.4); ctx.fill(); rrPath(ctx, -r * 1.3, -r * 0.5, r * 2.3, r, r * 0.5); ctx.fillStyle = '#ff4867'; ctx.fill(); ctx.stroke(); break;
    default: circPath(ctx, 0, 0, r); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
function drawFx(ctx, X, Y, ts) {
  for (const p of G.fx) {
    const k = p.age / p.life, x = X(p.x), y = Y(p.y);
    switch (p.k) {
      case 'p': ctx.globalAlpha = 1 - k * 0.7; ctx.fillStyle = p.col; ctx.fillRect(x - p.size * ts / 2, y - p.z * ts - p.size * ts / 2, p.size * ts, p.size * ts); break;
      case 'ring': ctx.globalAlpha = 1 - k; ctx.strokeStyle = p.col; ctx.lineWidth = p.w * ts * (1 - k * 0.6); circPath(ctx, x, y, lerp(p.r0, p.r1, 1 - (1 - k) * (1 - k)) * ts); ctx.stroke(); break;
      case 'flash': ctx.globalAlpha = (1 - k) * 0.55; ctx.fillStyle = p.col; circPath(ctx, x, y, p.r * ts * (0.6 + k * 0.4)); ctx.fill(); break;
      case 'slash': {
        ctx.globalAlpha = 1 - k; ctx.fillStyle = rgba(p.col, 0.4); ctx.beginPath(); ctx.moveTo(x, y - ts * 0.4); ctx.arc(x, y - ts * 0.4, p.r * ts * (0.7 + k * 0.3), p.ang - p.arc / 2, p.ang + p.arc / 2); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = p.col; ctx.lineWidth = ts * 0.08; ctx.beginPath(); ctx.arc(x, y - ts * 0.4, p.r * ts * (0.7 + k * 0.3), p.ang - p.arc / 2, p.ang + p.arc / 2); ctx.stroke(); break;
      }
      case 'ghost': ctx.globalAlpha = (1 - k) * 0.4; ctx.fillStyle = p.col; ellPath(ctx, x, y - ts * 0.55, ts * 0.32, ts * 0.5); ctx.fill(); break;
      case 'txt': ctx.globalAlpha = 1 - k; ctx.textAlign = 'center'; outlinedText(ctx, p.txt, x, y - k * ts * 0.8, Math.round(ts * 0.42), p.col, 900); break;
      default: break;
    }
  }
  ctx.globalAlpha = 1;
}
function drawGas(ctx, X, Y, ts) {
  const g = G.gas, i = g.inset;
  ctx.fillStyle = 'rgba(70,200,90,0.38)';
  const x0 = X(0), y0 = Y(0), x1 = X(G.w), y1 = Y(G.h), a = X(i), b = Y(i), c = X(G.w - i), d = Y(G.h - i);
  ctx.fillRect(x0, y0, x1 - x0, b - y0); ctx.fillRect(x0, d, x1 - x0, y1 - d); ctx.fillRect(x0, b, a - x0, d - b); ctx.fillRect(c, b, x1 - c, d - b);
  ctx.fillStyle = 'rgba(150,255,140,0.32)';
  const step = 0.9;
  for (let t = 0; t < G.w - 2 * i; t += step) {
    const w = Math.sin(R.t * 2 + t) * 0.12 * ts;
    circPath(ctx, X(i + t), b + w, ts * 0.42); ctx.fill(); circPath(ctx, X(i + t), d - w, ts * 0.42); ctx.fill();
  }
  for (let t = 0; t < G.h - 2 * i; t += step) {
    const w = Math.sin(R.t * 2 + t) * 0.12 * ts;
    circPath(ctx, a + w, Y(i + t), ts * 0.42); ctx.fill(); circPath(ctx, c - w, Y(i + t), ts * 0.42); ctx.fill();
  }
}
function drawOverhead(ctx, f, x, y, ts) {
  const p = G.player; const me = f === p; const ally = f.team === p.team;
  const top = y - ts * (1.5 + f.z) - (f.def.id === 'burmylo' ? ts * 0.12 : 0);
  const w = ts * 1.18, h = ts * 0.2;
  const col = me ? '#62ff6b' : ally ? '#46b4ff' : '#ff4d5e';
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  if (!me) outlinedText(ctx, f.name, x, top - h - ts * 0.3, Math.round(ts * 0.22), ally ? '#d7f0ff' : '#ffd6db', 700, ts * 0.06);
  if (!G.storyHideHp) outlinedText(ctx, String(Math.ceil(f.hp)), x, top - ts * 0.04, Math.round(ts * 0.27), '#ffffff', 900, ts * 0.075);
  ctx.fillStyle = INK; rrPath(ctx, x - w / 2 - ts * 0.04, top - ts * 0.02, w + ts * 0.08, h + ts * 0.06, ts * 0.08); ctx.fill();
  ctx.fillStyle = '#3a2a55'; rrPath(ctx, x - w / 2, top + ts * 0.01, w, h, ts * 0.06); ctx.fill();
  const hk = clamp(f.hp / f.maxHp, 0, 1);
  if (hk > 0) { ctx.fillStyle = col; rrPath(ctx, x - w / 2, top + ts * 0.01, w * hk, h, ts * 0.06); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x - w / 2 + ts * 0.04, top + ts * 0.03, Math.max(0, w * hk - ts * 0.08), h * 0.3); }
  if (me) {
    const ay = top + h + ts * 0.09, aw = (w - ts * 0.08) / 3;
    for (let i = 0; i < f.maxAmmo; i++) {
      const ax = x - w / 2 + i * (aw + ts * 0.04);
      ctx.fillStyle = INK; rrPath(ctx, ax - ts * 0.02, ay - ts * 0.02, aw + ts * 0.04, ts * 0.13, ts * 0.04); ctx.fill();
      const fill = clamp(f.ammo - i, 0, 1);
      if (fill > 0) { ctx.fillStyle = fill >= 1 ? '#ffa318' : '#a5660f'; rrPath(ctx, ax, ay, aw * fill, ts * 0.09, ts * 0.03); ctx.fill(); }
    }
  }
  let bx = x + w / 2 + ts * 0.2; const by = top + h / 2;
  if (G.modeId === 'gem' && f.gems > 0) { drawMini(ctx, 'gem', x - w / 2 - ts * 0.3, by, ts); outlinedText(ctx, String(f.gems), x - w / 2 - ts * 0.3, by - ts * 0.18, Math.round(ts * 0.24), '#e6ccff', 900, ts * 0.06); }
  if (G.modeId === 'bounty') { drawMini(ctx, 'star', bx, by, ts); outlinedText(ctx, String(f.bounty), bx, by + ts * 0.1, Math.round(ts * 0.2), INK, 900, 0.01); }
  if ((G.modeId === 'solo' || G.modeId === 'duo') && f.cubes > 0) { drawMini(ctx, 'orb', bx, by, ts); outlinedText(ctx, String(f.cubes), bx + ts * 0.02, by - ts * 0.14, Math.round(ts * 0.22), '#ffe0a8', 900, ts * 0.06); }
  if (f.emote && f.emoteT > 0) {
    const ey = top - ts * 0.95 - (1 - Math.min(1, (2.4 - f.emoteT) * 6)) * ts * 0.3;
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = ts * 0.05;
    rrPath(ctx, x - ts * 0.42, ey - ts * 0.4, ts * 0.84, ts * 0.7, ts * 0.2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - ts * 0.1, ey + ts * 0.29); ctx.lineTo(x, ey + ts * 0.45); ctx.lineTo(x + ts * 0.1, ey + ts * 0.29); ctx.fill();
    ctx.font = Math.round(ts * 0.42) + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK; ctx.fillText(f.emote, x, ey - ts * 0.04); ctx.textBaseline = 'alphabetic';
  }
}
function drawMini(ctx, kind, x, y, ts) {
  ctx.lineWidth = ts * 0.035; ctx.strokeStyle = INK;
  if (kind === 'gem') { const s = ts * 0.15; ctx.beginPath(); ctx.moveTo(x - s * 0.6, y - s * 0.6); ctx.lineTo(x + s * 0.6, y - s * 0.6); ctx.lineTo(x + s, y - s * 0.1); ctx.lineTo(x, y + s); ctx.lineTo(x - s, y - s * 0.1); ctx.closePath(); ctx.fillStyle = '#b26bff'; ctx.fill(); ctx.stroke(); }
  else if (kind === 'star') { starPath(ctx, x, y, ts * 0.2, ts * 0.09, 5); ctx.fillStyle = '#ffd21f'; ctx.fill(); ctx.stroke(); }
  else if (kind === 'orb') { circPath(ctx, x, y, ts * 0.13); ctx.fillStyle = '#ff8a1a'; ctx.fill(); ctx.stroke(); }
}
function drawObjBar(ctx, o, x, y, ts) {
  const w = o.kind === 'safe' ? ts * 1.8 : ts * 0.9, h = ts * 0.15, top = y - (o.kind === 'safe' ? ts * 1.45 : o.kind === 'box' ? ts * 1.05 : ts * 1.05);
  const k = clamp(o.hp / o.maxHp, 0, 1);
  ctx.fillStyle = INK; rrPath(ctx, x - w / 2 - 2, top - 2, w + 4, h + 4, ts * 0.06); ctx.fill();
  ctx.fillStyle = o.kind === 'box' ? '#ffb43c' : o.team === G.player.team ? '#46b4ff' : '#ff4d5e'; rrPath(ctx, x - w / 2, top, w * k, h, ts * 0.05); ctx.fill();
  if (o.kind === 'safe') { ctx.textAlign = 'center'; outlinedText(ctx, Math.ceil(o.hp) + '', x, top - ts * 0.08, Math.round(ts * 0.26), '#ffffff', 900, ts * 0.07); }
}
function drawNums(ctx, X, Y, ts) {
  if (G.storyHideHp) return;
  ctx.textAlign = 'center';
  for (const n of G.nums) {
    const k = n.age / 0.95; const t = n.tgt;
    const x = X(t.dead ? n.x : t.x), y = Y(t.dead ? n.y : t.y) - ts * (1.95 + k * 0.6) - (t.z || 0) * ts;
    ctx.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
    outlinedText(ctx, String(Math.round(n.v)), x, y, Math.round(ts * (0.36 + n.pop * 0.12)), n.col, 900, ts * 0.085);
  }
  ctx.globalAlpha = 1;
}
function drawBallArrow(ctx, X, Y, ts) {
  const b = G.ball; const x = X(b.x), y = Y(b.y);
  if (x > 30 && x < R.W - 30 && y > 30 && y < R.H - 30) return;
  const cx = clamp(x, 40, R.W - 40), cy = clamp(y, 90, R.H - 40), a = Math.atan2(y - R.H / 2, x - R.W / 2);
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(a); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-8, -13); ctx.lineTo(-8, 13); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  drawBallSprite(ctx, cx - Math.cos(a) * 26, cy - Math.sin(a) * 26 + ts * 0.2, ts * 0.8, 0, b.spin);
}
function drawAim(ctx, X, Y, ts) {
  const p = G.player, a = Input.aim; if (!p || p.dead || !a || !a.active) return;
  const isSup = a.kind === 'super';
  const ab = isSup ? p.def.super : p.def.attack;
  const col = isSup ? 'rgba(255,205,40,0.38)' : 'rgba(255,255,255,0.28)', edge = isSup ? 'rgba(255,230,120,0.9)' : 'rgba(255,255,255,0.75)';
  const x = X(p.x), y = Y(p.y), ang = a.ang;
  ctx.fillStyle = col; ctx.strokeStyle = edge; ctx.lineWidth = ts * 0.05;
  if (p.hasBall) {
    const L = (isSup ? 12 : 8) * ts; ctx.save(); ctx.translate(x, y); ctx.rotate(ang); rrPath(ctx, 0, -ts * 0.22, L, ts * 0.44, ts * 0.2); ctx.fill(); ctx.stroke(); ctx.restore(); return;
  }
  const k = ab.kind;
  if (k === 'spread' || k === 'melee') {
    const half = (k === 'melee' ? ab.arc : ab.spread * (isSup && p.hyperT > 0 && p.def.id === 'klepka' ? 1.3 : 1)) / 2 + 0.06, r = ab.range * ts;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, ang - half, ang + half); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (k === 'bullet' || k === 'burst' || k === 'rockets' || k === 'dash') {
    const len = (ab.wallBreak || ab.pierce || k === 'dash' ? ab.range : rayLen(p.x, p.y, ang, ab.range)) * ts;
    const wd = Math.max(0.34, (ab.r || 0.15) * 2 + 0.18 + (k === 'rockets' ? 0.6 : 0)) * ts;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); rrPath(ctx, 0, -wd / 2, len, wd, wd / 2); ctx.fill(); ctx.stroke(); ctx.restore();
  } else {
    const d = clamp(a.mag * ab.range, k === 'turret' ? 0.9 : 0, ab.range);
    const tx = p.x + Math.cos(ang) * d, ty = p.y + Math.sin(ang) * d;
    const rad = k === 'zone' || k === 'vortex' ? ab.zr : k === 'turret' ? 0.5 : k === 'wall' ? 0.6 : (ab.splash || 1) * ((p.mods && p.mods.splash) || 1);
    ctx.setLineDash([ts * 0.15, ts * 0.12]); ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo((x + X(tx)) / 2, (y + Y(ty)) / 2 - d * ts * 0.35, X(tx), Y(ty)); ctx.stroke(); ctx.setLineDash([]);
    circPath(ctx, X(tx), Y(ty), rad * ts); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; circPath(ctx, x, y, ab.range * ts); ctx.stroke();
  }
}

/* ---------- лобі ---------- */
function buildLobbyBg() {
  const { c, x } = offCanvas(R.W, R.H); const W = R.W, H = R.H;
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#170b3a'); g.addColorStop(0.45, '#4a1f8a'); g.addColorStop(0.72, '#c2477e'); g.addColorStop(0.86, '#ff9a5a'); g.addColorStop(1, '#2a1250');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  const rnd = mulberry(7);
  for (let i = 0; i < 90; i++) { x.fillStyle = 'rgba(255,255,255,' + (0.2 + rnd() * 0.6) + ')'; const s = rnd() * 2 + 0.6; x.fillRect(rnd() * W, rnd() * H * 0.45, s, s); }
  const hz = H * 0.74;
  x.fillStyle = '#2b1352';
  x.beginPath(); x.moveTo(0, hz);
  for (let i = 0; i <= 24; i++) { const px = (i / 24) * W; const py = hz - 40 - Math.abs(Math.sin(i * 1.7)) * 70 - (i % 5 === 0 ? 60 : 0); x.lineTo(px, py); x.lineTo(px + W / 48, py); }
  x.lineTo(W, hz); x.closePath(); x.fill();
  for (let i = 0; i < 160; i++) { x.fillStyle = rnd() < 0.5 ? 'rgba(255,200,120,0.7)' : 'rgba(140,200,255,0.6)'; x.fillRect(rnd() * W, hz - 20 - rnd() * 90, 2, 2); }
  x.fillStyle = '#1e0d3d';
  x.beginPath(); x.moveTo(0, hz + 10); x.quadraticCurveTo(W * 0.25, hz - 30, W * 0.5, hz - 10); x.quadraticCurveTo(W * 0.75, hz + 10, W, hz - 20); x.lineTo(W, H); x.lineTo(0, H); x.closePath(); x.fill();
  for (const sx of [0.12, 0.88]) {
    const px = W * sx; x.fillStyle = '#140829'; x.fillRect(px - 6, hz - 260, 12, 260);
    x.fillStyle = '#2a1650'; rrPath(x, px - 40, hz - 290, 80, 36, 8); x.fill();
    for (let i = 0; i < 4; i++) { x.fillStyle = '#fff6c2'; circPath(x, px - 27 + i * 18, hz - 272, 6); x.fill(); }
  }
  return c;
}
function renderLobby(dt) {
  const ctx = beginFrame(); R.t += dt; const W = R.W, H = R.H;
  if (!R.lobbyBg) R.lobbyBg = buildLobbyBg();
  ctx.drawImage(R.lobbyBg, 0, 0, W, H);
  const hz = H * 0.74;
  ctx.globalCompositeOperation = 'lighter';
  for (const sx of [0.12, 0.88]) {
    const px = W * sx, a = Math.sin(R.t * 0.5 + sx * 9) * 0.35 + (sx < 0.5 ? 0.6 : -0.6);
    const g = ctx.createLinearGradient(px, hz - 270, px + Math.sin(a) * 700, H);
    g.addColorStop(0, 'rgba(255,240,190,0.28)'); g.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(px - 10, hz - 270); ctx.lineTo(px + Math.sin(a) * 900 - 160, H + 100); ctx.lineTo(px + Math.sin(a) * 900 + 160, H + 100); ctx.lineTo(px + 10, hz - 270); ctx.closePath(); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 26; i++) {
    const t = R.t * 0.3 + i * 0.37; const x = ((i * 137.5) % W) + Math.sin(t * 2 + i) * 30, y = H - ((t * 90 + i * 60) % (H + 40));
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,197,49,0.7)' : i % 3 === 1 ? 'rgba(56,182,255,0.6)' : 'rgba(255,95,168,0.6)';
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 3); ctx.fillRect(-4, -2, 8, 4); ctx.restore();
  }
  const cx = W / 2, fy = H - 178;
  const pg = ctx.createRadialGradient(cx, fy, 20, cx, fy, 360);
  pg.addColorStop(0, 'rgba(255,197,49,0.45)'); pg.addColorStop(0.5, 'rgba(255,95,168,0.18)'); pg.addColorStop(1, 'rgba(255,95,168,0)');
  ctx.fillStyle = pg; ellPath(ctx, cx, fy, 360, 120); ctx.fill();
  ctx.fillStyle = '#0b4a52'; ellPath(ctx, cx, fy + 14, 250, 64); ctx.fill();
  ctx.fillStyle = '#1b8e86'; ellPath(ctx, cx, fy, 250, 60); ctx.fill();
  ctx.strokeStyle = '#ffc531'; ctx.lineWidth = 5; ctx.setLineDash([22, 14]); ctx.lineDashOffset = -R.t * 30; ellPath(ctx, cx, fy, 222, 50); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ellPath(ctx, cx, fy, 250, 60); ctx.stroke();
  const team = UI.teamSlots || [];
  team.forEach((fr, i) => {
    if (!fr) return; const x = cx + (i === 0 ? -275 : 275), y = fy + 6;
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ellPath(ctx, x, y, 70, 20); ctx.fill();
    drawChar(ctx, lookOf(fr.brawler, fr.skin), x, y, 128, { t: R.t + i * 2, aim: i === 0 ? 0.3 : Math.PI - 0.3, noShadow: true });
  });
  const b = S.sel, sk = S.b[b].skin;
  const hop = Math.max(0, Math.sin(UI.hopT * Math.PI)) * 40; UI.hopT = Math.max(0, UI.hopT - dt * 2.2);
  const lyaw = typeof spinYaw === 'function' ? spinYaw(dt) : 0;
  drawChar(ctx, lookOf(b, sk), cx, fy + 2, 205, { t: R.t, aim: (use3D() ? 1.1 : 0.35) + Math.sin(R.t * 0.6) * 0.15, yaw: lyaw, z: hop / 205, squash: UI.hopT > 0 ? 0 : 0 });
}

/* ---------- екран завантаження ---------- */
function buildLoadBg() {
  const { c, x } = offCanvas(R.W, R.H); const W = R.W, H = R.H;
  x.fillStyle = '#1a0b36'; x.fillRect(0, 0, W, H);
  const cols = ['#ff5fa8', '#38b6ff', '#ffc531', '#2fe08f', '#a04dff', '#ff8a3d', '#1fb8dc', '#ff4867'];
  const n = 4, pw = W / n;
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < n; i++) {
      const id = BRAWLERS[(row * n + i) % BRAWLERS.length].id;
      const x0 = i * pw + (row ? -40 : 40), y0 = row ? H / 2 + 6 : 0, ph = H / 2 - 6;
      x.save(); x.beginPath(); x.moveTo(x0 + 30, y0); x.lineTo(x0 + pw + 30, y0); x.lineTo(x0 + pw - 30, y0 + ph); x.lineTo(x0 - 30, y0 + ph); x.closePath(); x.clip();
      const g = x.createRadialGradient(x0 + pw / 2, y0 + ph * 0.6, 10, x0 + pw / 2, y0 + ph * 0.6, pw);
      g.addColorStop(0, shade(cols[(row * n + i) % 8], 0.25)); g.addColorStop(1, shade(cols[(row * n + i) % 8], -0.45));
      x.fillStyle = g; x.fillRect(x0 - 40, y0, pw + 80, ph);
      x.globalAlpha = 0.18; x.fillStyle = '#ffffff';
      for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU; x.beginPath(); x.moveTo(x0 + pw / 2, y0 + ph * 0.6); x.lineTo(x0 + pw / 2 + Math.cos(a) * pw, y0 + ph * 0.6 + Math.sin(a) * pw); x.lineTo(x0 + pw / 2 + Math.cos(a + 0.12) * pw, y0 + ph * 0.6 + Math.sin(a + 0.12) * pw); x.closePath(); x.fill(); }
      x.globalAlpha = 1;
      drawChar(x, lookOf(id, 'base'), x0 + pw / 2, y0 + ph + 70, ph * 0.86, { t: i + row, aim: row ? Math.PI - 0.4 : 0.4, noShadow: true });
      x.restore();
      x.strokeStyle = INK; x.lineWidth = 10; x.beginPath(); x.moveTo(x0 + 30, y0); x.lineTo(x0 + pw + 30, y0); x.lineTo(x0 + pw - 30, y0 + ph); x.lineTo(x0 - 30, y0 + ph); x.closePath(); x.stroke();
    }
  }
  x.fillStyle = 'rgba(22,12,44,0.35)'; x.fillRect(0, 0, W, H);
  return c;
}
function renderLoading(dt) {
  const ctx = beginFrame(); R.t += dt;
  if (!R.loadBg) R.loadBg = buildLoadBg();
  const z = 1.04 + Math.sin(R.t * 0.3) * 0.02;
  ctx.drawImage(R.loadBg, (R.W - R.W * z) / 2, (R.H - R.H * z) / 2, R.W * z, R.H * z);
}
function renderPlainBg(dt) {
  const ctx = beginFrame(); R.t += dt;
  if (!R.lobbyBg) R.lobbyBg = buildLobbyBg();
  ctx.drawImage(R.lobbyBg, 0, 0, R.W, R.H);
}
