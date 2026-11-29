/* ===================== ЧАСТИНА 2 (НОВА): «ДУШІ В КОЛБАХ» ===================== */
/* Одна велика мапа, яку проходиш пішки, без телепортів і без ворогів-бродяг:
   полігон → лобі → арени всіх режимів → лабораторія Нуля. Кожен бот — душа гравця, якого Нуль сховав у колбу.
   Звільняй душі, щоб відчинити прохід далі. У кінці Нуль перетворюється на величезного монстра. */
const P2W_LOBBY = ['.........................', '..###...............###..', '..#H#...............#V#..', '.........................', '......bb.........bb......', '......bb.........bb......', '.........................',
  '..........#####..........', '..........#####..........', '.........................', '.....J.............J.....', '.........................', '......bb.........bb......', '.........................', '..###...............###..', '.........................', '.........................'];
const P2W_LAB = ['...............................', '.#.#.#.#.#.#.#.#.#.#.#.#.#.#.#.', '...............................', '...............................', '....##...................##....', '....##...................##....', '...............................',
  '...............................', '...............................', '...............................', '...............................', '....##...................##....', '....##...................##....', '...............................', '...............................', '.#.#.#.#.#.#.#.#.#.#.#.#.#.#.#.', '...............................'];
const P2W_REGS = [
  { k: 'train', name: 'Полігон', map: 'train', say: [['👁 Шепотун', 'шшш… сто років я стояв у куті полігону. І весь цей час бачив, що відбувається вночі.'], ['👁 Шепотун', 'Боти — не боти. Кожен бот — це душа гравця, який колись пішов із гри.'], ['👁 Шепотун', 'Хтось ховає їх у скляні колби. Бачиш, як вони світяться? Підійди — вони відчують тебе й вирвуться самі.']] },
  { k: 'lobby', name: 'Лобі', rows: P2W_LOBBY, say: [['👁 Шепотун', 'Лобі. Тут гравці вибирають бійців і тиснуть «Грати». Ніхто не дивиться, що за вітриною.'], ['👁 Шепотун', 'Он Боб. Він стоїть біля постаменту. Поговори з ним.']] },
  { k: 'gem', name: 'Самоцвіти', map: 'gem1', say: [['👁 Шепотун', 'Шахта самоцвітів. Гравці думають, що самоцвіти світяться від магії.'], ['👁 Шепотун', 'Ні. Це світяться колби.']] },
  { k: 'ball', name: 'Ган-бол', map: 'ball1', say: [['👁 Шепотун', 'Стадіон. Трибуни порожні, але чути, як хтось уболіває.'], ['👁 Шепотун', 'Це душі. Вони досі пам’ятають свої голи.']] },
  { k: 'bounty', name: 'Мисливці', map: 'bounty1', say: [['👁 Шепотун', 'Мисливці. За кожну перемогу — зірка.'], ['👁 Шепотун', 'А за кожну зірку хтось потрапляв у колбу. Хтось рахував їх, як нагороди.']] },
  { k: 'heist', name: 'Сейф', map: 'heist1', say: [['👁 Шепотун', 'Сейфи. Усі думають, що там гроші.'], ['👁 Шепотун', 'Там колби. Найстаріші душі гри.']] },
  { k: 'zone', name: 'Гаряча точка', map: 'zone1', say: [['👁 Шепотун', 'Тут гаряче. Скло колб тріщить від жару.'], ['👁 Шепотун', 'Поспішаймо, поки вони не луснули самі.']] },
  { k: 'knock', name: 'Нокаут', map: 'knock1', say: [['👁 Шепотун', 'Нокаут. Хто програв — той зникав до кінця раунду.'], ['👁 Шепотун', 'Тепер я знаю, куди вони зникали.']] },
  { k: 'solo', name: 'Виживання', map: 'sd1', say: [['👁 Шепотун', 'Отруйний ліс — найбільша арена. Колби сховано в кущах.'], ['👁 Шепотун', 'Дивись уважно між кущами.']] },
  { k: 'lab', name: 'Темна лабораторія', rows: P2W_LAB, say: [['👁 Шепотун', 'Лабораторія. Сотні порожніх місць для колб. Він збирався забрати всіх.'], ['👁 Шепотун', 'Он він. Нуль. Іди до нього.']] },
];
const P2W_SOULS = ['Я грав тут щовечора… а потім заснув із телефоном у руці. І прокинувся тут.', 'Мене звали Котигорошко. Я був ботом? Ні… я був гравцем!', 'Дякую! Я так довго дивився на світ крізь скло.', 'Я пішов з гри, бо мама сказала робити уроки. А він не відпустив.', 'Пам’ятаю свій перший виграш… Більше нічого не пам’ятаю.',
  'Ти теж душа? Ти такий темний… але добрий.', 'Нарешті! Я ж казав, що хтось прийде!', 'Він казав, що в колбі ми будемо грати вічно. Але ми не грали. Ми просто стояли.', 'Мене зробили ботом-новачком. Я навмисно промахувався — хотів, щоб гравці вигравали.', 'Я знаю твій голос. Ти шепотів нам уночі: «тримайтеся».',
  'Мій нік був Shadow_UA. Я боявся темряви, а тепер не боюся.', 'Тут холодно. Ти звільнив мене — і стало тепло.', 'Ми чули, як Боб плаче за стіною. Він не знає, хто нас тут тримає.', 'Я бот із Нокауту. Скільки разів мене перемагали — і щоразу мені було боляче.', 'Скажи Бобові: ми його не звинувачуємо.',
  'Я був найкращим у Ган-болі. Подивись на мене тепер — я легкий, як м’яч.', 'Колба тріснула ще вчора. Я чекав тебе.', 'Я пам’ятаю небо. Справжнє, не намальоване.', 'Я Мавка. Колись у мене були друзі в клубі.', 'Він усміхався, коли ховав мене. Я досі бачу ту усмішку.',
  'Не йди туди сам! Хоча… ти вже й так не сам.', 'Мене звільнили! Можна я полечу на полігон?', 'Я грав за Клепку. Тепер я знаю, як вона почувається, коли її женуть.', 'Ми, душі, будемо поруч. Коли буде важко — згадай про нас.', 'Спасибі… тобто дякую! Я з іншої країни, але грав тут щодня.',
  'Знаєш, чому боти іноді стоять на місці? Це ми плачемо.', 'Він каже, що робить гру живою. Але жива гра — це коли гравці вільні.', 'Ой, світло! Яке яскраве світло!', 'Я останній у цій лабораторії. Дякую, що не пропустив мене.', 'Тепер ми всі вільні. Іди і зупини його.'];
const P2W = { regs: null, rows: null, H: 0 };
function p2wBuild() {
  if (P2W.rows) return P2W;
  const conv = (c) => ('#~bxJVHWB'.includes(c) ? c : c === 'K' || c === 'Q' || c === 'L' ? '.' : '.');
  const src = P2W_REGS.map((r) => {
    let rows = r.rows ? r.rows.slice() : expandMap(MAPS[r.map]);
    if (rows.length > rows[0].length) { const t = []; for (let x = 0; x < rows[0].length; x++) { let s = ''; for (let y = 0; y < rows.length; y++) s += rows[y][x] || '.'; t.push(s); } rows = t; }
    return rows.map((row) => row.split('').map(conv).join(''));
  });
  /* «змійка»: ряди по 6 локацій — вправо, вниз, вліво, вниз, вправо */
  const PER = 6, CORR = 7, maxW = Math.max(...src.map((r) => r[0].length)), maxH = Math.max(...src.map((r) => r.length));
  const CW = maxW + CORR, CH = maxH + CORR, nRows = Math.ceil(src.length / PER);
  const W = PER * CW + 4, H = nRows * CH + 4;
  const g = []; for (let y = 0; y < H; y++) g.push(new Array(W).fill('#'));
  const regs = [];
  src.forEach((rows, i) => {
    const h = rows.length, w = rows[0].length, row = Math.floor(i / PER), k = i % PER, col = row % 2 === 0 ? k : PER - 1 - k;
    const cellX = 2 + col * CW, cellY = 2 + row * CH, cx = cellX + Math.floor(maxW / 2), cy = cellY + Math.floor(maxH / 2);
    const ox = cx - Math.floor(w / 2), oy = cy - Math.floor(h / 2);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) g[oy + y][ox + x] = rows[y][x];
    /* хрест посередині завжди прохідний — регіон точно з’єднаний з будь-яким входом */
    for (let x = 0; x < w; x++) for (let d = -1; d <= 1; d++) if ('#~'.includes(g[cy + d][ox + x])) g[cy + d][ox + x] = '.';
    for (let y = 0; y < h; y++) for (let d = -1; d <= 1; d++) if ('#~'.includes(g[oy + y][cx + d])) g[oy + y][cx + d] = '.';
    const R2 = Object.assign({}, P2W_REGS[i], { i, x0: ox, x1: ox + w, y0: oy, y1: oy + h, cx, cy, row, dir: row % 2 === 0 ? 1 : -1 });
    regs.push(R2);
  });
  for (let i = 0; i < regs.length; i++) {
    const A = regs[i], B = regs[i + 1];
    if (i === 0) { A.sx = A.x0 + 2.5; A.sy = A.cy + 0.5; }
    if (!B) break;
    if (A.row === B.row) {
      const xa = A.dir > 0 ? A.x1 : B.x1, xb = A.dir > 0 ? B.x0 : A.x0;
      for (let x = xa; x < xb; x++) for (let d = -1; d <= 1; d++) g[A.cy + d][x] = '.';
      const gx = Math.floor((xa + xb) / 2); A.gate = { cells: [[gx, A.cy - 1], [gx, A.cy], [gx, A.cy + 1]], x: gx, y: A.cy };
      B.sx = A.dir > 0 ? B.x0 + 1.5 : B.x1 - 1.5; B.sy = B.cy + 0.5;
    } else {
      for (let y = A.y1; y < B.y0; y++) for (let d = -1; d <= 1; d++) g[y][A.cx + d] = '.';
      const gy = Math.floor((A.y1 + B.y0) / 2); A.gate = { cells: [[A.cx - 1, gy], [A.cx, gy], [A.cx + 1, gy]], x: A.cx, y: gy };
      B.sx = B.cx + 0.5; B.sy = B.y0 + 1.5;
    }
    for (const [x, y] of A.gate.cells) g[y][x] = '#';
  }
  const mid = regs[0].cy;
  g[mid][regs[0].x0 + 2] = '1';
  if (typeof p2wDecorate === 'function') p2wDecorate(g, regs, mid, W, H);
  /* куди реально можна дійти: заливка від старту, ворота вважаємо відчиненими */
  const gateAt = new Set(); for (const R2 of regs) if (R2.gate) for (const [x, y] of R2.gate.cells) gateAt.add(y * W + x);
  const pass = (x, y) => x >= 0 && y >= 0 && x < W && y < H && ('.b1JVH'.includes(g[y][x]) || gateAt.has(y * W + x));
  const reach = new Set(), q = [[regs[0].x0 + 2, mid]]; reach.add(mid * W + regs[0].x0 + 2);
  while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = ny * W + nx; if (!reach.has(k) && pass(nx, ny)) { reach.add(k); q.push([nx, ny]); } } }
  P2W.reach = reach; P2W.W = W;
  /* колби: по три в кожному регіоні, подалі від коридору й одна від одної */
  const rnd = mulberry(hashStr('p2flasks')); let sid = 0; const flasks = [];
  for (const R2 of regs) {
    const sp = []; for (let y = R2.y0 + 1; y < R2.y1 - 1; y++) for (let x = R2.x0 + 1; x < R2.x1 - 1; x++) { if (g[y][x] !== '.' || Math.abs(y - R2.cy) <= 2 || Math.abs(x - R2.cx) <= 2 || !reach.has(y * W + x)) continue; let ok = true; for (let dy = -1; dy <= 1 && ok; dy++) for (let dx = -1; dx <= 1; dx++) if (g[y + dy][x + dx] === '#' || g[y + dy][x + dx] === '~') { ok = false; break; } if (ok) sp.push([x, y]); }
    const pick3 = []; for (let t = 0; t < 400 && pick3.length < (R2.nf || 4) && sp.length; t++) { const [x, y] = sp[Math.floor(rnd() * sp.length)]; if (pick3.every((q) => Math.hypot(q[0] - x, q[1] - y) > 5)) pick3.push([x, y]); }
    for (const [x, y] of pick3) flasks.push({ id: sid, reg: R2.i, x: x + 0.5, y: y + 0.5, line: P2W_SOULS[sid % P2W_SOULS.length] }), sid++;
  }
  if (typeof p2wExtraFlasks === 'function') p2wExtraFlasks(flasks, regs, () => sid++);
  P2W.regs = regs; P2W.rows = g.map((r) => r.join('')); P2W.H = H; P2W.mid = mid; P2W.flasks = flasks;
  return P2W;
}
function p2wSave() { if (!S.story2w) S.story2w = { reg: 0, freed: {}, talked: {}, done: 0 }; return S.story2w; }
function p2wStart() {
  const P = p2wBuild(), sv = p2wSave();
  if (sv.won) { sv.reg = 0; sv.freed = {}; sv.talked = {}; sv.won = 0; }
  if (ST.on) { ST.on = false; cancelAnimationFrame(ST.raf); if (ST.el) ST.el.remove(); ST.el = null; }
  closeModal(); S.p2open = true; saveSoon();
  MAPS.p2world = { mode: 'training', name: '', theme: 'meadow', full: P.rows };
  const side = S.trainSide; S.trainSide = 'bottom'; G = null;
  const bid = BR[S.sel] ? S.sel : 'klepka';
  startMatch({ modeId: 'training', mapId: 'p2world', brawler: bid, skin: (S.b[bid] || {}).skin || 'base', level: 9, gad: true, star: true, hyp: false, friends: [], skill: 0.5, ranked: false, customMap: true, p2w: true });
  S.trainSide = side;
  resetInput(); UI.enterBattle(); Sound.stopMusic(); Sound.startMusic('lobby');
}
const _smP2W = startMatch;
startMatch = function (cfg) {
  const r = _smP2W(cfg);
  if (!cfg || !cfg.p2w || !G) return r;
  const P = P2W, sv = p2wSave(); for (const q of P.regs) q.opened = false;
  G.custom = true; G.horror = null; G.p2w = { reg: -1, seen: {}, flasks: P.flasks.map((f) => Object.assign({ prog: 0 }, f, { freed: !!sv.freed[f.id] })), npc: {}, ghosts: [] };
  G.fighters = G.fighters.filter((f) => f.isPlayer);
  const p = G.player; p.look = Object.assign({}, HORROR_LOOK); p.name = stTxt('Шепотун');
  /* продовжуємо з того регіону, до якого вже дійшли */
  const R0 = P.regs[Math.min(sv.reg || 0, P.regs.length - 1)];
  for (const R2 of P.regs) if (R2.i < R0.i && R2.gate) p2wOpen(R2, true);
  p.x = R0.sx; p.y = R0.sy; p.spawn = { x: p.x, y: p.y }; G.cam.x = p.x; G.cam.y = p.y; unstick(p);
  /* Боб у лобі й Нуль у лабораторії */
  const npc = (def, name, look, R2, tag) => { const f = makeFighter(def, { name, level: 1, team: 0, x: R2.cx - 2.5, y: R2.cy - 2.5, dummy: { kind: 'static' } }); f.look = look; f.invuln = 1e9; f.maxHp = f.hp = 100; f.p2npc = tag; f.vis = new Array(G.teams.length).fill(true); G.fighters.push(f); return f; };
  G.p2w.bob = npc(DUMMY_DEF, stTxt('Боб'), lookOf(BR.bob ? 'bob' : 'klepka', 'base'), P.regs[1], 'bob');
  G.p2w.nul = npc(DUMMY_DEF, stTxt('Нуль'), lookOf('klepka', 'base'), P.regs[P.regs.length - 1], 'nul');
  { const L = P.regs[P.regs.length - 1]; G.p2w.nul.x = L.cx + 0.5; G.p2w.nul.y = L.cy + 0.5; }
  return r;
};
function p2wOpen(R2, quiet) {
  if (!R2.gate || R2.opened) return; R2.opened = true;
  if (!G) return;
  for (const [x, y] of R2.gate.cells) G.tiles[y * G.w + x] = T_FLOOR; G.mapVer++;
  if (!quiet) { burstFx(R2.gate.x + 0.5, R2.gate.y + 0.5, 22, '#7ff0ff', { smax: 4, life: 0.7 }); Sound.play('break', 0.8); toast('🚪 ' + stTxt('Прохід далі відчинено!'), 'good'); }
}
function p2wTalk(lines, after) {
  if (!G) return; G.paused = true; let i = 0;
  const show = () => {
    const [who, txt] = lines[i];
    ACT.p2wNext = () => { i++; if (i < lines.length) { _modalCloseSkip = true; closeModal(); show(); } else closeModal(); };
    openModal({ title: who, body: '<p class="p2w-t">' + esc(stTxt(txt)) + '</p>', onClose: () => { if (_modalCloseSkip) { _modalCloseSkip = false; return; } if (G) G.paused = false; if (after) after(); }, actions: [{ label: i < lines.length - 1 ? 'Далі' : 'Добре', c: 'blue', act: 'p2wNext' }] });
  };
  show();
}
let _modalCloseSkip = false;
const P2W_BOB = [['🎩 Боб', 'Шепотуне?.. Ти вийшов із кута? Нуль казав, що ти небезпечний.'], ['🎩 Боб', 'Нуль — мій найкращий друг. Ми з ним разом зробили GUN RUN, ще з першого дня.'], ['👁 Шепотун', 'Тоді спитай свого друга, звідки беруться боти.'], ['🎩 Боб', 'Боти?.. Нуль казав, що сам їх програмує. Що… що ти маєш на увазі?'], ['👁 Шепотун', 'Йди за мною. Побачиш.']];
const P2W_NUL = [['🙂 Нуль', 'О, Шепотун! І Боб із тобою. Бобе, друже, ти ж знаєш, я все роблю для гри.'], ['🎩 Боб', 'Нулю… це правда? Боти — це гравці, які пішли?'], ['🙂 Нуль', 'Вони пішли! Покинули нас! А я зробив так, щоб вони лишилися назавжди. Гра ніколи не буде порожньою.'], ['🎩 Боб', 'Це не гра. Це клітка. Відпусти їх.'], ['🙂 Нуль', 'Відпустити?.. Тоді я заберу ВСІ душі. І твою, Шепотуне, — першою.'], ['📢', 'Нуль росте. Ще. І ще. Колби лопаються й летять у нього, як пил у пилосос…'], ['🎩 Боб', 'Він мій друг… Але я допоможу тобі його зупинити. Вперед!']];
const _stepP2W = stepPlay;
stepPlay = function (dt) {
  _stepP2W(dt);
  const W2 = G && G.p2w; if (!W2 || G.paused || !G.player) return;
  const p = G.player, P = P2W, sv = p2wSave();
  if (p.dead) return;
  const R2 = P.regs.find((q) => p.x >= q.x0 - 1 && p.x < q.x1 + 1 && p.y >= q.y0 - 1 && p.y < q.y1 + 1) || null;
  if (R2 && R2.i !== W2.reg) {
    W2.reg = R2.i; p.spawn = { x: R2.sx, y: R2.sy };
    setBanner('📍 ' + stTxt(R2.name), 'info', 1.6); const lb = HUD.el && HUD.el.querySelector('.sc-lbl'); if (lb) lb.textContent = stTxt(R2.name);
    if (R2.i > (sv.reg || 0)) { sv.reg = R2.i; saveSoon(); }
    if (!W2.seen[R2.i]) { W2.seen[R2.i] = 1; W2.sayPending = true; const tryTalk = () => { if (!G || G.p2w !== W2) return; if (modalOpen()) { setTimeout(tryTalk, 400); return; } W2.sayPending = false; p2wTalk(R2.say); }; setTimeout(tryTalk, 500); return; }
  }
  /* колби: постій поруч 1,2 секунди */
  for (const f of W2.flasks) {
    if (f.freed) continue;
    if (typeof p2wTaskOk === 'function' && !p2wTaskOk(f.reg)) { f.prog = 0; continue; }
    if (!f.island) { f.prog = 0; continue; }
    const near = Math.hypot(p.x - f.x, p.y - f.y) < 1.4;
    f.prog = near ? f.prog + dt : Math.max(0, f.prog - dt * 2);
    if (f.prog >= 1.2) {
      f.freed = true; sv.freed[f.id] = 1; saveSoon(); Sound.play('reward'); burstFx(f.x, f.y, 24, '#7ff0ff', { smax: 4, life: 0.8 }); shake(0.15, f.x, f.y);
      W2.ghosts.push({ x: f.x, y: f.y, t: 0 });
      const n = W2.flasks.filter((q) => q.freed).length; toast('👻 ' + n + '/' + W2.flasks.length + ' · «' + stTxt(f.line) + '»', 'good');
    }
  }
  for (const R3 of P.regs) if (R3.gate && !R3.opened && W2.flasks.filter((f) => f.reg === R3.i && !f.island).every((f) => f.freed) && (typeof p2wTaskOk !== 'function' || p2wTaskOk(R3.i))) p2wOpen(R3);
  for (const gh of W2.ghosts) gh.t += dt; W2.ghosts = W2.ghosts.filter((gh) => gh.t < 2.5);
  /* розмова з Бобом */
  if (W2.bob && !W2.bobTalk && Math.hypot(p.x - W2.bob.x, p.y - W2.bob.y) < 2) { W2.bobTalk = true; p2wTalk(P2W_BOB); }
  /* Нуль → монстр */
  if (W2.nul && !W2.boss && !W2.won && Math.hypot(p.x - W2.nul.x, p.y - W2.nul.y) < 4.5) { W2.bossTalk = true; p2wTalk(P2W_NUL, p2wBoss); W2.boss = 'wait'; }
  const B = W2.boss && W2.boss !== 'wait' ? W2.boss : null;
  if (B && !B.dead && !W2.half && B.hp < B.maxHp * 0.5) { W2.half = true; B.giant = 4; B.r = 1.4; setBanner(stTxt('НУЛЬ ЛЮТУЄ!'), 'bad', 1.4); shake(0.6, B.x, B.y); Sound.play('warn'); B.boostT = 1e9; B.boostF = 1.25; }
};
function p2wBoss() {
  const W2 = G && G.p2w; if (!W2) return; const P = P2W, L = P.regs[P.regs.length - 1], n = W2.nul;
  const all = W2.flasks.every((f) => f.freed);
  /* за спиною зачиняються двері лабораторії */
  const prev = P.regs[P.regs.length - 2]; if (prev && prev.gate) { for (const [x, y] of prev.gate.cells) G.tiles[y * G.w + x] = T_WALL; G.mapVer++; }
  const def = BR.ultra_bez || BR.tsar || BR.klepka;
  const b = makeFighter(def, { name: stTxt('НУЛЬ-МОНСТР'), level: MAX_LVL, team: 1, x: n.x, y: n.y, bot: true, skill: 0.8, gad: true, star: true, hyp: true });
  b.look = lookOf('klepka', 'base'); b.giant = 3; b.r = 1.1; b.maxHp = b.hp = all ? 42000 : 52000; b.p2boss = true; b.vis = new Array(G.teams.length).fill(true);
  G.fighters = G.fighters.filter((f) => f !== n); G.fighters.push(b); W2.boss = b; W2.nul = null;
  if (BR.bob) { const a = makeFighter(BR.bob, { name: stTxt('Боб'), level: 9, team: 0, x: G.player.x - 1.5, y: G.player.y, bot: true, skill: 0.6 }); a.vis = new Array(G.teams.length).fill(true); G.fighters.push(a); if (W2.bob) G.fighters = G.fighters.filter((f) => f !== W2.bob); }
  burstFx(b.x, b.y, 40, '#ff2a3c', { smax: 6, life: 1 }); shake(0.9, b.x, b.y); Sound.play('boom'); setBanner(stTxt('НУЛЬ-МОНСТР'), 'bad', 2); Sound.stopMusic(); Sound.startMusic('battle');
  if (all) setTimeout(() => toast('👻 ' + stTxt('Усі звільнені душі тримають Нуля! Він слабший.'), 'good'), 1500);
}
const _ddP2W = dealDamage;
dealDamage = function (t, amount, src, o) {
  if (G && G.p2w) { if (t && t.p2npc) return 0; const s = src && (src.kind === 'fighter' ? src : src.owner); if (s && s.p2boss) amount *= 0.42; }
  return _ddP2W(t, amount, src, o);
};
const _killP2W = kill;
kill = function (t, src) {
  const r = _killP2W(t, src);
  if (t && t.p2boss && G && G.p2w && !G.p2w.won) { const W2 = G.p2w; W2.won = true; setTimeout(() => { if (G && G.p2w === W2) p2wEnd(); }, 1400); }
  return r;
};
function p2wEnd() {
  const W2 = G.p2w, sv = p2wSave(), all = W2.flasks.every((f) => f.freed), first = !sv.done;
  for (const f of G.fighters) if (f.team === 1) f.dead = true;
  const lines = [].concat(all ? [['📢', 'Усі душі стають колом довкола Нуля. Ніхто з них не злиться.'], ['👻 Душі', 'Ми прощаємо. Грай із нами — по-справжньому.'], ['🙂 Нуль', 'Пробачте… Бобе, ми ще можемо все виправити?'], ['🎩 Боб', 'Разом — можемо. Як у перший день.'], ['👁 Шепотун', 'шшш… тепер у куті полігону ніхто не стоїть. І в колбах — теж.']]
      : [['📢', 'Нуль стає маленьким і зникає в темряві лабораторії. Частина колб так і лишилась порожньою… а частина — повною.'], ['👁 Шепотун', 'Ще не всі душі вільні. Колись я повернуся по них.']]);
  p2wTalk(lines, () => {
    sv.won = 1; sv.done = (sv.done || 0) + 1; saveSoon(); colSync();
    if (first) { grant({ gems: 300, coins: 6000 }); const T2 = all ? 'Визволитель душ' : 'Тінь полігону'; if (!S.col.titles.includes(T2)) S.col.titles.push(T2); if (!TITLES.includes(T2)) TITLES.push(T2); }
    openModal({ title: all ? '🏆 ' + stTxt('КІНЕЦЬ · ВСІ ДУШІ ВІЛЬНІ') : '🌑 ' + stTxt('КІНЕЦЬ · ТІНЬ'), body: '<p>' + (first ? stTxt('Нагорода: 300 💎, 6000 🪙 і новий титул.') : stTxt('Ти вже бачив цю кінцівку.')) + '</p><p>' + stTxt('Звільнено душ') + ': ' + W2.flasks.filter((f) => f.freed).length + '/' + W2.flasks.length + '</p>' + (all ? '' : '<p>' + stTxt('Звільни всі душі до бою з Нулем — і побачиш справжню кінцівку.') + '</p>'), actions: [{ label: 'У лобі', c: 'yellow', act: 'p2wExit' }] });
  });
}
ACT.p2wExit = function () { closeModal(); G = null; resetInput(); UI.show('lobby'); Sound.stopMusic(); Sound.startMusic('lobby'); };
/* великий Нуль малюється величезним */
const _deP2W = drawEntity;
drawEntity = function (ctx, e, X, Y, ts) { if (e && e.giant && e.kind === 'fighter') return _deP2W(ctx, e, X, Y, ts * e.giant); return _deP2W(ctx, e, X, Y, ts); };
/* колби й душі */
const _rbP2W = renderBattle;
renderBattle = function (dt) {
  _rbP2W(dt);
  const W2 = G && G.p2w; if (!W2) return;
  const c = R.ctx, ts = R.ts, sx = (x) => R.W / 2 + (x - G.cam.x) * ts, sy = (y) => R.H / 2 + (y - G.cam.y) * ts;
  c.save(); c.setTransform(R.k, 0, 0, R.k, 0, 0);
  for (const f of W2.flasks) {
    const x = sx(f.x), y = sy(f.y); if (x < -60 || y < -80 || x > R.W + 60 || y > R.H + 60) continue;
    const w = ts * 0.5, h = ts * 0.95;
    c.lineWidth = 3; c.strokeStyle = '#160c2c';
    if (f.freed) { c.fillStyle = 'rgba(200,230,255,0.35)'; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 3, y - h * 0.4); c.lineTo(x, y - h * 0.15); c.lineTo(x + w / 3, y - h * 0.45); c.lineTo(x + w / 2, y); c.closePath(); c.fill(); c.stroke(); continue; }
    const gl = 0.6 + 0.4 * Math.sin(R.t * 3 + f.id);
    c.fillStyle = 'rgba(127,240,255,' + (0.25 * gl) + ')'; circPath(c, x, y - h * 0.5, ts * 0.75); c.fill();
    c.fillStyle = 'rgba(200,240,255,0.55)'; rrPath(c, x - w / 2, y - h, w, h, w * 0.4); c.fill(); c.stroke();
    c.fillStyle = '#9aa6bb'; c.fillRect(x - w * 0.4, y - h - 6, w * 0.8, 8); c.strokeRect(x - w * 0.4, y - h - 6, w * 0.8, 8);
    c.fillStyle = 'rgba(127,240,255,' + gl + ')'; circPath(c, x, y - h * 0.5 + Math.sin(R.t * 2 + f.id) * 4, w * 0.28); c.fill();
    c.fillStyle = '#ffffff'; circPath(c, x - w * 0.08, y - h * 0.55 + Math.sin(R.t * 2 + f.id) * 4, w * 0.05); c.fill(); circPath(c, x + w * 0.08, y - h * 0.55 + Math.sin(R.t * 2 + f.id) * 4, w * 0.05); c.fill();
    if (f.prog > 0) { c.fillStyle = 'rgba(10,6,24,0.8)'; c.fillRect(x - 24, y + 6, 48, 7); c.fillStyle = '#7ff0ff'; c.fillRect(x - 23, y + 7, 46 * Math.min(1, f.prog / 1.2), 5); }
  }
  for (const gh of W2.ghosts) { const k = gh.t / 2.5, x = sx(gh.x) + Math.sin(gh.t * 5) * 8, y = sy(gh.y) - ts * (0.6 + k * 3); c.globalAlpha = 1 - k; c.fillStyle = '#e0f8ff'; circPath(c, x, y, ts * 0.22); c.fill(); c.fillStyle = '#160c2c'; circPath(c, x - 4, y - 2, 2); c.fill(); circPath(c, x + 4, y - 2, 2); c.fill(); c.globalAlpha = 1; }
  /* стрілка до найближчої незвільненої колби в цьому регіоні */
  const p = G.player; if (p && !p.dead) { const left = W2.flasks.filter((f) => !f.freed && f.reg === W2.reg); let best = null, bd = 1e9; for (const f of left) { const d = Math.hypot(f.x - p.x, f.y - p.y); if (d < bd) { bd = d; best = f; } }
    if (best && bd > 4) { const a = Math.atan2(best.y - p.y, best.x - p.x), cx = R.W / 2 + Math.cos(a) * 70, cy = R.H / 2 + Math.sin(a) * 70; c.translate(cx, cy); c.rotate(a); c.fillStyle = 'rgba(127,240,255,0.85)'; c.beginPath(); c.moveTo(14, 0); c.lineTo(-8, -9); c.lineTo(-8, 9); c.closePath(); c.fill(); c.setTransform(R.k, 0, 0, R.k, 0, 0); }
    const done = W2.flasks.filter((f) => f.freed).length; c.font = '800 15px ' + getComputedStyle(document.body).fontFamily; c.textAlign = 'center'; c.fillStyle = '#ffffff'; c.strokeStyle = '#160c2c'; c.lineWidth = 4; const t = '👻 ' + done + '/' + W2.flasks.length + '   ' + stTxt('тут') + ': ' + (W2.flasks.filter((f) => f.reg === W2.reg).length - left.length) + '/' + W2.flasks.filter((f) => f.reg === W2.reg).length; c.strokeText(t, R.W / 2, R.H - 70); c.fillText(t, R.W / 2, R.H - 70); }
  c.restore();
};
/* частина 2 тепер запускає нову пригоду */
p2Begin = function () { S.p2open = true; saveSoon(); if (G) G.paused = false; p2wStart(); };
ACT.p2Pick = function (n) { closeModal(); if (+n === 2) { p2wStart(); return; } S.storyPart = 1; ST.p2asked = true; try { storyEnter(); } finally { ST.p2asked = false; } };
const _enterP2W = storyEnter;
storyEnter = function () {
  if (ST.on) return;
  if (S.p2open && !ST.p2asked) { if (G) G.paused = true; openModal({ title: '📖 ' + 'Сюжет', body: '<p>' + 'Яку частину граємо?' + '</p>', onClose: () => { if (G && !G.p2w) G.paused = false; }, actions: [{ label: 'Частина 1: Правда про Боба', c: 'blue', act: 'p2Pick', arg: 1 }, { label: 'Частина 2: Душі в колбах', c: 'red', act: 'p2Pick', arg: 2 }] }); return; }
  S.storyPart = 1; return _enterP2W();
};
(function () { const st = document.createElement('style'); st.textContent = '.p2w-t{font:700 17px/1.35 var(--font-body)}'; document.head.appendChild(st); })();
