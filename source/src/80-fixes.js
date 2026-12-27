/* ===================== ВИПРАВЛЕННЯ: ВІКНА НЕ ЗНИКАЮТЬ ВІД ТОГО САМОГО ДОТИКУ, «БОТИ» В РЕЖИМАХ, ЗЕЛЕНИЙ ІНТЕРФЕЙС ===================== */
/* 1. Деякі кнопки відкривали вікно ще під час дотику, а «клік» того самого дотику влучав у тло вікна й одразу його закривав.
      Тепер вікно не можна закрити тлом чи хрестиком першу секунду, а кнопки всередині не спрацьовують від того самого дотику. */
let _mdOpenAt = 0, _mdGuard = false, _lastPD = 0, _lastCK = 0;
document.addEventListener('pointerdown', () => { _lastPD = performance.now(); }, true);
const _omFX = openModal;
openModal = function (o) { const was = modalOpen(); const r = _omFX(o); const now = performance.now(); if (!was) { _mdOpenAt = now; _mdGuard = now - _lastPD < 700 && _lastCK < _lastPD; } return r; };
document.addEventListener('click', (e) => {
  const now = performance.now(), pd = _lastPD; _lastCK = now;
  if (!modalOpen()) return; const m = document.getElementById('modal'); if (!m || !m.contains(e.target)) return;
  const dt = now - _mdOpenAt, el = e.target.closest('[data-act]'), back = e.target === m, x = el && el.classList.contains('mclose');
  if (back && dt < 1000) { e.stopImmediatePropagation(); e.preventDefault(); return; }
  if (_mdGuard && _mdOpenAt > pd - 1 && dt < 1000 && (x || dt < 450)) { e.stopImmediatePropagation(); e.preventDefault(); return; }
  _mdGuard = false;
}, true);
/* 2. «Бій з ботами» — не в головному меню, а в режимах (розділ «Вільна гра») */
(function () { const st = document.createElement('style'); st.textContent = '#bbBtn{display:none!important}'; document.head.appendChild(st); })();
const _modesBB = SCREENS.modes;
SCREENS.modes = function () {
  const h = _modesBB.call(this), mark = 'id="hub_free"><div class="hubt o2 fit">';
  const i = h.indexOf(mark); if (i < 0) return h; const j = h.indexOf('<div class="hubcards scroller y">', i); if (j < 0) return h; const k = j + '<div class="hubcards scroller y">'.length;
  const card = '<button class="mcard" data-act="bbOpen" style="--m1:#6a768b;--m2:#2a3448"><span class="mi">' + ico('mTrain') + '</span><span class="mt"><span class="chip">' + 'Тренування' + '</span><span class="mname o2 fit">' + 'Бій з ботами' + '</span><span class="mmap fit">' + 'Обери режим, бійців і складність' + '</span></span></button>';
  return h.slice(0, k) + card + h.slice(k);
};
/* 3. Зелений інтерфейс (можна повернути класичний у налаштуваннях) */
function themeApply() {
  let st = document.getElementById('themeGreen');
  if ((S && S.theme) === 'classic') { if (st) st.remove(); return; }
  if (st) return; st = document.createElement('style'); st.id = 'themeGreen';
  st.textContent = '.btn.dark{--c1:#3fbf6a;--c2:#1f7a44;--edge:#11502b}#s-lobby .btn.dark,.hdr .btn.dark,.stabs .btn.dark,.col-nav .btn.dark{--c1:#b8ffc8;--c2:#2fcf6a;--edge:#138a3e}' +
    '.panel{background:linear-gradient(#1f8a4a,#0e5530)!important}.mbox{background:linear-gradient(#1f8a4a,#0c4a2a)!important}.mhead{background:linear-gradient(#6af08f,#22b85a)!important}' +
    '.sub{background:radial-gradient(130% 100% at 50% 0%,#2f9f58 0%,#11613a 55%,#062a18 100%)!important}.sub.shop-bg{background:radial-gradient(130% 100% at 50% 0%,#3fc06a 0%,#167a45 50%,#08321c 100%)!important}' +
    '#sideMenu .sm-it{background:linear-gradient(#7af0a0,#22b85a)!important}#sideMenu .sm-panel{background:linear-gradient(#11603a,#062a18)!important}.modebtn{--c1:#1f8a4a;--c2:#0e5530;--edge:#073a1f}.wins{background:linear-gradient(#3fd67a,#13894a)!important}.hdr{background:linear-gradient(rgba(4,40,20,.55),rgba(4,40,20,0))!important}' +
    '.e2c,.bb-slot,.bb-cell,.w1-card,.w1-tab{background:linear-gradient(#2a8a50,#11502e)!important}.e2s{background:linear-gradient(#2fa860,#145a32)!important}.tut-card{background:rgba(8,40,20,.92)!important}';
  document.head.appendChild(st);
}
setTimeout(() => themeApply(), 0); setInterval(() => themeApply(), 2000);
ACT.theme = function (t) { S.theme = t; saveSoon(); const st = document.getElementById('themeGreen'); if (st) st.remove(); themeApply(); if (modalOpen()) ACT.settings('game'); };
(function () {
  const _set = ACT.settings;
  ACT.settings = function (tab) {
    _set(tab); if ((tab || ACT._setTab) !== 'game') return;
    const list = document.querySelector('#modal .mlist'); if (!list || list.querySelector('.themerow')) return;
    const cur = S.theme === 'classic' ? 'classic' : 'green', row = document.createElement('div'); row.className = 'mrow2 themerow';
    row.innerHTML = ico('star') + '<div class="mt3"><b class="fit">' + 'Колір інтерфейсу' + '</b><small>' + (cur === 'green' ? 'Зелений' : 'Класичний') + '</small></div><div class="seg"><button class="' + (cur === 'green' ? 'on' : '') + '" data-act="theme" data-arg="green">' + 'Зелений' + '</button><button class="' + (cur === 'classic' ? 'on' : '') + '" data-act="theme" data-arg="classic">' + 'Класичний' + '</button></div>';
    const lang = list.querySelector('.langrow'); list.insertBefore(row, lang ? lang.nextSibling : list.firstChild); fitAll(row);
  };
})();
/* 4. Насиченіші, гарніші кнопки: яскравіші кольори, глянцевий відблиск, чіткий контур; текст і значки не вилазять за краї */
(function () {
  const st = document.createElement('style'); st.id = 'btnPolish';
  st.textContent = '.btn.yellow{--c1:#ffe033;--c2:#ff9a00;--edge:#c86400}.btn.green{--c1:#5cff9d;--c2:#00c04e;--edge:#00803a}.btn.blue{--c1:#5ccaff;--c2:#0a7cf0;--edge:#0a4fb0}.btn.red{--c1:#ff7088;--c2:#e8102f;--edge:#9a0a22}.btn.purple{--c1:#cf8aff;--c2:#8020f0;--edge:#5010a8}' +
    '.btn{background:linear-gradient(180deg,var(--c1) 0%,var(--c2) 72%,var(--edge) 100%);box-shadow:inset 0 -6px 0 var(--edge),inset 0 3px 0 rgba(255,255,255,.7),inset 0 0 0 2px rgba(255,255,255,.12),0 5px 0 var(--ink),0 8px 14px rgba(0,0,0,.25)}' +
    '.btn::before{background:linear-gradient(rgba(255,255,255,.75),rgba(255,255,255,.08))}' +
    '.btn>.lbl{overflow:hidden;text-overflow:clip;max-width:100%}.btn>.ico,.btn>.emo,.btn>svg{flex:0 0 auto;max-height:80%}.btn .badge{z-index:3}' +
    '.btn.yellow::after,.btn.green::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:linear-gradient(105deg,transparent 40%,rgba(255,255,255,.5) 50%,transparent 60%) no-repeat;background-size:250% 100%;animation:btnShine 3.6s ease-in-out infinite;mix-blend-mode:overlay}' +
    '@keyframes btnShine{0%,65%{background-position:160% 0}100%{background-position:-60% 0}}' +
    '.btn.sm{box-shadow:inset 0 -5px 0 var(--edge),inset 0 2px 0 rgba(255,255,255,.65),0 4px 0 var(--ink),0 6px 10px rgba(0,0,0,.22)}' +
    '.mbody,.mfoot,.mlist,.mrow2{min-width:0}.mfoot{flex-wrap:wrap}.mfoot .btn{max-width:100%}.mrow2>.mt3{min-width:0;overflow:hidden}';
  document.head.appendChild(st);
})();
/* 5. У застосунку для Android Google не дозволяє входити через вбудований браузер — показуємо лише вхід поштою */
const _ashFX = accountSettingsHTML;
accountSettingsHTML = function () { const h = _ashFX(); if (!/GunRunApp/.test(navigator.userAgent)) return h; return h.replace(/<p class="muted acc-or">[\s\S]*?<\/p>/, '').replace(/<button[^>]*data-act="accGoogle"[\s\S]*?<\/button>/, '<p class="muted">' + 'У застосунку вхід через Google недоступний — увійди поштою й паролем.' + '</p>'); };
