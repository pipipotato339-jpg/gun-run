/* ===================== КЕРУВАННЯ ===================== */
const Input = { move: { x: 0, y: 0 }, actions: [], aim: null, keys: new Set(), mouse: { x: 0, y: 0, has: false }, joyMove: null, joy: null, mouseAim: null, layer: null };
const CTRL = { atk: { x: 0, y: 0, r: 80 }, sup: { x: 0, y: 0, r: 56 }, gad: { x: 0, y: 0, r: 42 }, hyp: { x: 0, y: 0, r: 42 }, moveR: 68, home: { x: 0, y: 0 } };

function toLogical(cx, cy) { return SCALE.rot ? { x: cy / SCALE.s, y: (SCALE.vw - cx) / SCALE.s } : { x: cx / SCALE.s, y: cy / SCALE.s }; }
function layoutControls() {
  const W = SCALE.W, H = SCALE.H, sr = SAFE.r, sb = SAFE.b, sl = SAFE.l;
  CTRL.atk.x = W - 170 - sr; CTRL.atk.y = H - 160 - sb;
  CTRL.sup.x = W - 330 - sr; CTRL.sup.y = H - 96 - sb;
  CTRL.gad.x = W - 345 - sr; CTRL.gad.y = H - 232 - sb;
  CTRL.hyp.x = W - 172 - sr; CTRL.hyp.y = H - 318 - sb;
  CTRL.home.x = 180 + sl; CTRL.home.y = H - 170 - sb;
  CTRL.atk.r = 80; CTRL.sup.r = 56; CTRL.gad.r = 42; CTRL.hyp.r = 42; CTRL.moveR = 68;
  const hc = (S.settings && S.settings.hud) || {};
  for (const k of ['atk', 'sup', 'gad', 'hyp', 'home']) {
    const o = hc[k]; if (!o) continue; const c = CTRL[k];
    c.x = clamp(c.x + (o.dx || 0), 40, W - 40); c.y = clamp(c.y + (o.dy || 0), 90, H - 30);
    if (o.s) { if (k === 'home') CTRL.moveR = 68 * o.s; else c.r = c.r * o.s; }
  }
}
const CTRL_DEF_R = { atk: 80, sup: 56, gad: 42, hyp: 42, home: 68 };
function hitCtrl(p) {
  const pl = G && G.player;
  const near = (c, k) => dist(p.x, p.y, c.x, c.y) < c.r * (k || 1.25);
  if (pl && pl.hasGad && near(CTRL.gad, 1.3)) return 'gad';
  if (pl && pl.hasHyp && near(CTRL.hyp, 1.3)) return 'hyp';
  if (near(CTRL.sup, 1.3)) return 'sup';
  if (near(CTRL.atk, 1.55)) return 'atk';
  return null;
}
function battleInputOn() { return G && UI.cur === 'battle' && (G.state === 'play' || G.state === 'countdown' || G.state === 'pause') && !G.paused; }
function initInput() {
  const L = document.getElementById('inputLayer'); Input.layer = L;
  L.addEventListener('pointerdown', onPtrDown);
  window.addEventListener('pointermove', onPtrMove, { passive: false });
  window.addEventListener('pointerup', onPtrUp);
  window.addEventListener('pointercancel', onPtrUp);
  L.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', (e) => { Input.keys.delete(e.key.toLowerCase()); Input.keys.delete(e.code); });
  window.addEventListener('blur', resetInput);
}
function resetInput() { Input.keys.clear(); Input.joyMove = null; Input.joy = null; Input.mouseAim = null; Input.aim = null; Input.move.x = Input.move.y = 0; HUD.joyVisual(); }
function onPtrDown(e) {
  if (!battleInputOn()) return;
  e.preventDefault(); Sound.init();
  const p = toLogical(e.clientX, e.clientY);
  if (e.pointerType === 'mouse') { Input.mouse.x = p.x; Input.mouse.y = p.y; Input.mouse.has = true; }
  const c = hitCtrl(p);
  if (c === 'gad') { Input.actions.push({ type: 'gadget' }); HUD.press('gad'); return; }
  if (c === 'hyp') { Input.actions.push({ type: 'hyper' }); HUD.press('hyp'); return; }
  if (c === 'sup' || c === 'atk') {
    if (c === 'sup' && (!G.player || G.player.superC < 1)) { HUD.press('sup'); Sound.play('deny'); return; }
    Input.joy = { id: e.pointerId, kind: c === 'sup' ? 'super' : 'attack', c: c === 'sup' ? CTRL.sup : CTRL.atk, dx: 0, dy: 0, maxd: 0, t0: performance.now() };
    try { L_capture(e); } catch (er) { /* без захоплення */ }
    HUD.joyVisual(); return;
  }
  if (e.pointerType === 'mouse') {
    if (e.button === 0 || e.button === 2) { Input.mouseAim = { kind: e.button === 2 ? 'super' : 'attack', id: e.pointerId }; if (Input.mouseAim.kind === 'super' && G.player.superC < 1) { Input.mouseAim = null; Sound.play('deny'); return; } updateMouseAim(); }
    return;
  }
  if (p.x < SCALE.W * 0.55 && !Input.joyMove) { Input.joyMove = { id: e.pointerId, bx: p.x, by: p.y, kx: 0, ky: 0 }; try { L_capture(e); } catch (er) { /* */ } HUD.joyVisual(); }
}
function L_capture(e) { if (Input.layer.setPointerCapture) Input.layer.setPointerCapture(e.pointerId); }
function onPtrMove(e) {
  if (!G) return;
  const p = toLogical(e.clientX, e.clientY);
  if (e.pointerType === 'mouse') { Input.mouse.x = p.x; Input.mouse.y = p.y; Input.mouse.has = true; if (Input.mouseAim) updateMouseAim(); }
  const jm = Input.joyMove;
  if (jm && jm.id === e.pointerId) {
    let dx = p.x - jm.bx, dy = p.y - jm.by; const d = Math.hypot(dx, dy), R0 = CTRL.moveR;
    if (d > R0 * 1.25) { const k = (d - R0 * 1.25) / d; jm.bx += dx * k; jm.by += dy * k; dx = p.x - jm.bx; dy = p.y - jm.by; }
    const dd = Math.hypot(dx, dy); const m = Math.min(1, dd / R0);
    jm.kx = dd > 0 ? (dx / dd) * Math.min(dd, R0) : 0; jm.ky = dd > 0 ? (dy / dd) * Math.min(dd, R0) : 0;
    if (m < 0.14) { Input.move.x = 0; Input.move.y = 0; } else { Input.move.x = (dx / dd) * m; Input.move.y = (dy / dd) * m; }
    HUD.joyVisual(); e.preventDefault(); return;
  }
  const j = Input.joy;
  if (j && j.id === e.pointerId) {
    let dx = p.x - j.c.x, dy = p.y - j.c.y; const d = Math.hypot(dx, dy); const r = j.c.r;
    if (d > r) { dx = (dx / d) * r; dy = (dy / d) * r; }
    j.dx = dx; j.dy = dy; j.maxd = Math.max(j.maxd, Math.min(d, r));
    const act = Math.hypot(dx, dy) > r * 0.22;
    Input.aim = act ? { active: true, kind: j.kind, ang: Math.atan2(dy, dx), mag: clamp(Math.hypot(dx, dy) / r, 0, 1) } : null;
    HUD.joyVisual(); e.preventDefault();
  }
}
function onPtrUp(e) {
  const jm = Input.joyMove;
  if (jm && jm.id === e.pointerId) { Input.joyMove = null; Input.move.x = 0; Input.move.y = 0; HUD.joyVisual(); return; }
  const j = Input.joy;
  if (j && j.id === e.pointerId) {
    Input.joy = null; Input.aim = null;
    const r = j.c.r, d = Math.hypot(j.dx, j.dy);
    if (j.held && j.maxd < r * 0.35) { HUD.joyVisual(); return; }
    if (j.maxd < r * 0.35) Input.actions.push({ type: j.kind, auto: true, ang: 0, mag: 1 });
    else if (d >= r * 0.22) Input.actions.push({ type: j.kind, auto: false, ang: Math.atan2(j.dy, j.dx), mag: clamp(d / r, 0, 1) });
    HUD.joyVisual(); return;
  }
  const ma = Input.mouseAim;
  if (ma && ma.id === e.pointerId) {
    updateMouseAim(); const a = Input.aim; Input.mouseAim = null; Input.aim = null;
    if (a) Input.actions.push({ type: ma.kind, auto: false, ang: a.ang, mag: a.mag });
  }
}
function playerScreen() {
  const p = G.player; if (!p) return { x: SCALE.W / 2, y: SCALE.H / 2 };
  return { x: SCALE.W / 2 + (p.x - G.cam.x) * R.ts, y: SCALE.H / 2 + (p.y - G.cam.y) * R.ts };
}
function updateMouseAim() {
  const ma = Input.mouseAim; if (!ma || !G.player) return;
  const ps = playerScreen(); const dx = Input.mouse.x - ps.x, dy = Input.mouse.y - ps.y;
  const ab = ma.kind === 'super' ? G.player.def.super : G.player.def.attack;
  Input.aim = { active: true, kind: ma.kind, ang: Math.atan2(dy, dx), mag: clamp(Math.hypot(dx, dy) / ((ab.range || 4) * R.ts), 0, 1) };
}
function onKey(e) {
  const k = e.key.toLowerCase();
  if (UI.cur !== 'battle' || !G) return;
  if (k === 'escape') { e.preventDefault(); UI.pauseBattle(); return; }
  if (!battleInputOn()) return;
  Input.keys.add(k); Input.keys.add(e.code);
  const mouseAimed = () => { const ps = playerScreen(); return Input.mouse.has ? Math.atan2(Input.mouse.y - ps.y, Input.mouse.x - ps.x) : G.player.facing; };
  const mouseMag = (ab) => { const ps = playerScreen(); return Input.mouse.has ? clamp(dist(Input.mouse.x, Input.mouse.y, ps.x, ps.y) / ((ab.range || 4) * R.ts), 0, 1) : 1; };
  if (e.code === 'KeyE' || e.code === 'Space') { e.preventDefault(); if (!e.repeat) Input.actions.push({ type: 'super', auto: !Input.mouse.has, ang: mouseAimed(), mag: mouseMag(G.player.def.super) }); }
  else if (e.code === 'KeyQ') { if (!e.repeat) Input.actions.push({ type: 'gadget' }); }
  else if (e.code === 'KeyF') { if (!e.repeat) Input.actions.push({ type: 'hyper' }); }
  else if (e.code === 'KeyR') { if (!e.repeat) Input.actions.push({ type: 'attack', auto: true, ang: 0, mag: 1 }); }
  else if (/^Digit[1-8]$/.test(e.code)) { emote(G.player, PINS[+e.code.slice(5) - 1]); }
  if (/^(Arrow|Key[WASD])/.test(e.code)) e.preventDefault();
}
function pollHold() {
  const j = Input.joy; if (!j || j.kind !== 'attack' || !S.settings.holdFire) return;
  const now = performance.now(), r = j.c.r, d = Math.hypot(j.dx, j.dy);
  if (now - j.t0 < 260) return;
  if (!j.nextT || now >= j.nextT) {
    j.held = true; j.nextT = now + 110;
    if (j.maxd < r * 0.35) Input.actions.push({ type: 'attack', auto: true, ang: 0, mag: 1 });
    else if (d >= r * 0.22) { j.held = true; Input.actions.push({ type: 'attack', auto: false, ang: Math.atan2(j.dy, j.dx), mag: clamp(d / r, 0, 1) }); }
  }
}
function pollKeys() {
  pollHold();
  if (Input.joyMove) return;
  const K = Input.keys; let x = 0, y = 0;
  if (K.has('KeyA') || K.has('ArrowLeft')) x -= 1; if (K.has('KeyD') || K.has('ArrowRight')) x += 1;
  if (K.has('KeyW') || K.has('ArrowUp')) y -= 1; if (K.has('KeyS') || K.has('ArrowDown')) y += 1;
  const l = Math.hypot(x, y); Input.move.x = l ? x / l : 0; Input.move.y = l ? y / l : 0;
}
