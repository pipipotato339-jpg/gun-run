/* ===================== НЕОНОВЕ ЛОБІ В ЧАСТИНІ 2 + КНОПКА ЛИШЕ ПІСЛЯ ЧАСТИНИ 2 ===================== */
P2Y_THEME.lobby = 'night';
P2Y_DECO.lobby = ['spot', 'neonpost'];
P2Y_WX.lobby = 'sparkle';
const _rbLOB = renderBattle;
renderBattle = function (dt) {
  _rbLOB(dt);
  const W2 = G && G.p2w; if (!W2 || !P2W.regs) return;
  const L = P2W.regs.find((r) => r.k === 'lobby'); if (!L || Math.abs(W2.reg - L.i) > 1) return;
  const c = R.ctx, ts = R.ts, sx = (x) => R.W / 2 + (x - G.cam.x) * ts, sy = (y) => R.H / 2 + (y - G.cam.y) * ts, t = R.t;
  c.save(); c.setTransform(R.k, 0, 0, R.k, 0, 0);
  /* неонова рамка залу */
  const x0 = sx(L.x0), y0 = sy(L.y0), w = (L.x1 - L.x0) * ts, h = (L.y1 - L.y0) * ts;
  const hue = (t * 40) % 360;
  for (const [lw, a] of [[14, 0.12], [7, 0.3], [3, 0.95]]) { c.strokeStyle = 'hsla(' + hue + ',100%,65%,' + a + ')'; c.lineWidth = lw; c.strokeRect(x0 + 4, y0 + 4, w - 8, h - 8); }
  const px = sx(L.cx + 0.5), py = sy(L.cy + 0.5) + ts * 0.3;
  /* неонова вивіска */
  const nx = px, ny = sy(L.y0 + 2.2), fl = Math.sin(t * 17) > 0.97 ? 0.3 : 1;
  c.font = '900 ' + Math.round(ts * 1.3) + 'px ' + getComputedStyle(document.body).fontFamily; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.shadowColor = '#ff2a9c'; c.shadowBlur = 24; c.fillStyle = 'rgba(255,90,200,' + fl + ')'; c.fillText('GUN', nx - ts * 1.8, ny);
  c.shadowColor = '#38e0ff'; c.fillStyle = 'rgba(120,240,255,' + fl + ')'; c.fillText('RUN', nx + ts * 1.8, ny); c.shadowBlur = 0;
  /* велика кнопка «ГРАТИ» внизу */
  const bx = px, by = sy(L.y1 - 2.2), pul = 1 + Math.sin(t * 4) * 0.04; c.save(); c.translate(bx, by); c.scale(pul, pul);
  c.shadowColor = '#ffd23f'; c.shadowBlur = 20; c.fillStyle = '#ffb11a'; rrPath(c, -ts * 2.2, -ts * 0.6, ts * 4.4, ts * 1.2, ts * 0.3); c.fill(); c.shadowBlur = 0; c.strokeStyle = '#160c2c'; c.lineWidth = 4; c.stroke();
  c.fillStyle = '#160c2c'; c.font = '900 ' + Math.round(ts * 0.75) + 'px ' + getComputedStyle(document.body).fontFamily; c.fillText(stTxt('ГРАТИ'), 0, 2); c.restore();
  /* неонові декорації */
  for (const d of W2.deco) { if (d.reg !== L.i) continue; const x = sx(d.x), y = sy(d.y);
    if (d.k === 'neonpost') { const col = ['#ff2a9c', '#38e0ff', '#7dff6a', '#ffd23f'][Math.floor(d.s * 4)]; c.shadowColor = col; c.shadowBlur = 14; c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - ts * 0.9); c.stroke(); c.fillStyle = col; circPath(c, x, y - ts * 0.95, ts * 0.14); c.fill(); c.shadowBlur = 0; }
    else if (d.k === 'spot') { c.fillStyle = 'rgba(255,255,255,0.12)'; circPath(c, x, y, ts * (0.6 + 0.1 * Math.sin(t * 2 + d.s * 9))); c.fill(); } }
  c.restore();
};
/* таємна кнопка з’являється лише після проходження частини 2 */
const _decLOB = drawModeDecals;
drawModeDecals = function (ctx, X, Y, ts) {
  _decLOB(ctx, X, Y, ts);
  const W2 = G && G.p2w; if (!W2 || !P2W.regs) return;
  const L = P2W.regs.find((r) => r.k === 'lobby'); if (!L || Math.abs(W2.reg - L.i) > 1) return;
  const c = ctx, t = R.t, sx = X, sy = Y, x0 = X(L.x0), y0 = Y(L.y0), w = (L.x1 - L.x0) * ts;
  c.save();
  /* подіум як у справжньому лобі */
  const px = sx(L.cx + 0.5), py = sy(L.cy + 0.5) + ts * 0.3;
  c.fillStyle = 'rgba(20,90,110,0.85)'; c.beginPath(); c.ellipse(px, py, ts * 3.2, ts * 1.2, 0, 0, TAU); c.fill(); c.strokeStyle = '#0a2a3a'; c.lineWidth = 4; c.stroke();
  c.setLineDash([ts * 0.5, ts * 0.35]); c.lineDashOffset = -t * 30; c.strokeStyle = '#ffd23f'; c.lineWidth = 4; c.beginPath(); c.ellipse(px, py, ts * 2.6, ts * 0.9, 0, 0, TAU); c.stroke(); c.setLineDash([]);
  /* прожектори з кутів */
  for (const s of [-1, 1]) { const lx = s < 0 ? x0 + ts * 1.5 : x0 + w - ts * 1.5, ly = y0 + ts * 1.5, a = Math.sin(t * 0.7 + s) * 0.15;
    const gg = c.createLinearGradient(lx, ly, px, py); gg.addColorStop(0, 'rgba(200,255,255,0.35)'); gg.addColorStop(1, 'rgba(200,255,255,0)');
    c.fillStyle = gg; c.beginPath(); c.moveTo(lx, ly); c.lineTo(px - ts * 2.5 + a * ts * 4, py); c.lineTo(px + ts * 2.5 + a * ts * 4, py); c.closePath(); c.fill();
    c.fillStyle = '#e0f8ff'; circPath(c, lx, ly, ts * 0.3); c.fill(); }
  c.restore();
};
const _renderLOB = UI.render;
UI.render = function (id, a) {
  const r = _renderLOB.call(this, id, a);
  if (id === 'lobby') { const b = document.getElementById('secBtn'); const ok = !!(S.story2w && S.story2w.done > 0); if (b) b.style.display = ok ? '' : 'none'; }
  return r;
};
