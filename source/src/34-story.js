/* ===================== СЮЖЕТ «ПРАВДА ПРО БОБА»: ДВИГУН ===================== */
/* Вхід: другий секретний телепорт за стіною в правому верхньому куті полігону */
(function () {
  const m = MAPS.train.full;
  const row = (r, s) => { m[r] = m[r].slice(0, m[r].length - s.length) + s; };
  row(0, '#....'); row(1, '#....'); row(2, '#....'); row(3, '#####');
})();
const ST = { on: false, el: null, cv: null, ctx: null, step: 0, script: null, scene: null, B: null, keys: {}, joy: null, t: 0, raf: 0, bg: 'void', W: 1280, H: 720 };
function stSave() { if (!S.story) S.story = { pos: 0, gun: 0, parts: 0, bolts: 0, pie: 1, can: 0, flags: {}, done: 0, deaths: 0 }; return S.story; }
const GUNS = [
  { n: 'Горохострел', dmg: 6, w: 0.10 }, { n: 'Рогатка', dmg: 9, w: 0.12 }, { n: 'Старий пістоль', dmg: 13, w: 0.13 },
  { n: 'Бластер', dmg: 18, w: 0.15 }, { n: 'Плазмомет', dmg: 24, w: 0.16 }, { n: 'Справжній GUN RUN', dmg: 32, w: 0.18 },
];
const GUN_COST = [0, 1, 2, 3, 4, 5];
function stMaxHp() { const c = STORY_CH_OF(stSave().pos); return 20 + c * 5; }

/* ---- запуск із полігону ---- */
const _updateMatchST = updateMatch;
updateMatch = function (dt) {
  _updateMatchST(dt);
  if (!G || G.modeId !== 'training' || G.custom || G.special || G.wild || G.isl || G.storyF || G.storyWorld || G.storyMz || G.storyPzz || G.paused || ST.on) return;
  const p = G.player; if (!p || p.dead) return;
  G.stDoor = G.stDoor || { open: false, near: 0, hint: false };
  const D = G.stDoor;
  if (!D.open) {
    if (dist(p.x, p.y, G.w - 4.5, 1.5) < 1.25) {
      if (!D.hint) { D.hint = true; toast('За цією стіною щось гуде… Постій біля неї', ''); }
      D.near += dt;
      if (D.near > 1.3) {
        D.open = true; G.tiles[1 * G.w + (G.w - 5)] = T_FLOOR; G.mapVer++; G.rubble.push({ x: G.w - 5, y: 1, s: 0.5 });
        burstFx(G.w - 4.5, 1.5, 16, '#b45cff', { smax: 3, life: 0.6 }); Sound.play('break', 0.9); shake(0.4, G.w - 4.5, 1.5);
        G.zones.push({ kind: 'stportal', team: -9, owner: null, x: G.w - 2.5, y: 1.4, r: 0.7, t: 1e9, max: 1e9, heal: 0, dps: 0, tick: 99 });
        setBanner('ТЕЛЕПОРТ?!', 'info', 1.6);
      }
    } else D.near = Math.max(0, D.near - dt);
  } else if (dist(p.x, p.y, G.w - 2.5, 1.4) < 0.8) storyEnter();
};
const _drawWZ_ST = window.drawWildZone;
window.drawWildZone = function (ctx, z, X, Y, ts) {
  if (z.kind === 'stportal') {
    const cx = X(z.x), cy = Y(z.y), t = R.t;
    ctx.save(); ctx.fillStyle = 'rgba(180,92,255,0.25)'; circPath(ctx, cx, cy, ts * 1.1); ctx.fill();
    ctx.lineWidth = ts * 0.08; for (let i = 0; i < 4; i++) { ctx.strokeStyle = i % 2 ? '#7ff0ff' : '#d6a2ff'; ctx.beginPath(); ctx.arc(cx, cy, ts * (0.2 + i * 0.16), t * (3 + i) + i, t * (3 + i) + i + 4); ctx.stroke(); }
    ctx.fillStyle = '#fff'; circPath(ctx, cx, cy, ts * 0.12 + Math.sin(t * 8) * ts * 0.03); ctx.fill(); ctx.restore();
    return true;
  }
  return _drawWZ_ST ? _drawWZ_ST(ctx, z, X, Y, ts) : false;
};

function storyEnter() {
  if (ST.on) return;
  ST.on = true; if (G) G.paused = true; Sound.stopMusic();
  const el = document.createElement('div'); el.id = 'story';
  el.innerHTML = '<canvas id="stCv"></canvas><div id="stUi"></div>';
  document.getElementById('stage').appendChild(el); ST.el = el; ST.cv = el.querySelector('canvas'); ST.ui = el.querySelector('#stUi');
  ST.W = SCALE.W; ST.H = SCALE.H;
  ST.cv.width = Math.round(ST.W * R.k); ST.cv.height = Math.round(ST.H * R.k); ST.cv.style.width = ST.W + 'px'; ST.cv.style.height = ST.H + 'px';
  ST.ctx = ST.cv.getContext('2d');
  stBindInput();
  const sv = stSave();
  ST.script = STORY; ST.step = sv.pos || 0;
  ST.loading = { t: 0, dur: 3.2 };
  ST.last = performance.now(); ST.raf = requestAnimationFrame(stLoop);
}
function storyExit() {
  ST.on = false; cancelAnimationFrame(ST.raf); if (ST.el) ST.el.remove(); ST.el = null; ST.B = null; ST.scene = null;
  saveSoon(); Sound.stopMusic(); if (G) { G.paused = false; if (G.player) { G.player.y = Math.min(G.h - 1.5, G.player.y + 3); G.player.x -= 1; unstick(G.player); } Sound.startMusic('battle'); } else UI.show('lobby');
}
/* ---- керування ---- */
function stBindInput() {
  const cv = ST.cv;
  const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * ST.W, y: (e.clientY - r.top) / r.height * ST.H }; };
  cv.addEventListener('pointerdown', (e) => {
    e.preventDefault(); const p = pos(e);
    if (ST.B && ST.B.phase === 'dodge') {
      if (ST.B.mode === 'blue' && p.x > ST.W * 0.72) { ST.B.jumpReq = true; return; }
      ST.joy = { id: e.pointerId, x0: p.x, y0: p.y, dx: 0, dy: 0 }; return;
    }
    if (ST.B && ST.B.phase === 'aim') { stAimHit(); return; }
    stTap();
  });
  cv.addEventListener('pointermove', (e) => { if (!ST.joy || ST.joy.id !== e.pointerId) return; const p = pos(e); ST.joy.dx = p.x - ST.joy.x0; ST.joy.dy = p.y - ST.joy.y0; });
  const up = (e) => { if (ST.joy && ST.joy.id === e.pointerId) ST.joy = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  ST.kd = (e) => { if (!ST.on) return; ST.keys[e.key.toLowerCase()] = true; if (e.key === ' ' || e.key === 'Enter' || e.key === 'z') { if (ST.B && ST.B.phase === 'aim') stAimHit(); else if (ST.B && ST.B.phase === 'dodge' && ST.B.mode === 'blue') ST.B.jumpReq = true; else if (!ST.B || ST.B.phase === 'text') stTap(); } };
  ST.ku = (e) => { ST.keys[e.key.toLowerCase()] = false; };
  window.addEventListener('keydown', ST.kd); window.addEventListener('keyup', ST.ku);
}
function stDir() {
  let x = 0, y = 0; const k = ST.keys;
  if (k.arrowleft || k.a) x -= 1; if (k.arrowright || k.d) x += 1; if (k.arrowup || k.w) y -= 1; if (k.arrowdown || k.s) y += 1;
  if (ST.joy) { const m = Math.hypot(ST.joy.dx, ST.joy.dy); if (m > 8) { x = ST.joy.dx / Math.max(m, 50); y = ST.joy.dy / Math.max(m, 50); } }
  const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
  return { x, y };
}
/* ---- головний цикл ---- */
function stLoop(now) {
  if (!ST.on) return;
  const dt = Math.min(0.05, (now - ST.last) / 1000); ST.last = now; ST.t += dt;
  const c = ST.ctx; c.setTransform(R.k, 0, 0, R.k, 0, 0);
  if (ST.loading) stDrawLoading(c, dt);
  else {
    if (!ST.scene && !ST.B) stNext();
    stDrawBg(c);
    if (ST.B) stBattle(c, dt);
    else if (ST.scene) stDrawScene(c, dt);
  }
  ST.raf = requestAnimationFrame(stLoop);
}
function stDrawLoading(c, dt) {
  const L = ST.loading; L.t += dt; const W = ST.W, H = ST.H;
  c.fillStyle = '#05030c'; c.fillRect(0, 0, W, H);
  const k = Math.min(1, L.t / L.dur), shown = k > 0.62 && k < 0.8 ? 0.62 : k;
  c.fillStyle = '#fff'; c.font = '900 34px ' + FONT; c.textAlign = 'center'; c.fillText(k > 0.62 && k < 0.8 ? 'ПОМИЛКА?! ЗАВАНТАЖЕННЯ…' : 'ЗАВАНТАЖЕННЯ…', W / 2, H / 2 - 40);
  c.strokeStyle = '#fff'; c.lineWidth = 4; c.strokeRect(W / 2 - 260, H / 2, 520, 34);
  c.fillStyle = k > 0.62 && k < 0.8 ? '#ff2a3c' : '#2fe08f'; c.fillRect(W / 2 - 254, H / 2 + 6, 508 * shown, 22);
  if (Math.random() < 0.1 + k * 0.3) { c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(0, Math.random() * H, W, 3 + Math.random() * 20); }
  c.font = '700 18px ' + FONT; c.fillStyle = '#8a7bd6'; c.fillText(Math.round(shown * 100) + '%  ·  gunrun://' + 'секрет' + '/' + 'правда', W / 2, H / 2 + 70);
  if (L.t >= L.dur) { ST.loading = null; Sound.play('boom'); }
}
/* ---- фони ---- */
const BGS = {
  void: ['#05030c', '#120a26', '#b45cff'], arena: ['#1b3a2a', '#3e7a3a', '#9cff6a'], bin: ['#14101e', '#2a2238', '#8a7bd6'], forest: ['#0d2418', '#1f5a30', '#7dff6a'],
  forge: ['#2a1208', '#6a2a10', '#ff8a1a'], desert: ['#3a2208', '#9a6a2a', '#ffe46b'], snow: ['#0e2238', '#3a6a9a', '#e0f4ff'], sea: ['#041a30', '#0a4a7a', '#38b6ff'],
  bots: ['#2a0a14', '#6a1a2a', '#ff4867'], shep: ['#000000', '#0a0414', '#ff2a3c'], palace: ['#0a0a2a', '#2a2a6a', '#7ff0ff'], core: ['#000000', '#1a001a', '#ffffff'],
};
function stDrawBg(c) {
  const W = ST.W, H = ST.H, P = BGS[ST.bg] || BGS.void, t = ST.t;
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, P[0]); g.addColorStop(1, P[1]); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.globalAlpha = 0.18; c.fillStyle = P[2];
  for (let i = 0; i < 40; i++) { const x = (i * 197.3 + t * (8 + (i % 5) * 4)) % W, y = (i * 113.7 + Math.sin(t + i) * 20) % H, s = 2 + (i % 4); c.fillRect(x, y, s, s); }
  if (ST.bg === 'core' || ST.bg === 'shep') { for (let i = 0; i < 6; i++) { c.fillRect(0, (t * 120 + i * 140) % H, W, 2); } }
  if (ST.bg === 'arena') { c.globalAlpha = 0.25; c.fillStyle = '#88ca62'; for (let x = 0; x < W; x += 80) for (let y = 360; y < H; y += 80) if (((x + y) / 80) % 2) c.fillRect(x, y, 80, 80); }
  c.globalAlpha = 1;
}
/* ---- сценарій ---- */
function stNext() {
  const sv = stSave();
  while (ST.step < ST.script.length) {
    const s = ST.script[ST.step];
    if (s.t === 'bg') { ST.bg = s.v; ST.step++; continue; }
    if (s.t === 'save') { sv.pos = ST.step + 1; saveSoon(); ST.step++; continue; }
    if (s.t === 'flag') { sv.flags[s.k] = s.v == null ? 1 : s.v; ST.step++; continue; }
    if (s.t === 'goto') { ST.step = STORY_LABEL[s.l]; continue; }
    if (s.t === 'if') { const f = sv.flags[s.k]; ST.step = (s.v != null ? f === s.v : !!f) ? STORY_LABEL[s.l] : ST.step + 1; continue; }
    if (s.t === 'label') { ST.step++; continue; }
    if (s.t === 'give') { if (s.parts) sv.parts += s.parts; if (s.bolts) sv.bolts += s.bolts; if (s.pie) sv.pie += s.pie; if (s.can) sv.can += s.can; ST.scene = { kind: 'gift', s, t: 0 }; Sound.play('reward'); return; }
    if (s.t === 'music') { Sound.stopMusic(); if (s.v) Sound.startMusic(s.v); ST.step++; continue; }
    if (s.t === 'fight') { stStartBattle(s.id); return; }
    if (s.t === 'maze') { mazeStart(s.id); return; }
    if (s.t === 'puzzle') { puzzleStart(s.id); return; }
    if (s.t === 'end') { stEnding(s.v); return; }
    ST.scene = { kind: s.t, s, t: 0, chars: 0 }; if (s.t === 'forge') stForgeUi(); if (s.t === 'choice') stChoiceUi(s);
    return;
  }
  storyExit();
}
function stTap() {
  const sc = ST.scene; if (!sc) return;
  if (sc.kind === 'say') { const full = stTxt(sc.s.text); if (sc.chars < full.length) { sc.chars = full.length; return; } }
  if (sc.kind === 'choice' || sc.kind === 'forge') return;
  if (sc.kind === 'title' && sc.t < 1) return;
  ST.scene = null; ST.step++;
}
function stWhoName(who) { if (who === 'bob' && !stSave().flags.bobName) return '???'; return ST_WHO[who] ? stTxt(ST_WHO[who].n) : ''; }
function stTxt(s) { return String(s).replace('{name}', S.name).replace('{gun}', GUNS[stSave().gun].n); }
/* ---- персонажі ---- */
const ST_WHO = {
  me: { n: 'Нуль', look: () => lookOf('klepka', 'base') },
  bob: { n: 'Боб', look: null }, shep: { n: 'Шепотун', look: () => HORROR_LOOK }, smith: { n: 'Коваль Цвях', look: () => ({ type: 'gen', body: '#6a3a1a', skin: '#f2c49c', hair: '#3a2a1a', hs: 1, hat: 1, hatc: '#ff8a1a', wp: 4, wc: '#9aa6bb', belt: '#3a2a1a' }) },
  sys: { n: 'СИСТЕМА', look: null }, nar: { n: '', look: null },
  dummyn: { n: 'Забутий Манекен', look: () => DUMMY_DEF.look },
};
function stDrawBob(c, x, y, s, t, mood) {
  c.save(); c.translate(x + Math.sin(t * 13) * (mood === 'angry' ? 3 : 0), y);
  const gl = Math.sin(t * 2) * 0.03;
  c.fillStyle = '#000'; c.strokeStyle = '#fff'; c.lineWidth = Math.max(2, s * 0.012);
  c.beginPath(); c.moveTo(-s * 0.3, 0); c.quadraticCurveTo(-s * (0.36 + gl), -s * 0.6, -s * 0.18, -s * 0.95); c.quadraticCurveTo(0, -s * 1.12, s * 0.18, -s * 0.95); c.quadraticCurveTo(s * (0.36 - gl), -s * 0.6, s * 0.3, 0);
  for (let i = 0; i < 6; i++) c.lineTo(s * 0.3 - (i + 0.5) * s * 0.1, (i % 2 ? 0 : -s * 0.05) + Math.sin(t * 4 + i) * s * 0.01); c.closePath(); c.fill(); c.stroke();
  const blink = Math.sin(t * 1.3) > 0.97 ? 0.15 : 1, ec = mood === 'angry' ? '#ff2a3c' : mood === 'sad' ? '#7ff0ff' : '#ffffff';
  c.fillStyle = ec; c.shadowColor = ec; c.shadowBlur = s * 0.08;
  c.beginPath(); c.ellipse(-s * 0.08, -s * 0.78, s * 0.035, s * 0.05 * blink, 0, 0, TAU); c.ellipse(s * 0.08, -s * 0.78, s * 0.035, s * 0.05 * blink, 0, 0, TAU); c.fill();
  c.shadowBlur = 0;
  if (mood === 'sad') { c.fillStyle = '#7ff0ff'; c.fillRect(-s * 0.09, -s * 0.72, s * 0.015, s * (0.05 + (t % 1) * 0.1)); }
  if (Math.random() < 0.04) { c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(-s * 0.4, -s * Math.random(), s * 0.8, 2); }
  c.restore();
}
function stDrawWho(c, who, x, y, s, mood) {
  if (who === 'bob') { stDrawBob(c, x, y, s, ST.t, mood); return; }
  const W = ST_WHO[who]; if (!W || !W.look) return;
  try { _drawChar2D(c, W.look(), x, y, s, { t: ST.t, aim: Math.PI / 2, noShadow: true, flat: true }); } catch (e) { /* */ }
}
function stWrap(c, text, maxW) {
  const words = text.split(' '), lines = []; let cur = '';
  for (const w of words) { const t2 = cur ? cur + ' ' + w : w; if (c.measureText(t2).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t2; }
  if (cur) lines.push(cur); return lines;
}
function stDrawScene(c, dt) {
  const sc = ST.scene, s = sc.s, W = ST.W, H = ST.H; sc.t += dt;
  if (sc.kind === 'title') {
    const a = Math.min(1, sc.t / 0.6); c.globalAlpha = a; c.fillStyle = '#fff'; c.textAlign = 'center';
    c.font = '700 26px ' + FONT; c.fillText(stTxt(s.sub || ''), W / 2, H / 2 - 50);
    c.font = '900 60px ' + FONT; c.fillText(stTxt(s.text), W / 2, H / 2 + 20);
    c.font = '600 18px ' + FONT; c.globalAlpha = a * (0.5 + Math.sin(ST.t * 3) * 0.3); c.fillText('торкнись, щоб продовжити', W / 2, H - 60); c.globalAlpha = 1;
    return;
  }
  if (sc.kind === 'gift') {
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '900 44px ' + FONT; c.fillText('ОТРИМАНО', W / 2, H / 2 - 60);
    const g = s, parts = [];
    if (g.parts) parts.push('⚙️ ' + g.parts + ' ' + 'деталей зброї'); if (g.bolts) parts.push('🔩 ' + g.bolts + ' ' + 'болтів'); if (g.pie) parts.push('🥧 ' + 'Пиріжок'); if (g.can) parts.push('🥤 ' + 'Енергетик');
    c.font = '800 30px ' + FONT; parts.forEach((p, i) => c.fillText(p, W / 2, H / 2 + i * 44));
    c.font = '600 18px ' + FONT; c.fillText('торкнись, щоб продовжити', W / 2, H - 60);
    return;
  }
  if (sc.kind === 'forge') { stDrawForge(c); return; }
  /* хто на сцені */
  const who = s.who || 'nar';
  if (s.show !== false) {
    const big = s.who === 'bob' ? 380 : 300;
    if (who !== 'nar' && who !== 'sys') stDrawWho(c, who, W / 2, H * 0.62, big, s.mood);
    if (s.with) stDrawWho(c, s.with, W / 2 - 360, H * 0.62, 240, s.wmood);
  }
  /* діалогове вікно */
  const bx = 60, by = H - 230, bw = W - 120, bh = 190;
  c.fillStyle = '#000'; c.fillRect(bx, by, bw, bh); c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeRect(bx, by, bw, bh);
  const full = stTxt(s.text);
  if (sc.chars < full.length) { const before = Math.floor(sc.chars); sc.chars = Math.min(full.length, sc.chars + dt * (who === 'bob' ? 32 : 42)); if (Math.floor(sc.chars) > before && Math.floor(sc.chars) % 2 === 0 && full[before] !== ' ') { try { Sound.tone(who === 'bob' ? 140 : who === 'shep' ? 90 : who === 'sys' ? 900 : 520, 0.03, { type: 'square', vol: 0.05 }); } catch (e) { /* */ } } }
  const name = stWhoName(who);
  c.textAlign = 'left'; c.fillStyle = who === 'bob' ? '#ff6a7a' : who === 'shep' ? '#ff2a3c' : who === 'sys' ? '#7ff0ff' : '#ffe46b'; c.font = '900 24px ' + FONT;
  if (name) c.fillText(name, bx + 26, by + 38);
  c.fillStyle = '#fff'; c.font = (who === 'sys' ? '700 26px monospace' : '700 28px ' + FONT);
  const lines = stWrap(c, full.slice(0, Math.floor(sc.chars)), bw - 60);
  lines.slice(0, 4).forEach((l, i) => c.fillText(l, bx + 26, by + (name ? 76 : 50) + i * 36));
  if (sc.chars >= full.length && Math.sin(ST.t * 6) > 0) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(bx + bw - 40, by + bh - 30); c.lineTo(bx + bw - 24, by + bh - 30); c.lineTo(bx + bw - 32, by + bh - 20); c.fill(); }
}
function stChoiceUi(s) {
  ST.ui.innerHTML = '<div class="st-choice">' + s.opts.map((o, i) => '<button class="btn yellow" data-sti="' + i + '"><span class="lbl o2 fit">' + stTxt(o.l) + '</span></button>').join('') + '</div>';
  fitAll(ST.ui);
  ST.ui.querySelectorAll('[data-sti]').forEach((b) => b.addEventListener('pointerdown', (e) => {
    e.preventDefault(); e.stopPropagation(); const o = s.opts[+b.dataset.sti]; ST.ui.innerHTML = ''; ST.scene = null; Sound.play('click');
    if (o.flag) stSave().flags[o.flag] = 1;
    ST.step = o.go ? STORY_LABEL[o.go] : ST.step + 1;
  }));
}
/* ---- кузня ---- */
function stForgeUi() {
  const sv = stSave(), g = sv.gun, nx = GUNS[g + 1], cost = GUN_COST[g + 1];
  const btn = (txt, id, ok, c) => '<button class="btn ' + (ok ? c || 'green' : 'dark') + '" data-stf="' + id + '"' + (ok ? '' : ' disabled') + '><span class="lbl o2 fit">' + txt + '</span></button>';
  ST.ui.innerHTML = '<div class="st-forge">' +
    (nx ? btn('⚒️ ' + nx.n + ' · ⚙️' + cost, 'up', sv.parts >= cost, 'yellow') : '') +
    btn('🥧 ' + 'Пиріжок' + ' · 🔩10', 'pie', sv.bolts >= 10) + btn('🥤 ' + 'Енергетик' + ' · 🔩25', 'can', sv.bolts >= 25) + btn('Далі ▶', 'go', true, 'blue') + '</div>';
  fitAll(ST.ui);
  ST.ui.querySelectorAll('[data-stf]').forEach((b) => b.addEventListener('pointerdown', (e) => {
    e.preventDefault(); e.stopPropagation(); if (b.disabled) return;
    const id = b.dataset.stf;
    if (id === 'up') { sv.parts -= GUN_COST[sv.gun + 1]; sv.gun++; Sound.play('upgrade'); }
    else if (id === 'pie') { sv.bolts -= 10; sv.pie++; Sound.play('reward'); }
    else if (id === 'can') { sv.bolts -= 25; sv.can++; Sound.play('reward'); }
    else { ST.ui.innerHTML = ''; ST.scene = null; ST.step++; saveSoon(); return; }
    saveSoon(); stForgeUi();
  }));
}
function stDrawForge(c) {
  const sv = stSave(), W = ST.W, G0 = GUNS[sv.gun];
  stDrawWho(c, 'smith', W / 2 - 330, 470, 260);
  c.fillStyle = 'rgba(0,0,0,0.7)'; c.fillRect(W / 2 - 120, 90, 520, 300); c.strokeStyle = '#ff8a1a'; c.lineWidth = 5; c.strokeRect(W / 2 - 120, 90, 520, 300);
  c.fillStyle = '#ffe46b'; c.textAlign = 'left'; c.font = '900 34px ' + FONT; c.fillText('КУЗНЯ ЦВЯХА', W / 2 - 96, 140);
  c.fillStyle = '#fff'; c.font = '700 24px ' + FONT;
  c.fillText('🔫 ' + G0.n + ' · ' + 'шкода' + ' ' + G0.dmg, W / 2 - 96, 190);
  c.fillText('⚙️ ' + 'Деталі:' + ' ' + sv.parts + '    🔩 ' + 'Болти:' + ' ' + sv.bolts, W / 2 - 96, 232);
  c.fillText('🥧 ' + sv.pie + '    🥤 ' + sv.can + '    ❤️ ' + stMaxHp(), W / 2 - 96, 274);
  c.font = '600 20px ' + FONT; c.fillStyle = '#ffcf9a';
  c.fillText(GUNS[sv.gun + 1] ? 'Принеси деталі — зроблю пушку краще.' : 'Краще за цю пушку вже нічого нема.', W / 2 - 96, 330);
}

/* ===================== БІЙ У СТИЛІ «КУЛІ В РАМЦІ» ===================== */
function stStartBattle(id) {
  const E = FOES[id]; const sv = stSave();
  ST.B = { id, E, hp: E.hp, max: E.hp, spare: 0, turn: 0, phase: 'text', php: stMaxHp(), pmax: stMaxHp(), text: stTxt(E.intro), chars: 0, bul: [], soul: { x: 0, y: 0, vy: 0, inv: 0, shield: 0, ground: false }, box: { x: 0, y: 0, w: 280, h: 200, tw: 280, th: 200 }, mode: 'red', shots: [], dmgPops: [], shake: 0, gun: GUNS[sv.gun] };
  ST.B.after = 'menu';
  Sound.stopMusic(); Sound.startMusic('battle');
}
function stBattleMenu() {
  const B = ST.B; B.phase = 'menu';
  const b = (lab, id, c) => '<button class="btn ' + c + '" data-stb="' + id + '"><span class="lbl o2 fit">' + lab + '</span></button>';
  ST.ui.innerHTML = '<div class="st-menu">' + b('🔫 ' + 'БИТИ', 'fight', 'red') + b('💬 ' + 'ДІЯ', 'act', 'yellow') + b('🎒 ' + 'РЕЧІ', 'item', 'blue') + b('🕊️ ' + 'ПОЩАДА', 'mercy', B.spare >= B.E.spareNeed ? 'green' : 'dark') + '</div>';
  fitAll(ST.ui); stUiBind(stMenuPick);
}
function stUiBind(fn) { ST.ui.querySelectorAll('[data-stb]').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (b.disabled) return; Sound.play('click'); fn(b.dataset.stb); })); }
function stMenuPick(id) {
  const B = ST.B, sv = stSave();
  if (id === 'fight') { ST.ui.innerHTML = ''; B.phase = 'aim'; B.aim = { x: 0, dir: 1, sp: 1.15 + B.turn * 0.03 }; return; }
  if (id === 'act') {
    const b = (lab, i) => '<button class="btn yellow" data-stb="' + i + '"><span class="lbl o2 fit">' + stTxt(lab) + '</span></button>';
    ST.ui.innerHTML = '<div class="st-menu">' + B.E.acts.map((a, i) => b(a.n, i)).join('') + '<button class="btn dark" data-stb="back"><span class="lbl o2 fit">◀</span></button></div>'; fitAll(ST.ui);
    stUiBind((k) => { if (k === 'back') { stBattleMenu(); return; } const a = B.E.acts[+k]; B.spare += a.sp || 0; if (a.heal) B.php = Math.min(B.pmax, B.php + a.heal); if (a.weak) B.E.weakT = 2; stSay(stTxt(a.txt) + (B.spare >= B.E.spareNeed ? ' ' + '(Тепер можна пощадити.)' : '')); });
    return;
  }
  if (id === 'item') {
    const b = (lab, i, ok) => '<button class="btn ' + (ok ? 'blue' : 'dark') + '" data-stb="' + i + '"' + (ok ? '' : ' disabled') + '><span class="lbl o2 fit">' + lab + '</span></button>';
    ST.ui.innerHTML = '<div class="st-menu">' + b('🥧 ' + 'Пиріжок' + ' ×' + sv.pie + ' (+12)', 'pie', sv.pie > 0) + b('🥤 ' + 'Енергетик' + ' ×' + sv.can + ' (+25)', 'can', sv.can > 0) + '<button class="btn dark" data-stb="back"><span class="lbl o2 fit">◀</span></button></div>'; fitAll(ST.ui);
    stUiBind((k) => { if (k === 'back') { stBattleMenu(); return; } if (k === 'pie') { sv.pie--; B.php = Math.min(B.pmax, B.php + 12); } else { sv.can--; B.php = Math.min(B.pmax, B.php + 25); } Sound.play('bloom'); stSay('Смачно! Здоров’я відновлено.'); });
    return;
  }
  if (id === 'mercy') {
    if (B.spare >= B.E.spareNeed) { ST.ui.innerHTML = ''; B.spared = true; stWin(true); }
    else stSay(stTxt(B.E.noSpare || 'Схоже, це ще не кінець.'));
  }
}
function stSay(t, then) { const B = ST.B; ST.ui.innerHTML = ''; B.phase = 'text'; B.text = t; B.chars = 0; B.after = then || 'enemy'; }
function stAimHit() {
  const B = ST.B; if (!B.aim) return;
  const off = Math.abs(B.aim.x - 0.5), w = B.gun.w;
  const mult = off < w * 0.35 ? 2 : off < w ? 1.4 : Math.max(0.25, 1 - off * 1.6);
  let dmg = Math.round(B.gun.dmg * mult * (B.E.weakT ? 1.5 : 1) * (0.9 + Math.random() * 0.2));
  if (B.E.def) dmg = Math.max(1, dmg - B.E.def);
  if (B.E.shieldUntil && B.spare < B.E.shieldUntil) dmg = Math.max(1, Math.round(dmg * 0.25));
  B.hp = Math.max(0, B.hp - dmg); B.shake = 0.4; B.aim = null; B.dmgPops.push({ v: dmg, t: 0, crit: mult >= 2 });
  B.E.weakT = 0; Sound.play(mult >= 2 ? 'super' : 'hit');
  if (B.hp <= 0) { setTimeout(() => stWin(false), 700); B.phase = 'wait'; return; }
  B.phase = 'wait'; setTimeout(() => { if (ST.B === B) stEnemyTurn(); }, 650);
}
function stEnemyTurn() {
  const B = ST.B, E = B.E;
  let pool = E.turns; if (E.phases) { const k = B.hp / B.max; const ph = E.phases.find((p) => k <= p.at) || null; if (ph) { pool = ph.turns; if (B.phaseShown !== ph.at) { B.phaseShown = ph.at; if (ph.say) { stSay(stTxt(ph.say), 'enemyGo'); return; } } } }
  B.cur = pool[B.turn % pool.length]; B.turn++;
  stDodgeStart();
}
function stDodgeStart() {
  const B = ST.B, T = B.cur;
  B.phase = 'dodge'; B.bul = []; B.shots = []; B.tt = 0; B.mode = T.mode || 'red';
  B.box.tw = (T.box && T.box[0]) || 280; B.box.th = (T.box && T.box[1]) || 200;
  B.soul = { x: 0, y: B.mode === 'blue' ? 1 : 0, vy: 0, inv: 0.5, shield: 0, ground: false, fire: 0 };
  B.dur = T.dur || 7; B.em = (T.p || []).map(([k, o]) => ({ k, o: o || {}, acc: 0, a: Math.random() * TAU, n: 0 }));
  B.say = T.say ? stTxt(T.say) : ''; B.sayT = 2.4;
  B.targets = 0;
}
function stWin(spared) {
  const B = ST.B, E = B.E, sv = stSave();
  B.phase = 'done'; ST.ui.innerHTML = '';
  if (E.boltsWin) sv.bolts += E.boltsWin; if (E.partsWin) sv.parts += E.partsWin; if (spared && E.spareBonus) sv.bolts += E.spareBonus;
  sv.flags['beat_' + B.id] = spared ? 'spare' : 'fight';
  if (spared) sv.flags.spares = (sv.flags.spares || 0) + 1; else sv.flags.kills = (sv.flags.kills || 0) + 1;
  Sound.stopMusic(); Sound.play('win');
  B.endText = (spared ? stTxt(E.spareTxt || 'Ти пощадив суперника.') : stTxt(E.winTxt || 'Перемога!')) + '  ' + '+🔩' + ((E.boltsWin || 0) + (spared && E.spareBonus ? E.spareBonus : 0)) + (E.partsWin ? '  +⚙️' + E.partsWin : '');
  B.phase = 'text'; B.text = B.endText; B.chars = 0; B.after = 'leave';
  sv.pos = ST.step + 1; saveSoon();
}
function stLose() {
  const B = ST.B; B.phase = 'lost'; Sound.stopMusic(); Sound.play('lose'); stSave().deaths++;
  ST.ui.innerHTML = '<div class="st-menu"><button class="btn green" data-stb="retry"><span class="lbl o2 fit">' + 'Ще раз' + '</span></button><button class="btn dark" data-stb="quit"><span class="lbl o2 fit">' + 'Вийти з сюжету' + '</span></button></div>'; fitAll(ST.ui);
  stUiBind((k) => { if (k === 'retry') { const id = B.id; ST.B = null; stStartBattle(id); } else storyExit(); });
}
/* ---- оновлення й малювання бою ---- */
function stBattle(c, dt) {
  const B = ST.B, W = ST.W, H = ST.H, E = B.E;
  /* рамка плавно міняє розмір */
  B.box.w += (B.box.tw - B.box.w) * Math.min(1, dt * 6); B.box.h += (B.box.th - B.box.h) * Math.min(1, dt * 6);
  const bx = W / 2 - B.box.w / 2, by = 390 - B.box.h / 2 + 40, bw = B.box.w, bh = B.box.h;
  /* суперник */
  const sh = B.shake > 0 ? (Math.random() - 0.5) * 18 * B.shake : 0; B.shake = Math.max(0, B.shake - dt);
  c.save(); c.translate(sh, 0);
  if (E.draw === 'bob') stDrawBob(c, W / 2, 305, 250, ST.t, B.hp / B.max < 0.4 ? 'angry' : '');
  else { try { _drawChar2D(c, E.look(), W / 2, 300 + Math.sin(ST.t * 2) * 6, E.size || 200, { t: ST.t, aim: Math.PI / 2, noShadow: true, flat: true }); } catch (e) { /* */ } }
  c.restore();
  /* смужка здоров’я суперника */
  const nx = 40 + (SCALE.W - 1280) / 2 * 0 + 20; c.fillStyle = '#fff'; c.textAlign = 'left'; c.font = '900 26px ' + FONT; c.fillText(stTxt(E.name), nx, 44);
  c.fillStyle = '#3a0a14'; c.fillRect(nx, 56, 300, 16); c.fillStyle = '#2fe08f'; c.fillRect(nx, 56, 300 * (B.hp / B.max), 16); c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(nx, 56, 300, 16);
  if (E.spareNeed < 99) { c.fillStyle = '#ffe46b'; c.font = '800 18px ' + FONT; c.fillText('🕊️ ' + 'пощада' + ' ' + Math.min(B.spare, E.spareNeed) + '/' + E.spareNeed, nx, 98); }
  for (const p of B.dmgPops) { p.t += dt; c.globalAlpha = Math.max(0, 1 - p.t); c.fillStyle = p.crit ? '#ffe46b' : '#ff4867'; c.font = '900 ' + (p.crit ? 48 : 38) + 'px ' + FONT; c.fillText((p.crit ? '!' : '') + p.v, W / 2 + 140, 200 - p.t * 60); c.globalAlpha = 1; }
  B.dmgPops = B.dmgPops.filter((p) => p.t < 1);
  /* рамка */
  c.lineWidth = 5; c.strokeStyle = '#fff'; c.fillStyle = '#000'; c.fillRect(bx, by, bw, bh); c.strokeRect(bx, by, bw, bh);
  /* здоров’я гравця */
  c.textAlign = 'left'; c.font = '900 22px ' + FONT; c.fillStyle = '#fff'; c.fillText(stTxt('{name}') + '  ' + 'ЖИТТЯ', W / 2 - 300, by + bh + 38);
  c.fillStyle = '#5a0a14'; c.fillRect(W / 2 - 80, by + bh + 20, 160, 24); c.fillStyle = '#ffe46b'; c.fillRect(W / 2 - 80, by + bh + 20, 160 * Math.max(0, B.php) / B.pmax, 24);
  c.fillStyle = '#fff'; c.fillText(Math.ceil(Math.max(0, B.php)) + ' / ' + B.pmax, W / 2 + 96, by + bh + 38);
  if (B.phase === 'text' || B.phase === 'menu' || B.phase === 'wait') {
    const txt = B.phase === 'menu' ? stTxt(E.idle ? E.idle[B.turn % E.idle.length] : '* ' + E.name) : B.text;
    if (B.phase === 'text') { B.chars = Math.min(txt.length, (B.chars || 0) + dt * 45); }
    const shown = B.phase === 'text' ? txt.slice(0, Math.floor(B.chars)) : txt;
    c.fillStyle = '#fff'; c.font = '700 24px ' + FONT; stWrap(c, shown, bw - 40).slice(0, 5).forEach((l, i) => c.fillText(l, bx + 20, by + 40 + i * 32));
    if (B.phase === 'text' && B.chars >= txt.length && !B.textWait) { B.textWait = true; setTimeout(() => { if (ST.B !== B) return; B.textWait = false; if (B.after === 'leave') { ST.B = null; ST.step++; ST.ui.innerHTML = ''; return; } if (B.after === 'enemyGo') { stDodgeStartFromPhase(); return; } if (B.after === 'menu') { stBattleMenu(); return; } if (B.hp <= 0) return; stEnemyTurn(); }, B.after === 'leave' ? 1800 : 1100); }
  }
  if (B.phase === 'aim') {
    const A = B.aim; A.x += A.dir * A.sp * dt; if (A.x > 1) { A.x = 1; A.dir = -1; } if (A.x < 0) { A.x = 0; A.dir = 1; }
    const cx = bx + bw * 0.5, w = B.gun.w * bw;
    c.fillStyle = '#163a2a'; c.fillRect(bx + 10, by + 20, bw - 20, bh - 40);
    c.fillStyle = '#2fe08f'; c.fillRect(cx - w, by + 20, w * 2, bh - 40); c.fillStyle = '#ffe46b'; c.fillRect(cx - w * 0.35, by + 20, w * 0.7, bh - 40);
    c.fillStyle = '#fff'; c.fillRect(bx + 10 + (bw - 20) * A.x - 4, by + 10, 8, bh - 20);
    c.textAlign = 'center'; c.font = '800 18px ' + FONT; c.fillText('ТИСНИ, коли смужка в центрі!', W / 2, by - 12);
  }
  if (B.phase === 'dodge') stDodge(c, dt, bx, by, bw, bh);
}
function stDodgeStartFromPhase() { const B = ST.B, E = B.E; const k = B.hp / B.max; const ph = E.phases.find((p) => k <= p.at); B.cur = ph.turns[B.turn % ph.turns.length]; B.turn++; stDodgeStart(); }
function stHurt(d) {
  const B = ST.B, s = B.soul; if (s.inv > 0 || B.phase !== 'dodge') return;
  B.php -= d; s.inv = 0.9; B.shake = 0.25; Sound.play('hit'); vibrate(30);
  if (B.php <= 0) { B.php = 0; stLose(); }
}
function stDodge(c, dt, bx, by, bw, bh) {
  const B = ST.B, s = B.soul, T = B.cur; B.tt += dt;
  const hw = bw / 2, hh = bh / 2, cx = bx + hw, cy = by + hh, SR = 9;
  /* рух душі */
  const d = stDir(), sp = T.slow ? 150 : 230;
  if (B.mode === 'red' || B.mode === 'yellow') { s.x += d.x * sp * dt; s.y += d.y * sp * dt; }
  else if (B.mode === 'blue') {
    s.x += d.x * sp * dt; s.vy += 900 * dt;
    if ((B.jumpReq || d.y < -0.5 || ST.keys.arrowup || ST.keys.w) && s.ground) { s.vy = -430; s.ground = false; }
    B.jumpReq = false; s.y += s.vy * dt;
  } else if (B.mode === 'green') { s.x = 0; s.y = 0; if (Math.abs(d.x) > 0.4 || Math.abs(d.y) > 0.4) s.shield = Math.abs(d.x) > Math.abs(d.y) ? (d.x > 0 ? 0 : 2) : (d.y > 0 ? 1 : 3); }
  s.x = clamp(s.x, -hw + SR + 4, hw - SR - 4);
  if (s.y > hh - SR - 4) { s.y = hh - SR - 4; s.vy = 0; s.ground = true; } else if (B.mode === 'blue') s.ground = false;
  s.y = Math.max(-hh + SR + 4, s.y);
  s.inv = Math.max(0, s.inv - dt);
  /* стрільба в жовтому режимі */
  if (B.mode === 'yellow') { s.fire -= dt; if (s.fire <= 0) { s.fire = 0.22; B.shots.push({ x: s.x, y: s.y - 12 }); Sound.play('pew', 0.15); } }
  for (const p of B.shots) p.y -= 520 * dt; B.shots = B.shots.filter((p) => p.y > -hh - 20);
  /* генератори атак */
  if (B.tt < B.dur - 0.6) for (const e of B.em) stPattern(e, dt, hw, hh, s);
  /* кулі */
  const sxw = cx + s.x, syw = cy + s.y;
  for (const b of B.bul) {
    b.age = (b.age || 0) + dt;
    if (b.k === 'laser') { b.life -= dt; continue; }
    if (b.home) { const a = Math.atan2(s.y - b.y, s.x - b.x), v = Math.hypot(b.vx, b.vy); const cur = Math.atan2(b.vy, b.vx); const na = cur + clamp(Math.atan2(Math.sin(a - cur), Math.cos(a - cur)), -b.home * dt, b.home * dt); b.vx = Math.cos(na) * v; b.vy = Math.sin(na) * v; }
    if (b.grav) b.vy += b.grav * dt;
    if (b.blink) { b.bt = (b.bt || 0) + dt; if (b.bt > b.blink) { b.bt = 0; b.x += b.vx * 0.35; b.y += b.vy * 0.35; } }
    else { b.x += b.vx * dt; b.y += b.vy * dt; }
    if (b.k === 'bomb') { b.fuse -= dt; if (b.fuse <= 0) { b.dead = true; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + (b.diag ? Math.PI / 4 : 0); B.bul.push({ k: 'orb', x: b.x, y: b.y, vx: Math.cos(a) * 200, vy: Math.sin(a) * 200, r: 7, col: '#ff8a1a' }); } Sound.play('boom', 0.3); } }
    if (b.life != null) { b.life -= dt; if (b.life <= 0) b.dead = true; }
    if (Math.abs(b.x) > hw + 120 || Math.abs(b.y) > hh + 120) b.dead = true;
    /* стріли в зеленому режимі */
    if (b.k === 'arrow') { const dd = Math.hypot(b.x, b.y); if (dd < 30) { const dir = b.dir; b.dead = true; if (s.shield === dir) { Sound.play('click'); } else stHurt(b.dmg || B.E.atk); } continue; }
    if (b.k === 'drone') { for (const p of B.shots) if (Math.abs(p.x - b.x) < 22 && Math.abs(p.y - b.y) < 18) { p.y = -9999; b.hp--; if (b.hp <= 0) { b.dead = true; B.targets++; B.hp = Math.max(1, B.hp - Math.round(B.gun.dmg * 0.6)); B.dmgPops.push({ v: Math.round(B.gun.dmg * 0.6), t: 0 }); Sound.play('break', 0.4); } } }
  }
  /* влучання */
  for (const b of B.bul) {
    if (b.dead || b.k === 'arrow') continue;
    if (b.k === 'laser') { if (b.life > b.warn) continue; const on = b.dirx ? Math.abs(s.y - b.pos) < b.wid / 2 + SR - 3 : Math.abs(s.x - b.pos) < b.wid / 2 + SR - 3; if (on) stHurt(b.dmg || B.E.atk); continue; }
    if (b.k === 'bar') { if (Math.abs(s.x - b.x) < b.w / 2 + SR - 2 && s.y > b.y - b.h / 2 - SR + 2 && s.y < b.y + b.h / 2 + SR - 2) { if (b.blue && Math.hypot(d.x, d.y) < 0.1 && B.mode !== 'blue') continue; stHurt(b.dmg || B.E.atk); } continue; }
    if (b.k === 'drone') { if (Math.hypot(s.x - b.x, s.y - b.y) < 22) stHurt(B.E.atk); continue; }
    if (Math.hypot(s.x - b.x, s.y - b.y) < (b.r || 7) + SR - 3) { stHurt(b.dmg || B.E.atk); if (!b.pierce) b.dead = true; }
  }
  B.bul = B.bul.filter((b) => !b.dead);
  /* малювання всередині рамки */
  c.save(); c.beginPath(); c.rect(bx + 3, by + 3, bw - 6, bh - 6); c.clip(); c.translate(cx, cy);
  for (const b of B.bul) {
    c.fillStyle = b.col || '#fff';
    if (b.k === 'laser') {
      const warn = b.life > b.warn; c.globalAlpha = warn ? 0.35 + Math.sin(b.age * 30) * 0.2 : 1; c.fillStyle = warn ? '#ff4867' : '#ffffff';
      const w2 = warn ? 3 : b.wid; if (b.dirx) c.fillRect(-hw, b.pos - w2 / 2, bw, w2); else c.fillRect(b.pos - w2 / 2, -hh, w2, bh); c.globalAlpha = 1; continue;
    }
    if (b.k === 'bar') { c.fillRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h); continue; }
    if (b.k === 'arrow') { c.save(); c.translate(b.x, b.y); c.rotate(Math.atan2(-b.y, -b.x)); c.fillStyle = b.col || '#ffe46b'; c.beginPath(); c.moveTo(12, 0); c.lineTo(-10, -8); c.lineTo(-6, 0); c.lineTo(-10, 8); c.closePath(); c.fill(); c.restore(); continue; }
    if (b.k === 'bomb') { c.fillStyle = b.fuse < 0.4 && Math.sin(b.age * 40) > 0 ? '#fff' : '#ff8a1a'; circPath(c, b.x, b.y, 11); c.fill(); continue; }
    if (b.k === 'drone') { c.fillStyle = '#ff4867'; c.fillRect(b.x - 20, b.y - 12, 40, 24); c.fillStyle = '#fff'; c.fillRect(b.x - 6, b.y - 4, 12, 8); continue; }
    circPath(c, b.x, b.y, b.r || 7); c.fill();
  }
  for (const p of B.shots) { c.fillStyle = '#ffe46b'; c.fillRect(p.x - 3, p.y - 10, 6, 14); }
  /* душа */
  if (!(s.inv > 0 && Math.sin(s.inv * 40) > 0)) stHeart(c, s.x, s.y, B.mode === 'blue' ? '#38b6ff' : B.mode === 'green' ? '#2fe08f' : B.mode === 'yellow' ? '#ffe46b' : '#ff2a3c');
  if (B.mode === 'green') { const a = [0, Math.PI / 2, Math.PI, -Math.PI / 2][s.shield]; c.strokeStyle = '#2fe08f'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 26, a - 0.7, a + 0.7); c.stroke(); c.strokeStyle = 'rgba(47,224,143,0.25)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 26, 0, TAU); c.stroke(); }
  if (T.dark) { const g = c.createRadialGradient(s.x, s.y, 30, s.x, s.y, T.dark); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.97)'); c.fillStyle = g; c.fillRect(-hw, -hh, bw, bh); }
  c.restore();
  if (B.say && B.sayT > 0) { B.sayT -= dt; c.fillStyle = '#fff'; c.font = '800 20px ' + FONT; c.textAlign = 'left'; const lines = stWrap(c, B.say, 300); const sx = ST.W / 2 + 140, sy = 150; c.fillRect(sx - 12, sy - 30, 324, lines.length * 26 + 24); c.fillStyle = '#000'; lines.forEach((l, i) => c.fillText(l, sx, sy + i * 26)); }
  if (B.mode === 'blue') { c.fillStyle = 'rgba(56,182,255,0.25)'; c.fillRect(ST.W * 0.72, 0, ST.W * 0.28, ST.H); c.fillStyle = '#9fd6ff'; c.font = '900 26px ' + FONT; c.textAlign = 'center'; c.fillText('⬆ ' + 'СТРИБОК', ST.W * 0.86, ST.H - 60); }
  if (B.mode === 'green') { c.fillStyle = '#2fe08f'; c.font = '800 18px ' + FONT; c.textAlign = 'center'; c.fillText('Тягни в бік стріли — закрийся щитом', ST.W / 2, by - 12); }
  if (B.mode === 'yellow') { c.fillStyle = '#ffe46b'; c.font = '800 18px ' + FONT; c.textAlign = 'center'; c.fillText('Пушка стріляє сама — збивай червоні дрони!', ST.W / 2, by - 12); }
  if (ST.joy) { c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 3; circPath(c, ST.joy.x0, ST.joy.y0, 50); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.3)'; circPath(c, ST.joy.x0 + clamp(ST.joy.dx, -50, 50), ST.joy.y0 + clamp(ST.joy.dy, -50, 50), 22); c.fill(); }
  if (B.tt >= B.dur && B.phase === 'dodge') { B.bul = []; B.box.tw = 280; B.box.th = 200; if (B.hp <= 0) { stWin(false); return; } B.phase = 'text'; B.text = stTxt(B.E.idle ? B.E.idle[B.turn % B.E.idle.length] : '…'); B.chars = 0; B.after = 'menu'; }
}
function stHeart(c, x, y, col) {
  c.save(); c.translate(x, y); c.fillStyle = col; c.beginPath(); c.moveTo(0, 8); c.bezierCurveTo(-12, -2, -10, -11, -4.5, -10); c.bezierCurveTo(-1.5, -9.5, 0, -7, 0, -5); c.bezierCurveTo(0, -7, 1.5, -9.5, 4.5, -10); c.bezierCurveTo(10, -11, 12, -2, 0, 8); c.fill(); c.restore();
}
/* ---- бібліотека атак ---- */
function stPattern(e, dt, hw, hh, s) {
  const B = ST.B, o = e.o, k = e.k; e.acc += dt; const rate = o.rate || 4, sp = o.sp || 170, col = o.col;
  const every = (n) => { if (e.acc >= 1 / n) { e.acc -= 1 / n; return true; } return false; };
  const push = (b) => B.bul.push(Object.assign({ k: 'orb', r: 7, col: col || '#fff' }, b));
  if (k === 'rain') { while (every(rate)) push({ x: (Math.random() * 2 - 1) * hw, y: -hh - 10, vx: (o.wind || 0), vy: sp }); }
  else if (k === 'sides') { while (every(rate)) { const L = Math.random() < 0.5; push({ x: L ? -hw - 10 : hw + 10, y: (Math.random() * 2 - 1) * hh, vx: L ? sp : -sp, vy: 0 }); } }
  else if (k === 'aimed') { while (every(rate)) { const a = Math.random() * TAU, x = Math.cos(a) * (hw + 30), y = Math.sin(a) * (hh + 30), an = Math.atan2(s.y - y, s.x - x); push({ x, y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, r: o.r || 7 }); } }
  else if (k === 'ring') { while (every(rate)) { const n = o.n || 10, ox = (Math.random() * 2 - 1) * hw * 0.6, oy = -hh * 0.7, off = Math.random() * TAU; for (let i = 0; i < n; i++) { const a = off + i * TAU / n; push({ x: ox, y: oy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp }); } } }
  else if (k === 'spiral') { e.a += dt * (o.spin || 3); while (every(rate)) { for (let j = 0; j < (o.arms || 2); j++) { const a = e.a + j * TAU / (o.arms || 2); push({ x: 0, y: o.cy || -hh * 0.6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 6 }); } } }
  else if (k === 'bars') { while (every(rate)) { const L = (e.n++ % 2 === 0) !== !!o.flip; const gap = o.gap || 70, gy = (Math.random() * 2 - 1) * (hh - gap); const h1 = gy - gap / 2 + hh, h2 = hh - (gy + gap / 2); B.bul.push({ k: 'bar', x: L ? -hw - 10 : hw + 10, y: -hh + h1 / 2, w: 14, h: h1, vx: L ? sp : -sp, vy: 0, col: col || '#fff' }, { k: 'bar', x: L ? -hw - 10 : hw + 10, y: hh - h2 / 2, w: 14, h: h2, vx: L ? sp : -sp, vy: 0, col: col || '#fff' }); } }
  else if (k === 'low') { while (every(rate)) { const L = Math.random() < 0.5, h = o.h || 34 + Math.random() * 30; B.bul.push({ k: 'bar', x: L ? -hw - 10 : hw + 10, y: hh - h / 2, w: 16, h, vx: (L ? 1 : -1) * sp, vy: 0, col: col || '#9fd6ff' }); } }
  else if (k === 'laser') { while (every(rate)) { const dirx = o.dir ? o.dir === 'h' : Math.random() < 0.5; const lim = dirx ? hh : hw; const pos = o.aim ? (dirx ? s.y : s.x) : (Math.random() * 2 - 1) * (lim - 20); B.bul.push({ k: 'laser', dirx, pos, wid: o.wid || 26, life: (o.warn || 0.8) + 0.35, warn: 0.35, age: 0 }); Sound.play('laser', 0.2); } }
  else if (k === 'bomb') { while (every(rate)) push({ k: 'bomb', x: (Math.random() * 2 - 1) * (hw - 30), y: (Math.random() * 2 - 1) * (hh - 30), vx: 0, vy: 0, fuse: o.fuse || 1.1, diag: Math.random() < 0.5 }); }
  else if (k === 'home') { while (every(rate)) { const a = Math.random() * TAU; push({ x: Math.cos(a) * (hw + 20), y: Math.sin(a) * (hh + 20), vx: -Math.cos(a) * sp, vy: -Math.sin(a) * sp, home: o.turn || 1.6, life: o.life || 3.2, r: 9, col: col || '#b45cff' }); } }
  else if (k === 'arrow') { while (every(rate)) { const dir = Math.floor(Math.random() * 4), a = [0, Math.PI / 2, Math.PI, -Math.PI / 2][dir], R2 = Math.max(hw, hh) + 60; push({ k: 'arrow', dir, x: Math.cos(a) * R2, y: Math.sin(a) * R2, vx: -Math.cos(a) * sp, vy: -Math.sin(a) * sp, col: o.col || (Math.random() < 0.2 ? '#ff4867' : '#ffe46b') }); } }
  else if (k === 'drone') { while (every(rate)) { if (B.bul.filter((b) => b.k === 'drone').length >= (o.max || 3)) continue; push({ k: 'drone', x: (Math.random() * 2 - 1) * (hw - 30), y: -hh + 30, vx: (Math.random() < 0.5 ? 1 : -1) * 90, vy: 0, hp: o.hp || 3 }); } for (const b of B.bul) if (b.k === 'drone') { if (Math.abs(b.x) > hw - 24) b.vx = -b.vx; b.cd = (b.cd || 1) - dt; if (b.cd <= 0) { b.cd = o.cd || 1.1; push({ x: b.x, y: b.y + 14, vx: 0, vy: o.bsp || 200, col: '#ff4867' }); } } }
  else if (k === 'blink') { while (every(rate)) { const a = Math.random() * TAU; push({ x: Math.cos(a) * hw, y: Math.sin(a) * hh, vx: -Math.cos(a) * sp, vy: -Math.sin(a) * sp, blink: o.blink || 0.4, col: col || '#7ff0ff' }); } }
  else if (k === 'squeeze') { const k2 = 0.5 + 0.5 * Math.cos(e.acc * (o.speed || 1.2)); B.box.tw = (o.min || 120) + ((o.max || 320) - (o.min || 120)) * k2; }
  else if (k === 'grow') { B.box.tw = o.w || 460; B.box.th = o.h || 240; }
  else if (k === 'fall') { while (every(rate)) push({ x: (Math.random() * 2 - 1) * hw, y: -hh - 10, vx: 0, vy: 40, grav: o.g || 380, r: o.r || 8, col: col || '#e0f4ff' }); }
  else if (k === 'wall') { while (every(rate)) { const gap = o.gap || 80, gx = (Math.random() * 2 - 1) * (hw - gap); const w1 = gx - gap / 2 + hw, w2 = hw - (gx + gap / 2); B.bul.push({ k: 'bar', x: -hw + w1 / 2, y: -hh - 10, w: w1, h: 14, vx: 0, vy: sp, col: col || '#fff' }, { k: 'bar', x: hw - w2 / 2, y: -hh - 10, w: w2, h: 14, vx: 0, vy: sp, col: col || '#fff' }); } }
}
/* ---- кінцівка ---- */
function stEnding(kind) {
  const sv = stSave();
  const first = !sv.done; sv.done = (sv.done || 0) + 1; sv.end = kind; sv.pos = 0; sv.gun = Math.max(sv.gun, 0);
  ST.scene = null; ST.B = null;
  if (first) {
    grant({ gems: 150, coins: 3000 }); colSync();
    const T2 = kind === 'true' ? 'Той, хто знає правду' : kind === 'peace' ? 'Друг Боба' : 'Той, хто переміг Боба';
    if (!S.col.titles.includes(T2)) S.col.titles.push(T2); if (!TITLES.includes(T2)) TITLES.push(T2);
    if (BR.bob && S.b.bob) { S.b.bob.owned = true; }
  }
  saveSoon();
  ST.ui.innerHTML = '<div class="st-end"><div class="o3">' + (kind === 'true' ? 'КІНЕЦЬ · ПРАВДА' : kind === 'peace' ? 'КІНЕЦЬ · ДРУЖБА' : 'КІНЕЦЬ · ПЕРЕМОГА') + '</div><p>' + (first ? 'Нагорода: 150 💎, 3000 🪙, новий титул і боєць «Боб»!' : 'Ти пройшов сюжет ще раз!') + '</p>' + (kind !== 'true' ? '<p class="muted">' + 'Є ще одна кінцівка… Сторінки журналу й добрі справи відкриють справжню правду.' + '</p>' : '') + '<p class="muted">' + 'Пощад:' + ' ' + (sv.flags.spares || 0) + ' · ' + 'Перемог силою:' + ' ' + (sv.flags.kills || 0) + ' · ' + 'Програшів:' + ' ' + (sv.deaths || 0) + '</p><button class="btn yellow" data-stb="out"><span class="lbl o2 fit">' + 'Повернутися на полігон' + '</span></button></div>';
  fitAll(ST.ui); stUiBind(() => { sv.flags = {}; sv.deaths = 0; storyExit(); });
  Sound.play('win');
}
(function () {
  const st = document.createElement('style');
  st.textContent = '#story{position:absolute;inset:0;z-index:90;background:#000;touch-action:none}#story canvas{position:absolute;left:0;top:0}#stUi{position:absolute;left:0;right:0;bottom:0;top:0;pointer-events:none}#stUi>*{pointer-events:auto}' +
    '.st-menu{position:absolute;left:50%;bottom:calc(var(--sb,0px) + 14px);transform:translateX(-50%);display:flex;gap:12px;width:min(1000px,94%)}.st-menu .btn{flex:1 1 0;height:64px;min-width:0}' +
    '.st-choice{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);display:flex;flex-direction:column;gap:12px;width:min(640px,90%)}.st-choice .btn{height:62px}' +
    '.st-forge{position:absolute;right:calc(var(--sr,0px) + 40px);top:90px;display:flex;flex-direction:column;gap:10px;width:340px}.st-forge .btn{height:58px}' +
    '.st-end{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);text-align:center;display:flex;flex-direction:column;align-items:center;gap:14px;font:700 22px/1.3 var(--font-body);width:min(760px,92%)}.st-end .o3{font:900 54px/1.1 var(--font-display)}.st-end .btn{height:62px;width:420px}';
  document.head.appendChild(st);
})();
