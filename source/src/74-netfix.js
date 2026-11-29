/* ===================== ОНЛАЙН 2.0: ПЛАВНИЙ РУХ БЕЗ «ВІДКИДАННЯ», МЕНШІ ПАКЕТИ, ЗНАЧОК ЗВ’ЯЗКУ ===================== */
/* Раніше гравець, який зайшов у чужу кімнату, рухався, а потім його постійно тягнуло назад до старої позиції з сервера:
   здавалося, що «не можу ходити». Тепер клієнт пам’ятає, де він був у кожну мить, і порівнює сервер саме з тим моментом,
   який сервер уже бачив. Виправляється лише справжня помилка. Знімки стали в 2–3 рази меншими: надсилаються лише зміни. */
/* ---- господар: запам’ятовуємо, коли прийшов кожен пакет керування ---- */
const _narNF = netApplyRemote;
netApplyRemote = function () {
  const N = G.net, I = N.inputs || {}; N.recv = N.recv || {}; N.lastT = N.lastT || {};
  for (const uid in I) { const m = I[uid]; if (m && m.t !== N.lastT[uid]) { N.lastT[uid] = m.t; N.recv[uid] = netNow(); } }
  return _narNF();
};
const _nmsNF = netMakeSnap;
netMakeSnap = function () {
  const s = _nmsNF(), N = G.net;
  /* підтвердження: до якого моменту часу клієнта сервер уже дійшов */
  if (N.lastT) { s.ack = {}; for (const uid in N.lastT) if (N.recv && N.recv[uid]) s.ack[uid] = Math.round(N.lastT[uid] + (s.t - N.recv[uid])); }
  /* лише зміни: повний знімок раз на 8 пакетів */
  N.kf = ((N.kf || 0) + 1) % 8; const full = N.kf === 0; N.lastF = N.lastF || {};
  if (s.f) for (const sf of s.f) {
    if (sf.decoy) continue; const prev = N.lastF[sf.id] || (N.lastF[sf.id] = {});
    for (const k in sf) { const v = sf[k], j = typeof v === 'object' ? JSON.stringify(v) : v; if (k === 'id' || k === 'x' || k === 'y' || k === 'hp' || k === 'dead') { prev[k] = j; continue; } if (!full && prev[k] === j) delete sf[k]; else prev[k] = j; }
  }
  if (full) s.full = 1;
  return s;
};
/* ---- клієнт: передбачення з історією позицій ---- */
const _ngsNF = netGotSnap;
netGotSnap = function (s) {
  const N = G && G.net; if (!N) return _ngsNF(s);
  const nowP = performance.now(); if (N.lastSnapAt) N.gap = (N.gap || 100) * 0.8 + (nowP - N.lastSnapAt) * 0.2; N.lastSnapAt = nowP;
  if (s && s.t) { const one = Math.max(0, netNow() - s.t); N.lat = N.lat == null ? one : N.lat * 0.85 + one * 0.15; }
  const r = _ngsNF(s);
  const p = G.player; if (!p || N.host || p.dead || G.state !== 'play' || p.nx == null) { if (N.hist) N.hist.length = 0; return r; }
  const H = N.hist || (N.hist = []), uid = NET.user && NET.user.uid, ack = (s.ack && uid && s.ack[uid]) || (s.t ? s.t - 120 : 0);
  if (!H.length) return r;
  let h = H[0]; for (const q of H) { if (q.t <= ack) h = q; else break; }
  const ex = p.nx - h.x, ey = p.ny - h.y, e = Math.hypot(ex, ey);
  if (e > 3) { p.x = p.nx; p.y = p.ny; H.length = 0; N.cx = N.cy = 0; }
  else if (e > 0.12) { const k = e > 1 ? 1 : 0.6; N.cx = ex * k; N.cy = ey * k; for (const q of H) if (q.t >= h.t) { q.x += ex * k; q.y += ey * k; } }
  while (H.length && H[0].t < ack - 300) H.shift();
  return r;
};
const _ncuNF = netClientUpdate;
netClientUpdate = function (dt) {
  const N = G.net, p = G.player, pred = p && !p.dead && G.state === 'play' && p.nx != null;
  if (pred) { p.nx = p.x; p.ny = p.y; }
  _ncuNF(dt);
  if (!G || !G.net || !pred || p.dead) return;
  if (N.cx || N.cy) { const k = Math.min(1, dt * 9), sx = N.cx * k, sy = N.cy * k; moveCollide(p, sx, sy); N.cx -= sx; N.cy -= sy; if (Math.hypot(N.cx, N.cy) < 0.01) N.cx = N.cy = 0; }
  const H = N.hist || (N.hist = []); H.push({ t: netNow(), x: p.x, y: p.y }); if (H.length > 240) H.splice(0, H.length - 240);
};
/* ---- значок зв’язку ---- */
function netQual() {
  const N = G && G.net; if (!N) return null;
  let ping;
  if (N.host) { let m = 0, n = 0; const I = N.inputs || {}; for (const u in I) if (I[u] && I[u].t) { m += Math.max(0, netNow() - I[u].t); n++; } ping = n ? Math.min(999, Math.round(m / n)) : 40; }
  else { const stale = N.lastSnapAt ? performance.now() - N.lastSnapAt : 0; ping = Math.round(Math.min(999, (N.lat || 60) * 2 + Math.max(0, (N.gap || 90) - 90) + (stale > 400 ? stale : 0))); }
  return { ping, lvl: ping < 150 ? 3 : ping < 300 ? 2 : 1 };
}
setInterval(() => {
  let el = document.getElementById('netQ');
  if (!G || !G.net || !HUD.el) { if (el) el.remove(); return; }
  if (!el || el.parentNode !== HUD.el) { if (el) el.remove(); el = document.createElement('div'); el.id = 'netQ'; HUD.el.appendChild(el); }
  const q = netQual(); if (!q) return; const col = ['#ff4867', '#ff4867', '#ffc531', '#2fe08f'][q.lvl];
  let bars = ''; for (let i = 0; i < 3; i++) bars += '<rect x="' + (4 + i * 9) + '" y="' + (22 - i * 7) + '" width="6" height="' + (8 + i * 7) + '" rx="2" fill="' + (i < q.lvl ? col : 'rgba(255,255,255,0.25)') + '" stroke="#160c2c" stroke-width="2"/>';
  const h = '<svg viewBox="0 0 34 34">' + bars + '</svg><b>' + q.ping + ' ' + 'мс' + '</b>' + (q.lvl === 1 ? '<i>' + 'Поганий зв’язок' + '</i>' : '');
  if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; el.className = 'q' + q.lvl; }
}, 500);
(function () { const st = document.createElement('style'); st.textContent = '#netQ{position:absolute;right:calc(var(--sr,0px) + 66px);top:calc(var(--st,0px) + 12px);display:flex;align-items:center;gap:4px;z-index:6;pointer-events:none;background:rgba(10,6,24,.55);border-radius:10px;padding:3px 8px}#netQ svg{width:32px;height:32px}#netQ b{font:900 17px/1 var(--font-body);color:#fff}#netQ i{font:800 15px/1 var(--font-body);font-style:normal;color:#ff4867;margin-left:4px}#netQ.q1{animation:sdP .8s ease-in-out infinite}'; document.head.appendChild(st); })();
