/* ===================== РІЗНЕ: ФІЛЬТР РІДКОСТІ, ВИХІД З КЛУБУ, АДМІНКА, ЧАТ КОМАНДИ, ОКЕАНИ, ЦУНАМІ ===================== */
/* ---- фільтр бійців за рідкістю ---- */
const BR_RARS = ['all', 'common', 'rare', 'super', 'epic', 'mythic', 'legendary', 'ultra'];
const _bsRar = SCREENS.brawlers;
SCREENS.brawlers = function () {
  const want = UI.brar && UI.brar !== 'all' ? UI.brar : null, real = BRAWLERS.slice();
  if (want) { BRAWLERS.length = 0; real.forEach((d) => { if (d.rarity === want) BRAWLERS.push(d); }); }
  let h; try { h = _bsRar.call(this); } finally { if (want) { BRAWLERS.length = 0; real.forEach((d) => BRAWLERS.push(d)); } }
  const chips = '<div class="rarchips scroller x">' + BR_RARS.map((k) => { const R0 = RARITY[k]; const n = k === 'all' ? real.length : real.filter((d) => d.rarity === k).length; return '<button class="rchip ' + ((UI.brar || 'all') === k ? 'on' : '') + '" data-act="brar" data-arg="' + k + '" style="' + (R0 ? '--r1:' + R0.c1 + ';--r2:' + (R0.c2 || R0.c1) : '') + '"><span class="o2">' + (k === 'all' ? 'Усі рідкості' : esc(R0 ? R0.name : k)) + ' · ' + n + '</span></button>'; }).join('') + '</div>';
  return h.replace('<div class="bfilter">', '<div class="bfilter">' + chips);
};
ACT.brar = function (k) { UI.brar = k; UI.render('brawlers'); };
const CLUB_NAMES2 = ['Нічні Сови', 'Залізні Кулаки', 'Веселі Кактуси', 'Бойові Пиріжки', 'Зоряні Вовки', 'Тигри Арени', 'Сніжні Барси', 'Блискавки', 'Котики-Воїни', 'Лицарі Полігону', 'Пірати Пінгу', 'Дракони Півночі'];
/* ---- клуб: можна вийти й вступити в інший або створити свій ---- */
const _clubOut = SCREENS.club;
SCREENS.club = function () {
  if (!S.clubOut) return _clubOut.call(this).replace('<div class="members scroller y">', B('🚪 ' + 'Вийти з клубу', 'clubLeave', { c: 'red', cls: 'sm clleave' }) + '<div class="members scroller y">');
  if (!UI.clubOpts) { const nm = shuffle(CLUB_NAMES2.slice()); UI.clubOpts = [0, 1, 2, 3].map((i) => { const c = genClub(); c.name = nm[i]; c.tag = '#' + Math.random().toString(36).slice(2, 7).toUpperCase(); c.members = c.members.slice(0, 5 + Math.floor(Math.random() * 20)); return c; }); }
  const list = UI.clubOpts.map((c, i) => '<div class="mrow2"><div class="mt3"><b class="fit">' + esc(c.name) + '</b><small>' + c.tag + ' · 👥 ' + (c.members.length + 1) + '/30 · 🏆 ' + fmtK(c.members.reduce((s, m) => s + m.tr, 0)) + '</small></div>' + B('Вступити', 'clubJoin', { c: 'green', cls: 'sm', arg: i }) + '</div>').join('');
  return header('Клуб') + '<div class="body"><div class="cl-out panel"><div class="h3 o2">' + 'Ти поки що без клубу' + '</div><p class="muted">' + 'Вступи в один із клубів або створи свій.' + '</p><div class="mlist scroller y">' + list + '</div><div class="acc-btns">' + B('➕ ' + 'Створити свій клуб', 'clubCreate', { c: 'yellow' }) + B('↻ ' + 'Інші клуби', 'clubMore', { c: 'blue', cls: 'sm' }) + '</div></div></div>';
};
ACT.clubLeave = function () { UI.onYes = () => { S.clubOut = true; UI.clubOpts = null; saveSoon(); UI.show('club'); }; openModal({ title: '🚪 ' + 'Вийти з клубу?', body: '<p>' + 'Ти покинеш клуб «' + esc(S.club.name) + '». Потім зможеш вступити в інший або створити свій.' + '</p>', actions: [{ label: 'Вийти', c: 'red', act: 'confirmYes' }, { label: 'Скасувати', c: 'dark', act: 'closeModal' }] }); };
ACT.clubJoin = function (i) { const c = UI.clubOpts && UI.clubOpts[+i]; if (!c) return; S.club = c; S.clubOut = false; UI.clubOpts = null; saveSoon(); toast('🎉 ' + 'Ти в клубі «' + c.name + '»!', 'good'); UI.show('club'); };
ACT.clubCreate = function () { const c = genClub(); c.name = (S.name || 'Мій') + ' Club'; c.members = c.members.slice(0, 3); c.chat = [{ who: S.name, txt: 'Ласкаво просимо в мій клуб!', me: true }]; S.club = c; S.clubOut = false; saveSoon(); toast('🏰 ' + 'Клуб створено! Назву зміниш у налаштуваннях', 'good'); UI.show('club'); };
ACT.clubMore = function () { UI.clubOpts = null; UI.render('club'); };
const _clubBattleOut = ACT.clubBattle;
ACT.clubBattle = function () { if (S.clubOut) { toast('Спершу вступи в клуб', 'bad'); return; } return _clubBattleOut.apply(this, arguments); };
/* ---- адмінка: свої числа, швидкість, прохід крізь стіни, безкінечний гаджет ---- */
const _adminX = ACT.admin;
ACT.admin = function (tab) {
  _adminX(tab);
  if (!isAdmin()) return;
  const box = document.querySelector('#modal .mlist'); if (!box) return;
  tab = tab || 'res';
  const wrap = document.createElement('div');
  if (tab === 'res') {
    wrap.innerHTML = '<div class="adm-x"><div class="h3 o2">✍️ ' + 'Своя кількість' + '</div><input class="minput" id="admAmt" type="number" inputmode="numeric" value="1000" min="1" max="99999999">' +
      '<div class="acc-btns">' + [['gems', '💎'], ['coins', '🪙'], ['pp', '⚡'], ['dust', '✨'], ['tr', '🏆'], ['xp', '⭐ XP']].map(([k, e]) => B(e + ' ' + 'Дати', 'admAmt', { c: 'green', cls: 'sm', arg: k })).join('') + '</div>' +
      '<div class="h3 o2">🎁 ' + 'Роздати всім гравцям' + '</div><div class="acc-btns">' + B('💎 ' + 'Кристали всім', 'admGiftX', { c: 'yellow', cls: 'sm', arg: 'gems' }) + B('🪙 ' + 'Монети всім', 'admGiftX', { c: 'yellow', cls: 'sm', arg: 'coins' }) + '</div><small class="muted">' + 'Береться число з поля вище.' + '</small></div>';
    box.prepend(wrap);
  } else if (tab === 'fight') {
    const A = S.adm || {};
    wrap.innerHTML = '<div class="adm-x"><div class="h3 o2">🏃 ' + 'Швидкість бігу' + ': ×<b id="admSpdV">' + (A.spd || 1) + '</b></div><input id="admSpd" type="range" min="1" max="6" step="0.5" value="' + (A.spd || 1) + '" style="width:100%">' +
      '<div class="acc-btns">' + B((A.clip ? '✅ ' : '') + '👻 ' + 'Крізь стіни', 'admT', { c: A.clip ? 'yellow' : 'dark', cls: 'sm', arg: 'clip' }) + B((A.gad ? '✅ ' : '') + '♾️ ' + 'Безкінечний гаджет', 'admT', { c: A.gad ? 'yellow' : 'dark', cls: 'sm', arg: 'gad' }) + B((A.ammo ? '✅ ' : '') + '🔫 ' + 'Безкінечні набої', 'admT', { c: A.ammo ? 'yellow' : 'dark', cls: 'sm', arg: 'ammo' }) + '</div></div>';
    box.prepend(wrap);
    const r = document.getElementById('admSpd'); if (r) r.addEventListener('input', () => { S.adm = S.adm || {}; S.adm.spd = +r.value; const v = document.getElementById('admSpdV'); if (v) v.textContent = r.value; saveSoon(); });
  }
};
ACT.admAmt = function (k) {
  if (!isAdmin()) return; const n = Math.max(0, Math.min(99999999, Math.floor(+((document.getElementById('admAmt') || {}).value) || 0))); if (!n) { toast('Напиши число', 'bad'); return; }
  if (k === 'tr') { const b = S.b[S.sel]; b.tr += n; b.best = Math.max(b.best || 0, b.tr); S.best = Math.max(S.best || 0, totalTr()); }
  else if (k === 'xp') { grant({ xp: n }); }
  else S[k] = (S[k] || 0) + n;
  saveSoon(); refreshCurrencies(); toast('+' + fmt(n), 'good');
};
ACT.admGiftX = function (k) {
  if (!isAdmin() || !NET.db) return; const n = Math.max(1, Math.min(100000, Math.floor(+((document.getElementById('admAmt') || {}).value) || 0)));
  const g = { id: 'g' + netNow(), at: netNow(), by: S.name }; g[k] = n;
  NET.db.ref('admin/gift').set(g).then(() => toast('Подарунок надіслано всім!', 'good')).catch((e) => { netWarn(e); toast('Не вдалося. Перевір правила бази', 'bad'); });
};
ACT.admT = function (k) { if (!isAdmin()) return; S.adm = S.adm || {}; S.adm[k] = !S.adm[k]; saveSoon(); ACT.admin('fight'); };
/* подарунок може бути й монетами */
(function () {
  let on = false;
  setInterval(() => {
    if (on || NET.state !== 'ready' || !NET.db) return; on = true;
    NET.db.ref('admin/gift').on('value', (s) => { const v = s.val(); if (!v || !v.id || !v.coins || netNow() - v.at > 7 * 864e5) return; S.giftsC = S.giftsC || []; if (S.giftsC.includes(v.id)) return; S.giftsC.push(v.id); grant({ coins: v.coins }); refreshCurrencies(); saveSoon(); toast('🎁 +' + v.coins + ' 🪙', 'good'); });
  }, 2500);
})();
const _speedAdm = speedOf;
speedOf = function (f) { const s = _speedAdm(f); if (G && f === G.player && admOn('spd') && S.adm.spd > 1) return s * S.adm.spd; return s; };
let ADM_CLIP = false;
const _blocksAdm = blocksMove;
blocksMove = function (tx, ty) { if (ADM_CLIP && tAt(tx, ty) !== -1) return false; return _blocksAdm(tx, ty); };
const _moveAdm = moveCollide;
moveCollide = function (e, dx, dy) { if (G && e === G.player && admOn('clip')) { ADM_CLIP = true; try { return _moveAdm(e, dx, dy); } finally { ADM_CLIP = false; } } return _moveAdm(e, dx, dy); };
const _unstickAdm = unstick;
unstick = function (f) { if (G && f === G.player && admOn('clip')) return; return _unstickAdm(f); };
const _stepAdm = stepPlay;
stepPlay = function (dt) { _stepAdm(dt); if (!G || !G.player) return; const p = G.player; if (admOn('gad') && p.hasGad) { p.gadLeft = 3; p.gadCd = 0; } if (admOn('ammo')) p.ammo = p.maxAmmo || 3; };
/* ---- чат команди в бою ---- */
const TCHAT_QUICK = ['Атакуємо!', 'Захищаємо!', 'Допоможіть!', 'Молодці!', 'Відступаємо!', 'Збираємо самоцвіти!'];
const TCHAT_BOT = ['Ок!', 'Йду!', 'Зрозумів!', 'Тримаюсь!', 'Погнали!', '👍'];
function tcShow(f, txt) { if (!f) return; f.chatTxt = String(txt).slice(0, 60); f.chatT = 4; const log = (G.tcLog = G.tcLog || []); log.push({ who: f.name || '?', txt: f.chatTxt, me: f === G.player }); if (log.length > 5) log.shift(); tcDraw(); }
function tcDraw() { const el = document.getElementById('tcLog'); if (!el || !G) return; el.innerHTML = (G.tcLog || []).map((m) => '<div class="' + (m.me ? 'me' : '') + '"><b>' + esc(m.who) + ':</b> ' + esc(m.txt) + '</div>').join(''); }
function tcSend(txt) {
  if (!G || !G.player || !txt) return; txt = String(txt).trim().slice(0, 60); if (!txt) return;
  tcShow(G.player, txt); Sound.play('click');
  if (G.net && NET.db && NET.roomCode) { try { NET.db.ref('rooms/' + NET.roomCode + '/tchat').push({ t: txt, team: G.player.team, n: S.name, uid: NET.user && NET.user.uid, at: netNow() }); } catch (e) { /* без мережі — лише локально */ } }
  else { const mates = G.fighters.filter((f) => !f.dead && f !== G.player && f.team === G.player.team); if (mates.length) { const m = pick(mates); setTimeout(() => { if (G && !m.dead) tcShow(m, pick(TCHAT_BOT)); }, 700 + Math.random() * 900); } }
}
ACT.tcOpen = function () {
  if (!G || G.storyF || G.storyWorld || G.isl) return; G.tcWasPaused = G.paused;
  ACT.tcQ = (i) => { closeModal(); tcSend(TCHAT_QUICK[+i]); };
  ACT.tcGo = () => { const v = (document.getElementById('tcIn') || {}).value; closeModal(); tcSend(v); };
  openModal({ title: '💬 ' + 'Чат команди', body: '<input class="minput" id="tcIn" maxlength="60" placeholder="' + 'Напиши команді…' + '">', actions: TCHAT_QUICK.map((t, i) => ({ label: t, c: 'blue', act: 'tcQ', arg: i })).concat([{ label: 'Надіслати', c: 'green', act: 'tcGo' }]), cls: 'isgrid' });
  setTimeout(() => { const i = document.getElementById('tcIn'); if (i) { i.focus(); i.addEventListener('keydown', (e) => { if (e.key === 'Enter') ACT.tcGo(); }); } }, 50);
};
const _startTC = startMatch;
startMatch = function (cfg) {
  const r = _startTC(cfg);
  if (G && G.net && NET.db && NET.roomCode) { const code = NET.roomCode, t0 = netNow(); try { const ref = NET.db.ref('rooms/' + code + '/tchat'); ref.off(); ref.on('child_added', (s) => { const v = s.val(); if (!v || v.at < t0 - 2000 || !G || !G.player || (NET.user && v.uid === NET.user.uid) || v.team !== G.player.team) return; const f = G.fighters.find((x) => x.name === v.n) || null; if (f) tcShow(f, v.t); else { (G.tcLog = G.tcLog || []).push({ who: v.n, txt: v.t }); tcDraw(); } }); } catch (e) { /* без мережі */ } }
  return r;
};
const _stepTC = stepPlay;
stepPlay = function (dt) {
  _stepTC(dt);
  if (!G || !HUD.el || UI.cur !== 'battle' || G.storyF || G.storyWorld || G.isl) return;
  const teamGame = G.fighters.some((f) => f !== G.player && f.team === (G.player && G.player.team) && !f.dummy);
  let b = document.getElementById('tcBtn');
  if (teamGame && !b) { b = document.createElement('button'); b.id = 'tcBtn'; b.className = 'btn blue sq'; b.innerHTML = '<span class="lbl o2">💬</span>'; b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); setTimeout(ACT.tcOpen, 160); }, true); HUD.el.appendChild(b); const lg = document.createElement('div'); lg.id = 'tcLog'; HUD.el.appendChild(lg); tcDraw(); }
  for (const f of G.fighters) if (f.chatT > 0) f.chatT -= dt;
};
const _rbTC = renderBattle;
renderBattle = function (dt) {
  _rbTC(dt);
  if (!G) return; const c = R.ctx, ts = R.ts, ox = R.W / 2 - G.cam.x * ts, oy = R.H / 2 - G.cam.y * ts;
  let any = false; for (const f of G.fighters) if (f.chatT > 0 && !f.dead) { any = true; break; } if (!any) return;
  c.save(); c.setTransform(R.k, 0, 0, R.k, 0, 0); c.font = '800 15px ' + getComputedStyle(document.body).fontFamily; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const f of G.fighters) { if (!(f.chatT > 0) || f.dead) continue; const x = ox + f.x * ts, y = oy + f.y * ts - ts * 2.1, w = Math.min(240, c.measureText(f.chatTxt).width + 20); c.globalAlpha = Math.min(1, f.chatT); c.fillStyle = '#ffffff'; rrPath(c, x - w / 2, y - 14, w, 28, 10); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.fillStyle = '#160c2c'; c.fillText(f.chatTxt, x, y + 1); }
  c.restore();
};
/* ---- океани на 10–20 чанків, острівці з пальмами, величезні біоми ---- */
IS_BIOMES.beach = { name: 'Острів', tint: 'rgba(255,230,150,0.3)', res: { palm: 0.08, berry: 0.012, rock: 0.01 }, mobs: [], animals: [] };
THEMES.isbeach = Object.assign({}, THEMES.meadow, { floorA: '#f2dc9a', floorB: '#ead08a', bushA: '#4aa84a', bushB: '#3a9a3a', wallTop: '#c9a070', wallSide: '#a07a4a', wallDark: '#5a4020' });
function isOcean(cx, cy) { if (Math.abs(cx) + Math.abs(cy) <= 2) return false; if (cx === IS_PORTAL.cx && cy === IS_PORTAL.cy) return false; return wNoise(cx * 0.5 + 31, cy * 0.5 + 31) < 0.47; }
isBiome = function (cx, cy) {
  if (isOcean(cx, cy)) return 'beach';
  if (Math.abs(cx) + Math.abs(cy) <= 0) return 'meadow';
  const t = wNoise(cx * 0.7 + 300, cy * 0.7 + 300), m = wNoise(cx * 0.7 + 700, cy * 0.7 + 700), v = wNoise(cx * 0.6 + 1100, cy * 0.6 + 1100);
  if (v > 0.8) return 'volcano'; if (v < 0.18) return 'mountain';
  if (t < 0.3) return 'snow'; if (t > 0.7) return 'desert';
  if (m > 0.66) return 'jungle'; if (m < 0.3) return 'swamp'; if (m > 0.5) return 'forest'; return 'meadow';
};
const _isLandOc = isLand;
isLand = function (wx, wy) {
  const cx = Math.floor(wx / IS_CW), cy = Math.floor(wy / IS_CH);
  if (isCastle(cx, cy) || isVillage(cx, cy) || (cx === IS_PORTAL.cx && cy === IS_PORTAL.cy)) return true;
  if (isOcean(cx, cy)) { if (wHash(cx, cy, 141) > 0.32) return false; const ix = cx * IS_CW + 9 + wHash(cx, cy, 142) * 14, iy = cy * IS_CH + 7 + wHash(cx, cy, 143) * 10, r = 3 + wHash(cx, cy, 144) * 4; return Math.hypot(wx - ix, (wy - iy) * 1.25) < r + (wNoise(wx * 1.7, wy * 1.7) - 0.5) * 2; }
  return _isLandOc(wx, wy);
};
const _isThemeOc = isTheme;
isTheme = function (I) { if (!I.under && !I.dark && !isCastle(I.cx, I.cy) && !isVillage(I.cx, I.cy) && isOcean(I.cx, I.cy)) return 'isbeach'; return _isThemeOc(I); };
/* ---- цунамі біля берега ---- */
const _stepTs = stepPlay;
stepPlay = function (dt) {
  _stepTs(dt);
  const I = G && G.isl; if (I && (I.under || I.dark)) I.wave = null; if (!I || I.under || I.dark || G.state !== 'play' || G.paused) return;
  const p = G.player; if (!p || p.dead) return;
  I.tsT = (I.tsT == null ? 200 + Math.random() * 160 : I.tsT) - dt;
  const nearW = () => { for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) if (tAt(Math.floor(p.x) + dx, Math.floor(p.y) + dy) === T_WATER) return { dx, dy }; return null; };
  if (I.tsT <= 12 && !I.tsWarn) { I.tsWarn = true; let coast = false; for (let dy = -12; dy <= 12 && !coast; dy += 2) for (let dx = -12; dx <= 12; dx += 2) if (tAt(Math.floor(p.x) + dx, Math.floor(p.y) + dy) === T_WATER) { coast = true; break; } if (!coast) { I.tsT = 120 + Math.random() * 120; I.tsWarn = false; } else { setBanner('⚠️ ' + stTxt('ЦУНАМІ!'), 'bad', 2.2); toast('🌊 ' + stTxt('Цунамі за 12 секунд! Тікай від води вглиб острова'), 'bad'); Sound.play('warn'); } }
  if (I.tsT <= 0) {
    I.tsT = 260 + Math.random() * 200; I.tsWarn = false; I.wave = { t: 0, dir: Math.random() < 0.5 ? 1 : -1 }; shake(0.8, p.x, p.y); Sound.play('blast', 0.8);
    const w = nearW(), sv = isSave();
    if (!I.fly && w && !(I.boat && sv.boat === 'liner')) { const d = Math.hypot(w.dx, w.dy) || 1; dealDamage(p, 1400, null, { gas: true }); for (let k = 0; k < 12; k++) moveCollide(p, -w.dx / d * 0.3, -w.dy / d * 0.3); toast('🌊 ' + stTxt('Хвиля зачепила тебе!'), 'bad'); }
    for (const f of G.fighters) if (f.mob && !f.dead) { const fx = Math.floor(f.x), fy = Math.floor(f.y); let wet = false; for (let dy = -2; dy <= 2 && !wet; dy++) for (let dx = -2; dx <= 2; dx++) if (tAt(fx + dx, fy + dy) === T_WATER) { wet = true; break; } if (wet) dealDamage(f, f.maxHp * 0.35, null, { gas: true }); }
  }
  if (I.wave) { I.wave.t += dt; if (I.wave.t > 2.4) I.wave = null; }
};
const _rbTs = renderBattle;
renderBattle = function (dt) {
  _rbTs(dt);
  const I = G && G.isl; if (!I) return; const c = R.ctx;
  c.save(); c.setTransform(R.k, 0, 0, R.k, 0, 0);
  if (I.wave && !I.under && !I.dark) { const k = I.wave.t / 2.4, w = R.W * 0.55, x = I.wave.dir > 0 ? -w + (R.W + w * 2) * k : R.W + w - (R.W + w * 2) * k; const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, 'rgba(30,120,220,0)'); g.addColorStop(0.5, 'rgba(40,140,230,0.75)'); g.addColorStop(0.8, 'rgba(230,250,255,0.9)'); g.addColorStop(1, 'rgba(30,120,220,0)'); c.fillStyle = g; c.fillRect(x - w / 2, 0, w, R.H); }
  /* стрілка до виходу з печери */
  if (I.under) {
    const z = G.zones.find((q) => q.kind === 'iladder'); const p = G.player;
    if (z && p) { const dx = z.x - p.x, dy = z.y - p.y, d = Math.hypot(dx, dy); if (d > 2.5) { const a = Math.atan2(dy, dx), cx = R.W / 2 + Math.cos(a) * Math.min(R.W, R.H) * 0.36, cy = R.H / 2 + Math.sin(a) * Math.min(R.W, R.H) * 0.36; c.translate(cx, cy); c.rotate(a); c.fillStyle = '#ffe46b'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(26, 0); c.lineTo(-12, -16); c.lineTo(-4, 0); c.lineTo(-12, 16); c.closePath(); c.fill(); c.stroke(); c.rotate(-a); c.font = '900 16px ' + getComputedStyle(document.body).fontFamily; c.textAlign = 'center'; c.fillStyle = '#fff'; c.strokeText('🪜 ' + Math.round(d), 0, 34); c.fillText('🪜 ' + Math.round(d), 0, 34); } }
  }
  c.restore();
};
(function () { const st = document.createElement('style'); st.textContent = '.rarchips{display:flex;gap:6px;overflow-x:auto;padding:4px 2px 6px;max-width:100%}.rchip{flex:0 0 auto;border:3px solid #160c2c;border-radius:12px;padding:5px 10px;background:linear-gradient(var(--r1,#5a4fc9),var(--r2,#3b2f9a));color:#fff;font:900 14px/1 var(--font-body);opacity:.75}.rchip.on{opacity:1;outline:3px solid #fff}.bfilter{flex-wrap:wrap}.clleave{margin:6px 0}.cl-out{display:flex;flex-direction:column;gap:8px;padding:14px;max-width:640px;margin:0 auto;height:100%}.cl-out .mlist{flex:1;min-height:0;overflow-y:auto}.adm-x{display:flex;flex-direction:column;gap:6px;padding:8px;border-radius:12px;background:rgba(255,228,107,.12);margin-bottom:8px}#tcBtn{position:absolute;left:calc(var(--sl,0px) + 14px);top:calc(var(--st,0px) + 150px);width:54px;height:54px;z-index:9}#tcLog{position:absolute;left:calc(var(--sl,0px) + 76px);top:calc(var(--st,0px) + 150px);max-width:300px;display:flex;flex-direction:column;gap:2px;pointer-events:none;z-index:8;font:800 14px/1.25 var(--font-body);color:#fff;text-shadow:0 2px 0 #000}#tcLog .me{color:#7ff0ff}#tcLog b{color:#ffe46b}'; document.head.appendChild(st); })();
