/* ===================== НОВІ РЕЖИМИ: ЗОМБІ-ХВИЛІ, БОС ДНЯ, КЛУБНИЙ БІЙ ===================== */
MAPS.zarena = { mode: 'training', name: 'Покинута арена', theme: 'night', full: [
  '###########################',
  '#.........b.....b.........#',
  '#..x....J.........J....x..#',
  '#...##.......~.......##...#',
  '#...#....bb..~..bb....#...#',
  '#.......B....~....B.......#',
  '#..Q.....###...###.....Q..#',
  '#b.......#.......#.......b#',
  '#b...V.......H.......V...b#',
  '#b.......#.......#.......b#',
  '#........###...###........#',
  '#.......B.........B.......#',
  '#...#....bb.....bb....#...#',
  '#...##...W.......W...##...#',
  '#..x....J.........J....x..#',
  '#............1............#',
  '###########################',
] };
/* ---- спільне: запуск на полігоні з власною мапою ---- */
function launchSpecial(kind) {
  closeModal(); UI.specialNext = kind; S.trainSide = 'bottom'; UI.launch('training', false);
}
const _startMatchZ = startMatch;
startMatch = function (cfg) {
  const kind = cfg && cfg.modeId === 'training' ? UI.specialNext : null;
  if (kind) { UI.specialNext = null; cfg.mapId = 'zarena'; cfg.customMap = true; }
  const r = _startMatchZ(cfg);
  if (kind && G) {
    G.custom = false; G.special = kind;
    G.fighters = G.fighters.filter((f) => f.isPlayer);
    if (G.horror) G.horror = null;
    if (kind === 'zombie') { G.zombie = { wave: 0, kills: 0, breakT: 2.5 }; setBanner('ЗОМБІ-ХВИЛІ', 'info', 1.8); }
    if (kind === 'boss') bossSetup();
  }
  return r;
};
function edgeSpot() {
  for (let i = 0; i < 40; i++) {
    const side = Math.floor(Math.random() * 3), x = side === 0 ? 2 + Math.random() * (G.w - 4) : side === 1 ? 1.5 : G.w - 1.5, y = side === 0 ? 1.5 + Math.random() * 2 : 1.5 + Math.random() * (G.h - 6);
    const p = freeSpotNear(x, y); if (tileAt(p.x, p.y) === T_FLOOR && dist(p.x, p.y, G.player.x, G.player.y) > 6) return p;
  }
  return freeSpotNear(G.w / 2, 2);
}
function addBot(def, team, p, o) {
  const f = makeFighter(def, Object.assign({ name: def.name, level: 1, team, x: p.x, y: p.y, bot: true, skill: 0.5 }, o));
  f.vis = new Array(G.teams.length).fill(true); G.fighters.push(f); return f;
}
/* ---- зомбі ---- */
function zombieWave() {
  const Z = G.zombie; Z.wave++;
  const n = Math.min(12, 2 + Z.wave), pool = BRAWLERS.filter((b) => b.rarity !== 'ultra' && b.rarity !== 'legendary');
  for (let i = 0; i < n; i++) {
    const def = pick(pool), f = addBot(def, 1, edgeSpot(), { name: 'Зомбі', level: Math.min(11, 1 + Math.floor(Z.wave / 2)), skill: Math.min(0.85, 0.25 + Z.wave * 0.04) });
    f.zombie = true; f.maxHp = f.hp = f.maxHp * (0.5 + Z.wave * 0.07);
    f.look = Object.assign({}, f.look, { skin: '#8fd16a', body: shade(f.look.body || '#5a5a5a', -0.35) });
  }
  if (Z.wave % 5 === 0) { const f = addBot(BR.burmylo || pick(pool), 1, edgeSpot(), { name: 'Зомбі-велетень', level: 11, skill: 0.6 }); f.zombie = true; f.maxHp = f.hp = 14000 + Z.wave * 800; f.look = Object.assign({}, f.look, { skin: '#6fb04a' }); }
  setBanner('ХВИЛЯ ' + Z.wave, 'info', 1.6); Sound.play('warn');
}
function zombieUpdate(dt) {
  const Z = G.zombie; if (!Z || Z.over) return;
  G.fighters = G.fighters.filter((f) => !(f.zombie && f.dead && f.zgone));
  if (G.player.dead) { Z.over = true; specialEnd(); return; }
  if (!G.fighters.some((f) => f.zombie && !f.dead)) { Z.breakT -= dt; if (Z.breakT <= 0) { Z.breakT = 3; zombieWave(); } }
}
/* ---- бос дня ---- */
const BOSS_DEFS = ['ultra_kol', 'ultra_bez', 'ultra_bur', 'ultra_zor', 'ultra_chas'];
function bossToday() { return BR[BOSS_DEFS[hashStr(dayKey()) % BOSS_DEFS.length]] || BRAWLERS[0]; }
function bossSetup() {
  const def = bossToday(), b = addBot(def, 1, { x: G.w / 2, y: 3.5 }, { name: 'Бос: ' + def.name, level: 11, skill: 0.75 });
  b.isBoss = true; b.maxHp = b.hp = 70000; b.r = 0.62;
  const pool = BRAWLERS.filter((x) => x.rarity !== 'ultra');
  for (let i = 0; i < 2; i++) addBot(pick(pool), 0, freeSpotNear(G.player.x + (i ? 2 : -2), G.player.y), { name: pick(BOT_NAMES), level: 9, skill: 0.6 });
  G.bossFight = { boss: b, t: 150 };
  setBanner('БОС ДНЯ', 'info', 1.8);
}
function bossUpdate(dt) {
  const B = G.bossFight; if (!B || B.over) return;
  B.t -= dt; G.clock = Math.max(0, B.t);
  if (B.boss.dead || B.t <= 0) { B.over = true; specialEnd(); }
}
/* ---- спільний кінець ---- */
function specialEnd() {
  const p = G.player; G.state = 'end'; G.endT = 99;
  let r = {}, title = '', lines = '';
  if (G.zombie) {
    const Z = G.zombie, best = S.zBest || 0; S.zBest = Math.max(best, Z.wave);
    r = { coins: Z.wave * 25 + Z.kills * 5, pp: Z.wave * 4 };
    title = 'Зомбі-хвилі'; lines = '<p>' + 'Хвиля' + ': <b>' + Z.wave + '</b> · ' + 'Зомбі переможено' + ': <b>' + Z.kills + '</b></p><p class="muted">' + 'Рекорд: ' + S.zBest + '</p>';
  } else {
    const B = G.bossFight, dmg = Math.round(B.boss.maxHp - Math.max(0, B.boss.hp)), killed = B.boss.dead;
    const first = S.bossDay !== dayKey(); if (first) S.bossDay = dayKey();
    const k = first ? 1 : 0.2;
    r = { coins: Math.round((Math.min(70000, dmg) / 140 + (killed ? 300 : 0)) * k) }; if (killed && first) r.gems = 10;
    title = 'Бос дня'; lines = '<p>' + (killed ? '<b>' + 'Боса переможено!' + '</b>' : 'Бос вистояв.') + '</p><p>' + 'Шкода команди' + ': <b>' + fmt(dmg) + '</b></p><p class="muted">' + (first ? 'Повна нагорода — раз на день.' : 'Сьогодні вже була повна нагорода, тепер лише 20%.') + '</p>';
  }
  saveSoon();
  setTimeout(() => {
    if (!G) return; G.paused = true; Sound.stopMusic();
    const out = grant(r); refreshCurrencies();
    openModal({ title, body: lines + '<div class="rewards">' + out.map((it) => { const v = itemVis(it); return '<div class="rwi">' + v.ic + '<b class="o2 fit">' + esc(v.t) + '</b></div>'; }).join('') + '</div>', actions: [{ label: 'Ще раз', c: 'green', act: 'specialAgain' }, { label: 'У лобі', c: 'yellow', act: 'specialExit' }], onClose: () => { if (G && G.special) UI.exitBattle(); } });
    Sound.play('reward');
  }, 900);
}
ACT.specialAgain = function () { const k = G && G.special; if (G) G.special = null; closeModal(); UI.exitBattle(); if (k) setTimeout(() => launchSpecial(k), 80); };
ACT.specialExit = function () { if (G) G.special = null; closeModal(); UI.exitBattle(); };
const _killZ = kill;
kill = function (t, src) {
  const r = _killZ(t, src);
  if (G && G.special && t && t.kind === 'fighter' && t.team === 1) { t.respawnT = 0; t.zgone = true; if (G.zombie && t.zombie) G.zombie.kills++; }
  return r;
};
const _stepPlayZ = stepPlay;
stepPlay = function (dt) { _stepPlayZ(dt); if (G && G.state === 'play') { if (G.zombie) zombieUpdate(dt); if (G.bossFight) bossUpdate(dt); } };
/* у режимах без респауну гравця */
const _respawnZ = respawn;
respawn = function (f) { if (G && G.zombie && f.isPlayer) return; return _respawnZ(f); };
/* ---- картки в меню режимів ---- */
const _modesZ = SCREENS.modes;
SCREENS.modes = function () {
  const card = (act, c1, c2, icon, chip, name, sub) => '<button class="mcard" data-act="' + act + '" style="--m1:' + c1 + ';--m2:' + c2 + '"><span class="mi">' + ico(icon) + '</span><span class="mt"><span class="chip">' + chip + '</span><span class="mname o2 fit">' + name + '</span><span class="mmap o2 fit">' + sub + '</span></span></button>';
  const add = card('zombiePlay', '#5aa83a', '#1e4a22', 'boom', 'Хвилі', 'Зомбі-хвилі', 'Рекорд: ' + (S.zBest || 0)) +
    card('bossPlay', '#d8303c', '#5a0f1e', 'mFist', S.bossDay === dayKey() ? 'Пройдено сьогодні' : 'Раз на день', 'Бос дня', bossToday().name);
  const h = _modesZ.call(this); const i = h.lastIndexOf('</div></div>'); return h.slice(0, i) + add + h.slice(i);
};
ACT.zombiePlay = function () { launchSpecial('zombie'); };
ACT.bossPlay = function () { launchSpecial('boss'); };

/* ===================== КЛУБНИЙ БІЙ ===================== */
function clubWeek() { const d = new Date(); return d.getFullYear() + '-' + Math.floor((d - new Date(d.getFullYear(), 0, 1)) / 6048e5); }
function clubState() { const C = S.club; if (!C.war || C.war.wk !== clubWeek()) C.war = { wk: clubWeek(), pts: 0, wins: 0, games: 0, claimed: [] }; return C.war; }
const CLUB_GOALS = [{ p: 100, r: { coins: 300 } }, { p: 300, r: { drop: 'epic' } }, { p: 600, r: { gems: 20 } }, { p: 1000, r: { drop: 'legendary' } }];
ACT.clubBattle = function () {
  const W = clubState();
  const goals = CLUB_GOALS.map((g, i) => { const done = W.pts >= g.p, got = W.claimed.includes(i); const v = rewardVis(g.r); return '<div class="mrow2">' + ico('trophy') + '<div class="mt3"><b class="fit">' + g.p + ' ' + 'клубних очок' + '</b><small>' + esc(v.t) + ' ' + esc(v.n) + '</small></div>' + (got ? '<span class="muted">✓</span>' : B(done ? 'Забрати' : W.pts + '/' + g.p, 'clubClaim', { c: done ? 'green' : 'dark', cls: 'sm', arg: i, dis: !done })) + '</div>'; }).join('');
  openModal({ title: 'Клубний бій', cls: 'wide', body: '<p>' + 'Грай разом із учасниками клубу 3 на 3. Перемога дає +40 клубних очок, поразка — +10. Очки скидаються щотижня.' + '</p><p class="muted">' + 'Цього тижня: ' + W.pts + ' очок · ' + W.wins + ' перемог з ' + W.games + '</p><div class="mlist">' + goals + '</div>', actions: [{ label: 'У бій!', c: 'yellow', act: 'clubGo' }, { label: 'Закрити', c: 'dark', act: 'closeModal' }] });
};
ACT.clubClaim = function (i) { i = +i; const W = clubState(), g = CLUB_GOALS[i]; if (!g || W.pts < g.p || W.claimed.includes(i)) return; W.claimed.push(i); saveSoon(); closeModal(); const out = grant(g.r); if (g.r.drop) { UI.refresh(); UI.openDrop(); } else showRewards(out, 'Клубний бій'); };
ACT.clubGo = function () {
  closeModal();
  const mates = shuffle(S.club.members.slice()).slice(0, 2);
  UI.teamSlots = mates.map((m) => ({ name: m.name, brawler: BR[m.br] ? m.br : pick(BRAWLERS).id }));
  UI.clubNext = true;
  const mode = TEAM_MODES.includes(S.mode) ? S.mode : 'gem';
  UI.show('lobby'); UI.launch(mode, false);
};
const _startMatchC = startMatch;
startMatch = function (cfg) { if (UI.clubNext && cfg) { cfg.club = true; UI.clubNext = false; } return _startMatchC(cfg); };
const _showResultC = UI.showResult;
UI.showResult = function (o) {
  const club = G && G.cfg && G.cfg.club;
  const r = _showResultC.call(this, o);
  if (club) {
    const W = clubState(), win = o.result === 'win' || o.rank === 1, add = win ? 40 : 10;
    W.pts += add; W.games++; if (win) W.wins++; UI.teamSlots = [null, null];
    const who = pick(S.club.members); S.club.chat.push({ who: who.name, txt: win ? 'Круто зіграли! +' + add : 'Нічого, наступного разу! +' + add }); if (S.club.chat.length > 40) S.club.chat.shift();
    saveSoon(); setTimeout(() => toast('🛡️ +' + add + ' ' + 'клубних очок', 'good'), 600);
  }
  return r;
};
const _clubScr = SCREENS.club;
SCREENS.club = function () {
  const h = _clubScr.call(this), W = clubState();
  const btn = '<button class="btn yellow cl-war" data-act="clubBattle"><span class="lbl o2 fit">⚔️ ' + 'Клубний бій' + ' · ' + W.pts + '</span></button>';
  return h.replace('<div class="members scroller y">', btn + '<div class="members scroller y">');
};
(function () { const st = document.createElement('style'); st.textContent = '.cl-war{width:100%;height:54px;margin:6px 0 8px;flex:0 0 auto}'; document.head.appendChild(st); })();
/* ---- підпис режиму та смужка боса в HUD ---- */
function spHud() {
  if (!G || !G.special || !HUD.el) return;
  const lb = HUD.el.querySelector('.sc-lbl'); if (lb) lb.textContent = G.zombie ? 'ЗОМБІ-ХВИЛІ' : 'БОС ДНЯ';
  let el = document.getElementById('spInfo');
  if (!el) { el = document.createElement('div'); el.id = 'spInfo'; HUD.el.appendChild(el); }
  if (G.zombie) { const n = G.fighters.filter((f) => f.zombie && !f.dead).length; el.innerHTML = '<b class="o2">' + 'Хвиля' + ' ' + G.zombie.wave + '</b><span class="o2">🧟 ' + n + ' · 💀 ' + G.zombie.kills + '</span>'; }
  else if (G.bossFight) { const b = G.bossFight.boss, k = Math.max(0, b.hp / b.maxHp); el.innerHTML = '<b class="o2 fit">' + esc(b.name) + '</b><div class="sp-bar"><i style="width:' + (k * 100).toFixed(1) + '%"></i><span class="o2">' + fmt(Math.ceil(Math.max(0, b.hp))) + '</span></div><span class="o2">⏱ ' + Math.ceil(G.bossFight.t) + '</span>'; }
}
const _stepPlaySH = stepPlay;
stepPlay = function (dt) { _stepPlaySH(dt); if (G && G.special) { G.spHudT = (G.spHudT || 0) - dt; if (G.spHudT <= 0) { G.spHudT = 0.2; spHud(); } } };
(function () { const st = document.createElement('style'); st.textContent = '#spInfo{position:absolute;left:50%;top:calc(var(--st,0px) + 86px);transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:4px;pointer-events:none;z-index:4;font:900 18px/1.1 var(--font-body);color:#fff}#spInfo .sp-bar{position:relative;width:340px;height:22px;border-radius:11px;border:3px solid #160c2c;background:#3a1020;overflow:hidden}#spInfo .sp-bar i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#ff7a8a,#d8303c)}#spInfo .sp-bar span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:14px}'; document.head.appendChild(st); })();
