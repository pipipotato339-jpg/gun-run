/* ===================== СЮЖЕТ: КІМНАТИ-ГОЛОВОЛОМКИ ===================== */
/* Позначки: o — ящик, який можна штовхати; p — плита (тисне ящик або ти); g — ворота, що відчиняються, коли натиснуті ВСІ плити;
   t — плита-таймер, h — ворота таймера; L — важіль; r/u — червоний/синій бар’єр (важіль перемикає, який із них стоїть);
   ^ v < > — батути, що кидають на 4 клітинки в один бік; E — вихід. Також працюють шипи K, телепорти Q, рухомі стіни W, лікування H, вода ~ */
const PUZZLES = {
  p1: { theme: 'st_bin', name: 'Кімната плит', hint: 'Засунь ящик на плиту — і ворота відчиняться', rows: [
    '###################', '#........E........#', '#.................#', '#.................#', '#######ggggg#######', '#.................#', '#..o..........p...#', '#.................#', '#.................#', '#........1........#', '###################'] },
  p2: { theme: 'st_forest', name: 'Дві плити', hint: 'Ворота відчиняться, тільки коли натиснуті ОБИДВІ плити', rows: [
    '###################', '#........E........#', '#.................#', '#######ggggg#######', '#.................#', '#.o.............p.#', '#.................#', '#.p.............o.#', '#.................#', '#........1........#', '###################'] },
  p3: { theme: 'st_forge', name: 'Лавові батути', hint: 'Стрибай з батута на батут. Батут кидає туди, куди показує стрілка', rows: [
    '###################', '#~~~~~~~~~~~~.....#', '#~~~~~~~~~~~~...E.#', '#.....~~...~~.....#', '#....>~~..>~~.....#', '#.....~~...~~.....#', '#~~~~~~~~~~~~~~~~~#', '#~~~~~~~~~~~~~~~~~#', '#..^..~~~~~~~~~~~~#', '#..1..~~~~~~~~~~~~#', '###################'] },
  p4: { theme: 'st_desert', name: 'Червоне й синє', hint: 'Важіль перемикає: стоїть або червоний бар’єр, або синій', rows: [
    '###################', '#........E........#', '#.................#', '########u##########', '#.................#', '#.......L.........#', '#.................#', '########r##########', '#...L.............#', '#........1........#', '###################'] },
  p5: { theme: 'st_snow', name: 'Наввипередки з часом', hint: 'Плита-таймер ⏱ відчиняє ворота лише на кілька секунд. Біжи! Батут допоможе', rows: [
    '###################', '#.......E.........#', '#.................#', '################h##', '#t.>..........K...#', '#.................#', '#........1........#', '###################'] },
  p6: { theme: 'st_sea', name: 'Обережно з ящиком', hint: 'Ящик можна засунути в кут, і він застрягне. Тоді тисни «↺ Спочатку»', rows: [
    '###################', '#######E###########', '#######g###########', '#.................#', '#..###.....###....#', '#..#p......o.#....#', '#.................#', '#.....~~~~~~......#', '#.....~~~~~~......#', '#........1........#', '###################'] },
  p7: { theme: 'st_bots', name: 'Стрибки під обстрілом', hint: 'Батути через прірву, а стрільці не дають стояти на місці', rows: [
    '###################', '#.....~~~~~~~~~~~~#', '#.E...~~~~~~~~~~~~#', '#.....~~...~~.....#', '#.....~~<..~~<....#', '#..T..~~...~~.....#', '#~~~~~~~~~~~~~~~~~#', '#~~~~~~~~~~~~~~~~~#', '#~~~~~~~~~~~~..^..#', '#~~~~~~~~~~~~..1..#', '###################'] },
  p8: { theme: 'st_shep', name: 'Дзеркальні двері', hint: 'Перемкни важіль, а потім знайди телепорт назад', rows: [
    '###################', '#....E....#.......#', '#.........#...Q...#', '#.........#.......#', '####r######.......#', '#.........u.......#', '#...Q.....#...L...#', '#.........#.......#', '#...1.....#.......#', '#.........#.......#', '###################'] },
  p9: { theme: 'st_palace', name: 'Головоломка Палацу', hint: 'Ящик, важіль і таймер разом. Подумай, що робити спершу', rows: [
    '###################', '#........E........#', '#######h###########', '#...............t.#', '####r#####g########', '#.................#', '#..o.....L.....p..#', '#.................#', '#........1........#', '###################'] },
};
const PZ_OF = { bin: 'p1', forest: 'p2', forge: 'p3', desert: 'p4', snow: 'p5', sea: 'p6', bots: 'p7', shep: 'p8', palace: 'p9' };
const PZ_DIR = { '^': [0, -1], v: [0, 1], '<': [-1, 0], '>': [1, 0] };
function puzzleStart(id) {
  const P = PUZZLES[id], sv = stSave();
  const map = P.rows.map((r) => r.replace(/[opgthLru^v<>E]/g, (c) => (c === 'g' || c === 'h' || c === 'r' || c === 'o' ? '#' : '.')));
  MAPS.storypz = { mode: 'training', name: stTxt(P.name), theme: P.theme, full: map };
  ST.fighting = true; ST.el.style.display = 'none'; ST.ui.innerHTML = '';
  ST.pz = { id, P };
  G = null;
  const lvl = clamp(1 + sv.gun * 2, 1, MAX_LVL);
  startMatch({ modeId: 'training', mapId: 'storypz', brawler: 'klepka', skin: 'base', level: lvl, gad: false, star: false, hyp: false, friends: [], skill: 0.5, ranked: false, customMap: true, storyPz: id });
  resetInput(); UI.enterBattle(); Sound.stopMusic(); Sound.startMusic('lobby');
  setTimeout(() => { if (G && G.storyPzz) { G.banner = null; setBanner(stTxt(P.name), 'info', 1.6); toast('🧩 ' + stTxt(P.hint), ''); } }, 40);
}
const _startMatchPZ = startMatch;
startMatch = function (cfg) {
  const r = _startMatchPZ(cfg);
  if (!cfg || !cfg.storyPz || !G) return r;
  const Z = { id: cfg.storyPz, P: PUZZLES[cfg.storyPz], blocks: [], plates: [], gates: [], tplates: [], tgates: [], levers: [], red: [], blue: [], dirs: [], exit: null, lever: 0, timer: 0, over: false };
  G.custom = false; G.storyPzz = Z; G.horror = null; G.fighters = G.fighters.filter((f) => !f.horror);
  Z.P.rows.forEach((row, y) => row.split('').forEach((c, x) => {
    const o = { x, y };
    if (c === 'o') { Z.blocks.push(Object.assign(o, { ox: x, oy: y, ax: x, ay: y, push: 0 })); }
    else if (c === 'p') Z.plates.push(o); else if (c === 'g') Z.gates.push(o); else if (c === 't') Z.tplates.push(o); else if (c === 'h') Z.tgates.push(o);
    else if (c === 'L') Z.levers.push(Object.assign(o, { on: false })); else if (c === 'r') Z.red.push(o); else if (c === 'u') Z.blue.push(o);
    else if (PZ_DIR[c]) Z.dirs.push(Object.assign(o, { d: PZ_DIR[c], ch: c })); else if (c === 'E') Z.exit = o;
  }));
  for (const f of G.fighters) { f.vis = new Array(G.teams.length).fill(true); if (f.dummy) { f.maxHp = f.hp = 2500; f.name = 'Вартовий'; } }
  G.player.name = stTxt('{name}');
  pzApplyBarriers(Z);
  return r;
};
function pzTileFree(x, y, Z) {
  const t = tAt(x, y); if (t !== T_FLOOR && t !== T_BUSH) return false;
  if (Z.blocks.some((b) => b.x === x && b.y === y)) return false;
  if (G.fighters.some((f) => !f.dead && Math.floor(f.x) === x && Math.floor(f.y) === y)) return false;
  return true;
}
function pzSet(list, solid) {
  for (const o of list) {
    const i = o.y * G.w + o.x, cur = G.tiles[i];
    if (solid && cur !== T_WALL) { if (G.fighters.some((f) => !f.dead && Math.abs(f.x - (o.x + 0.5)) < 0.5 + f.r && Math.abs(f.y - (o.y + 0.5)) < 0.5 + f.r)) continue; G.tiles[i] = T_WALL; G.mapVer++; }
    else if (!solid && cur === T_WALL) { G.tiles[i] = T_FLOOR; G.mapVer++; }
  }
}
function pzApplyBarriers(Z) { if (Z.lev) { for (const o of Z.red) pzSet([o], !(Z.lev[o.grp || 0] || 0)); for (const o of Z.blue) pzSet([o], (Z.lev[o.grp || 0] || 0) === 1); return; } pzSet(Z.red, Z.lever === 0); pzSet(Z.blue, Z.lever === 1); }
const _stepPZ = stepPlay;
stepPlay = function (dt) {
  _stepPZ(dt);
  const Z = G && G.storyPzz; if (!Z || Z.over || G.state !== 'play') return;
  const p = G.player; if (!p || p.dead) return;
  const px = Math.floor(p.x), py = Math.floor(p.y);
  /* штовхаємо ящики */
  for (const b of Z.blocks) {
    b.ax += (b.x - b.ax) * Math.min(1, dt * 14); b.ay += (b.y - b.ay) * Math.min(1, dt * 14);
    const dx = b.x + 0.5 - p.x, dy = b.y + 0.5 - p.y, mx = p.moveX || 0, my = p.moveY || 0;
    let dir = null;
    if (Math.abs(dy) < 0.4 && Math.abs(dx) < 1.05 && Math.sign(dx) === Math.sign(mx) && Math.abs(mx) > 0.5) dir = [Math.sign(dx), 0];
    else if (Math.abs(dx) < 0.4 && Math.abs(dy) < 1.05 && Math.sign(dy) === Math.sign(my) && Math.abs(my) > 0.5) dir = [0, Math.sign(dy)];
    if (!dir) { b.push = 0; continue; }
    if (Z.plates.some((q) => q.x === b.x && q.y === b.y)) { b.push = 0; continue; } /* ящик на плиті «прилипає» */
    b.push += dt; if (b.push < 0.18) continue; b.push = 0;
    const nx = b.x + dir[0], ny = b.y + dir[1];
    if (!pzTileFree(nx, ny, Z) || Z.gates.concat(Z.tgates, Z.red, Z.blue).some((g) => g.x === nx && g.y === ny)) { continue; }
    G.tiles[b.y * G.w + b.x] = T_FLOOR; b.x = nx; b.y = ny; G.tiles[ny * G.w + nx] = T_WALL; G.mapVer++; Sound.play('punch', 0.4);
  }
  /* плити й ворота */
  const pressed = (pl) => (px === pl.x && py === pl.y) || Z.blocks.some((b) => b.x === pl.x && b.y === pl.y);
  /* плити й ворота працюють групами (у локації може бути кілька головоломок) */
  const grps = new Set(Z.gates.map((g) => g.grp || 0)); Z.wasOnG = Z.wasOnG || {};
  for (const gr of grps) {
    const pls = Z.plates.filter((q) => (q.grp || 0) === gr), on = pls.length > 0 && pls.every(pressed);
    if (on !== !!Z.wasOnG[gr]) { Z.wasOnG[gr] = on; Sound.play(on ? 'build' : 'click'); if (on) toast('✅ ' + 'Ворота відчинено!', 'good'); }
    pzSet(Z.gates.filter((g) => (g.grp || 0) === gr), !on);
  }
  /* таймер */
  Z.timers = Z.timers || {};
  for (const t of Z.tplates) if (px === t.x && py === t.y) { const gr = t.grp || 0, du = (Z.tdur && Z.tdur[gr]) || 7; if (!(Z.timers[gr] > 0)) { Sound.play('warn'); toast('⏱ ' + 'Біжи! Ворота відчинені на' + ' ' + du + ' ' + 'с', 'good'); } Z.timers[gr] = du; }
  for (const gr in Z.timers) { const before = Math.ceil(Z.timers[gr]); Z.timers[gr] -= dt; if (Math.ceil(Z.timers[gr]) !== before && Z.timers[gr] > 0) Sound.play('count', 0.4); }
  Z.timer = Math.max(0, ...Object.values(Z.timers), 0);
  { const tg = new Set(Z.tgates.map((g) => g.grp || 0)); for (const gr of tg) pzSet(Z.tgates.filter((g) => (g.grp || 0) === gr), !(Z.timers[gr] > 0)); }
  /* важелі: перемикаються, коли стаєш на них */
  for (const L of Z.levers) {
    const on = px === L.x && py === L.y;
    if (on && !L.on) { if (Z.lev) { const gr = L.grp || 0; Z.lev[gr] = 1 - (Z.lev[gr] || 0); Z.lever = Z.lev[gr]; } else Z.lever = 1 - Z.lever; Sound.play('gadget'); toast(Z.lever ? '🟥 ' + 'Червоний бар’єр зник, синій з’явився' : '🟦 ' + 'Синій бар’єр зник, червоний з’явився', ''); }
    L.on = on;
  }
  pzApplyBarriers(Z);
  /* батути зі стрілками */
  p.dirCd = (p.dirCd || 0) - dt;
  for (const d of Z.dirs) if (px === d.x && py === d.y && !p.leap && p.dirCd <= 0) { p.dirCd = 0.8; startLeap(p, d.x + 0.5 + d.d[0] * 4, d.y + 0.5 + d.d[1] * 4, { flight: 0.6, splash: -9 }, 0); Sound.play('swish'); burstFx(d.x + 0.5, d.y + 0.5, 10, '#38b6ff', { smax: 3, life: 0.4 }); }
  /* вихід */
  if (Z.exit && px === Z.exit.x && py === Z.exit.y) pzDone();
};
function pzDone() {
  const Z = G.storyPzz; Z.over = true; const sv = stSave();
  sv.bolts += 20; sv.pos = ST.step + 1; saveSoon(); Sound.play('win'); setBanner('ГОЛОВОЛОМКУ РОЗВ’ЯЗАНО!', 'good', 1.6);
  const t = Math.floor(G.time), txt = '> ' + stTxt('ГОЛОВОЛОМКУ РОЗВ’ЯЗАНО') + ': «' + stTxt(Z.P.name) + '»  ⏱ ' + Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0') + '  +🔩20';
  setTimeout(() => { ST.fighting = false; if (G) G.paused = true; for (const id of ['pzInfo', 'pzBtns']) { const el = document.getElementById(id); if (el) el.remove(); } ST.el.style.display = ''; Sound.stopMusic(); ST.pz = null; ST.scene = { kind: 'say', s: { t: 'say', who: 'sys', text: txt }, t: 0, chars: 0 }; }, 1200);
}
/* ---- малювання механік ---- */
const _rbPZ = renderBattle;
renderBattle = function (dt) {
  _rbPZ(dt);
  const Z = G && G.storyPzz; if (!Z) return;
  const c = R.ctx, ts = R.ts, ox = R.W / 2 - G.cam.x * ts, oy = R.H / 2 - G.cam.y * ts, t = R.t, wh = ts * 0.42;
  const X = (x) => ox + x * ts, Y = (y) => oy + y * ts;
  c.save(); c.setTransform(R.k, 0, 0, R.k, 0, 0); c.textAlign = 'center'; c.textBaseline = 'middle';
  const field = (o, col, solid) => { const a = X(o.x), b = Y(o.y); if (solid) { c.fillStyle = col; c.globalAlpha = 0.85; c.fillRect(a, b - wh, ts, ts + wh); c.globalAlpha = 1; c.strokeStyle = '#ffffff'; c.lineWidth = ts * 0.05; for (let i = 0; i < 3; i++) { const yy = b - wh + ((t * 40 + i * ts * 0.45) % (ts + wh)); c.beginPath(); c.moveTo(a + 3, yy); c.lineTo(a + ts - 3, yy); c.stroke(); } } else { c.strokeStyle = col; c.lineWidth = ts * 0.06; c.setLineDash([ts * 0.12, ts * 0.1]); c.strokeRect(a + 3, b + 3, ts - 6, ts - 6); c.setLineDash([]); } };
  for (const o of Z.gates) field(o, '#9aa6bb', tAt(o.x, o.y) === T_WALL);
  for (const o of Z.tgates) field(o, '#7ff0ff', tAt(o.x, o.y) === T_WALL);
  for (const o of Z.red) field(o, '#ff4867', tAt(o.x, o.y) === T_WALL);
  for (const o of Z.blue) field(o, '#38b6ff', tAt(o.x, o.y) === T_WALL);
  for (const b of Z.blocks) { const a = X(b.ax), y = Y(b.ay); c.fillStyle = '#c98a3a'; c.strokeStyle = '#160c2c'; c.lineWidth = ts * 0.06; rrPath(c, a + ts * 0.04, y - wh, ts * 0.92, ts + wh - ts * 0.04, ts * 0.1); c.fill(); c.stroke(); c.strokeStyle = '#7a4a1a'; c.beginPath(); c.moveTo(a + ts * 0.15, y - wh + ts * 0.1); c.lineTo(a + ts * 0.85, y + ts * 0.85); c.moveTo(a + ts * 0.85, y - wh + ts * 0.1); c.lineTo(a + ts * 0.15, y + ts * 0.85); c.stroke(); }
  c.restore();
};
/* HUD головоломки з кнопкою «спочатку» */
setInterval(() => {
  const Z = G && G.storyPzz; if (!Z || Z.embedded || UI.cur !== 'battle' || !HUD.el) return;
  let el = document.getElementById('pzInfo');
  if (!el) {
    el = document.createElement('div'); el.id = 'pzInfo'; HUD.el.appendChild(el); const lb = HUD.el.querySelector('.sc-lbl'); if (lb) lb.textContent = stTxt('ГОЛОВОЛОМКА');
    const bt = document.createElement('div'); bt.id = 'pzBtns'; HUD.el.appendChild(bt);
    bt.innerHTML = '<button class="btn yellow sm" data-pz="reset"><span class="lbl o2 fit">↺ ' + 'Спочатку' + '</span></button><button class="btn blue sm" data-pz="hint"><span class="lbl o2 fit">💡 ' + 'Підказка' + '</span></button>';
    bt.querySelectorAll('[data-pz]').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); const Zz = G && G.storyPzz; if (!Zz || Zz.over) return; Sound.play('click'); if (b.dataset.pz === 'reset') puzzleStart(Zz.id); else toast('💡 ' + stTxt(Zz.P.hint), ''); }, true));
  }
  const on = Z.plates.filter((pl) => Z.blocks.some((b) => b.x === pl.x && b.y === pl.y)).length;
  el.innerHTML = '<span class="o2">🧩 ' + esc(stTxt(Z.P.name)) + '</span><small class="o2">' + (Z.plates.length ? '🟨 ' + on + '/' + Z.plates.length + '  ' : '') + (Z.timer > 0 ? '⏱ ' + Math.ceil(Z.timer) + '  ' : '') + (Z.levers.length ? (Z.lever ? '🟦' : '🟥') + '  ' : '') + stTxt('Дійди до порталу 🌀') + '</small>';
}, 250);
const _exitPZ = UI.exitBattle;
UI.exitBattle = function (again) {
  if (G && G.storyPzz && ST.on) { G = null; resetInput(); closeModal(); ST.fighting = false; ST.pz = null; ST.on = false; cancelAnimationFrame(ST.raf); if (ST.el) ST.el.remove(); ST.el = null; this.overlay('result', false); this.show('lobby'); saveSoon(); return; }
  return _exitPZ.call(this, again);
};
/* у сценарії: після кожного лабіринту — кімната-головоломка */
const _stNextPZ = stNext;
stNext = function () { const s = ST.script[ST.step]; if (s && s.t === 'puzzle') { puzzleStart(s.id); return; } return _stNextPZ(); };
(function () {
  for (let i = STORY.length - 1; i >= 0; i--) if (STORY[i].t === 'maze' && PZ_OF[STORY[i].id]) STORY.splice(i + 1, 0, { t: 'puzzle', id: PZ_OF[STORY[i].id] });
  for (const k in STORY_LABEL) delete STORY_LABEL[k];
  STORY.forEach((s, i) => { if (s.t === 'label') STORY_LABEL[s.id] = i; });
})();
(function () { const st = document.createElement('style'); st.textContent = '#pzInfo{position:absolute;left:50%;bottom:calc(var(--sb,0px) + 70px);transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:2px;pointer-events:none;z-index:4;font:900 20px/1.2 var(--font-body);color:#fff}#pzInfo small{font:800 15px/1.2 var(--font-body);color:#ffe46b}#pzBtns{position:absolute;left:calc(var(--sl,0px) + 14px);top:calc(var(--st,0px) + 96px);display:flex;flex-direction:column;gap:8px;z-index:6}#pzBtns .btn{width:170px;height:48px}'; document.head.appendChild(st); })();
/* плити, батути, важелі й вихід — на підлозі, під бійцями */
const _decPZ = drawModeDecals;
drawModeDecals = function (ctx, X, Y, ts) {
  _decPZ(ctx, X, Y, ts);
  const Z = G && G.storyPzz; if (!Z) return;
  const c = ctx, t = R.t; c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const o of Z.plates) { const on = Z.blocks.some((b) => b.x === o.x && b.y === o.y) || (Math.floor(G.player.x) === o.x && Math.floor(G.player.y) === o.y); c.fillStyle = on ? '#2fe08f' : '#ffc531'; c.strokeStyle = '#160c2c'; c.lineWidth = ts * 0.05; rrPath(c, X(o.x) + ts * 0.12, Y(o.y) + ts * 0.12, ts * 0.76, ts * 0.76, ts * 0.14); c.fill(); c.stroke(); }
  for (const o of Z.tplates) { c.fillStyle = Z.timer > 0 ? '#2fe08f' : '#7ff0ff'; rrPath(c, X(o.x) + ts * 0.12, Y(o.y) + ts * 0.12, ts * 0.76, ts * 0.76, ts * 0.38); c.fill(); c.font = Math.round(ts * 0.5) + 'px serif'; c.fillText('⏱', X(o.x) + ts / 2, Y(o.y) + ts / 2); }
  for (const o of Z.levers) { const lv = Z.lev ? (Z.lev[o.grp || 0] || 0) : Z.lever; c.fillStyle = '#5a5f73'; rrPath(c, X(o.x) + ts * 0.2, Y(o.y) + ts * 0.55, ts * 0.6, ts * 0.3, ts * 0.08); c.fill(); c.strokeStyle = lv ? '#ff4867' : '#38b6ff'; c.lineWidth = ts * 0.1; c.beginPath(); c.moveTo(X(o.x) + ts / 2, Y(o.y) + ts * 0.6); c.lineTo(X(o.x) + ts * (lv ? 0.75 : 0.25), Y(o.y) + ts * 0.15); c.stroke(); }
  for (const d of Z.dirs) { const a = X(d.x) + ts / 2, b = Y(d.y) + ts / 2, s = 1 + Math.sin(t * 6) * 0.06; c.fillStyle = '#1e5fb0'; ellPath(c, a, b + ts * 0.06, ts * 0.44, ts * 0.3); c.fill(); c.fillStyle = '#38b6ff'; ellPath(c, a, b, ts * 0.38 * s, ts * 0.24 * s); c.fill(); c.fillStyle = '#fff'; c.font = '900 ' + Math.round(ts * 0.42) + 'px sans-serif'; c.fillText({ '^': '▲', v: '▼', '<': '◀', '>': '▶' }[d.ch], a, b); }
  if (Z.exit) { const a = X(Z.exit.x) + ts / 2, b = Y(Z.exit.y) + ts / 2; c.fillStyle = 'rgba(180,92,255,0.35)'; circPath(c, a, b, ts * (0.8 + Math.sin(t * 4) * 0.08)); c.fill(); c.lineWidth = ts * 0.07; for (let i = 0; i < 3; i++) { c.strokeStyle = i % 2 ? '#7ff0ff' : '#d6a2ff'; c.beginPath(); c.arc(a, b, ts * (0.2 + i * 0.18), t * 4 + i, t * 4 + i + 4); c.stroke(); } }
  c.restore();
};
