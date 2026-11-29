/* ===================== СЮЖЕТ: ЛОКАЦІЇ З КІМНАТ ===================== */
/* Кожен розділ — це мапа з кімнат. Головний шлях іде через зали, кімнати-пастки, головоломки й кімнати з ворогами.
   Збоку є кімнати з мешканцями (побічні завдання), скринями й сторінками журналу Творця. Двері далі відчиняються,
   лише коли пройдеш те, що стоїть у кімнаті. */
const WORLD_INT = { fight: 1, maze: 1, puzzle: 1, forge: 1, give: 1 };
let WORLDS = [];
/* окремі лабіринти й кімнати прибрано — головоломки тепер вбудовані прямо в кімнати */
(function () { for (let i = STORY.length - 1; i >= 0; i--) if (STORY[i].t === 'maze' || STORY[i].t === 'puzzle') STORY.splice(i, 1); for (const k in STORY_LABEL) delete STORY_LABEL[k]; STORY.forEach((st, i) => { if (st.t === 'label') STORY_LABEL[st.id] = i; }); })();
function worldBuildIndex() {
  WORLDS = [];
  for (let i = 0; i < STORY.length; i++) {
    const s = STORY[i]; if (s.t !== 'save' || !(s.ch >= 1)) continue;
    let ti = i; while (ti < STORY.length && STORY[ti].t !== 'title') ti++;
    let bg = 'void'; for (let j = i; j <= ti; j++) if (STORY[j].t === 'bg') bg = STORY[j].v;
    WORLDS.push({ ch: s.ch, start: i, title: ti, bg });
  }
  /* розділ 8 має «save» посередині — він не є новим розділом */
  WORLDS = WORLDS.filter((W, k) => !(k > 0 && W.ch === WORLDS[k - 1].ch));
  WORLDS.forEach((W, k) => { const nx = WORLDS[k + 1]; W.end = nx ? nx.start : STORY.findIndex((s) => s.t === 'end'); W.pois = []; for (let j = W.title + 1; j < W.end; j++) if (WORLD_INT[STORY[j].t]) W.pois.push(j); });
}
worldBuildIndex();
function worldAt(step) { return WORLDS.find((W) => step > W.title && step <= W.end) || null; }
const WORLD_THEME = { bin: 'st_bin', forest: 'st_forest', forge: 'st_forge', desert: 'st_desert', snow: 'st_snow', sea: 'st_sea', bots: 'st_bots', shep: 'st_shep', palace: 'st_palace', core: 'st_core', arena: 'st_arena', void: 'st_core' };
const WORLD_SIGNS = [
  'Тут колись стояла кнопка «Вийти з гри». Хтось її видалив.', 'Обережно: мокра фарба. Підписано: Б., версія 0.1.', 'Не годувати баги після опівночі.', 'Якщо загубився — дивись на мапу вгорі праворуч.',
  'Тут похований рівень «Пляж». Він був занадто веселий.', 'Перший гравець пройшов тут за 3 хвилини. Ти зможеш швидше?', 'Сюди не дивись. Ну от, подивився.', 'Магазин Мурчика: пиріжки дешевше, ніж у Коваля!',
  'Б. любить, коли гравці кажуть «ще раз».', 'Під цим каменем нічого немає. Чесно.', 'Не всі двері ведуть уперед. Деякі ведуть до когось.', 'Тут хтось плакав. Сльози досі мерехтять пікселями.',
];
/* головоломки: 20 штук, кожна наступна складніша. Перевірено розв’язувачем — усі проходяться */
const WORLD_PZN = { bin: 1, forest: 2, forge: 2, desert: 2, snow: 2, sea: 2, bots: 2, shep: 2, palace: 3, core: 2 };
const WORLD_PZT = {
  crate1: { dur: 0, hint: 'Засунь ящик на жовту плиту — ворота відчиняться', rows: ['...........g.....', '...........g.....', '...........g.....', '...o.....p.g.....', '...........g.....', '...........g.....', '...........g.....'] },
  crate2: { dur: 0, hint: 'Ящик можна штовхати й угору-вниз. Стань з іншого боку', rows: ['...........g.....', '...o.......g.....', '...........g.....', '...........g.....', '.........p.g.....', '...........g.....', '...........g.....'] },
  two1: { dur: 0, hint: 'Обидві плити мають бути натиснуті ящиками', rows: ['...........g.....', '...o.....p.g.....', '...........g.....', '...........g.....', '...........g.....', '...o.....p.g.....', '...........g.....'] },
  lava1: { dur: 0, hint: 'Батут зі стрілкою кидає на 4 клітинки', rows: ['....~~~..~~~.....', '....~~~..~~~.....', '...>~~~.>~~~.....', '...>~~~.>~~~.....', '...>~~~.>~~~.....', '....~~~..~~~.....', '....~~~..~~~.....'] },
  lever1: { dur: 0, hint: 'Важіль перемикає: стоїть або червоний бар’єр, або синій', rows: ['.....r.....u.....', '.....r.....u.....', '.....r.....u.....', '..L..r..L..u.....', '.....r.....u.....', '.....r.....u.....', '.....r.....u.....'] },
  timer1: { dur: 7, hint: 'Плита ⏱ відчиняє ворота на кілька секунд. Біжи!', rows: ['.............h...', '.t...........h...', '.......K.....h...', '.............h...', '.......K.....h...', '.............h...', '.............h...'] },
  crate3: { dur: 0, hint: 'Стіна заважає. Обведи ящик навколо неї', rows: ['...........g.....', '...........g.....', '......#....g.....', '..o...#..p.g.....', '......#....g.....', '...........g.....', '...........g.....'] },
  lava2: { dur: 0, hint: 'Острівець, потім ще один батут. Шукай, куди стрибати далі', rows: ['....~~~~~~~~~~~..', '....~~~..~~~~~~..', '...>~~~..~~~~~~..', '....~~~..~~~~~~..', '....~~~..~~~~~~..', '....~~~..~~~~~~..', '....~~~.>~~~.....'] },
  two2: { dur: 0, hint: 'Плити в кутках. Ящики треба вести в обхід стін', rows: ['........p..g.....', '...........g.....', '....o.#....g.....', '...........g.....', '....o.#....g.....', '...........g.....', '........p..g.....'] },
  lever2: { dur: 0, hint: 'Три бар’єри — три важелі. Кожен крок перемикає все', rows: ['..L.r....u...r...', '....r....u...r...', '....r....u...r...', '....r....u...r...', '....r....u...r...', '....r....u...r...', '....r..L.u.L.r...'] },
  timer2: { dur: 7, hint: 'Плита ⏱, а потім лабіринт. Запам’ятай шлях до того, як бігти', rows: ['......#......h...', '.t....#..#...h...', '......#..#...h...', '......#..#...h...', '......#..#...h...', '.........#...h...', '......#......h...'] },
  mix1: { dur: 4, hint: 'Спершу ящик на плиту, потім таймер. Часу мало!', rows: ['.......g......h..', '..o....g......h..', '.......g......h..', '.....p.g......h..', '.......g......h..', '.......g.t....h..', '.......g......h..'] },
  crate4: { dur: 0, hint: 'Ящик застряг у кутку? Тисни «Ящики назад»', rows: ['......#....g.....', '......#....g.....', '..o...#....g.....', '......#..p.g.....', '...........g.....', '....##.....g.....', '...........g.....'] },
  lava3: { dur: 0, hint: 'Три стрибки: вперед, униз і знову вперед', rows: ['..>~~~..~~~~~~~~~', '...~~~.v~~~~~~~~~', '...~~~~~~~~~~~~~.', '...~~~~~~~~~.....', '...~~~~~~~~~.....', '...~~~...~~~.....', '...~~~..>~~~.....'] },
  mix2: { dur: 0, hint: 'Стрибни на острів і знайди там важіль', rows: ['....~~~..r.......', '....~~~..r.......', '...>~~~..r.......', '....~~~L.r.......', '....~~~..r.......', '....~~~..r.......', '....~~~..r.......'] },
  lever3: { dur: 0, hint: 'Важелі по різні боки. Подумай, з якого почати', rows: ['...r....#...u....', '...r....#...u....', '...r.L..#.L.u....', '...r....r...u....', 'L..r....#...u....', '...r....#...u....', '...r....#...u....'] },
  timer3: { dur: 5, hint: 'Таймер за бар’єром. Спершу важіль, потім біжи', rows: ['...r.....#...h...', '...r.t...#...h...', '...r.....#...h...', 'L..r.........h...', '...r.....#...h...', '...r.....#...h...', '...r.....#...h...'] },
  two3: { dur: 0, hint: 'Два ящики й вузький прохід. Не загороди собі шлях', rows: ['...#.......g.....', '...#..o..p.g.....', '...#.......g.....', '......##...g.....', '...#.......g.....', '...#..o..p.g.....', '...#.......g.....'] },
  mix3: { dur: 3, hint: 'Ящики, важіль і таймер. По черзі!', rows: ['......g...r...h..', '.o....g...r...h..', '......g...r...h..', '....p.g.L.r.t.h..', '......g...r...h..', '.o..p.g...r...h..', '......g...r...h..'] },
  mix4: { dur: 3, hint: 'Фінальна головоломка: ящик, батут і таймер', rows: ['....#.g..~~~..h..', '..o.#.g..~~~..h..', '....#.g.>~~~..h..', '......g..~~~t.h..', '....#.g..~~~..h..', '..p.#.g..~~~..h..', '....#.g..~~~..h..'] },
};
const WORLD_PZ_LADDER = ['crate1', 'crate2', 'two1', 'lava1', 'lever1', 'timer1', 'crate3', 'lava2', 'two2', 'lever2', 'timer2', 'mix1', 'crate4', 'lava3', 'mix2', 'lever3', 'timer3', 'two3', 'mix3', 'mix4'];
/* ---- сторінки журналу Творця: по одній у кожному розділі ---- */
const WORLD_NOTES = {
  bin: 'Журнал, день 1. Сьогодні я зробив першого бійця. Назвав його Нулем. Він сміється з кожного мого жарту. — Б.',
  forest: 'Журнал, день 12. Ми з Нулем пройшли ліс тисячу разів. Він питає, чому дерева сірі. Я кажу: ще не встиг домалювати. — Б.',
  forge: 'Журнал, день 40. Зробив Коваля, щоб кував зброю. Він спитав, чи можна кувати друзів. Я не знав, що відповісти. — Б.',
  desert: 'Журнал, день 90. Баги розмножуються швидше, ніж я їх ловлю. Я не сплю третю ніч. Нуль каже: «Відпочинь». Не можу. — Б.',
  snow: 'Журнал, день 120. ПРИЙШЛИ ГРАВЦІ! Сотні! Сервер ледве тримає. Я ще ніколи не був такий щасливий. — Б.',
  sea: 'Журнал, день 200. Гравців стає менше. Кожен вихід із гри — як двері, що грюкнули. Я боюся тиші. — Б.',
  bots: 'Журнал, день 230. Я зробив ботів, схожих на Нуля. Щоб арена ніколи не була порожньою. Ніколи. — Б.',
  shep: 'Журнал, день 231. Нуль спитав: «Навіщо ми б’ємося, якщо ніхто не дивиться?» Я не знав відповіді. Я натиснув «видалити». — Б.',
  palace: 'Журнал, день 232. Я вирізав із себе все добре й сховав за стіною полігону. Нехай шепоче. Я не слухатиму. — Б.',
  core: 'Останній запис. Якщо хтось це читає — значить, Нуль повернувся. Пробач мені. Я просто не хотів залишитися сам. — Боб',
};
/* ---- шепіт у кімнатах ---- */
const WORLD_WHISPER = {
  bin: ['…тут так тихо…', '…хтось кличе тебе на ім’я, яке ти забув…', '…не всі, хто тут лежить, були поганими…'],
  forest: ['…листя шепоче: «ще раз, ще раз»…', '…за деревом хтось стоїть. Ні, здалося…', '…колись тут бігали двоє…'],
  forge: ['…молот стукає сам по собі…', '…пахне гарячим залізом і пиріжками…', '…Коваль щось приховує…'],
  desert: ['…пісок пам’ятає кожен крок…', '…вода тут — лише малюнок…', '…ПОМИЛКА… ПОМИЛКА…'],
  snow: ['…холодно. Як у забутому збереженні…', '…сніжинки складаються в чиєсь ім’я…', '…«ти мій перший друг»…'],
  sea: ['…з’єднання… втрачено…', '…під водою хтось чекає вже сто років…', '…хвилі повторюють «не йди»…'],
  bots: ['…ЩЕ ОДИН БІЙ…', '…у них твоє обличчя…', '…ніхто не пам’ятає, навіщо почалася ця війна…'],
  shep: ['…шшш…', '…ти близько…', '…не довіряй тим, хто боїться…'],
  palace: ['…рядки коду дивляться на тебе…', '…// TODO: пробачити…', '…доступ майже відкрито…'],
  core: ['…ти дійшов…', '…він чекає…', '…вибір за тобою…'],
};
/* ---- мешканці побічних кімнат і їхні прохання ---- */
const NPC_LOOK = (o) => Object.assign({ type: 'gen' }, o);
const WORLD_SIDE = {
  bin: { npc: 'Кнопка «Вийти»', look: NPC_LOOK({ body: '#d8303c', skin: '#ff7a8a', hat: 0, wp: 0, mask: '#ffffff' }), item: 'Літери «ВИЙТИ»', ie: '🔤',
    hi: ['Ой! Не дивись так. Я — кнопка «Вийти». Мене видалили найпершою.', 'Він казав: «З моєї гри ніхто не піде». А я ж просто кнопка…', 'Я загубила свої літери десь у сусідніх кімнатах. Без них я просто червоний квадрат.'],
    wait: 'Літери… Ти їх ще не знайшов? Вони світяться, як вивіска.', give: 'В-И-Й-Т-И! Я знову щось значу! Тримай, це все, що в мене є.', keep: 'Ти… залишаєш їх собі? Мабуть, тобі теж хочеться кудись вийти.', after: 'Коли все скінчиться, я відпущу кожного, хто захоче піти. Обіцяю.', gain: { pie: 1, bolts: 15 }, kgain: { bolts: 35 } },
  forest: { npc: 'Недомальований Зайчик', look: NPC_LOOK({ body: '#bdbdbd', skin: '#ffffff', hair: '#bdbdbd', hs: 3, wp: 0 }), item: 'Піксельна морквина', ie: '🥕',
    hi: ['Т-ти не видалиш мене? Мене не домалювали: тільки вуха й страх.', 'Колись тут бігали двоє. Великий чорний і маленький, схожий на тебе. Вони сміялися.', 'Я загубив свою морквину. Без неї я забуваю, що я зайчик.'],
    wait: 'Морквина… Вона пахне зеленим кольором.', give: 'Хрум! Я згадав! Я — ЗАЙЧИК! Ось, я знайшов це під кущем.', keep: 'Тобі вона потрібніша?.. Добре. Я спробую не забути.', after: 'Той великий чорний… Він тоді гладив мене по вухах. Він не завжди був страшним.', gain: { can: 1, bolts: 10 }, kgain: { pie: 2 } },
  forge: { npc: 'Підмайстер Гайка', look: NPC_LOOK({ body: '#7a4a1a', skin: '#f2c49c', hat: 1, hatc: '#9aa6bb', wp: 4, wc: '#9aa6bb' }), item: 'Золотий ключ на 13', ie: '🔧',
    hi: ['Тсс! Я учень Коваля. Він останнім часом дивний. Шепочеться з кимось уночі.', 'Каже: «Якщо мене видалять — хто кормитиме тебе пиріжками?» Я не розумію, про що він.', 'Допоможи: я загубив золотий ключ на 13. Без нього Коваль мене вижене.'],
    wait: 'Ключ блищить, як сонце. Він десь у кімнатах поруч.', give: 'Мій ключ! Дякую! Слухай… будь обережний з Ковалем. Він боїться. А ті, хто бояться, роблять дурниці.', keep: 'Тобі потрібен ключ? Ну… мабуть, тобі видніше.', after: 'Пам’ятай: страх робить людей зрадниками.', gain: { parts: 1 }, kgain: { bolts: 40 } },
  desert: { npc: 'Мираж-Торговець', look: NPC_LOOK({ body: '#c98a3a', skin: '#ffe46b', hat: 4, hatc: '#c98a3a', wp: 0, belt: '#7a4a1a' }), item: 'Справжня вода', ie: '💧',
    hi: ['Я торгую тим, чого немає. Хочеш оазис? Його немає. Хочеш вихід? Його теж немає.', 'Але одну річ я шукаю насправді: краплю справжньої води. Не намальованої.', 'Кажуть, вона десь у дюнах поруч. Принеси — і я скажу тобі правду.'],
    wait: 'Не та вода, що на картинці. Справжня. Вона холодна навіть тут.', give: 'Справжня… Добре. Ось моя правда: Творець колись мав друга. Він його видалив. А потім видалив і себе доброго.', keep: 'Ти теж хочеш пити? Розумію. У пустелі всі такі.', after: 'Шукай сторінки журналу. Вони розкажуть більше, ніж я.', gain: { pie: 1, can: 1 }, kgain: { can: 2 } },
  snow: { npc: 'Сніговик-Сейв', look: NPC_LOOK({ body: '#e0f4ff', skin: '#ffffff', hat: 3, hatc: '#38b6ff', wp: 0, mask: '#ff8a1a' }), item: 'Стара дискета', ie: '💾',
    hi: ['Я — сніговик-збереження. У мені лежать сейви всіх гравців. Майже всіх.', 'Один сейв загубився. Найперший. На ньому написано «Нуль».', 'Знайди дискету. Я хочу, щоб усі збереження були разом.'],
    wait: 'Дискета синя, як лід. Вона десь поруч.', give: 'Сейв «Нуль»… Стривай. Тут написано, що Нуль — не гравець. Нуль — боєць. Перший. Хто ж ти такий?..', keep: 'Тримай при собі. Може, це твій власний сейв.', after: 'Холодно… але тепер повний набір. Дякую, мандрівнику.', gain: { parts: 1, bolts: 10 }, kgain: { bolts: 45 } },
  sea: { npc: 'Рибка-Пакет', look: NPC_LOOK({ body: '#38b6ff', skin: '#9fe0ff', hair: '#1a7ad8', hs: 2, wp: 0 }), item: 'Втрачений пакет', ie: '📶',
    hi: ['Буль! Я рибка-пакет даних. Я несу повідомлення від гравців.', 'Один пакет загубився. У ньому слова від першого гравця для Творця.', 'Знайди його — і я донесу. Хоч і з запізненням у сто років.'],
    wait: 'Пакет блимає зеленим. Пінг… пінг…', give: 'Знайшла! Тут написано: «Дякую за гру. Я ще повернуся». Він повернувся, ти знаєш? Він… ти.', keep: 'Ти хочеш прочитати сам? Ну… це не дуже чесно. Але гаразд.', after: 'Пінг стабільний. Повідомлення доставлено.', gain: { pie: 1, bolts: 20 }, kgain: { can: 1, bolts: 20 } },
  bots: { npc: 'Бот №47', look: () => Object.assign({}, lookOf('klepka', 'base'), { body: '#9aa6bb' }), item: 'Кабель вимкнення', ie: '🔌',
    hi: ['ПРИВІТ. Я бот №47. Я… не хочу битися. Це помилка?', 'Усі навколо б’ються вічно. Я сховався тут. Мені соромно.', 'Знайди кабель вимкнення. Я хочу нарешті поспати.'],
    wait: 'КАБЕЛЬ. ЧЕРВОНИЙ. БУДЬ ЛАСКА.', give: 'Дякую. Нарешті тиша. Перед сном скажу: ти схожий на нас. Але ти питаєш «навіщо». Ми — ні.', keep: 'Тоді я… ще трохи посиджу тут. Не кажи нікому.', after: 'Zzz…', gain: { parts: 1, pie: 1 }, kgain: { bolts: 50 } },
  shep: { npc: 'Відлуння гравця', look: NPC_LOOK({ body: '#3a1a4a', skin: '#b45cff', hair: '#22102e', hs: 1, wp: 2, wc: '#ffffff' }), item: 'Старий джойстик', ie: '🎮',
    hi: ['Я — відлуння. Колись я був гравцем. Першим. Тепер від мене лишився лише звук.', 'Я грав тут із Нулем. З тобою. Ти пам’ятаєш?', 'Знайди мій джойстик. Я хочу зіграти останній бій — і піти спокійно.'],
    wait: 'Джойстик… Кнопки стерті від тисячі боїв.', give: 'Так… Ще один бій, Нулю. Ти виграв. Як завжди. Дякую… прощавай.', keep: 'Ти лишаєш його собі? Тоді грай за нас обох.', after: '…', gain: { parts: 1, can: 1 }, kgain: { parts: 1 } },
  palace: { npc: 'Бібліотекар Коментар', look: NPC_LOOK({ body: '#16205a', skin: '#7ff0ff', hat: 2, hatc: '#7ff0ff', wp: 0, cape: '#2a8ab0' }), item: 'Рядок // TODO', ie: '📜',
    hi: ['// Привіт. Я — коментар у коді. Мене ніхто не читає.', '// Один рядок втік. У ньому написано, що Творець хотів зробити наостанок.', '// Знайди його. Він десь між стінами коду.'],
    wait: '// Рядок починається з двох скісних рисок.', give: '// TODO: пробачити Нуля. І попросити пробачення. — Ось що він хотів. Але так і не зробив.', keep: '// Залишаєш собі? Тоді виконай цей TODO сам.', after: '// Кінець файлу.', gain: { pie: 2, can: 1 }, kgain: { bolts: 60 } },
  core: { npc: 'Маленький Боб', look: NPC_LOOK({ body: '#1a1a1a', skin: '#3a3a3a', hair: '#000000', hs: 2, wp: 0, mask: '#ffffff' }), item: 'Іграшковий бот', ie: '🧸',
    hi: ['Привіт… Я — спогад. Яким Боб був, коли тільки почав робити ігри.', 'Я мріяв, що в мою гру гратимуть друзі. Що мені ніколи не буде самотньо.', 'Я загубив свою першу іграшку. Іграшкового бота. З нього все почалося.'],
    wait: 'Він маленький і трохи поламаний. Як я.', give: 'Ти знайшов його! Віддай йому… великому мені. Може, він згадає, навіщо все почав.', keep: 'Добре… Може, тобі він потрібніший.', after: 'Будь із ним добрим. Він дуже боїться.', gain: { pie: 2, can: 2 }, kgain: { bolts: 30 } },
};
function worldPlace(g, kind, x0, mid, grp) {
  const set = (dx, dy, c) => { g[mid + dy][x0 + dx] = c; };
  const col = (dx, c) => { for (let dy = -3; dy <= 3; dy++) set(dx, dy, c); };
  if (kind === 'crate') { col(12, 'g'); set(9, 1, 'p'); set(3, 1, 'o'); }
  else if (kind === 'two') { col(12, 'g'); set(9, -2, 'p'); set(9, 2, 'p'); set(3, -2, 'o'); set(3, 2, 'o'); }
  else if (kind === 'lava') { for (const dx of [4, 5, 6, 9, 10, 11]) col(dx, '~'); for (const dy of [-1, 0, 1]) { set(3, dy, '>'); set(8, dy, '>'); } }
  else if (kind === 'lever') { col(5, 'r'); col(11, 'u'); set(2, 0, 'L'); set(8, 0, 'L'); }
  else if (kind === 'timer') { col(13, 'h'); set(1, -2, 't'); set(7, -1, 'K'); set(7, 1, 'K'); }
  return { kind, grp, x0, mid };
}
/* ---- генерація мапи з кімнат ---- */
const WCW = 21, WCH = 13, WROWS = 3;
function worldMap(W) {
  const rnd = mulberry(hashStr('rooms' + W.ch)), ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  let off = 0; for (const w of WORLDS) { if (w.ch >= W.ch) break; off += WORLD_PZN[w.bg] || 1; }
  const kinds = WORLD_PZ_LADDER.slice(off, off + (WORLD_PZN[W.bg] || 1)); if (!kinds.length) kinds.push(WORLD_PZ_LADDER[WORLD_PZ_LADDER.length - 1]);
  /* головний шлях */
  const seq = [{ t: 'start' }];
  W.pois.forEach((idx, i) => {
    seq.push({ t: i % 2 === 0 || W.ch < 2 ? 'hall' : 'trap' });
    if (kinds.length) seq.push({ t: 'puzzle', pz: kinds.shift() }); else seq.push({ t: rnd() < 0.5 ? 'hall' : 'trap' });
    if (W.ch >= 3 && rnd() < 0.5) seq.push({ t: 'hall' });
    seq.push({ t: 'poi', idx });
  });
  while (kinds.length) { const lp = seq.map((r) => r.t).lastIndexOf('poi'); seq.splice(Math.max(1, lp), 0, { t: 'puzzle', pz: kinds.shift() }); }
  const last = !WORLDS.some((w) => w.ch > W.ch && (w.ch > 100) === (W.ch > 100));
  if (!last) seq.push({ t: 'trap' }, { t: 'hall' });
  /* короткі розділи доповнюємо залами й пастками, щоб було що досліджувати */
  const lastPoi = seq.map((r) => r.t).lastIndexOf('poi');
  while (seq.length < 12) { const at = 1 + Math.floor(rnd() * Math.max(1, lastPoi)); seq.splice(at, 0, { t: rnd() < 0.65 ? 'hall' : 'trap' }); }
  for (let i = 1; i < seq.length; i++) if (seq[i].t === 'trap' && seq[i - 1].t === 'trap') seq[i].t = 'hall';
  seq.push({ t: 'exit' });
  const cells = {}, K = (x, y) => x + ',' + y; let cx = 0, cy = 1; const rooms = [];
  seq.forEach((r, i) => {
    if (i > 0) {
      const prev = rooms[i - 1]; let dir = 'R';
      if (r.t !== 'puzzle' && prev.t !== 'puzzle' && rnd() < 0.5) { const o = []; if (cy > 0 && !cells[K(cx, cy - 1)]) o.push('U'); if (cy < WROWS - 1 && !cells[K(cx, cy + 1)]) o.push('D'); if (o.length) dir = o[Math.floor(rnd() * o.length)]; }
      if (dir === 'R') cx++; else if (dir === 'U') cy--; else cy++;
      r.inDir = dir; prev.outDir = dir; r.from = prev;
    }
    r.cx = cx; r.cy = cy; r.ord = i; r.main = true; if (r.t === 'poi') r.idx = r.idx; cells[K(cx, cy)] = r; rooms.push(r);
  });
  /* побічні кімнати */
  const sideKinds = ['npc', 'note', 'item', 'chest', 'chest'];
  const hosts = rooms.filter((r) => r.t !== 'puzzle' && r.t !== 'exit');
  for (let tries = 0; tries < 80 && sideKinds.length; tries++) {
    const h = hosts[Math.floor(rnd() * hosts.length)]; const o = [];
    if (h.cy > 0 && !cells[K(h.cx, h.cy - 1)]) o.push([0, -1, 'U']); if (h.cy < WROWS - 1 && !cells[K(h.cx, h.cy + 1)]) o.push([0, 1, 'D']);
    if (!o.length) continue;
    const [dx, dy, dir] = o[Math.floor(rnd() * o.length)];
    const t = sideKinds.shift();
    const r = { t, cx: h.cx + dx, cy: h.cy + dy, ord: h.ord, main: false, host: h, inDir: dir };
    cells[K(r.cx, r.cy)] = r; rooms.push(r);
  }
  const cols = Math.max(...rooms.map((r) => r.cx)) + 1;
  const L = cols * WCW + 2, H = WROWS * WCH + 2;
  const g = []; for (let y = 0; y < H; y++) g.push(new Array(L).fill('#'));
  /* розміри кімнат */
  for (const r of rooms) {
    const bx = 1 + r.cx * WCW, by = 1 + r.cy * WCH; r.ccx = bx + 10; r.mid = by + 6;
    if (r.t === 'puzzle') { r.w = 17; r.h = 7; }
    else if (r.t === 'start' || r.t === 'exit' || r.t === 'poi') { r.w = r.t === 'poi' ? 15 : 13; r.h = 9; }
    else if (r.t === 'trap') { r.w = 15; r.h = 9; }
    else if (!r.main) { r.w = 11; r.h = 7; }
    else { r.w = [11, 13, 15, 17][ri(0, 3)]; r.h = rnd() < 0.5 ? 7 : 9; }
    r.rx = r.ccx - (r.w - 1) / 2; r.ry = r.mid - (r.h - 1) / 2;
    for (let y = r.ry; y < r.ry + r.h; y++) for (let x = r.rx; x < r.rx + r.w; x++) g[y][x] = '.';
    r.doors = [];
  }
  /* коридори між кімнатами */
  const link = (a, b, dir) => {
    const door = { a, b, tilesA: [], tilesB: [] };
    if (dir === 'R') { const x0 = a.rx + a.w, x1 = b.rx - 1; for (let x = x0; x <= x1; x++) for (let y = a.mid - 1; y <= a.mid + 1; y++) { g[y][x] = '.'; if (x === x0) door.tilesA.push({ x, y }); if (x === x1) door.tilesB.push({ x, y }); } }
    else { const top = dir === 'D' ? a : b, bot = dir === 'D' ? b : a, y0 = top.ry + top.h, y1 = bot.ry - 1; for (let y = y0; y <= y1; y++) for (let x = a.ccx - 1; x <= a.ccx + 1; x++) { g[y][x] = '.'; const nearA = dir === 'D' ? y === y0 : y === y1, nearB = dir === 'D' ? y === y1 : y === y0; if (nearA) door.tilesA.push({ x, y }); if (nearB) door.tilesB.push({ x, y }); } }
    a.doors.push(door.tilesA); b.doors.push(door.tilesB); return door;
  };
  for (const r of rooms) { if (r.main && r.from) r.inDoor = link(r.from, r, r.inDir); if (!r.main) r.inDoor = link(r.host, r, r.inDir); }
  /* вміст кімнат: середній «хрест» лишаємо вільним, щоб від дверей до дверей завжди був прохід */
  const free = (r, x, y) => Math.abs(y - r.mid) > 1 && Math.abs(x - r.ccx) > 1 && x > r.rx && x < r.rx + r.w - 1 && y > r.ry && y < r.ry + r.h - 1;
  const spots = (r) => { const o = []; for (let y = r.ry + 1; y < r.ry + r.h - 1; y++) for (let x = r.rx + 1; x < r.rx + r.w - 1; x++) if (free(r, x, y) && g[y][x] === '.') o.push([x, y]); return o; };
  const scatter = (r, n, c) => { const s = spots(r); for (let i = 0; i < n && s.length; i++) { const [x, y] = s.splice(Math.floor(rnd() * s.length), 1)[0]; g[y][x] = c; } };
  const deco = { forest: 'b', bin: '#', forge: '~', desert: '#', snow: '~', sea: '~', bots: '#', shep: '#', palace: '#', core: '#' }[W.bg] || '#';
  const placed = [], things = [], signs = [];
  let grp = 0;
  for (const r of rooms) {
    if (r.t === 'puzzle') { const P = WORLD_PZT[r.pz]; P.rows.forEach((row, dy) => row.split('').forEach((c, dx) => { g[r.ry + dy][r.rx + dx] = c; })); placed.push({ kind: r.pz, grp: ++grp, x0: r.rx, mid: r.mid, room: r, dur: P.dur }); r.grp = grp; r.crates = P.rows.join('').includes('o'); continue; }
    if (r.t === 'hall') {
      const style = ri(0, 4);
      if (style === 0) { for (let y = r.ry + 1; y < r.ry + r.h - 1; y += 2) for (let x = r.rx + 2; x < r.rx + r.w - 2; x += 3) if (free(r, x, y)) g[y][x] = '#'; }
      else if (style === 1) scatter(r, Math.floor(r.w * r.h / 6), deco === '#' ? 'b' : deco);
      else if (style === 2) { scatter(r, 6, 'K'); scatter(r, 1, 'H'); }
      else if (style === 3) { scatter(r, 3, 'B'); scatter(r, 4, deco); }
      else { scatter(r, 5, '#'); scatter(r, 1, 'V'); }
      if (rnd() < 0.7) scatter(r, ri(1, 2), rnd() < 0.6 ? 'M' : 'T');
      if (rnd() < 0.5) { const s = spots(r); if (s.length) { const [x, y] = s[Math.floor(rnd() * s.length)]; signs.push({ x, y, txt: WORLD_SIGNS[Math.floor(rnd() * WORLD_SIGNS.length)] }); } }
    }
    if (r.t === 'trap') { for (const [dx, dy] of [[-4, -2], [4, -2], [-4, 2], [4, 2]]) g[r.mid + dy][r.ccx + dx] = '#'; scatter(r, 1, 'H'); }
    if (r.t === 'start') g[r.mid][r.rx + 1] = '1';
    if (!r.main) things.push({ k: r.t, x: r.ccx, y: r.mid, room: r, id: r.t + rooms.indexOf(r) });
  }
  /* меблі вздовж стін кімнат */
  const FURN = { bin: ['🗑️', '📦', '🪑', '🖥️', '🧺'], forest: ['🪵', '🍄', '🪨', '🌲', '🪺'], forge: ['🛢️', '🧱', '🪵', '⚒️', '🪣'], desert: ['🌵', '🏺', '🪨', '🦴', '🛢️'], snow: ['⛄', '🧊', '🎄', '🛷', '📦'], sea: ['🐚', '⚓', '🪸', '🛟', '🦀'], bots: ['🖥️', '🔋', '⚙️', '📦', '🛢️'], shep: ['🕯️', '🪞', '🛏️', '🧸', '🪑'], palace: ['📚', '🗄️', '🪑', '🖥️', '🕰️'], core: ['🕯️', '🪞', '📺', '🧸', '🗄️'] }[W.bg] || ['📦', '🪑'];
  const HOME = ['🛏️', '🪑', '🪴', '🕯️', '🗄️', '🧸', '🖼️', '📚'];
  const furn = [];
  for (const r of rooms) {
    if (r.t === 'puzzle' || r.t === 'exit') continue;
    const set = !r.main && r.t === 'npc' ? HOME : FURN, n = !r.main ? ri(3, 5) : ri(2, 5), edge = [];
    for (let y = r.ry; y < r.ry + r.h; y++) for (let x = r.rx; x < r.rx + r.w; x++) {
      const onEdge = x === r.rx || x === r.rx + r.w - 1 || y === r.ry || y === r.ry + r.h - 1;
      if (!onEdge || Math.abs(y - r.mid) <= 1 || Math.abs(x - r.ccx) <= 1 || g[y][x] !== '.') continue;
      if (r.t === 'start' && Math.abs(x - (r.rx + 3)) <= 1 && y <= r.ry + 2) continue;
      edge.push([x, y]);
    }
    for (let i = 0; i < n && edge.length; i++) { const [x, y] = edge.splice(Math.floor(rnd() * edge.length), 1)[0]; g[y][x] = '#'; furn.push({ x, y, e: set[Math.floor(rnd() * set.length)] }); }
  }
  /* предмет завдання не кладемо раніше за мешканця: якщо так вийшло — міняємо місцями */
  const tn = things.find((t) => t.k === 'npc'), ti = things.find((t) => t.k === 'item');
  if (tn && ti && ti.room.ord < tn.room.ord) { tn.k = 'item'; ti.k = 'npc'; }
  const poiRooms = rooms.filter((r) => r.t === 'poi');
  const pois = poiRooms.map((r) => ({ idx: r.idx, x: r.ccx, y: r.mid, kind: STORY[r.idx].t, id: STORY[r.idx].id, room: r }));
  /* ворота: вихід із кімнати з ворогом відчиняється, коли його пройдено */
  const gates = poiRooms.map((r) => { const nx = rooms.find((q) => q.main && q.from === r); return nx && nx.inDoor ? nx.inDoor.tilesA : []; });
  const ex = rooms.find((r) => r.t === 'exit'), st = rooms.find((r) => r.t === 'start');
  const exit = { x: ex.ccx, y: ex.mid };
  const shop = { x: st.rx + 3, y: st.ry + 1 };
  return { rows: g.map((r) => r.join('')), pois, exit, gates, shop, signs, pz: placed, rooms, things, furn, w: L, h: H };
}
function worldRoomAt(M, x, y) { for (const r of M.rooms) if (x >= r.rx && x < r.rx + r.w && y >= r.ry && y < r.ry + r.h) return r; return null; }
/* ---- керування сценарієм ---- */
const _stNextWD = stNext;
stNext = function () {
  const W = worldAt(ST.step);
  if (W) {
    /* на початку розділу вступна розмова йде одразу, а не біля першого ворога */
    if (ST.target == null && ST.step === W.title + 1 && W.pois.length && W.pois[0] > W.title + 1 && !ST.introDone) { ST.introDone = W.title; ST.target = W.pois[0] - 1; }
    /* в останньому розділі після фінального бою одразу йде кінцівка */
    if (!ST.inWorld && W.pois.length && W.pois.every((i) => i < ST.step) && !WORLDS.some((w) => w.ch > W.ch && (w.ch > 100) === (W.ch > 100))) return _stNextWD();
    if (ST.target == null || ST.step > ST.target) { ST.target = null; if (!ST.inWorld) worldStart(W); return; }
  }
  return _stNextWD();
};
function worldStart(W) {
  const sv = stSave(), M = worldMap(W);
  MAPS.storyworld = { mode: 'training', name: '', theme: WORLD_THEME[W.bg] || 'st_core', full: M.rows.map((r) => r.replace(/[opgthLru^v<>]/g, (c) => (c === 'g' || c === 'h' || c === 'r' || c === 'o' ? '#' : '.'))) };
  ST.inWorld = true; ST.fighting = true; ST.el.style.display = 'none'; ST.ui.innerHTML = ''; ST.scene = null;
  sv.pos = ST.step; saveSoon();
  ST.wd = { W, M };
  G = null;
  const lvl = clamp(1 + sv.gun * 2, 1, MAX_LVL);
  startMatch({ modeId: 'training', mapId: 'storyworld', brawler: 'klepka', skin: 'base', level: lvl, gad: sv.gun >= 2, star: sv.gun >= 3, hyp: sv.gun >= 4, friends: [], skill: 0.5, ranked: false, customMap: true, storyWorld: true });
  resetInput(); UI.enterBattle(); Sound.stopMusic(); Sound.startMusic('lobby');
  setTimeout(() => { if (G && G.storyWorld) { G.banner = null; setBanner(stTxt(STORY[W.title].text), 'info', 1.8); } }, 40);
}
function worldAllowedOrd() { const nx = worldNext(); return nx ? nx.room.ord : 1e9; }
const _startMatchWD = startMatch;
startMatch = function (cfg) {
  const r = _startMatchWD(cfg);
  if (!cfg || !cfg.storyWorld || !G) return r;
  const D = ST.wd, sv = stSave(), M = D.M, ch = D.W.ch;
  G.custom = false; G.storyWorld = D; G.horror = null; G.fighters = G.fighters.filter((f) => !f.horror);
  D.visited = {}; D.flagK = (s) => 'w' + ch + '_' + s;
  const p = G.player; p.name = stTxt('{name}');
  /* збережене місце беремо, лише якщо воно з цієї ж версії мапи й не за зачиненими дверима */
  const allow = worldAllowedOrd();
  const rm = sv.wpx ? worldRoomAt(M, Math.floor(sv.wpx), Math.floor(sv.wpy)) : null;
  if (sv.wch === ch && sv.wver === 3 && rm && rm.ord <= allow && tileAt(sv.wpx, sv.wpy) === T_FLOOR) { p.x = sv.wpx; p.y = sv.wpy; unstick(p); }
  else { const done = M.pois.filter((P) => P.idx < ST.step).pop(); if (done) { p.x = done.x + 0.5; p.y = done.y + 2.5; unstick(p); } }
  /* ніколи не з’являємося в стіні чи у воді */
  if (tileAt(p.x, p.y) !== T_FLOOR || !worldRoomAt(M, Math.floor(p.x), Math.floor(p.y))) { const st = M.rooms.find((q) => q.t === 'start'); p.x = st.rx + 1.5; p.y = st.mid + 0.5; }
  unstick(p);
  G.cam.x = p.x; G.cam.y = p.y;
  /* постаті: вороги на точках, Коваль, торговець, мешканці */
  const fig = (def, name, x, y, team, look, tag) => { const f = makeFighter(def, { name, level: 1, team, x: x + 0.5, y: y + 0.5, dummy: { kind: 'static' } }); if (look) f.look = look; f.invuln = 1e9; f.maxHp = f.hp = 1e9; Object.assign(f, tag); G.fighters.push(f); return f; };
  for (const P of M.pois) {
    if (P.idx < ST.step) continue;
    if (P.kind === 'fight') { const E = FOES[P.id]; const def = stDefOf((ST_FOE[P.id] || {}).base || 'klepka'); fig(def, stTxt(E.name), P.x, P.y, 1, E.draw === 'bob' ? lookOf('bob', 'base') : E.look ? E.look() : null, { worldFig: P }); }
    if (P.kind === 'forge') fig(DUMMY_DEF, stTxt('Коваль Цвях'), P.x, P.y, 0, ST_WHO.smith.look(), { worldFig: P });
  }
  fig(DUMMY_DEF, stTxt('Мурчик-торговець'), M.shop.x, M.shop.y, 0, lookOf(BR.kotyk ? 'kotyk' : 'klepka', 'base'), { shopFig: true });
  const side = WORLD_SIDE[D.W.bg];
  for (const T of M.things) if (T.k === 'npc' && side) { const lk = typeof side.look === 'function' ? side.look() : side.look; T.fig = fig(DUMMY_DEF, stTxt(side.npc), T.x, T.y, 0, lk, { npcFig: true }); }
  for (const f of G.fighters) { f.vis = new Array(G.teams.length).fill(true); if (f.dummy && !f.worldFig && !f.shopFig && !f.npcFig && f.team === 1) { f.maxHp = f.hp = 2000 + ch * 400; f.name = f.dummy.kind === 'shoot' ? stTxt('Вартовий') : stTxt('Бродяга'); f.wanderer = true; } }
  /* вбудовані головоломки */
  const Z = { embedded: true, blocks: [], plates: [], gates: [], tplates: [], tgates: [], levers: [], red: [], blue: [], dirs: [], exit: null, lever: 0, timer: 0, over: false, P: { name: '', hint: '' } };
  const grpAt = (x, y) => { const pz = M.pz.find((q) => x >= q.x0 && x <= q.x0 + 16 && Math.abs(y - q.mid) <= 3); return pz ? pz.grp : 0; };
  M.rows.forEach((row, y) => row.split('').forEach((c, x) => {
    const o = { x, y, grp: grpAt(x, y) };
    if (c === 'o') Z.blocks.push(Object.assign(o, { ox: x, oy: y, ax: x, ay: y, push: 0 }));
    else if (c === 'p') Z.plates.push(o); else if (c === 'g') Z.gates.push(o); else if (c === 't') Z.tplates.push(o); else if (c === 'h') Z.tgates.push(o);
    else if (c === 'L') Z.levers.push(Object.assign(o, { on: false })); else if (c === 'r') Z.red.push(o); else if (c === 'u') Z.blue.push(o);
    else if (PZ_DIR[c]) Z.dirs.push(Object.assign(o, { d: PZ_DIR[c], ch: c }));
  }));
  Z.lev = {}; Z.tdur = {}; for (const q of M.pz) if (q.dur) Z.tdur[q.grp] = q.dur;
  G.storyPzz = Z; pzApplyBarriers(Z);
  D.pzHint = {}; D.trap = null; D.room = null;
  worldGates();
  return r;
};
function worldNext() { const D = G && G.storyWorld; if (!D) return null; return D.M.pois.find((P) => P.idx >= ST.step) || null; }
function worldGates() {
  const D = G && G.storyWorld; if (!D) return;
  D.M.pois.forEach((P, i) => { const open = P.idx < ST.step; for (const o of D.M.gates[i]) { const k = o.y * G.w + o.x; const want = open ? T_FLOOR : T_WALL; if (G.tiles[k] !== want) { if (want === T_WALL && G.fighters.some((f) => !f.dead && Math.abs(f.x - (o.x + 0.5)) < 0.9 && Math.abs(f.y - (o.y + 0.5)) < 0.9)) continue; G.tiles[k] = want; G.mapVer++; } } });
}
/* двері кімнати-пастки */
function worldLock(r, on) {
  for (const list of r.doors) for (const o of list) { const k = o.y * G.w + o.x; if (on) { if (G.tiles[k] === T_WALL) continue; if (G.fighters.some((f) => !f.dead && Math.abs(f.x - (o.x + 0.5)) < 0.9 && Math.abs(f.y - (o.y + 0.5)) < 0.9)) continue; G.tiles[k] = T_WALL; G.mapVer++; } else if (G.tiles[k] === T_WALL) { G.tiles[k] = T_FLOOR; G.mapVer++; } }
  if (!on) worldGates();
}
function worldShadows(n, near, inRoom) {
  const D = G.storyWorld, p = G.player, pool = BRAWLERS.filter((b) => b.rarity !== 'ultra' && !b.story), out = [];
  for (let i = 0; i < n; i++) {
    let pt = null;
    for (let k = 0; k < 30 && !pt; k++) {
      let x, y; if (inRoom) { x = inRoom.rx + 1 + Math.random() * (inRoom.w - 2); y = inRoom.ry + 1 + Math.random() * (inRoom.h - 2); if (Math.hypot(x - p.x, y - p.y) < 3) continue; }
      else { const a = Math.random() * TAU, d = near + Math.random() * 2; x = p.x + Math.cos(a) * d; y = p.y + Math.sin(a) * d; }
      if (tileAt(x, y) === T_FLOOR) pt = { x, y };
    }
    if (!pt) continue;
    const f = makeFighter(pick(pool), { name: stTxt('Тінь'), level: clamp(D.W.ch, 1, MAX_LVL), team: 1, x: pt.x, y: pt.y, bot: true, skill: clamp(0.35 + D.W.ch * 0.03, 0.35, 0.7) });
    f.look = Object.assign({}, f.look, { skin: '#1a1a22', body: '#0a0a12' }); f.ambush = true; f.wanderer = true; f.maxHp = f.hp = Math.round(f.maxHp * 0.6); f.vis = new Array(G.teams.length).fill(true);
    G.fighters.push(f); burstFx(pt.x, pt.y, 16, '#000000', { smax: 3, life: 0.7 }); out.push(f);
  }
  return out;
}
/* ---- мир: підходиш до чогось — щось відбувається ---- */
const _stepWD = stepPlay;
stepPlay = function (dt) {
  _stepWD(dt);
  const D = G && G.storyWorld; if (!D || D.leaving || G.state !== 'play' || G.paused) return;
  const p = G.player; if (!p || p.dead) return;
  const M = D.M, sv = stSave();
  if (G.time - (p.lastHurt || -9) > 3) p.spawn = { x: p.x, y: p.y };
  for (const f of G.fighters) if (f.worldFig || f.shopFig || f.npcFig) { f.moveX = f.moveY = 0; f.facing = Math.atan2(p.y - f.y, p.x - f.x); }
  const nx = worldNext(), allow = worldAllowedOrd();
  const room = worldRoomAt(M, Math.floor(p.x), Math.floor(p.y));
  /* захист від пастки: якщо опинився за зачиненими дверима — повертаємо до того, що треба пройти */
  if (room && room.ord > allow && !p.leap && nx) { p.x = nx.x + 0.5; p.y = nx.y + 2.5; unstick(p); G.cam.x = p.x; G.cam.y = p.y; toast('Повертаю тебе до того, що треба пройти', ''); return; }
  /* нова кімната */
  if (room && room !== D.room) {
    D.room = room; const ri = M.rooms.indexOf(room);
    if (!D.visited[ri]) { D.visited[ri] = 1; const wl = WORLD_WHISPER[D.W.bg]; if (wl && Math.random() < 0.35) toast(stTxt(pick(wl)), ''); }
    if (room.t === 'puzzle' && !D.pzHint[room.grp]) { D.pzHint[room.grp] = 1; toast('🧩 ' + stTxt(WORLD_PZT[room.pz].hint) + (WORLD_PZT[room.pz].dur ? ' (⏱ ' + WORLD_PZT[room.pz].dur + ' с)' : ''), ''); }
  }
  /* кімната-пастка: двері зачиняються, поки не переможеш усіх */
  if (room && room.t === 'trap' && !D.trap && !sv.flags[D.flagK('trap' + room.ord)] && p.x > room.rx + 1.5 && p.x < room.rx + room.w - 1.5 && p.y > room.ry + 1.2 && p.y < room.ry + room.h - 1.2) {
    D.trap = { room, foes: worldShadows(3 + Math.floor(D.W.ch / 3), 0, room), wave: 1, waves: D.W.ch >= 5 ? 2 : 1 };
    worldLock(room, true); setBanner('ПАСТКА!', 'bad', 1.6); toast('🚪 ' + 'Двері зачинилися! Переможи всіх тіней', 'bad'); Sound.play('warn');
  }
  if (D.trap) {
    worldLock(D.trap.room, true);
    if (D.trap.foes.every((f) => f.dead)) {
      if (D.trap.wave < D.trap.waves) { D.trap.wave++; D.trap.foes = worldShadows(3 + Math.floor(D.W.ch / 3), 0, D.trap.room); setBanner('ЩЕ ХВИЛЯ!', 'bad', 1.4); }
      else { sv.flags[D.flagK('trap' + D.trap.room.ord)] = 1; const b = 15 + D.W.ch * 3; sv.bolts += b; saveSoon(); worldLock(D.trap.room, false); D.trap = null; setBanner('ДВЕРІ ВІДЧИНЕНО', 'good', 1.4); toast('+' + b + ' 🔩', 'good'); Sound.play('win'); }
    }
  }
  if (nx && Math.hypot(p.x - (nx.x + 0.5), p.y - (nx.y + 0.5)) < 1.4) { worldLeave(nx.idx); return; }
  if (!nx && Math.hypot(p.x - (M.exit.x + 0.5), p.y - (M.exit.y + 0.5)) < 1.1) { worldLeave(D.W.end); return; }
  /* торговець */
  const near = Math.hypot(p.x - (M.shop.x + 0.5), p.y - (M.shop.y + 0.5)) < 1.15;
  if (near && !D.shopNear) { D.shopNear = true; worldShop(); } else if (!near) D.shopNear = false;
  /* таблички */
  for (const sg of M.signs) { const n2 = Math.hypot(p.x - (sg.x + 0.5), p.y - (sg.y + 0.5)) < 1; if (n2 && !sg.near) toast('🪧 ' + stTxt(sg.txt), ''); sg.near = n2; }
  /* скрині, сторінки журналу, мешканці, предмети */
  for (const T of M.things) { const n2 = Math.hypot(p.x - (T.x + 0.5), p.y - (T.y + 0.5)) < 1.25; if (n2 && !T.near) { T.near = n2; worldThing(T); return; } T.near = n2; }
  /* засідки іноді трапляються й у коридорах */
  D.ambT = (D.ambT == null ? 70 + Math.random() * 40 : D.ambT) - dt;
  if (D.ambT <= 0 && !D.trap && !G.fighters.some((f) => f.ambush && !f.dead)) { D.ambT = 80 + Math.random() * 50; worldShadows(2 + Math.floor(D.W.ch / 4), 4); setBanner('ЗАСІДКА!', 'bad', 1.6); Sound.play('warn'); }
  D.hintT = (D.hintT || 0) - dt; if (D.hintT <= 0) { D.hintT = 0.4; worldHud(); }
};
/* ---- речі в побічних кімнатах ---- */
function worldGain(o) { const sv = stSave(), parts = []; if (o.bolts) { sv.bolts += o.bolts; parts.push('+' + o.bolts + ' 🔩'); } if (o.pie) { sv.pie += o.pie; parts.push('+' + o.pie + ' 🥧'); } if (o.can) { sv.can += o.can; parts.push('+' + o.can + ' 🥤'); } if (o.parts) { sv.parts += o.parts; parts.push('+' + o.parts + ' ⚙️'); } saveSoon(); return parts.join('  '); }
function worldTalk(title, lines, actions) {
  G.paused = true;
  ACT.wdResume = () => { closeModal(); if (G) G.paused = false; };
  openModal({ title, body: lines.map((l) => '<p>' + esc(stTxt(l)) + '</p>').join(''), onClose: () => { if (G) G.paused = false; }, actions: actions || [{ label: 'Далі', c: 'blue', act: 'wdResume' }] });
}
function worldThing(T) {
  const D = G.storyWorld, sv = stSave(), bg = D.W.bg, ch = D.W.ch, side = WORLD_SIDE[bg], fk = D.flagK(T.id);
  if (T.k === 'chest') {
    if (sv.flags[fk]) return; sv.flags[fk] = 1;
    const r = Math.random(), o = { bolts: 12 + Math.floor(Math.random() * 14) + ch * 2 }; if (r < 0.35) o.pie = 1; else if (r < 0.5) o.can = 1; else if (r < 0.62) o.parts = 1;
    Sound.play('reward'); burstFx(T.x + 0.5, T.y + 0.5, 18, '#ffe46b', { smax: 3, life: 0.6 }); toast('🧰 ' + 'Скриня!' + ' ' + worldGain(o), 'good'); return;
  }
  if (T.k === 'note') {
    const first = !sv.flags[fk]; if (first) { sv.flags[fk] = 1; sv.flags.notes = (sv.flags.notes || 0) + 1; saveSoon(); Sound.play('reward'); }
    worldTalk('📜 ' + 'Сторінка журналу' + ' ' + (sv.flags.notes || 0) + '/10', [WORLD_NOTES[bg] || '…']); return;
  }
  if (!side) return;
  const qk = 'q' + ch;
  if (T.k === 'item') {
    if (sv.flags[qk + 'i'] || sv.flags[qk] === 'give' || sv.flags[qk] === 'keep') return;
    sv.flags[qk + 'i'] = 1; saveSoon(); Sound.play('reward'); burstFx(T.x + 0.5, T.y + 0.5, 18, '#7ff0ff', { smax: 3, life: 0.6 });
    toast(side.ie + ' ' + 'Знайдено:' + ' ' + stTxt(side.item), 'good'); return;
  }
  if (T.k === 'npc') {
    const st = sv.flags[qk], ttl = side.ie + ' ' + stTxt(side.npc);
    if (st === 'give' || st === 'keep') { worldTalk(ttl, [st === 'give' ? side.after : side.keep]); return; }
    if (sv.flags[qk + 'i']) {
      ACT.wdQGive = () => { closeModal(); sv.flags[qk] = 'give'; sv.flags.kind = (sv.flags.kind || 0) + 1; const g = worldGain(side.gain); Sound.play('reward'); worldTalk(ttl, [side.give, g]); };
      ACT.wdQKeep = () => { closeModal(); sv.flags[qk] = 'keep'; sv.flags.selfish = (sv.flags.selfish || 0) + 1; const g = worldGain(side.kgain); worldTalk(ttl, [side.keep, g]); };
      worldTalk(ttl, [st ? side.wait : side.hi[0], '(' + 'У тебе є' + ' ' + side.ie + ' ' + stTxt(side.item) + '.)'], [{ label: '🤝 ' + 'Віддати', c: 'green', act: 'wdQGive' }, { label: '🎒 ' + 'Залишити собі', c: 'dark', act: 'wdQKeep' }]);
      return;
    }
    if (!st) { sv.flags[qk] = 'ask'; saveSoon(); worldTalk(ttl, side.hi.concat(['(' + 'Знайди' + ' ' + side.ie + ' ' + stTxt(side.item) + ' ' + 'в одній із бічних кімнат.)'])); return; }
    worldTalk(ttl, [side.wait]);
  }
}
function worldLeave(target) {
  const D = G.storyWorld, sv = stSave(), p = G.player, nx = worldNext();
  D.leaving = true; sv.wch = D.W.ch; sv.wver = 3;
  let ax = p.x, ay = p.y; if (nx) { const dx = p.x - (nx.x + 0.5), dy = p.y - (nx.y + 0.5), m = Math.hypot(dx, dy) || 1; ax = nx.x + 0.5 + dx / m * 2.4; ay = nx.y + 0.5 + dy / m * 2.4; if (tileAt(ax, ay) !== T_FLOOR) { ax = p.x; ay = p.y; } }
  sv.wpx = ax; sv.wpy = ay; saveSoon();
  ST.target = target; ST.inWorld = false; ST.fighting = false; G.paused = true;
  for (const id of ['wdInfo', 'wdReset']) { const el = document.getElementById(id); if (el) el.remove(); }
  ST.el.style.display = ''; Sound.stopMusic();
}
/* магазин Мурчика */
function worldShop() {
  const sv = stSave(); G.paused = true;
  const resume = () => { closeModal(); if (G) G.paused = false; };
  ACT.wdResume = resume;
  ACT.wdBuy = (k) => { if (k === 'pie' && sv.bolts >= 10) { sv.bolts -= 10; sv.pie++; } else if (k === 'can' && sv.bolts >= 25) { sv.bolts -= 25; sv.can++; } else if (k === 'part' && sv.bolts >= 60) { sv.bolts -= 60; sv.parts++; } else { toast('Не вистачає болтів 🔩', 'bad'); return; } Sound.play('coin'); saveSoon(); worldShop(); };
  openModal({ title: '🐱 ' + 'Мурчик-торговець', body: '<p>' + 'Мяу! Заходь, мандрівнику. Усе за болти 🔩.' + '</p><p class="muted">🔩 ' + sv.bolts + ' · 🥧 ' + sv.pie + ' · 🥤 ' + sv.can + ' · ⚙️ ' + sv.parts + '</p>', onClose: () => { if (G) G.paused = false; },
    actions: [{ label: '🥧 ' + 'Пиріжок' + ' · 🔩10', c: sv.bolts >= 10 ? 'green' : 'dark', act: 'wdBuy', arg: 'pie' }, { label: '🥤 ' + 'Енергетик' + ' · 🔩25', c: sv.bolts >= 25 ? 'green' : 'dark', act: 'wdBuy', arg: 'can' }, { label: '⚙️ ' + 'Деталь' + ' · 🔩60', c: sv.bolts >= 60 ? 'yellow' : 'dark', act: 'wdBuy', arg: 'part' }, { label: 'Бувай!', c: 'blue', act: 'wdResume' }] });
}
/* бродяги дають болти */
const _killWD = kill;
kill = function (t, src) { const r = _killWD(t, src); if (G && G.storyWorld && t && t.wanderer) { t.respawnT = 0; const sv = stSave(), b = 3 + Math.floor(Math.random() * 4); sv.bolts += b; toast('+' + b + ' 🔩', 'good'); saveSoon(); } return r; };
/* ---- малювання: що де стоїть ---- */
const _decWD = drawModeDecals;
drawModeDecals = function (ctx, X, Y, ts) {
  _decWD(ctx, X, Y, ts);
  const D = G && G.storyWorld; if (!D) return;
  const c = ctx, t = R.t, nx = worldNext(), sv = stSave(), M = D.M, side = WORLD_SIDE[D.W.bg];
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const P of M.pois) {
    const a = X(P.x + 0.5), b = Y(P.y + 0.5), done = P.idx < ST.step, isNext = nx === P;
    if (done) { c.globalAlpha = 0.35; c.font = Math.round(ts * 0.6) + 'px serif'; c.fillText('✔️', a, b); c.globalAlpha = 1; continue; }
    if (isNext) { c.strokeStyle = 'rgba(255,228,107,' + (0.5 + Math.sin(t * 5) * 0.3) + ')'; c.lineWidth = ts * 0.08; circPath(c, a, b, ts * (1.1 + Math.sin(t * 3) * 0.08)); c.stroke(); }
    if (P.kind === 'give') { c.font = Math.round(ts * 0.8) + 'px serif'; c.fillText('🎁', a, b - Math.abs(Math.sin(t * 3)) * ts * 0.15); }
    if (P.kind === 'forge') { c.font = Math.round(ts * 0.6) + 'px serif'; c.fillText('⚒️', a + ts * 0.8, b + ts * 0.2); }
    if (P.kind === 'fight') { c.fillStyle = 'rgba(255,72,103,0.22)'; circPath(c, a, b, ts * 1.2); c.fill(); c.font = '900 ' + Math.round(ts * 0.42) + 'px sans-serif'; c.fillStyle = '#ff4867'; c.fillText('!', a, b - ts * 1.5); }
  }
  /* вихід */
  { const a = X(M.exit.x + 0.5), b = Y(M.exit.y + 0.5), open = !nx; c.globalAlpha = open ? 1 : 0.3; c.fillStyle = 'rgba(127,240,255,0.3)'; circPath(c, a, b, ts * 1.1); c.fill(); c.lineWidth = ts * 0.08; for (let i = 0; i < 3; i++) { c.strokeStyle = i % 2 ? '#ffffff' : '#7ff0ff'; c.beginPath(); c.arc(a, b, ts * (0.25 + i * 0.22), t * 3 + i, t * 3 + i + 4.5); c.stroke(); } c.globalAlpha = 1; }
  /* торговець і таблички */
  c.font = Math.round(ts * 0.5) + 'px serif'; c.fillText('🛒', X(M.shop.x + 0.5) + ts * 0.8, Y(M.shop.y + 0.5) - ts * 0.6);
  for (const sg of M.signs) { c.font = Math.round(ts * 0.7) + 'px serif'; c.fillText('🪧', X(sg.x + 0.5), Y(sg.y + 0.5) - ts * 0.2); }
  /* речі в побічних кімнатах */
  const qk = 'q' + D.W.ch;
  for (const T of M.things) {
    const a = X(T.x + 0.5), b = Y(T.y + 0.5), bob = Math.abs(Math.sin(t * 3)) * ts * 0.12, fk = D.flagK(T.id);
    if (T.k === 'chest') { c.font = Math.round(ts * 0.8) + 'px serif'; c.globalAlpha = sv.flags[fk] ? 0.35 : 1; c.fillText(sv.flags[fk] ? '📭' : '🧰', a, b - (sv.flags[fk] ? 0 : bob)); c.globalAlpha = 1; }
    else if (T.k === 'note') { c.globalAlpha = sv.flags[fk] ? 0.45 : 1; c.fillStyle = 'rgba(255,255,255,' + (0.15 + Math.sin(t * 4) * 0.08) + ')'; circPath(c, a, b, ts * 0.7); c.fill(); c.font = Math.round(ts * 0.7) + 'px serif'; c.fillText('📜', a, b - bob); c.globalAlpha = 1; }
    else if (T.k === 'item' && side && !sv.flags[qk + 'i'] && sv.flags[qk] !== 'give' && sv.flags[qk] !== 'keep') { c.fillStyle = 'rgba(127,240,255,' + (0.2 + Math.sin(t * 5) * 0.1) + ')'; circPath(c, a, b, ts * 0.75); c.fill(); c.font = Math.round(ts * 0.75) + 'px serif'; c.fillText(side.ie, a, b - bob); }
    else if (T.k === 'npc' && side) { const st = sv.flags[qk]; const mark = !st ? '❗' : st === 'ask' ? (sv.flags[qk + 'i'] ? '❓' : '…') : ''; if (mark) { c.font = '900 ' + Math.round(ts * 0.55) + 'px sans-serif'; c.fillText(mark, a, b - ts * 1.45 - bob); } }
  }
  c.restore();
};
/* ворота й зачинені двері малюємо як світлі бар’єри + міні-мапа */
const _rbWD = renderBattle;
renderBattle = function (dt) {
  _rbWD(dt);
  const D = G && G.storyWorld; if (!D) return;
  const c = R.ctx, ts = R.ts, ox = R.W / 2 - G.cam.x * ts, oy = R.H / 2 - G.cam.y * ts, wh = ts * 0.42, t = R.t, M = D.M;
  c.save(); c.setTransform(R.k, 0, 0, R.k, 0, 0);
  const bar = (o, col) => { if (tAt(o.x, o.y) !== T_WALL) return; const a = ox + o.x * ts, b = oy + o.y * ts; if (a < -ts || a > R.W + ts || b < -ts * 2 || b > R.H + ts) return; c.fillStyle = col; c.fillRect(a, b - wh, ts, ts + wh); c.strokeStyle = '#fff'; c.lineWidth = ts * 0.04; for (let k = 0; k < 3; k++) { const yy = b - wh + ((t * 40 + k * ts * 0.45) % (ts + wh)); c.beginPath(); c.moveTo(a + 3, yy); c.lineTo(a + ts - 3, yy); c.stroke(); } };
  { const th = G.theme || {}; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = Math.round(ts * 0.9) + 'px serif';
    for (const f of M.furn) { if (tAt(f.x, f.y) !== T_WALL) continue; const a = ox + f.x * ts, b = oy + f.y * ts; if (a < -ts || a > R.W + ts || b < -ts * 2 || b > R.H + ts) continue; c.fillStyle = (f.x + f.y) % 2 ? th.floorB || '#222' : th.floorA || '#222'; c.fillRect(a, b - wh, ts, ts + wh); c.fillStyle = 'rgba(0,0,0,0.35)'; ellPath(c, a + ts / 2, b + ts * 0.82, ts * 0.42, ts * 0.14); c.fill(); c.fillText(f.e, a + ts / 2, b + ts * 0.38); } }
  M.gates.forEach((gt) => { for (const o of gt) bar(o, 'rgba(255,228,107,0.55)'); });
  if (D.trap) for (const list of D.trap.room.doors) for (const o of list) bar(o, 'rgba(255,42,60,0.6)');
  c.restore();
};
/* міні-мапа: видно лише ті кімнати, де вже був (малюється поверх темряви) */
function worldMinimap() {
  const D = G && G.storyWorld; if (!D) return;
  const c = R.ctx, M = D.M; c.save(); c.setTransform(R.k, 0, 0, R.k, 0, 0);
  const cw = 13, chh = 9, ncol = Math.max(...M.rooms.map((r) => r.cx)) + 1, mx = R.W - 16 - ncol * cw, my = 78, nx = worldNext();
  c.globalAlpha = 0.85; c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(mx - 6, my - 6, ncol * cw + 12, WROWS * chh + 12);
  M.rooms.forEach((r, i) => {
    const seen = D.visited[i], x = mx + r.cx * cw, y = my + r.cy * chh;
    if (!seen) return;
    c.fillStyle = r === D.room ? '#ffe46b' : r.main ? '#8a7bd6' : '#5a4f8a'; c.fillRect(x + 1, y + 1, cw - 2, chh - 2);
    if (r.t === 'poi' && nx && nx.room === r) { c.fillStyle = '#ff4867'; c.fillRect(x + cw / 2 - 2, y + chh / 2 - 2, 4, 4); }
    if (r.t === 'exit') { c.fillStyle = '#7ff0ff'; c.fillRect(x + cw / 2 - 2, y + chh / 2 - 2, 4, 4); }
    if (r.t === 'npc') { c.fillStyle = '#2fe08f'; c.fillRect(x + cw / 2 - 2, y + chh / 2 - 2, 4, 4); }
  });
  c.globalAlpha = 1; c.restore();
}
function worldHud() {
  const D = G && G.storyWorld; if (!D || !HUD.el || UI.cur !== 'battle') return;
  let el = document.getElementById('wdInfo');
  if (!el) { el = document.createElement('div'); el.id = 'wdInfo'; HUD.el.appendChild(el); const lb = HUD.el.querySelector('.sc-lbl'); if (lb) lb.textContent = stTxt(STORY[D.W.title].text); }
  const nx = worldNext(), sv = stSave(), side = WORLD_SIDE[D.W.bg], qk = 'q' + D.W.ch;
  const what = D.trap ? '🚪 ' + stTxt('Переможи всіх тіней!') : !nx ? '🌀 ' + stTxt('Шукай вихід') : nx.kind === 'fight' ? '⚔️ ' + stTxt(FOES[nx.id].name) + ' ' + stTxt('чекає далі') : nx.kind === 'forge' ? '⚒️ ' + stTxt('Шукай кузню') : '🎁 ' + stTxt('Попереду подарунок');
  const doneN = D.M.pois.filter((P) => P.idx < ST.step).length;
  const quest = side && sv.flags[qk] === 'ask' ? ' · ' + side.ie + (sv.flags[qk + 'i'] ? ' ✔' : ' ?') : '';
  /* кнопка «ящики назад» — лише в кімнаті з ящиками */
  const inCrate = D.room && D.room.t === 'puzzle' && D.room.crates;
  let bt = document.getElementById('wdReset');
  if (inCrate && !bt) { bt = document.createElement('button'); bt.id = 'wdReset'; bt.className = 'btn yellow sm'; bt.innerHTML = '<span class="lbl o2 fit">↺ ' + stTxt('Ящики назад') + '</span>'; bt.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); const Z = G && G.storyPzz, Dd = G && G.storyWorld; if (!Z || !Dd || !Dd.room) return; for (const b of Z.blocks) { if (b.grp !== Dd.room.grp) continue; if (G.fighters.some((f) => !f.dead && Math.floor(f.x) === b.ox && Math.floor(f.y) === b.oy)) { toast('Відійди з місця ящика', 'bad'); continue; } G.tiles[b.y * G.w + b.x] = T_FLOOR; b.x = b.ox; b.y = b.oy; b.ax = b.x; b.ay = b.y; G.tiles[b.y * G.w + b.x] = T_WALL; } G.mapVer++; Sound.play('click'); }, true); HUD.el.appendChild(bt); }
  else if (!inCrate && bt) bt.remove();
  el.innerHTML = '<span class="o2">' + what + '</span><small class="o2">' + stTxt('Пройдено') + ' ' + doneN + '/' + D.M.pois.length + ' · 🔩 ' + sv.bolts + ' · 🥧 ' + sv.pie + ' · 📜 ' + (sv.flags.notes || 0) + '/10' + quest + '</small>';
}
/* вихід через паузу */
const _exitWD = UI.exitBattle;
UI.exitBattle = function (again) {
  if (G && G.storyWorld && ST.on) { const sv = stSave(), p = G.player; if (p && !G.storyWorld.trap) { sv.wch = G.storyWorld.W.ch; sv.wver = 3; sv.wpx = p.x; sv.wpy = p.y; } G = null; resetInput(); closeModal(); ST.fighting = false; ST.inWorld = false; ST.on = false; cancelAnimationFrame(ST.raf); if (ST.el) ST.el.remove(); ST.el = null; this.overlay('result', false); this.show('lobby'); saveSoon(); return; }
  return _exitWD.call(this, again);
};
/* під час повернення в сюжет — скидаємо стан мандрівки */
const _storyEnterWD = storyEnter;
storyEnter = function () {
  ST.inWorld = false; ST.target = null; ST.introDone = null;
  const sv = stSave();
  if (sv.sver !== 4) { /* збереження зі старої версії сюжету: починаємо з того ж розділу */ if (sv.pos > 0) { const W = WORLDS.find((w) => w.ch === sv.wch) || WORLDS.find((w) => sv.pos <= w.end); sv.pos = W ? W.start + 1 : 0; } sv.sver = 4; sv.wver = 0; saveSoon(); }
  return _storyEnterWD();
};
/* у локаціях бродяги б’ються, а Коваль, торговець, мешканці й вороги на точках — ні */
const _dealWD = dealDamage;
dealDamage = function (t, amount, src, o) { if (G && G.storyWorld && t && (t.worldFig || t.shopFig || t.npcFig)) return 0; return _dealWD(t, amount, src, o); };
(function () { const st = document.createElement('style'); st.textContent = '#wdInfo{position:absolute;left:50%;bottom:calc(var(--sb,0px) + 70px);transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:2px;pointer-events:none;z-index:4;font:900 20px/1.2 var(--font-body);color:#fff;white-space:nowrap}#wdReset{position:absolute;left:calc(var(--sl,0px) + 14px);top:calc(var(--st,0px) + 96px);z-index:6;width:170px;height:48px}#wdInfo small{font:800 15px/1.2 var(--font-body);color:#ffe46b}'; document.head.appendChild(st); })();

/* у локаціях стіни й ворота не ламаються — ламаються лише меблі */
const _breakWD = breakRadius;
breakRadius = function (x, y, r) {
  const D = G && G.storyWorld; if (!D) return _breakWD(x, y, r);
  const before = G.tiles.slice(); const out = _breakWD(x, y, r); let ch = false;
  for (let i = 0; i < G.tiles.length; i++) if (before[i] === T_WALL && G.tiles[i] !== T_WALL) { const fx = i % G.w, fy = Math.floor(i / G.w); if (D.M.furn.some((f) => f.x === fx && f.y === fy)) continue; G.tiles[i] = T_WALL; ch = true; }
  if (ch) G.mapVer++;
  return out;
};
/* ---- вибір: продовжити, почати розділ спочатку або весь сюжет заново ---- */
const _storyEnterPK = storyEnter;
storyEnter = function () { const r = _storyEnterPK(); const sv = stSave(); if ((sv.pos || 0) > 3) { ST.pick = true; ST.pickUi = false; } return r; };
const _stLoopPK = stLoop;
stLoop = function (now) {
  if (ST.on && ST.pick && !ST.loading && !ST.fighting) {
    const c = ST.ctx; ST.last = now; ST.t += 0.016; c.setTransform(R.k, 0, 0, R.k, 0, 0); stDrawBg(c);
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '900 44px ' + FONT; c.fillText(stTxt('Твій сюжет'), ST.W / 2, 110);
    if (!ST.pickUi) stPickUi();
    ST.raf = requestAnimationFrame(stLoop); return;
  }
  return _stLoopPK(now);
};
function stPickUi() {
  ST.pickUi = true; const sv = stSave(), pos = sv.pos || 0;
  const W = WORLDS.find((w) => pos > w.start && pos <= w.end) || WORLDS.filter((w) => w.start < pos).pop() || WORLDS[0];
  const nm = stTxt(STORY[W.title].sub || '') + ': ' + stTxt(STORY[W.title].text);
  const b = (txt, id, c) => '<button class="btn ' + c + '" data-stp="' + id + '"><span class="lbl o2 fit">' + txt + '</span></button>';
  ST.ui.innerHTML = '<div class="st-choice">' + b('▶ ' + 'Продовжити' + ' · ' + esc(nm), 'go', 'green') + b('↺ ' + 'Почати розділ спочатку', 'ch', 'yellow') + b('⏮ ' + 'Почати весь сюжет заново', 'all', 'dark') + '</div>';
  fitAll(ST.ui);
  ST.ui.querySelectorAll('[data-stp]').forEach((el) => el.addEventListener('pointerdown', (e) => {
    e.preventDefault(); e.stopPropagation(); Sound.play('click'); const k = el.dataset.stp;
    if (k === 'ch') { sv.pos = W.start + 1; sv.wver = 0; sv.wpx = 0; ST.step = sv.pos; ST.bg = W.bg; }
    if (k === 'all') { const done = sv.done, end = sv.end; if (S.storyPart === 2) { S.story2 = null; const n = stSave(); n.done = done; n.end = end; ST.step = n.pos; ST.bg = 'p2train'; } else { S.story = null; const n = stSave(); n.done = done; n.end = end; n.sver = 4; ST.step = 0; ST.bg = 'arena'; } }
    ST.inWorld = false; ST.target = null; ST.introDone = null; ST.pick = false; ST.ui.innerHTML = ''; saveSoon();
  }));
}
