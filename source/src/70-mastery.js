/* ===================== МАЙСТЕРНІСТЬ БІЙЦІВ І ЗІРКОВІ ПРИЗИ (як у Brawl Stars) ===================== */
/* Майстерність: за кожен бій боєць отримує очки, 10 рівнів від Бронзи I до Діаманта, на кожному — нагорода, на останньому — титул.
   Зіркові призи: за перемоги дають до 8 зірок на день. Тицяєш по зірці — вона може покращитися (рідкісна → надрідкісна → епічна → міфічна → легендарна). */
const MST_LV = [0, 300, 800, 1500, 2500, 4000, 6000, 8500, 12000, 16000, 21000];
const MST_NM = ['Новачок', 'Бронза I', 'Бронза II', 'Бронза III', 'Срібло I', 'Срібло II', 'Срібло III', 'Золото I', 'Золото II', 'Золото III', 'Діамант'];
const MST_COL = ['#9aa6bb', '#c9803a', '#c9803a', '#c9803a', '#c8d0e0', '#c8d0e0', '#c8d0e0', '#ffc531', '#ffc531', '#ffc531', '#7ff0ff'];
const MST_RW = [null, { coins: 300 }, { pp: 100 }, { coins: 600 }, { gems: 10 }, { pp: 250 }, { coins: 1500 }, { gems: 25 }, { pp: 600 }, { coins: 4000 }, { gems: 80 }];
function mstGet(id) { S.mst = S.mst || {}; return S.mst[id] || 0; }
function mstLv(pts) { let l = 0; while (l < MST_LV.length - 1 && pts >= MST_LV[l + 1]) l++; return l; }
const SD_R = [['Рідкісна', '#2fe08f', 1], ['Надрідкісна', '#38b6ff', 2], ['Епічна', '#c873ff', 4], ['Міфічна', '#ff4867', 8], ['Легендарна', '#ffc531', 16]];
function sdSave() { const d = dayKey(); if (!S.sd || S.sd.day !== d) S.sd = { day: d, got: 0, wait: (S.sd && S.sd.wait) || 0 }; return S.sd; }
const _amrMST = applyMatchResult;
applyMatchResult = function (res) {
  const out = _amrMST(res);
  try {
    if (!res || res.modeId === 'training' || (G && G.custom) || (G && (G.p2w || G.p3 || G.isl || G.wild))) return out;
    const id = res.brawler, before = mstGet(id), win = res.result === 'win' || res.rank === 1, add = (win ? 40 : res.result === 'draw' ? 20 : 12) + (res.mvp ? 15 : 0) + (res.rank && res.rank <= 3 && res.rank > 1 ? 15 : 0);
    S.mst[id] = before + add; const l0 = mstLv(before), l1 = mstLv(S.mst[id]);
    setTimeout(() => toast('🎖 ' + 'Майстерність' + ' ' + (BR[id] ? BR[id].name : '') + ': +' + add, ''), 1200);
    if (l1 > l0) setTimeout(() => { const rw = MST_RW[l1]; if (rw) grant(rw); if (l1 === MST_LV.length - 1) { const T2 = 'Майстер ' + (BR[id] ? BR[id].name : ''); colSync(); if (!S.col.titles.includes(T2)) S.col.titles.push(T2); if (!TITLES.includes(T2)) TITLES.push(T2); } toast('🏅 ' + 'Новий рівень майстерності' + ': ' + MST_NM[l1] + '!', 'good'); Sound.play('win'); saveSoon(); }, 2400);
    const sd = sdSave(); if (win && sd.got < 8) { sd.got++; sd.wait = (sd.wait || 0) + 1; setTimeout(() => toast('⭐ ' + 'Зірковий приз! Відкрий у лобі', 'good'), 3200); }
    saveSoon();
  } catch (e) { /* */ }
  return out;
};
/* ---- відкриття зіркового призу ---- */
function sdReward(r) {
  const k = SD_R[r][2], R0 = Math.random();
  if (R0 < 0.35) return { coins: Math.round(50 * k * (0.8 + Math.random() * 0.6)) };
  if (R0 < 0.65) return { pp: Math.round(25 * k * (0.8 + Math.random() * 0.6)) };
  if (R0 < 0.85) return { tokens: Math.round(20 * k) };
  return { gems: Math.round(2 * k) };
}
ACT.sdOpen = function () {
  const sd = sdSave(); if (!(sd.wait > 0)) { toast('Вигравай бої, щоб отримати зіркові призи (до 8 на день)', ''); return; }
  let r = 0, taps = 0; const max = 3 + Math.floor(Math.random() * 2);
  const draw = () => {
    const cv = document.getElementById('sdCv'); if (!cv) return; const c = cv.getContext('2d'), t = performance.now() / 1000, col = SD_R[r][1];
    c.clearRect(0, 0, 260, 220); const g = c.createRadialGradient(130, 110, 0, 130, 110, 120); g.addColorStop(0, col + 'aa'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 260, 220);
    c.save(); c.translate(130, 110); c.rotate(Math.sin(t * 2) * 0.08); const s = 1 + Math.sin(t * 6) * 0.03 + (ACT.sdOpen.pop || 0) * 0.25; c.scale(s, s);
    c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 34 : 78; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 7; c.strokeStyle = '#160c2c'; c.lineJoin = 'round'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.moveTo(-10, -60); c.lineTo(-24, -14); c.lineTo(-4, -20); c.closePath(); c.fill(); c.restore();
    ACT.sdOpen.pop = Math.max(0, (ACT.sdOpen.pop || 0) - 0.06);
    if (document.getElementById('sdCv')) requestAnimationFrame(draw);
  };
  const show = () => {
    openModal({ title: '⭐ ' + 'Зірковий приз' + ' · ' + SD_R[r][0], body: '<div style="text-align:center"><canvas id="sdCv" width="260" height="220" data-act="sdTap" style="max-width:100%;cursor:pointer"></canvas><p class="o2" style="font:900 18px var(--font-display)">' + (taps < max ? 'Тицяй по зірці!' : 'Готово!') + ' (' + (max - taps) + ')</p></div>', actions: taps < max ? [{ label: 'Тицьнути', c: 'yellow', act: 'sdTap' }] : [{ label: 'Забрати', c: 'green', act: 'sdTake' }] });
    requestAnimationFrame(draw);
  };
  ACT.sdTap = () => { if (taps >= max) return; taps++; ACT.sdOpen.pop = 1; if (r < SD_R.length - 1 && Math.random() < [0.5, 0.35, 0.22, 0.12][r]) { r++; Sound.play('super'); } else Sound.play('click'); _sdSkip = true; closeModal(); show(); };
  ACT.sdTake = () => { closeModal(); sd.wait--; saveSoon(); showRewards(grant(sdReward(r)), '⭐ ' + SD_R[r][0] + ' ' + 'зірковий приз'); };
  show();
};
let _sdSkip = false;
/* ---- екран майстерності ---- */
ACT.mastery = function () {
  ACT.menuClose && ACT.menuClose();
  const ids = BRAWLERS.filter((b) => S.b[b.id] && (S.b[b.id].own || S.b[b.id].tr || mstGet(b.id))).map((b) => b.id).sort((a, b) => mstGet(b) - mstGet(a));
  const rows = ids.slice(0, 80).map((id) => { const p = mstGet(id), l = mstLv(p), nx = MST_LV[l + 1], k = nx ? (p - MST_LV[l]) / (nx - MST_LV[l]) : 1;
    return '<div class="mrow2"><img alt="" src="' + portraitURL(id, 'base', 64) + '" style="width:44px;height:44px;border-radius:10px"><div class="mt3"><b class="fit">' + esc(BR[id].name) + '</b><small style="color:' + MST_COL[l] + '">' + MST_NM[l] + ' · ' + fmt(p) + (nx ? '/' + fmt(nx) : '') + '</small><i style="display:block;height:8px;border-radius:5px;background:#160c2c;margin-top:3px;overflow:hidden"><b style="display:block;height:100%;width:' + Math.round(k * 100) + '%;background:' + MST_COL[l] + '"></b></i></div></div>'; }).join('');
  openModal({ title: '🎖 ' + 'Майстерність бійців', cls: 'wide', body: '<p class="muted">' + 'Грай бої, щоб прокачувати майстерність. На кожному рівні — нагорода, на рівні «Діамант» — титул.' + '</p><div class="mlist">' + (rows || '<p class="muted">' + 'Зіграй перший бій!' + '</p>') + '</div>' });
};
/* майстерність — у картці кожного бійця */
function mstMedal(l, sz) { const c = MST_COL[l]; return '<svg class="emo" viewBox="0 0 64 64" style="width:' + sz + 'px;height:' + sz + 'px"><path d="M20 2h10l6 18H26zM44 2H34l-6 18h10z" fill="#d8303c" stroke="#160c2c" stroke-width="3" stroke-linejoin="round"/><circle cx="32" cy="40" r="20" fill="' + c + '" stroke="#160c2c" stroke-width="4"/><circle cx="32" cy="40" r="13" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="3"/><text x="32" y="47" text-anchor="middle" font-size="20" font-weight="900" fill="#160c2c">' + l + '</text></svg>'; }
function mstHTML(id) {
  const p = mstGet(id), l = mstLv(p), nx = MST_LV[l + 1], k = nx ? (p - MST_LV[l]) / (nx - MST_LV[l]) : 1;
  const steps = MST_LV.slice(1).map((need, i) => { const lv = i + 1, got = l >= lv, rw = MST_RW[lv], rt = rw ? Object.keys(rw).map((kk) => rw[kk] + ' ' + ico(kk === 'pp' ? 'pp' : kk === 'gems' ? 'gem' : 'coin')).join('') : ''; return '<div class="ms-st' + (got ? ' got' : '') + (lv === l + 1 ? ' nx' : '') + '">' + mstMedal(lv, 26) + '<small>' + fmt(need) + '</small><i>' + (lv === MST_LV.length - 1 ? '👑' : rt) + '</i></div>'; }).join('');
  return '<div class="ms-box"><div class="ms-hd">' + mstMedal(l, 44) + '<div class="ms-t"><b class="o2" style="color:' + MST_COL[l] + '">' + 'Майстерність' + ': ' + MST_NM[l] + '</b><div class="ms-bar"><b style="width:' + Math.round(k * 100) + '%;background:' + MST_COL[Math.min(l + 1, MST_COL.length - 1)] + '"></b><span>' + fmt(p) + (nx ? ' / ' + fmt(nx) : '') + '</span></div><small>' + 'Перемога +40 · Поразка +12 · Найкращий гравець +15' + '</small></div></div><div class="ms-road">' + steps + '</div></div>';
}
const _scrBrMS = SCREENS.brawler;
SCREENS.brawler = function (id) { const h = _scrBrMS.call(this, id); return h.replace('<div class="bd-scroll scroller y">', '<div class="bd-scroll scroller y">' + mstHTML(id)); };
(function () { const st = document.createElement('style'); st.textContent = '.ms-box{background:rgba(10,6,24,.45);border:3px solid #160c2c;border-radius:14px;padding:8px 10px;margin-bottom:8px}.ms-hd{display:flex;gap:10px;align-items:center}.ms-t{flex:1;min-width:0}.ms-t b{font:900 16px/1.1 var(--font-display)}.ms-t small{display:block;font:700 11px/1.2 var(--font-body);color:#cfc3f5;margin-top:3px}.ms-bar{position:relative;height:16px;border-radius:9px;background:#160c2c;margin-top:4px;overflow:hidden}.ms-bar>b{display:block;height:100%}.ms-bar span{position:absolute;inset:0;text-align:center;font:900 11px/16px var(--font-body);color:#fff;text-shadow:0 1px 0 #000}' +
  '.ms-road{display:flex;gap:4px;overflow-x:auto;margin-top:8px;padding-bottom:2px}.ms-st{flex:none;display:flex;flex-direction:column;align-items:center;gap:1px;min-width:52px;padding:4px;border-radius:10px;background:rgba(255,255,255,.06);opacity:.6}.ms-st.got{opacity:1;background:rgba(47,224,143,.18)}.ms-st.nx{opacity:1;outline:2px solid #ffe46b}.ms-st small{font:800 10px/1 var(--font-body);color:#fff}.ms-st i{font:800 10px/1 var(--font-body);font-style:normal;color:#ffe46b;white-space:nowrap}.ms-st i .ico{width:12px;height:12px;vertical-align:-2px}'; document.head.appendChild(st); })();
setInterval(() => {
  const col = UI.cur === 'lobby' && !G ? document.querySelector('#stage .lcol') : null, n = sdSave().wait || 0; let b = document.getElementById('sdBtn');
  if (!col || n <= 0) { if (b) b.remove(); return; }
  if (!b || b.parentNode !== col) { if (b) b.remove(); b = document.createElement('button'); b.id = 'sdBtn'; b.className = 'btn yellow side'; b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); Sound.play('click'); ACT.sdOpen(); }); col.appendChild(b); }
  const h = '<svg class="emo" viewBox="0 0 64 64">' + ICONS.e_star + '</svg><span class="lbl o2 fit">' + 'Зіркові призи' + '</span><span class="badge">' + n + '</span>'; if (b.dataset.h !== h) { b.dataset.h = h; b.innerHTML = h; fitAll(b); }
}, 700);
(function () { const st = document.createElement('style'); st.textContent = '#sdBtn{animation:sdP 1.2s ease-in-out infinite}#sdBtn .emo{width:34px;height:34px}#sdBtn .ico,#sdBtn .emo{width:26px;height:26px;vertical-align:middle}@keyframes sdP{50%{transform:scale(1.08)}}'; document.head.appendChild(st); })();
