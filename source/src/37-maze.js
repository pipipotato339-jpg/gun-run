/* ===================== СЮЖЕТ: ЛАБІРИНТИ З МЕХАНІКАМИ МІЖ БОЯМИ ===================== */
/* Кожен лабіринт будується за зерном розділу, тож він однаковий у всіх гравців, але завжди прохідний */
const MAZE_CFG = {
  bin: { theme: 'st_bin', cw: 11, ch: 7, doors: 2, T: 3, M: 2, K: 0, Q: 0, W: 0, J: 0, dark: false, hint: 'Знайди ключі 🔑, щоб відчинити двері, і дійди до порталу 🌀' },
  forest: { theme: 'st_forest', cw: 12, ch: 7, doors: 2, T: 2, M: 4, K: 0, Q: 0, W: 0, J: 0, bush: 0.25, dark: true, hint: 'Темний ліс: дивись під ноги, у кущах ховаються бігуни' },
  forge: { theme: 'st_forge', cw: 12, ch: 8, doors: 2, T: 3, M: 2, K: 10, Q: 0, W: 3, J: 0, hint: 'Кузня: шипи палять, а стіни рухаються. Вибирай момент!' },
  desert: { theme: 'st_desert', cw: 13, ch: 8, doors: 2, T: 3, M: 3, K: 6, Q: 3, W: 0, J: 0, hint: 'Пустеля: телепорти 🌀 переносять у інші місця лабіринту' },
  snow: { theme: 'st_snow', cw: 13, ch: 8, doors: 3, T: 3, M: 3, K: 4, Q: 1, W: 2, J: 4, water: 0.18, hint: 'Сніговий сервер: перестрибуй озера на батутах 🔵' },
  sea: { theme: 'st_sea', cw: 14, ch: 8, doors: 3, T: 4, M: 3, K: 4, Q: 3, W: 2, J: 5, water: 0.25, hint: 'Море пінгів: батути, телепорти й вода всюди' },
  bots: { theme: 'st_bots', cw: 14, ch: 9, doors: 3, T: 7, M: 4, K: 6, Q: 2, W: 4, J: 0, hint: 'Арена ботів: стрільці на кожному куті. Не стій на місці!' },
  shep: { theme: 'st_shep', cw: 13, ch: 9, doors: 3, T: 3, M: 3, K: 12, Q: 2, W: 2, J: 0, dark: true, hint: 'Темрява Шепотуна: видно лише те, що поруч' },
  palace: { theme: 'st_palace', cw: 15, ch: 9, doors: 4, T: 6, M: 4, K: 10, Q: 3, W: 5, J: 3, water: 0.1, hint: 'Палац коду: усе разом. Останнє випробування перед Бобом' },
};
function mazeBuild(id) {
  const C = MAZE_CFG[id], rnd = mulberry(hashStr('maze-' + id)), CW = C.cw, CH = C.ch, W = CW * 2 + 1, H = CH * 2 + 1;
  const g = []; for (let y = 0; y < H; y++) g.push(new Array(W).fill('#'));
  const seen = new Set(), st = [[0, CH - 1]]; seen.add('0,' + (CH - 1)); g[(CH - 1) * 2 + 1][1] = '.';
  while (st.length) {
    const [cx, cy] = st[st.length - 1];
    const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [cx + dx, cy + dy, dx, dy]).filter(([x, y]) => x >= 0 && y >= 0 && x < CW && y < CH && !seen.has(x + ',' + y));
    if (!nb.length) { st.pop(); continue; }
    const [nx, ny, dx, dy] = nb[Math.floor(rnd() * nb.length)];
    g[cy * 2 + 1 + dy][cx * 2 + 1 + dx] = '.'; g[ny * 2 + 1][nx * 2 + 1] = '.'; seen.add(nx + ',' + ny); st.push([nx, ny]);
  }
  /* кілька зайвих проходів, щоб було не так тісно */
  for (let i = 0; i < CW * CH * 0.12; i++) { const x = 1 + Math.floor(rnd() * (W - 2)), y = 1 + Math.floor(rnd() * (H - 2)); if (g[y][x] === '#' && ((g[y][x - 1] === '.' && g[y][x + 1] === '.') || (g[y - 1][x] === '.' && g[y + 1][x] === '.'))) g[y][x] = '.'; }
  const start = [1, H - 2];
  const bfs = (from, block) => { const d = new Map(), prev = new Map(), q = [from]; d.set(from + '', 0); while (q.length) { const c = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [c[0] + dx, c[1] + dy], k = n + ''; if (d.has(k) || g[n[1]][n[0]] === '#' || (block && block.has(k))) continue; d.set(k, d.get(c + '') + 1); prev.set(k, c + ''); q.push(n); } } return { d, prev }; };
  const B0 = bfs(start); let far = start + '', fd = 0; for (const [k, v] of B0.d) if (v > fd) { fd = v; far = k; }
  const exit = far.split(',').map(Number);
  const path = []; for (let k = far; k; k = B0.prev.get(k)) path.unshift(k); const onPath = new Set(path);
  const used = new Set([start + '', far]);
  const free = () => { const out = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (g[y][x] === '.' && !used.has(x + ',' + y)) out.push([x, y]); return out; };
  const deadEnds = () => free().filter(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => g[y + dy][x + dx] !== '#').length === 1);
  /* двері на шляху до виходу й ключі, до яких можна дійти, не проходячи ці двері */
  const doors = [];
  for (let i = 1; i <= C.doors; i++) { const k = path[Math.floor(path.length * i / (C.doors + 1))]; if (k && !used.has(k)) { doors.push(k); used.add(k); } }
  doors.forEach((dk, i) => {
    const block = new Set(doors.slice(i)); const R2 = bfs(start, block);
    let cands = deadEnds().filter(([x, y]) => R2.d.has(x + ',' + y) && !onPath.has(x + ',' + y));
    if (!cands.length) cands = free().filter(([x, y]) => R2.d.has(x + ',' + y) && !onPath.has(x + ',' + y));
    if (!cands.length) cands = free().filter(([x, y]) => R2.d.has(x + ',' + y));
    cands.sort((a, b) => R2.d.get(b + '') - R2.d.get(a + ''));
    const kc = cands[Math.floor(rnd() * Math.min(3, cands.length))]; if (kc) { g[kc[1]][kc[0]] = 'k'; used.add(kc + ''); }
    const [x, y] = dk.split(',').map(Number); g[y][x] = 'd';
  });
  const put = (ch, n, pool) => { for (let i = 0; i < n; i++) { const P = (pool || free)(); if (!P.length) return; const c = P[Math.floor(rnd() * P.length)]; g[c[1]][c[0]] = ch; used.add(c + ''); } };
  const offPath = () => free().filter(([x, y]) => !onPath.has(x + ',' + y) && Math.abs(x - start[0]) + Math.abs(y - start[1]) > 6);
  put('c', 3 + Math.floor(CW / 4), deadEnds); put('T', C.T, () => offPath().filter(([x, y]) => deadEnds().some((d) => d[0] === x && d[1] === y)).concat(offPath()).slice(0, 40));
  put('M', C.M, offPath); put('K', C.K, () => free().filter(([x, y]) => Math.abs(x - start[0]) + Math.abs(y - start[1]) > 4)); put('H', 2 + Math.floor(CW / 6), offPath);
  /* рухомі стіни — у довгих прямих коридорах */
  for (let i = 0, t = 0; i < C.W && t < 200; t++) { const x = 3 + Math.floor(rnd() * (W - 6)), y = 1 + Math.floor(rnd() * (H - 2)); if ([-2, -1, 0, 1, 2].every((d) => g[y][x + d] === '.' && !used.has((x + d) + ',' + y)) && g[y - 1][x] === '#' && g[y + 1][x] === '#') { g[y][x] = 'W'; used.add(x + ',' + y); i++; } }
  /* озера замість деяких стін і батути біля них */
  if (C.water) for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) if (g[y][x] === '#' && rnd() < C.water && !(x % 2 && y % 2)) g[y][x] = '~';
  put('J', C.J, offPath);
  /* телепорти парами */
  for (let i = 0; i < C.Q; i++) { const P = free(); if (P.length < 2) break; const a = P[Math.floor(rnd() * P.length)]; used.add(a + ''); const P2 = free().filter((p) => Math.abs(p[0] - a[0]) + Math.abs(p[1] - a[1]) > 10); if (!P2.length) break; const b = P2[Math.floor(rnd() * P2.length)]; used.add(b + ''); g[a[1]][a[0]] = 'Q'; g[b[1]][b[0]] = 'Q'; }
  if (C.bush) for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (g[y][x] === '.' && !used.has(x + ',' + y) && rnd() < C.bush) g[y][x] = 'b';
  g[start[1]][start[0]] = '1'; g[exit[1]][exit[0]] = 'E';
  return g.map((r) => r.join(''));
}
/* ---- запуск лабіринту зі сценарію ---- */
function mazeStart(id) {
  const C = MAZE_CFG[id], sv = stSave();
  const rows = mazeBuild(id);
  MAPS.storymaze = { mode: 'training', name: 'Лабіринт', theme: C.theme, full: rows.map((r) => r.replace(/[kdEc]/g, (ch) => (ch === 'd' ? '#' : '.'))) };
  ST.fighting = true; ST.el.style.display = 'none'; ST.ui.innerHTML = '';
  ST.maze = { id, C, rows, keys: 0, got: 0, chests: 0, t0: 0 };
  G = null;
  const lvl = clamp(1 + sv.gun * 2, 1, MAX_LVL);
  startMatch({ modeId: 'training', mapId: 'storymaze', brawler: 'klepka', skin: 'base', level: lvl, gad: sv.gun >= 2, star: sv.gun >= 3, hyp: sv.gun >= 4, friends: [], skill: 0.5, ranked: false, customMap: true, storyMaze: id });
  resetInput(); UI.enterBattle(); Sound.stopMusic(); Sound.startMusic('lobby');
  setTimeout(() => { if (G && G.storyMz) { G.banner = null; setBanner('ЛАБІРИНТ', 'info', 1.6); toast(stTxt(C.hint), ''); } }, 40);
}
const _startMatchMZ = startMatch;
startMatch = function (cfg) {
  const r = _startMatchMZ(cfg);
  if (!cfg || !cfg.storyMaze || !G) return r;
  const M = ST.maze; G.custom = false; G.storyMz = M; G.horror = null;
  G.fighters = G.fighters.filter((f) => !f.horror);
  M.items = [];
  M.rows.forEach((row, y) => row.split('').forEach((ch, x) => { if (ch === 'k' || ch === 'c' || ch === 'E' || ch === 'd') M.items.push({ k: ch, x, y, done: false }); }));
  /* вороги-манекени в лабіринті слабші, але б’ються */
  for (const f of G.fighters) if (f.dummy) { f.maxHp = f.hp = 1500 + (M.C.T + M.C.M) * 120; if (f.dummy.kind === 'shoot') f.name = 'Вартовий'; else if (f.dummy.kind === 'move') f.name = 'Бродяга'; }
  for (const f of G.fighters) f.vis = new Array(G.teams.length).fill(true);
  G.player.name = stTxt('{name}');
  return r;
};
const _stepMZ = stepPlay;
stepPlay = function (dt) {
  _stepMZ(dt);
  const M = G && G.storyMz; if (!M || M.over || G.state !== 'play') return;
  const p = G.player; if (!p || p.dead) return;
  for (const it of M.items) {
    if (it.done) continue;
    const d = Math.hypot(p.x - (it.x + 0.5), p.y - (it.y + 0.5));
    if (it.k === 'k' && d < 0.7) { it.done = true; M.keys++; M.got++; Sound.play('coin'); toast('🔑 ' + 'Ключ знайдено!' + ' (' + M.keys + ')', 'good'); burstFx(it.x + 0.5, it.y + 0.5, 12, '#ffe46b', { smax: 3, life: 0.5 }); }
    else if (it.k === 'c' && d < 0.7) { it.done = true; M.chests++; const sv = stSave(), b = 5 + Math.floor(Math.random() * 6); sv.bolts += b; if (Math.random() < 0.25) { sv.pie++; toast('📦 +' + b + ' 🔩 +🥧', 'good'); } else toast('📦 +' + b + ' 🔩', 'good'); Sound.play('reward'); burstFx(it.x + 0.5, it.y + 0.5, 12, '#c98a3a', { smax: 3, life: 0.5 }); }
    else if (it.k === 'd' && d < 1.25) {
      if (M.keys > 0) { M.keys--; it.done = true; G.tiles[it.y * G.w + it.x] = T_FLOOR; G.mapVer++; Sound.play('break', 0.7); burstFx(it.x + 0.5, it.y + 0.5, 16, '#ffe46b', { smax: 3, life: 0.6 }); toast('🚪 ' + 'Двері відчинено!', 'good'); }
      else if (!it.warn || G.time - it.warn > 4) { it.warn = G.time; toast('🔒 ' + 'Зачинено. Потрібен ключ 🔑', 'bad'); }
    } else if (it.k === 'E' && d < 0.8) { mazeDone(); return; }
  }
};
function mazeDone() {
  const M = G.storyMz; M.over = true; const sv = stSave();
  sv.bolts += 15; sv.pos = ST.step + 1; saveSoon(); Sound.play('win'); setBanner('ВИХІД!', 'good', 1.6);
  const t = Math.floor(G.time), txt = '> ' + stTxt('ЛАБІРИНТ ПРОЙДЕНО') + '  ⏱ ' + Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0') + '  📦 ' + M.chests + '  +🔩15';
  setTimeout(() => { ST.fighting = false; if (G) G.paused = true; const el = document.getElementById('mzInfo'); if (el) el.remove(); ST.el.style.display = ''; Sound.stopMusic(); ST.maze = null; ST.scene = { kind: 'say', s: { t: 'say', who: 'sys', text: txt }, t: 0, chars: 0 }; }, 1200);
}
/* ---- малювання ключів, дверей, скринь і порталу ---- */
const _rbMZ = renderBattle;
renderBattle = function (dt) {
  _rbMZ(dt);
  const M = G && G.storyMz; if (!M) return;
  const c = R.ctx, ts = R.ts, ox = R.W / 2 - G.cam.x * ts, oy = R.H / 2 - G.cam.y * ts, t = R.t;
  c.save(); c.setTransform(R.k, 0, 0, R.k, 0, 0);
  for (const it of M.items) {
    if (it.done && it.k !== 'E') continue;
    const x = ox + (it.x + 0.5) * ts, y = oy + (it.y + 0.5) * ts;
    if (x < -ts || y < -ts || x > R.W + ts || y > R.H + ts) continue;
    c.font = Math.round(ts * (it.k === 'E' ? 0.9 : 0.7)) + 'px serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (it.k === 'E') { c.fillStyle = 'rgba(180,92,255,0.35)'; circPath(c, x, y, ts * (0.8 + Math.sin(t * 4) * 0.08)); c.fill(); c.lineWidth = ts * 0.07; for (let i = 0; i < 3; i++) { c.strokeStyle = i % 2 ? '#7ff0ff' : '#d6a2ff'; c.beginPath(); c.arc(x, y, ts * (0.2 + i * 0.18), t * 4 + i, t * 4 + i + 4); c.stroke(); } }
    else if (it.k === 'k') c.fillText('🔑', x, y - ts * 0.15 + Math.sin(t * 3 + it.x) * ts * 0.06);
    else if (it.k === 'c') c.fillText('📦', x, y - ts * 0.1);
    else if (it.k === 'd') { c.fillStyle = '#c98a3a'; c.fillRect(x - ts * 0.5, y - ts * 0.92, ts, ts * 1.32); c.strokeStyle = '#160c2c'; c.lineWidth = ts * 0.05; c.strokeRect(x - ts * 0.5, y - ts * 0.92, ts, ts * 1.32); c.fillText('🔒', x, y - ts * 0.3); }
  }
  /* темрява: видно тільки навколо гравця (у темних лабіринтах — ще менше) */
  if (G.player) { const p = G.player, r0 = M.C.dark ? 1.4 : 2.2, r1 = M.C.dark ? 3.6 : 4.8, g = c.createRadialGradient(ox + p.x * ts, oy + p.y * ts, ts * r0, ox + p.x * ts, oy + p.y * ts, ts * r1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.985)'); c.fillStyle = g; c.fillRect(0, 0, R.W, R.H); }
  c.restore();
};
/* міні-HUD лабіринту */
setInterval(() => {
  const M = G && G.storyMz; if (!M || UI.cur !== 'battle' || !HUD.el) return;
  let el = document.getElementById('mzInfo');
  if (!el) { el = document.createElement('div'); el.id = 'mzInfo'; HUD.el.appendChild(el); const lb = HUD.el.querySelector('.sc-lbl'); if (lb) lb.textContent = stTxt('ЛАБІРИНТ'); }
  const doors = M.items.filter((i) => i.k === 'd'), open = doors.filter((i) => i.done).length, t = Math.floor(G.time);
  el.innerHTML = '<span class="o2">🔑 ' + M.keys + ' · 🚪 ' + open + '/' + doors.length + ' · 📦 ' + M.chests + ' · ⏱ ' + Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0') + '</span><small class="o2">' + stTxt('Знайди вихід 🌀') + '</small>';
}, 300);
/* вихід через паузу */
const _exitMZ = UI.exitBattle;
UI.exitBattle = function (again) {
  if (G && G.storyMz && ST.on) { G = null; resetInput(); closeModal(); ST.fighting = false; ST.maze = null; ST.on = false; cancelAnimationFrame(ST.raf); if (ST.el) ST.el.remove(); ST.el = null; this.overlay('result', false); this.show('lobby'); saveSoon(); return; }
  return _exitMZ.call(this, again);
};
/* лабіринти в сценарії: на початку кожного розділу, після назви */
(function () {
  const where = [['Кошик', 'bin'], ['Бета-ліс', 'forest'], ['Кузня Цвяха', 'forge'], ['Пустеля багів', 'desert'], ['Сніговий сервер', 'snow'], ['Море пінгів', 'sea'], ['Арена ботів', 'bots'], ['Кімната Шепотуна', 'shep'], ['Палац коду', 'palace']];
  for (let i = STORY.length - 1; i >= 0; i--) {
    const s = STORY[i]; if (s.t !== 'title') continue;
    const hit = where.find((w) => s.text === w[0]); if (!hit) continue;
    let j = i + 1; while (j < STORY.length && STORY[j].t === 'say' && j - i < 3) j++;
    STORY.splice(j, 0, { t: 'maze', id: hit[1] });
  }
  for (const k in STORY_LABEL) delete STORY_LABEL[k];
  STORY.forEach((s, i) => { if (s.t === 'label') STORY_LABEL[s.id] = i; });
})();
(function () { const st = document.createElement('style'); st.textContent = '#mzInfo{position:absolute;left:50%;bottom:calc(var(--sb,0px) + 70px);transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:2px;pointer-events:none;z-index:4;font:900 20px/1.2 var(--font-body);color:#fff}#mzInfo small{font:800 15px/1.2 var(--font-body);color:#ffe46b}'; document.head.appendChild(st); })();
