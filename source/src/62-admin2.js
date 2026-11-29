/* ===================== АДМІНКА 2.0: НОВІ ВКЛАДКИ ===================== */
const ADM2_TABS = [['fx', '⚔️ Бій+'], ['mega', '🎬 Мега'], ['story', '📖 Сюжет'], ['fun', '🎨 Веселощі'], ['tools', '🛠 Інструменти']];
const ADM2_TOG = { // ключ: [назва, опис]
  giant: ['🦖 Велетень', 'Твій боєць удвічі більший'], tiny: ['🐜 Крихітка', 'Твій боєць маленький'], freeze: ['🧊 Заморозити ворогів', 'Вороги стоять на місці'], triple: ['🔱 Потрійний постріл', 'Кожна атака — три постріли'],
  regen: ['💚 Регенерація', 'Швидко лікуєшся'], invis: ['🫥 Невидимість', 'Вороги тебе не бачать'], magnet: ['🧲 Магніт', 'Вороги повільно тягнуться до тебе'], vamp: ['🧛 Вампір', 'Лікуєшся від кожного удару'],
  boom: ['💣 Вибухові удари', 'Кожне влучання вибухає'], slow: ['🐢 Сповільнений час', 'Усе в бою вдвічі повільніше'], turbo: ['⏩ Прискорений час', 'Усе в бою швидше'], megaAny: ['🌊 Мега-ульта будь-кому', 'Твоя ульта завжди — вибрана мега-ульта'],
  night: ['🌙 Нічний режим', 'Темрява довкола'], disco: ['🪩 Диско', 'Кольори переливаються'], gray: ['⬛ Чорно-біле', 'Гра без кольорів'], fps: ['📊 Показати FPS', 'Кадри за секунду в куті'],
};
function adm2T(k) { return !!(S.adm && S.adm[k]); }
function adm2Host() { return !!(G && (!G.net || G.net.host)); }
function adm2On(k) { return isAdmin() && adm2T(k) && adm2Host(); }
function adm2Rows() {
  const row = (title, sub, btns) => '<div class="mrow2"><div class="mt3"><b class="fit">' + title + '</b><small>' + sub + '</small></div>' + btns + '</div>';
  const b = (lab, arg, c) => B(lab, 'adm2', { c: c || 'green', cls: 'sm', arg });
  const tog = (k) => row(stTxt(ADM2_TOG[k][0]), stTxt(ADM2_TOG[k][1]), b(adm2T(k) ? 'Увімкнено ✓' : 'Вимкнено', 't:' + k, adm2T(k) ? 'yellow' : 'dark'));
  const inB = adm2Host() && UI.cur === 'battle';
  return {
    fx: ['giant', 'tiny', 'freeze', 'triple', 'regen', 'invis', 'magnet', 'vamp', 'boom', 'slow', 'turbo'].map(tog).join('') +
      (inB ? row('🤖 ' + 'Додати ворога', 'Випадковий боєць-суперник', b('+1', 'bot:1') + b('+5', 'bot:5', 'red')) + row('👥 ' + 'Клон-союзник', 'Твоя копія б’ється за тебе', b('+1', 'clone')) +
        row('❤️ ' + 'Вилікувати всіх своїх', 'Повне здоров’я', b('Лікувати', 'healAll')) + row('🎆 ' + 'Феєрверк', 'Святковий салют довкола', b('Бах!', 'fire', 'yellow')) + row('🌋 ' + 'Землетрус екрана', 'Сильно трусить', b('Трусити', 'shake', 'red')) : '<p class="muted">' + 'Кнопки «додати ворога», «клон», «феєрверк» з’являються, коли відкриваєш адмінку в бою.' + '</p>'),
    mega: tog('megaAny') + row('🎯 ' + 'Яка мега-ульта', 'Для перемикача вище й кнопок нижче', Object.keys(MEGA).map((k) => b(stTxt(MEGA[k][0]), 'mk:' + k, (S.adm && S.adm.megaK) === k || (!(S.adm && S.adm.megaK) && k === 'tsunami') ? 'yellow' : 'dark')).join('')) +
      (inB ? row('🚀 ' + 'Запустити зараз', 'Мега-ульта прямо в цьому бою', Object.keys(MEGA).map((k) => b(stTxt(MEGA[k][0]), 'mfire:' + k, 'red')).join('')) : '<p class="muted">' + 'Запуск мега-ульт працює в бою.' + '</p>'),
    story: row('📖 ' + 'Частина 1: перейти до розділу', 'Почати з вибраного розділу', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => b(String(n), 'ch:' + n, 'blue')).join('')) +
      row('🔩 ' + 'Ресурси сюжету', '+500 болтів, +5 деталей, +5 пиріжків, +3 банки', b('Дати', 'stRes')) + row('📜 ' + 'Справжня кінцівка ч.1', 'Усі сторінки й добрі вчинки зараховано', b('Зарахувати', 'stTrue', 'yellow')) +
      row('🚪 ' + 'Відкрити частину 2', 'Без проходження першої', b('Відкрити', 'p2open', 'yellow')) + row('🗺 ' + 'Частина 2: перейти до локації', 'Почати з вибраної з 18', P2W_REGS.map((r, i) => b(String(i + 1), 'reg:' + i, 'blue')).join('')) +
      row('👻 ' + 'Звільнити всі душі', 'Усі колби й завдання частини 2', b('Звільнити', 'souls', 'yellow')) + row('🏁 ' + 'Пройти частину 2', 'Зарахувати проходження (з’явиться таємна кнопка)', b('Пройти', 'p2done', 'yellow')) +
      row('👹 ' + 'Бос частини 2 одразу', 'Почати фінальний бій', b('У бій', 'boss', 'red')) + row('🏙 ' + 'Фінал з Річардом', 'Подивитися катсцену', b('Дивитися', 'rich', 'purple')) + row('🔴 ' + 'Таємна сцена', 'Мутанти й «Далі буде…»', b('Дивитися', 'secret', 'purple')),
    fun: ['night', 'disco', 'gray', 'fps'].map(tog).join('') + row('🎲 ' + 'Випадковий боєць', 'Вибрати будь-кого з відкритих', b('Крутити', 'rnd', 'blue')) +
      '<div class="h3 o2">✍️ ' + 'Нове ім’я' + '</div><input class="minput" id="adm2Name" maxlength="20" value="' + esc(S.name || '') + '"><div class="acc-btns">' + b('Змінити ім’я', 'name', 'green') + '</div>' +
      row('🎵 ' + 'Музика', 'Увімкнути будь-яку мелодію', ['lobby', 'battle', 'st_calm', 'st_warm', 'st_deep', 'st_dread', 'st_boss', 'st_bob', 'st_p2rock'].map((m, i) => b('♪' + (i + 1), 'mus:' + m, 'dark')).join('') + b('⏹', 'mus:', 'red')),
    tools: row('🔄 ' + 'Перевірити оновлення', 'Чи є нова версія гри', b('Перевірити', 'upd', 'blue')) + row('🧹 ' + 'Очистити кеш і перезапустити', 'Прогрес лишається', b('Очистити', 'clear', 'red')) +
      row('🏷 ' + 'Версія гри', String(typeof APP_STAMP !== 'undefined' ? APP_STAMP : '?'), '') + row('📋 ' + 'Копія збереження', 'Скопіювати весь прогрес як текст', b('Копіювати', 'copy', 'blue')) +
      row('☁️ ' + 'Зберегти в хмару зараз', 'Миттєво відправити прогрес на сервер', b('Зберегти', 'cloud', 'green')) + row('🧭 ' + 'Відкрити всі режими', 'Усі режими й мапи доступні', b('Відкрити', 'modes', 'yellow')),
  };
}
const _adminA2 = ACT.admin;
ACT.admin = function (tab) {
  const mine = ADM2_TABS.some((t) => t[0] === tab);
  _adminA2(mine ? 'res' : tab);
  if (!isAdmin()) return;
  const tabs = document.querySelector('#modal .stabs'); if (!tabs) return;
  tabs.insertAdjacentHTML('beforeend', ADM2_TABS.map((t) => '<button class="btn sm ' + (t[0] === tab ? 'yellow' : 'dark') + '" data-act="admin" data-arg="' + t[0] + '"><span class="lbl o2 fit">' + stTxt(t[1]) + '</span></button>').join(''));
  tabs.classList.add('adm2tabs');
  if (mine) { tabs.querySelectorAll('button').forEach((bt) => { if (!ADM2_TABS.some((t) => t[0] === bt.dataset.arg)) bt.className = bt.className.replace('yellow', 'dark'); }); const box = document.querySelector('#modal .mlist'); if (box) { box.innerHTML = adm2Rows()[tab]; fitAll(box); } ADM2_CUR = tab; }
};
let ADM2_CUR = 'fx';
ACT.adm2 = function (arg) {
  if (!isAdmin()) return; S.adm = S.adm || {};
  const [k, v] = String(arg).split(':'); const p = G && G.player;
  const re = () => { saveSoon(); refreshCurrencies && refreshCurrencies(); ACT.admin(ADM2_CUR); };
  switch (k) {
    case 't': S.adm[v] = !S.adm[v]; if (v === 'giant' && S.adm.giant) S.adm.tiny = false; if (v === 'tiny' && S.adm.tiny) S.adm.giant = false; if (v === 'slow' && S.adm.slow) S.adm.turbo = false; if (v === 'turbo' && S.adm.turbo) S.adm.slow = false; adm2Css(); re(); return;
    case 'bot': for (let i = 0; i < +v; i++) { const d = BRAWLERS[Math.floor(Math.random() * BRAWLERS.length)]; const t = G.teams.length > 1 ? 1 : 0; const f = makeFighter(d, { name: d.name, level: 9, team: t === p.team ? (p.team + 1) % Math.max(2, G.teams.length) : t, x: p.x + (Math.random() - 0.5) * 6, y: p.y + (Math.random() - 0.5) * 6, bot: true, skill: 0.6 }); f.vis = new Array(G.teams.length).fill(true); unstick(f); G.fighters.push(f); } toast('🤖 +' + v, 'good'); closeModal(); return;
    case 'clone': { const f = makeFighter(p.def, { name: p.name + ' 2', level: 11, team: p.team, x: p.x + 1, y: p.y, bot: true, skill: 0.8, skin: p.skin }); f.vis = new Array(G.teams.length).fill(true); unstick(f); G.fighters.push(f); closeModal(); return; }
    case 'healAll': for (const f of G.fighters) if (!f.dead && f.team === p.team) f.hp = f.maxHp; closeModal(); return;
    case 'fire': for (let i = 0; i < 12; i++) setTimeout(() => { if (!G || !G.player) return; const q = G.player; burstFx(q.x + (Math.random() - 0.5) * 8, q.y + (Math.random() - 0.5) * 6, 30, ['#ff4867', '#ffd23f', '#38b6ff', '#7dff6a', '#b45cff'][i % 5], { smax: 6, life: 1 }); Sound.play('pop', 0.6); }, i * 160); closeModal(); return;
    case 'shake': shake(1.5, p.x, p.y); closeModal(); return;
    case 'mk': S.adm.megaK = v; re(); return;
    case 'mfire': { const d0 = p.def.megaSuper; p.def.megaSuper = v; try { fireAbility(p, p.def.super, p.facing || 0, 3, true, false); } finally { p.def.megaSuper = d0; } closeModal(); return; }
    case 'ch': { const W = WORLDS.find((w) => w.ch === +v); if (!W) return; S.storyPart = 1; const sv = stSave(); sv.sver = 4; sv.pos = W.start + 1; toast('📖 ' + stTxt('Розділ') + ' ' + v, 'good'); re(); return; }
    case 'stRes': { S.storyPart = 1; const sv = stSave(); sv.bolts = (sv.bolts || 0) + 500; sv.parts = (sv.parts || 0) + 5; sv.pie = (sv.pie || 0) + 5; sv.can = (sv.can || 0) + 3; toast('🔩 +500', 'good'); re(); return; }
    case 'stTrue': { S.storyPart = 1; const sv = stSave(); sv.flags = sv.flags || {}; sv.flags.notes = 10; sv.flags.kind = 6; delete sv.flags.deal; toast('📜 ✓', 'good'); re(); return; }
    case 'p2open': S.p2open = true; S.story = S.story || null; if (S.story) S.story.done = Math.max(1, S.story.done || 0); toast('🚪 ✓', 'good'); re(); return;
    case 'reg': { const sv = p2wSave(); sv.reg = +v; sv.won = 0; sv.tasks = sv.tasks || {}; for (let i = 0; i < +v; i++) sv.tasks[i] = 1; p2wBuild(); for (const f of P2W.flasks) if (f.reg < +v) sv.freed[f.id] = 1; saveSoon(); closeModal(); G = null; p2wStart(); return; }
    case 'souls': { const sv = p2wSave(); p2wBuild(); for (const f of P2W.flasks) sv.freed[f.id] = 1; sv.tasks = sv.tasks || {}; P2W.regs.forEach((r) => { sv.tasks[r.i] = 1; }); toast('👻 ✓', 'good'); re(); return; }
    case 'p2done': { const sv = p2wSave(); sv.done = Math.max(1, sv.done || 0); toast('🏁 ✓', 'good'); re(); return; }
    case 'boss': { const sv = p2wSave(); p2wBuild(); sv.reg = P2W.regs.length - 1; sv.won = 0; sv.tasks = sv.tasks || {}; P2W.regs.forEach((r) => { sv.tasks[r.i] = 1; }); closeModal(); G = null; p2wStart(); setTimeout(() => { if (G && G.p2w) { DLG.on && dlgTap(); G.p2w.labCine = true; G.p2w.boss = 'ut'; G.paused = false; p2uStart(); } }, 900); return; }
    case 'rich': closeModal(); G = null; p2wStart(); setTimeout(() => { if (G && G.p2w) { if (DLG.on) { DLG.on = false; dlgEl().classList.remove('on'); } G.p2w.won = true; ACT.p2wExit(); } }, 700); return;
    case 'secret': closeModal(); secStart(); return;
    case 'rnd': { const own = BRAWLERS.filter((d) => S.b[d.id] && S.b[d.id].owned); if (own.length) { S.sel = own[Math.floor(Math.random() * own.length)].id; toast('🎲 ' + BR[S.sel].name, 'good'); } re(); return; }
    case 'name': { const i = document.getElementById('adm2Name'); const n = i && i.value.trim().slice(0, 20); if (n) { S.name = n; toast('✍️ ' + n, 'good'); } re(); return; }
    case 'mus': Sound.stopMusic(); if (v) Sound.startMusic(v); return;
    case 'upd': appUpdateCheck(true); return;
    case 'clear': (async () => { try { if (typeof saveNow === 'function') saveNow(true); const ks = await caches.keys(); await Promise.all(ks.map((x) => caches.delete(x))); const rg = await navigator.serviceWorker.getRegistrations(); await Promise.all(rg.map((r) => r.unregister())); } catch (e) { /* */ } location.replace(location.pathname + '?v=' + Date.now()); })(); return;
    case 'copy': try { navigator.clipboard.writeText(JSON.stringify(S)); toast('📋 ✓', 'good'); } catch (e) { toast('📋 ✗', 'bad'); } return;
    case 'cloud': if (typeof saveNow === 'function') saveNow(true); toast('☁️ ✓', 'good'); return;
    case 'modes': S.modesOpen = true; if (S.unlock) for (const m in MODES) S.unlock[m] = true; toast('🧭 ✓', 'good'); re(); return;
    default: break;
  }
};
/* ---- дія перемикачів у бою ---- */
const _stepA2 = stepPlay;
stepPlay = function (dt) {
  if (G && G.player && isAdmin() && adm2Host()) { if (adm2T('slow')) dt *= 0.45; else if (adm2T('turbo')) dt *= 1.8; }
  _stepA2(dt);
  if (!G || !G.player || !isAdmin() || !adm2Host()) return; const p = G.player;
  if (adm2T('giant')) p.giant = 2; else if (adm2T('tiny')) p.giant = 0.55; else if (p.giant === 2 || p.giant === 0.55) p.giant = undefined;
  if (p.dead) return;
  if (adm2T('regen')) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.12 * dt);
  if (adm2T('invis')) p.invisT = Math.max(p.invisT || 0, 0.3);
  for (const e of G.fighters) { if (e.dead || e.team === p.team) continue; if (adm2T('freeze')) e.stunT = Math.max(e.stunT || 0, 0.25); if (adm2T('magnet')) { const d = Math.hypot(p.x - e.x, p.y - e.y); if (d > 1.5) moveCollide(e, (p.x - e.x) / d * 1.5 * dt, (p.y - e.y) / d * 1.5 * dt); } }
};
const _uaA2 = useAttack;
useAttack = function (f, ang, d) {
  const ok = _uaA2(f, ang, d);
  if (ok && G && f === G.player && adm2On('triple') && !f._a2t) { f._a2t = true; try { for (const o of [-0.18, 0.18]) { f.ammo = Math.max(f.ammo, 1); f.atkCd = 0; _uaA2(f, ang + o, d); } } finally { f._a2t = false; } }
  return ok;
};
let A2_BOOM = false;
const _ddA2 = dealDamage;
dealDamage = function (t, amount, src, o) {
  const got = _ddA2(t, amount, src, o);
  if (G && G.player && got > 0 && t && t.kind === 'fighter' && isAdmin() && adm2Host()) { const s = src && (src.kind === 'fighter' ? src : src.owner); if (s === G.player && t !== s) {
    if (adm2T('vamp')) heal(s, got * 0.4, s);
    if (adm2T('boom') && !A2_BOOM) { A2_BOOM = true; try { explodeAt(s, s.team, t.x, t.y, 1.4, got * 0.5, 0, false, null, false); } finally { A2_BOOM = false; } } } }
  return got;
};
const _faA2 = fireAbility;
fireAbility = function (f, ab, ang, d, isSuper, hyper) {
  if (isSuper && G && f === G.player && adm2On('megaAny')) { const d0 = f.def.megaSuper; f.def.megaSuper = (S.adm && S.adm.megaK) || 'tsunami'; try { return _faA2(f, ab, ang, d, isSuper, hyper); } finally { f.def.megaSuper = d0; } }
  return _faA2(f, ab, ang, d, isSuper, hyper);
};
const _rbA2 = renderBattle;
renderBattle = function (dt) {
  _rbA2(dt);
  if (!G || !isAdmin() || !adm2T('night')) return; const c = R.ctx; c.save(); c.setTransform(R.k, 0, 0, R.k, 0, 0);
  const g = c.createRadialGradient(R.W / 2, R.H / 2, R.H * 0.15, R.W / 2, R.H / 2, R.W * 0.55); g.addColorStop(0, 'rgba(0,0,20,0)'); g.addColorStop(1, 'rgba(0,0,20,0.88)'); c.fillStyle = g; c.fillRect(0, 0, R.W, R.H); c.restore();
};
/* диско, чорно-біле, FPS */
function adm2Css() {
  const st = document.getElementById('stage'); if (!st) return; const on = isAdmin();
  st.classList.toggle('adm-disco', on && adm2T('disco')); st.classList.toggle('adm-gray', on && adm2T('gray'));
  let f = document.getElementById('admFps'); if (on && adm2T('fps')) { if (!f) { f = document.createElement('div'); f.id = 'admFps'; st.appendChild(f); let n = 0, t0 = performance.now(); const tick = (now) => { if (!document.getElementById('admFps')) return; n++; if (now - t0 > 1000) { f.textContent = n + ' FPS'; n = 0; t0 = now; } requestAnimationFrame(tick); }; requestAnimationFrame(tick); } } else if (f) f.remove();
}
setTimeout(adm2Css, 1500);
(function () { const st = document.createElement('style'); st.textContent = '#modal .mlist .mrow2{flex-wrap:wrap;gap:4px}.adm2tabs{flex-wrap:wrap;gap:6px}#stage.adm-disco{animation:admdisco 3s linear infinite}@keyframes admdisco{to{filter:hue-rotate(360deg)}}#stage.adm-gray{filter:grayscale(1)}#admFps{position:absolute;left:8px;top:8px;z-index:200;background:rgba(0,0,0,.6);color:#5dff7a;font:800 13px monospace;padding:2px 6px;border-radius:6px;pointer-events:none}'; document.head.appendChild(st); })();
