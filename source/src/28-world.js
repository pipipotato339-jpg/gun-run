/* ===================== НОВІ ШТУКИ НА МАПАХ: батути, рухомі стіни, прискорювачі, лікувальні плити, шипи, телепорти, бочки ===================== */
const PAD_KINDS = { J: 'jump', V: 'speed', H: 'heal', K: 'spike', Q: 'tele' };
const _parseMapX = parseMap;
parseMap = function (def) {
  const o = _parseMapX(def), rows = expandMap(def);
  o.pads = []; o.movers = []; o.barrels = [];
  for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) {
    const ch = rows[y][x] || '.';
    if (PAD_KINDS[ch]) o.pads.push({ k: PAD_KINDS[ch], x, y });
    else if (ch === 'W') { o.movers.push({ x, y, ox: x, dir: 1, t: 0 }); o.tiles[y * o.w + x] = T_WALL; }
    else if (ch === 'B') o.barrels.push({ x: x + 0.5, y: y + 0.5 });
  }
  return o;
};
/* розставити нові штуки на звичайних мапах (дзеркально, щоб було чесно) */
function decorateMap(pm, seed) {
  const rnd = mulberry(hashStr('pads' + seed)), w = pm.w, h = pm.h;
  const busy = (x, y) => {
    const t = pm.tiles[y * w + x]; if (t !== T_FLOOR) return true;
    const pts = [].concat(pm.spawns[0], pm.spawns[1], pm.P, pm.boxes, pm.D, pm.M, pm.Tt, [pm.mine, pm.ball, pm.zone, pm.star, pm.safes[0], pm.safes[1]].filter(Boolean));
    if (pts.some((p) => Math.abs(p.x - (x + 0.5)) < 3 && Math.abs(p.y - (y + 0.5)) < 3)) return true;
    for (let gy = -2; gy <= 2; gy++) for (let gx = -2; gx <= 2; gx++) { const tt = pm.tiles[(y + gy) * w + (x + gx)]; if (tt === T_GOAL) return true; }
    if (pm.pads.some((p) => Math.abs(p.x - x) < 3 && Math.abs(p.y - y) < 3)) return true;
    if (pm.barrels.some((p) => Math.abs(p.x - (x + 0.5)) < 2 && Math.abs(p.y - (y + 0.5)) < 2)) return true;
    return false;
  };
  const mir = (x, y) => [w - 1 - x, h - 1 - y];
  const place = (n, fn) => { let tries = 0, done = 0; while (done < n && tries++ < 300) { const x = 2 + Math.floor(rnd() * (w - 4)), y = 2 + Math.floor(rnd() * (h / 2 - 3)); const [mx, my] = mir(x, y); if (busy(x, y) || busy(mx, my)) continue; if (fn(x, y, mx, my)) done++; } };
  place(2, (x, y, mx, my) => { pm.pads.push({ k: 'jump', x, y }, { k: 'jump', x: mx, y: my }); return true; });
  place(1, (x, y, mx, my) => { pm.pads.push({ k: 'speed', x, y }, { k: 'speed', x: mx, y: my }); return true; });
  place(1, (x, y, mx, my) => { pm.pads.push({ k: 'heal', x, y }, { k: 'heal', x: mx, y: my }); return true; });
  place(1, (x, y, mx, my) => { pm.barrels.push({ x: x + 0.5, y: y + 0.5 }, { x: mx + 0.5, y: my + 0.5 }); return true; });
  place(1, (x, y, mx, my) => {
    for (const [a, b] of [[x, y], [mx, my]]) for (let d = -1; d <= 1; d++) if (busy(a + d, b)) return false;
    pm.movers.push({ x: x - 1, y, ox: x, dir: 1, t: 0 }, { x: mx + 1, y: my, ox: mx, dir: -1, t: 0 });
    pm.tiles[y * w + x - 1] = T_WALL; pm.tiles[my * w + mx + 1] = T_WALL; return true;
  });
}
const _startMatchX = startMatch;
startMatch = function (cfg) {
  const r = _startMatchX(cfg);
  if (!G || !G.pm) return r;
  const pm = G.pm;
  if (!pm.pads) { pm.pads = []; pm.movers = []; pm.barrels = []; }
  const plain = !G.wild && !cfg.customMap && cfg.modeId !== 'training' && !G.zombie;
  if (plain) decorateMap(pm, cfg.mapId);
  G.pads = pm.pads; G.movers = pm.movers;
  G.padAt = new Map(); for (const p of G.pads) G.padAt.set(p.y * G.w + p.x, p);
  const tps = G.pads.filter((p) => p.k === 'tele'); for (let i = 0; i < tps.length; i++) tps[i].to = tps[i % 2 ? i - 1 : i + 1] || null;
  for (const b of pm.barrels) { G.objs.push({ kind: 'box', barrel: true, id: UID++, team: -1, x: b.x, y: b.y, r: 0.42, hp: 1400, maxHp: 1400, solid: true, dead: false, flash: 0 }); G.occ[Math.floor(b.y) * G.w + Math.floor(b.x)]++; }
  G.mapVer++;
  return r;
};
/* вибух бочки */
const _killX = kill;
kill = function (t, src) {
  const r = _killX(t, src);
  if (t && t.barrel && G) {
    const by = src && src.kind === 'fighter' ? src : src && src.owner;
    for (const f of G.fighters) if (!f.dead && dist(f.x, f.y, t.x, t.y) < 2.4) dealDamage(f, 1600, by || null, { knock: 1.6, kx: t.x, ky: t.y });
    for (const o of G.objs) if (!o.dead && o !== t && o.barrel && dist(o.x, o.y, t.x, t.y) < 2.4) setTimeout(() => { if (G && !o.dead) dealDamage(o, 9999, by || null); }, 180);
    breakRadius(t.x, t.y, 1.2); burstFx(t.x, t.y, 36, '#ff8a1a', { smax: 7, life: 0.8, sizeMax: 0.22 }); shake(0.7, t.x, t.y); Sound.play('boom');
    G.zones.push({ kind: 'blast', team: -9, owner: null, x: t.x, y: t.y, r: 2.4, t: 0.4, max: 0.4, heal: 0, dps: 0, tick: 99 });
  }
  return r;
};
/* оновлення: батути, плити, телепорти, рухомі стіни */
function updatePads(dt) {
  if (!G.pads) return;
  for (const f of G.fighters) {
    if (f.dead || f.leap) continue;
    f.padCd = (f.padCd || 0) - dt; f.padTick = (f.padTick || 0) - dt;
    const p = G.padAt.get(Math.floor(f.y) * G.w + Math.floor(f.x)); if (!p) continue;
    if (p.k === 'jump' && f.padCd <= 0) {
      let a = f.facing; if (f.moveX || f.moveY) a = Math.atan2(f.moveY || 0, f.moveX || 0);
      let d = 4.5, tx, ty; for (; d > 1; d -= 0.5) { tx = f.x + Math.cos(a) * d; ty = f.y + Math.sin(a) * d; const tl = tileAt(tx, ty); if (tl === T_FLOOR || tl === T_BUSH || tl === T_GOAL) break; }
      if (d > 1) { startLeap(f, tx, ty, { flight: 0.62, splash: -9 }, 0); f.padCd = 0.9; burstFx(p.x + 0.5, p.y + 0.5, 10, '#38b6ff', { smax: 3, life: 0.4, sizeMax: 0.12 }); if (f.isPlayer) Sound.play('swish'); }
    } else if (p.k === 'speed') { f.boostT = Math.max(f.boostT, 1.6); f.boostF = Math.max(f.boostT > 1.5 ? 1 : f.boostF, 1.55); }
    else if (p.k === 'heal' && f.padTick <= 0) { f.padTick = 0.5; heal(f, f.maxHp * 0.05, f); }
    else if (p.k === 'spike' && f.padTick <= 0) { f.padTick = 0.5; dealDamage(f, 380, null, {}); }
    else if (p.k === 'tele' && p.to && f.padCd <= 0) {
      f.x = p.to.x + 0.5; f.y = p.to.y + 0.5; f.padCd = 1.6; unstick(f);
      burstFx(p.x + 0.5, p.y + 0.5, 14, '#b45cff', { smax: 3, life: 0.4, sizeMax: 0.12 }); burstFx(f.x, f.y, 14, '#b45cff', { smax: 3, life: 0.4, sizeMax: 0.12 }); if (f.isPlayer) Sound.play('bloom');
    }
  }
  for (const m of G.movers || []) {
    m.t -= dt; if (m.t > 0) continue; m.t = 1.1;
    let nx = m.x + m.dir;
    if (Math.abs(nx - m.ox) > 2 || tAt(nx, m.y) !== T_FLOOR || G.padAt.has(m.y * G.w + nx)) { m.dir = -m.dir; nx = m.x + m.dir; if (Math.abs(nx - m.ox) > 2 || tAt(nx, m.y) !== T_FLOOR) continue; }
    const cx = nx + 0.5, cy = m.y + 0.5;
    if (G.fighters.some((f) => !f.dead && Math.abs(f.x - cx) < 0.5 + f.r && Math.abs(f.y - cy) < 0.5 + f.r)) continue;
    if (G.occ[m.y * G.w + nx]) continue;
    if (tAt(m.x, m.y) === T_WALL) G.tiles[m.y * G.w + m.x] = T_FLOOR;
    G.tiles[m.y * G.w + nx] = T_WALL; m.x = nx; G.mapVer++;
  }
}
const _stepPlayX = stepPlay;
stepPlay = function (dt) { _stepPlayX(dt); if (G && G.state === 'play') updatePads(dt); };
/* малювання плит на підлозі */
function drawPad(ctx, k, a, b, ts, t) {
  const cx = a + ts / 2, cy = b + ts / 2;
  ctx.save(); ctx.lineWidth = ts * 0.06; ctx.strokeStyle = INK;
  if (k === 'jump') {
    ctx.fillStyle = '#1e5fb0'; ellPath(ctx, cx, cy + ts * 0.08, ts * 0.44, ts * 0.3); ctx.fill(); ctx.stroke();
    const s = 1 + Math.sin(t * 6) * 0.06; ctx.fillStyle = '#38b6ff'; ellPath(ctx, cx, cy, ts * 0.38 * s, ts * 0.24 * s); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(cx, cy - ts * 0.16); ctx.lineTo(cx + ts * 0.12, cy + ts * 0.02); ctx.lineTo(cx - ts * 0.12, cy + ts * 0.02); ctx.closePath(); ctx.fill();
  } else if (k === 'speed') {
    ctx.fillStyle = '#ffb11a'; rrPath(ctx, a + ts * 0.08, b + ts * 0.08, ts * 0.84, ts * 0.84, ts * 0.16); ctx.fill(); ctx.stroke();
    const o = ((t * 2) % 1) * ts * 0.25; ctx.fillStyle = '#fff6c2';
    for (let i = 0; i < 2; i++) { const x0 = a + ts * 0.2 + i * ts * 0.28 + o * 0.4; ctx.beginPath(); ctx.moveTo(x0, b + ts * 0.25); ctx.lineTo(x0 + ts * 0.22, cy); ctx.lineTo(x0, b + ts * 0.75); ctx.lineTo(x0 + ts * 0.08, cy); ctx.closePath(); ctx.fill(); }
  } else if (k === 'heal') {
    ctx.fillStyle = '#2fe08f'; rrPath(ctx, a + ts * 0.1, b + ts * 0.1, ts * 0.8, ts * 0.8, ts * 0.2); ctx.fill(); ctx.stroke();
    ctx.globalAlpha = 0.6 + Math.sin(t * 4) * 0.3; ctx.fillStyle = '#fff'; ctx.fillRect(cx - ts * 0.08, cy - ts * 0.26, ts * 0.16, ts * 0.52); ctx.fillRect(cx - ts * 0.26, cy - ts * 0.08, ts * 0.52, ts * 0.16);
  } else if (k === 'spike') {
    ctx.fillStyle = '#5a5f73'; rrPath(ctx, a + ts * 0.06, b + ts * 0.06, ts * 0.88, ts * 0.88, ts * 0.12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d8dde8';
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const x0 = a + ts * (0.2 + i * 0.3), y0 = b + ts * (0.32 + j * 0.25); ctx.beginPath(); ctx.moveTo(x0 - ts * 0.08, y0 + ts * 0.06); ctx.lineTo(x0, y0 - ts * 0.12); ctx.lineTo(x0 + ts * 0.08, y0 + ts * 0.06); ctx.closePath(); ctx.fill(); ctx.lineWidth = ts * 0.025; ctx.stroke(); }
  } else if (k === 'tele') {
    ctx.fillStyle = '#3a1a6a'; circPath(ctx, cx, cy, ts * 0.42); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#d6a2ff'; ctx.lineWidth = ts * 0.06;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(cx, cy, ts * (0.12 + i * 0.1), t * 4 + i * 2, t * 4 + i * 2 + 3.6); ctx.stroke(); }
  }
  ctx.restore();
}
const _decalsX = drawModeDecals;
drawModeDecals = function (ctx, X, Y, ts) {
  _decalsX(ctx, X, Y, ts);
  if (G.pads) for (const p of G.pads) drawPad(ctx, p.k, X(p.x), Y(p.y), ts, R.t);
  if (G.movers) for (const m of G.movers) { ctx.fillStyle = 'rgba(255,72,103,0.25)'; ctx.fillRect(X(m.ox - 2), Y(m.y) + ts * 0.42, ts * 5, ts * 0.16); }
  for (const z of G.zones) if (z.kind === 'blast') { const k = 1 - z.t / z.max; ctx.fillStyle = rgba('#ffb43c', 0.5 * (1 - k)); circPath(ctx, X(z.x), Y(z.y), z.r * ts * (0.5 + k * 0.5)); ctx.fill(); }
  if (G.sprays) for (const s of G.sprays) { ctx.save(); ctx.globalAlpha = Math.min(1, s.t / 2) * 0.85; ctx.font = Math.round(ts * 1.3) + 'px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.translate(X(s.x), Y(s.y)); ctx.rotate(s.a); ctx.fillText(s.e, 0, 0); ctx.restore(); }
};
/* бочка й рухома стіна */
function drawBarrel(ctx, x, y, ts, flash) {
  ctx.save(); ctx.lineWidth = ts * 0.06; ctx.strokeStyle = INK;
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellPath(ctx, x, y + ts * 0.3, ts * 0.36, ts * 0.12); ctx.fill();
  ctx.fillStyle = flash > 0 ? '#ffffff' : '#e8323c'; rrPath(ctx, x - ts * 0.3, y - ts * 0.55, ts * 0.6, ts * 0.85, ts * 0.12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#9a1622'; ctx.fillRect(x - ts * 0.3, y - ts * 0.32, ts * 0.6, ts * 0.07); ctx.fillRect(x - ts * 0.3, y + ts * 0.05, ts * 0.6, ts * 0.07);
  ctx.fillStyle = '#ffe46b'; ctx.font = 'bold ' + Math.round(ts * 0.3) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', x, y - ts * 0.12);
  ctx.restore();
}
const _drawEntityX = drawEntity;
drawEntity = function (ctx, e, X, Y, ts) { if (e.barrel) { drawBarrel(ctx, X(e.x), Y(e.y), ts, e.flash); return; } return _drawEntityX(ctx, e, X, Y, ts); };

/* ===================== РЕДАКТОР МАП: справжній вигляд мапи ===================== */
ME_TOOLS.length = 0;
ME_TOOLS.push(['.', 'Підлога'], ['#', 'Стіна'], ['b', 'Кущ'], ['~', 'Вода'], ['x', 'Ящик'], ['B', 'Бочка'], ['J', 'Батут'], ['W', 'Рухома стіна'], ['V', 'Прискорювач'], ['H', 'Лікування'], ['K', 'Шипи'], ['Q', 'Телепорт'], ['D', 'Манекен'], ['M', 'Бігун'], ['T', 'Стрілець'], ['1', 'Ти']);
const ME_THEMES = ['meadow', 'desert', 'snow', 'night', 'cave', 'forest', 'swamp'].filter((t) => THEMES[t]);
function meDraw(cv, rows, theme, cs) {
  const ctx = cv.getContext('2d'), h = rows.length, w = rows[0].length, th = THEMES[theme] || THEMES.meadow;
  const at = (x, y) => (y < 0 || x < 0 || y >= h || x >= w ? '#' : rows[y][x]);
  const sk = cs + theme; if (!ME.spk || ME.spk !== sk) { ME.sp = buildSprites(cs, th); ME.spk = sk; } const sp = ME.sp;
  ctx.fillStyle = th.border; ctx.fillRect(0, 0, cv.width, cv.height);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { ctx.fillStyle = (x + y) & 1 ? th.floorB : th.floorA; ctx.fillRect(x * cs, y * cs, cs, cs); }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = at(x, y), a = x * cs, b = y * cs;
    if (c === '~') { ctx.fillStyle = th.water; ctx.fillRect(a, b, cs + 0.5, cs + 0.5); if (at(x, y - 1) !== '~') { ctx.fillStyle = th.waterHi; ctx.fillRect(a, b, cs, cs * 0.14); } ctx.strokeStyle = rgba(th.waterHi, 0.55); ctx.lineWidth = cs * 0.05; ctx.beginPath(); ctx.moveTo(a + cs * 0.2, b + cs * 0.55); ctx.quadraticCurveTo(a + cs * 0.38, b + cs * 0.42, a + cs * 0.56, b + cs * 0.55); ctx.stroke(); }
    else if (PAD_KINDS[c]) drawPad(ctx, PAD_KINDS[c], a, b, cs, 0.6);
    else if (c === 'W') { ctx.fillStyle = 'rgba(255,72,103,0.35)'; ctx.fillRect(a - cs, b + cs * 0.4, cs * 3, cs * 0.2); }
  }
  const wh = cs * 0.42;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = at(x, y), a = x * cs, b = y * cs;
      if (c === '#' || c === 'W') {
        if (at(x, y + 1) !== '#' && at(x, y + 1) !== 'W') { ctx.fillStyle = th.wallSide; ctx.fillRect(a, b + cs - wh, cs + 0.5, wh); }
        ctx.drawImage(sp.wallTop, a, b - wh, cs + 0.5, cs + 0.5);
        if (c === 'W') { ctx.fillStyle = '#ff4867'; ctx.font = 'bold ' + Math.round(cs * 0.55) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('↔', a + cs / 2, b + cs / 2 - wh); }
      } else if (c === 'b') ctx.drawImage(sp[(x + y) % 2 ? 'bush1' : 'bush0'], a, b - cs * 0.5, cs + 0.5, cs * 1.5);
      else if (c === 'x') { ctx.fillStyle = '#c98a3a'; ctx.strokeStyle = INK; ctx.lineWidth = cs * 0.06; rrPath(ctx, a + cs * 0.1, b - cs * 0.1, cs * 0.8, cs * 0.85, cs * 0.1); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#7a4a1a'; ctx.beginPath(); ctx.moveTo(a + cs * 0.15, b); ctx.lineTo(a + cs * 0.85, b + cs * 0.7); ctx.moveTo(a + cs * 0.85, b); ctx.lineTo(a + cs * 0.15, b + cs * 0.7); ctx.stroke(); }
      else if (c === 'B') drawBarrel(ctx, a + cs / 2, b + cs / 2, cs, 0);
      else if (c === 'D' || c === 'M' || c === 'T' || c === '1') {
        const look = c === '1' ? lookOf(S.sel, (S.b[S.sel] || {}).skin) : DUMMY_DEF.look;
        try { drawChar(ctx, look, a + cs / 2, b + cs * 0.85, cs * 0.8, { t: 0.6, aim: 0.25 }); } catch (e) { /* немає малюнка */ }
        ctx.font = 'bold ' + Math.round(cs * 0.42) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = c === '1' ? '#38b6ff' : c === 'T' ? '#ff4867' : c === 'M' ? '#ff8a1a' : '#fff';
        ctx.fillText(c === '1' ? '★' : c === 'T' ? '⌖' : c === 'M' ? '↔' : '', a + cs * 0.8, b + cs * 0.15);
      }
    }
  }
}
function meToolIcon(c) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 44;
  const row = c === '#' || c === 'W' ? ['...', '.' + c + '.', '...'] : ['...', '.' + c + '.', '...'];
  const big = document.createElement('canvas'); big.width = big.height = 132; meDraw(big, row, ME.theme || 'meadow', 44);
  cv.getContext('2d').drawImage(big, 44, 44, 44, 44, 0, 0, 44, 44); return cv.toDataURL();
}
const ME_ICONS = {};
SCREENS.mapedit = function () {
  ME.theme = ME.theme || 'meadow';
  const tools = ME_TOOLS.map((t) => { const k = ME.theme + t[0]; if (!ME_ICONS[k]) ME_ICONS[k] = meToolIcon(t[0]); return '<button class="me-t ' + (ME.tool === t[0] ? 'on' : '') + '" data-act="meTool" data-arg="' + t[0] + '"><img alt="" src="' + ME_ICONS[k] + '"><span class="fit">' + t[1] + '</span></button>'; }).join('');
  const slots = [0, 1, 2].map((i) => '<button class="btn sm ' + (ME.slot === i ? 'yellow' : 'dark') + '" data-act="meSlot" data-arg="' + i + '"><span class="lbl o2">' + (i + 1) + '</span></button>').join('');
  return header('Редактор мап') + '<div class="body"><div class="me"><div class="me-wrap"><canvas id="meCv"></canvas></div><div class="me-side"><div class="me-slots"><small>' + 'Слот' + '</small>' + slots + B('🎨', 'meTheme', { c: 'blue', cls: 'sm' }) + '</div><div class="me-tools">' + tools + '</div><div class="me-acts">' + B('Тест', 'meTest', { c: 'green', ico: 'swords' }) + B('Зберегти', 'meSave', { c: 'blue', cls: 'sm' }) + B('Очистити', 'meClear', { c: 'red', cls: 'sm' }) + B(ME.mirror ? 'Дзеркало ✓' : 'Дзеркало', 'meMirror', { c: ME.mirror ? 'yellow' : 'dark', cls: 'sm' }) + '</div></div></div></div>';
};
function meRedraw() {
  const cv = document.getElementById('meCv'); if (!cv || !ME.grid) return;
  const wrap = cv.parentElement, cs = Math.max(8, Math.floor(Math.min(wrap.clientWidth / ME.w, wrap.clientHeight / ME.h)));
  if (cv.width !== cs * ME.w) { cv.width = cs * ME.w; cv.height = cs * ME.h; }
  ME.cs = cs; meDraw(cv, ME.grid, ME.theme, cs);
}
const _renderME = UI.render;
UI.render = function (id, a) { const r = _renderME.call(this, id, a); if (id === 'mapedit') { meRedraw(); requestAnimationFrame(meRedraw); } return r; };
const _showME = UI.show;
UI.show = function (id, a, np) { const r = _showME.call(this, id, a, np); if (id === 'mapedit') requestAnimationFrame(meRedraw); return r; };
mePaint = function (x, y) {
  if (x < 0 || y < 0 || x >= ME.w || y >= ME.h) return;
  const set = (xx, yy, c) => { if (c === '1') ME.grid = ME.grid.map((row) => row.replace(/1/g, '.')); const r2 = ME.grid[yy].split(''); if (r2[xx] === c) return; r2[xx] = c; ME.grid[yy] = r2.join(''); };
  set(x, y, ME.tool);
  if (ME.mirror && ME.tool !== '1') set(ME.w - 1 - x, y, ME.tool);
  meRedraw();
};
(function () {
  const cell = (e) => { const cv = document.getElementById('meCv'); if (!cv || !ME.cs) return null; const r = cv.getBoundingClientRect(); const x = Math.floor((e.clientX - r.left) / r.width * ME.w), y = Math.floor((e.clientY - r.top) / r.height * ME.h); return x >= 0 && y >= 0 && x < ME.w && y < ME.h ? [x, y] : null; };
  document.addEventListener('pointerdown', (e) => { if (UI.cur !== 'mapedit' || e.target.id !== 'meCv') return; e.preventDefault(); ME.painting = e.pointerId; const c = cell(e); if (c) mePaint(c[0], c[1]); }, true);
  document.addEventListener('pointermove', (e) => { if (ME.painting !== e.pointerId || UI.cur !== 'mapedit') return; const c = cell(e); if (c && (c[0] !== ME.lx || c[1] !== ME.ly)) { ME.lx = c[0]; ME.ly = c[1]; mePaint(c[0], c[1]); } });
  document.addEventListener('pointerup', () => { ME.painting = false; ME.lx = ME.ly = -1; });
  window.addEventListener('resize', () => { if (UI.cur === 'mapedit') setTimeout(meRedraw, 60); });
})();
ACT.meTheme = function () { const i = ME_THEMES.indexOf(ME.theme); ME.theme = ME_THEMES[(i + 1) % ME_THEMES.length]; UI.render('mapedit'); };
const _meSaveX = ACT.meSave;
ACT.meSave = function () { _meSaveX(); if (S.maps[ME.slot]) S.maps[ME.slot].theme = ME.theme; saveSoon(); };
const _meLoadX = meLoad;
meLoad = function (i) { _meLoadX(i); const m = (S.maps || [])[i]; ME.theme = (m && m.theme) || ME.theme || 'meadow'; };
const _meTestX = ACT.meTest;
ACT.meTest = function () { _meTestX(); };
const _startMatchME = startMatch;
startMatch = function (cfg) {
  if (cfg && cfg.modeId === 'training' && UI.customMap && MAPS.custom) MAPS.custom.theme = ME.theme || 'meadow';
  return _startMatchME(cfg);
};
(function () { const st = document.createElement('style'); st.textContent = '.me-wrap{flex:1 1 auto;min-width:0;min-height:0;display:flex;align-items:center;justify-content:center;height:100%}#meCv{max-width:100%;max-height:100%;border-radius:12px;border:4px solid #160c2c;box-shadow:0 6px 0 #160c2c;touch-action:none;image-rendering:auto}.me-t img{width:38px;height:38px;border-radius:8px;flex:0 0 auto}.me-tools{grid-template-columns:repeat(2,1fr)!important}.me-t{gap:6px!important}'; document.head.appendChild(st); })();
