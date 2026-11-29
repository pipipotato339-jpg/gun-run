/* ===================== САМООНОВЛЕННЯ БЕЗ ВТРАТИ ПРОГРЕСУ ===================== */
/* Гра сама перевіряє, чи на GitHub є новіша версія. Якщо є — чистить лише кеш застосунку (не збереження!) і перезапускається. */
const APP_STAMP = '__STAMP__';
/* перевіряємо саме сайт гри (а не GitHub напряму) — тоді нова версія вже точно викладена */
const UPD_URL = location.origin + location.pathname.replace(/[^/]*$/, '') + 'index.html';
let _updBusy = false;
async function appUpdateCheck(manual) {
  if (_updBusy || !/^https?:$/.test(location.protocol)) return; _updBusy = true;
  try {
    const r = await fetch(UPD_URL + '?u=' + Date.now(), { cache: 'no-store' }); const txt = await r.text();
    const m = txt.match(/APP_STAMP = '(\d+)'/); const remote = m ? +m[1] : 0;
    let tried = 0; try { tried = +localStorage.getItem('gunrun-upd-tried') || 0; } catch (e) { /* */ }
    if (remote > +APP_STAMP && tried >= remote) { if (manual) toast('⏳ ' + 'Нова версія ще викладається. Спробуй за 2 хвилини', ''); }
    else if (remote > +APP_STAMP) {
      try { localStorage.setItem('gunrun-upd-tried', String(remote)); } catch (e) { /* */ }
      if (typeof saveNow === 'function') saveNow(true); else if (typeof saveSoon === 'function') saveSoon();
      toast('⬇️ ' + 'Нова версія гри! Оновлюю…', 'good');
      try { const ks = await caches.keys(); await Promise.all(ks.filter((k) => k.startsWith('zaruba-') && k !== 'zaruba-fonts').map((k) => caches.delete(k))); } catch (e) { /* */ }
      try { const regs = await navigator.serviceWorker.getRegistrations(); await Promise.all(regs.map((g) => g.unregister())); } catch (e) { /* */ }
      setTimeout(() => { location.replace(location.pathname + '?v=' + remote); }, 900);
    } else if (manual) toast('✅ ' + 'У тебе найновіша версія', 'good');
  } catch (e) { if (manual) toast('Не вдалося перевірити оновлення', 'bad'); }
  _updBusy = false;
}
setTimeout(() => appUpdateCheck(false), 8000);
setInterval(() => { if (!G || UI.cur !== 'battle') appUpdateCheck(false); }, 300000);
ACT.appUpd = () => appUpdateCheck(true);
