/* ===================== ДИКИЙ СВІТ: РИБОЛОВЛЯ, ДЕНЬ І НІЧ; СПРЕЇ В БОЮ ===================== */
/* ---- риболовля ---- */
ACT.wildFish = function (a) {
  if (a !== 'f' || !G || !G.wild || !G.player) return;
  const W = G.wild, p = G.player;
  if (W.fish) return;
  if (!nearWater(p)) { toast('Підійди до води', 'bad'); return; }
  W.fish = { t: 1.6 + Math.random() * 1.6, x: p.x, y: p.y }; Sound.play('throw');
  setBanner('🎣 …', 'info', 1);
};
function fishUpdate(dt) {
  const W = G.wild, F = W && W.fish; if (!F) return;
  const p = G.player;
  if (p.dead || dist(p.x, p.y, F.x, F.y) > 0.6) { W.fish = null; toast('Риба зірвалася — не рухайся, поки ловиш', ''); return; }
  F.t -= dt; if (F.t > 0) return;
  W.fish = null;
  const I = wSave().inv, r = Math.random();
  if (r < 0.5) { I.fish = (I.fish || 0) + 1; toast('+1 🐟', 'good'); }
  else if (r < 0.68) { I.fish = (I.fish || 0) + 3; toast('Велика риба! +3 🐟', 'good'); }
  else if (r < 0.78) { S.gems += 2; refreshCurrencies(); toast('Перлина! +2 💎', 'good'); }
  else if (r < 0.86) { const out = grant({ drop: 'rare' }); void out; toast('Скарб зі дна! 📦', 'good'); setTimeout(() => { if (UI.maybeDrops) UI.maybeDrops(); }, 10); }
  else if (r < 0.92) { const c = randomCosmetic(); if (c) { const out = grant(c); if (out[0]) toast('🎁 ' + itemVis(out[0]).t, 'good'); } else { I.fish = (I.fish || 0) + 1; toast('+1 🐟', 'good'); } }
  else toast('Старий черевик 🥾', '');
  burstFx(p.x + Math.cos(p.facing), p.y + Math.sin(p.facing), 12, '#9fe8ff', { smax: 3, life: 0.5, sizeMax: 0.12 });
  Sound.play('reward'); saveSoon(); wildUI();
}
const _wildUIF = wildUI;
wildUI = function () {
  _wildUIF();
  const el = document.getElementById('wildUI'); if (!el || !G || !G.wild || !G.player) return;
  const bt = el.querySelector('.wbtns'); if (!bt) return;
  if (nearWater(G.player) && !G.wild.sailing) bt.insertAdjacentHTML('beforeend', '<button class="wbtn' + (G.wild.fish ? ' on' : '') + '" data-act="wildFish" data-arg="f">🎣<small>' + 'Рибалити' + '</small></button>');
  const n = dayNight(); el.querySelector('.winv') && el.querySelector('.winv').insertAdjacentHTML('afterbegin', '<span>' + (n > 0.5 ? '🌙' : n > 0 ? '🌆' : '☀️') + '</span>');
};
/* продаж риби в меню світу */
const _wildMenuF = SCREENS.wildmenu;
SCREENS.wildmenu = function () {
  const h = _wildMenuF.call(this), n = wSave().inv.fish || 0;
  const card = '<div class="wm-card panel"><div class="wm-ic">🐟</div><b class="o2 fit">' + 'Рибний ринок' + '</b><small>' + '1 🐟 = 15 🪙' + '</small>' + (n ? B('Продати ' + n + ' 🐟', 'wildSellFish', { c: 'green', cls: 'sm' }) : '<span class="muted">' + 'Налови риби біля води' + '</span>') + '</div>';
  return h.replace('<div class="wm-left">', '<div class="wm-left">' + card);
};
ACT.wildSellFish = function () { const I = wSave().inv, n = I.fish || 0; if (!n) return; I.fish = 0; const out = grant({ coins: n * 15 }); saveSoon(); showRewards(out, 'Рибний ринок'); UI.render('wildmenu'); };

/* ---- день і ніч: 3 хвилини на повне коло ---- */
function dayNight() {
  if (!G || !G.wild) return 0;
  const t = (G.wild.dn || 0) % 180;
  if (t < 110) return 0; if (t < 125) return (t - 110) / 15; if (t < 165) return 1; return 1 - (t - 165) / 15;
}
let NIGHT_CV = null;
const _renderBattleN = renderBattle;
renderBattle = function (dt) {
  _renderBattleN(dt);
  if (!G || !G.wild) return;
  const n = dayNight(); if (n <= 0.01) return;
  const k = R.k, W = R.W, H = R.H, ts = R.ts;
  if (!NIGHT_CV || NIGHT_CV.width !== Math.round(W * k)) { NIGHT_CV = document.createElement('canvas'); NIGHT_CV.width = Math.round(W * k); NIGHT_CV.height = Math.round(H * k); }
  const x = NIGHT_CV.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0);
  x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H);
  x.fillStyle = 'rgba(8,14,48,' + (0.72 * n) + ')'; x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = 'destination-out';
  const ox = W / 2 - G.cam.x * ts, oy = H / 2 - G.cam.y * ts;
  const hole = (wx, wy, r, a) => { const cx = ox + wx * ts, cy = oy + wy * ts, g = x.createRadialGradient(cx, cy, r * ts * 0.2, cx, cy, r * ts); g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r * ts, 0, Math.PI * 2); x.fill(); };
  if (G.player && !G.player.dead) hole(G.player.x, G.player.y, 3.6, 0.85);
  const fl = 1 + Math.sin(R.t * 9) * 0.04;
  for (const z of G.zones) if (z.kind === 'fire') hole(z.x, z.y, (z.r >= 1.5 ? 4.6 : 3) * fl, 1);
  else if (z.bld === 'tent') hole(z.x, z.y, 2, 0.5);
  const c = R.ctx; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(NIGHT_CV, 0, 0); c.restore();
  /* світлячки вночі */
  if (n > 0.5) { const ctx = beginFrame(); for (let i = 0; i < 18; i++) { const t = R.t * 0.4 + i * 1.7, px = (i * 211.7 + Math.sin(t) * 40) % W, py = (i * 97.3 + Math.cos(t * 1.3) * 30) % H; ctx.fillStyle = 'rgba(220,255,140,' + (0.4 + Math.sin(t * 5) * 0.3) * n + ')'; ctx.fillRect(px, py, 3, 3); } }
};
/* вночі звірі лютіші: швидші й міцніші */
let NIGHT_ON = false;
function nightTick(dt) {
  const W = G.wild; W.dn = (W.dn || 0) + dt;
  const night = dayNight() > 0.6;
  if (night !== NIGHT_ON) {
    NIGHT_ON = night;
    setBanner(night ? 'НАСТАЛА НІЧ 🌙' : 'СВІТАНОК ☀️', 'info', 1.6);
    for (const f of G.fighters) if (f.animal) { f.boostF = night ? 1.35 : 1; f.boostT = night ? 1e9 : 0; }
  }
}
const _stepPlayN = stepPlay;
stepPlay = function (dt) {
  _stepPlayN(dt);
  if (!G) return;
  if (G.wild && G.state === 'play') { nightTick(dt); fishUpdate(dt); }
  if (G.sprays) { for (const s of G.sprays) s.t -= dt; G.sprays = G.sprays.filter((s) => s.t > 0); }
};

/* ---- спреї ---- */
const SPRAYS = ['💥', '😎', '👑', '🔥', '💀', '🐸', '🌈', '⭐'];
ACT.spray = function (i) {
  if (!G || !G.player || G.player.dead) return;
  const now = G.time; if (G.sprayAt && now - G.sprayAt < 6) { toast('Спрей ще сохне…', ''); return; }
  G.sprayAt = now; G.sprays = G.sprays || [];
  if (G.sprays.length > 6) G.sprays.shift();
  G.sprays.push({ e: SPRAYS[+i] || '⭐', x: G.player.x, y: G.player.y + 0.2, a: (Math.random() - 0.5) * 0.6, t: 20 });
  Sound.play('swish'); const p = document.getElementById('emotePanel'); if (p) p.classList.remove('on');
};
const _hudBuildS = HUD.build;
if (typeof _hudBuildS === 'function') {
  HUD.build = function () {
    const r = _hudBuildS.apply(this, arguments);
    const p = document.getElementById('emotePanel');
    if (p && !p.querySelector('.spray')) p.insertAdjacentHTML('beforeend', '<div class="spray-row">' + SPRAYS.slice(0, 4).map((e, i) => '<button class="pin spray" data-act="spray" data-arg="' + i + '" aria-label="spray">' + e + '<i>🎨</i></button>').join('') + '</div>');
    return r;
  };
}
(function () { const st = document.createElement('style'); st.textContent = '.spray-row{grid-column:1/-1;display:grid;grid-template-columns:repeat(4,58px);gap:8px;padding-top:8px;border-top:2px dashed rgba(255,255,255,.25)}.pin.spray{position:relative;background:linear-gradient(#ffd1f0,#e04aa8)!important}.pin.spray i{position:absolute;right:-4px;bottom:-4px;font-size:16px;font-style:normal}'; document.head.appendChild(st); })();
