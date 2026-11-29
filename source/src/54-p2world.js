/* ===================== ЧАСТИНА 2: ЖИВИЙ СВІТ — ТЕМИ, ПОГОДА, МОСТИ, ПАРКУР, ДЕКОР, ПЕРСОНАЖІ З РОЗМОВАМИ ===================== */
const P2Y_THEME = { train: 'meadow', lobby: 'st_palace', shop: 'desert', gem: 'cave', gem2: 'snow', ball: 'meadow', bounty: 'desert', club: 'night', heist: 'st_bin', zone: 'st_forge', knock: 'desert', rank: 'st_palace', solo: 'forest', sd2: 'desert', wild: 'swamp', zarena: 'snow', serv: 'st_bots', lab: 'st_core' };
const P2Y_MUS = { train: 'st_calm', lobby: 'st_warm', shop: 'st_warm', gem: 'st_deep', gem2: 'st_calm', ball: 'st_warm', bounty: 'st_calm', club: 'st_warm', heist: 'st_deep', zone: 'st_dread', knock: 'st_deep', rank: 'st_warm', solo: 'st_calm', sd2: 'st_deep', wild: 'st_calm', zarena: 'st_deep', serv: 'st_dread', lab: 'st_dread' };
const P2Y_WX = { ball: 'rain', solo: 'rain', wild: 'rain', gem2: 'snow', zarena: 'snow', zone: 'ember', heist: 'ember', gem: 'sparkle', rank: 'sparkle', sd2: 'dust', lab: 'fog', serv: 'fog', club: 'sparkle' };
const P2Y_DECO = { train: ['flower', 'target'], lobby: ['lamp', 'banner'], shop: ['lamp', 'crate'], gem: ['crystal', 'lamp'], gem2: ['crystal', 'snowman'], ball: ['flower', 'flag'], bounty: ['cactus', 'bones'], club: ['lamp', 'banner'], heist: ['crate', 'lamp'], zone: ['fire', 'bones'], knock: ['cactus', 'flag'], rank: ['trophy', 'banner'], solo: ['mushroom', 'flower'], sd2: ['cactus', 'bones'], wild: ['mushroom', 'flower'], zarena: ['snowman', 'crystal'], serv: ['servlight', 'servlight'], lab: ['tube', 'servlight'] };
const P2Y_RIVER = { ball: 1, solo: 1, sd2: 1, wild: 1, zarena: 1 };
const P2Y_POND = { solo: 1, wild: 1, zarena: 1, gem2: 1 };
/* річки з мостами й ставки з острівцями (на острів — лише батутом) */
function p2wDecorate(g, regs) {
  P2W.bridges = []; P2W.islands = [];
  const lane = (R2, x, y) => Math.abs(x - R2.cx) <= 1 || Math.abs(y - R2.cy) <= 1;
  for (const R2 of regs) {
    const mid = R2.cy;
    if (P2Y_RIVER[R2.k]) {
      const cx = R2.cx + 4;
      for (let y = R2.y0; y < R2.y1; y++) for (const x of [cx, cx + 1]) if (g[y][x] !== '#' && !lane(R2, x, y)) g[y][x] = '~';
      const ys = [mid - 1, mid, mid + 1]; const b2 = R2.y0 + 3 < mid - 4 ? R2.y0 + 3 : null; if (b2 != null) ys.push(b2, b2 + 1);
      for (const y of ys) for (const x of [cx, cx + 1]) { g[y][x] = '.'; P2W.bridges.push(y * 100000 + x); }
    }
    if (P2Y_POND[R2.k]) {
      const px = R2.x0 + 2, py = R2.y0 + 2; if (py + 5 >= mid - 1 || px + 11 >= R2.cx - 1) continue;
      for (let y = py; y < py + 5; y++) for (let x = px + 1; x < px + 10; x++) g[y][x] = '~';
      for (let y = py + 1; y < py + 4; y++) for (let x = px + 4; x < px + 7; x++) g[y][x] = '.';
      g[py + 2][px] = 'J'; g[py + 2][px + 10] = 'J'; g[py + 2][px + 3] = '~'; g[py + 2][px + 7] = '~'; g[py + 2][px + 4] = 'J';
      P2W.islands.push({ reg: R2.i, x: px + 5.5, y: py + 2.5 });
    }
  }
}
function p2wExtraFlasks(flasks, regs, next) {
  for (const I of P2W.islands || []) flasks.push({ id: next(), reg: I.reg, x: I.x, y: I.y, line: 'Острівець! Я думав, сюди ніхто не допливе. А ти допригнув!', island: true });
}
/* ---- персонажі з розмовами та вибором ---- */
const P2Y_NPC = {
  train: { n: 'Манекен Стьопа', look: () => DUMMY_DEF.look, lines: ['Ой! Ти рухаєшся! А я думав, на полігоні рухаються лише кулі.', 'Мене б’ють уже сто років. Знаєш, що найгірше? Ніхто не каже «вибач».'], q: 'Скажеш?', a: [['«Вибач»', 'Ого… Я… я зараз заплачу тирсою. Дякую!'], ['«Ти ж манекен»', 'Так. Манекен із почуттями. Найгірша комбінація.']] },
  lobby: { n: 'Кнопка «ГРАТИ»', look: () => NPC_LOOK({ body: '#ffd23f', skin: '#ffe46b', hat: 0, wp: 0 }), lines: ['Привіт! Я та сама кнопка «ГРАТИ». Мене тиснуть мільйон разів на день.', 'Я вся в слідах пальців. Але щаслива!'], q: 'Натиснеш мене?', a: [['Натиснути', 'ДЗИНЬ! Ой, нічого не сталося — ти ж уже граєш. Але приємно!'], ['Не тиснути', 'Ти перший, хто мене пожалів. Відпочину хвилинку.']] },
  shop: { n: 'Мурчик-торговець', look: () => lookOf(BR.kotyk ? 'kotyk' : 'klepka', 'base'), lines: ['Мяу-вітаю в магазині! Скіни, самоцвіти, вчорашні пиріжки…', 'Знижка для чорних постатей — 0%. Але я дуже ввічливий.'], q: 'Що купиш?', a: [['Пиріжок', 'Вчорашній? Ні, позавчорашній. За рахунок закладу. Мур.'], ['Нічого', 'Мудро. Найкраща покупка — та, якої не було.']] },
  gem: { n: 'Шахтар Кайло', look: () => NPC_LOOK({ body: '#5a4a3a', skin: '#f2c49c', hat: 1, hatc: '#ffd23f', wp: 4, wc: '#9aa6bb' }), lines: ['Я копаю тут з першого сезону. Знайшов мільйон самоцвітів.', 'А ще — колбу з душею. Я її залишив. Боявся, що вона мене вкусить.'], q: 'Душі кусаються?', a: [['Ні', 'Тоді я дурень. Іди, звільни їх, а я покопаю далі.'], ['Трохи', 'Я так і знав! Беру друге кайло.']] },
  gem2: { n: 'Сніговик Пломбір', look: () => NPC_LOOK({ body: '#ffffff', skin: '#e0f8ff', hat: 3, hatc: '#38b6ff', wp: 0 }), lines: ['Брр! Нарешті хтось теплий. Ой, ні — ти холодний, як я.', 'У цих печерах кристали гаснуть, коли їм сумно.'], q: 'А тобі сумно?', a: [['Обійняти', 'Ти обіймаєш сніговика. Він тане від щастя. Тільки трошки.'], ['Пожартувати', '«Чому сніговик не грає?» — «Бо в нього лаг від морозу». Хе-хе… хе.']] },
  ball: { n: 'Суддя Свисток', look: () => NPC_LOOK({ body: '#ffffff', skin: '#f2c49c', hat: 2, hatc: '#160c2c', wp: 0, mask: '#160c2c' }), lines: ['ФЮІІТЬ! Порушення! Ти занадто темний для цього поля!', 'Жартую. Правила кажуть: грати можуть усі. Навіть тіні.'], q: 'Покажеш картку?', a: [['Жовта', 'Жовта — за надто сумний вигляд. Усміхнись!'], ['Червона', 'Червона?! Ні-ні, ти мені подобаєшся. Грай далі.']] },
  bounty: { n: 'Шериф Зірочка', look: () => NPC_LOOK({ body: '#c98a3a', skin: '#f2c49c', hat: 4, hatc: '#7a4a1a', wp: 1, wc: '#9aa6bb' }), lines: ['У цьому місті я шериф. Тут хтось краде зірки.', 'А ще краде гравців. Але зірки — це серйозніше!'], q: 'Допоможеш шерифу?', a: [['Так', 'Гарний хлопець! Тримай значок помічника. Він паперовий, але гордий.'], ['Гравці важливіші', 'Хм… Ти маєш рацію. Я поганий шериф. Але гарна людина!']] },
  club: { n: 'Голова клубу Бублик', look: () => NPC_LOOK({ body: '#ff8a1a', skin: '#ffe46b', hat: 2, hatc: '#ff4867', wp: 0 }), lines: ['Ласкаво просимо до клубу! Нас тут було сто. Тепер — я і стілець.', 'Стілець — гарний учасник. Ніколи не сперечається.'], q: 'Вступиш у клуб?', a: [['Вступлю', 'УРА! Тепер нас троє: я, стілець і ти. Ми — сила!'], ['Не зараз', 'Нічого. Стілець теж довго думав.']] },
  heist: { n: 'Злодій Тихоня', look: () => NPC_LOOK({ body: '#2a2238', skin: '#f2c49c', mask: '#160c2c', hat: 0, wp: 0 }), lines: ['Тс-с-с. Я тут… ну… перевіряю сейфи. На міцність.', 'Але в сейфах не гроші, а колби. Я так злякався, що повернув усе назад.'], q: 'Ти справді злодій?', a: [['Так', 'Колишній! Тепер я Чесний Тихоня. Звучить гірше, але спиться краще.'], ['Ні', 'Дякую! Ти перший, хто в мене повірив.']] },
  zone: { n: 'Пічкур Жар', look: () => NPC_LOOK({ body: '#ff5a1a', skin: '#ffb11a', hair: '#ffe46b', hs: 3, wp: 0 }), lines: ['Гаряче? Це я! Я живу в гарячій точці і грію всіх, хто стоїть поруч.', 'Колби тріщать від мене. Я не навмисно! Я просто дуже теплий.'], q: 'Поменше жару?', a: [['Так, будь ласка', 'Пф-ф… Добре. Тепер я Тепляк. Звучить затишно.'], ['Ні, гарно', 'Нарешті хтось оцінив! Я буду гріти й далі.']] },
  knock: { n: 'Бігун Шнурок', look: () => NPC_LOOK({ body: '#38b6ff', skin: '#f2c49c', hat: 1, hatc: '#ffffff', wp: 0 }), lines: ['Ти бігаєш? Я бігаю. Я бігав тут, поки не зав’язав шнурки разом.', 'Тепер я стою й розповідаю про біг. Це майже те саме.'], q: 'Розв’язати шнурки?', a: [['Розв’язати', 'СВОБОДА! Я біжу! Бувай!.. Ой, я впав. Але щасливий!'], ['Залишити', 'Розумію. Стояти — теж спорт. Дуже повільний.']] },
  rank: { n: 'Золотий Кубок', look: () => NPC_LOOK({ body: '#ffd23f', skin: '#ffe46b', hat: 2, hatc: '#ffd23f', wp: 0 }), lines: ['Я — Кубок Майстра! Мене отримують лише найкращі.', 'Але мене ніхто не отримав, бо всіх найкращих поклали в колби.'], q: 'Ти мій?', a: [['Хочу кубок', 'Спершу звільни всіх. Тоді я сам до тебе прийду. На ніжках.'], ['Віддай душам', 'Ти… благородний. Я ще ніколи не чув такого від тіні.']] },
  solo: { n: 'Гриб Шапчик', look: () => NPC_LOOK({ body: '#e8e0d0', skin: '#ffffff', hat: 4, hatc: '#ff4867', wp: 0 }), lines: ['Я гриб. Я сиджу. Іноді свічуся.', 'Колись мене хотіли покласти в колбу. Але я не вліз. Я широкий.'], q: 'Що робиш?', a: [['Сиджу поруч', 'Ви сидите разом. Ліс шумить. Це був найкращий момент у житті гриба.'], ['Іду далі', 'Іди. Гриби вміють чекати.']] },
  sd2: { n: 'Кактус Колючка', look: () => NPC_LOOK({ body: '#2f9a4a', skin: '#7dff6a', hair: '#ff8ad8', hs: 2, wp: 0 }), lines: ['Не обіймай мене. Усі хочуть обійняти кактус. Погана ідея.', 'Я охороняю воду. Ну, як охороняю… я стою поруч і колюся.'], q: 'Обійняти?', a: [['Обійняти', 'АЙ! …Знаєш, а це було приємно. Тільки вийми колючки з плаща.'], ['Не обіймати', 'Дякую, що поважаєш мої колючки.']] },
  wild: { n: 'Жаба Квакша', look: () => NPC_LOOK({ body: '#4a8a2a', skin: '#9fdc6a', wp: 0 }), lines: ['Ква! Тут ставок. Щоб дістатися острова, треба стрибати. Ква.', 'Я стрибаю краще за всіх. Але на острів не хочу: там душа, вона голосно співає.'], q: 'Навчиш стрибати?', a: [['Навчи', 'Стань на батут і біжи в бік острова. Ква-ква — і ти там!'], ['Сам умію', 'Ква. Самовпевнена тінь. Подивимось.']] },
  zarena: { n: 'Старий Гладіатор', look: () => NPC_LOOK({ body: '#9a6a3a', skin: '#f2c49c', hat: 1, hatc: '#c7d0e6', wp: 4, wc: '#9aa6bb' }), lines: ['На цій арені був найперший бій GUN RUN. Я в ньому програв.', 'Відтоді чекаю на реванш. Уже сто років. Суперник так і не прийшов.'], q: 'Реванш?', a: [['Давай', 'Ти змахуєш рукою. Він падає. «Чудовий бій!» — каже він і задоволено засинає.'], ['Ти вже переміг', 'Я… переміг? Сто років чекання — і ось. Дякую, друже.']] },
  serv: { n: 'Вентилятор Вжик', look: () => NPC_LOOK({ body: '#9aa6bb', skin: '#c7d0e6', mask: '#38b6ff', wp: 0 }), lines: ['ВЖЖЖЖ. Я охолоджую сервер. ВЖЖЖЖ.', 'Знаєш, що я чую вночі? Як хтось у касці шепоче колбам: «ви мої».'], q: 'Хто це був?', a: [['Хто?', 'Не бачив обличчя. Тільки жовту каску. ВЖЖЖЖ.'], ['Не хочу знати', 'Мудро. Але ти все одно дізнаєшся. ВЖЖ.']] },
  lab: { n: 'Розбита колба', look: () => NPC_LOOK({ body: '#c8f0ff', skin: '#e0f8ff', wp: 0 }), lines: ['…я порожня колба. Моя душа втекла. Я рада за неї.', 'Далі темно. Там той, хто нас наповнював. Будь обережний.'], q: 'Готовий?', a: [['Так', 'Тоді йди. Ми всі — з тобою.'], ['Ні', 'Ніхто не готовий. Але ти все одно підеш. Я знаю.']] },
};
function p2yTalk(N, W2) {
  const lines = N.lines.map((l) => ['💬 ' + N.n, l]);
  p2wTalk(lines, () => {
    if (!G || G.p2w !== W2) return; G.paused = true;
    ACT.p2yAns = (i) => { const a = N.a[+i]; closeModal(); p2wTalk([['💬 ' + N.n, a[1]]]); };
    openModal({ title: '💬 ' + stTxt(N.n), body: '<p class="p2w-t">' + esc(stTxt(N.q)) + '</p>', onClose: () => { if (G) G.paused = false; }, actions: N.a.map((a, i) => ({ label: a[0], c: i ? 'dark' : 'blue', act: 'p2yAns', arg: i })) });
  });
}
const _smP2Y = startMatch;
startMatch = function (cfg) {
  const r = _smP2Y(cfg);
  if (!cfg || !cfg.p2w || !G || !G.p2w) return r;
  const W2 = G.p2w; W2.npcs = []; W2.deco = []; W2.wx = [];
  G.map = Object.assign({}, G.map);
  for (const R2 of P2W.regs) {
    const N = P2Y_NPC[R2.k];
    if (N) { const q = p2xSpots(R2, 1, 4, W2.flasks.filter((f) => f.reg === R2.i).map((f) => [f.x, f.y]))[0]; if (q) { const f = makeFighter(DUMMY_DEF, { name: stTxt(N.n), level: 1, team: 0, x: q[0], y: q[1], dummy: { kind: 'static' } }); try { f.look = N.look(); } catch (e) { /* */ } f.invuln = 1e9; f.maxHp = f.hp = 100; f.p2npc = 'npc'; f.vis = new Array(G.teams.length).fill(true); G.fighters.push(f); W2.npcs.push({ f, N, reg: R2.i }); } }
    const kinds = P2Y_DECO[R2.k] || ['flower']; p2xSpots(R2, 14, 2.5, []).forEach((q, i) => W2.deco.push({ x: q[0], y: q[1], k: kinds[i % kinds.length], reg: R2.i, s: Math.random() }));
  }
  W2.bridgeSet = new Set(P2W.bridges || []);
  return r;
};
const _stepP2Y = stepPlay;
stepPlay = function (dt) {
  _stepP2Y(dt);
  const W2 = G && G.p2w; if (!W2 || !W2.npcs || !G.player) return;
  const p = G.player, R2 = P2W.regs[W2.reg];
  /* тема й музика регіону */
  if (R2 && W2.themeReg !== R2.i) {
    W2.themeReg = R2.i; const th = P2Y_THEME[R2.k]; if (th && THEMES[th]) { G.theme = THEMES[th]; G.map.theme = th; }
    if (!W2.boss) { const m = P2Y_MUS[R2.k]; if (m) Sound.startMusic(m); }
  }
  if (G.paused || p.dead || modalOpen() || W2.sayPending) return;
  for (const n of W2.npcs) {
    const d = Math.hypot(p.x - n.f.x, p.y - n.f.y);
    if (d < 1.6 && !n.near) { n.near = true; n.f.facing = Math.atan2(p.y - n.f.y, p.x - n.f.x); if (!n.done) { n.done = true; p2yTalk(n.N, W2); return; } }
    else if (d > 2.6) n.near = false;
  }
};
/* декор, мости й погода */
const _rbP2Y = renderBattle;
renderBattle = function (dt) {
  _rbP2Y(dt); dt = R.dt || 0.016;
  const W2 = G && G.p2w; if (!W2 || !W2.deco) return;
  const c = R.ctx, ts = R.ts, sx = (x) => R.W / 2 + (x - G.cam.x) * ts, sy = (y) => R.H / 2 + (y - G.cam.y) * ts;
  c.save(); c.setTransform(R.k, 0, 0, R.k, 0, 0);
  /* дошки мостів */
  const tx0 = Math.floor(G.cam.x - R.W / ts / 2) - 1, tx1 = Math.ceil(G.cam.x + R.W / ts / 2) + 1, ty0 = Math.floor(G.cam.y - R.H / ts / 2) - 1, ty1 = Math.ceil(G.cam.y + R.H / ts / 2) + 1;
  for (let y = ty0; y <= ty1; y++) for (let x = tx0; x <= tx1; x++) { if (!W2.bridgeSet.has(y * 100000 + x)) continue; const X = sx(x), Y = sy(y); c.fillStyle = '#9a6a3a'; c.fillRect(X, Y, ts, ts); c.fillStyle = '#7a4a1a'; for (let i = 0; i < 4; i++) c.fillRect(X, Y + i * ts / 4, ts, 2); c.fillStyle = '#5a3a1a'; c.fillRect(X, Y, 3, ts); c.fillRect(X + ts - 3, Y, 3, ts); }
  for (const d of W2.deco) {
    if (Math.abs(d.reg - W2.reg) > 1) continue; const x = sx(d.x), y = sy(d.y); if (x < -40 || x > R.W + 40 || y < -60 || y > R.H + 40) continue;
    const t = R.t + d.s * 10, u = ts / 48;
    c.lineWidth = 2 * u; c.strokeStyle = '#160c2c';
    switch (d.k) {
      case 'flower': for (let i = 0; i < 5; i++) { c.fillStyle = ['#ff8ad8', '#ffe46b', '#ffffff'][Math.floor(d.s * 3)]; circPath(c, x + Math.cos(i * 1.256) * 5 * u, y + Math.sin(i * 1.256) * 5 * u, 4 * u); c.fill(); } c.fillStyle = '#ffd23f'; circPath(c, x, y, 3 * u); c.fill(); break;
      case 'lamp': { const g2 = c.createRadialGradient(x, y - 20 * u, 2, x, y - 20 * u, 40 * u); g2.addColorStop(0, 'rgba(255,228,107,0.45)'); g2.addColorStop(1, 'rgba(255,228,107,0)'); c.fillStyle = g2; circPath(c, x, y - 20 * u, 40 * u); c.fill(); c.fillStyle = '#3a3a5a'; c.fillRect(x - 2 * u, y - 22 * u, 4 * u, 22 * u); c.fillStyle = '#ffe46b'; circPath(c, x, y - 24 * u, 6 * u); c.fill(); c.stroke(); break; }
      case 'crystal': { const gl = 0.6 + 0.4 * Math.sin(t * 2); c.fillStyle = 'rgba(127,240,255,' + gl + ')'; c.beginPath(); c.moveTo(x, y - 26 * u); c.lineTo(x + 8 * u, y - 6 * u); c.lineTo(x, y); c.lineTo(x - 8 * u, y - 6 * u); c.closePath(); c.fill(); c.stroke(); break; }
      case 'banner': c.fillStyle = '#5a5f73'; c.fillRect(x - 2 * u, y - 34 * u, 3 * u, 34 * u); c.fillStyle = d.s > 0.5 ? '#ff4867' : '#38b6ff'; c.beginPath(); c.moveTo(x + u, y - 34 * u); c.lineTo(x + 18 * u + Math.sin(t * 3) * 2 * u, y - 28 * u); c.lineTo(x + u, y - 20 * u); c.closePath(); c.fill(); c.stroke(); break;
      case 'flag': c.fillStyle = '#ffffff'; c.fillRect(x - u, y - 30 * u, 2 * u, 30 * u); c.fillStyle = d.s > 0.5 ? '#ffd23f' : '#5dff7a'; c.fillRect(x + u, y - 30 * u, 14 * u, 9 * u); break;
      case 'crate': c.fillStyle = '#c98a3a'; c.fillRect(x - 10 * u, y - 18 * u, 20 * u, 18 * u); c.strokeRect(x - 10 * u, y - 18 * u, 20 * u, 18 * u); c.beginPath(); c.moveTo(x - 10 * u, y - 18 * u); c.lineTo(x + 10 * u, y); c.stroke(); break;
      case 'cactus': c.fillStyle = '#2f9a4a'; c.fillRect(x - 4 * u, y - 26 * u, 8 * u, 26 * u); c.fillRect(x - 12 * u, y - 18 * u, 8 * u, 4 * u); c.fillRect(x - 12 * u, y - 24 * u, 4 * u, 8 * u); c.fillRect(x + 4 * u, y - 14 * u, 8 * u, 4 * u); c.fillRect(x + 8 * u, y - 20 * u, 4 * u, 8 * u); break;
      case 'bones': c.fillStyle = '#efe6d8'; c.fillRect(x - 10 * u, y - 3 * u, 20 * u, 4 * u); circPath(c, x - 11 * u, y - u, 3 * u); c.fill(); circPath(c, x + 11 * u, y - u, 3 * u); c.fill(); break;
      case 'mushroom': { const gl = 0.5 + 0.5 * Math.sin(t * 1.5); c.fillStyle = 'rgba(125,255,106,' + (0.25 * gl) + ')'; circPath(c, x, y - 8 * u, 18 * u); c.fill(); c.fillStyle = '#efe6d8'; c.fillRect(x - 3 * u, y - 10 * u, 6 * u, 10 * u); c.fillStyle = '#7dff6a'; c.beginPath(); c.ellipse(x, y - 10 * u, 10 * u, 6 * u, 0, Math.PI, 0); c.fill(); break; }
      case 'snowman': c.fillStyle = '#ffffff'; circPath(c, x, y - 8 * u, 9 * u); c.fill(); c.stroke(); circPath(c, x, y - 22 * u, 6 * u); c.fill(); c.stroke(); c.fillStyle = '#ff8a1a'; c.fillRect(x, y - 23 * u, 6 * u, 2 * u); break;
      case 'fire': { const f = 1 + Math.sin(t * 12) * 0.15; c.fillStyle = 'rgba(255,138,26,0.3)'; circPath(c, x, y - 8 * u, 22 * u); c.fill(); c.fillStyle = '#ff5a1a'; c.beginPath(); c.moveTo(x - 8 * u, y); c.quadraticCurveTo(x, y - 26 * u * f, x + 8 * u, y); c.fill(); c.fillStyle = '#ffe46b'; c.beginPath(); c.moveTo(x - 4 * u, y); c.quadraticCurveTo(x, y - 14 * u * f, x + 4 * u, y); c.fill(); break; }
      case 'target': c.fillStyle = '#ff4867'; circPath(c, x, y - 12 * u, 10 * u); c.fill(); c.fillStyle = '#fff'; circPath(c, x, y - 12 * u, 6 * u); c.fill(); c.fillStyle = '#ff4867'; circPath(c, x, y - 12 * u, 2.5 * u); c.fill(); break;
      case 'trophy': c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(x - 9 * u, y - 26 * u); c.lineTo(x + 9 * u, y - 26 * u); c.lineTo(x + 5 * u, y - 12 * u); c.lineTo(x - 5 * u, y - 12 * u); c.closePath(); c.fill(); c.stroke(); c.fillRect(x - 2 * u, y - 12 * u, 4 * u, 8 * u); c.fillRect(x - 7 * u, y - 4 * u, 14 * u, 4 * u); break;
      case 'servlight': for (let i = 0; i < 3; i++) { c.fillStyle = Math.sin(t * 6 + i * 2) > 0 ? '#5dff7a' : '#1a4a2a'; circPath(c, x - 6 * u + i * 6 * u, y - 4 * u, 2.5 * u); c.fill(); } break;
      case 'tube': c.fillStyle = 'rgba(200,240,255,0.35)'; c.fillRect(x - 6 * u, y - 30 * u, 12 * u, 30 * u); c.strokeRect(x - 6 * u, y - 30 * u, 12 * u, 30 * u); c.fillStyle = 'rgba(127,240,255,0.5)'; c.fillRect(x - 5 * u, y - 12 * u, 10 * u, 11 * u); break;
      default: break;
    }
  }
  /* погода */
  const R2 = P2W.regs[W2.reg], wx = R2 && P2Y_WX[R2.k];
  if (wx) {
    const N = wx === 'rain' ? 90 : wx === 'fog' ? 0 : 45; W2.wxp = W2.wxp || [];
    while (W2.wxp.length < N) W2.wxp.push({ x: Math.random() * R.W, y: Math.random() * R.H, v: 0.5 + Math.random() });
    W2.wxp.length = N;
    for (const q of W2.wxp) {
      if (wx === 'rain') { q.y += 900 * q.v * dt; q.x -= 120 * dt; c.strokeStyle = 'rgba(200,225,255,0.75)'; c.lineWidth = 2; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - 4, q.y + 14); c.stroke(); }
      else if (wx === 'snow') { q.y += 60 * q.v * dt; q.x += Math.sin(R.t + q.v * 9) * 20 * dt; c.fillStyle = 'rgba(255,255,255,0.85)'; circPath(c, q.x, q.y, 2 + q.v); c.fill(); }
      else if (wx === 'ember') { q.y -= 70 * q.v * dt; q.x += Math.sin(R.t * 2 + q.v * 9) * 25 * dt; c.fillStyle = 'rgba(255,' + (120 + Math.floor(q.v * 80)) + ',40,0.8)'; c.fillRect(q.x, q.y, 3, 3); }
      else if (wx === 'sparkle') { const a = 0.5 + 0.5 * Math.sin(R.t * 4 + q.v * 20); c.fillStyle = 'rgba(255,255,220,' + a * 0.7 + ')'; c.fillRect(q.x, q.y, 2, 2); }
      else if (wx === 'dust') { q.x += 140 * q.v * dt; q.y += Math.sin(R.t + q.v * 5) * 10 * dt; c.fillStyle = 'rgba(230,200,140,0.45)'; c.fillRect(q.x, q.y, 3, 2); }
      if (q.y > R.H + 20) { q.y = -20; q.x = Math.random() * (R.W + 200); } if (q.y < -30) { q.y = R.H + 10; q.x = Math.random() * R.W; } if (q.x > R.W + 20) q.x = -10; if (q.x < -30) q.x = R.W + 10;
    }
    if (wx === 'rain') { c.fillStyle = 'rgba(20,30,60,0.28)'; c.fillRect(0, 0, R.W, R.H); if (Math.random() < 0.003) { W2.flash = 0.25; Sound.play('boom', 0.2); } }
    if (wx === 'fog') { const g2 = c.createRadialGradient(R.W / 2, R.H / 2, R.H * 0.25, R.W / 2, R.H / 2, R.W * 0.7); g2.addColorStop(0, 'rgba(10,0,20,0)'); g2.addColorStop(1, 'rgba(10,0,20,0.75)'); c.fillStyle = g2; c.fillRect(0, 0, R.W, R.H); }
    if (W2.flash > 0) { W2.flash -= dt; c.fillStyle = 'rgba(255,255,255,' + W2.flash * 2 + ')'; c.fillRect(0, 0, R.W, R.H); }
  }
  c.restore();
};
