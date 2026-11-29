/* ===================== СЮЖЕТ: СПРАВЖНІ БОЇ GUN RUN У КВАДРАТНІЙ АРЕНІ ===================== */
/* локації: у кожного розділу своя тема й своя арена */
const STB = (base, o) => Object.assign({}, THEMES[base] || THEMES.meadow, o);
THEMES.st_bin = STB('cave', { floorA: '#2a2238', floorB: '#251e32', border: '#0a0612', wallTop: '#8a7bd6', wallSide: '#5b4fa0', wallDark: '#2a2050' });
THEMES.st_forest = STB('forest', { floorA: '#3e8a3a', floorB: '#367f33', border: '#0d2418' });
THEMES.st_forge = STB('desert', { floorA: '#5a2a14', floorB: '#4e2410', wallTop: '#ff8a1a', wallSide: '#b8560a', wallDark: '#5a2a08', border: '#1a0804', water: '#ff5a1a', waterHi: '#ffd08a', deco: '#7a3a1a' });
THEMES.st_desert = STB('desert', {});
THEMES.st_snow = STB(THEMES.snow ? 'snow' : 'night', {});
THEMES.st_sea = STB('night', { floorA: '#1a4a6a', floorB: '#174362', border: '#041a30', water: '#1a7ad8', waterHi: '#9fe0ff' });
THEMES.st_bots = STB('night', { floorA: '#3a1420', floorB: '#33111c', wallTop: '#ff4867', wallSide: '#a3142e', wallDark: '#4a0a14', border: '#14040a' });
THEMES.st_shep = STB('cave', { floorA: '#0c0814', floorB: '#090610', wallTop: '#3a1a4a', wallSide: '#22102e', border: '#000000', deco: '#1a0a20' });
THEMES.st_palace = STB('night', { floorA: '#16205a', floorB: '#131c50', wallTop: '#7ff0ff', wallSide: '#2a8ab0', wallDark: '#0a3a5a', border: '#05082a' });
THEMES.st_core = STB('night', { floorA: '#000000', floorB: '#060606', wallTop: '#ffffff', wallSide: '#bdbdbd', wallDark: '#666666', border: '#000000', deco: '#111111', bushA: '#444444', bushB: '#333333' });
THEMES.st_arena = STB('meadow', {});
const ST_ARENAS = {
  open: ['#################', '#H.............H#', '#...............#', '#...##.....##...#', '#...............#', '#.......J.......#', '#...............#', '#...##.....##...#', '#...............#', '#H.............H#', '#################'],
  bushes: ['#################', '#H.....bbb.....H#', '#...............#', '#.bb...#.#...bb.#', '#.bb.........bb.#', '#.......V.......#', '#.bb.........bb.#', '#.bb...#.#...bb.#', '#...............#', '#H.....bbb.....H#', '#################'],
  pillars: ['#################', '#H......#......H#', '#...............#', '#..#....B....#..#', '#...............#', '#.#....#.#....#.#', '#...............#', '#..#....B....#..#', '#...............#', '#H......#......H#', '#################'],
  water: ['#################', '#H.............H#', '#..~~.......~~..#', '#..~~...J...~~..#', '#...............#', '#Q.....~~~.....Q#', '#...............#', '#..~~.......~~..#', '#..~~...V...~~..#', '#H.............H#', '#################'],
  maze: ['#################', '#H..#.......#..H#', '#...#...W...#...#', '#...............#', '#.###..K.K..###.#', '#...............#', '#.###..K.K..###.#', '#...............#', '#...#...W...#...#', '#H..#.......#..H#', '#################'],
  box: ['#################', '#H.............H#', '#...............#', '#...............#', '#...............#', '#...............#', '#...............#', '#...............#', '#...............#', '#H.............H#', '#################'],
};
const ST_LOC = { bin: ['st_bin', 'pillars'], forest: ['st_forest', 'bushes'], forge: ['st_forge', 'pillars'], desert: ['st_desert', 'open'], snow: ['st_snow', 'open'], sea: ['st_sea', 'water'], bots: ['st_bots', 'maze'], shep: ['st_shep', 'box'], palace: ['st_palace', 'maze'], core: ['st_core', 'box'], arena: ['st_arena', 'open'], void: ['st_core', 'box'] };
/* хто б’ється яким бійцем і скільки хвилин має тривати бій */
const ST_FOE = {
  dummy: { base: 'pyrizhok', min: 2, lvl: 1, hp: 8000 }, crate: { base: 'burmylo', min: 1.5, lvl: 1, hp: 10000 }, bush: { base: 'kulbaba', min: 2, lvl: 2, hp: 16000 }, deer: { base: 'hayka', min: 2.5, lvl: 2, hp: 18000 },
  robo: { base: 'robo', min: 2, lvl: 3, hp: 15000 }, hour: { base: 'kometa', min: 4, lvl: 4, hp: 20000 }, bug: { base: 'vykhor', min: 4, lvl: 4, hp: 20000 }, cache: { base: 'snizhka', min: 5, lvl: 5, hp: 24000 },
  queen: { base: 'korolevna', min: 6, lvl: 6, hp: 27000 }, kraken: { base: 'ultra_bez', min: 7, lvl: 7, hp: 30000 }, bots: { base: 'klepka', min: 8, lvl: 8, hp: 30000, adds: 1 }, smith: { base: 'muliar', min: 7, lvl: 9, hp: 30000, adds: 1 },
  antivirus: { base: 'ultra_zor', min: 6, lvl: 9, hp: 32000 }, tsar: { base: 'tsar', min: 9, lvl: 10, hp: 38000 }, bob: { base: 'bob', min: 15, lvl: 11, hp: 55000 },
};
function stDefOf(id) { return BR[id] || pick(BRAWLERS.filter((b) => b.rarity !== 'ultra')); }
function stEstDps(def, lvl) { const a = def.attack, m = 1 + 0.1 * (lvl - 1); return (a.dmg || 800) * (a.count || 1) * m / (def.reload || 1.4) * 0.45; }
/* ---- старт бою ---- */
const _stLoopF = stLoop;
stLoop = function (now) { if (ST.on && ST.fighting) { ST.last = now; ST.raf = requestAnimationFrame(stLoop); return; } return _stLoopF(now); };
stStartBattle = function (id) {
  const E = FOES[id], F = ST_FOE[id] || { base: 'klepka', min: 3, lvl: 5 }, sv = stSave();
  const [theme, ar] = ST_LOC[ST.bg] || ST_LOC.void;
  const rows = ST_ARENAS[ar].map((r) => r.split(''));
  outer: for (let y = rows.length - 2; y > 0; y--) for (const dx of [0, 1, -1, 2, -2]) { const x = 8 + dx; if (rows[y][x] === '.') { rows[y][x] = '1'; break outer; } }
  MAPS.storybox = { mode: 'training', name: stTxt(E.name), theme, full: rows.map((r) => r.join('')) };
  ST.fighting = true; ST.el.style.display = 'none'; ST.ui.innerHTML = '';
  ST.fight = { id, E, F, spare: 0, weakT: 0, phaseHp: null, tSay: 3, tPat: 4, pat: 0, retries: (ST.fight && ST.fight.id === id ? ST.fight.retries : 0) };
  const lvl = clamp(1 + sv.gun * 2, 1, MAX_LVL);
  try { G = null; } catch (e) { /* */ }
  startMatch({ modeId: 'training', mapId: 'storybox', brawler: 'klepka', skin: 'base', level: lvl, gad: sv.gun >= 2, star: sv.gun >= 3, hyp: sv.gun >= 4, friends: [], skill: 0.5, ranked: false, customMap: true, storyFight: id });
  resetInput(); UI.enterBattle(); Sound.stopMusic(); Sound.startMusic('battle');
  setTimeout(() => { if (G && G.storyF) { G.banner = null; setBanner(stTxt(E.name), 'bad', 1.6); } }, 30);
};
const _startMatchSF = startMatch;
startMatch = function (cfg) {
  const r = _startMatchSF(cfg);
  if (!cfg || !cfg.storyFight || !G) return r;
  const Fi = ST.fight, E = Fi.E, F = Fi.F, sv = stSave();
  G.custom = false; G.storyF = Fi; G.horror = null;
  G.fighters = G.fighters.filter((f) => f.isPlayer);
  const p = G.player; p.spawn = { x: p.x, y: p.y }; G.cam.x = p.x; G.cam.y = p.y; p.name = stTxt('{name}');
  const bdef = stDefOf(F.base), blvl = clamp(F.lvl, 1, MAX_LVL);
  const boss = makeFighter(bdef, { name: stTxt(E.name), level: blvl, team: 1, x: G.w / 2, y: 2.5, bot: true, skill: clamp(0.3 + F.lvl * 0.05, 0.3, 0.85), gad: blvl >= 5, star: blvl >= 7, hyp: blvl >= 9 });
  if (E.look) boss.look = E.look(); if (E.draw === 'bob') boss.look = lookOf('bob', 'base');
  boss.storyBoss = true; boss.r = 0.55;
  /* союзники */
  const allies = Object.keys(sv.allies || {}).filter((k) => sv.allies[k]);
  for (const a of allies) {
    const A = ST_ALLY[a]; if (!A) continue;
    const af = makeFighter(stDefOf(A.base), { name: stTxt(A.name), level: clamp(blvl - 1, 1, MAX_LVL), team: 0, x: G.w / 2 + (allies.indexOf(a) ? 2 : -2), y: G.h - 2.5, bot: true, skill: 0.6 });
    if (A.look) af.look = A.look(); af.storyAlly = true; G.fighters.push(af);
  }
  /* здоров’я боса розраховане так, щоб бій тривав потрібні хвилини */
  const teamDps = stEstDps(p.def, clamp(1 + 2 * Math.max(0, Math.min(5, Math.floor(F.lvl / 2))), 1, MAX_LVL)) * (1 + allies.length * 0.6);
  boss.maxHp = boss.hp = F.hp || Math.round(F.min * 60 * teamDps / 100) * 100;
  if (Fi.phaseHp) boss.hp = Fi.phaseHp;
  G.fighters.push(boss); Fi.boss = boss;
  for (let i = 0; i < (F.adds || 0); i++) { const ad = makeFighter(stDefOf(F.base), { name: stTxt(E.name) + ' ' + (i + 2), level: Math.max(1, blvl - 2), team: 1, x: G.w / 2 + (i ? 3 : -3), y: 2.5, bot: true, skill: 0.55 }); if (E.look) ad.look = E.look(); ad.storyAdd = true; ad.maxHp = ad.hp = Math.round(boss.maxHp * 0.15); G.fighters.push(ad); }
  for (const f of G.fighters) f.vis = new Array(G.teams.length).fill(true);
  G.storyDark = (E.turns || []).some((t) => t.dark);
  return r;
};
/* ---- оновлення бою ---- */
const _stepSF = stepPlay;
stepPlay = function (dt) {
  _stepSF(dt);
  const Fi = G && G.storyF; if (!Fi || G.state !== 'play' || Fi.over) return;
  const b = Fi.boss, p = G.player, E = Fi.E;
  /* боси не воскресають, а помічники — так */
  for (const f of G.fighters) if (f.dead && f.storyBoss) f.respawnT = 0;
  if (p.dead) { stFightLost(); return; }
  if (b.dead) { stFightWon(false); return; }
  Fi.weakT = Math.max(0, Fi.weakT - dt); Fi.actCd = Math.max(0, (Fi.actCd || 0) - dt);
  /* фрази боса */
  Fi.tSay -= dt; if (Fi.tSay <= 0) { Fi.tSay = 9 + Math.random() * 6; const all = [].concat(E.turns || [], ...(E.phases || []).map((x) => x.turns)); const lines = all.map((t) => t.say).filter(Boolean).concat(E.idle || []); if (lines.length) { Fi.line = stTxt(pick(lines)); Fi.lineT = 5; emote(b, '💬'); } }
  if (Fi.lineT > 0) Fi.lineT -= dt;
  /* етапи боса з контрольними точками */
  if (E.phases) for (const ph of E.phases) { const at = ph.at * b.maxHp; if (b.hp <= at && !(Fi.donePh || []).includes(ph.at)) { Fi.donePh = (Fi.donePh || []).concat(ph.at); Fi.phaseHp = Math.round(at); setBanner(stTxt(ph.say).slice(0, 40), 'bad', 2.2); toast('⚑ ' + 'Контрольна точка! Якщо програєш — почнеш звідси', 'good'); Sound.play('warn'); } }
  /* спецатаки з візерунків */
  Fi.tPat -= dt;
  if (Fi.tPat <= 0 && !b.dead) {
    const k = b.hp / b.maxHp; let pool = E.turns || []; if (E.phases) { const ph = E.phases.find((x) => k <= x.at); if (ph) pool = ph.turns; }
    const T = pool[Fi.pat++ % Math.max(1, pool.length)] || { p: [['aimed', {}]] };
    Fi.tPat = Math.max(3, 8 - Fi.F.lvl * 0.45) + Math.random() * 2;
    for (const [kind, o] of T.p || []) stSpecial(kind, o || {}, b, Fi);
    if (T.dark) G.storyDarkT = 6;
  }
  if (G.storyDarkT > 0) G.storyDarkT -= dt;
};
/* кулі спецатак — справжні кулі GUN RUN, урон залежить від сили розділу */
function stShot(b, x, y, ang, sp, o) {
  if (!G || !G.storyF || G.storyF.over) return; const dmg = Math.round(p0maxHp() * (0.05 + Math.min(0.04, (G.storyF.F.lvl || 1) * 0.004)));
  const bl = makeBullet(b, b.team, x, y, ang, { speed: sp, range: o.range || 20, r: o.r || 0.2, shape: 'glow', pierce: false }, dmg, false, false);
  bl.storyCol = o.col;
}
function p0maxHp() { return G.player ? G.player.maxHp : 3800; }
function stSpecial(kind, o, b, Fi) {
  const W = G.w, H = G.h, p = G.player, n = (v) => Math.max(1, Math.round(v));
  if (kind === 'rain' || kind === 'fall') { for (let i = 0; i < n((o.rate || 4) * 2); i++) setTimeout(() => { if (G && G.storyF === Fi) stShot(b, 1.5 + Math.random() * (W - 3), 1.2, Math.PI / 2, 6 + (o.sp || 160) / 60, o); }, i * 120); }
  else if (kind === 'sides') { for (let i = 0; i < n((o.rate || 3) * 2); i++) setTimeout(() => { if (!G || G.storyF !== Fi) return; const L = Math.random() < 0.5; stShot(b, L ? 1.2 : W - 1.2, 1.5 + Math.random() * (H - 3), L ? 0 : Math.PI, 7, o); }, i * 150); }
  else if (kind === 'ring' || kind === 'bomb') { const cnt = o.n || 12; const cx = kind === 'bomb' ? 2 + Math.random() * (W - 4) : b.x, cy = kind === 'bomb' ? 2 + Math.random() * (H - 4) : b.y; const go = () => { if (!G || G.storyF !== Fi) return; for (let i = 0; i < cnt; i++) stShot(b, cx, cy, i * TAU / cnt, 6, o); }; if (kind === 'bomb') { G.zones.push({ kind: 'meteor', team: 1, owner: b, x: cx, y: cy, r: 0.9, t: 1, max: 1, heal: 0, dps: 0, tick: 99 }); setTimeout(go, 1000); } else go(); }
  else if (kind === 'spiral') { const arms = o.arms || 2; for (let i = 0; i < 18; i++) setTimeout(() => { if (!G || G.storyF !== Fi || b.dead) return; for (let j = 0; j < arms; j++) stShot(b, b.x, b.y, i * 0.35 + j * TAU / arms, 6.5, o); }, i * 110); }
  else if (kind === 'aimed' || kind === 'laser' || kind === 'home' || kind === 'blink') { const cnt = kind === 'laser' ? 6 : 4; for (let i = 0; i < cnt; i++) setTimeout(() => { if (!G || G.storyF !== Fi || b.dead || !p) return; const a = Math.atan2(p.y - b.y, p.x - b.x) + (kind === 'home' ? (Math.random() - 0.5) * 0.6 : 0); stShot(b, b.x, b.y, a, kind === 'laser' ? 13 : kind === 'home' ? 5 : 8, o); }, i * (kind === 'laser' ? 70 : 220)); }
  else if (kind === 'bars' || kind === 'low' || kind === 'wall') { const vert = kind !== 'wall' && Math.random() < 0.5, gap = Math.floor(Math.random() * ((vert ? H : W) - 4)) + 2; for (let i = 1; i < (vert ? H : W) - 1; i++) { if (Math.abs(i - gap) <= 1) continue; if (vert) stShot(b, 1.2, i + 0.5, 0, 6, o); else stShot(b, i + 0.5, 1.2, Math.PI / 2, 6, o); } }
  else if (kind === 'arrow') { for (let i = 0; i < 8; i++) setTimeout(() => { if (!G || G.storyF !== Fi || !p) return; const side = i % 4, x = side === 0 ? 1.2 : side === 1 ? W - 1.2 : p.x, y = side === 2 ? 1.2 : side === 3 ? H - 1.2 : p.y; stShot(b, x, y, Math.atan2(p.y - y, p.x - x), 8, o); }, i * 200); }
  else if (kind === 'drone') { if (G.fighters.filter((f) => f.storyAdd && !f.dead).length < 2) { const d = makeFighter(stDefOf('robo'), { name: 'Дрон', level: Math.max(1, Fi.F.lvl - 3), team: 1, x: 2 + Math.random() * (W - 4), y: 2, bot: true, skill: 0.5 }); d.storyAdd = true; d.maxHp = d.hp = Math.round(d.maxHp * 0.5); d.vis = new Array(G.teams.length).fill(true); G.fighters.push(d); } }
  else if (kind === 'squeeze') { G.zones.push({ kind: 'heal', team: 1, owner: b, x: p.x, y: p.y, r: 1.6, t: 2.4, max: 2.4, heal: 0, dps: p0maxHp() * 0.08, tick: 0.6 }); }
}
/* слабке місце після «ДІЇ» — шкода по босу ×1.5 */
const _dealSF = dealDamage;
dealDamage = function (t, amount, src, o) {
  if (G && G.storyF && t && t.storyBoss && G.storyF.weakT > 0) amount *= 1.5;
  return _dealSF(t, amount, src, o);
};
/* кулі боса — свого кольору */
/* темрява для темних босів */
const _rbSF = renderBattle;
renderBattle = function (dt) {
  _rbSF(dt);
  if (!G || !G.storyF || !(G.storyDarkT > 0)) return;
  const c = R.ctx, ts = R.ts, ox = R.W / 2 - G.cam.x * ts, oy = R.H / 2 - G.cam.y * ts, p = G.player;
  c.save(); c.setTransform(R.k, 0, 0, R.k, 0, 0);
  const g = c.createRadialGradient(ox + p.x * ts, oy + p.y * ts, ts * 1.5, ox + p.x * ts, oy + p.y * ts, ts * 4.5); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.93)');
  c.fillStyle = g; c.fillRect(0, 0, R.W, R.H); c.restore();
};
/* ---- HUD: ім’я, здоров’я боса, пощада, дія, речі ---- */
function stfHud() {
  const Fi = G && G.storyF; if (!Fi || !HUD.el) return;
  let el = document.getElementById('stfInfo');
  if (!el) {
    el = document.createElement('div'); el.id = 'stfInfo'; HUD.el.appendChild(el);
    const lb = HUD.el.querySelector('.sc-lbl'); if (lb) lb.textContent = stTxt('СЮЖЕТ');
    const bt = document.createElement('div'); bt.id = 'stfBtns'; HUD.el.appendChild(bt);
    bt.innerHTML = '<button class="btn yellow sm" data-stfa="act"><span class="lbl o2 fit">💬 ' + 'ДІЯ' + '</span></button><button class="btn blue sm" data-stfa="item"><span class="lbl o2 fit">🎒 ' + 'РЕЧІ' + '</span></button><button class="btn green sm" data-stfa="mercy"><span class="lbl o2 fit">🕊️ ' + 'ПОЩАДА' + '</span></button>';
    bt.querySelectorAll('[data-stfa]').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); stfAction(b.dataset.stfa); }, true));
  }
  const b = Fi.boss, k = Math.max(0, b.hp / b.maxHp), E = Fi.E;
  const mins = Math.floor(G.time / 60), secs = Math.floor(G.time % 60);
  el.innerHTML = '<b class="o2 fit">' + esc(stTxt(E.name)) + '</b><div class="sp-bar"><i style="width:' + (k * 100).toFixed(1) + '%"></i><span class="o2">' + fmt(Math.ceil(Math.max(0, b.hp))) + '</span></div>' + (Fi.lineT > 0 && Fi.line ? '<i class="stf-line o2">«' + esc(Fi.line) + '»</i>' : '') + '<span class="o2">' + (E.spareNeed < 99 ? '🕊️ ' + Math.min(Fi.spare, E.spareNeed) + '/' + E.spareNeed + (k > stMercyHp(Fi) ? ' · ' + stTxt('ослаб до') + ' ' + Math.round(stMercyHp(Fi) * 100) + '%' : ' ✔') + ' · ' : '') + '⏱ ' + mins + ':' + String(secs).padStart(2, '0') + (Fi.weakT > 0 ? ' · 🎯 ×1.5' : '') + '</span>';
  const m = document.querySelector('#stfBtns [data-stfa="mercy"]'); if (m) m.classList.toggle('dark', !!stMercyWhy(Fi)); const ab = document.querySelector('#stfBtns [data-stfa="act"]'); if (ab) ab.classList.toggle('dark', Fi.actCd > 0);
}
setInterval(() => { if (G && G.storyF && UI.cur === 'battle') stfHud(); }, 250);
function stfAction(k) {
  const Fi = G && G.storyF; if (!Fi || Fi.over) return;
  const sv = stSave(), E = Fi.E; Sound.play('click');
  if (k === 'mercy') {
    const why = stMercyWhy(Fi);
    if (!why) { stFightWon(true); return; }
    toast(stTxt(why), 'bad'); return;
  }
  G.paused = true;
  const resume = () => { closeModal(); if (G) G.paused = false; };
  ACT.stfResume = resume;
  if (k === 'act') {
    if (Fi.actCd > 0) { G.paused = false; toast('⏳ ' + 'Зачекай' + ' ' + Math.ceil(Fi.actCd) + ' с — суперник ще не готовий слухати', 'bad'); return; }
    ACT.stfAct = (i) => { const a = E.acts[+i]; Fi.used = Fi.used || {}; if (Fi.used[i]) { resume(); toast(stTxt('Це вже не діє. Спробуй щось інше.'), 'bad'); return; } Fi.used[i] = 1; Fi.actCd = 10; Fi.spare += a.sp || 0; if (a.heal) heal(G.player, G.player.maxHp * 0.2, G.player); if (a.weak) Fi.weakT = 8; resume(); toast(stTxt(a.txt) + '', 'good'); };
    openModal({ title: '💬 ' + 'ДІЯ', body: '<p class="muted">' + 'Гра на паузі. Обери, що зробити:' + '</p>', actions: E.acts.map((a, i) => ({ label: stTxt(a.n), c: Fi.used && Fi.used[i] ? 'dark' : 'yellow', act: 'stfAct', arg: i, dis: !!(Fi.used && Fi.used[i]) })).concat([{ label: '◀', c: 'dark', act: 'stfResume' }]), onClose: () => { if (G) G.paused = false; } });
  } else {
    ACT.stfItem = (w) => { if (w === 'pie' && sv.pie > 0) { sv.pie--; heal(G.player, G.player.maxHp * 0.3, G.player); } else if (w === 'can' && sv.can > 0) { sv.can--; heal(G.player, G.player.maxHp * 0.6, G.player); G.player.boostT = 4; G.player.boostF = 1.3; } Sound.play('heal'); saveSoon(); resume(); };
    openModal({ title: '🎒 ' + 'РЕЧІ', body: '<p class="muted">' + 'Гра на паузі.' + '</p>', actions: [{ label: '🥧 ×' + sv.pie + ' (+30%)', c: sv.pie ? 'green' : 'dark', act: 'stfItem', arg: 'pie', dis: !sv.pie }, { label: '🥤 ×' + sv.can + ' (+60%)', c: sv.can ? 'green' : 'dark', act: 'stfItem', arg: 'can', dis: !sv.can }, { label: '◀', c: 'dark', act: 'stfResume' }], onClose: () => { if (G) G.paused = false; } });
  }
}
/* ---- кінець бою ---- */
function stBackToStory() {
  ST.fighting = false; if (G) G.paused = true;
  const st = document.getElementById('stfInfo'); if (st) st.remove(); const sb = document.getElementById('stfBtns'); if (sb) sb.remove();
  ST.el.style.display = ''; Sound.stopMusic();
}
function stFightWon(spared) {
  const Fi = G.storyF; if (Fi.over) return; Fi.over = true;
  const E = Fi.E, sv = stSave();
  if (E.boltsWin) sv.bolts += E.boltsWin; if (E.partsWin) sv.parts += E.partsWin; if (spared && E.spareBonus) sv.bolts += E.spareBonus;
  sv.flags['beat_' + Fi.id] = spared ? 'spare' : 'fight';
  if (spared) sv.flags.spares = (sv.flags.spares || 0) + 1; else sv.flags.kills = (sv.flags.kills || 0) + 1;
  Fi.phaseHp = null; ST.fight = null;
  sv.pos = ST.step + 1; saveSoon();
  setBanner(spared ? 'ПОЩАДА' : 'ПЕРЕМОГА!', 'good', 2); Sound.play('win');
  if (spared) { Fi.boss.hp = 0; Fi.boss.dead = true; }
  for (const f of G.fighters) if (f.team === 1 && !f.dead) { f.dead = true; burstFx(f.x, f.y, 14, '#ffffff', { smax: 3, life: 0.6 }); }
  const txt = (spared ? stTxt(E.spareTxt || 'Ти пощадив суперника.') : stTxt(E.winTxt || 'Перемога!')) + '  +🔩' + ((E.boltsWin || 0) + (spared && E.spareBonus ? E.spareBonus : 0)) + (E.partsWin ? '  +⚙️' + E.partsWin : '') + '  ⏱ ' + Math.floor(G.time / 60) + ':' + String(Math.floor(G.time % 60)).padStart(2, '0');
  setTimeout(() => { stBackToStory(); ST.scene = { kind: 'say', s: { t: 'say', who: 'sys', text: txt }, t: 0, chars: 0 }; }, 1800);
}
function stFightLost() {
  const Fi = G.storyF; if (Fi.over) return; Fi.over = true; G.paused = true; stSave().deaths++; saveSoon();
  Sound.stopMusic(); Sound.play('lose');
  openModal({ title: 'ПРОГРАШ', noClose: true, body: '<p>' + (Fi.phaseHp ? 'Не здавайся! Почнеш з контрольної точки.' : 'Не здавайся! Спробуй ще раз — або поговори з ним через «ДІЯ».') + '</p>', actions: [{ label: 'Ще раз', c: 'green', act: 'stfRetry' }, { label: 'Вийти з сюжету', c: 'dark', act: 'stfQuit' }] });
}
ACT.stfRetry = function () { closeModal(); const id = ST.fight.id; const ph = ST.fight.phaseHp, d = ST.fight.donePh; stStartBattle(id); ST.fight.phaseHp = ph; ST.fight.donePh = d; if (ph && ST.fight.boss) ST.fight.boss.hp = ph; };
ACT.stfQuit = function () { closeModal(); ST.fighting = false; ST.fight = null; storyExit(); };
/* вихід з бою через паузу — це вихід із сюжету */
const _exitSF = UI.exitBattle;
UI.exitBattle = function (again) {
  if (G && G.storyF && ST.on) { const g = G; G = null; resetInput(); closeModal(); ST.fighting = false; ST.fight = null; ST.on = false; cancelAnimationFrame(ST.raf); if (ST.el) ST.el.remove(); ST.el = null; void g; this.overlay('result', false); this.show('lobby'); saveSoon(); return; }
  return _exitSF.call(this, again);
};
storyExit = function () {
  ST.on = false; ST.fighting = false; cancelAnimationFrame(ST.raf); if (ST.el) ST.el.remove(); ST.el = null; ST.B = null; ST.scene = null; ST.ui = null;
  saveSoon(); Sound.stopMusic();
  if (G) { G.paused = false; G.storyF = null; _exitSF.call(UI, false); } else UI.show('lobby');
};
/* ---- союзники й зрадник ---- */
const ST_ALLY = {
  robo: { name: 'Бот Цвяха', base: 'robo', look: () => FOES.robo.look() },
  queen: { name: 'Сніжна Королівна', base: 'korolevna' },
  deer: { name: 'Бета-Олень', base: 'hayka', look: () => Object.assign({}, ANIMAL_LOOK) },
};
const _stNextA = stNext;
stNext = function () {
  const sv = stSave();
  while (ST.step < ST.script.length) {
    const s = ST.script[ST.step];
    if (s.t === 'ally') { sv.allies = sv.allies || {}; sv.allies[s.id] = s.on !== false; ST.step++; continue; }
    if (s.t === 'gunup') { sv.gun = Math.min(GUNS.length - 1, sv.gun + 1); ST.scene = { kind: 'say', s: { t: 'say', who: 'sys', text: '> ' + stTxt('ЗБРОЮ ПОКРАЩЕНО:') + ' ' + stTxt(GUNS[sv.gun].n) }, t: 0, chars: 0 }; Sound.play('upgrade'); saveSoon(); return; }
    if (s.t === 'ifally') { const on = sv.flags['beat_' + s.k] === 'spare'; if (on) { sv.allies = sv.allies || {}; sv.allies[s.id] = true; } ST.step++; continue; }
    break;
  }
  return _stNextA();
};
(function () {
  const st = document.createElement('style');
  st.textContent = '#stfInfo{position:absolute;left:50%;top:calc(var(--st,0px) + 86px);transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:4px;pointer-events:none;z-index:4;font:900 18px/1.1 var(--font-body);color:#fff;max-width:420px}#stfInfo .sp-bar{position:relative;width:360px;height:22px;border-radius:11px;border:3px solid #160c2c;background:#3a1020;overflow:hidden}#stfInfo .sp-bar i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#ff7a8a,#d8303c)}#stfInfo .stf-line{font:800 16px/1.2 var(--font-body);color:#ffe46b;font-style:normal;text-align:center}#stfInfo .sp-bar span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:14px}' +
    '#stfBtns{position:absolute;left:calc(var(--sl,0px) + 14px);top:calc(var(--st,0px) + 96px);display:flex;flex-direction:column;gap:8px;z-index:6}#stfBtns .btn{width:150px;height:48px}';
  document.head.appendChild(st);
})();

/* стіни арени не руйнуються */
const _breakSF = breakRadius;
breakRadius = function (x, y, r) {
  const out = _breakSF(x, y, r);
  if (G && G.storyF) { let ch = false; for (let tx = 0; tx < G.w; tx++) for (const ty of [0, G.h - 1]) if (G.tiles[ty * G.w + tx] !== T_WALL) { G.tiles[ty * G.w + tx] = T_WALL; ch = true; } for (let ty = 0; ty < G.h; ty++) for (const tx of [0, G.w - 1]) if (G.tiles[ty * G.w + tx] !== T_WALL) { G.tiles[ty * G.w + tx] = T_WALL; ch = true; } if (ch) G.mapVer++; }
  return out;
};

/* ---- пощада: лише коли суперник вислухав тебе І ослаб ---- */
function stMercyHp(Fi) { return Fi.id === 'bob' ? 0.3 : 0.5; }
function stMercyWhy(Fi) {
  const E = Fi.E, sv = stSave(), b = Fi.boss;
  if (E.spareNeed >= 99) return 'Цього суперника не можна пощадити.';
  if (Fi.spare < E.spareNeed) return E.noSpare || 'Він ще не готовий слухати. Спробуй «ДІЯ».';
  if (b && b.hp / b.maxHp > stMercyHp(Fi)) return 'Він ще надто сильний, щоб здатися. Спершу ослаб його до ' + Math.round(stMercyHp(Fi) * 100) + '%.';
  if (Fi.id === 'bob' && sv.flags.deal) return 'Боб сміється: «Ти взяв мою зброю. Ти — мій». Пощада не діє.';
  return '';
}
/* ---- вороги в сюжеті б’ють слабше, а після кожного програшу — ще слабше ---- */
const _dealSF2 = dealDamage;
dealDamage = function (t, amount, src, o) {
  if (G && G.storyF && t && (t.isPlayer || t.storyAlly) && src && src.team === 1) { const tries = (G.storyF.retries || 0); amount *= (src.storyBoss ? 0.55 : 0.35) * Math.max(0.5, 1 - tries * 0.1); }
  return _dealSF2(t, amount, src, o);
};
const _retrySF = ACT.stfRetry;
ACT.stfRetry = function () { const n = (ST.fight && ST.fight.retries || 0) + 1; _retrySF(); if (ST.fight) ST.fight.retries = n; if (n >= 2) toast('💪 ' + 'Суперник трохи втомився: б’є слабше', 'good'); };
