/* ===================== 2D-БІЙЦІ 2.0: СПРАВЖНІ РУКИ, РІЗНІ СТІЙКИ, АНІМАЦІЇ, ВОГОНЬ ГІПЕРЗАРЯДУ ===================== */
/* Раніше всі тримали зброю однаково, а долоня «висіла» на плечі. Тепер у кожного своя стійка:
   хтось тримає двома руками, хтось цілиться з витягнутої руки, хтось замахується. Є плече, лікоть і долоня. */
const HOLD = {
  _: { sx: 0.1, sy: -0.5, reach: 0.17, kick: 0.2, sway: 0.03, f: 2.2, sl: 'body', len: 0.55 },
  klepka: { sx: 0.12, sy: -0.5, reach: 0.15, kick: 0.24, sway: 0.03, f: 2.4, sl: 'shirt', two: 0.3, flash: '#ffe46b', len: 0.62 },
  sova: { sx: 0.12, sy: -0.52, reach: 0.27, kick: 0.05, sway: 0.02, f: 1.8, sl: 'body', pull: 0.14 },
  pyrizhok: { sx: 0.14, sy: -0.5, reach: 0.2, kick: -0.7, sway: 0.09, f: 3.2, sl: 'body', rest: -0.25 },
  burmylo: { sx: 0.12, sy: -0.52, reach: 0.04, kick: 0, sway: 0.05, f: 3, own: true, box: true },
  vykhor: { sx: 0.1, sy: -0.48, reach: 0.2, kick: -0.9, sway: 0.04, f: 4, sl: 'fur', rest: -0.3 },
  kulbaba: { sx: 0.08, sy: -0.5, reach: 0.12, kick: 0.15, sway: 0.07, f: 1.6, sl: 'body', two: 0.26 },
  hayka: { sx: 0.14, sy: -0.5, reach: 0.13, kick: 0.26, sway: 0.015, f: 6, sl: 'metal', flash: '#ffb43c', len: 0.56 },
  kometa: { sx: 0.1, sy: -0.52, reach: 0.25, kick: 0.4, sway: 0.03, f: 2.6, sl: 'body', flash: '#7ff0ff', len: 0.5 },
  iskra: { sx: 0.1, sy: -0.5, reach: 0.1, kick: 0.1, sway: 0.05, f: 5, own: true },
  teslia: { sx: 0.1, sy: -0.52, reach: 0.17, kick: -1.05, sway: 0.04, f: 2, sl: 'body', rest: -0.45 },
  lykhtar: { sx: 0.1, sy: -0.5, reach: 0.2, kick: 0.1, sway: 0.1, f: 1.7, sl: 'body' },
  mahnit: { sx: 0.1, sy: -0.48, reach: 0.15, kick: 0.12, sway: 0.03, f: 2.2, sl: 'body', two: 0.18 },
  zhar: { sx: 0.1, sy: -0.52, reach: 0.22, kick: -0.3, sway: 0.06, f: 3.4, sl: 'body' },
  kryhobor: { sx: 0.12, sy: -0.52, reach: 0.18, kick: -1.1, sway: 0.03, f: 1.8, sl: 'metal', rest: -0.5 },
  /* універсальні бійці: стійка залежить від зброї та від самого бійця */
  gen0a: { sx: 0.1, sy: -0.5, reach: 0.24, kick: 0.4, sway: 0.03, f: 2.6, sl: 'body', flash: '#ffe46b', len: 0.5 },
  gen0b: { sx: 0.12, sy: -0.47, reach: 0.13, kick: 0.22, sway: 0.025, f: 2.2, sl: 'body', two: 0.3, flash: '#ffe46b', len: 0.66 },
  gen0c: { sx: 0.1, sy: -0.42, reach: 0.14, kick: 0.3, sway: 0.04, f: 3, sl: 'body', two: 0.22, flash: '#ffb43c', len: 0.6 },
  gen1a: { sx: 0.12, sy: -0.52, reach: 0.18, kick: -1.1, sway: 0.03, f: 1.9, sl: 'body', rest: -0.55 },
  gen1b: { sx: 0.1, sy: -0.46, reach: 0.2, kick: -0.8, sway: 0.05, f: 2.8, sl: 'body', rest: 0.3 },
  gen2a: { sx: 0.08, sy: -0.5, reach: 0.12, kick: 0.2, sway: 0.07, f: 1.6, sl: 'body', two: 0.28 },
  gen2b: { sx: 0.12, sy: -0.54, reach: 0.2, kick: -0.9, sway: 0.04, f: 2.2, sl: 'body', rest: -0.4 },
  gen3a: { sx: 0.12, sy: -0.52, reach: 0.26, kick: 0.06, sway: 0.02, f: 1.8, sl: 'body', pull: 0.12 },
  gen3b: { sx: 0.1, sy: -0.5, reach: 0.22, kick: -0.6, sway: 0.05, f: 3, sl: 'body', rest: -0.2 },
  gen4a: { sx: 0.1, sy: -0.52, reach: 0.22, kick: -0.3, sway: 0.08, f: 3.2, sl: 'body' },
  gen4b: { sx: 0.1, sy: -0.56, reach: 0.18, kick: 0.25, sway: 0.1, f: 2, sl: 'body', rest: -0.35 },
};
const _lookVar = new Map();
function lookVar(L) { const k = (L.body || '') + (L.wc || '') + (L.hair || '') + (L.hatc || ''); let v = _lookVar.get(k); if (v == null) { v = hashStr(k) >>> 0; _lookVar.set(k, v); } return v; }
function holdOf(L) {
  if (L.type === 'gen') { const wp = L.wp || 0, n = wp === 0 ? 3 : 2; return HOLD['gen' + wp + 'abc'[lookVar(L) % n]] || HOLD._; }
  return HOLD[L.type] || HOLD._;
}
function limb(ctx, x0, y0, x1, y1, bend, col, w) {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1, ex = mx - dy / d * bend, ey = my + dx / d * bend;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = w + 0.05; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(ex, ey, x1, y1); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 0.05;
}
armDraw = function (ctx, P, fn) {
  const L = P.L, H = holdOf(L), o = P.o || {}, C = P.C, t = P.t;
  const idle = Math.sin(t * H.f + (lookVar(L) % 7)) * H.sway, walk = o.moving ? P.sw : 0, rec = P.rec || 0;
  const rest = (H.rest || 0) * (1 - Math.min(1, rec * 1.4));
  const ang = P.la + rest - rec * H.kick + idle * 0.5 + walk * 0.05;
  const sx = H.sx, sy = H.sy + idle * 0.25, r = H.reach * (1 - (H.kick > 0 ? rec * 0.4 : -rec * 0.35));
  const hx = sx + Math.cos(ang) * r, hy = sy + Math.sin(ang) * r + idle * 0.3 + Math.abs(walk) * 0.015;
  const sleeve = C(L[H.sl] || L.body || L.shirt || L.fur || '#8a8aa0');
  if (H.box) { /* боксер: друга рукавиця позаду, б’є по черзі */
    const r0 = P.rec; P.rec = Math.max(0, Math.sin(t * 3)) * 0.15; ctx.save(); ctx.translate(sx - 0.24, sy + 0.06); ctx.rotate(P.la + 0.12); fn(ctx); ctx.restore(); P.rec = r0;
  }
  if (!H.own) {
    if (H.two) { const fx = hx + Math.cos(ang) * H.two, fy = hy + Math.sin(ang) * H.two + 0.03; limb(ctx, sx - 0.22, sy + 0.04, fx, fy, 0.07, C(shade(L[H.sl] || L.body || '#8a8aa0', -0.18)), 0.085); }
    if (H.pull) { const px = hx - Math.cos(ang) * (0.02 + H.pull * (0.5 + rec)), py = hy - Math.sin(ang) * (0.02 + H.pull * (0.5 + rec)) + 0.02; limb(ctx, sx - 0.2, sy + 0.03, px, py, -0.06, C(shade(L[H.sl] || L.body || '#8a8aa0', -0.18)), 0.085); circPath(ctx, px, py, 0.06); fs(ctx, C(L.skin || L.face || L.body)); }
    limb(ctx, sx, sy, hx, hy, 0.055, sleeve, 0.095);
    circPath(ctx, sx, sy, 0.06); ctx.fillStyle = sleeve; ctx.fill();
  }
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang); if (!H.own) ctx.translate(-0.04, -0.01);
  fn(ctx);
  if (H.two && !H.own) { circPath(ctx, 0.04 + H.two, 0.05, 0.062); fs(ctx, C(L.skin || L.face || L.body)); }
  if (H.flash && rec > 0.55) { const k = (rec - 0.55) / 0.45, x = H.len + 0.04; ctx.fillStyle = H.flash; ctx.globalAlpha *= k; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, rr = (i % 2 ? 0.07 : 0.2) * (0.6 + k * 0.6); ctx.lineTo(x + Math.cos(a) * rr * 1.3, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffffff'; circPath(ctx, x, 0, 0.06 * k); ctx.fill(); }
  ctx.restore();
};
/* ноги з коліном і черевиком */
legs = function (ctx, P, color, w, top) {
  w = w || 0.12; top = top || -0.32; const sw = P.sw, col = P.C(color), shoe = P.C(shade(color, -0.35));
  for (const [x0, s] of [[-0.11, 1], [0.11, -1]]) {
    const k = sw * s, lift = Math.max(0, k) * 0.08, fwd = k * 0.09, fx = x0 + fwd, fy = -0.05 - lift;
    limb(ctx, x0, top + 0.05, fx, fy, k * 0.04, col, w * 0.9);
    ellPath(ctx, fx + 0.035, fy + 0.015, w * 0.8, 0.052); ctx.lineWidth = 0.045; fs(ctx, shoe); ctx.lineWidth = 0.05;
  }
};
/* зброя універсальних бійців: 13 різних моделей замість п’яти */
function genWeapon(c, P, L, wp) {
  const C = P.C, v = lookVar(L) >>> 3, wc = L.wc || '#9aa6bb', dk = C(shade(wc, -0.3)), hi = C(shade(wc, 0.3)), skin = C(L.skin);
  const hand = () => { circPath(c, 0.04, 0.01, 0.07); fs(c, skin); };
  if (wp === 0) {
    const k = v % 4;
    if (k === 0) { rrPath(c, 0.02, -0.07, 0.34, 0.12, 0.03); fs(c, C(wc)); rrPath(c, 0.34, -0.05, 0.14, 0.07, 0.02); fs(c, dk); rrPath(c, 0.03, 0.03, 0.09, 0.13, 0.03); fs(c, dk); c.fillStyle = hi; c.fillRect(0.08, -0.05, 0.18, 0.025); }
    else if (k === 1) { rrPath(c, -0.08, -0.06, 0.2, 0.1, 0.03); fs(c, C('#8a5a34')); rrPath(c, 0.08, -0.07, 0.36, 0.1, 0.02); fs(c, C(wc)); rrPath(c, 0.42, -0.055, 0.2, 0.05, 0.02); fs(c, dk); rrPath(c, 0.18, 0.02, 0.07, 0.16, 0.02); fs(c, dk); rrPath(c, 0.2, -0.13, 0.16, 0.05, 0.02); fs(c, dk); circPath(c, 0.36, -0.105, 0.03); fs(c, C('#7ff0ff')); }
    else if (k === 2) { rrPath(c, -0.06, -0.05, 0.18, 0.11, 0.03); fs(c, C('#8a5a34')); rrPath(c, 0.1, -0.085, 0.46, 0.06, 0.02); fs(c, C(wc)); rrPath(c, 0.1, -0.02, 0.46, 0.06, 0.02); fs(c, C(wc)); rrPath(c, 0.24, -0.1, 0.1, 0.16, 0.02); fs(c, dk); }
    else { rrPath(c, 0.02, -0.08, 0.3, 0.15, 0.06); fs(c, C(wc)); circPath(c, 0.36, -0.005, 0.1); fs(c, dk); c.fillStyle = rgba('#7ff0ff', 0.5 + 0.4 * Math.sin(P.t * 8) ** 2); circPath(c, 0.38, -0.005, 0.055 + P.rec * 0.04); c.fill(); c.fillStyle = hi; for (let i = 0; i < 3; i++) c.fillRect(0.07 + i * 0.07, -0.06, 0.035, 0.11); rrPath(c, 0.03, 0.05, 0.09, 0.11, 0.03); fs(c, dk); }
    hand();
  } else if (wp === 1) {
    const k = v % 3;
    if (k === 0) { c.beginPath(); c.moveTo(0.12, -0.035); c.quadraticCurveTo(0.45, -0.07, 0.72, -0.01); c.lineTo(0.6, 0.035); c.lineTo(0.12, 0.035); c.closePath(); fs(c, C(wc)); c.strokeStyle = hi; c.lineWidth = 0.015; c.beginPath(); c.moveTo(0.16, -0.01); c.lineTo(0.6, -0.01); c.stroke(); c.strokeStyle = INK; c.lineWidth = 0.05; ellPath(c, 0.11, 0, 0.025, 0.08); fs(c, C('#ffd34d')); }
    else if (k === 1) { c.beginPath(); c.moveTo(0.12, -0.06); c.lineTo(0.6, -0.06); c.lineTo(0.7, 0); c.lineTo(0.6, 0.06); c.lineTo(0.12, 0.06); c.closePath(); fs(c, C(wc)); c.fillStyle = hi; c.fillRect(0.16, -0.012, 0.44, 0.024); rrPath(c, 0.08, -0.13, 0.05, 0.26, 0.02); fs(c, C('#ffd34d')); }
    else { rrPath(c, 0.06, -0.025, 0.5, 0.05, 0.02); fs(c, C('#8a5a34')); c.beginPath(); c.moveTo(0.42, -0.02); c.quadraticCurveTo(0.5, -0.26, 0.68, -0.2); c.quadraticCurveTo(0.6, -0.08, 0.62, 0.02); c.closePath(); fs(c, C(wc)); c.beginPath(); c.moveTo(0.44, 0.02); c.quadraticCurveTo(0.52, 0.2, 0.64, 0.16); c.quadraticCurveTo(0.58, 0.08, 0.6, 0.02); c.closePath(); fs(c, dk); }
    hand();
  } else if (wp === 2) {
    const k = v % 3; rrPath(c, -0.08, -0.025, 0.66, 0.05, 0.02); fs(c, C('#8a5a34'));
    if (k === 0) { circPath(c, 0.62, 0, 0.1); fs(c, C(wc)); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.beginPath(); c.moveTo(0.62 + Math.cos(a - 0.25) * 0.09, Math.sin(a - 0.25) * 0.09); c.lineTo(0.62 + Math.cos(a) * 0.17, Math.sin(a) * 0.17); c.lineTo(0.62 + Math.cos(a + 0.25) * 0.09, Math.sin(a + 0.25) * 0.09); c.closePath(); fs(c, dk); } }
    else if (k === 1) { c.beginPath(); c.arc(0.6, 0, 0.11, 0.6, TAU - 0.6); c.lineWidth = 0.07; c.stroke(); c.lineWidth = 0.035; c.strokeStyle = C('#ffd34d'); c.stroke(); c.strokeStyle = INK; c.lineWidth = 0.05; c.fillStyle = rgba(wc, 0.35 + 0.3 * Math.sin(P.t * 5) ** 2); circPath(c, 0.6, 0, 0.14); c.fill(); c.beginPath(); c.moveTo(0.6, -0.08); c.lineTo(0.66, 0); c.lineTo(0.6, 0.08); c.lineTo(0.54, 0); c.closePath(); fs(c, C(wc)); }
    else { for (const dy of [-0.09, 0, 0.09]) { c.beginPath(); c.moveTo(0.52, dy - 0.025); c.lineTo(0.72 + (dy ? 0 : 0.06), dy); c.lineTo(0.52, dy + 0.025); c.closePath(); fs(c, C(wc)); } rrPath(c, 0.5, -0.12, 0.04, 0.24, 0.01); fs(c, dk); }
    hand();
  } else if (wp === 3) {
    const k = v % 2;
    if (k === 0) { c.beginPath(); c.arc(0.14, 0, 0.3, -1.15, 1.15); c.lineWidth = 0.08; c.stroke(); c.lineWidth = 0.04; c.strokeStyle = C(wc); c.stroke(); const ax = 0.14 + Math.cos(1.15) * 0.3, ay = Math.sin(1.15) * 0.3; c.strokeStyle = '#f4f4f4'; c.lineWidth = 0.015; c.beginPath(); c.moveTo(ax, -ay); c.lineTo(0.1 - P.rec * 0.06, 0); c.lineTo(ax, ay); c.stroke(); c.strokeStyle = INK; c.lineWidth = 0.05; rrPath(c, 0.1, -0.012, 0.42, 0.024, 0.01); fs(c, C('#8a5a34')); c.beginPath(); c.moveTo(0.6, 0); c.lineTo(0.5, -0.045); c.lineTo(0.5, 0.045); c.closePath(); fs(c, hi); }
    else { rrPath(c, 0, -0.04, 0.4, 0.08, 0.02); fs(c, C('#8a5a34')); c.beginPath(); c.moveTo(0.34, -0.24); c.quadraticCurveTo(0.44, 0, 0.34, 0.24); c.lineWidth = 0.08; c.stroke(); c.lineWidth = 0.04; c.strokeStyle = C(wc); c.stroke(); c.strokeStyle = INK; c.lineWidth = 0.05; c.beginPath(); c.moveTo(0.56, 0); c.lineTo(0.44, -0.04); c.lineTo(0.44, 0.04); c.closePath(); fs(c, hi); rrPath(c, 0.04, 0.03, 0.08, 0.1, 0.02); fs(c, dk); }
    hand();
  } else {
    const k = v % 2; hand();
    if (k === 0) { c.fillStyle = rgba(wc, 0.3 + 0.2 * Math.sin(P.t * 6) ** 2); circPath(c, 0.26, 0, 0.19 + P.rec * 0.05); c.fill(); circPath(c, 0.26, 0, 0.12); fs(c, C(wc)); c.fillStyle = 'rgba(255,255,255,0.7)'; circPath(c, 0.22, -0.04, 0.035); c.fill(); for (let i = 0; i < 3; i++) { const a = P.t * 3 + i * 2.1; c.fillStyle = hi; circPath(c, 0.26 + Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.025); c.fill(); } }
    else { circPath(c, 0.24, 0, 0.13); fs(c, C('#2a2a3a')); rrPath(c, 0.2, -0.19, 0.08, 0.07, 0.02); fs(c, C(wc)); c.strokeStyle = C('#ffb43c'); c.lineWidth = 0.025; c.beginPath(); c.moveTo(0.24, -0.19); c.quadraticCurveTo(0.3, -0.27, 0.36, -0.24); c.stroke(); c.strokeStyle = INK; c.lineWidth = 0.05; c.fillStyle = '#ffe46b'; circPath(c, 0.36, -0.24, 0.025 + 0.02 * Math.sin(P.t * 20) ** 2); c.fill(); c.fillStyle = 'rgba(255,255,255,0.5)'; circPath(c, 0.2, -0.05, 0.03); c.fill(); }
  }
}
/* характер руху: у кожного типу свій нахил, пружність і манера стояти */
const ANIM = { _: { lean: 0.07, br: 0.012, hop: 0 }, burmylo: { lean: 0.1, br: 0.02, hop: 0 }, pufyk: { lean: 0.02, br: 0.03, hop: 0.03 }, hayka: { lean: 0.04, br: 0, hop: 0, twitch: 1 }, sova: { lean: 0.03, br: 0.015, hop: 0.015 }, vykhor: { lean: 0.14, br: 0.01, hop: 0 }, kulbaba: { lean: 0.03, br: 0.012, hop: 0, sway: 0.03 },
  kometa: { lean: 0.09, br: 0.01, hop: 0.01 }, zhar: { lean: 0.05, br: 0.015, hop: 0.02 }, kryhobor: { lean: 0.05, br: 0.008, hop: 0 }, pyrizhok: { lean: 0.05, br: 0.02, hop: 0.012 }, khvylia: { lean: 0.06, br: 0.012, hop: 0, sway: 0.025 }, iskra: { lean: 0.11, br: 0.01, hop: 0, twitch: 1 } };
(function () {
  for (const k of ['klepka', 'sova', 'pyrizhok', 'burmylo', 'vykhor', 'kulbaba', 'hayka', 'kometa', 'iskra', 'teslia', 'lykhtar', 'mahnit', 'zhar', 'kryhobor', 'khvylia', 'pufyk', 'gen']) {
    const f = CHAR_DRAW[k]; if (!f) continue;
    CHAR_DRAW[k] = function (ctx, P) {
      const o = P.o || {}, A = k === 'gen' ? { lean: 0.05 + (lookVar(P.L) % 5) * 0.02, br: 0.012, hop: (lookVar(P.L) % 3 === 0) ? 0.015 : 0, sway: (lookVar(P.L) % 4 === 1) ? 0.02 : 0 } : (ANIM[k] || ANIM._), t = P.t, rec = P.rec || 0;
      ctx.save();
      let rot = -rec * 0.07 * Math.cos(P.la), sy = 1;
      if (o.moving) rot += A.lean + P.sw * 0.03; else { sy = 1 + Math.sin(t * 2.2) * A.br; if (A.sway) rot += Math.sin(t * 1.3) * A.sway; if (A.hop) ctx.translate(0, -Math.abs(Math.sin(t * 2.2)) * A.hop); if (A.twitch && (t * 1.7) % 4 < 0.08) rot += 0.04; }
      ctx.rotate(rot); ctx.scale(2 - sy, sy);
      if (o.hyper || o.boost) flameAura(ctx, t, o.hyper ? ['#ff2ad4', '#b45cff', '#ffe46b'] : ['#3cc8ff', '#7ff0ff', '#ffffff'], o.hyper ? 1 : 0.6, true);
      f(ctx, P);
      if (o.hyper) flameAura(ctx, t, ['#ff2ad4', '#b45cff', '#ffe46b'], 1, false);
      ctx.restore();
    };
  }
})();
/* язики полум’я довкола бійця: back=true — позаду, інакше — іскри й маленькі вогники спереду */
function flameAura(ctx, t, cols, k, back) {
  ctx.save(); ctx.lineWidth = 0.03;
  if (back) {
    for (let i = 0; i < 9; i++) {
      const x = -0.4 + i * 0.1, ph = t * 7 + i * 1.9, h = (0.55 + 0.35 * Math.sin(ph) + (i % 2) * 0.2) * k, w = 0.13, by = -0.05 - Math.abs(i - 4) * 0.02, sw = Math.sin(ph * 0.7) * 0.06;
      for (let j = 0; j < 3; j++) { const s = 1 - j * 0.28; ctx.fillStyle = cols[j]; ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.moveTo(x - w * s, by); ctx.quadraticCurveTo(x - w * s * 1.5, by - h * s * 0.4, x + sw, by - (0.7 + h * 0.5) * s * k); ctx.quadraticCurveTo(x + w * s * 1.5, by - h * s * 0.4, x + w * s, by); ctx.closePath(); ctx.fill(); }
    }
  } else {
    for (let i = 0; i < 7; i++) { const u = (t * 1.1 + i * 0.37) % 1, x = -0.38 + ((i * 0.618) % 1) * 0.76 + Math.sin(t * 4 + i) * 0.04, y = -0.1 - u * 1.3; ctx.globalAlpha = (1 - u) * 0.9; ctx.fillStyle = cols[i % 3]; ctx.beginPath(); ctx.moveTo(x, y - 0.07 * (1 - u)); ctx.quadraticCurveTo(x + 0.04, y, x, y + 0.03); ctx.quadraticCurveTo(x - 0.04, y, x, y - 0.07 * (1 - u)); ctx.fill(); }
  }
  ctx.restore();
}
/* передаємо в малювання, що боєць у гіперзаряді */
const _deART = drawEntity;
drawEntity = function (ctx, e, X, Y, ts) { if (e && e.kind === 'fighter' && e.look) e.look._hy = e.hyperT > 0; return _deART(ctx, e, X, Y, ts); };
const _dc2ART = drawChar;
drawChar = function (ctx, L, x, y, s, o) { if (L && L._hy && o) o.hyper = true; return _dc2ART(ctx, L, x, y, s, o); };
/* іконка гіперзаряду — полум’я, намальоване вручну */
ICONS.hyper = '<path d="M32 4c4 10 16 16 16 32a16 16 0 0 1-32 0c0-6 3-10 6-13 0 5 2 8 5 9-2-10 1-20 5-28z" fill="#ff2ad4" ' + SW + '/><path d="M32 30c3 5 8 8 8 15a8 8 0 0 1-16 0c0-4 2-6 4-8 0 2 1 4 2 4 0-4 0-8 2-11z" fill="#ffe46b"/><path d="M32 44c1 2 3 3 3 5a3 3 0 0 1-6 0c0-2 2-3 3-5z" fill="#ffffff"/>';
