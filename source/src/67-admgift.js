/* ===================== АДМІНКА: РОЗДАЧА РЕСУРСІВ УСІМ ГРАВЦЯМ ===================== */
/* Нова вкладка «Роздати»: самоцвіти, монети, очки сили, жетони й ресурси дикого світу — усім одразу або собі. */
ADM2_TABS.push(['gift', '🎁 Роздати']);
const _adm2RowsG = adm2Rows;
adm2Rows = function () {
  const o = _adm2RowsG();
  const row = (title, sub, btns) => '<div class="mrow2"><div class="mt3"><b class="fit">' + title + '</b><small>' + sub + '</small></div>' + btns + '</div>';
  const b = (lab, arg, c) => B(lab, 'adm2', { c: c || 'green', cls: 'sm', arg });
  o.gift = '<div class="h3 o2">🌍 ' + 'Усім гравцям' + '</div>' +
    row('💎 ' + 'Самоцвіти всім', 'Кожен гравець отримає подарунок', b('50', 'gv:gems.50') + b('200', 'gv:gems.200') + b('1000', 'gv:gems.1000', 'yellow')) +
    row('🪙 ' + 'Монети всім', 'Кожен гравець отримає подарунок', b('1000', 'gv:coins.1000') + b('5000', 'gv:coins.5000') + b('20000', 'gv:coins.20000', 'yellow')) +
    row('⚡ ' + 'Очки сили всім', 'Для прокачки бійців', b('200', 'gv:pp.200') + b('1000', 'gv:pp.1000', 'yellow')) +
    row('🎟 ' + 'Жетони всім', 'Для ган-пасу', b('100', 'gv:tokens.100') + b('500', 'gv:tokens.500', 'yellow')) +
    row('🌲 ' + 'Ресурси дикого світу всім', 'Дерево, камінь, залізо, золото, кристали та інше', b('+50', 'gv:wild.50') + b('+200', 'gv:wild.200') + b('+1000', 'gv:wild.1000', 'yellow')) +
    row('🎁 ' + 'МЕГА-НАБІР усім', '500 самоцвітів, 10000 монет, 500 очок сили, 200 жетонів, +200 ресурсів', b('Роздати!', 'gv:mega.1', 'red')) +
    '<div class="h3 o2">🙋 ' + 'Собі' + '</div>' +
    row('🌲 ' + 'Мої ресурси дикого світу', 'Усі види ресурсів і найбільший рюкзак', b('+500', 'gme:500') + b('+5000', 'gme:5000', 'yellow')) +
    row('💰 ' + 'Моя валюта', '+10000 самоцвітів, +1000000 монет, +50000 очок сили', b('Дати', 'gme:cur', 'yellow'));
  return o;
};
function admWildAdd(n) { const w = wSave(); for (const k in RES_ICON) w.inv[k] = (w.inv[k] || 0) + n; }
const _adm2G = ACT.adm2;
ACT.adm2 = function (arg) {
  const a = String(arg || ''); if (!isAdmin() || (a.indexOf('gv:') && a.indexOf('gme:'))) return _adm2G(arg);
  if (!a.indexOf('gme:')) {
    const v = a.slice(4);
    if (v === 'cur') { grant({ gems: 10000, coins: 1000000, pp: 50000 }); if (typeof refreshCurrencies === 'function') refreshCurrencies(); toast('💰 ' + 'Готово!', 'good'); }
    else { const w = wSave(); w.bag = BAGS.length - 1; admWildAdd(+v); toast('🌲 +' + v, 'good'); }
    saveSoon(); return;
  }
  const [k, n0] = a.slice(3).split('.'), n = +n0, g = { id: 'g' + netNow(), at: netNow(), by: S.name, gems: 0 };
  if (k === 'mega') Object.assign(g, { gems: 500, coins: 10000, pp: 500, tokens: 200, wild: 200 }); else g[k] = n;
  if (!NET.db) { toast('Немає зв’язку з сервером', 'bad'); return; }
  NET.db.ref('admin/gift').set(g).then(() => toast('🎁 ' + 'Подарунок надіслано всім!', 'good')).catch((e) => { netWarn(e); toast('Не вдалося. Перевір правила бази', 'bad'); });
};
/* усі гравці: отримуємо все, крім самоцвітів (їх видає стара частина подарунка) */
(function () {
  let started = false;
  setInterval(() => {
    if (started || typeof NET === 'undefined' || NET.state !== 'ready' || !NET.db) return; started = true;
    NET.db.ref('admin/gift').on('value', (s) => {
      const v = s.val(); if (!v || !v.id || netNow() - v.at > 7 * 864e5) return;
      S.gifts2Got = S.gifts2Got || []; if (S.gifts2Got.includes(v.id)) return; S.gifts2Got.push(v.id); if (S.gifts2Got.length > 60) S.gifts2Got.shift();
      const r = {}; for (const k of ['coins', 'pp', 'tokens']) if (v[k] > 0) r[k] = Math.min(1e6, +v[k]);
      const wild = Math.min(5000, +v.wild || 0); if (!Object.keys(r).length && !wild) { saveSoon(); return; }
      if (wild) admWildAdd(wild); saveSoon();
      const give = () => { if (!G && modalOpen()) { setTimeout(give, 1500); return; } if (Object.keys(r).length) { if (!G) showRewards(grant(r), '🎁 ' + 'Подарунок від гри'); else { grant(r); if (typeof refreshCurrencies === 'function') refreshCurrencies(); } } toast('🎁 ' + 'Подарунок від гри' + (wild ? ' · 🌲 +' + wild : ''), 'good'); };
      setTimeout(give, 3200);
    });
  }, 2000);
})();
