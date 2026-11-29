/* ===================== СЮЖЕТ: 10 000 ЗДОРОВ’Я, ШВИДШИЙ БІГ І ЗВУКИ ЗАМІСТЬ МУЗИКИ ===================== */
const ST_HP = 10000;
function stIsStory() { return !!(G && (G.storyWorld || G.storyF || G.storyMz || (G.storyPzz && !G.storyPzz.embedded) || G.storyPzz)); }
const _startMatchFX = startMatch;
startMatch = function (cfg) {
  const r = _startMatchFX(cfg);
  if (G && cfg && (cfg.storyWorld || cfg.storyFight || cfg.storyMaze || cfg.storyPz) && G.player) { G.player.maxHp = G.player.hp = ST_HP; G.storyHideHp = true; }
  return r;
};
const _speedOfFX = speedOf;
speedOf = function (f) { let s = _speedOfFX(f); if (f && f.isPlayer && G && stIsStory()) s *= 1.3; return s; };
/* кулі спецатак рахуються від звичайного здоров’я, тож 10 000 справді рятують */
p0maxHp = function () { return 3800; };
/* ---- у сюжеті немає музики — лише звуки світу навколо ---- */
const _startMusicFX = Sound.startMusic.bind(Sound);
/* у сюжеті грає своя тиха й моторошна музика: у боях і в деяких локаціях */
const ST_MUS_BG = { forest: 'st_calm', snow: 'st_calm', palace: 'st_calm', forge: 'st_warm', sea: 'st_deep', core: 'st_dread', shep: 'st_dread' };
Sound.startMusic = function (track) {
  if (typeof ST !== 'undefined' && ST.on) {
    let t = null;
    if (track && track.indexOf('st_') === 0) t = track;
    else if (track === 'battle') t = ST.fight && ST.fight.id === 'bob' ? 'st_bob' : 'st_boss';
    else if (track === 'lobby' && ST.inWorld) t = ST_MUS_BG[ST.bg] || null;
    if (!t) { this.stopMusic(); return; }
    return _startMusicFX(t);
  }
  return _startMusicFX(track);
};
const AMB = { t: 0, step: 0 };
setInterval(() => {
  if (typeof ST === 'undefined' || !ST.on || !Sound.ctx || !S.settings.sfx) return;
  const bg = ST.bg, r = Math.random(), v = (x) => x * 0.6;
  AMB.t++;
  /* вітер / гул — постійно */
  if (AMB.t % 10 === 0) {
    if (bg === 'snow' || bg === 'desert' || bg === 'arena') Sound.noise(2.4, { ft: 'bandpass', f: 300 + r * 500, fto: 200 + r * 300, q: 0.6, vol: v(0.05) });
    else if (bg === 'sea') Sound.noise(2.6, { ft: 'lowpass', f: 500, fto: 200, vol: v(0.08) });
    else if (bg === 'forge') Sound.noise(1.6, { ft: 'lowpass', f: 260, vol: v(0.07) });
    else if (bg === 'palace' || bg === 'core' || bg === 'bots') Sound.tone(55 + (AMB.t % 20) * 0.5, 2.2, { type: 'sine', vol: v(0.04) });
    else Sound.noise(2.2, { ft: 'lowpass', f: 220, vol: v(0.05) });
  }
  /* окремі звуки місця */
  if (r < 0.06) {
    if (bg === 'forest') Sound.tone(1800 + Math.random() * 1400, 0.08, { type: 'sine', vol: v(0.04), to: 2600 + Math.random() * 800 });
    else if (bg === 'bin' || bg === 'shep') Sound.tone(1200 + Math.random() * 600, 0.05, { type: 'sine', vol: v(0.035), to: 700 });
    else if (bg === 'forge') Sound.noise(0.05, { ft: 'highpass', f: 3000, vol: v(0.08) });
    else if (bg === 'sea') Sound.tone(300 + Math.random() * 200, 0.12, { type: 'sine', vol: v(0.04), to: 180 });
    else if (bg === 'palace' || bg === 'core') Sound.tone(800 + Math.floor(Math.random() * 6) * 200, 0.04, { type: 'square', vol: v(0.025) });
    else if (bg === 'bots') Sound.noise(0.08, { ft: 'bandpass', f: 1400, vol: v(0.05) });
    else if (bg === 'snow') Sound.tone(2400 + Math.random() * 800, 0.03, { type: 'sine', vol: v(0.02) });
  }
  /* кроки, коли наш персонаж іде */
  if (G && G.player && !G.paused && ST.fighting && G.player.moving && !G.player.dead) {
    AMB.step++; if (AMB.step % 3 === 0) Sound.noise(0.05, { ft: 'lowpass', f: bg === 'snow' ? 1400 : bg === 'sea' ? 700 : 900, vol: v(0.06) });
  }
}, 120);
/* ---- страшна графіка в сюжеті: темрява по краях, зерно, туман, мерехтіння й глюки ---- */
(function () {
  /* темніші кольори всіх локацій сюжету */
  const dark = (hex, k) => shade(hex, -k);
  for (const id in THEMES) if (id.startsWith('st_')) { const T = THEMES[id]; for (const key of ['floorA', 'floorB', 'wallTop', 'wallSide', 'wallDark', 'bushA', 'bushB', 'water', 'deco', 'border']) if (T[key] && T[key][0] === '#') T[key] = dark(T[key], id === 'st_core' ? 0 : 0.35); }
})();
const SCARY = { grain: null, gk: 0 };
function scaryGrain(W, H) {
  if (SCARY.grain && SCARY.grain.width === 256) return SCARY.grain;
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), id = x.createImageData(256, 256);
  for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 26; }
  x.putImageData(id, 0, 0); SCARY.grain = c; return c;
}
function scaryOverlay(c, W, H, t, mood) {
  /* віньєтка */
  const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.7);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, mood === 'red' ? 'rgba(40,0,0,0.88)' : 'rgba(0,0,0,0.85)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  /* туман, що повзе */
  c.globalAlpha = 0.07; c.fillStyle = mood === 'red' ? '#ff2a3c' : '#9aa6bb';
  for (let i = 0; i < 5; i++) { const x = ((t * 18 + i * 300) % (W + 400)) - 200, y = H * (0.2 + i * 0.15) + Math.sin(t * 0.6 + i) * 30; c.beginPath(); c.ellipse(x, y, 260, 60, 0, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
  /* мерехтіння світла */
  const fl = Math.sin(t * 17) * Math.sin(t * 3.3); if (fl > 0.93) { c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(0, 0, W, H); }
  /* зерно плівки */
  const gr = scaryGrain(); SCARY.gk = (SCARY.gk + 1) % 4;
  const ox = (SCARY.gk * 67) % 256, oy = (SCARY.gk * 131) % 256; c.save(); c.translate(-ox, -oy); c.fillStyle = c.createPattern(gr, 'repeat'); c.fillRect(ox, oy, W, H); c.restore();
  /* рідкісні глюки */
  if (Math.random() < 0.02) { for (let i = 0; i < 3; i++) { const y = Math.random() * H, h = 2 + Math.random() * 14; c.fillStyle = Math.random() < 0.5 ? 'rgba(255,42,60,0.25)' : 'rgba(127,240,255,0.18)'; c.fillRect(0, y, W, h); } }
  /* інколи на мить з’являються очі в темряві */
  if (Math.sin(t * 0.37) > 0.995) { c.fillStyle = 'rgba(255,255,255,0.5)'; const ex = W * (0.1 + (Math.floor(t) % 7) * 0.12), ey = H * 0.18; c.beginPath(); c.ellipse(ex - 10, ey, 4, 6, 0, 0, TAU); c.ellipse(ex + 10, ey, 4, 6, 0, 0, TAU); c.fill(); }
}
const _rbFX = renderBattle;
renderBattle = function (dt) {
  _rbFX(dt);
  if (!stIsStory()) return;
  const c = R.ctx; c.save(); c.setTransform(R.k, 0, 0, R.k, 0, 0);
  /* у локаціях темно: видно тільки те, що поруч із тобою */
  if (G.storyWorld && G.player) { const ts = R.ts, px = R.W / 2 + (G.player.x - G.cam.x) * ts, py = R.H / 2 + (G.player.y - G.cam.y) * ts, fl = 1 + Math.sin(R.t * 11) * 0.02 + (Math.random() < 0.03 ? -0.08 : 0); const g = c.createRadialGradient(px, py, ts * 2.6 * fl, px, py, ts * 6.5 * fl); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.93)'); c.fillStyle = g; c.fillRect(0, 0, R.W, R.H); }
  scaryOverlay(c, R.W, R.H, R.t, (ST.bg === 'core' || ST.bg === 'shep' || (G.storyF && G.storyF.id === 'bob')) ? 'red' : '');
  c.restore();
};
/* і в діалогах */
const _stDrawBgFX = stDrawBg;
stDrawBg = function (c) { _stDrawBgFX(c); c.save(); c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(0, 0, ST.W, ST.H); scaryOverlay(c, ST.W, ST.H, ST.t, ST.bg === 'core' || ST.bg === 'shep' ? 'red' : ''); c.restore(); };
/* ---- автооновлення: якщо на сайті вже новіша версія, телефон сам її підхопить ---- */
(function () {
  if (!/^https?:/.test(location.protocol)) return;
  const mine = (() => { let n = 0; for (const s of document.scripts) n += (s.textContent || '').length; return n; })();
  setTimeout(() => {
    fetch(location.pathname.replace(/[^/]*$/, '') + 'index.html', { cache: 'no-store' }).then((r) => (r.ok ? r.text() : '')).then((txt) => {
      if (!txt) return;
      const d = document.createElement('html'); d.innerHTML = txt; let n = 0; d.querySelectorAll('script').forEach((s) => { n += (s.textContent || '').length; });
      if (n && Math.abs(n - mine) > 50 && !sessionStorage.getItem('gr-upd')) {
        sessionStorage.setItem('gr-upd', '1');
        const go = () => { try { saveNow(true); } catch (e) { /* */ } location.reload(); };
        (window.caches ? caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('zaruba-') && !k.includes('fonts')).map((k) => caches.delete(k)))) : Promise.resolve()).then(() => { toast('Знайдено нову версію гри — оновлюю…', 'good'); setTimeout(go, 1200); });
      }
    }).catch(() => {});
  }, 4000);
})();

/* ---- автоатака й супер у сюжеті: цілимося лише в тих, кого справді можна бити ---- */
const _autoTargetFX = autoTarget;
autoTarget = function (f, range) {
  if (!G || !stIsStory()) return _autoTargetFX(f, range);
  let best = null, bd = (range + 0.8) ** 2;
  for (const e of G.fighters) {
    if (e.dead || e.team === f.team || e.leap || e.worldFig || e.shopFig || e.npcFig || e.invuln > 1e6) continue;
    const d2 = dist2(f.x, f.y, e.x, e.y) * (e.storyBoss ? 0.8 : 1); if (d2 < bd) { bd = d2; best = e; }
  }
  return best;
};
/* у сюжеті суперники не ховаються від автонаведення в кущах */
const _computeVisFX = computeVis;
computeVis = function () { _computeVisFX(); if (G && stIsStory()) for (const e of G.fighters) if (!e.dead) e.vis.fill(true); };

const _rbMM = renderBattle;
renderBattle = function (dt) { _rbMM(dt); if (G && G.storyWorld) worldMinimap(); };

/* ---- музика сюжету ---- */
const ST_MUS = {
  st_calm: { bpm: 66, root: 57, ch: [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-5, -2, 2]], mel: [[0, 12, 6], [8, 15, 4], [12, 14, 4], [0, 10, 8], [8, 7, 8], [0, 12, 4], [4, 15, 4], [8, 19, 8], [0, 17, 6], [8, 14, 8]] },
  st_warm: { bpm: 80, root: 50, ch: [[0, 4, 7], [5, 9, 12], [-3, 0, 4], [-5, -1, 2]], mel: [[0, 12, 4], [4, 14, 4], [8, 16, 6], [0, 19, 8], [8, 17, 4], [12, 16, 4], [0, 14, 8], [8, 12, 8]] },
  st_deep: { bpm: 56, root: 45, ch: [[0, 7, 15], [-2, 5, 14], [-4, 3, 12], [-5, 2, 10]], mel: [[0, 19, 12], [0, 22, 8], [8, 20, 8], [0, 17, 16]] },
  st_dread: { bpm: 50, root: 38, ch: [[0, 1, 7], [0, 6, 13], [-1, 5, 12], [0, 3, 6]], mel: [[0, 25, 6], [12, 24, 4], [0, 30, 8], [8, 29, 8]] },
  st_boss: { bpm: 132, root: 45, boss: true, ch: [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-1, 3, 6]], mel: [[0, 12, 2], [2, 15, 2], [4, 12, 1], [6, 19, 2], [8, 17, 2], [10, 15, 2], [12, 14, 4], [0, 12, 2], [3, 15, 3], [6, 20, 2], [8, 19, 4], [12, 15, 4]] },
  st_bob: { bpm: 140, root: 41, boss: true, ch: [[0, 1, 7], [-2, 3, 8], [-4, 0, 6], [-5, 1, 7]], mel: [[0, 24, 2], [2, 25, 2], [4, 24, 2], [6, 19, 2], [8, 18, 4], [12, 13, 4], [0, 24, 1], [1, 27, 1], [2, 25, 2], [4, 22, 4], [8, 19, 2], [10, 18, 2], [12, 12, 4]] },
};
const _schedFX = Sound.sched;
Sound.sched = function () {
  const M = ST_MUS[this.track]; if (!M) return _schedFX.call(this);
  const c = this.ctx; if (!c) return;
  if (!S.settings.music) { this.nextT = c.currentTime + 0.1; return; }
  const sd = 60 / M.bpm / 4;
  while (this.nextT < c.currentTime + 0.25) { stMusNote(this, M, this.step, this.nextT, sd); this.nextT += sd; this.step = (this.step + 1) % 256; }
};
function stMusNote(S0, M, step, t, sd) {
  const d = S0.mus, delay = Math.max(0, t - S0.ctx.currentTime), bar = Math.floor(step / 16), s = step % 16;
  const ch = M.ch[bar % M.ch.length], r = M.root, md = (n) => S0.midi(n);
  /* мелодія: по одній фразі на такт, з тихим відлунням */
  const ph = M.mel.filter((n, i) => Math.floor(i / (M.boss ? 6 : 2)) % Math.ceil(M.mel.length / (M.boss ? 6 : 2)) === bar % Math.ceil(M.mel.length / (M.boss ? 6 : 2)));
  for (const n of ph) if (n[0] === s) {
    S0.tone(md(r + n[1]), sd * n[2] * 0.95, { type: M.boss ? 'square' : 'sine', vol: M.boss ? 0.03 : 0.05, dest: d, delay, a: M.boss ? 0.01 : 0.08 });
    if (!M.boss) S0.tone(md(r + n[1]), sd * n[2], { type: 'sine', vol: 0.018, dest: d, delay: delay + sd * 3, a: 0.1 });
  }
  if (M.boss) {
    if (s % 2 === 0) S0.tone(md(r - 12 + ch[0] + (s % 8 === 6 ? 12 : 0)), sd * 1.6, { type: 'triangle', vol: 0.16, dest: d, delay });
    if (s % 4 === 0) S0.tone(130, 0.15, { type: 'sine', vol: 0.3, to: 40, dest: d, delay });
    if (s === 4 || s === 12) S0.noise(0.1, { ft: 'bandpass', f: 1800, vol: 0.1, dest: d, delay, q: 0.8 });
    if (s % 2 === 1) S0.noise(0.03, { ft: 'highpass', f: 7000, vol: 0.035, dest: d, delay });
    if (s === 0) ch.forEach((m) => S0.tone(md(r + m), sd * 7, { type: 'sawtooth', vol: 0.012, dest: d, delay, a: 0.05 }));
  } else {
    if (s === 0) { ch.forEach((m) => S0.tone(md(r + m), sd * 16, { type: 'triangle', vol: 0.03, dest: d, delay, a: 0.6 })); S0.tone(md(r - 12 + ch[0]), sd * 16, { type: 'sine', vol: 0.09, dest: d, delay, a: 0.4 }); }
    if (s % 4 === 2) S0.tone(md(r + 12 + ch[(s / 4 | 0) % 3]), sd * 2, { type: 'sine', vol: 0.014, dest: d, delay, a: 0.02 });
  }
}

/* ---- захист: якщо гравець опинився в стіні, ящику чи воді — переносимо на найближчу підлогу ---- */
function stFreeSpot(x0, y0) {
  const ok = (x, y) => tAt(x, y) === T_FLOOR || tAt(x, y) === T_BUSH;
  for (let r = 0; r < 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const x = x0 + dx, y = y0 + dy; if (x > 0 && y > 0 && x < G.w - 1 && y < G.h - 1 && ok(x, y)) return { x: x + 0.5, y: y + 0.5 }; }
  return null;
}
const _stepFREE = stepPlay;
stepPlay = function (dt) {
  _stepFREE(dt);
  if (!G || !stIsStory() || G.state !== 'play') return;
  const p = G.player; if (!p || p.dead || p.leap) { if (p) p.stuckT = 0; return; }
  const t = tAt(Math.floor(p.x), Math.floor(p.y));
  if (t !== T_FLOOR && t !== T_BUSH) { p.stuckT = (p.stuckT || 0) + dt; if (p.stuckT > 0.25) { const s2 = stFreeSpot(Math.floor(p.x), Math.floor(p.y)); if (s2) { p.x = s2.x; p.y = s2.y; G.cam.x = p.x; G.cam.y = p.y; } p.stuckT = 0; } } else p.stuckT = 0;
};
const _startMatchFREE = startMatch;
startMatch = function (cfg) {
  const r = _startMatchFREE(cfg);
  if (G && G.player && stIsStory()) { const p = G.player, t = tAt(Math.floor(p.x), Math.floor(p.y)); if (t !== T_FLOOR && t !== T_BUSH) { const s2 = stFreeSpot(Math.floor(p.x), Math.floor(p.y)); if (s2) { p.x = s2.x; p.y = s2.y; G.cam.x = p.x; G.cam.y = p.y; } } }
  return r;
};
