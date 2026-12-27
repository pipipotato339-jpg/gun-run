/* ===================== ДІЇ КНОПОК ===================== */
const ACT = {
  noop() {},
  start() { if (!UI.loaded || UI.cur !== 'load') return; Sound.init(); requestPersist(); if (SCALE.touch && !isStandalone()) tryFullscreen(); S.hello = true; saveSoon(); UI.show('lobby'); setTimeout(() => { if (S.login.day !== dayKey()) ACT.calendar(); else UI.maybeDrops(); }, 450); setTimeout(offerInstall, 9000); },
  back() { UI.back(); },
  closeModal() { closeModal(); },
  confirmYes() { const f = UI.onYes; UI.onYes = null; closeModal(); if (f) f(); },
  profile() { UI.show('profile'); }, road() { UI.show('road'); }, ranked() { UI.show('ranked'); }, shop() { UI.show('shop'); },
  brawlers() { UI.show('brawlers'); }, news() { UI.show('news'); }, friends() { UI.show('friends'); }, club() { UI.show('club'); },
  modes() { UI.show('modes'); }, pass() { UI.show('pass'); }, quests() { UI.show('quests'); },
  brawler(id) { if (!BR[id]) return; UI.previewSkin = null; UI.show('brawler', id); },
  skins() { UI.previewSkin = null; UI.show('brawler', S.sel); },
  training() { closeModal(); UI.launch('training', false); },
  play() { UI.play(false); },
  playRanked() { UI.play(true); },
  openDrop() { UI.openDrop(); },
  menu() {
    openModal({ title: 'Меню', body: '<div class="menu-grid">' + B('Налаштування', 'settings', { c: 'dark', ico: 'gear' }) + B('Профіль', 'goto', { c: 'dark', ico: 'person', arg: 'profile' }) + B('Новини', 'goto', { c: 'dark', ico: 'news', arg: 'news' }) + B('Як грати', 'howto', { c: 'dark', ico: 'help' }) + (APP.pwa ? B('На робочий стіл', 'install', { c: 'green', ico: 'plus' }) : B('Повний екран', 'fullscreen', { c: 'dark', ico: 'full' })) + B('Про гру', 'about', { c: 'dark', ico: 'info' }) + '</div>' });
  },
  goto(id) { closeModal(); UI.show(id); },
  settings() {
    const row = (icon, title, sub, key) => '<div class="mrow2">' + ico(icon) + '<div class="mt3"><b class="fit">' + title + '</b><small>' + sub + '</small></div><button class="tgl ' + (S.settings[key] ? 'on' : '') + '" data-act="tgl" data-arg="' + key + '" aria-pressed="' + S.settings[key] + '" aria-label="' + title + '"><span class="o2">' + (S.settings[key] ? 'ТАК' : 'НІ') + '</span></button></div>';
    const q = S.settings.quality;
    const seg = '<div class="seg">' + [['low', 'Низька'], ['med', 'Середня'], ['high', 'Висока']].map((p) => '<button class="' + (q === p[0] ? 'on' : '') + '" data-act="quality" data-arg="' + p[0] + '">' + p[1] + '</button>').join('') + '</div>';
    openModal({ title: 'Налаштування', cls: 'wide', body: '<div class="mlist">' + row('sound', 'Звуки', 'Постріли, удари, кнопки', 'sfx') + row('music', 'Музика', 'Мелодії в лобі та в бою', 'music') + row('vib', 'Вібрація', 'Відгук на дотики, де телефон це підтримує', 'vib') + row('dmg', 'Цифри шкоди', 'Показувати шкоду й лікування над бійцями', 'dmgNums') + '<div class="mrow2">' + ico('gear') + '<div class="mt3"><b class="fit">Якість графіки</b><small>Нижча якість — плавніше на слабких телефонах</small></div>' + seg + '</div><div class="mrow2">' + ico('drop') + '<div class="mt3"><b class="fit">Резервна копія</b><small>Код або файл, щоб перенести прогрес на інший пристрій</small></div>' + B('Експорт', 'exportSave', { c: 'blue', cls: 'sm' }) + B('Імпорт', 'importSave', { c: 'green', cls: 'sm' }) + '</div><div class="mrow2">' + ico('logout') + '<div class="mt3"><b class="fit">Скинути прогрес</b><small>Видалити бійців, трофеї та ресурси в цьому браузері</small></div>' + B('Скинути', 'resetAsk', { c: 'red', cls: 'sm' }) + '</div></div>' });
  },
  tgl(k) { S.settings[k] = !S.settings[k]; saveSoon(); Sound.init(); Sound.setVolumes(); if (k === 'music' && S.settings.music && UI.cur === 'lobby') { Sound.stopMusic(); Sound.startMusic('lobby'); } ACT.settings(); },
  quality(k) { S.settings.quality = k; saveSoon(); resizeCanvas(); ACT.settings(); },
  resetAsk() { UI.onYes = () => { Store.clear(); S = defaultSave(); S.friends = genFriends(); S.club = genClub(); dailyRefresh(); UI.teamSlots = [null, null]; saveNow(); UI.show('lobby'); toast('Прогрес скинуто'); }; openModal({ title: 'Скинути прогрес?', body: '<p>Усі бійці, трофеї, монети й кристали буде видалено. Скасувати це не можна.</p>', actions: [{ label: 'Скасувати', c: 'dark', act: 'closeModal' }, { label: 'Скинути', c: 'red', act: 'confirmYes' }] }); },
  howto() { openModal({ title: 'Як грати', cls: 'wide', body: '<div class="howto">' + HOW_TO.map((h) => '<div><b>' + h[0] + '</b><span>' + h[1] + '</span></div>').join('') + '</div>' }); },
  about() { openModal({ title: 'Про гру', body: '<p><b>GUN RUN</b> — аркадна арена 3 на 3 і королівська битва з власними бійцями, мапами та режимами.</p><p>12 бійців у 3D, 8 режимів, вікенд-івент «Зорепад», рейтинг, пропуск, завдання, трофейна дорога, щоденний магазин і клуб. Після входу в акаунт кнопка «Грати» шукає живих гравців, а «+» у лобі кличе друзів у команду.</p><p class="muted">Прогрес зберігається на цьому пристрої. Резервну копію можна зробити в налаштуваннях.</p>', actions: [{ label: 'Добре', c: 'yellow', act: 'closeModal' }] }); },
  fullscreen() { tryFullscreen(); closeModal(); },
  calendar() {
    const can = S.login.day !== dayKey();
    const cells = LOGIN_REWARDS.map((r, i) => { const v = rewardVis(r); const got = i < S.login.idx; const today = can && i === S.login.idx; return '<div class="cday ' + (got ? 'got ' : '') + (today ? 'today' : '') + '"><small>День ' + (i + 1) + '</small>' + v.ic + '<b class="o2 fit">' + esc(v.t) + '</b>' + (got ? ico('check', 'gotmark') : '') + '</div>'; }).join('');
    openModal({ title: 'Щоденний вхід', cls: 'wide', body: '<div class="cal">' + cells + '</div><p class="muted" style="margin:16px 0 0;text-align:center">' + (can ? 'Забери нагороду за сьогодні!' : 'Наступна нагорода через ' + fmtDur(secToMidnight())) + '</p>', actions: can ? [{ label: 'Забрати', c: 'green', act: 'calClaim' }] : [{ label: 'Добре', c: 'yellow', act: 'closeModal' }] });
  },
  calClaim() { if (S.login.day === dayKey()) return; const r = LOGIN_REWARDS[S.login.idx % 7]; S.login.idx = (S.login.idx + 1) % 7; S.login.day = dayKey(); const items = grant(r); _modalClose = null; closeModal(); showRewards(items, 'Нагорода дня'); },
  modeInfo(id) {
    const M = MODES[id], cm = currentMap(id);
    openModal({ title: modeTitle(id), body: '<div class="mlist"><div class="mrow2" style="--m1:' + M.color + '">' + modeIcon(id) + '<div class="mt3"><b class="fit">' + esc(MAPS[cm.id].name) + '</b><small>Нова мапа за ' + fmtDur(cm.left) + ' · ' + M.tag + '</small></div></div><p>' + esc(M.desc) + '</p></div>', actions: S.mode === id ? [{ label: 'Добре', c: 'yellow', act: 'closeModal' }] : [{ label: 'Обрати режим', c: 'green', act: 'pickMode', arg: id }] });
  },
  pickMode(id) { if (!MODES[id]) return; S.mode = id; saveSoon(); closeModal(); UI.show('lobby'); },
  winsInfo() { openModal({ title: 'Перемоги дня', body: '<p>Перші 6 перемог щодня дають Скриню удачі. Торкайся скрині, щоб покращити її рідкість перед відкриттям.</p><div class="rewards">' + WIN_DROPS.map((r, i) => '<div class="rwi" style="width:96px;height:120px">' + dropIcon(r, 'ri') + '<b class="o2 fit">' + (i < S.wins.n ? 'Є' : (i + 1) + '-ша') + '</b></div>').join('') + '</div>', actions: [{ label: 'Добре', c: 'yellow', act: 'closeModal' }] }); },
  slot(i) {
    i = +i; const f = UI.teamSlots[i];
    if (f) { openModal({ title: 'Команда', body: '<div class="mlist"><div class="mrow2"><img alt="" style="width:64px;height:64px;border-radius:14px" src="' + portraitURL(f.brawler, 'base', 96) + '"><div class="mt3"><b class="fit">' + esc(f.name) + '</b><small>' + BR[f.brawler].name + ' · грає з тобою в режимах 3 на 3 і дуо</small></div></div></div>', actions: [{ label: 'Прибрати', c: 'red', act: 'slotRemove', arg: i }, { label: 'Добре', c: 'yellow', act: 'closeModal' }] }); return; }
    const on = S.friends.filter((x) => x.st === 'on' && !UI.teamSlots.some((s) => s && s.id === x.id));
    const rows = on.map((x) => '<div class="mrow2"><img alt="" style="width:56px;height:56px;border-radius:12px" src="' + portraitURL(x.br, 'base', 96) + '"><div class="mt3"><b class="fit">' + esc(x.name) + '</b><small>' + ico('trophy', '').replace('class="ico "', 'class="ico" style="display:inline-block;width:18px;height:18px;vertical-align:-3px"') + ' ' + x.tr + ' · ' + BR[x.br].name + '</small></div>' + B('Запросити', 'slotInvite', { c: 'green', cls: 'sm', arg: i + ':' + x.id }) + '</div>').join('');
    openModal({ title: 'Запросити друга', body: '<div class="mlist">' + (rows || '<p>Зараз немає друзів у мережі.</p>') + '</div>' });
  },
  slotInvite(arg) { const [i, id] = arg.split(':'); const f = S.friends.find((x) => x.id === id); if (!f) return; UI.teamSlots[+i] = { id: f.id, name: f.name, brawler: f.br, skin: 'base' }; closeModal(); toast(f.name + ' у команді!', 'good'); UI.refresh(); },
  slotRemove(i) { UI.teamSlots[+i] = null; closeModal(); UI.refresh(); },
  invite(id) { const f = S.friends.find((x) => x.id === id); if (!f) return; const i = UI.teamSlots.findIndex((s) => !s); if (i < 0) { toast('Команда вже повна', 'bad'); return; } UI.teamSlots[i] = { id: f.id, name: f.name, brawler: f.br, skin: 'base' }; toast(f.name + ' приєднується до команди!', 'good'); UI.refresh(); },
  uninvite(id) { UI.teamSlots = UI.teamSlots.map((s) => (s && s.id === id ? null : s)); UI.refresh(); },
  addFriend() { openModal({ title: 'Додати друга', body: '<p>Введи код друга, щоб надіслати запит.</p><input class="minput" id="friendCode" maxlength="12" placeholder="#ZRB123456" autocomplete="off" aria-label="Код друга">', actions: [{ label: 'Надіслати', c: 'green', act: 'sendFriend' }] }); setTimeout(() => { const i = document.getElementById('friendCode'); if (i) i.focus(); }, 50); },
  sendFriend() { const i = document.getElementById('friendCode'); const v = i ? i.value.trim() : ''; if (v.length < 4) { toast('Код задовгий або закороткий', 'bad'); return; } closeModal(); toast('Запит надіслано: ' + v, 'good'); },
  editName() { openModal({ title: 'Ім’я гравця', body: '<p>Від 2 до 16 символів.</p><input class="minput" id="nameInput" maxlength="16" value="' + esc(S.name) + '" autocomplete="off" aria-label="Ім’я гравця">', actions: [{ label: 'Зберегти', c: 'green', act: 'saveName' }] }); setTimeout(() => { const i = document.getElementById('nameInput'); if (i) { i.focus(); i.select(); } }, 50); },
  saveName() { const i = document.getElementById('nameInput'); const v = i ? i.value.replace(/\s+/g, ' ').trim() : ''; if (v.length < 2 || v.length > 16) { toast('Ім’я має бути від 2 до 16 символів', 'bad'); return; } S.name = v; saveSoon(); closeModal(); UI.refresh(); toast('Ім’я змінено', 'good'); },
  setIcon(id) { if (!S.b[id].owned) { toast('Спершу відкрий цього бійця', 'bad'); return; } S.icon = id; saveSoon(); UI.refresh(); },
  bfilter(f) { UI.bfilter = f; UI.render('brawlers'); },
  bsort(f) { S.bsort = f; UI.render('brawlers'); },
  selectBr(id) { if (!S.b[id] || !S.b[id].owned) return; S.sel = id; saveSoon(); toast('Обрано: ' + BR[id].name, 'good'); UI.show('lobby'); UI.hopT = 1; },
  upgrade(id) {
    const c = upgradeCost(id); if (!c) return;
    if (!canUpgrade(id)) { const need = []; if (S.pp < c.pp) need.push((c.pp - S.pp) + ' енергії'); if (S.coins < c.coins) need.push((c.coins - S.coins) + ' монет'); toast('Не вистачає: ' + need.join(' і '), 'bad'); Sound.play('deny'); return; }
    doUpgrade(id); Sound.play('upgrade'); vibrate(30); toast(BR[id].name + ': рівень сили ' + S.b[id].lvl + '!', 'good'); UI.refresh(); refreshCurrencies();
  },
  buyGear(arg) {
    const [id, key] = arg.split(':'); const R2 = GEAR[key], d = BR[id];
    const info = key === 'gad' ? d.gadget : key === 'star' ? d.star : { name: 'Гіперзаряд', desc: d.hyper.desc };
    if (S.coins < R2.coins) { toast('Потрібно ще ' + (R2.coins - S.coins) + ' монет', 'bad'); Sound.play('deny'); return; }
    confirmBuy(R2.name, { ic: ico(key === 'gad' ? 'gadget' : key === 'star' ? 'starp' : 'hyper'), t: info.name, n: info.desc }, { coins: R2.coins }, () => { if (buyGear(id, key)) { Sound.play('upgrade'); toast(info.name + ' відкрито!', 'good'); UI.refresh(); refreshCurrencies(); } });
  },
  skin(arg) {
    const [id, sid] = arg.split(':'); const st = S.b[id]; const sk = BR[id].skins.find((s) => s.id === sid);
    UI.previewSkin = sid;
    if (st.skins.includes(sid)) { if (st.owned) { st.skin = sid; saveSoon(); } UI.refresh(); return; }
    if (!st.owned) { toast('Спершу відкрий бійця', 'bad'); UI.refresh(); return; }
    UI.refresh();
    if (S.gems < sk.price) { toast('Потрібно ще ' + (sk.price - S.gems) + ' кристалів', 'bad'); return; }
    confirmBuy('Скин', { ic: '<img alt="" style="width:64px;height:64px;border-radius:12px" src="' + portraitURL(id, sid, 96) + '">', t: sk.name, n: BR[id].name }, { gems: sk.price }, () => { if (pay({ gems: sk.price })) { st.skins.push(sid); st.skin = sid; saveSoon(); Sound.play('reward'); toast('Скин «' + sk.name + '» вдягнено!', 'good'); UI.refresh(); refreshCurrencies(); } });
  },
  unlockBr(id) {
    const d = BR[id], price = { gems: RARITY_PRICE[d.rarity] };
    if (d.rarity === 'ultra') { toast('Ультра-бійця можна вибити тільки зі скрині', 'bad'); return; }
    if (S.gems < price.gems) { toast('Потрібно ще ' + (price.gems - S.gems) + ' кристалів', 'bad'); Sound.play('deny'); return; }
    confirmBuy('Відкрити бійця', { ic: '<img alt="" style="width:64px;height:64px;border-radius:12px" src="' + portraitURL(id, 'base', 96) + '">', t: d.name, n: RARITY[d.rarity].name + ' · ' + d.role }, price, () => { if (pay(price)) { showRewards(grant({ brawler: id }), 'Новий боєць!'); } });
  },
  buy(oid) {
    const o = shopOffers().find((x) => x.id === oid); if (!o) return;
    if (offerState(o).sold) return;
    const done = () => { if (o.id === 'bonus') S.shop.bonusT = Date.now(); else if (!o.perm) S.shop.bought.push(o.id); showRewards(grant(o.r), o.title); };
    if (o.price.free) { done(); return; }
    if (!canPay(o.price)) { const k = priceKey(o.price); toast('Не вистачає: ' + (o.price[k] - S[k]) + (k === 'gems' ? ' кристалів' : k === 'coins' ? ' монет' : ' енергії'), 'bad'); Sound.play('deny'); return; }
    const v = rewardVis(o.r);
    confirmBuy(o.title, v, o.price, () => { if (pay(o.price)) done(); });
  },
  passClaim(arg) {
    const [t, tr] = arg.split(':'); const tier = +t, prem = tr === 'p';
    const list = prem ? S.pass.cp : S.pass.cf;
    if (passTier() < tier || list.includes(tier) || (prem && !S.pass.prem)) return;
    list.push(tier); showRewards(grant(passReward(tier, prem)), 'GUN-пас');
  },
  passBuy() {
    if (S.pass.prem) return;
    if (S.gems < PASS_PRICE) { toast('Потрібно ще ' + (PASS_PRICE - S.gems) + ' кристалів', 'bad'); Sound.play('deny'); return; }
    confirmBuy('Преміум-пас', { ic: ico('pass'), t: 'GUN-пас Преміум', n: 'Золота доріжка: Комета, скини, кристали' }, { gems: PASS_PRICE }, () => { if (pay({ gems: PASS_PRICE })) { S.pass.prem = true; saveSoon(); Sound.play('reward'); toast('Преміум активовано!', 'good'); UI.refresh(); refreshCurrencies(); } });
  },
  qtab(t) { UI.qtab = t; UI.render('quests'); },
  qClaim(id) { const q = S.quests.concat(S.wq).find((x) => x.id === id); if (!q || !q.done || q.claimed) return; q.claimed = true; showRewards(grant({ tokens: q.rw }), 'Завдання виконано'); },
  roadClaim(i) { i = +i; const n = ROAD[i]; if (!n || totalTr() < n.t || S.road.includes(i)) return; S.road.push(i); showRewards(grant(n.r), 'Трофейна дорога'); },
  rkClaim(i) { i = +i; const L = LEAGUES[i]; if (!L || S.ranked.best < L.min || S.ranked.claimed.includes(i)) return; S.ranked.claimed.push(i); showRewards(grant(L.reward), 'Ліга ' + L.name); },
  sendChat() {
    const inp = document.getElementById('chatInput'); const v = inp ? inp.value.replace(/\s+/g, ' ').trim() : ''; if (!v) return;
    S.club.chat.push({ who: S.name, txt: v.slice(0, 80), t: Date.now(), me: true }); if (S.club.chat.length > 40) S.club.chat.shift();
    saveSoon(); UI.render('club');
    setTimeout(() => { const m = pick(S.club.members.filter((x) => x.on).concat(S.club.members.slice(0, 2))); S.club.chat.push({ who: m.name, txt: pick(CLUB_REPLIES), t: Date.now(), me: false }); saveSoon(); if (UI.cur === 'club') UI.render('club'); }, rand(1500, 3200));
    setTimeout(() => { const i = document.getElementById('chatInput'); if (i && SCALE.touch === false) i.focus(); }, 30);
  },
  mmCancel() { UI.mm = null; UI.overlay('mm', false); },
  pause() { UI.pauseBattle(); },
  forfeit() {
    _modalClose = null; closeModal(); if (!G) return;
    if (G.modeId === 'training') { UI.exitBattle(false); return; }
    G.paused = false;
    if (G.modeId === 'solo' || G.modeId === 'duo') endSurvival(Math.max(1, countAliveTeams())); else endMatchTeams(1 - G.player.team);
    G.endT = 0.05;
  },
  emotes() { const p = document.getElementById('emotePanel'); if (p) p.classList.toggle('on'); },
  pin(i) { if (G && G.player) emote(G.player, PINS[+i]); const p = document.getElementById('emotePanel'); if (p) p.classList.remove('on'); },
  resExit() { UI.exitBattle(false); },
  resAgain() { UI.exitBattle(true); },
  dropTap() {
    const D = UI.drop; if (!D || D.open || D.busy) return;
    D.taps--;
    const up = DROP_UP[D.rar]; let upg = false;
    if (up && Math.random() < up) { D.rar = DROP_RARITY[DROP_RARITY.indexOf(D.rar) + 1]; upg = true; }
    if (D.taps <= 0) { D.busy = true; const cap = document.getElementById('capsule'); if (cap) cap.classList.add('open'); Sound.play('drop'); setTimeout(() => { S.drops.shift(); D.items = grant(rollDrop(D.rar)); D.open = true; D.busy = false; Sound.play('reward'); UI.renderDrop(); refreshCurrencies(); }, 420); return; }
    UI.renderDrop(); const c2 = document.getElementById('capsule'); if (c2) c2.classList.add('hit');
    Sound.play(upg ? 'dropup' : 'click'); if (upg) { toast(DROP_NAMES[D.rar] + ' скриня!', 'good'); vibrate(30); }
  },
  dropDone() { if (S.drops.length) UI.openDrop(); else { UI.overlay('drop', false); UI.drop = null; UI.refresh(); refreshCurrencies(); } },
};

/* ===================== ЗАСТОСУНОК: ВСТАНОВЛЕННЯ Й РЕЗЕРВНА КОПІЯ ===================== */
const APP = { pwa: !!window.__ZARUBA_PWA, deferred: null, asked: false };
function isStandalone() { try { return window.matchMedia('(display-mode: fullscreen)').matches || window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } }
function requestPersist() { try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) { /* не підтримується */ } }
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); APP.deferred = e; setTimeout(offerInstall, 1500); });
window.addEventListener('appinstalled', () => { APP.deferred = null; if (S) { S.installed = true; saveSoon(); } toast('Гру встановлено на робочий стіл!', 'good'); });
function offerInstall() {
  if (!APP.deferred || APP.asked || !S || (S.installAsk || 0) >= 2 || isStandalone() || UI.cur !== 'lobby' || modalOpen() || UI.overlays.drop) return;
  APP.asked = true; S.installAsk = (S.installAsk || 0) + 1; saveSoon();
  openModal({ title: 'На робочий стіл', body: '<div class="mlist"><div class="mrow2"><img alt="" src="icon-192.png" style="width:72px;height:72px;border-radius:18px;flex:0 0 auto"><div class="mt3"><b>Встанови GUN RUN як застосунок</b><small>Іконка на робочому столі, повний екран і гра без інтернету. Прогрес зберігається.</small></div></div></div>', actions: [{ label: 'Пізніше', c: 'dark', act: 'closeModal' }, { label: 'Встановити', c: 'green', act: 'install' }] });
}
function installHelp() {
  const tips = [['Android', 'У Chrome відкрий меню ⋮ і натисни «Встановити застосунок» або «Додати на головний екран».'], ['iPhone і iPad', 'У Safari натисни «Поділитися», потім «На екран „Додому“».'], ['Комп’ютер', 'У Chrome або Edge натисни значок встановлення праворуч в адресному рядку.'], ['Без інтернету', 'Після першого запуску гра відкривається й без мережі.']];
  openModal({ title: 'Як встановити', cls: 'wide', body: '<div class="howto">' + tips.map((t) => '<div><b>' + t[0] + '</b><span>' + t[1] + '</span></div>').join('') + '</div>', actions: [{ label: 'Зрозуміло', c: 'yellow', act: 'closeModal' }] });
}
ACT.install = async () => {
  _modalClose = null; closeModal();
  if (isStandalone()) { toast('Гра вже встановлена', 'good'); return; }
  const d = APP.deferred;
  if (!d) { installHelp(); return; }
  try { d.prompt(); const r = await d.userChoice; APP.deferred = null; if (r && r.outcome === 'accepted') toast('Встановлюю на робочий стіл…', 'good'); } catch (e) { installHelp(); }
};
function exportCode() { return 'ZRB1:' + btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }
function parseCode(txt) {
  const t = String(txt || '').replace(/\s+/g, ''); const body = t.indexOf('ZRB1:') === 0 ? t.slice(5) : t;
  try { const d = JSON.parse(decodeURIComponent(escape(atob(body)))); return d && d.v === 1 && d.b && typeof d.b === 'object' ? d : null; } catch (e) { return null; }
}
ACT.exportSave = () => {
  saveNow();
  openModal({ title: 'Код прогресу', body: '<p>Скопіюй і збережи цей код. У ньому всі бійці, трофеї й ресурси.</p><textarea class="minput mcode" id="saveCode" readonly aria-label="Код прогресу">' + esc(exportCode()) + '</textarea>', actions: [{ label: 'Копіювати', c: 'green', act: 'copyCode' }].concat(APP.pwa ? [{ label: 'Зберегти файл', c: 'blue', act: 'saveFile' }] : []) });
};
ACT.copyCode = async () => {
  const ta = document.getElementById('saveCode'); const code = ta ? ta.value : exportCode(); let ok = false;
  try { await navigator.clipboard.writeText(code); ok = true; } catch (e) { try { ta.focus(); ta.select(); ok = document.execCommand('copy'); } catch (e2) { ok = false; } }
  toast(ok ? 'Код скопійовано' : 'Виділи код і скопіюй вручну', ok ? 'good' : 'bad');
};
ACT.saveFile = () => {
  try {
    const blob = new Blob([exportCode()], { type: 'text/plain' }); const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'gunrun-progres-' + dayKey() + '.txt'; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); toast('Файл збережено в завантаження', 'good');
  } catch (e) { toast('Не вдалося зберегти файл. Скопіюй код.', 'bad'); }
};
ACT.importSave = () => {
  openModal({ title: 'Відновити прогрес', body: '<p>Встав код прогресу або вибери файл резервної копії.</p><textarea class="minput mcode" id="importCode" placeholder="ZRB1:…" aria-label="Код прогресу"></textarea><label class="btn blue sm filebtn">' + ico('drop', 'bi') + '<span class="lbl o2">Вибрати файл</span><input type="file" id="importFile" accept=".txt,text/plain" hidden></label>', actions: [{ label: 'Відновити', c: 'green', act: 'doImport' }] });
  const f = document.getElementById('importFile');
  if (f) f.onchange = () => { const file = f.files && f.files[0]; if (!file) return; const r = new FileReader(); r.onload = () => { const ta = document.getElementById('importCode'); if (ta) ta.value = String(r.result || ''); }; r.readAsText(file); };
};
ACT.doImport = () => {
  const ta = document.getElementById('importCode'); const d = parseCode(ta ? ta.value : '');
  if (!d) { toast('Код не підходить. Перевір, чи скопійовано його повністю.', 'bad'); Sound.play('deny'); return; }
  const tr = Object.keys(d.b).reduce((s, k) => s + ((d.b[k] && d.b[k].tr) || 0), 0);
  UI.onYes = () => { applyRemoteSave(d); saveNow(true); UI.teamSlots = [null, null]; UI.show('lobby'); refreshCurrencies(); toast('Прогрес відновлено!', 'good'); };
  openModal({ title: 'Замінити прогрес?', body: '<p>Буде завантажено прогрес гравця <b>' + esc(d.name || 'Гравець') + '</b>: рівень ' + (d.lvl || 1) + ', трофеїв ' + tr + '. Поточний прогрес на цьому пристрої буде замінено.</p>', actions: [{ label: 'Скасувати', c: 'dark', act: 'closeModal' }, { label: 'Замінити', c: 'red', act: 'confirmYes' }] });
};

/* ===================== СЦЕНА І ЗАПУСК ===================== */
const SCALE = { s: 1, W: 1280, H: 720, rot: false, vw: 0, vh: 0, touch: false };
const SAFE = { l: 0, r: 0, t: 0, b: 0 };
function layoutStage() {
  const vw = window.innerWidth || 1280, vh = window.innerHeight || 720;
  SCALE.touch = 'ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0;
  const rot = SCALE.touch && vh > vw * 1.05;
  const lw = rot ? vh : vw, lh = rot ? vw : vh;
  let s = lh / 720; if (lw / s < 1100) s = lw / 1100;
  const W = lw / s, H = lh / s;
  Object.assign(SCALE, { s, W, H, rot, vw, vh });
  const st = document.getElementById('stage');
  st.style.width = W + 'px'; st.style.height = H + 'px';
  st.style.transform = rot ? 'translate(' + vw + 'px,0) rotate(90deg) scale(' + s + ')' : 'scale(' + s + ')';
  const cs = getComputedStyle(document.getElementById('safeProbe'));
  const t = parseFloat(cs.paddingTop) || 0, r = parseFloat(cs.paddingRight) || 0, b = parseFloat(cs.paddingBottom) || 0, l = parseFloat(cs.paddingLeft) || 0;
  if (rot) { SAFE.l = t / s; SAFE.r = b / s; SAFE.t = r / s; SAFE.b = l / s; } else { SAFE.l = l / s; SAFE.r = r / s; SAFE.t = t / s; SAFE.b = b / s; }
  st.style.setProperty('--sl', SAFE.l + 'px'); st.style.setProperty('--sr', SAFE.r + 'px'); st.style.setProperty('--st', SAFE.t + 'px'); st.style.setProperty('--sb', SAFE.b + 'px');
  if (R.ctx) resizeCanvas();
  if (HUD.c) HUD.layout();
  const cur = document.getElementById('s-' + UI.cur); if (cur) fitAll(cur);
}
function tryFullscreen() {
  const el = document.documentElement;
  try {
    const fn = el.requestFullscreen || el.webkitRequestFullscreen; if (!fn || document.fullscreenElement) return;
    const p = fn.call(el, { navigationUI: 'hide' });
    if (p && p.then) p.then(() => { try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {}); } catch (e) { /* без блокування */ } }).catch(() => {});
  } catch (e) { /* повний екран недоступний */ }
}
const DRAG = { el: null, id: null, sx: 0, sy: 0, sl: 0, st: 0, moved: false, v: 0, lt: 0, lp: 0, axis: 'y', raf: 0, suppress: false };
function wireEvents() {
  document.addEventListener('click', (e) => {
    if (DRAG.suppress) { e.stopPropagation(); e.preventDefault(); return; }
    const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
    const fn = ACT[el.dataset.act]; if (!fn) return;
    Sound.init(); Sound.play(el.dataset.act === 'back' ? 'back' : 'click'); vibrate(6);
    fn(el.dataset.arg, el, e);
  });
  document.addEventListener('submit', (e) => { e.preventDefault(); if (e.target.dataset.form === 'chat') ACT.sendChat(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target && e.target.id === 'nameInput') ACT.saveName();
    if (e.key === 'Enter' && e.target && e.target.id === 'friendCode') ACT.sendFriend();
    if (e.key === 'Escape' && modalOpen() && UI.cur !== 'battle') closeModal();
    if ((e.key === 'Enter' || e.key === ' ') && UI.cur === 'load') ACT.start();
  });
  const PRESS = '.btn, .bcard, .mcard, .slot, .pin, .skin, .tab, .clubmsg';
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest(PRESS); if (b && !b.disabled) { b.classList.add('is-down'); UI.downEl = b; }
    const sc = e.target.closest('.scroller');
    if (sc && !e.target.closest('input, textarea')) {
      const p = toLogical(e.clientX, e.clientY); cancelAnimationFrame(DRAG.raf);
      Object.assign(DRAG, { el: sc, id: e.pointerId, sx: p.x, sy: p.y, sl: sc.scrollLeft, st: sc.scrollTop, moved: false, v: 0, lt: performance.now(), lp: sc.classList.contains('x') ? p.x : p.y, axis: sc.classList.contains('x') ? 'x' : 'y' });
    }
  }, true);
  window.addEventListener('pointermove', (e) => {
    if (!DRAG.el || e.pointerId !== DRAG.id) return;
    const p = toLogical(e.clientX, e.clientY); const dx = p.x - DRAG.sx, dy = p.y - DRAG.sy;
    if (!DRAG.moved && Math.hypot(dx, dy) > 9) { DRAG.moved = true; DRAG.locked = false; if (UI.downEl) { UI.downEl.classList.remove('is-down'); UI.downEl = null; } }
    if (DRAG.moved && !DRAG.locked) {
      if (Math.hypot(dx, dy) < 18) return;
      DRAG.locked = true; const want = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (want !== DRAG.axis) { const alt = DRAG.el.parentElement && DRAG.el.parentElement.closest('.scroller.' + want); if (alt) { DRAG.el = alt; DRAG.axis = want; DRAG.sl = alt.scrollLeft; DRAG.st = alt.scrollTop; DRAG.lp = want === 'x' ? p.x : p.y; } }
    }
    if (DRAG.moved) {
      if (DRAG.axis === 'x') DRAG.el.scrollLeft = DRAG.sl - dx; else DRAG.el.scrollTop = DRAG.st - dy;
      const now = performance.now(), cur = DRAG.axis === 'x' ? p.x : p.y, dt = Math.max(1, now - DRAG.lt);
      DRAG.v = lerp(DRAG.v, (cur - DRAG.lp) / dt, 0.5); DRAG.lt = now; DRAG.lp = cur;
    }
  }, true);
  const endPtr = (e) => {
    if (UI.downEl) { UI.downEl.classList.remove('is-down'); UI.downEl = null; }
    if (!DRAG.el || e.pointerId !== DRAG.id) return;
    const el = DRAG.el, axis = DRAG.axis; let v = DRAG.v;
    if (DRAG.moved) {
      DRAG.suppress = true; setTimeout(() => { DRAG.suppress = false; }, 60);
      const step = () => { v *= 0.93; if (Math.abs(v) < 0.02) return; if (axis === 'x') el.scrollLeft -= v * 16; else el.scrollTop -= v * 16; DRAG.raf = requestAnimationFrame(step); };
      DRAG.raf = requestAnimationFrame(step);
    }
    DRAG.el = null;
  };
  window.addEventListener('pointerup', endPtr, true);
  window.addEventListener('pointercancel', endPtr, true);
  document.addEventListener('wheel', (e) => { const sc = e.target.closest && e.target.closest('.scroller.x'); if (sc && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { sc.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  const typing = () => { const a = document.activeElement; return a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA'); };
  window.addEventListener('resize', () => { if (!typing()) setTimeout(layoutStage, 30); });
  document.addEventListener('focusout', () => setTimeout(() => { if (!typing()) layoutStage(); }, 150));
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { const cur = document.getElementById('s-' + UI.cur); if (cur) { cur.querySelectorAll('.fit').forEach((n) => { delete n.dataset.fs; }); fitAll(cur); } });
  window.addEventListener('orientationchange', () => setTimeout(layoutStage, 200));
  if (window.visualViewport) window.visualViewport.addEventListener('resize', () => { if (!typing()) setTimeout(layoutStage, 30); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { saveNow(true); if (UI.cur === 'battle' && G && !G.paused && G.state !== 'end' && !UI.overlays.result) UI.pauseBattle(); if (Sound.ctx) Sound.ctx.suspend().catch(() => {}); }
    else if (Sound.ctx) Sound.ctx.resume().catch(() => {});
  });
  window.addEventListener('pagehide', () => saveNow(true));
  document.getElementById('s-load').addEventListener('click', () => ACT.start());
}
let _last = 0, _lobAcc = 0, _pauseAcc = 0;
function loop(now) {
  const dt = _last ? Math.min(0.1, Math.max(0, (now - _last) / 1000)) : 0.016; _last = now;
  try {
    if (UI.overlays.vs && G) { UI.vsT -= dt; if (UI.vsT <= 0) UI.enterBattle(); }
    if (UI.cur === 'load') { renderLoading(dt); updateLoadBar(dt); }
    else if (UI.cur === 'battle' && G) {
      if (!G.paused) { pollKeys(); updateMatch(dt); renderBattle(dt); HUD.update(); }
      else { _pauseAcc += dt; if (_pauseAcc > 0.1) { renderBattle(0); _pauseAcc = 0; } }
    } else if (UI.bg === 'lobby' && !UI.overlays.vs && !UI.overlays.mm) { _lobAcc += dt; if (_lobAcc >= 1 / 30) { renderLobby(_lobAcc); _lobAcc = 0; } }
    if (UI.overlays.mm) UI.tickMM(dt);
    UI.tick(dt);
  } catch (e) { console.error(e); }
  requestAnimationFrame(loop);
}
let _shownP = 0;
function updateLoadBar(dt) {
  _shownP = Math.min(UI.loadP, _shownP + dt * 1.6);
  const pct = document.querySelector('[data-load]'), bar = document.querySelector('[data-loadbar]');
  if (bar) bar.style.width = Math.round(_shownP * 100) + '%';
  if (pct && !UI.loaded) pct.textContent = Math.round(_shownP * 100) + '%';
  if (UI.loadDone && _shownP >= 1 && !UI.loaded) {
    UI.loaded = true;
    if (pct) { pct.className = 'load-tap o3'; pct.textContent = SCALE.touch ? 'Торкнися, щоб почати' : 'Клацни, щоб почати'; }
  }
}
function boot(hot) {
  loadSave(hot);
  initRender(); layoutStage(); initInput(); wireEvents();
  UI.show('load');
  if (APP.pwa && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) { try { navigator.serviceWorker.register('./sw.js').catch(() => {}); } catch (e) { /* без офлайну */ } requestPersist(); }
  cloudInit((remote) => {
    if (G || UI.cur === 'battle' || UI.overlays.mm || UI.overlays.vs) return false;
    applyRemoteSave(remote);
    if (UI.cur === 'load') { UI.render('load'); if (UI.loaded) { const p = document.querySelector('[data-load]'); if (p) { p.className = 'load-tap o3'; p.textContent = SCALE.touch ? 'Торкнися, щоб почати' : 'Клацни, щоб почати'; } } }
    else UI.refresh();
    refreshCurrencies();
    return true;
  });
  const steps = [];
  /* готуємо лише потрібне на першому екрані: решта портретів малюється, коли до них догортають */
  for (const d of BRAWLERS) if (S.b[d.id] && (S.b[d.id].owned || S.icon === d.id) && steps.length < 24) steps.push(() => { portraitURL(d.id, 'base', 160); portraitURL(d.id, 'base', 96); });
  steps.push(() => { R.lobbyBg = buildLobbyBg(); });
  let i = 0; const total = steps.length;
  const fonts = document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]).catch(() => {}) : Promise.resolve();
  const stepLoad = () => {
    const t0 = performance.now();
    while (i < total && performance.now() - t0 < 12) { try { steps[i](); } catch (e) { /* пропуск */ } i++; }
    UI.loadP = 0.1 + (0.85 * i) / total;
    if (i < total) setTimeout(stepLoad, 16);
    else fonts.then(() => { UI.loadP = 1; UI.loadDone = true; fitAll(); R.lobbyBg = null; });
  };
  setTimeout(stepLoad, 80);
  requestAnimationFrame(loop);
  try { if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => ({ save: S })); } catch (e) { /* без гарячого оновлення */ }
  window.__zaruba = { UI, ACT, get G() { return G; }, get S() { return S; }, startMatch, beginCountdown, updateMatch, makeAI, fitAll };
}
(function start() {
  const go = (data) => boot(data || {});
  try {
    const hot = window.claude && window.claude.hot;
    if (hot && hot.ready) hot.ready(go); else go(hot && hot.data ? hot.data : {});
  } catch (e) { go({}); }
})();
