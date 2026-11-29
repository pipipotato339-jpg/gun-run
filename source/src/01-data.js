/* ===================== ДАНІ ГРИ ===================== */
const RARITY_ORDER = ['common', 'rare', 'super', 'epic', 'mythic', 'legendary'];
const RARITY = {
  common: { name: 'Стартовий', c1: '#b6cde0', c2: '#6c8aa6' },
  rare: { name: 'Рідкісний', c1: '#86f29a', c2: '#26a347' },
  super: { name: 'Надрідкісний', c1: '#7fcbff', c2: '#2366d6' },
  epic: { name: 'Епічний', c1: '#d99bff', c2: '#7833d4' },
  mythic: { name: 'Міфічний', c1: '#ff95a7', c2: '#d1294b' },
  legendary: { name: 'Легендарний', c1: '#ffe88a', c2: '#ec9d00' },
};
const RARITY_PRICE = { common: 0, rare: 49, super: 99, epic: 199, mythic: 349, legendary: 699 };

const BASE_SKIN = { id: 'base', name: 'Класика', price: 0 };

const BRAWLERS = [
  {
    id: 'klepka', name: 'Клепка', rarity: 'common', role: 'Ударниця',
    bio: 'Механік з будмайданчика. Вважає, що будь-яку проблему можна заклепати.',
    hp: 3800, speed: 2.75, reload: 1.5, ammo: 3,
    attack: { name: 'Заклепкомет', desc: 'Віяло з 5 заклепок. Що ближче суперник, то більше заклепок влучить.', kind: 'spread', count: 5, spread: 0.55, range: 6.4, speed: 16, dmg: 300, r: 0.16, sph: 0.05, shape: 'rivet', sfx: 'shotgun' },
    super: { name: 'Шквал заклепок', desc: 'Широкий залп, що відкидає суперників і ламає стіни та кущі.', kind: 'spread', count: 9, spread: 0.75, range: 7.2, speed: 18, dmg: 320, r: 0.2, wallBreak: true, knock: 1.6, shape: 'rivet', sfx: 'blast' },
    gadget: { name: 'Ривок', desc: 'Миттєвий ривок на 3 клітинки в напрямку руху.', fx: 'dash' },
    star: { name: 'Загартування', desc: 'Отримує на 15% менше шкоди.', mods: { taken: 0.85 } },
    hyper: { desc: 'Супер стає ширшим: 14 заклепок замість 9.' },
    look: { type: 'klepka', body: '#2f6bd8', skin: '#ffd2ad', hair: '#ff8a2a', hat: '#ffc928', metal: '#8e9bb0', accent: '#ffc928', shirt: '#ff9f43' },
    skins: [BASE_SKIN, { id: 'neon', name: 'Неонова зміна', price: 79, look: { body: '#13b897', hat: '#ff4fd8', hair: '#7a5cff', accent: '#ff4fd8', shirt: '#2a2a5a' } }, { id: 'gold', name: 'Золота каска', price: 149, look: { body: '#b8761a', hat: '#ffe27a', hair: '#fff1b8', metal: '#ffd34d', accent: '#fff6c9', shirt: '#7a3d0a' } }],
  },
  {
    id: 'sova', name: 'Сова', rarity: 'rare', role: 'Снайперка',
    bio: 'Нічна вартова. Бачить суперника за кілометр і влучає з першого разу.',
    hp: 2600, speed: 2.6, reload: 2.0, ammo: 3,
    attack: { name: 'Арбалетний болт', desc: 'Далекий потужний постріл одним болтом.', kind: 'bullet', range: 10, speed: 21, dmg: 1350, r: 0.17, sph: 0.34, shape: 'bolt', sfx: 'snipe' },
    super: { name: 'Пробивна стріла', desc: 'Стріла летить крізь суперників і стіни, ламаючи їх.', kind: 'bullet', range: 12, speed: 28, dmg: 2000, r: 0.32, pierce: true, wallBreak: true, shape: 'arrow', sfx: 'laser' },
    gadget: { name: 'Помах крил', desc: 'Відкидає суперників поруч і сповільнює їх.', fx: 'push' },
    star: { name: 'Гостре око', desc: 'Болти завдають до +30% шкоди на максимальній відстані.', mods: { far: 0.3 } },
    hyper: { desc: 'Пробивна стріла стає вдвічі товщою.' },
    look: { type: 'sova', body: '#8a5a3b', face: '#f5e6cf', eye: '#ffb020', scarf: '#3cbf6a', wood: '#7a4a24', metal: '#b8c4d6' },
    skins: [BASE_SKIN, { id: 'snow', name: 'Полярна', price: 79, look: { body: '#dfe8f3', face: '#ffffff', eye: '#3fb7ff', scarf: '#4d6bff' } }, { id: 'night', name: 'Нічна тінь', price: 149, look: { body: '#3a2f5e', face: '#7a6ac9', eye: '#ff3df5', scarf: '#14142a', wood: '#2a1a3a' } }],
  },
  {
    id: 'pyrizhok', name: 'Пиріжок', rarity: 'rare', role: 'Метальник',
    bio: 'Пекар, який вирішив, що найкраща начинка — вибухова.',
    hp: 2900, speed: 2.6, reload: 1.7, ammo: 3,
    attack: { name: 'Гарячий пиріжок', desc: 'Кидає пиріжок через стіни. Вибух ранить усіх поруч.', kind: 'lob', range: 7.6, dmg: 1050, splash: 1.15, flight: 0.75, sph: 0.26, shape: 'pie', sfx: 'throw' },
    super: { name: 'Святковий коровай', desc: 'Величезний коровай ламає стіни й лишає липку калюжу, що сповільнює.', kind: 'lob', range: 8.2, dmg: 1700, splash: 2.0, flight: 0.9, wallBreak: true, puddle: { r: 2.0, t: 4, slow: 0.5, dps: 180 }, shape: 'cake', sfx: 'throw' },
    gadget: { name: 'Перекус', desc: 'Миттєво відновлює 1500 здоров’я.', fx: 'heal' },
    star: { name: 'Подвійна начинка', desc: 'Радіус вибуху більший на 25%.', mods: { splash: 1.25 } },
    hyper: { desc: 'Калюжа більша, а вибух короваю сильніший.' },
    look: { type: 'pyrizhok', body: '#ff8a3d', skin: '#ffd2ad', hat: '#ffffff', apron: '#fff7ea', mustache: '#3a2414', pants: '#4a3a6a' },
    skins: [BASE_SKIN, { id: 'choco', name: 'Шоколадний', price: 79, look: { body: '#7a3d1f', apron: '#f3c7a0', hat: '#ffe1c2', pants: '#3a1a0a' } }, { id: 'royal', name: 'Королівський', price: 149, look: { body: '#7a2bd6', apron: '#ffd34d', hat: '#ffd34d', pants: '#2a1050' } }],
  },
  {
    id: 'burmylo', name: 'Бурмило', rarity: 'super', role: 'Танк',
    bio: 'Добряк із лісу, який дуже не любить, коли його будять.',
    hp: 6800, speed: 2.8, reload: 1.25, ammo: 3,
    attack: { name: 'Ведмежі обійми', desc: 'Потужний удар кулаками зблизька по широкій дузі.', kind: 'melee', range: 2.3, arc: 1.7, dmg: 1150, sph: 0.24, sfx: 'punch' },
    super: { name: 'Гуп із неба', desc: 'Стрибає через перешкоди, гупає, відкидає всіх і ламає стіни.', kind: 'leap', range: 7, dmg: 1500, splash: 1.9, flight: 0.7, wallBreak: true, knock: 2.2, sfx: 'slam' },
    gadget: { name: 'Рик', desc: 'На 3 секунди: на 40% менше шкоди та швидший рух.', fx: 'roar' },
    star: { name: 'Товста шкура', desc: 'Відновлення здоров’я на 60% швидше.', mods: { regen: 1.6 } },
    hyper: { desc: 'Приземлення оглушує суперників на 1 секунду.' },
    look: { type: 'burmylo', fur: '#8a5a34', muzzle: '#d9a877', hood: '#e2453c', glove: '#2f7bff', pants: '#2a2a4a' },
    skins: [BASE_SKIN, { id: 'panda', name: 'Панда', price: 79, look: { fur: '#f2f2f2', muzzle: '#ffffff', hood: '#222233', glove: '#33e39a', patches: true } }, { id: 'ice', name: 'Білий ведмідь', price: 149, look: { fur: '#e6f4ff', muzzle: '#ffffff', hood: '#3fb7ff', glove: '#ffffff' } }],
  },
  {
    id: 'vykhor', name: 'Вихор', rarity: 'epic', role: 'Асасинка',
    bio: 'Лисиця-ніндзя. Поки ти моргнув, вона вже позаду.',
    hp: 3500, speed: 3.15, reload: 1.9, ammo: 3,
    attack: { name: 'Кинджальний ривок', desc: 'Ривок уперед, що ранить усіх на шляху.', kind: 'dash', range: 2.8, dmg: 1000, sph: 0.25, sfx: 'swish' },
    super: { name: 'Смерч', desc: 'Довгий ривок крізь суперників. Повертає частину шкоди як здоров’я.', kind: 'dash', range: 6.5, dmg: 1500, lifesteal: 0.5, sfx: 'whirl' },
    gadget: { name: 'Димова бомба', desc: 'Стає невидимою на 3 секунди.', fx: 'invis' },
    star: { name: 'Мисливський інстинкт', desc: 'Перемога над суперником відновлює 1200 здоров’я.', mods: { killHeal: 1200 } },
    hyper: { desc: 'Смерч повертає вдвічі більше здоров’я.' },
    look: { type: 'vykhor', fur: '#ff7a1a', muzzle: '#fff3e0', suit: '#24305e', scarf: '#25d0c0', blade: '#dfe8f5' },
    skins: [BASE_SKIN, { id: 'arctic', name: 'Полярна лисиця', price: 79, look: { fur: '#f4f8ff', muzzle: '#ffffff', suit: '#3a4a8a', scarf: '#6fd0ff' } }, { id: 'oni', name: 'Демон Оні', price: 149, look: { fur: '#d4203c', muzzle: '#2a0b14', suit: '#120a1c', scarf: '#ffcd3c' } }],
  },
  {
    id: 'kulbaba', name: 'Кульбаба', rarity: 'epic', role: 'Підтримка',
    bio: 'Росте де завгодно й усім допомагає. Але колючки теж має.',
    hp: 3200, speed: 2.7, reload: 1.5, ammo: 3,
    attack: { name: 'Насіннєвий залп', desc: 'Три насінини, що летять віялом.', kind: 'spread', count: 3, spread: 0.32, range: 7.4, speed: 15, dmg: 520, r: 0.16, sph: 0.11, shape: 'seed', sfx: 'pew' },
    super: { name: 'Квітуча галявина', desc: 'Зона, що лікує союзників і жалить суперників.', kind: 'zone', range: 6.5, zr: 2.3, zt: 4.5, heal: 700, dps: 260, sfx: 'bloom' },
    gadget: { name: 'Полив', desc: 'Лікує себе і союзників поруч на 900.', fx: 'healAura' },
    star: { name: 'Фотосинтез', desc: 'У кущах відновлює 250 здоров’я щосекунди.', mods: { bushHeal: 250 } },
    hyper: { desc: 'Галявина більша й лікує сильніше.' },
    look: { type: 'kulbaba', dress: '#3fbf5a', skin: '#ffe0c2', petal: '#ffd21f', stem: '#2f8a3a', puff: '#ffffff' },
    skins: [BASE_SKIN, { id: 'sakura', name: 'Сакура', price: 79, look: { petal: '#ff8fc8', dress: '#ffffff', puff: '#ffd6ea' } }, { id: 'sunset', name: 'Захід сонця', price: 149, look: { petal: '#ff6b3d', dress: '#7a2bd6', puff: '#ffd34d' } }],
  },
  {
    id: 'hayka', name: 'Гайка', rarity: 'mythic', role: 'Контролер',
    bio: 'Маленький робот-інженер. Збирає турелі з усього, що знайде.',
    hp: 3300, speed: 2.7, reload: 1.6, ammo: 3,
    attack: { name: 'Болтомет', desc: 'Швидкий болт середньої дальності.', kind: 'bullet', range: 8.4, speed: 16, dmg: 900, r: 0.17, sph: 0.3, shape: 'nut', sfx: 'pew' },
    super: { name: 'Турель «Ґвинт»', desc: 'Ставить турель, яка сама стріляє по суперниках.', kind: 'turret', range: 3.2, sfx: 'build' },
    gadget: { name: 'Перезавантаження', desc: 'Миттєво поповнює всі набої.', fx: 'reload' },
    star: { name: 'Апгрейд турелі', desc: 'Турель має на 50% більше здоров’я і стріляє швидше.', mods: { turret: 1.5 } },
    hyper: { desc: 'Турель стріляє подвійними болтами.' },
    look: { type: 'hayka', metal: '#2ec4b6', dark: '#1b2a3a', screen: '#0b1622', led: '#5ff7ff', accent: '#ff9f1c' },
    skins: [BASE_SKIN, { id: 'retro', name: 'Ретро', price: 79, look: { metal: '#d9534f', led: '#ffe066', accent: '#3a86ff' } }, { id: 'chrome', name: 'Хром', price: 149, look: { metal: '#c9d6e3', led: '#ff3df5', accent: '#7a5cff' } }],
  },
  {
    id: 'kometa', name: 'Комета', rarity: 'legendary', role: 'Ударниця',
    bio: 'Космічна мандрівниця, що прилетіла на арену заради слави.',
    hp: 3000, speed: 2.85, reload: 1.35, ammo: 3,
    attack: { name: 'Зоряна черга', desc: 'Черга з 4 зоряних куль на велику відстань.', kind: 'burst', count: 4, delay: 0.075, range: 9, speed: 21, dmg: 360, r: 0.14, sph: 0.075, shape: 'star', sfx: 'laser2' },
    super: { name: 'Метеоритний дощ', desc: 'Шість ракет, що вибухають і ламають стіни.', kind: 'rockets', count: 6, spread: 0.32, range: 9, speed: 16, dmg: 650, explode: 1.0, wallBreak: true, r: 0.2, shape: 'rocket', sfx: 'rocket' },
    gadget: { name: 'Реактивний ранець', desc: 'На 3 секунди рух швидший на 45%.', fx: 'boost' },
    star: { name: 'Швидкі руки', desc: 'Перезаряджання на 20% швидше.', mods: { reload: 0.8 } },
    hyper: { desc: 'Дев’ять ракет замість шести.' },
    look: { type: 'kometa', suit: '#7a3cff', skin: '#ffd9c2', hair: '#ff5fa8', glass: '#bfe9ff', star: '#ffd21f', metal: '#d6deea' },
    skins: [BASE_SKIN, { id: 'nebula', name: 'Туманність', price: 79, look: { suit: '#0f9bd8', hair: '#7affd1', star: '#ff3df5' } }, { id: 'solar', name: 'Сонячна', price: 149, look: { suit: '#ff7a1a', hair: '#ffe066', star: '#ffffff', glass: '#ffe9b0' } }],
  },
  {
    id: 'iskra', name: 'Іскра', rarity: 'super', role: 'Стрілець',
    bio: 'Електрикиня з нічної зміни. Її кульки відскакують від стін, як м’ячики.',
    hp: 3100, speed: 2.7, reload: 1.4, ammo: 3,
    attack: { name: 'Стрибунець', desc: 'Енергетична кулька, що двічі відскакує від стін.', kind: 'bullet', range: 9, speed: 15, dmg: 820, r: 0.2, bounce: 2, sph: 0.25, shape: 'spark', sfx: 'pew' },
    super: { name: 'Коротке замикання', desc: 'Три кульки віялом, кожна відскакує чотири рази.', kind: 'spread', count: 3, spread: 0.5, range: 11, speed: 17, dmg: 900, r: 0.26, bounce: 4, shape: 'spark', sfx: 'laser' },
    gadget: { name: 'Перезапуск', desc: 'Миттєво відновлює весь боєзапас.', fx: 'reload' },
    star: { name: 'Заземлення', desc: 'Кожен відскок збільшує шкоду кульки на 20%.', mods: { bounceDmg: 0.2 } },
    hyper: { desc: 'Супер випускає 5 кульок замість 3.' },
    look: { type: 'iskra', body: '#16a3a8', skin: '#ffd8b8', hair: '#2b1a4a', goggle: '#ffe14d', glove: '#ffb21f', bolt: '#fff36b' },
    skins: [BASE_SKIN, { id: 'storm', name: 'Буря', price: 79, look: { body: '#3b3fb8', hair: '#e7f2ff', goggle: '#7ff0ff', glove: '#7ff0ff', bolt: '#c9f6ff' } }, { id: 'ember', name: 'Жаринка', price: 149, look: { body: '#b8301a', hair: '#ffcf3a', goggle: '#ff7a1a', glove: '#ffd34d', bolt: '#ffe9a0' } }],
  },
  {
    id: 'teslia', name: 'Тесля', rarity: 'epic', role: 'Будівельник',
    bio: 'Майстер на всі руки. Поки інші сперечаються, він уже збудував укриття.',
    hp: 4600, speed: 2.65, reload: 1.6, ammo: 3,
    attack: { name: 'Цвяхи', desc: 'Віяло з трьох довгих цвяхів.', kind: 'spread', count: 3, spread: 0.32, range: 7.4, speed: 17, dmg: 560, r: 0.15, sph: 0.09, shape: 'nail', sfx: 'shotgun' },
    super: { name: 'Барикада', desc: 'Миттєво зводить стіну з 5 блоків, що закриває від куль.', kind: 'wall', range: 4.5, len: 5, sfx: 'slam' },
    gadget: { name: 'Укриття', desc: 'Ставить три блоки стіни прямо перед собою.', fx: 'wall' },
    star: { name: 'Міцна кладка', desc: 'Кожна збудована стіна лікує Теслю на 800.', mods: { buildHeal: 800 } },
    hyper: { desc: 'Барикада стає довшою: 7 блоків.' },
    look: { type: 'teslia', body: '#c2662b', skin: '#f2c49c', beard: '#6b3a1a', cap: '#2f6bd8', plank: '#d9a35a', metal: '#9aa6bb' },
    skins: [BASE_SKIN, { id: 'forest', name: 'Лісник', price: 79, look: { body: '#3e8a3a', cap: '#7a4a24', beard: '#3a2414', plank: '#b07a3a' } }, { id: 'steel', name: 'Сталевий', price: 149, look: { body: '#4a5568', cap: '#ffc928', beard: '#e5e7eb', plank: '#9aa6bb', metal: '#ffd34d' } }],
  },
  {
    id: 'lykhtar', name: 'Ліхтар', rarity: 'epic', role: 'Медик',
    bio: 'Добрий робот-маяк. Його світло лікує друзів і сліпить суперників.',
    hp: 3300, speed: 2.7, reload: 1.5, ammo: 3,
    attack: { name: 'Промінь надії', desc: 'Світляк, що ранить суперників і лікує союзників, крізь яких пролітає.', kind: 'bullet', range: 8.5, speed: 14, dmg: 700, r: 0.22, pierce: true, healAlly: 600, sph: 0.24, shape: 'glow', sfx: 'pew' },
    super: { name: 'Маяк', desc: 'Світлова зона: лікує союзників і пече суперників.', kind: 'zone', range: 6, zr: 2.6, zt: 5, heal: 900, dps: 300, sfx: 'bloom' },
    gadget: { name: 'Перезарядка батареї', desc: 'Миттєво відновлює 1500 здоров’я.', fx: 'heal' },
    star: { name: 'Яскраве світло', desc: 'Лікування атакою сильніше на 50%.', mods: { allyHeal: 1.5 } },
    hyper: { desc: 'Зона маяка ширша й лікує сильніше.' },
    look: { type: 'lykhtar', body: '#e8eef7', glass: '#ffe14d', frame: '#3b4a6b', glow: '#fff6a8', eye: '#38b6ff' },
    skins: [BASE_SKIN, { id: 'sea', name: 'Морський', price: 79, look: { body: '#ff4867', frame: '#ffffff', glass: '#9ff6ff', glow: '#e0fbff', eye: '#1c4fb8' } }, { id: 'ghost', name: 'Привид', price: 149, look: { body: '#3a2f5e', frame: '#7a6ac9', glass: '#7dff6a', glow: '#d0ffc8', eye: '#ff3df5' } }],
  },
  {
    id: 'mahnit', name: 'Магніт', rarity: 'mythic', role: 'Контроль',
    bio: 'Колись ремонтував холодильники, а тепер притягує до себе неприємності — і суперників.',
    hp: 4200, speed: 2.75, reload: 1.3, ammo: 3,
    attack: { name: 'Стружка', desc: 'Швидка залізна стружка, що ненадовго сповільнює ціль.', kind: 'bullet', range: 7.8, speed: 19, dmg: 680, r: 0.17, slowHit: 0.6, sph: 0.24, shape: 'shard', sfx: 'pew' },
    super: { name: 'Вир', desc: 'Магнітний вир затягує суперників до центру й ранить їх.', kind: 'vortex', range: 7, zr: 2.6, zt: 2.6, dps: 520, pull: 3.6, sfx: 'whirl' },
    gadget: { name: 'Відштовх', desc: 'Відкидає суперників поруч і сповільнює їх.', fx: 'push' },
    star: { name: 'Полярність', desc: 'Суперники у вирі отримують на 25% більше шкоди.', mods: { vortexDmg: 1.25 } },
    hyper: { desc: 'Вир сильніше тягне й живе довше.' },
    look: { type: 'mahnit', body: '#7a3cd6', skin: '#ffd2ad', hair: '#1a1a2a', mag: '#ff4867', tip: '#e5e7eb', boots: '#2a2240' },
    skins: [BASE_SKIN, { id: 'polar', name: 'Полярний', price: 79, look: { body: '#38b6ff', mag: '#ffffff', tip: '#ff4867', hair: '#e7f2ff' } }, { id: 'lava', name: 'Лавовий', price: 149, look: { body: '#2a1a1a', mag: '#ff7a1a', tip: '#ffe14d', hair: '#ff4867', boots: '#5a1f0a' } }],
  },
  {
    id: 'zhar', name: 'Жар-Птаха', rarity: 'legendary', role: 'Стрілець',
    bio: 'Дівчина з вогняними крилами. Кажуть, вона ніколи не згасає — навіть під дощем.',
    hp: 3600, speed: 2.9, reload: 1.3, ammo: 3,
    attack: { name: 'Вогняне перо', desc: 'Три палаючі пера, що летять крізь суперників.', kind: 'spread', count: 3, spread: 0.22, range: 8.6, speed: 18, dmg: 640, r: 0.17, pierce: true, sph: 0.12, shape: 'glow', sfx: 'laser' },
    super: { name: 'Полум’яний злет', desc: 'Злітає над ареною й обрушується вогнем на ціль.', kind: 'leap', range: 8, dmg: 1700, splash: 2.2, flight: 0.6, wallBreak: true, knock: 1.6, sfx: 'slam' },
    gadget: { name: 'Попіл', desc: 'Миттєво відновлює 1500 здоров’я.', fx: 'heal' },
    star: { name: 'Вічний вогонь', desc: 'Перезаряджання на 20% швидше.', mods: { reload: 0.8 } },
    hyper: { desc: 'Злет вищий і вибух ширший.' },
    look: { type: 'zhar', body: '#ff6a1a', skin: '#ffd8b8', hair: '#ffcf3a', wing: '#ff3b2a', tip: '#ffe46b', eye: '#2b1a4a' },
    skins: [BASE_SKIN, { id: 'blue', name: 'Синє полум’я', price: 149, look: { body: '#2a7ee0', hair: '#9ff6ff', wing: '#38b6ff', tip: '#e0fbff' } }, { id: 'dark', name: 'Чорне полум’я', price: 199, look: { body: '#2a1a3a', hair: '#ff3df5', wing: '#7a2cd6', tip: '#ff9cf5' } }],
  },
  {
    id: 'kryhobor', name: 'Кригобор', rarity: 'legendary', role: 'Танк',
    bio: 'Лицар із вічної мерзлоти. Його щит холодніший за найлютішу зиму.',
    hp: 6400, speed: 2.6, reload: 1.5, ammo: 3,
    attack: { name: 'Крижаний меч', desc: 'Широкий удар мечем, що сповільнює суперників.', kind: 'melee', range: 2.5, arc: 1.9, dmg: 1250, sph: 0.25, sfx: 'punch' },
    super: { name: 'Хуртовина', desc: 'Крижаний вир навколо цілі затягує й морозить суперників.', kind: 'vortex', range: 6.5, zr: 2.8, zt: 3, dps: 600, pull: 3, sfx: 'whirl' },
    gadget: { name: 'Крижаний щит', desc: 'На 3 секунди: на 40% менше шкоди та швидший рух.', fx: 'roar' },
    star: { name: 'Вічна мерзлота', desc: 'Отримує на 15% менше шкоди.', mods: { taken: 0.85 } },
    hyper: { desc: 'Хуртовина тягне сильніше й живе довше.' },
    look: { type: 'kryhobor', body: '#9fd8ff', skin: '#e6f2ff', metal: '#d9e6f5', cape: '#2a5fe0', ice: '#7ff0ff', eye: '#1c4fb8' },
    skins: [BASE_SKIN, { id: 'gold', name: 'Золотий лицар', price: 149, look: { body: '#ffd34d', metal: '#ffe9a0', cape: '#d1294b', ice: '#fff3a8' } }, { id: 'night', name: 'Нічний лицар', price: 199, look: { body: '#3a2f5e', metal: '#6a5fa0', cape: '#160c2c', ice: '#b45cff' } }],
  },
  {
    id: 'khvylia', name: 'Хвиля', rarity: 'mythic', role: 'Контроль',
    bio: 'Капітанка, яка виросла на кораблі. Її гарпун витягне будь-кого з кущів.',
    hp: 4000, speed: 2.75, reload: 1.6, ammo: 3,
    attack: { name: 'Гарпун', desc: 'Далекий гарпун, що підтягує суперника до тебе.', kind: 'bullet', range: 8.8, speed: 19, dmg: 900, r: 0.18, pullHit: 2.4, sph: 0.28, shape: 'shard', sfx: 'pew' },
    super: { name: 'Дев’ятий вал', desc: 'Хвиля води, що відкидає й намочує всіх на шляху.', kind: 'spread', count: 7, spread: 0.9, range: 7, speed: 14, dmg: 700, r: 0.3, pierce: true, knock: 2, shape: 'glow', sfx: 'laser' },
    gadget: { name: 'Якір', desc: 'Відкидає суперників поруч і сповільнює їх.', fx: 'push' },
    star: { name: 'Морська сіль', desc: 'Отримує на 15% менше шкоди.', mods: { taken: 0.85 } },
    hyper: { desc: 'Вал стає ширшим.' },
    look: { type: 'khvylia', body: '#1c4fb8', skin: '#ffd2ad', hair: '#d1294b', hat: '#160c2c', coat: '#f4efe2', metal: '#c7d0e6' },
    skins: [BASE_SKIN, { id: 'coral', name: 'Коралова', price: 149, look: { body: '#ff6a8a', hair: '#ffe14d', hat: '#7a2cd6' } }, { id: 'abyss', name: 'Безодня', price: 199, look: { body: '#0a2a4a', hair: '#7ff0ff', hat: '#0a1a2a', coat: '#2a5fe0' } }],
  },
  {
    id: 'pufyk', name: 'Пуфик', rarity: 'epic', role: 'Метальник',
    bio: 'Добрий гриб із болота. Чхає спорами, коли нервує, а нервує він часто.',
    hp: 3200, speed: 2.7, reload: 1.5, ammo: 3,
    attack: { name: 'Спорова бомба', desc: 'Кидає спори через стіни. Вибух ранить і сповільнює.', kind: 'lob', range: 7.4, dmg: 900, splash: 1.3, flight: 0.6, sph: 0.25, sfx: 'throw' },
    super: { name: 'Грибна хмара', desc: 'Отруйна хмара сповільнює й ранить суперників.', kind: 'zone', range: 6.5, zr: 2.6, zt: 4.5, heal: 0, dps: 600, slow: 0.55, sfx: 'bloom' },
    gadget: { name: 'Грибний перекус', desc: 'Миттєво відновлює 1500 здоров’я.', fx: 'heal' },
    star: { name: 'Міцелій', desc: 'Перезаряджання на 20% швидше.', mods: { reload: 0.8 } },
    hyper: { desc: 'Хмара більша й живе довше.' },
    look: { type: 'pufyk', body: '#f2e6d0', cap: '#d1294b', spot: '#ffffff', eye: '#160c2c' },
    skins: [BASE_SKIN, { id: 'blue2', name: 'Синій гриб', price: 79, look: { cap: '#2a7ee0', spot: '#9ff6ff' } }, { id: 'glow', name: 'Світлячок', price: 149, look: { cap: '#7dff6a', spot: '#ffffff', body: '#3a2f5e' } }],
  },
];
const BR = {}; BRAWLERS.forEach((b) => { BR[b.id] = b; });

const DUMMY_DEF = {
  id: 'dummy', name: 'Манекен', rarity: 'common', role: 'Ціль', hp: 6000, speed: 1.6, reload: 3, ammo: 1,
  attack: { kind: 'bullet', range: 8, speed: 9, dmg: 250, r: 0.2, sph: 0, shape: 'nut', sfx: 'pew' },
  super: { kind: 'bullet', range: 1, speed: 1, dmg: 0 }, gadget: { fx: 'heal' }, star: { mods: {} }, hyper: {},
  look: { type: 'dummy', straw: '#e8c36a', cloth: '#b5523b', target: '#ff4867' }, skins: [BASE_SKIN],
};

/* Прокачка */
const UPGRADE = [null, null, { pp: 25, coins: 30 }, { pp: 40, coins: 50 }, { pp: 60, coins: 90 }, { pp: 90, coins: 150 }, { pp: 140, coins: 260 }, { pp: 220, coins: 420 }, { pp: 330, coins: 650 }, { pp: 500, coins: 1000 }, { pp: 750, coins: 1500 }, { pp: 1100, coins: 2200 }];
const GEAR = { gad: { lvl: 7, coins: 600, name: 'Гаджет' }, star: { lvl: 9, coins: 1200, name: 'Зіркова сила' }, hyp: { lvl: 11, coins: 2500, name: 'Гіперзаряд' } };
const MAX_LVL = 11;

/* Режими */
const MODES = {
  gem: { name: 'Самоцвіти', tag: '3 на 3', color: '#a04dff', c2: '#5b21b6', icon: 'mGem', time: 150, respawn: 4, team: 3,
    desc: 'Збирайте самоцвіти з шахти в центрі. Команда, що набере 10 і втримає їх 15 секунд, перемагає. Переможений гравець губить усі свої самоцвіти.' },
  solo: { name: 'Виживання', tag: 'Соло', color: '#32c862', c2: '#13703a', icon: 'mCrown', time: 0, respawn: 0, team: 1,
    desc: '10 бійців, один переможець. Ламай ящики й збирай енергосфери, щоб ставати сильнішим. Отруйний туман звужує арену.' },
  duo: { name: 'Виживання', tag: 'Дуо', color: '#20a85a', c2: '#0c5e30', icon: 'mDuo', time: 0, respawn: 5, team: 2,
    desc: '5 команд по двоє. Поки напарник живий, ти відроджуєшся. Остання команда перемагає.' },
  ball: { name: 'Ган-бол', tag: '3 на 3', color: '#3d9bff', c2: '#1c4fb8', icon: 'mBall', time: 150, respawn: 5, team: 3,
    desc: 'Підбери м’яч, проведи його до воріт суперника й забий. Атака — пас, супер — потужний удар. Перемагає команда, що першою заб’є 2 голи.' },
  bounty: { name: 'Мисливці', tag: '3 на 3', color: '#1fb8dc', c2: '#0d6a92', icon: 'mStar', time: 120, respawn: 4, team: 3,
    desc: 'Кожна перемога над суперником приносить зірки. Що довша твоя серія, то цінніша нагорода за тебе. За 2 хвилини виграє команда з більшою кількістю зірок.' },
  heist: { name: 'Сейф', tag: '3 на 3', color: '#ff5fa8', c2: '#a01f66', icon: 'mSafe', time: 150, respawn: 4, team: 3,
    desc: 'Зламайте сейф суперників і захистіть свій. Якщо час вийде, перемагає команда, що завдала сейфу більше шкоди.' },
  zone: { name: 'Гаряча точка', tag: '3 на 3', color: '#ff4867', c2: '#a8183a', icon: 'mZone', time: 120, respawn: 4, team: 3,
    desc: 'Стійте в зоні, щоб заповнювати шкалу. Якщо в зоні обидві команди, шкала стоїть. Хто перший дійде до 100%, той переміг.' },
  knockout: { name: 'Нокаут', tag: '3 на 3', color: '#ff8c1a', c2: '#b8480b', icon: 'mFist', time: 0, respawn: 0, team: 3,
    desc: 'Без відродження. Раунд виграє команда, яка першою переможе всіх суперників. Гра триває до двох виграних раундів.' },
  training: { name: 'Полігон', tag: 'Тренування', color: '#8a7bd6', c2: '#4b3d9a', icon: 'mTrain', time: 0, respawn: 2, team: 1,
    desc: 'Тренуйся на манекенах. Трофеї тут не втрачаються.' },
};
const MODE_ORDER = ['gem', 'solo', 'duo', 'ball', 'bounty', 'heist', 'zone', 'knockout'];
const TEAM_MODES = ['gem', 'ball', 'bounty', 'heist', 'zone', 'knockout'];

/* Теми мап */
const THEMES = {
  cave: { floorA: '#6a59a3', floorB: '#62519a', wallTop: '#a993e6', wallSide: '#7560bd', wallDark: '#3b2b6a', bushA: '#3fbf7a', bushB: '#2a9a5c', water: '#3b8fe0', waterHi: '#9fd8ff', border: '#2a1f4a', deco: '#8576c4', style: 'crystal' },
  meadow: { floorA: '#93d46c', floorB: '#88ca62', wallTop: '#e6a96c', wallSide: '#b9773f', wallDark: '#6a3b1c', bushA: '#3aa850', bushB: '#278a3c', water: '#3aa8f0', waterHi: '#b3e7ff', border: '#3f7a3a', deco: '#b4e78c', style: 'crate' },
  desert: { floorA: '#f2cf8a', floorB: '#eac37b', wallTop: '#e09a68', wallSide: '#b8683d', wallDark: '#6e3520', bushA: '#87b23e', bushB: '#66922c', water: '#2fb3c9', waterHi: '#a6f2ff', border: '#b88a4a', deco: '#ffe6b0', style: 'brick' },
  night: { floorA: '#45528a', floorB: '#3e4a7e', wallTop: '#7787cf', wallSide: '#5263a3', wallDark: '#232a52', bushA: '#33b596', bushB: '#23907a', water: '#2a63c9', waterHi: '#7fb0ff', border: '#1c2244', deco: '#6474b4', style: 'metal' },
  forest: { floorA: '#80c96c', floorB: '#76bd62', wallTop: '#9aa1ae', wallSide: '#6c7382', wallDark: '#363a46', bushA: '#2f9c4b', bushB: '#207a37', water: '#3a9de0', waterHi: '#ade0ff', border: '#2d5a2f', deco: '#a6e38f', style: 'stone' },
};

/* Мапи. q — верхня ліва чверть (дзеркалиться), full — повна мапа. */
const MAPS = {
  gem1: { mode: 'gem', name: 'Кришталева печера', theme: 'cave', q: [
    'bbb........', 'bb......2.2', '...........', '..##.......', '..##...####', '...........', 'bb.....bb..', 'bb.....bb..', '....#......', '....#...##.', '...........', '~~...bb....', '~~...bb....', '..........#', '..##.......', '..##...bb..', '.......bb.G'] },
  gem2: { mode: 'gem', name: 'Соняшникове поле', theme: 'meadow', q: [
    '...........', '.bb.....2.2', '.bb........', '......###..', '...........', '#...bb.....', '#...bb...~~', '...........', '..##.......', '..##...bbbb', '...........', 'bb....#....', 'bb....#....', '...........', '...~~....##', '...~~......', 'bb........G'] },
  ball1: { mode: 'ball', name: 'Стадіон «Вітряк»', theme: 'meadow', q: [
    '########ggg', '...........', 'bb....#.2.2', 'bb....#....', '...........', '....##.....', '...........', 'bb.....###.', 'bb.........', '...........', '..##.......', '..##....bb.', '........bb.', '...........', 'bb...##....', 'bb.........', '..........O'] },
  bounty1: { mode: 'bounty', name: 'Зоряна долина', theme: 'desert', q: [
    '...........', '..bb....2.2', '..bb.......', '......#....', '#.....#....', '#..........', '...bbb.....', '..........#', '~~........#', '~~...##....', '...........', '..bb.......', '..bb...##..', '...........', '#....bb....', '#....bb....', '..........*'] },
  knock1: { mode: 'knockout', name: 'Червоний каньйон', theme: 'desert', q: [
    '...........', 'bb......2.2', 'bb.........', '....###....', '...........', '..b....bb..', '..b....bb..', '##.........', '......##...', '...b..##...', '...b.......', '........###', '..##.......', '..##..bb...', '......bb...', '.........~~', 'bb.......~~'] },
  zone1: { mode: 'zone', name: 'Вогняне коло', theme: 'night', q: [
    '...........', '.bb.....2.2', '.bb........', '....##.....', '....##.....', '...........', 'bb......###', 'bb.........', '...........', '...~~...bb.', '...~~...bb.', '...........', '##.........', '##....#....', '......#....', '...........', '...bb.....Z'] },
  heist1: { mode: 'heist', name: 'Банківський квартал', theme: 'night', q: [
    '...........', '..bb....2.2', '..bb...#...', '..........S', '.......#...', '...........', '##..bb.....', '....bb.....', '........###', '...........', 'bb...##....', 'bb.........', '........bb.', '..##....bb.', '..##.......', '...........', 'bb......~~~'] },
  sd1: { mode: 'solo', name: 'Отруйний ліс', theme: 'forest', share: false, q: [
    '~~~~..............', '~~bb......bbb.....', '~bbb..x...bbb.....', '~.................', '....##.......##...', '..x..#........P...', '.....#..x.........', '.bbb.........bbb..', '.bbb.~~.P....bbb..', '.....~~...........', '...........##.....', '.x....bb...#......', '......bb.......x..', '..##.......x...bb.', '..#..P.........bb.', '.......###........', '..bb.........x..#.', '..bb.............b'] },
  sd2: { mode: 'solo', name: 'Пустельні дюни', theme: 'desert', share: false, q: [
    '..................', '.bb....##.....bb..', '.bb..x.##..x..bb..', '..................', '..##..........##..', '..#....bbbb...P#..', '..#.x..bbbb..x.#..', '..................', '......~~P.........', '......~~......x...', '..bb........##....', '..bb..x.....#.....', '..........bb......', '.##.......bb...x..', '.#...P............', '......##......bb..', '..bb..##......bb.#', '..bb.............b'] },
  train: { mode: 'training', name: 'Полігон', theme: 'meadow', full: [
    '.....................', '.bbb......T......bbb.', '.bbb.............bbb.', '.....................', '....##....D....##....', '.....................', '..D.......M.......D..', '.....................', '.......~~...~~.......', '.....................', '...##...........##...', '.........bbb.........', '.........bbb.........', '.....................', '..........1..........'] },
};
const MODE_MAPS = { gem: ['gem1', 'gem2'], solo: ['sd1', 'sd2'], duo: ['sd2', 'sd1'], ball: ['ball1'], bounty: ['bounty1'], heist: ['heist1'], zone: ['zone1'], knockout: ['knock1'], training: ['train'] };
const ROTATION = 3 * 3600; // зміна мапи кожні 3 години
function currentMap(modeId) {
  const list = MODE_MAPS[modeId]; const now = Date.now() / 1000;
  const off = (hashStr(modeId) % 7) * 1700;
  const idx = Math.floor((now + off) / ROTATION) % list.length;
  return { id: list[idx], left: ROTATION - ((now + off) % ROTATION) };
}

/* Імена ботів */
const BOT_NAMES = ['Котигорошко', 'ТарасБульба', 'Нагібатор3000', 'Бджілка', 'Shadow_UA', 'Мавка', 'Козак_Pro', 'Ведмедик', 'Pixel', 'Вареник', 'Скіф', 'Leleka', 'Чорнобривець', 'Мольфар', 'Kraken', 'Сонечко', 'Вуйко', 'Галушка', 'Zirka', 'Хмаринка', 'Опришок', 'Ninja228', 'Бобер', 'Їжачок', 'ПанКоцький', 'Вишенька', 'Борщик', 'Кіборг', 'Lisova', 'Шершень', 'Чугайстер', 'Перчик', 'Мрія', 'Карась', 'Буревій', 'Ґудзик', 'Тінь_UA', 'Дід_Панас', 'Equalizer', 'Квасолька', 'Жабка', 'Сокіл', 'Pumpkin', 'Барвінок', 'Grifon', 'Rocket_Kid', 'Капітан', 'Їжак_Блискавка'];

/* Друзі (сталі профілі) */
const FRIEND_SEED = [
  { name: 'Мавка', st: 'on' }, { name: 'Козак_Pro', st: 'game' }, { name: 'Бджілка', st: 'on' }, { name: 'Shadow_UA', st: 'off' },
  { name: 'Вареник', st: 'on' }, { name: 'Zirka', st: 'game' }, { name: 'Мольфар', st: 'off' }, { name: 'Leleka', st: 'on' },
  { name: 'Сокіл', st: 'off' }, { name: 'Хмаринка', st: 'on' },
];

/* Клуб */
const CLUB_LINES = [
  'Хто в дуо? Кидайте запрошення', 'Нарешті 500 трофеїв на Клепці!', 'Гайка з туреллю — це імба', 'го самоцвіти, треба ще одного',
  'Хтось уже має Комету?', 'ГГ всім, класна була гра', 'Не забудьте щоденні завдання', 'Хто зі мною в Сейф?', 'Пиріжок кидає через стіни, обережно',
  'Знову друге місце у Виживанні 😩', 'Кульбаба в кущах — найкраща тактика', 'Бурмило рве всіх у Нокауті', 'Хто відкрив легендарну скриню?',
  'Сьогодні добрий день для трофеїв', 'Вихор з гаджетом невидимості — жах', 'Як вам нова мапа?', 'Тримайтеся разом у Самоцвітах!',
];
const CLUB_REPLIES = ['Згоден!', 'Го разом!', 'Ха-ха, точно', 'Класно 👍', 'Треба спробувати', 'Я онлайн, кидай запрошення', 'Молодець!', 'Ого, круто', 'Ну ти даєш 😄', 'Підтримую'];
const CLUB_ROLES = ['Президент', 'Віцепрезидент', 'Старійшина', 'Старійшина', 'Учасник'];

/* Новини */
const NEWS = [
  { id: 10, tag: 'Оновлення', color: '#2fe08f', title: 'GUN RUN: велике оновлення', date: '9 листопада', text: 'Нові бійці Іскра, Тесля, Ліхтар і Магніт. Об’ємні 3D-бійці, яких можна крутити пальцем. Онлайн-бої з живими гравцями, акаунт з паролем, вікенд-івент «Зорепад» із зоряним пилом, щоденні новинки в магазині, налаштування кнопок бою та клубу.' },
  { id: 1, tag: 'Сезон', color: '#7a3cff', title: 'Сезон 1: Нічна арена', date: '9 листопада', text: 'Новий GUN-пас із 30 рівнями нагород, ексклюзивні скини та легендарна Комета на преміальній доріжці. Збирай жетони в боях і виконуй завдання.' },
  { id: 2, tag: 'Бійці', color: '#ff7a1a', title: 'Нова бійчиня: Комета', date: '8 листопада', text: 'Комета стріляє чергами зоряних куль, а її супер «Метеоритний дощ» ламає стіни. Гаджет «Реактивний ранець» дає ривок швидкості.' },
  { id: 3, tag: 'Режими', color: '#3d9bff', title: 'Ган-бол повертається', date: '6 листопада', text: 'Атакою пасуй м’яч, супером бий по воротах. Перемагає команда, що першою заб’є 2 голи.' },
  { id: 4, tag: 'Баланс', color: '#2fe08f', title: 'Зміни балансу 1.0', date: '4 листопада', text: 'Бурмило: шкода стрибка 1500. Сова: дальність болта 10 клітинок. Пиріжок: швидший політ пиріжка. Турель Гайки отримала більше здоров’я.' },
];

const PINS = ['😀', '😂', '😎', '😡', '😭', '👍', '🔥', '🤔'];

/* Трофейна дорога */
const ROAD = [
  { t: 10, r: { coins: 100 } }, { t: 20, r: { pp: 30 } }, { t: 30, r: { brawler: 'sova' } }, { t: 50, r: { drop: 'rare' } },
  { t: 75, r: { coins: 150 } }, { t: 100, r: { brawler: 'pyrizhok' } }, { t: 140, r: { pp: 60 } }, { t: 180, r: { gems: 20 } },
  { t: 250, r: { brawler: 'burmylo' } }, { t: 320, r: { drop: 'epic' } }, { t: 400, r: { coins: 300 } }, { t: 500, r: { brawler: 'kulbaba' } },
  { t: 600, r: { pp: 150 } }, { t: 750, r: { gems: 30 } }, { t: 900, r: { drop: 'mythic' } }, { t: 1000, r: { brawler: 'vykhor' } },
  { t: 1250, r: { coins: 600 } }, { t: 1500, r: { brawler: 'hayka' } }, { t: 1750, r: { pp: 300 } }, { t: 2000, r: { drop: 'legendary' } },
  { t: 2500, r: { brawler: 'kometa' } }, { t: 3000, r: { gems: 100 } }, { t: 4000, r: { coins: 2000 } }, { t: 5000, r: { drop: 'legendary' } },
];

/* Рейтингові ліги */
const LEAGUES = [
  { name: 'Бронза', min: 0, c1: '#e7a36b', c2: '#9a5a2b', reward: { coins: 200 } },
  { name: 'Срібло', min: 150, c1: '#e6eef7', c2: '#8a9bb3', reward: { pp: 100 } },
  { name: 'Золото', min: 350, c1: '#ffe27a', c2: '#d99a00', reward: { gems: 20 } },
  { name: 'Діамант', min: 600, c1: '#8ff0ff', c2: '#2a9ad6', reward: { drop: 'epic' } },
  { name: 'Міфік', min: 900, c1: '#ff9ab0', c2: '#c8234a', reward: { gems: 40 } },
  { name: 'Легенда', min: 1250, c1: '#ffcf6b', c2: '#b8401a', reward: { drop: 'mythic' } },
  { name: 'Майстер', min: 1700, c1: '#d6a2ff', c2: '#6a22c8', reward: { drop: 'legendary' } },
];

/* Щоденний вхід (7 днів) */
const LOGIN_REWARDS = [{ coins: 100 }, { pp: 30 }, { gems: 10 }, { drop: 'rare' }, { coins: 250 }, { pp: 80 }, { drop: 'epic' }];
/* Перемоги дня */
const WIN_DROPS = ['rare', 'rare', 'super', 'rare', 'super', 'epic'];

/* Пропуск */
const PASS_TIERS = 100, PASS_COST = 200, PASS_PRICE = 500;
function passReward(tier, prem) {
  if (!prem) {
    if (tier % 10 === 0) return { drop: tier % 50 === 0 ? 'legendary' : tier % 20 === 0 ? 'mythic' : 'epic' };
    if (tier % 5 === 0) return { gems: 10 };
    const cyc = [{ coins: 100 }, { pp: 40 }, { drop: 'rare' }, { coins: 150 }];
    return cyc[tier % 4];
  }
  if (tier === 1) return { brawler: 'kometa' };
  if (tier === 10) return { skin: 'klepka:neon' };
  if (tier === 20) return { skin: 'kometa:nebula' };
  if (tier === 30) return { skin: 'burmylo:panda' };
  if (tier === 50) return { brawler: 'zhar' };
  if (tier === 100) return { brawler: 'kryhobor' };
  if (tier % 25 === 0) return { drop: 'legendary' };
  if (tier % 10 === 0) return { drop: 'mythic' };
  if (tier % 5 === 0) return { gems: 30 };
  const cyc = [{ coins: 300 }, { pp: 100 }, { drop: 'super' }, { gems: 10 }];
  return cyc[tier % 4];
}

/* Дропи (Скриня удачі) */
const DROP_RARITY = ['rare', 'super', 'epic', 'mythic', 'legendary'];
const DROP_UP = { rare: 0.5, super: 0.32, epic: 0.18, mythic: 0.1 };
const DROP_NAMES = { rare: 'Рідкісна', super: 'Надрідкісна', epic: 'Епічна', mythic: 'Міфічна', legendary: 'Легендарна' };

const TIPS = [
  'Ховайся в кущах: суперники не бачать тебе, поки не підійдуть близько.',
  'Супер заряджається, коли твої атаки влучають у суперників.',
  'Не атакуй і не отримуй шкоди 3 секунди, щоб почати відновлювати здоров’я.',
  'Супери, що ламають стіни, відкривають нові шляхи на мапі.',
  'У Виживанні ламай ящики: кожна енергосфера дає здоров’я й шкоду.',
  'Торкнися кнопки атаки, щоб вистрілити з автоприцілом у найближчого суперника.',
  'Перетягни кнопку атаки назад у центр, щоб скасувати постріл.',
  'Гаджет можна використати тричі за бій.',
  'Метальники кидають снаряди через стіни. Не стій на місці!',
  'У Ган-болі атака — це пас, а супер — потужний удар по воротах.',
];

/* Підказки для дотиків і клавіш */
const HOW_TO = [
  ['Рух', 'Лівий палець у будь-якому місці лівої половини екрана. На клавіатурі: WASD або стрілки.'],
  ['Атака', 'Червона кнопка праворуч. Торкнись — автоприціл, тягни — точний постріл, поверни в центр — скасувати. Мишею: ліва кнопка.'],
  ['Супер', 'Жовта кнопка, коли заряджена. Заряджається влучаннями. Клавіші: E або пробіл, права кнопка миші.'],
  ['Гаджет', 'Зелена кнопка, 3 рази за бій. Клавіша Q. Відкривається на 7 рівні сили.'],
  ['Гіперзаряд', 'Фіолетова кнопка: швидкість, шкода, щит і посилений супер. Клавіша F. Рівень 11.'],
  ['Кущі', 'У кущах тебе не видно, поки суперник не підійде впритул або ти не атакуєш.'],
  ['Здоров’я', 'Через 3 секунди без бою здоров’я відновлюється.'],
  ['Набої', 'Три смужки під здоров’ям. Кожна атака витрачає одну, вони перезаряджаються самі.'],
];
