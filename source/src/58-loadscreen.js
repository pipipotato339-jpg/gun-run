/* ===================== НОВИЙ ЕКРАН ЗАВАНТАЖЕННЯ ===================== */
/* Нічне небо, по низу біжать бійці й стріляють своїми атаками, інколи пролітає дракон, а з кута визирає Шепотун. */
const LD = { run: [], shots: [], stars: null, spawnT: 0, dragon: null, dragT: 6 };
TIPS.push('Натисни на маленьку червону кнопку в лобі… якщо знайдеш її.', 'Боб може викликати Чорне цунамі — тоді всі б’ються на човнах!', 'У кожного бійця свій вигляд атаки — їх понад тисячу.', 'Друга частина сюжету відкривається на полігоні після першої. Шукай куток.', 'У мап-мейкері можна зробити мапу 61×41 і поставити лаву, лід і міни.', 'Чат тепер у лобі та в кімнатах — кнопка 💬 зліва внизу.');
function ldPickLook() { const pool = BRAWLERS.filter((d) => d && !d.story && d.look); const d = pool[Math.floor(Math.random() * pool.length)]; return { d, look: d.look }; }
renderLoading = function (dt) {
  const ctx = beginFrame(); R.t += dt; const W = R.W, H = R.H, t = R.t;
  /* небо */
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#05021a'); g.addColorStop(0.55, '#1a0a3a'); g.addColorStop(1, '#3a1048'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (!LD.stars) { LD.stars = []; for (let i = 0; i < 120; i++) LD.stars.push({ x: Math.random(), y: Math.random() * 0.6, s: 1 + Math.random() * 2, p: Math.random() * 6 }); }
  for (const s of LD.stars) { ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + s.p)); ctx.fillStyle = '#ffffff'; ctx.fillRect(s.x * W, s.y * H, s.s, s.s); } ctx.globalAlpha = 1;
  /* північне сяйво */
  for (let k = 0; k < 3; k++) { ctx.strokeStyle = ['rgba(127,240,255,0.18)', 'rgba(180,92,255,0.16)', 'rgba(93,255,122,0.12)'][k]; ctx.lineWidth = 40; ctx.beginPath(); for (let x = 0; x <= W; x += 30) ctx.lineTo(x, H * (0.2 + k * 0.07) + Math.sin(x * 0.006 + t * 0.6 + k) * 30); ctx.stroke(); }
  /* місяць */
  ctx.fillStyle = '#fff6c2'; circPath(ctx, W * 0.82, H * 0.18, 34); ctx.fill(); ctx.fillStyle = '#1a0a3a'; circPath(ctx, W * 0.82 + 14, H * 0.18 - 8, 30); ctx.fill();
  /* пагорби */
  for (let k = 0; k < 2; k++) { ctx.fillStyle = k ? '#1a0a2a' : '#2a1444'; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, H * (0.66 + k * 0.08) + Math.sin(x * 0.004 + k * 2 + t * 0.05 * (k + 1)) * 26); ctx.lineTo(W, H); ctx.closePath(); ctx.fill(); }
  /* дракон інколи пролітає вгорі */
  LD.dragT -= dt; if (LD.dragT <= 0 && !LD.dragon) { LD.dragon = { x: -120, y: H * (0.25 + Math.random() * 0.15) }; LD.dragT = 14 + Math.random() * 8; }
  if (LD.dragon) { const D = LD.dragon; D.x += 260 * dt; const u = 34, y = D.y + Math.sin(t * 3) * 12; ctx.save(); ctx.translate(D.x, y);
    for (let i = 0; i < 7; i++) { ctx.fillStyle = i % 2 ? '#ff8a1a' : '#ff2a3c'; circPath(ctx, -u * (0.5 + i * 0.5), Math.sin(t * 8 + i) * u * 0.25, u * (0.55 - i * 0.05)); ctx.fill(); }
    ctx.fillStyle = '#ff2a3c'; ctx.strokeStyle = '#160c2c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, u * 0.8, u * 0.5, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; circPath(ctx, u * 0.3, -u * 0.18, u * 0.1); ctx.fill();
    ctx.fillStyle = 'rgba(255,90,26,0.75)'; ctx.beginPath(); ctx.moveTo(-u * 0.2, -u * 0.3); ctx.lineTo(-u * 0.9, -u * 1.3 + Math.sin(t * 10) * u * 0.3); ctx.lineTo(-u * 1.3, -u * 0.3); ctx.fill(); ctx.restore(); if (D.x > W + 200) LD.dragon = null; }
  /* бійці біжать по низу */
  LD.spawnT -= dt; if (LD.spawnT <= 0 && LD.run.length < 7) { LD.spawnT = 0.9 + Math.random() * 1.1; const P = ldPickLook(); LD.run.push({ d: P.d, look: P.look, x: -80, y: H * (0.8 + Math.random() * 0.12), sp: 110 + Math.random() * 90, s: 64 + Math.random() * 30, fire: 0.5 + Math.random() }); LD.run.sort((a, b) => a.y - b.y); }
  for (const r of LD.run) {
    r.x += r.sp * dt; r.fire -= dt;
    if (r.fire <= 0) { r.fire = 0.8 + Math.random() * 1.2; LD.shots.push({ x: r.x + r.s * 0.4, y: r.y - r.s * 0.5, vx: r.sp + 380, v: r.d.vfxId != null ? r.d.vfxId : 0, life: 1.6 }); }
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ellPath(ctx, r.x, r.y, r.s * 0.32, r.s * 0.1); ctx.fill();
    try { _drawChar2D(ctx, r.look, r.x, r.y, r.s, { t: t + r.y, aim: 0, moving: true, walk: t * 12 + r.y, noShadow: true }); } catch (e) { /* */ }
  }
  LD.run = LD.run.filter((r) => r.x < W + 100);
  for (const s of LD.shots) { s.x += s.vx * dt; s.life -= dt; const V = typeof vfxOf === 'function' ? vfxOf(s.v) : null; ctx.save(); ctx.translate(s.x, s.y); if (V) vfxShape(ctx, V.s, 9, t, V.c); else { ctx.fillStyle = '#fff'; circPath(ctx, 0, 0, 6); ctx.fill(); } ctx.restore(); }
  LD.shots = LD.shots.filter((s) => s.life > 0 && s.x < W + 40);
  /* Шепотун визирає з-за пагорба */
  const peek = Math.max(0, Math.sin(t * 0.4) - 0.6) / 0.4; if (peek > 0) { try { _drawChar2D(ctx, HORROR_LOOK, W * 0.06, H * 0.74 + (1 - peek) * 60, 70, { t, aim: 0, noShadow: true }); } catch (e) { /* */ } }
  /* легка віньєтка */
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.7); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.45)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
};
(function () { const st = document.createElement('style'); st.textContent = '#s-load .logo{filter:drop-shadow(0 0 18px rgba(180,92,255,.55));animation:ldfloat 3s ease-in-out infinite}@keyframes ldfloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}#s-load .load-bar{box-shadow:0 0 14px rgba(255,210,63,.5)}#s-load .load-tap{animation:ldpulse 1.2s ease-in-out infinite}@keyframes ldpulse{0%,100%{opacity:1}50%{opacity:.45}}'; document.head.appendChild(st); })();
