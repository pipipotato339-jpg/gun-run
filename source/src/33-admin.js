/* ===================== АДМІНКА (лише для власника гри) ===================== */
const ADMIN_EMAIL = 'pipipotato339@gmail.com';
function isAdmin() { const u = NET && NET.user; return !!(u && u.email && u.email.toLowerCase() === ADMIN_EMAIL && (u.emailVerified !== false)); }
/* пункт у меню ⋮ — бачить тільки адмін */
const _menuA = ACT.menu;
ACT.menu = function () {
  _menuA();
  if (!isAdmin()) return;
  const p = document.querySelector('#sideMenu .sm-panel'); if (!p || p.querySelector('[data-act="admin"]')) return;
  p.insertAdjacentHTML('afterbegin', '<button class="sm-it sm-admin" data-act="admin">' + ico('star') + '<span class="lbl o2 fit">' + 'Адмінка' + '</span></button>');
  fitAll(p);
};
ACT.admin = function (tab) {
  if (!isAdmin()) { toast('Немає доступу', 'bad'); return; }
  tab = tab || 'res'; ACT.menuClose && ACT.menuClose();
  const T = [['res', '💎 Ресурси'], ['br', '🥊 Бійці'], ['fight', '⚔️ Бій'], ['pl', '🌍 Гравці']];
  const tabs = '<div class="stabs">' + T.map((t) => '<button class="btn sm ' + (t[0] === tab ? 'yellow' : 'dark') + '" data-act="admin" data-arg="' + t[0] + '"><span class="lbl o2 fit">' + t[1] + '</span></button>').join('') + '</div>';
  const row = (title, sub, btns) => '<div class="mrow2"><div class="mt3"><b class="fit">' + title + '</b><small>' + sub + '</small></div>' + btns + '</div>';
  const b = (lab, arg, c) => B(lab, 'adm', { c: c || 'green', cls: 'sm', arg });
  let body = '';
  if (tab === 'res') body =
    row('💎 ' + 'Кристали', fmt(S.gems), b('+100', 'gems:100') + b('+1000', 'gems:1000')) +
    row('🪙 ' + 'Монети', fmt(S.coins), b('+1000', 'coins:1000') + b('+10000', 'coins:10000')) +
    row('⚡ ' + 'Очки сили', fmt(S.pp), b('+1000', 'pp:1000') + b('+10000', 'pp:10000')) +
    row('✨ ' + 'Пил івенту', fmt(S.dust || 0), b('+500', 'dust:500')) +
    row('🎫 ' + 'GUN-пас', 'Рівень ' + passTier() + '/' + PASS_TIERS + (S.pass.prem ? ' · преміум' : ''), b('+10 рівнів', 'pass10') + b('Преміум', 'passPrem', 'yellow')) +
    row('🎁 ' + 'Скрині', 'Відкрити одразу', b('Легендарна', 'drop:legendary', 'yellow') + b('Міфічна', 'drop:mythic', 'purple')) +
    row('⏱️ ' + 'Таймери', 'Безкоштовна скриня, колесо, нагорода за вхід', b('Скинути', 'timers', 'blue'));
  else if (tab === 'br') body =
    row('🔓 ' + 'Усі бійці', 'Відкрити всіх 1000, разом з ультра', b('Відкрити', 'allBr', 'yellow')) +
    row('⬆️ ' + 'Максимум', 'Усім відкритим: рівень ' + MAX_LVL + ', гаджет, зірка, гіпер', b('Прокачати', 'maxBr', 'yellow')) +
    row('👕 ' + 'Скини', 'Усі скини всіх відкритих бійців', b('Відкрити', 'allSkins')) +
    row('🏷️ ' + 'Колекція', 'Усі емоції, титули й рамки', b('Відкрити', 'allCol')) +
    row('🏆 ' + 'Трофеї бійця', esc(BR[S.sel].name) + ': ' + S.b[S.sel].tr, b('+100', 'tr:100') + b('+500', 'tr:500') + b('Скинути', 'tr:0', 'red'));
  else if (tab === 'fight') body =
    row('🛡️ ' + 'Безсмертя', 'Тебе не можна поранити', b(S.adm && S.adm.god ? 'Увімкнено ✓' : 'Вимкнено', 'god', S.adm && S.adm.god ? 'yellow' : 'dark')) +
    row('💥 ' + 'Удар з одного разу', 'Твоя шкода ×50', b(S.adm && S.adm.one ? 'Увімкнено ✓' : 'Вимкнено', 'one', S.adm && S.adm.one ? 'yellow' : 'dark')) +
    row('⚡ ' + 'Супер завжди готовий', 'Супер і гіпер заряджаються миттєво', b(S.adm && S.adm.sup ? 'Увімкнено ✓' : 'Вимкнено', 'sup', S.adm && S.adm.sup ? 'yellow' : 'dark')) +
    row('🏃 ' + 'Швидкість', 'Біг удвічі швидше', b(S.adm && S.adm.fast ? 'Увімкнено ✓' : 'Вимкнено', 'fast', S.adm && S.adm.fast ? 'yellow' : 'dark')) +
    (G && (!G.net || G.net.host) ? row('☠️ ' + 'Прибрати суперників', 'Усі вороги в цьому бою падають', b('Бум', 'killAll', 'red')) : '') +
    '<p class="muted">' + 'В онлайн-боях чити працюють, якщо кімнату створив ти.' + '</p>';
  else {
    body = '<div id="admPl"><p class="muted">' + 'Завантаження…' + '</p></div>' +
      '<div class="h3 o2 fr-h">📢 ' + 'Оголошення для всіх гравців' + '</div><input class="minput" id="admMsg" maxlength="140" placeholder="' + 'Напр.: Сьогодні подвійні нагороди!' + '">' +
      '<div class="acc-btns">' + B('Надіслати всім', 'admSend', { c: 'yellow' }) + B('Подарунок усім: 50 💎', 'admGift', { c: 'green', cls: 'sm' }) + '</div>';
    setTimeout(admLoadPlayers, 50);
  }
  openModal({ title: '⭐ ' + 'Адмінка', cls: 'wide', body: tabs + '<div class="mlist">' + body + '</div>' });
};
function admLoadPlayers() {
  if (!NET.db) return;
  NET.db.ref('pub').once('value').then((s) => {
    const all = s.val() || {}, ids = Object.keys(all), now = netNow();
    const on = ids.filter((k) => all[k] && all[k].seen && now - all[k].seen < 75000);
    const el = document.getElementById('admPl'); if (!el) return;
    el.innerHTML = '<p>' + 'Гравців з акаунтом:' + ' <b>' + ids.length + '</b> · ' + 'зараз у мережі:' + ' <b>' + on.length + '</b></p>' +
      on.slice(0, 30).map((k) => { const p = all[k]; return '<div class="mrow2"><img alt="" style="width:40px;height:40px;border-radius:8px" src="' + portraitURL(BR[p.br] ? p.br : 'klepka', 'base', 64) + '"><div class="mt3"><b class="fit">' + esc(p.name || '?') + '</b><small>' + (p.st === 'game' ? 'У бою' : 'У мережі') + ' · 🏆 ' + (p.tr || 0) + ' · ' + (p.code || '') + '</small></div></div>'; }).join('');
  }).catch(() => { const el = document.getElementById('admPl'); if (el) el.innerHTML = '<p class="muted">' + 'Не вдалося завантажити' + '</p>'; });
}
ACT.adm = function (arg) {
  if (!isAdmin()) return;
  const [k, v] = String(arg).split(':'); S.adm = S.adm || {};
  let tab = 'res';
  if (['gems', 'coins', 'pp', 'dust'].includes(k)) { S[k] = (S[k] || 0) + (+v); }
  else if (k === 'pass10') S.pass.tok = Math.min(PASS_TIERS * PASS_COST, S.pass.tok + PASS_COST * 10);
  else if (k === 'passPrem') S.pass.prem = true;
  else if (k === 'drop') { saveSoon(); closeModal(); grant({ drop: v }); UI.refresh(); UI.openDrop(); return; }
  else if (k === 'timers') { S.freeChestAt = 0; S.wheelDay = ''; if (S.login) S.login.day = ''; toast('Таймери скинуто', 'good'); }
  else if (k === 'allBr') { tab = 'br'; for (const d of BRAWLERS) { S.b[d.id].owned = true; } toast('Відкрито всіх бійців', 'good'); }
  else if (k === 'maxBr') { tab = 'br'; for (const d of BRAWLERS) { const b = S.b[d.id]; if (b.owned) { b.lvl = MAX_LVL; b.gad = b.star = b.hyp = true; } } toast('Готово', 'good'); }
  else if (k === 'allSkins') { tab = 'br'; for (const d of BRAWLERS) { const b = S.b[d.id]; if (b.owned) b.skins = d.skins.map((s) => s.id); } toast('Готово', 'good'); }
  else if (k === 'allCol') { tab = 'br'; colSync2(); S.col.pins = PINS_ALL.slice(); S.col.titles = TITLES.concat(NEW_TITLES); S.col.frames = FRAMES.slice(); toast('Готово', 'good'); }
  else if (k === 'tr') { tab = 'br'; const b = S.b[S.sel]; b.tr = +v === 0 ? 0 : b.tr + (+v); b.best = Math.max(b.best || 0, b.tr); S.best = Math.max(S.best || 0, totalTr()); }
  else if (['god', 'one', 'sup', 'fast'].includes(k)) { tab = 'fight'; S.adm[k] = !S.adm[k]; }
  else if (k === 'killAll') { tab = 'fight'; if (G && (!G.net || G.net.host) && G.player) for (const f of G.fighters) if (!f.dead && f.team !== G.player.team) dealDamage(f, 1e7, G.player, {}); }
  saveSoon(); refreshCurrencies(); if (UI.cur !== 'battle') UI.refresh(); ACT.admin(tab);
};
/* чити працюють лише для адміна й лише не в онлайн-бою з людьми */
function admOn(k) { return isAdmin() && S.adm && S.adm[k] && G && (!G.net || G.net.host); }
const _dealA = dealDamage;
dealDamage = function (t, amount, src, o) {
  if (G && G.player) {
    if (t === G.player && admOn('god')) return 0;
    const s = src && src.kind === 'fighter' ? src : src && src.owner;
    if (s === G.player && admOn('one')) amount *= 50;
  }
  return _dealA(t, amount, src, o);
};
const _stepA = stepPlay;
stepPlay = function (dt) {
  _stepA(dt);
  if (!G || !G.player) return;
  const p = G.player;
  if (admOn('sup')) { p.superC = 1; if (p.hasHyp) p.hyperC = 1; }
  if (admOn('fast')) { p.boostT = Math.max(p.boostT, 0.2); p.boostF = 2; }
};
ACT.admSend = function () {
  if (!isAdmin()) return;
  const t = ((document.getElementById('admMsg') || {}).value || '').trim(); if (!t) { toast('Напиши текст', 'bad'); return; }
  NET.db.ref('admin/msg').set({ t: t.slice(0, 140), at: netNow(), by: S.name }).then(() => toast('Оголошення надіслано всім!', 'good')).catch((e) => { netWarn(e); toast('Не вдалося. Перевір правила бази', 'bad'); });
};
ACT.admGift = function () {
  if (!isAdmin()) return;
  NET.db.ref('admin/gift').set({ id: 'g' + netNow(), gems: 50, at: netNow(), by: S.name }).then(() => toast('Подарунок надіслано всім!', 'good')).catch((e) => { netWarn(e); toast('Не вдалося. Перевір правила бази', 'bad'); });
};
/* усі гравці: показуємо оголошення й видаємо подарунок один раз */
(function () {
  let started = false;
  setInterval(() => {
    if (started || NET.state !== 'ready' || !NET.db) return; started = true;
    NET.db.ref('admin/msg').on('value', (s) => {
      const v = s.val(); if (!v || !v.at || netNow() - v.at > 3 * 864e5 || S.admSeen === v.at) return;
      S.admSeen = v.at; saveSoon();
      const show = () => openModal({ title: '📢 ' + 'Оголошення', body: '<p style="font-size:20px">' + esc(v.t) + '</p><p class="muted">— ' + esc(v.by || 'GUN RUN') + '</p>', actions: [{ label: 'Добре', c: 'yellow', act: 'closeModal' }] });
      if (G) toast('📢 ' + v.t, 'good'); else show();
    });
    NET.db.ref('admin/gift').on('value', (s) => {
      const v = s.val(); if (!v || !v.id || netNow() - v.at > 7 * 864e5) return;
      S.giftsGot = S.giftsGot || []; if (S.giftsGot.includes(v.id)) return;
      S.giftsGot.push(v.id); saveSoon();
      const give = () => { if (!G && modalOpen()) { setTimeout(give, 1500); return; } if (!G) showRewards(grant({ gems: v.gems || 0 }), '🎁 ' + 'Подарунок від гри'); else { grant({ gems: v.gems || 0 }); refreshCurrencies(); toast('🎁 +' + v.gems + ' 💎', 'good'); } }; setTimeout(give, 1200);
    });
  }, 2000);
})();
(function () { const st = document.createElement('style'); st.textContent = '#sideMenu .sm-admin{background:linear-gradient(#ffe46b,#ff9a14)!important}'; document.head.appendChild(st); })();
