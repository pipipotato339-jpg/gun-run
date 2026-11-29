/* ===================== ПРОГРЕС І ЕКОНОМІКА ===================== */
let S = null;
let _saveTimer = 0;
function defaultSave() {
  const b = {};
  for (const d of BRAWLERS) b[d.id] = { owned: d.id === 'klepka', lvl: 1, tr: 0, best: 0, gad: false, star: false, hyp: false, skins: ['base'], skin: 'base' };
  return {
    v: 1, name: 'Гравець', icon: 'klepka', lvl: 1, xp: 0, coins: 1500, gems: 10, pp: 400, b, sel: 'klepka', mode: 'gem', best: 0,
    pass: { tok: 0, prem: false, cf: [], cp: [] }, road: [], quests: null, qDay: '', wq: null, wDay: '', wins: { day: '', n: 0 },
    shop: { day: '', bought: [], bonusT: 0 }, login: { day: '', idx: 0 }, ranked: { pts: 0, best: 0, claimed: [] },
    stats: { m: 0, w3: 0, wSolo: 0, wDuo: 0, kills: 0, dmg: 0, mvp: 0 },
    settings: { sfx: true, music: true, vib: true, dmgNums: true, quality: 'high', holdFire: true, shake: true, trails: true, fps: false, btnAlpha: 1, hud: {}, g3d: true },
    friends: null, team: [null, null], club: null, newsSeen: 0, drops: [], hello: false, created: Date.now(),
  };
}
function mergeSave(def, d) {
  if (!d || typeof d !== 'object' || Array.isArray(def)) return d === undefined ? def : d;
  const out = {};
  for (const k in def) {
    if (d[k] === undefined) out[k] = def[k];
    else if (def[k] && typeof def[k] === 'object' && !Array.isArray(def[k])) out[k] = mergeSave(def[k], d[k]);
    else out[k] = d[k];
  }
  for (const k in d) if (!(k in out)) out[k] = d[k];
  return out;
}
function loadSave(hot) {
  const def = defaultSave();
  let d = hot && hot.save && hot.save.v === 1 ? hot.save : Store.load();
  if (!d || d.v !== 1) d = def;
  S = mergeSave(def, d);
  for (const b of BRAWLERS) S.b[b.id] = mergeSave(def.b[b.id], S.b[b.id]);
  if (!BR[S.sel] || !S.b[S.sel].owned) S.sel = 'klepka';
  if (!MODES[S.mode] || S.mode === 'training') S.mode = 'gem';
  if (!S.friends) S.friends = genFriends();
  if (!S.club) S.club = genClub();
  if (!Array.isArray(S.drops)) S.drops = [];
  dailyRefresh();
}
function saveNow(immediate) { if (!S) return; S.savedAt = Date.now(); Store.save(S); cloudQueue(immediate === true); }
function saveSoon() { clearTimeout(_saveTimer); _saveTimer = setTimeout(saveNow, 350); }
/* ---- хмарне збереження (приватний документ гравця в артефакті) ---- */
const Cloud = { ref: null, ready: false, busy: false, again: false, last: '', timer: 0 };
function cloudQueue(now) { if (!Cloud.ready) return; clearTimeout(Cloud.timer); Cloud.timer = setTimeout(cloudPush, now ? 0 : 2500); }
async function cloudPush() {
  if (!Cloud.ready || !Cloud.ref || !S) return;
  if (Cloud.busy) { Cloud.again = true; return; }
  const json = JSON.stringify(S); if (json === Cloud.last) return;
  Cloud.busy = true;
  try { await Cloud.ref.set({ save: JSON.parse(json) }); Cloud.last = json; }
  catch (e) { const c = e && e.code; if (['invalid_argument', 'revoked', 'not_granted', 'capability_disabled', 'capability_removed', 'quota_exceeded', 'transform_error'].includes(c)) Cloud.ready = false; }
  Cloud.busy = false;
  if (Cloud.again) { Cloud.again = false; cloudQueue(); }
}
async function cloudInit(onRemote) {
  try {
    const C = window.claude; if (!C || typeof C.use !== 'function') return;
    const caps = await Promise.all([C.use('db'), C.use('user')]); const db = caps[0], user = caps[1];
    if (!db || !user || typeof user.id !== 'function') return;
    const uid = await user.id(); if (!uid) return;
    const ref = db.doc('data/users/' + uid + '/save');
    const snap = await Promise.race([ref.get(), new Promise((res) => setTimeout(() => res(null), 10000))]);
    if (!snap) return;
    Cloud.ref = ref; Cloud.ready = true;
    const d = snap.exists ? snap.data() : null; const remote = d && d.save;
    if (remote && remote.v === 1 && (remote.savedAt || 0) > (S.savedAt || 0) && onRemote && onRemote(remote)) { Cloud.last = JSON.stringify(S); return; }
    cloudQueue(true);
  } catch (e) { /* лишаємося з локальним збереженням */ }
}
function applyRemoteSave(remote) {
  const def = defaultSave(); const s2 = mergeSave(def, JSON.parse(JSON.stringify(remote)));
  for (const b of BRAWLERS) s2.b[b.id] = mergeSave(def.b[b.id], s2.b[b.id]);
  if (!BR[s2.sel] || !s2.b[s2.sel].owned) s2.sel = 'klepka';
  if (!s2.friends) s2.friends = genFriends(); if (!s2.club) s2.club = genClub(); if (!Array.isArray(s2.drops)) s2.drops = [];
  S = s2; dailyRefresh(); Store.save(S); Sound.setVolumes();
}
function totalTr() { let n = 0; for (const id in S.b) n += S.b[id].tr; return n; }
function ownedCount() { return BRAWLERS.filter((b) => S.b[b.id].owned).length; }
function xpNeed(l) { return 40 + 20 * l; }
function bRank(tr) { return Math.min(35, 1 + Math.floor(tr / 25)); }
function rankColor(r) { return r >= 30 ? ['#e3a2ff', '#7a2bd6'] : r >= 20 ? ['#ffe27a', '#d99a00'] : r >= 10 ? ['#dfe8f5', '#7f8fa8'] : ['#e7a36b', '#9a5a2b']; }
function leagueIdx(pts) { let i = 0; LEAGUES.forEach((l, k) => { if (pts >= l.min) i = k; }); return i; }
function leagueDiv(pts) { const i = leagueIdx(pts), L = LEAGUES[i], N = LEAGUES[i + 1]; if (!N) return 'I'; const span = (N.min - L.min) / 3; const d = Math.min(2, Math.floor((pts - L.min) / span)); return ['I', 'II', 'III'][d]; }
function passTier() { return Math.min(PASS_TIERS, Math.floor(S.pass.tok / PASS_COST)); }
function passProgress() { if (passTier() >= PASS_TIERS) return { cur: PASS_COST, max: PASS_COST }; return { cur: S.pass.tok % PASS_COST, max: PASS_COST }; }

function genFriends() {
  const rnd = mulberry(hashStr('friends' + Math.floor(Math.random() * 1e9)));
  return FRIEND_SEED.map((f, i) => ({ id: 'f' + i, name: f.name, st: f.st, tr: 200 + Math.floor(rnd() * 3200), br: BRAWLERS[Math.floor(rnd() * BRAWLERS.length)].id, lvl: 5 + Math.floor(rnd() * 60) }));
}
function genClub() {
  const names = shuffle(BOT_NAMES.slice()).slice(0, 17);
  const members = names.map((n) => ({ name: n, role: 'Учасник', tr: 900 + Math.floor(Math.random() * 9000), br: pick(BRAWLERS).id, on: Math.random() < 0.45 }));
  members.sort((a, b) => b.tr - a.tr);
  members.forEach((m, i) => { m.role = CLUB_ROLES[Math.min(i, CLUB_ROLES.length - 1)]; });
  const now = Date.now();
  const chat = [0, 1, 2, 3].map((k) => ({ who: members[k * 3 % members.length].name, txt: CLUB_LINES[k], t: now - (4 - k) * 600000, me: false }));
  return { name: 'Степові Вовки', tag: '#SV2026', members, chat };
}
function nextClubMessage() {
  const c = S.club; const m = pick(c.members.filter((x) => x.on).concat(c.members.slice(0, 3)));
  c.chat.push({ who: m.name, txt: pick(CLUB_LINES), t: Date.now(), me: false }); if (c.chat.length > 40) c.chat.shift();
}

/* ---- щоденне оновлення ---- */
const QUEST_T = {
  win: { n: [2, 3], rw: 300, txt: (q) => 'Перемогти ' + q.n + ' ' + plural(q.n, ['раз', 'рази', 'разів']) + (q.mode ? ' у режимі «' + modeTitle(q.mode) + '»' : '') },
  play: { n: [3, 5], rw: 200, txt: (q) => 'Зіграти ' + q.n + ' ' + plural(q.n, ['бій', 'бої', 'боїв']) + (q.br ? ' за бійця ' + BR[q.br].name : '') },
  dmg: { n: [15000, 30000], rw: 300, txt: (q) => 'Завдати ' + q.n + ' шкоди' + (q.br ? ' за бійця ' + BR[q.br].name : '') },
  kills: { n: [6, 10], rw: 300, txt: (q) => 'Перемогти ' + q.n + ' ' + plural(q.n, ['суперника', 'суперників', 'суперників']) },
  gems: { n: [10, 16], rw: 250, mode: 'gem', txt: (q) => 'Зібрати ' + q.n + ' самоцвітів у режимі «Самоцвіти»' },
  boxes: { n: [10, 16], rw: 250, mode: 'surv', txt: (q) => 'Зламати ' + q.n + ' ' + plural(q.n, ['ящик', 'ящики', 'ящиків']) + ' у Виживанні' },
  goals: { n: [1, 2], rw: 300, mode: 'ball', txt: (q) => 'Забити ' + q.n + ' ' + plural(q.n, ['гол', 'голи', 'голів']) + ' у Ган-болі' },
  supers: { n: [6, 10], rw: 250, txt: (q) => 'Використати супер ' + q.n + ' ' + plural(q.n, ['раз', 'рази', 'разів']) },
};
function modeTitle(id) { const m = MODES[id]; return m ? (id === 'duo' ? 'Виживання дуо' : m.name) : ''; }
function genQuests(seed, weekly) {
  const rnd = mulberry(hashStr(seed)); const types = Object.keys(QUEST_T); const used = new Set(); const out = [];
  const owned = BRAWLERS.filter((b) => S.b[b.id].owned).map((b) => b.id);
  while (out.length < 3) {
    const t = types[Math.floor(rnd() * types.length)]; if (used.has(t)) continue; used.add(t);
    const Q = QUEST_T[t]; const mul = weekly ? 3 : 1;
    let n = Math.round((Q.n[0] + (Q.n[1] - Q.n[0]) * rnd()) * mul); if (n > 1000) n = Math.round(n / 1000) * 1000;
    const q = { id: seed + t, t, n, prog: 0, rw: weekly ? Q.rw * 2 + 100 : Q.rw, done: false, claimed: false, weekly: !!weekly };
    if (Q.mode) q.mode = Q.mode === 'surv' ? 'surv' : Q.mode;
    if (t === 'win' && rnd() < 0.5) q.mode = pick(['gem', 'ball', 'bounty', 'heist', 'zone', 'knockout']);
    if ((t === 'dmg' || t === 'play') && rnd() < 0.6 && owned.length) q.br = owned[Math.floor(rnd() * owned.length)];
    out.push(q);
  }
  return out;
}
function questText(q) { const T = QUEST_T[q.t]; if (q.mode === 'surv') return T.txt(Object.assign({}, q, { mode: null })); return T.txt(q); }
function dailyRefresh() {
  const today = dayKey(), week = weekKey();
  if (S.qDay !== today || !S.quests) { S.quests = genQuests('d' + today, false); S.qDay = today; }
  if (S.wDay !== week || !S.wq) { S.wq = genQuests('w' + week, true); S.wDay = week; }
  if (S.shop.day !== today) { S.shop.day = today; S.shop.bought = []; }
  if (S.wins.day !== today) { S.wins.day = today; S.wins.n = 0; }
}
function trackQuests(o) {
  const done = [];
  const val = { win: o.result === 'win' ? 1 : 0, play: 1, dmg: o.stats.dmg, kills: o.stats.kills, gems: o.stats.gems, boxes: o.stats.boxes, goals: o.stats.goals, supers: o.stats.supers };
  for (const q of S.quests.concat(S.wq)) {
    if (q.done) continue;
    if (q.mode === 'surv' && !(o.modeId === 'solo' || o.modeId === 'duo')) continue;
    if (q.mode && q.mode !== 'surv' && q.mode !== o.modeId) continue;
    if (q.br && q.br !== o.brawler) continue;
    const v = val[q.t] || 0; if (!v) continue;
    q.prog = Math.min(q.n, q.prog + Math.round(v));
    if (q.prog >= q.n) { q.done = true; done.push(q); }
  }
  return done;
}
function questsClaimable() { return S.quests.concat(S.wq).filter((q) => q.done && !q.claimed).length; }

/* ---- нагороди ---- */
function addTokens(n) { const before = passTier(); S.pass.tok += n; return passTier() - before; }
function addXp(n) { S.xp += n; let up = 0; while (S.xp >= xpNeed(S.lvl)) { S.xp -= xpNeed(S.lvl); S.lvl++; up++; S.coins += 100; } return up; }
function grant(r) {
  const out = [];
  if (!r) return out;
  if (r.coins) { S.coins += r.coins; out.push({ k: 'coins', n: r.coins }); }
  if (r.gems) { S.gems += r.gems; out.push({ k: 'gems', n: r.gems }); }
  if (r.pp) { S.pp += r.pp; out.push({ k: 'pp', n: r.pp }); }
  if (r.tokens) { addTokens(r.tokens); out.push({ k: 'tokens', n: r.tokens }); }
  if (r.brawler) {
    const b = S.b[r.brawler];
    if (!b.owned) { b.owned = true; out.push({ k: 'brawler', id: r.brawler }); }
    else { const c = 150 * (RARITY_ORDER.indexOf(BR[r.brawler].rarity) + 1); S.coins += c; out.push({ k: 'coins', n: c }); }
  }
  if (r.skin) {
    const [bid, sid] = r.skin.split(':'); const b = S.b[bid];
    if (b && !b.skins.includes(sid)) { b.skins.push(sid); out.push({ k: 'skin', id: bid, s: sid }); }
    else { S.gems += 25; out.push({ k: 'gems', n: 25 }); }
  }
  if (r.drop) { S.drops.push(r.drop); out.push({ k: 'drop', r: r.drop }); }
  saveSoon();
  return out;
}
function unownedSkins(maxPrice) {
  const out = [];
  for (const d of BRAWLERS) { if (!S.b[d.id].owned) continue; for (const s of d.skins) if (s.price > 0 && s.price <= maxPrice && !S.b[d.id].skins.includes(s.id)) out.push(d.id + ':' + s.id); }
  return out;
}
function rollDrop(rar) {
  const locked = (maxR) => BRAWLERS.filter((b) => !S.b[b.id].owned && b.rarity !== 'ultra' && RARITY_ORDER.indexOf(b.rarity) <= RARITY_ORDER.indexOf(maxR));
  const r = Math.random();
  if (rar === 'rare') return r < 0.5 ? { coins: randi(50, 100) } : r < 0.9 ? { pp: randi(20, 40) } : { tokens: 100 };
  if (rar === 'super') return r < 0.4 ? { coins: randi(120, 200) } : r < 0.8 ? { pp: randi(50, 80) } : { gems: randi(3, 6) };
  if (rar === 'epic') { const lk = locked('super'); if (lk.length && r < 0.15) return { brawler: pick(lk).id }; const sk = unownedSkins(79); if (sk.length && r < 0.3) return { skin: pick(sk) }; return r < 0.6 ? { coins: randi(250, 400) } : r < 0.9 ? { pp: randi(100, 150) } : { gems: 10 }; }
  if (rar === 'mythic') { const lk = locked('epic'); if (lk.length && r < 0.3) return { brawler: pick(lk).id }; const sk = unownedSkins(149); if (sk.length && r < 0.45) return { skin: pick(sk) }; return r < 0.7 ? { coins: randi(500, 800) } : { pp: randi(200, 300) }; }
  const lk = locked('legendary'); if (lk.length && r < 0.55) return { brawler: pick(lk).id };
  const sk = unownedSkins(149); if (sk.length && r < 0.75) return { skin: pick(sk) };
  return { coins: 1000, gems: 30 };
}

/* ---- прокачка ---- */
function upgradeCost(id) { const L = S.b[id].lvl; return L >= MAX_LVL ? null : UPGRADE[L + 1]; }
function canUpgrade(id) { const c = upgradeCost(id); return !!c && S.b[id].owned && S.pp >= c.pp && S.coins >= c.coins; }
function upgradesAvailable() { return BRAWLERS.filter((b) => S.b[b.id].owned && canUpgrade(b.id)).length; }
function doUpgrade(id) { const c = upgradeCost(id); if (!canUpgrade(id)) return false; S.pp -= c.pp; S.coins -= c.coins; S.b[id].lvl++; saveSoon(); return true; }
function buyGear(id, g) { const R2 = GEAR[g], b = S.b[id]; if (!b.owned || b.lvl < R2.lvl || b[g] || S.coins < R2.coins) return false; S.coins -= R2.coins; b[g] = true; saveSoon(); return true; }
function botSkill() {
  const tr = S.b[S.sel].tr;
  return clamp(0.18 + tr / 650, 0.18, 0.9);
}

/* ---- результат матчу ---- */
function trophyDelta(o, tr) {
  if (o.ranked || o.modeId === 'training') return 0;
  if (o.rank) {
    const solo = [10, 8, 7, 6, 4, 2, 2, 1, 0, -1], duo = [9, 7, 0, -2, -3];
    let d = (o.modeId === 'solo' ? solo : duo)[o.rank - 1] || 0;
    if (d < 0 && tr < 50) d = 0;
    if (tr > 500 && d > 2) d -= 2;
    if (tr > 300 && d <= 0 && tr >= 50) d -= 1;
    return d;
  }
  if (o.result === 'win') return tr < 500 ? 8 : tr < 800 ? 7 : tr < 1000 ? 6 : 5;
  if (o.result === 'lose') return tr < 50 ? 0 : tr < 150 ? -1 : tr < 300 ? -2 : tr < 500 ? -3 : tr < 800 ? -4 : -5;
  return 0;
}
function applyMatchResult(o) {
  const out = { trophies: 0, xp: 0, tokens: 0, coins: 0, ranked: 0, drop: null, lvlUp: 0, tiers: 0, league: -1, quests: [] };
  if (o.modeId === 'training') return out;
  const b = S.b[o.brawler];
  const d = trophyDelta(o, b.tr); b.tr = Math.max(0, b.tr + d); b.best = Math.max(b.best, b.tr); out.trophies = d;
  S.best = Math.max(S.best, totalTr());
  const win = o.result === 'win', draw = o.result === 'draw';
  out.xp = (win ? 30 : draw ? 20 : 15) + (o.mvp ? 10 : 0);
  out.tokens = (win ? 40 : draw ? 25 : 20) + (o.mvp ? 10 : 0);
  if (o.rank) { out.xp = Math.max(8, 44 - o.rank * 4) + (o.mvp ? 10 : 0); out.tokens = Math.max(10, 56 - o.rank * 5); }
  out.coins = win ? 20 : 8;
  out.lvlUp = addXp(out.xp); out.tiers = addTokens(out.tokens); S.coins += out.coins;
  if (o.ranked) {
    const before = leagueIdx(S.ranked.pts);
    const rd = win ? 25 + (o.mvp ? 5 : 0) : draw ? 0 : -15;
    S.ranked.pts = Math.max(0, S.ranked.pts + rd); S.ranked.best = Math.max(S.ranked.best, S.ranked.pts); out.ranked = rd;
    const after = leagueIdx(S.ranked.pts); if (after > before) out.league = after;
  }
  S.stats.m++; S.stats.kills += o.stats.kills; S.stats.dmg += Math.round(o.stats.dmg); if (o.mvp) S.stats.mvp++;
  if (win) { if (o.modeId === 'solo') S.stats.wSolo++; else if (o.modeId === 'duo') S.stats.wDuo++; else S.stats.w3++; }
  dailyRefresh();
  if (win && S.wins.n < 6) { out.drop = WIN_DROPS[S.wins.n]; S.wins.n++; S.drops.push(out.drop); }
  out.quests = trackQuests(o);
  saveSoon();
  return out;
}

/* ---- магазин ---- */
function shopOffers() {
  const day = dayKey(); const rnd = mulberry(hashStr('shop' + day));
  const gifts = [{ coins: 80 }, { pp: 25 }, { gems: 5 }, { drop: 'rare' }];
  const list = [];
  list.push({ id: 'gift', sec: 'daily', title: 'Подарунок дня', r: gifts[Math.floor(rnd() * gifts.length)], price: { free: true } });
  list.push({ id: 'pp1', sec: 'daily', title: 'Енергія', r: { pp: 60 }, price: { coins: 120 } });
  list.push({ id: 'pp2', sec: 'daily', title: 'Запас енергії', r: { pp: 200 }, price: { coins: 360 } });
  list.push({ id: 'coin1', sec: 'daily', title: 'Мішечок монет', r: { coins: 500 }, price: { gems: 30 } });
  list.push({ id: 'drop1', sec: 'daily', title: 'Епічна скриня', r: { drop: 'epic' }, price: { gems: 40 } });
  const sk = unownedSkins(999); if (sk.length) { const s = sk[Math.floor(rnd() * sk.length)]; const [bid, sid] = s.split(':'); const p = BR[bid].skins.find((x) => x.id === sid).price; list.push({ id: 'skin:' + s, sec: 'daily', title: 'Скин дня', r: { skin: s }, price: { gems: Math.round(p * 0.7) }, sale: '-30%' }); }
  list.push({ id: 'bonus', sec: 'gems', title: 'Бонус арени', r: { gems: 30 }, price: { free: true }, cd: 4 * 3600 });
  list.push({ id: 'drop2', sec: 'gems', title: 'Міфічна скриня', r: { drop: 'mythic' }, price: { gems: 90 } });
  list.push({ id: 'drop3', sec: 'gems', title: 'Легендарна скриня', r: { drop: 'legendary' }, price: { gems: 180 } });
  /* у магазині лише 8 бійців на день (ультра — тільки зі скринь), щоб не гальмувало; інших можна купити на сторінці бійця */
  const dk = dayKey(), lockedB = BRAWLERS.filter((d) => !S.b[d.id].owned && d.rarity !== 'common' && d.rarity !== 'ultra').sort((a, b) => hashStr(dk + a.id) - hashStr(dk + b.id)).slice(0, 8);
  for (const d of lockedB) list.push({ id: 'br:' + d.id, sec: 'br', title: d.name, r: { brawler: d.id }, price: { gems: RARITY_PRICE[d.rarity] }, perm: true });
  return list;
}
function offerState(o) {
  if (o.id === 'bonus') { const left = S.shop.bonusT + o.cd * 1000 - Date.now(); return left > 0 ? { sold: true, left: left / 1000 } : { sold: false }; }
  if (o.perm) return { sold: S.b[o.r.brawler].owned };
  return { sold: S.shop.bought.includes(o.id) };
}
function canPay(price) { if (price.free) return true; for (const k of ['gems', 'coins', 'pp']) if (price[k] && S[k] < price[k]) return false; return true; }
function pay(price) { if (!canPay(price)) return false; for (const k of ['gems', 'coins', 'pp']) if (price[k]) S[k] -= price[k]; return true; }
