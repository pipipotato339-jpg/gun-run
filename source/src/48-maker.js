/* ===================== МАП-МЕЙКЕР 2.0: великі мапи на весь екран, пензель, заливка, «назад», нові плити ===================== */
const ME_SIZES = [[21, 15], [31, 21], [41, 29], [61, 41]];
Object.assign(PAD_KINDS, { L: 'lava', I: 'ice', U: 'mud', A: 'ammo', E: 'superp', Y: 'shieldp', R: 'mine' });
ME_TOOLS.splice(ME_TOOLS.findIndex((t) => t[0] === 'D'), 0, ['L', 'Лава'], ['I', 'Лід'], ['U', 'Багно'], ['A', 'Набої'], ['E', 'Заряд ульти'], ['Y', 'Щит'], ['R', 'Міна']);
Object.assign(ME, { brush: 1, fill: false, undo: [], full: false });
const _updPadsMK = updatePads;
updatePads = function (dt) {
  _updPadsMK(dt);
  if (!G || !G.pads) return;
  for (const f of G.fighters) {
    if (f.dead || f.leap) continue;
    const p = G.padAt.get(Math.floor(f.y) * G.w + Math.floor(f.x)); if (!p) continue;
    if (p.k === 'lava' && f.padTick <= 0) { f.padTick = 0.5; dealDamage(f, 650, null, {}); burstFx(f.x, f.y, 6, '#ff5a1a', { smax: 2, life: 0.4 }); }
    else if (p.k === 'ice') { f.boostT = Math.max(f.boostT || 0, 0.4); f.boostF = Math.max(f.boostT > 0.35 ? 1 : f.boostF || 1, 1.3); }
    else if (p.k === 'mud') { f.slowT = Math.max(f.slowT || 0, 0.4); f.slowF = Math.min(f.slowF || 1, 0.55); }
    else if (p.k === 'ammo' && f.padCd <= 0) { f.padCd = 1; f.ammo = f.maxAmmo || 3; }
    else if (p.k === 'superp' && f.padCd <= 0) { f.padCd = 1; f.superC = Math.min(1, (f.superC || 0) + 0.12); }
    else if (p.k === 'shieldp' && f.padCd <= 0) { f.padCd = 4; f.shieldT = Math.max(f.shieldT || 0, 1.5); burstFx(f.x, f.y, 8, '#7ff0ff', { smax: 2, life: 0.4 }); }
    else if (p.k === 'mine' && !p.used) { p.used = true; G.padAt.delete(p.y * G.w + p.x); G.pads = G.pads.filter((q) => q !== p); explodeAt(null, -5, p.x + 0.5, p.y + 0.5, 1.6, 1400, 0, false, null, false); shake(0.4, p.x, p.y); }
  }
};
const _drawPadMK = drawPad;
drawPad = function (ctx, k, a, b, ts, t) {
  const S2 = { lava: ['#ff5a1a', '#ffb11a', '🔥'], ice: ['#9ff6ff', '#e0f8ff', '❄'], mud: ['#5a3a1a', '#7a5a2a', '〰'], ammo: ['#3a3a5a', '#ffe46b', '▮'], superp: ['#5a1a8a', '#ffd23f', '★'], shieldp: ['#1e5fb0', '#7ff0ff', '⛨'], mine: ['#3a2a2a', '#ff2a3c', '✸'] }[k];
  if (!S2) return _drawPadMK(ctx, k, a, b, ts, t);
  ctx.save(); ctx.lineWidth = ts * 0.06; ctx.strokeStyle = INK;
  ctx.fillStyle = S2[0]; rrPath(ctx, a + ts * 0.06, b + ts * 0.06, ts * 0.88, ts * 0.88, ts * 0.16); ctx.fill(); ctx.stroke();
  if (k === 'lava') { ctx.globalAlpha = 0.5 + Math.sin(t * 5 + a) * 0.3; ctx.fillStyle = S2[1]; circPath(ctx, a + ts * 0.35, b + ts * 0.4, ts * 0.14); ctx.fill(); circPath(ctx, a + ts * 0.66, b + ts * 0.62, ts * 0.1); ctx.fill(); ctx.globalAlpha = 1; }
  ctx.fillStyle = S2[1]; ctx.font = '900 ' + Math.round(ts * 0.5) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(S2[2], a + ts / 2, b + ts / 2 + ts * 0.03);
  ctx.restore();
};
/* ---- малювання пензлем, заливка, «назад» ---- */
function meSetCell(x, y, c) { if (x < 0 || y < 0 || x >= ME.w || y >= ME.h) return; if (c === '1') ME.grid = ME.grid.map((row) => row.replace(/1/g, '.')); const r = ME.grid[y].split(''); if (r[x] === c) return; r[x] = c; ME.grid[y] = r.join(''); }
function meFlood(x, y, c) {
  const from = ME.grid[y][x]; if (from === c || c === '1') return;
  const rows = ME.grid.map((r) => r.split('')), q = [[x, y]]; let n = 0;
  while (q.length && n < 4000) { const [a, b] = q.pop(); if (a < 0 || b < 0 || a >= ME.w || b >= ME.h || rows[b][a] !== from) continue; rows[b][a] = c; n++; q.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); }
  ME.grid = rows.map((r) => r.join(''));
}
mePaint = function (x, y) {
  if (x < 0 || y < 0 || x >= ME.w || y >= ME.h) return;
  if (ME.fill) { if (ME.filled) return; ME.filled = true; meFlood(x, y, ME.tool); if (ME.mirror) meFlood(ME.w - 1 - x, y, ME.tool); meRedraw(); return; }
  const br = ME.tool === '1' ? 1 : ME.brush, o = Math.floor((br - 1) / 2);
  for (let dy = 0; dy < br; dy++) for (let dx = 0; dx < br; dx++) { const xx = x - o + dx, yy = y - o + dy; meSetCell(xx, yy, ME.tool); if (ME.mirror && ME.tool !== '1') meSetCell(ME.w - 1 - xx, yy, ME.tool); }
  meRedraw();
};
window.addEventListener('pointerdown', (e) => { if (UI.cur !== 'mapedit' || !e.target || e.target.id !== 'meCv' || !ME.grid) return; ME.filled = false; ME.undo.push(ME.grid.slice()); if (ME.undo.length > 25) ME.undo.shift(); }, true);
function meResize(w, h) {
  const old = ME.grid || [], g = [];
  for (let y = 0; y < h; y++) { let r = ''; for (let x = 0; x < w; x++) r += (old[y] && old[y][x]) || '.'; g.push(r); }
  ME.w = w; ME.h = h; ME.grid = g;
  if (!g.some((r) => r.includes('1'))) meSetCell(Math.floor(w / 2), h - 2, '1');
}
const _meLoadMK = meLoad;
meLoad = function (i) { _meLoadMK(i); if (ME.grid && ME.grid.length) { ME.h = ME.grid.length; ME.w = ME.grid[0].length; } };
Object.assign(ACT, {
  meSize() { const i = ME_SIZES.findIndex((s) => s[0] === ME.w && s[1] === ME.h); const n = ME_SIZES[(i + 1) % ME_SIZES.length]; ME.undo.push(ME.grid.slice()); meResize(n[0], n[1]); UI.render('mapedit'); toast('📐 ' + n[0] + '×' + n[1], ''); },
  meBrush() { ME.brush = ME.brush >= 3 ? 1 : ME.brush + 1; ME.fill = false; UI.render('mapedit'); },
  meFill() { ME.fill = !ME.fill; UI.render('mapedit'); },
  meUndo() { const g = ME.undo.pop(); if (!g) { toast('Нема що повертати', ''); return; } ME.grid = g; ME.h = g.length; ME.w = g[0].length; UI.render('mapedit'); },
  meFull() { ME.full = !ME.full; UI.render('mapedit'); },
});
const _scrMK = SCREENS.mapedit;
SCREENS.mapedit = function () {
  const h = _scrMK.call(this);
  const bar = '<div class="me-x">' + B('📐 ' + ME.w + '×' + ME.h, 'meSize', { c: 'blue', cls: 'sm' }) + B('🖌️ ' + ME.brush, 'meBrush', { c: ME.fill ? 'dark' : 'yellow', cls: 'sm' }) + B('🪣', 'meFill', { c: ME.fill ? 'yellow' : 'dark', cls: 'sm' }) + B('↶', 'meUndo', { c: 'dark', cls: 'sm' }) + B(ME.full ? '🗗' : '⛶', 'meFull', { c: 'green', cls: 'sm' }) + '</div>';
  return h.replace('<div class="me">', '<div class="me' + (ME.full ? ' full' : '') + '">').replace('<div class="me-slots">', bar + '<div class="me-slots">');
};
const _renderMK = UI.render;
UI.render = function (id, a) { const r = _renderMK.call(this, id, a); if (id === 'mapedit') { const s = document.getElementById('s-mapedit'); if (s) s.classList.toggle('mefull', !!ME.full); } return r; };
(function () { const st = document.createElement('style'); st.textContent = '.me-x{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px}.me-x .btn{min-width:0;padding:0 8px}#s-mapedit.mefull .hdr{display:none}#s-mapedit.mefull .body{top:0!important;padding-top:4px}.me.full .me-side{width:150px;flex:0 0 150px;max-height:100%;overflow-y:auto}.me.full .me-hint{display:none}.me.full .me-t span{font-size:10px}'; document.head.appendChild(st); })();
