/* ===================== ЧАСТИНА 2, РОЗШИРЕННЯ: 18 ЛОКАЦІЙ, ЗАВДАННЯ, ЗАПИСКИ, БОБ ПОРУЧ, БОС НА 4 ЕТАПИ ===================== */
const P2X_SHOP = ['...........................', '..###..###.......###..###..', '..#.#..#.#.......#.#..#.#..', '...........................', '.....bb.............bb.....', '...........................', '..###...................###', '..#H#...................#V#',
  '...........................', '.....bb.............bb.....', '...........................', '..###..###.......###..###..', '..#.#..#.#.......#.#..#.#..', '...........................', '...........................', '...........................', '...........................'];
const P2X_CLUB = ['.........................', '.#####.............#####.', '.........................', '...##...##.....##...##...', '...##...##.....##...##...', '.........................', '.........................', '.bb...................bb.',
  '.........................', '.........................', '...##...##.....##...##...', '...##...##.....##...##...', '.........................', '.#####.............#####.', '.........................', '.........................', '.........................'];
const P2X_RANK = ['.............................', '..#.....#.....#.....#.....#..', '.............................', '.....######.......######.....', '.....#....#.......#....#.....', '.............................', '.............................', '.............................',
  '.............................', '.............................', '.....#....#.......#....#.....', '.....######.......######.....', '.............................', '..#.....#.....#.....#.....#..', '.............................', '.............................', '.............................'];
const P2X_SERV = ['...............................', '.##.##.##.##.##.##.##.##.##.##.', '.##.##.##.##.##.##.##.##.##.##.', '...............................', '.##.##.##.##.##.##.##.##.##.##.', '.##.##.##.##.##.##.##.##.##.##.', '...............................', '...............................',
  '...............................', '...............................', '...............................', '.##.##.##.##.##.##.##.##.##.##.', '.##.##.##.##.##.##.##.##.##.##.', '...............................', '.##.##.##.##.##.##.##.##.##.##.', '.##.##.##.##.##.##.##.##.##.##.', '...............................', '...............................', '...............................'];
const P2X_NEW = {
  shop: { k: 'shop', name: 'Магазин', rows: P2X_SHOP, task: { t: 'collect', n: 8, ic: '🪙', txt: 'Збери монети для душі-торговця' }, say: [['👁 Шепотун', 'Магазин. Тут продають скіни й самоцвіти.'], ['👁 Шепотун', 'А за прилавком — колби. Торговець-душа просить монети, щоб відімкнути їх.']] },
  gem2: { k: 'gem2', name: 'Кришталеві печери', map: 'gem2', task: { t: 'lights', n: 6, ic: '💠', txt: 'Запали всі кристали' }, say: [['👁 Шепотун', 'Кришталеві печери. Тут темно, а кристали згасли.'], ['👁 Шепотун', 'Запали їх — і побачиш, де сховані колби.']] },
  club: { k: 'club', name: 'Клуб', rows: P2X_CLUB, task: { t: 'find', n: 5, ic: '🚩', txt: 'Знайди шматки прапора клубу' }, say: [['👁 Шепотун', 'Клубна зала. Колись тут сиділи друзі й ділилися кубками.'], ['👁 Шепотун', 'Прапор клубу порвали на шматки й заховали. Шукай уважно — їх видно лише зблизька.']] },
  rank: { k: 'rank', name: 'Зала рангів', rows: P2X_RANK, task: { t: 'order', n: 5, ic: '🏆', txt: 'Пройди кубки по порядку: від 1 до 5' }, say: [['👁 Шепотун', 'Зала рангів. Бронза, срібло, золото… і колби найкращих гравців.'], ['👁 Шепотун', 'Кубки треба пройти по порядку. Помилишся — почнеш спочатку.']] },
  sd2: { k: 'sd2', name: 'Пустельні дюни', map: 'sd2', task: { t: 'collect', n: 8, ic: '💧', txt: 'Збери краплі води для спраглих душ' }, say: [['👁 Шепотун', 'Пустеля. Душі в колбах тут висохли, як листя.'], ['👁 Шепотун', 'Збери воду — без неї вони не зможуть полетіти.']] },
  wild: { k: 'wild', name: 'Дикі землі', map: 'wild', task: { t: 'race', n: 6, time: 45, ic: '🏁', txt: 'Пробіжи всі прапорці за 45 секунд' }, say: [['👁 Шепотун', 'Дикі землі. Тут колись були гонки.'], ['👁 Шепотун', 'Колби відкриються, лише якщо пробіжиш усю трасу вчасно.']] },
  zarena: { k: 'zarena', name: 'Стара арена', map: 'zarena', task: { t: 'zone', time: 12, ic: '🔥', txt: 'Постій біля вогнища, щоб розтопити лід на колбах' }, say: [['👁 Шепотун', 'Стара арена. Тут холодно, колби вкриті кригою.'], ['👁 Шепотун', 'Розпали вогнище й постій поруч, поки лід не розтане.']] },
  serv: { k: 'serv', name: 'Серверна', rows: P2X_SERV, task: { t: 'lights', n: 7, ic: '🖥', txt: 'Увімкни всі сервери' }, say: [['👁 Шепотун', 'Серверна. Тут зберігається вся гра. І всі душі — теж.'], ['👁 Шепотун', 'Сервери вимкнені. Увімкни їх, щоб колби отримали живлення й відчинились.']] },
};
const P2X_TASKS = { train: { t: 'none' }, lobby: { t: 'talk', txt: 'Поговори з Бобом' }, gem: { t: 'collect', n: 10, ic: '💎', txt: 'Збери самоцвіти' }, ball: { t: 'order', n: 4, ic: '⚽', txt: 'Проведи м’яч через ворота по порядку: 1–4' }, bounty: { t: 'collect', n: 7, ic: '⭐', txt: 'Збери зірки мисливців' },
  heist: { t: 'code', n: 3, ic: '📄', txt: 'Знайди 3 цифри коду й відкрий сейф' }, zone: { t: 'zone', time: 12, ic: '🔆', txt: 'Протримайся в гарячій точці 12 секунд' }, knock: { t: 'race', n: 5, time: 35, ic: '🏁', txt: 'Пробіжи прапорці за 35 секунд' }, solo: { t: 'find', n: 6, ic: '🍄', txt: 'Знайди сховані гриби-ліхтарики' }, lab: { t: 'none' } };
(function () {
  for (const R2 of P2W_REGS) if (P2X_TASKS[R2.k]) R2.task = P2X_TASKS[R2.k];
  const at = (k) => P2W_REGS.findIndex((r) => r.k === k);
  P2W_REGS.splice(at('lobby') + 1, 0, P2X_NEW.shop);
  P2W_REGS.splice(at('gem') + 1, 0, P2X_NEW.gem2);
  P2W_REGS.splice(at('bounty') + 1, 0, P2X_NEW.club);
  P2W_REGS.splice(at('knock') + 1, 0, P2X_NEW.rank);
  P2W_REGS.splice(at('solo') + 1, 0, P2X_NEW.sd2, P2X_NEW.wild, P2X_NEW.zarena, P2X_NEW.serv);
})();
P2W_SOULS.push('Я купував тут скіни на день народження. А потім мене самого поставили на полицю.', 'У печерах так темно. Дякую, що запалив світло.', 'Мій клуб називався «Козаки». Ми були найкращі в місті!', 'Я дійшов до золотого рангу. А потім — у колбу.', 'Води! Нарешті вода!', 'Я біг цією трасою тисячу разів. Тепер полечу.',
  'Лід тріснув — і я знову відчуваю руки.', 'У серверній гуде, як у вулику. Я рахував гудіння, щоб не збожеволіти.', 'Ти знаєш, що в колбі не сняться сни?', 'Мені було дев’ять, коли я вперше зайшов у гру.', 'Я бачив, як хтось у касці приходив уночі й перераховував колби.', 'Хтось у касці співав, коли ховав нас. Тихо-тихо.',
  'Скажи моїй сестрі, що я її пам’ятаю. Вона теж грала.', 'Я завжди брав Мурчика. Він прибіг тебе рятувати?', 'Я бот, що завжди тікав. Насправді я просто боявся.', 'Ой, як світло лоскоче!', 'Не забувай про інших. Нас тут дуже багато.', 'Я був у кланці з Бобом! Він добрий, він не знав.',
  'Тепер я зможу вийти з гри. Або залишитися — сам, по-справжньому.', 'Я збирав самоцвіти, а виявилось, що збирали мене.', 'Знаєш, хто найсумніший у цій грі? Той, хто ховає інших.', 'Дякую, темний друже.', 'Я з першого сезону! Ти такий старий, як і я.', 'Коли я вийду, піду гуляти надвір. Справжнє сонце!',
  'Я чув твій шепіт крізь скло. Ти казав: «Скоро».', 'У мене був нік Ведмедик. Смішно, правда?', 'Я не пам’ятаю свого імені. Але пам’ятаю, як сміявся.', 'Він рахував нас щоночі. Я завжди був номер 47.', 'Колби найдальше від входу — найстаріші. Там чекають давно.', 'Іди. Ми всі будемо з тобою в останньому бою.',
  'Я плакав без сліз. У колбі сліз немає.', 'Привіт від усіх, хто ще чекає!', 'Хочу знову побачити, як гравці кричать «ще раз»!', 'Мені здавалось, що минуло сто років.', 'Ти не страшний. Страшно — бути забутим.', 'Вільний! Вільний! Вільний!', 'Обережно далі: там дуже холодно.', 'Там, у лабораторії, щось дихає.', 'Не довіряй тому, хто усміхається в темряві.', 'Дякую. Тепер — до кінця.', 'Ще трохи. Ти майже дійшов.', 'Я віддаю тобі своє світло. Візьми його в бій.');
const P2X_BOB = { shop: 'Тут я колись сам продавав перші скіни. Нуль малював ціни на табличках.', gem: 'Шахта самоцвітів… Ми з Нулем копали її за одну ніч.', gem2: 'Ці кристали я ставив, щоб гравцям було гарно. А тепер вони світять на колби…', ball: 'Ган-бол придумав Нуль. Він завжди грав за ворота.', bounty: 'Зірки… Нуль рахував їх швидше за всіх.',
  club: 'Наш перший клуб мав двох учасників. Мене і Нуля.', heist: 'Код від сейфу знали лише двоє. Я… і мій друг.', zone: 'Гаряче! Нуль казав, що тут найкраще думається.', knock: 'Хто програв — зникав до кінця раунду. Я думав, це лише правило…', rank: 'Тут мали стояти кубки. Хто поставив замість них колби?', solo: 'Ліс я малював сам. Кущі — Нуль.',
  sd2: 'Пустелю ми так і не домалювали.', wild: 'Траса! Ми з Нулем ганяли тут ночами.', zarena: 'Стара арена… Тут ми вперше грали удвох.', serv: 'Сервер. Пароль знали лише я і Нуль. Хтось тут був зовсім нещодавно.', lab: 'Лабораторія?.. Я ніколи не будував лабораторію. Хто її збудував?' };
const P2X_NOTES = ['Записка: «День 1. Ми з другом зробили першу арену. Він сміється, коли я падаю».', 'Записка: «Друг каже: гра — як дім. А з дому не тікають».', 'Записка: «Гравців стає менше. Друг не спить. Каже, що придумає, як усіх утримати».', 'Записка: «Сьогодні з’явились перші боти. Друг каже — сам запрограмував. Вони дуже схожі на гравців…»',
  'Записка: «Бот із ніком Котигорошко помахав мені рукою. Як справжній».', 'Записка: «Друг збудував щось під сервером. Каже — сюрприз».', 'Записка: «Чую вночі дзвін скла».', 'Записка: «Друг став дуже великим. Ні, мабуть, здалося».', 'Записка: «Хтось носить мою стару каску. Я її загубив ще в першій версії».',
  'Записка: «Шепотун у куті полігону знову шепоче. Друг каже — не слухай його».', 'Записка: «Чому боти іноді плачуть?»', 'Записка: «Знайшов на підлозі осколок колби. Теплий».', 'Записка: «Друг питає, чи я колись його покину. Ні. Ніколи».', 'Записка: «Гравці повертаються самі, якщо їм добре. Треба сказати це другові».',
  'Записка: «Знайшов креслення. Підпис: Н.»', 'Записка: «Н. — це Новий режим? Новачок? Ні…»', 'Записка: «Якщо ти це читаєш — ти вже знаєш більше, ніж я хотів знати».', 'Записка: «Хай би кожна душа знайшла дорогу додому». — Б.'];
const P2X_GLIMPSE = { gem2: 1, club: 1, knock: 1, sd2: 1, serv: 1 };
function p2xSpots(R2, n, minD, taken) {
  const P = P2W, rows = P.rows, sp = [], rnd = mulberry(hashStr('p2x' + R2.k + n));
  for (let y = R2.y0 + 1; y < R2.y1 - 1; y++) for (let x = R2.x0 + 1; x < R2.x1 - 1; x++) { if (rows[y][x] !== '.' && rows[y][x] !== 'b') continue; if (P.reach && !P.reach.has(y * P.W + x)) continue; if (rows[y][x - 1] === '#' && rows[y][x + 1] === '#') continue; sp.push([x + 0.5, y + 0.5]); }
  const out = [];
  for (let t = 0; t < 900 && out.length < n && sp.length; t++) { const q = sp[Math.floor(rnd() * sp.length)]; if (out.concat(taken || []).every((o) => Math.hypot(o[0] - q[0], o[1] - q[1]) > minD)) out.push(q); }
  return out;
}
function p2wTaskOk(reg) { const W2 = G && G.p2w; if (!W2 || !W2.tasks) return true; const T = W2.tasks[reg]; return !T || T.done; }
const _smP2X = startMatch;
startMatch = function (cfg) {
  const r = _smP2X(cfg);
  if (!cfg || !cfg.p2w || !G || !G.p2w) return r;
  const W2 = G.p2w, sv = p2wSave(); sv.tasks = sv.tasks || {}; sv.notes = sv.notes || {};
  W2.tasks = {}; W2.notes = []; W2.glimpse = [];
  for (const R2 of P2W.regs) {
    const T = R2.task || { t: 'none' }, fl = W2.flasks.filter((f) => f.reg === R2.i).map((f) => [f.x, f.y]);
    const st = { t: T.t, def: T, done: !!sv.tasks[R2.i] || T.t === 'none', items: [], prog: 0, step: 0, timer: 0 };
    if (['collect', 'lights', 'find', 'order', 'race', 'code'].includes(T.t)) st.items = p2xSpots(R2, T.n, 4, fl).map((q, i) => ({ x: q[0], y: q[1], got: false, i }));
    if (T.t === 'code') { st.digits = st.items.map(() => Math.floor(Math.random() * 9) + 1); const c = p2xSpots(R2, 1, 3, fl.concat(st.items.map((q) => [q.x, q.y])))[0] || [R2.cx + 3.5, R2.cy - 3]; st.safe = { x: c[0], y: c[1] }; }
    if (T.t === 'zone') { const c = p2xSpots(R2, 1, 3, fl)[0] || [R2.cx + 3.5, R2.cy - 3]; st.zone = { x: c[0], y: c[1], r: 2 }; }
    W2.tasks[R2.i] = st;
    const nq = p2xSpots(R2, 1, 4, fl.concat(st.items.map((q) => [q.x, q.y])))[0]; if (nq) W2.notes.push({ reg: R2.i, x: nq[0], y: nq[1], got: !!sv.notes[R2.i], txt: P2X_NOTES[R2.i % P2X_NOTES.length] });
    if (P2X_GLIMPSE[R2.k]) W2.glimpse.push({ reg: R2.i, x: R2.x1 - 3, y: R2.cy - 4 });
  }
  return r;
};
function p2xTaskDone(W2, R2, st) {
  st.done = true; const sv = p2wSave(); sv.tasks[R2.i] = 1; saveSoon();
  Sound.play('reward'); setBanner('✅ ' + stTxt('Завдання виконано!'), 'go', 1.4); toast('🔓 ' + stTxt('Колби відімкнено — звільни душі'), 'good');
}
const _stepP2X = stepPlay;
stepPlay = function (dt) {
  _stepP2X(dt);
  const W2 = G && G.p2w; if (!W2 || !W2.tasks || G.paused || !G.player || G.player.dead) return;
  const p = G.player, R2 = P2W.regs[W2.reg]; if (!R2) return;
  const st = W2.tasks[R2.i];
  if (st && !st.done) {
    const near = (o, d) => Math.hypot(p.x - o.x, p.y - o.y) < (d || 0.9);
    if (st.t === 'talk') { if (W2.bobTalk) p2xTaskDone(W2, R2, st); }
    else if (st.t === 'collect' || st.t === 'lights' || st.t === 'find') { for (const it of st.items) if (!it.got && near(it)) { it.got = true; Sound.play(st.t === 'lights' ? 'bloom' : 'coin', 0.6); burstFx(it.x, it.y, 10, st.t === 'lights' ? '#7ff0ff' : '#ffe46b', { smax: 3, life: 0.5 }); } if (st.items.every((it) => it.got)) p2xTaskDone(W2, R2, st); }
    else if (st.t === 'order') { for (const it of st.items) if (!it.got && near(it)) { if (it.i === st.step) { it.got = true; st.step++; Sound.play('click'); burstFx(it.x, it.y, 10, '#5dff7a', { smax: 3, life: 0.4 }); } else if (!it.bad) { it.bad = 1; for (const q of st.items) q.got = false; st.step = 0; Sound.play('deny'); toast('❌ ' + stTxt('Не той порядок! Почни з номера 1'), 'bad'); } } for (const it of st.items) if (it.bad && !near(it, 1.4)) it.bad = 0; if (st.step >= st.items.length) p2xTaskDone(W2, R2, st); }
    else if (st.t === 'race') { if (st.step > 0) { st.timer -= dt; if (st.timer <= 0) { st.step = 0; for (const q of st.items) q.got = false; Sound.play('deny'); toast('⏱ ' + stTxt('Не встиг! Почни з першого прапорця'), 'bad'); } } const it = st.items[st.step]; if (it && near(it, 1.1)) { it.got = true; if (st.step === 0) st.timer = st.def.time; st.step++; Sound.play('click'); } if (st.step >= st.items.length) p2xTaskDone(W2, R2, st); }
    else if (st.t === 'zone') { if (Math.hypot(p.x - st.zone.x, p.y - st.zone.y) < st.zone.r) st.prog += dt; if (st.prog >= st.def.time) p2xTaskDone(W2, R2, st); }
    else if (st.t === 'code') {
      for (const it of st.items) if (!it.got && near(it)) { it.got = true; Sound.play('reward'); p2wTalk([['📄 ' + stTxt('Цифра коду'), stTxt('На папірці написано') + ': «' + (it.i + 1) + ' — ' + st.digits[it.i] + '»']]); return; }
      if (st.items.every((it) => it.got) && near(st.safe, 1.3) && !st.asking) {
        st.asking = true; G.paused = true;
        const right = st.digits.join(''), opts = [right]; while (opts.length < 4) { const o = st.digits.map((d) => ((d + Math.floor(Math.random() * 8)) % 9) + 1).join(''); if (!opts.includes(o)) opts.push(o); } opts.sort(() => Math.random() - 0.5);
        ACT.p2xCode = (v) => { closeModal(); if (String(v) === right) p2xTaskDone(W2, R2, st); else { Sound.play('deny'); toast('🔒 ' + stTxt('Неправильний код'), 'bad'); } };
        openModal({ title: '🔒 ' + stTxt('Сейф'), body: '<p>' + stTxt('Який код?') + '</p>', onClose: () => { if (G) G.paused = false; setTimeout(() => { st.asking = false; }, 1500); }, actions: opts.map((o) => ({ label: o, c: 'blue', act: 'p2xCode', arg: o })) });
      }
    }
  }
  /* записки */
  for (const n of W2.notes) if (!n.got && Math.hypot(p.x - n.x, p.y - n.y) < 0.9) { n.got = true; const sv = p2wSave(); sv.notes[n.reg] = 1; saveSoon(); Sound.play('reward'); p2wTalk([['📜 ' + stTxt('Записка') + ' ' + Object.keys(sv.notes).length + '/' + W2.notes.length, n.txt]]); return; }
  /* хтось у касці — тікає, щойно наблизишся */
  for (const g of W2.glimpse) if (!g.gone && g.reg === W2.reg && Math.hypot(p.x - g.x, p.y - g.y) < 7) { g.gone = true; burstFx(g.x, g.y, 14, '#160c2c', { smax: 3, life: 0.6 }); toast('👀 ' + stTxt('Хтось у касці втік у темряву…'), ''); Sound.play('swish'); }
  /* Боб іде поруч */
  const bob = W2.bob;
  if (bob && W2.bobTalk && !W2.boss) {
    const d = Math.hypot(p.x - bob.x, p.y - bob.y);
    if (d > 14) { bob.x = p.x - 1.5; bob.y = p.y; unstick(bob); }
    else if (d > 2.2) { const sp = Math.min(d - 2, 5.2 * dt); moveCollide(bob, (p.x - bob.x) / d * sp, (p.y - bob.y) / d * sp); bob.facing = Math.atan2(p.y - bob.y, p.x - bob.x); bob.moving = true; } else bob.moving = false;
    if (W2.bobSaid !== W2.reg) { W2.bobSaid = W2.reg; const line = P2X_BOB[R2.k]; if (line) setTimeout(() => { if (G && G.p2w === W2 && W2.bob) { W2.bobLine = stTxt(line); W2.bobLineT = 6; } }, 2500); }
    if (W2.bobLineT > 0) W2.bobLineT -= dt;
  }
};
/* малювання завдань */
const _rbP2X = renderBattle;
renderBattle = function (dt) {
  _rbP2X(dt);
  const W2 = G && G.p2w; if (!W2 || !W2.tasks) return;
  const c = R.ctx, ts = R.ts, sx = (x) => R.W / 2 + (x - G.cam.x) * ts, sy = (y) => R.H / 2 + (y - G.cam.y) * ts, p = G.player;
  c.save(); c.setTransform(R.k, 0, 0, R.k, 0, 0); c.textAlign = 'center'; c.textBaseline = 'middle';
  const font = getComputedStyle(document.body).fontFamily;
  const R2 = P2W.regs[W2.reg], st = R2 && W2.tasks[R2.i];
  for (const k in W2.tasks) {
    const T = W2.tasks[k]; if (Math.abs(+k - W2.reg) > 1) continue; const ic = T.def.ic || '•';
    for (const it of T.items) {
      const x = sx(it.x), y = sy(it.y) + Math.sin(R.t * 3 + it.i) * 3; if (x < -40 || x > R.W + 40 || y < -40 || y > R.H + 40) continue;
      if (T.t === 'find' && !it.got && p && Math.hypot(p.x - it.x, p.y - it.y) > 3.5) continue;
      if ((T.t === 'collect' || T.t === 'find' || T.t === 'code') && it.got) continue;
      if (T.t === 'lights') { c.globalAlpha = it.got ? 1 : 0.45; if (it.got) { c.fillStyle = 'rgba(127,240,255,0.3)'; circPath(c, x, y, ts * 0.7); c.fill(); } }
      if (T.t === 'order' || T.t === 'race') { c.strokeStyle = it.got ? '#5dff7a' : (T.t === 'race' && it.i === T.step ? '#ffe46b' : '#ffffff'); c.lineWidth = 4; circPath(c, x, y, ts * 0.45); c.stroke(); c.fillStyle = '#fff'; c.font = '900 ' + Math.round(ts * 0.38) + 'px ' + font; c.fillText(String(it.i + 1), x, y - ts * 0.62); }
      c.font = Math.round(ts * 0.55) + 'px ' + font; c.fillText(ic, x, y); c.globalAlpha = 1;
    }
    if (T.zone && !T.done) { const x = sx(T.zone.x), y = sy(T.zone.y); c.fillStyle = 'rgba(255,138,26,0.18)'; circPath(c, x, y, T.zone.r * ts); c.fill(); c.strokeStyle = '#ff8a1a'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, T.zone.r * ts, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, T.prog / T.def.time)); c.stroke(); c.font = Math.round(ts * 0.7) + 'px ' + font; c.fillText(T.def.ic, x, y); }
    if (T.safe && !T.done) { c.font = Math.round(ts * 0.8) + 'px ' + font; c.fillText('🔒', sx(T.safe.x), sy(T.safe.y)); }
  }
  for (const n of W2.notes) { if (n.got || !p) continue; const d = Math.hypot(p.x - n.x, p.y - n.y); if (d > 4) continue; c.globalAlpha = (1 - d / 4) * (0.5 + 0.4 * Math.sin(R.t * 5)); c.font = Math.round(ts * 0.5) + 'px ' + font; c.fillText('📜', sx(n.x), sy(n.y)); c.globalAlpha = 1; }
  for (const g of W2.glimpse) { if (g.gone || g.reg !== W2.reg) continue; const x = sx(g.x), y = sy(g.y); c.globalAlpha = 0.55 + Math.sin(R.t * 2) * 0.15; try { _drawChar2D(c, lookOf('klepka', 'base'), x, y, ts, { t: R.t, aim: Math.PI, noShadow: true, flat: true }); } catch (e) { /* */ } c.fillStyle = 'rgba(0,0,0,0.6)'; circPath(c, x, y - ts * 0.6, ts * 0.55); c.fill(); c.fillStyle = '#ff2a3c'; circPath(c, x - 4, y - ts * 0.7, 2.5); c.fill(); circPath(c, x + 4, y - ts * 0.7, 2.5); c.fill(); c.globalAlpha = 1; }
  if (W2.bob && W2.bobLineT > 0 && W2.bobLine) { const x = sx(W2.bob.x), y = sy(W2.bob.y) - ts * 2; c.font = '700 14px ' + font; const words = W2.bobLine.split(' '), lines = []; let cur = ''; for (const w of words) { const t2 = cur ? cur + ' ' + w : w; if (c.measureText(t2).width > 230 && cur) { lines.push(cur); cur = w; } else cur = t2; } if (cur) lines.push(cur); const bw = 250, bh = lines.length * 18 + 12; c.globalAlpha = Math.min(1, W2.bobLineT); c.fillStyle = '#fff'; rrPath(c, x - bw / 2, y - bh, bw, bh, 10); c.fill(); c.strokeStyle = '#160c2c'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#160c2c'; lines.forEach((l, i) => c.fillText(l, x, y - bh + 15 + i * 18)); c.globalAlpha = 1; }
  /* рядок завдання */
  if (st && st.def.txt) {
    let prog = ''; if (st.items.length) prog = ' ' + (st.t === 'order' || st.t === 'race' ? st.step : st.items.filter((i) => i.got).length) + '/' + st.items.length; if (st.t === 'zone') prog = ' ' + Math.floor(st.prog) + '/' + st.def.time + 'с'; if (st.t === 'race' && st.step > 0) prog += ' ⏱' + Math.ceil(st.timer);
    const t = (st.done ? '✅ ' : '📋 ') + stTxt(st.def.txt) + (st.done ? '' : prog); c.font = '800 15px ' + font; c.strokeStyle = '#160c2c'; c.lineWidth = 4; c.fillStyle = st.done ? '#5dff7a' : '#ffe46b'; c.strokeText(t, R.W / 2, R.H - 92); c.fillText(t, R.W / 2, R.H - 92);
  }
  c.restore();
};
/* ---- бос на 4 етапи ---- */
const P2X_PARTS = [
  { n: 'Ліва рука', hp: 240, intro: 'Ліва рука чудовиська з гуркотом б’є об підлогу. Почнемо з неї!', phases: [
    { at: 0.5, turns: [{ p: [['wall', { rate: 1.2, gap: 90 }], ['rain', { rate: 3, sp: 180 }]], dur: 7 }, { p: [['laser', { rate: 1.5 }]], dur: 7, box: [360, 220] }] },
    { at: 1, turns: [{ p: [['sides', { rate: 4, sp: 220 }], ['aimed', { rate: 1.5, sp: 200 }]], dur: 7, say: 'Хто посмів відкрити мої колби?' }, { mode: 'green', p: [['arrow', { rate: 2, sp: 250 }]], dur: 7, say: 'Закривайся, якщо встигнеш!' }, { p: [['bars', { rate: 1.2, gap: 80 }]], dur: 7 }] }] },
  { n: 'Права рука', hp: 240, intro: 'Ліва рука розсипається пікселями! Права хапає повітря довгими пальцями.', phases: [
    { at: 0.5, turns: [{ p: [['bomb', { rate: 1.6, diag: 1 }], ['aimed', { rate: 1.5, sp: 210 }]], dur: 8 }, { p: [['squeeze', { min: 110, max: 380, speed: 1.6 }], ['sides', { rate: 4, sp: 220 }]], dur: 8 }] },
    { at: 1, turns: [{ p: [['fall', { rate: 3 }], ['rain', { rate: 3, sp: 170 }]], dur: 7 }, { mode: 'blue', p: [['low', { rate: 1.8, sp: 260 }]], dur: 8, box: [380, 190], say: 'Стрибай, маленька душе!' }, { p: [['home', { rate: 1.5, sp: 150 }]], dur: 7 }] }] },
  { n: 'Паща', hp: 320, intro: 'Обидві руки зникли! Чудовисько роззявляє пащу… і КОВТАЄ всіх, хто прийшов тобі на допомогу! Ти лишився сам.', phases: [
    { at: 0.5, turns: [{ p: [['blink', { rate: 5, sp: 230, blink: 0.3 }], ['wall', { rate: 1.1, gap: 95 }]], dur: 9, dark: 170 }, { p: [['spiral', { rate: 12, sp: 190, arms: 4, col: '#ff2a3c' }], ['laser', { rate: 1.6, aim: 1 }]], dur: 9, say: 'МОЇ. ВСІ. МОЇ.' }] },
    { at: 1, turns: [{ p: [['spiral', { rate: 9, sp: 160, arms: 3 }], ['rain', { rate: 3, sp: 180 }]], dur: 8 }, { p: [['ring', { rate: 1.2, n: 14, sp: 160, col: '#ffe46b' }]], dur: 8 }, { mode: 'yellow', p: [['drone', { rate: 1.2, max: 3, hp: 3, cd: 1.0 }], ['rain', { rate: 3, sp: 180 }]], dur: 8, box: [380, 240] }] }] },
  { n: 'Серце', hp: 280, intro: 'Зуби кришаться! Під ребрами б’ється червоне серце. ЧУДОВИСЬКО РЕВЕ — протримайся!', phases: [
    { at: 0.5, turns: [{ mode: 'green', p: [['arrow', { rate: 3, sp: 300 }]], dur: 9 }, { p: [['blink', { rate: 5, sp: 230, blink: 0.3 }], ['bomb', { rate: 1.4 }]], dur: 9 }, { p: [['rain', { rate: 10, sp: 260 }], ['spiral', { rate: 8, sp: 170, arms: 3 }], ['laser', { rate: 1.2, aim: 1 }]], dur: 10, box: [420, 240] }] },
    { at: 1, turns: [{ p: [['rain', { rate: 9, sp: 250 }], ['ring', { rate: 1.4, n: 16, sp: 170 }], ['home', { rate: 0.9, sp: 140 }]], dur: 9, box: [420, 240] }, { mode: 'blue', p: [['low', { rate: 2.4, sp: 300 }], ['fall', { rate: 3, g: 420 }]], dur: 9, box: [420, 190] }, { p: [['spiral', { rate: 12, sp: 190, arms: 4 }], ['laser', { rate: 1.6, aim: 1 }]], dur: 9 }] }] },
];
function p2xPart(B, i, quiet) {
  const P = P2X_PARTS[i], E = B.E; B.pi = i; E.name = '?̷?̷?̷ · ' + stTxt(P.n); E.phases = P.phases; E.turns = P.phases[P.phases.length - 1].turns;
  B.max = B.hp = Math.round(P.hp * 0.8 * (B.allFreed ? 0.85 : 1)); B.phaseShown = null; B.turn = 0;
  if (!quiet) { B.phase = 'text'; B.text = stTxt(P.intro); B.chars = 0; B.after = 'menu'; B.bul = []; B.chaos = 1.5; Sound.play('boom'); }
  if (i >= 2 && B.helpers) for (const h of B.helpers) h.alive = false;
}
const _startP2X = p2uStart;
p2uStart = function () { _startP2X(); const B = ST.B; if (!B || !B.p2) return; B.allFreed = !!(G && G.p2w && G.p2w.flasks.every((f) => f.freed)); B.parts = P2X_PARTS; p2xPart(B, 0, true); };
const _winP2X = stWin;
stWin = function (spared) { const B = ST.B; if (B && B.p2 && B.parts && B.pi < B.parts.length - 1) { p2xPart(B, B.pi + 1); return; } return _winP2X(spared); };
