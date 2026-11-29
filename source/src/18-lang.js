/* ===================== МОВА ===================== */
const LANG_LIST = [['uk', 'Українська'], ['en', 'English'], ['pl', 'Polski'], ['ru', 'Русский']];
ACT.lang = function (code) {
  if (!LANG_LIST.some((l) => l[0] === code) || code === __LANG) return;
  try { localStorage.setItem('gunrun-lang', code); } catch (e) { /* */ }
  saveNow(true); setTimeout(() => location.reload(), 150);
};
(function () {
  const _set = ACT.settings;
  ACT.settings = function (tab) {
    _set(tab);
    if ((tab || ACT._setTab) !== 'game') return;
    const list = document.querySelector('#modal .mlist'); if (!list) return;
    const row = document.createElement('div'); row.className = 'mrow2 langrow';
    row.innerHTML = ico('info') + '<div class="mt3"><b class="fit">Мова · Language</b><small>' + LANG_LIST.find((l) => l[0] === __LANG)[1] + '</small></div><div class="seg">' + LANG_LIST.map((l) => '<button class="' + (l[0] === __LANG ? 'on' : '') + '" data-act="lang" data-arg="' + l[0] + '">' + l[0].toUpperCase() + '</button>').join('') + '</div>';
    list.insertBefore(row, list.firstChild); fitAll(row);
  };
})();
document.addEventListener('DOMContentLoaded', () => __tHtml(document.body));
if (document.readyState !== 'loading') __tHtml(document.body);

/* стандартне ім’я гравця — мовою гри */
(function () {
  const fix = () => { if (S && (!S.name || S.name === 'Гравець' || S.name === 'Player' || S.name === 'Gracz' || S.name === 'Игрок' || !S.name || S.name === 'undefined')) S.name = 'Гравець'; };
  const _show = UI.show; UI.show = function (a, b, c) { fix(); return _show.call(this, a, b, c); };
})();
