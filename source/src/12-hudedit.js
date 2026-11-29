/* ===================== РЕДАКТОР КНОПОК БОЮ ===================== */
const HUDE = {
  el: null, sel: 'atk', drag: null,
  names: { atk: 'Атака', sup: 'Супер', gad: 'Гаджет', hyp: 'Гіпер', home: 'Джойстик руху' },
  open() {
    closeModal();
    this.work = JSON.parse(JSON.stringify(S.settings.hud || {}));
    this.alpha = S.settings.btnAlpha || 1;
    this.el = document.getElementById('hudEdit');
    this.el.classList.add('on');
    this.render();
  },
  apply() { const keep = S.settings.hud; S.settings.hud = this.work; layoutControls(); S.settings.hud = keep; },
  render() {
    this.apply();
    const ctl = (k, cls, inner) => '<div class="ctl ' + cls + (this.sel === k ? ' sel' : '') + '" data-he="' + k + '">' + inner + '<span class="he-tag">' + this.names[k] + '</span></div>';
    this.el.style.setProperty('--ba', this.alpha);
    this.el.innerHTML = '<div class="he-grid"></div>' +
      ctl('home', 'move', '<div class="ctl-base"></div><div class="ctl-knob"></div>') +
      ctl('atk', 'atk', '<div class="ctl-ring"></div><div class="ctl-knob">' + ico('range') + '</div>') +
      ctl('sup', 'sup ready', '<div class="ctl-ring" style="--p:1"></div><div class="ctl-knob">' + ico('superI') + '</div>') +
      ctl('gad', 'gad', '<div class="ctl-knob">' + ico('gadget') + '</div>') +
      ctl('hyp', 'hyp ready', '<div class="ctl-ring" style="--p:1"></div><div class="ctl-knob">' + ico('hyper') + '</div>') +
      '<div class="he-bar">' +
      B('', 'heSize', { c: 'dark', cls: 'sm sq', arg: '-1', ico: 'minus', aria: 'Менше' }) +
      '<div class="he-name"><span class="fit">' + this.names[this.sel] + '</span><br><small class="muted">' + Math.round(this.scaleOf(this.sel) * 100) + '%</small></div>' +
      B('', 'heSize', { c: 'dark', cls: 'sm sq', arg: '1', ico: 'plus', aria: 'Більше' }) +
      B('Прозорість ' + Math.round(this.alpha * 100) + '%', 'heAlpha', { c: 'blue', cls: 'sm' }) +
      B('Скинути', 'heReset', { c: 'red', cls: 'sm' }) +
      B('Готово', 'heSave', { c: 'green', cls: 'sm' }) +
      '</div><div class="he-hint">Перетягуй кнопки пальцем. Торкнись кнопки, щоб змінити її розмір.</div>';
    this.place(); fitAll(this.el);
  },
  scaleOf(k) { const o = this.work[k]; return (o && o.s) || 1; },
  place() {
    for (const n of this.el.querySelectorAll('[data-he]')) {
      const k = n.dataset.he, c = k === 'home' ? { x: CTRL.home.x, y: CTRL.home.y, r: CTRL.moveR } : CTRL[k];
      n.style.left = c.x - c.r + 'px'; n.style.top = c.y - c.r + 'px'; n.style.width = n.style.height = c.r * 2 + 'px';
      n.style.setProperty('--ks', (c.r / CTRL_DEF_R[k]).toFixed(3));
    }
  },
  down(e) {
    const n = e.target.closest('[data-he]'); if (!n) return;
    e.preventDefault();
    const p = toLogical(e.clientX, e.clientY), k = n.dataset.he, o = this.work[k] || (this.work[k] = { dx: 0, dy: 0, s: 1 });
    this.drag = { id: e.pointerId, k, sx: p.x, sy: p.y, ox: o.dx || 0, oy: o.dy || 0 };
    if (this.sel !== k) { this.sel = k; this.render(); }
  },
  move(e) {
    const d = this.drag; if (!d || d.id !== e.pointerId) return;
    e.preventDefault();
    const p = toLogical(e.clientX, e.clientY), o = this.work[d.k];
    o.dx = Math.round((d.ox + p.x - d.sx) / 4) * 4; o.dy = Math.round((d.oy + p.y - d.sy) / 4) * 4;
    this.apply(); this.place();
  },
  up(e) { if (this.drag && this.drag.id === e.pointerId) this.drag = null; },
  close() { this.el.classList.remove('on'); this.el.innerHTML = ''; layoutControls(); if (HUD.c) HUD.layout(); },
};
Object.assign(ACT, {
  hudEdit() { HUDE.open(); },
  heSize(a) { const k = HUDE.sel, o = HUDE.work[k] || (HUDE.work[k] = { dx: 0, dy: 0, s: 1 }); o.s = clamp(Math.round(((o.s || 1) + (+a) * 0.1) * 10) / 10, 0.6, 1.6); HUDE.render(); },
  heAlpha() { const v = [1, 0.85, 0.7, 0.55, 0.4], i = v.indexOf(HUDE.alpha); HUDE.alpha = v[(i + 1) % v.length]; HUDE.render(); },
  heReset() { HUDE.work = {}; HUDE.alpha = 1; HUDE.render(); },
  heSave() { S.settings.hud = HUDE.work; S.settings.btnAlpha = HUDE.alpha; saveSoon(); HUDE.close(); toast('Кнопки збережено', 'good'); },
  heCancel() { HUDE.close(); },
});
(function wireHudEdit() {
  const el = document.getElementById('hudEdit');
  el.addEventListener('pointerdown', (e) => HUDE.down(e));
  window.addEventListener('pointermove', (e) => HUDE.move(e), { passive: false });
  window.addEventListener('pointerup', (e) => HUDE.up(e));
  window.addEventListener('pointercancel', (e) => HUDE.up(e));
})();

/* ===================== НАЛАШТУВАННЯ (розширені) ===================== */
const SETTINGS_TABS = [['game', 'Гра'], ['ctrl', 'Керування'], ['gfx', 'Графіка'], ['sound', 'Звук'], ['acc', 'Акаунт']];
ACT.settings = function (tab) {
  tab = tab || ACT._setTab || 'game'; ACT._setTab = tab;
  const st = S.settings;
  const row = (icon, title, sub, key) => '<div class="mrow2">' + ico(icon) + '<div class="mt3"><b class="fit">' + title + '</b><small>' + sub + '</small></div><button class="tgl ' + (st[key] ? 'on' : '') + '" data-act="tgl" data-arg="' + key + '" aria-pressed="' + !!st[key] + '" aria-label="' + title + '"><span class="o2">' + (st[key] ? 'ТАК' : 'НІ') + '</span></button></div>';
  const segRow = (icon, title, sub, act, cur, opts) => '<div class="mrow2">' + ico(icon) + '<div class="mt3"><b class="fit">' + title + '</b><small>' + sub + '</small></div><div class="seg">' + opts.map((p) => '<button class="' + (String(cur) === String(p[0]) ? 'on' : '') + '" data-act="' + act + '" data-arg="' + p[0] + '">' + p[1] + '</button>').join('') + '</div></div>';
  const btnRow = (icon, title, sub, btns) => '<div class="mrow2">' + ico(icon) + '<div class="mt3"><b class="fit">' + title + '</b><small>' + sub + '</small></div>' + btns + '</div>';
  let body = '';
  if (tab === 'game') body = row('dmg', 'Цифри шкоди', 'Показувати шкоду й лікування над бійцями', 'dmgNums') +
    segRow('person', 'Ім’я в грі', esc(S.name || 'Гравець'), 'rename', '', [['1', 'Змінити']]) +
    btnRow('drop', 'Резервна копія', 'Код або файл, щоб перенести прогрес на інший пристрій', B('Експорт', 'exportSave', { c: 'blue', cls: 'sm' }) + B('Імпорт', 'importSave', { c: 'green', cls: 'sm' })) +
    btnRow('logout', 'Скинути прогрес', 'Видалити бійців, трофеї та ресурси на цьому пристрої', B('Скинути', 'resetAsk', { c: 'red', cls: 'sm' }));
  else if (tab === 'ctrl') body = btnRow('gear', 'Кнопки бою', 'Перестав кнопки, зміни їхній розмір і прозорість', B('Налаштувати', 'hudEdit', { c: 'yellow', cls: 'sm' })) +
    row('range', 'Автострільба при утриманні', 'Тримай кнопку атаки — боєць стріляє без зупинки', 'holdFire') +
    row('vib', 'Вібрація', 'Відгук на дотики, де телефон це підтримує', 'vib');
  else if (tab === 'gfx') body = segRow('gear', 'Якість графіки', 'Нижча якість — плавніше на слабких телефонах', 'quality', st.quality, [['low', 'Низька'], ['med', 'Середня'], ['high', 'Висока']]) +
    row('person', '3D-бійці', 'Об’ємні моделі в меню й у бою. Вимкни, якщо телефон гальмує', 'g3d') +
    row('star', 'Трасери куль', 'Світлий слід за кожним пострілом', 'trails') +
    row('boom', 'Тряска камери', 'Камера здригається від вибухів і суперів', 'shake') +
    row('info', 'Лічильник FPS', 'Показувати кількість кадрів за секунду в бою', 'fps');
  else if (tab === 'sound') body = row('sound', 'Звуки', 'Постріли, удари, кнопки', 'sfx') + row('music', 'Музика', 'Мелодії в лобі та в бою', 'music');
  else body = (typeof accountSettingsHTML === 'function' ? accountSettingsHTML() : '<p class="muted">Акаунт ще не підключено.</p>');
  const tabs = '<div class="stabs">' + SETTINGS_TABS.map((t) => '<button class="btn ' + (t[0] === tab ? 'yellow' : 'dark') + ' sm" data-act="settings" data-arg="' + t[0] + '"><span class="lbl o2 fit">' + t[1] + '</span></button>').join('') + '</div>';
  openModal({ title: 'Налаштування', cls: 'wide', body: tabs + '<div class="mlist">' + body + '</div>' });
};
ACT.rename = function () {
  openModal({ title: 'Ім’я в грі', body: '<input class="minput" id="nameIn" maxlength="16" value="' + esc(S.name || '') + '" placeholder="Твоє ім’я">', actions: [{ label: 'Скасувати', c: 'dark', act: 'settings' }, { label: 'Зберегти', c: 'green', act: 'renameSave' }] });
  setTimeout(() => { const i = document.getElementById('nameIn'); if (i) i.focus(); }, 60);
};
ACT.renameSave = function () {
  const v = (document.getElementById('nameIn') || {}).value || ''; const n = v.replace(/[<>&"]/g, '').trim().slice(0, 16);
  if (n.length < 2) { toast('Ім’я має містити хоча б 2 символи', 'bad'); return; }
  S.name = n; saveSoon(); toast('Ім’я змінено', 'good'); ACT.settings(); if (UI.cur === 'lobby') UI.refresh();
};
