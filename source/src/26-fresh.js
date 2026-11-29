/* ===================== НОВЕ ОФОРМЛЕННЯ: М’ЯТНА ЛАГУНА + НОВА МУЗИКА + 1000 НОВИХ РЕЧЕЙ ===================== */

/* ---------- 1. Нова музика ---------- */
const MUSIC = {
  lobby: {
    bpm: 104, bass: [41, 45, 38, 46, 41, 48, 46, 48],
    chords: [[65, 69, 72], [64, 69, 72], [62, 65, 69], [62, 65, 70], [65, 69, 72], [64, 67, 72], [62, 65, 70], [64, 67, 72]],
    mel: [
      [[0, 72, 2], [2, 77, 2], [4, 81, 3], [8, 79, 2], [10, 77, 2], [12, 74, 4]],
      [[0, 76, 2], [2, 77, 2], [4, 76, 2], [6, 72, 2], [8, 69, 6], [14, 72, 2]],
      [[0, 74, 2], [2, 77, 2], [4, 81, 2], [6, 79, 2], [8, 77, 4], [12, 74, 2], [14, 77, 2]],
      [[0, 79, 4], [4, 77, 2], [6, 74, 2], [8, 70, 6]],
      [[0, 72, 2], [2, 77, 2], [4, 81, 3], [8, 84, 2], [10, 81, 2], [12, 79, 4]],
      [[0, 79, 2], [2, 81, 2], [4, 79, 2], [6, 76, 2], [8, 72, 6]],
      [[0, 74, 2], [2, 77, 2], [4, 79, 2], [6, 82, 2], [8, 81, 2], [10, 79, 2], [12, 77, 4]],
      [[0, 79, 6], [8, 76, 2], [10, 79, 2], [12, 84, 4]],
    ],
  },
  battle: {
    bpm: 138, bass: [38, 46, 41, 48, 38, 46, 43, 45],
    chords: [[62, 65, 69], [62, 65, 70], [60, 65, 69], [60, 64, 67], [62, 65, 69], [62, 65, 70], [62, 67, 70], [61, 64, 69]],
    mel: [
      [[0, 74, 1], [2, 74, 1], [3, 77, 1], [4, 81, 2], [6, 79, 2], [8, 77, 2], [10, 76, 2], [12, 74, 4]],
      [[0, 77, 2], [2, 82, 2], [4, 81, 2], [6, 77, 2], [8, 74, 4], [12, 77, 2], [14, 79, 2]],
      [[0, 81, 2], [2, 84, 2], [4, 81, 2], [6, 77, 2], [8, 72, 4], [12, 77, 4]],
      [[0, 76, 2], [2, 79, 2], [4, 84, 2], [6, 82, 2], [8, 81, 2], [10, 79, 2], [12, 76, 4]],
      [[0, 74, 1], [2, 74, 1], [3, 77, 1], [4, 81, 2], [6, 84, 2], [8, 86, 2], [10, 84, 2], [12, 81, 4]],
      [[0, 82, 2], [2, 81, 2], [4, 77, 2], [6, 74, 2], [8, 77, 4], [12, 79, 4]],
      [[0, 79, 2], [2, 82, 2], [4, 86, 2], [6, 84, 2], [8, 82, 2], [10, 81, 2], [12, 79, 4]],
      [[0, 81, 4], [4, 85, 2], [6, 88, 2], [8, 85, 4], [12, 81, 4]],
    ],
  },
};
Sound.sched = function () {
  const c = this.ctx; if (!c || !this.track) return;
  if (!S.settings.music) { this.nextT = c.currentTime + 0.1; return; }
  const M = MUSIC[this.track === 'lobby' ? 'lobby' : 'battle'];
  const sd = 60 / M.bpm / 4;
  while (this.nextT < c.currentTime + 0.2) {
    this.note(this.step, this.nextT, this.track === 'lobby', sd);
    this.nextT += sd; this.step = (this.step + 1) % 128;
  }
};
Sound.note = function (step, t, lobby, sd) {
  const M = MUSIC[lobby ? 'lobby' : 'battle'];
  const bar = Math.floor(step / 16) % 8, s = step % 16, d = this.mus;
  const delay = Math.max(0, t - this.ctx.currentTime);
  const ch = M.chords[bar], root = M.bass[bar];
  /* мелодія: два шари — дзвінкий і м’який */
  for (const n of M.mel[bar]) if (n[0] === s) {
    this.tone(this.midi(n[1]), sd * n[2] * 0.95, { type: 'square', vol: lobby ? 0.035 : 0.04, dest: d, delay, a: 0.01 });
    this.tone(this.midi(n[1]), sd * n[2] * 1.1, { type: 'sine', vol: lobby ? 0.06 : 0.05, dest: d, delay, a: 0.01 });
    if (lobby) this.tone(this.midi(n[1] + 12), sd * 1.2, { type: 'sine', vol: 0.012, dest: d, delay: delay + sd * 1.5 });
  }
  if (lobby) {
    if (s === 0) ch.forEach((m) => this.tone(this.midi(m - 12), sd * 15.5, { type: 'triangle', vol: 0.028, dest: d, delay, a: 0.3 }));
    if (s % 2 === 1) this.tone(this.midi(ch[((s - 1) / 2) % 3] + 12), sd * 1.4, { type: 'sine', vol: 0.022, dest: d, delay });
    if ([0, 3, 6, 8, 11, 14].includes(s)) this.tone(this.midi(root + (s === 6 || s === 14 ? 12 : 0)), sd * 1.8, { type: 'triangle', vol: 0.17, dest: d, delay });
    if (s === 0 || s === 8 || (bar % 2 === 1 && s === 10)) this.tone(140, 0.18, { type: 'sine', vol: 0.32, to: 42, dest: d, delay });
    if (s === 4 || s === 12) { this.noise(0.09, { ft: 'bandpass', f: 2200, vol: 0.09, dest: d, delay, q: 0.9 }); this.tone(220, 0.06, { type: 'triangle', vol: 0.05, to: 140, dest: d, delay }); }
    if (s % 2 === 0) this.noise(s === 14 ? 0.12 : 0.03, { ft: 'highpass', f: 7500, vol: s === 14 ? 0.05 : 0.035, dest: d, delay });
  } else {
    if (s % 2 === 0) this.tone(this.midi(root + (s % 4 === 2 ? 12 : 0)), sd * 1.7, { type: 'sawtooth', vol: 0.045, dest: d, delay });
    if (s % 4 === 0) this.tone(150, 0.15, { type: 'sine', vol: 0.34, to: 40, dest: d, delay });
    if (s === 4 || s === 12) this.noise(0.13, { ft: 'bandpass', f: 1900, vol: 0.17, dest: d, delay, q: 0.8 });
    if (bar === 7 && s >= 12) this.noise(0.06, { ft: 'bandpass', f: 1500 + s * 120, vol: 0.12, dest: d, delay });
    this.noise(0.025, { ft: 'highpass', f: 8000, vol: s % 2 ? 0.045 : 0.025, dest: d, delay });
    if (s === 0 || s === 8) ch.forEach((m) => this.tone(this.midi(m), sd * 7, { type: 'triangle', vol: 0.022, dest: d, delay, a: 0.05 }));
  }
};

/* ---------- 2. Новий фон лобі ---------- */
buildLobbyBg = function () {
  const { c, x } = offCanvas(R.W, R.H); const W = R.W, H = R.H;
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#05202f'); g.addColorStop(0.38, '#0b4f63'); g.addColorStop(0.62, '#15998c'); g.addColorStop(0.73, '#8ff2cf'); g.addColorStop(0.75, '#0d5560'); g.addColorStop(1, '#062c38');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  const rnd = mulberry(21);
  /* зорі */
  for (let i = 0; i < 140; i++) { x.fillStyle = 'rgba(220,255,245,' + (0.15 + rnd() * 0.7) + ')'; const s = rnd() * 2.2 + 0.5; x.fillRect(rnd() * W, rnd() * H * 0.5, s, s); }
  /* велике світило */
  const sx = W * 0.5, sy = H * 0.5;
  let rg = x.createRadialGradient(sx, sy, 10, sx, sy, 380); rg.addColorStop(0, 'rgba(220,255,240,0.55)'); rg.addColorStop(0.3, 'rgba(120,240,200,0.22)'); rg.addColorStop(1, 'rgba(120,240,200,0)');
  x.fillStyle = rg; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(235,255,248,0.9)'; circPath(x, sx, sy + 20, 70); x.fill();
  x.fillStyle = 'rgba(160,245,215,0.5)'; circPath(x, sx + 18, sy + 8, 14); x.fill(); circPath(x, sx - 26, sy + 40, 9); x.fill();
  /* північне сяйво */
  x.globalCompositeOperation = 'lighter';
  for (let b = 0; b < 3; b++) {
    const yb = H * (0.12 + b * 0.09), col = ['rgba(90,255,190,', 'rgba(80,200,255,', 'rgba(190,140,255,'][b];
    for (let i = 0; i < W; i += 6) {
      const y = yb + Math.sin(i * 0.006 + b * 2) * 40 + Math.sin(i * 0.017 + b) * 14;
      const lg = x.createLinearGradient(0, y - 70, 0, y + 20); lg.addColorStop(0, col + '0)'); lg.addColorStop(0.75, col + '0.16)'); lg.addColorStop(1, col + '0)');
      x.fillStyle = lg; x.fillRect(i, y - 70, 7, 90);
    }
  }
  x.globalCompositeOperation = 'source-over';
  const hz = H * 0.74;
  /* дальні й ближні гори */
  x.fillStyle = '#0e5b66'; x.beginPath(); x.moveTo(0, hz);
  for (let i = 0; i <= 16; i++) { const px = (i / 16) * W; x.lineTo(px, hz - 60 - Math.abs(Math.sin(i * 2.3)) * 120); }
  x.lineTo(W, hz); x.closePath(); x.fill();
  x.fillStyle = '#0a4450'; x.beginPath(); x.moveTo(0, hz);
  for (let i = 0; i <= 26; i++) { const px = (i / 26) * W; x.lineTo(px, hz - 20 - Math.abs(Math.sin(i * 1.3 + 1)) * 60); }
  x.lineTo(W, hz); x.closePath(); x.fill();
  /* вогники міста-арени */
  for (let i = 0; i < 120; i++) { x.fillStyle = rnd() < 0.6 ? 'rgba(160,255,220,0.8)' : 'rgba(255,230,150,0.75)'; x.fillRect(rnd() * W, hz - 6 - rnd() * 40, 2, 2); }
  /* вода з відблисками */
  const wg = x.createLinearGradient(0, hz, 0, H); wg.addColorStop(0, '#0f6b70'); wg.addColorStop(1, '#04222e');
  x.fillStyle = wg; x.fillRect(0, hz, W, H - hz);
  for (let i = 0; i < 70; i++) { const y = hz + 6 + rnd() * (H - hz - 10), w = 20 + rnd() * 90, cx = sx + (rnd() - 0.5) * (200 + (y - hz) * 3); x.fillStyle = 'rgba(190,255,235,' + (0.08 + rnd() * 0.25) + ')'; x.fillRect(cx - w / 2, y, w, 2); }
  /* стовпи з прожекторами — як раніше, щоб промені падали правильно */
  for (const sxp of [0.12, 0.88]) {
    const px = W * sxp; x.fillStyle = '#04202a'; x.fillRect(px - 6, hz - 260, 12, 260);
    x.fillStyle = '#0d3f4a'; rrPath(x, px - 40, hz - 290, 80, 36, 8); x.fill();
    for (let i = 0; i < 4; i++) { x.fillStyle = '#d8fff0'; circPath(x, px - 27 + i * 18, hz - 272, 6); x.fill(); }
  }
  return c;
};
if (typeof R !== 'undefined') R.lobbyBg = null;

/* ---------- 3. Тисяча нових речей: 300 емоцій, 400 титулів, 300 рамок для аватарки ---------- */
/* 3а. Емоції */
(function () {
  const ranges = [[0x1F600, 0x1F64F], [0x1F910, 0x1F93A], [0x1F940, 0x1F94F], [0x1F950, 0x1F96F], [0x1F980, 0x1F9AE], [0x1F9C0, 0x1F9CB], [0x1F9D0, 0x1F9FF], [0x1F400, 0x1F43E], [0x1F330, 0x1F37C], [0x1F380, 0x1F393], [0x1F3A0, 0x1F3CA], [0x1F48B, 0x1F4AF], [0x1F680, 0x1F6A4]];
  const all = new Set(PINS_ALL); const add = [];
  for (const [a, b] of ranges) for (let cp = a; cp <= b && add.length < 300; cp++) { const e = String.fromCodePoint(cp); if (!all.has(e)) { all.add(e); add.push(e); } }
  add.forEach((e) => { PINS_ALL.push(e); PIN_NEW.push(e); });
})();
/* 3б. Титули — зберігаються як код «T:x:y», тому однаково працюють будь-якою мовою */
const TW = (uk, en, pl, ru) => ({ uk, en, pl, ru });
const TT_A = TW(['Володар', 'Мисливець', 'Майстер', 'Хранитель', 'Король', 'Лицар', 'Шукач', 'Вартовий', 'Мандрівник', 'Чемпіон', 'Друг', 'Генерал', 'Ловець', 'Знавець', 'Князь', 'Повелитель', 'Страж', 'Учень', 'Герой', 'Бард'],
  ['Lord', 'Hunter', 'Master', 'Keeper', 'King', 'Knight', 'Seeker', 'Guardian', 'Wanderer', 'Champion', 'Friend', 'General', 'Catcher', 'Sage', 'Prince', 'Ruler', 'Warden', 'Student', 'Hero', 'Bard'],
  ['Władca', 'Łowca', 'Mistrz', 'Opiekun', 'Król', 'Rycerz', 'Poszukiwacz', 'Strażnik', 'Wędrowiec', 'Mistrz areny', 'Przyjaciel', 'Generał', 'Łapacz', 'Znawca', 'Książę', 'Pan', 'Wartownik', 'Uczeń', 'Bohater', 'Bard'],
  ['Владыка', 'Охотник', 'Мастер', 'Хранитель', 'Король', 'Рыцарь', 'Искатель', 'Страж', 'Странник', 'Чемпион', 'Друг', 'Генерал', 'Ловец', 'Знаток', 'Князь', 'Повелитель', 'Дозорный', 'Ученик', 'Герой', 'Бард']);
const TT_B = TW(['Бурі', 'Кущів', 'Зірок', 'Вогню', 'Льоду', 'Тіней', 'Арени', 'Моря', 'Гір', 'Грому', 'Самоцвітів', 'Черепів', 'Хаосу', 'Світла', 'Ночі', 'Вітру', 'Пустелі', 'Лісу', 'Часу', 'М’яти'],
  ['Storms', 'Bushes', 'Stars', 'Fire', 'Ice', 'Shadows', 'the Arena', 'the Sea', 'Mountains', 'Thunder', 'Gems', 'Skulls', 'Chaos', 'Light', 'Night', 'Wind', 'the Desert', 'the Forest', 'Time', 'Mint'],
  ['Burz', 'Krzaków', 'Gwiazd', 'Ognia', 'Lodu', 'Cieni', 'Areny', 'Morza', 'Gór', 'Gromu', 'Klejnotów', 'Czaszek', 'Chaosu', 'Światła', 'Nocy', 'Wiatru', 'Pustyni', 'Lasu', 'Czasu', 'Mięty'],
  ['Бури', 'Кустов', 'Звёзд', 'Огня', 'Льда', 'Теней', 'Арены', 'Моря', 'Гор', 'Грома', 'Самоцветов', 'Черепов', 'Хаоса', 'Света', 'Ночи', 'Ветра', 'Пустыни', 'Леса', 'Времени', 'Мяты']);
const TL = () => (__LANG in TT_A ? __LANG : 'uk');
const NEW_TITLES = []; for (let a = 0; a < 20; a++) for (let b = 0; b < 20; b++) NEW_TITLES.push('T:' + a + ':' + b);
function titleName(t) {
  if (typeof t === 'string' && t.startsWith('T:')) { const p = t.split(':'), L = TL(); return TT_A[L][+p[1]] + (L === 'en' ? ' of ' : ' ') + TT_B[L][+p[2]]; }
  return t;
}
/* 3в. Рамки для аватарки */
const FR_COL = [['#b4ffe6', '#20c9a0'], ['#ffe46b', '#ff9a14'], ['#ff95a5', '#e8264a'], ['#9fd6ff', '#2b6cf0'], ['#e0b0ff', '#8a2ce0'], ['#ffffff', '#9aa6bb'], ['#ffb27a', '#e0561a'], ['#c8ff7a', '#43b81a'], ['#7ff0ff', '#0a8ab0'], ['#ffd1f0', '#e04aa8'], ['#3a3a5a', '#0e0e1e'], ['#ffeab0', '#b8862a'], ['#a8ffd8', '#7a2ce0'], ['#ff7ae0', '#38b6ff'], ['#ffe46b', '#2fe08f']];
const FR_COLN = TW(['М’ятна', 'Сонячна', 'Рубінова', 'Небесна', 'Фіолетова', 'Срібна', 'Помаранчева', 'Лаймова', 'Морська', 'Рожева', 'Нічна', 'Золота', 'Чарівна', 'Райдужна', 'Весняна'],
  ['Mint', 'Sunny', 'Ruby', 'Sky', 'Violet', 'Silver', 'Orange', 'Lime', 'Ocean', 'Pink', 'Night', 'Golden', 'Magic', 'Rainbow', 'Spring'],
  ['Miętowa', 'Słoneczna', 'Rubinowa', 'Niebiańska', 'Fioletowa', 'Srebrna', 'Pomarańczowa', 'Limonkowa', 'Morska', 'Różowa', 'Nocna', 'Złota', 'Magiczna', 'Tęczowa', 'Wiosenna'],
  ['Мятная', 'Солнечная', 'Рубиновая', 'Небесная', 'Фиолетовая', 'Серебряная', 'Оранжевая', 'Лаймовая', 'Морская', 'Розовая', 'Ночная', 'Золотая', 'Волшебная', 'Радужная', 'Весенняя']);
const FR_FRAME = TW('рамка', 'frame', 'ramka', 'рамка');
const FR_BADGE = ['⭐', '🔥', '💎', '👑', '⚡', '🍀', '🌙', '❄️', '💀', '🎯', '🌸', '🐉', '🚀', '🏆', '🎵', '🛡️', '🍕', '🌊', '🦄', '💥'];
const FRAMES = []; for (let ci = 0; ci < 15; ci++) for (let bi = 0; bi < 20; bi++) FRAMES.push('F:' + ci + ':' + bi);
function frameName(f) { const p = f.split(':'), L = TL(); return FR_COLN[L][+p[1]] + ' ' + FR_FRAME[L] + ' ' + FR_BADGE[+p[2]]; }
function frameStyle(f) { if (!f) return ''; const p = f.split(':'), c = FR_COL[+p[1]]; return 'border-color:' + c[1] + ';box-shadow:0 0 0 3px #160c2c,0 0 0 6px ' + c[0] + ',0 0 16px ' + c[0] + ';'; }
function frameBadge(f) { if (!f) return ''; return '<span class="fr-badge">' + FR_BADGE[+f.split(':')[2]] + '</span>'; }

function colSync2() { colSync(); if (!S.col.frames) S.col.frames = []; }
/* нагороди */
const _grant26 = grant;
grant = function (r) {
  if (r && r.frame) { colSync2(); const out = []; if (!S.col.frames.includes(r.frame)) { S.col.frames.push(r.frame); out.push({ k: 'frame', n: r.frame }); } else { S.coins += 70; out.push({ k: 'coins', n: 70 }); } saveSoon(); return out; }
  return _grant26(r);
};
const _rv26 = rewardVis;
rewardVis = function (r) {
  if (r && r.frame) return { ic: '<span class="fr-prev" style="' + frameStyle(r.frame) + '">' + frameBadge(r.frame) + '</span>', t: frameName(r.frame), n: 'Рамка' };
  if (r && r.title && String(r.title).startsWith('T:')) return { ic: ico('star', 'ri'), t: '«' + titleName(r.title) + '»', n: 'Титул' };
  return _rv26(r);
};
function randomCosmetic() {
  colSync2(); const k = Math.random();
  if (k < 0.34) { const left = PIN_NEW.filter((p) => !S.col.pins.includes(p)); if (left.length) return { pin: pick(left) }; }
  if (k < 0.67) { const left = NEW_TITLES.filter((t) => !S.col.titles.includes(t)); if (left.length) return { title: pick(left) }; }
  const left = FRAMES.filter((f) => !S.col.frames.includes(f)); if (left.length) return { frame: pick(left) };
  return null;
}
/* колесо: титули й рамки з нового набору */
const _wheelPrize26 = wheelPrize;
wheelPrize = function (i) {
  const w = WHEEL[i];
  if ('title' in w.r || ('pin' in w.r && Math.random() < 0.4)) { const c = randomCosmetic(); if (c) return c; }
  return _wheelPrize26(i);
};
/* скрині: інколи замість монет — нова річ із колекції */
const _rollDrop26 = rollDrop;
rollDrop = function (rar) {
  const r = _rollDrop26(rar);
  if (r && !r.brawler && !r.skin && Math.random() < 0.25) { const c = randomCosmetic(); if (c) return c; }
  return r;
};

/* колекція з вкладками й сторінками (нових кнопок у меню немає) */
const COL_PAGE = 60;
ACT.collection = function (arg) {
  colSync2();
  const [tab, pg0] = String(arg || 'pins').split('|'); let pg = +pg0 || 0;
  const tabsDef = [['pins', 'Емоції'], ['titles', 'Титули'], ['frames', 'Рамки'], ['skins', 'Скини']];
  const tabs = '<div class="stabs">' + tabsDef.map((t) => '<button class="btn ' + (t[0] === tab ? 'yellow' : 'dark') + ' sm" data-act="collection" data-arg="' + t[0] + '"><span class="lbl o2 fit">' + t[1] + '</span></button>').join('') + '</div>';
  let list = [], body = '', has = 0;
  if (tab === 'pins') list = PINS_ALL, has = S.col.pins.length;
  else if (tab === 'titles') list = TITLES.concat(NEW_TITLES), has = S.col.titles.length;
  else if (tab === 'frames') list = FRAMES, has = S.col.frames.length;
  const pages = Math.max(1, Math.ceil(list.length / COL_PAGE)); pg = clamp(pg, 0, pages - 1);
  const slice = list.slice(pg * COL_PAGE, (pg + 1) * COL_PAGE);
  const nav = pages > 1 ? '<div class="col-nav">' + B('‹', 'collection', { c: 'dark', cls: 'sm', arg: tab + '|' + (pg - 1), dis: pg === 0 }) + '<span class="o2">' + (pg + 1) + ' / ' + pages + '</span>' + B('›', 'collection', { c: 'dark', cls: 'sm', arg: tab + '|' + (pg + 1), dis: pg >= pages - 1 }) + '</div>' : '';
  if (tab === 'pins') body = '<p class="muted">Обери 8 емоцій для бою (торкнись, щоб додати чи прибрати). Маєш ' + has + ' з ' + list.length + '.</p>' + nav + '<div class="pin-grid">' + slice.map((p) => { const own = S.col.pins.includes(p), on = S.pinsSel.includes(p); return '<button class="pin ' + (on ? 'on ' : '') + (own ? '' : 'lock') + '" data-act="pinPick" data-arg="' + p + '">' + (own ? p : '🔒') + '</button>'; }).join('') + '</div>';
  else if (tab === 'titles') body = '<p class="muted">' + 'Титул видно в профілі. Маєш ' + has + ' з ' + list.length + '.</p>' + nav + '<div class="title-list">' + slice.map((t) => { const own = S.col.titles.includes(t); return '<button class="btn sm ' + (S.title === t ? 'yellow' : own ? 'blue' : 'dark') + '" data-act="titlePick" data-arg="' + esc(t) + '"' + (own ? '' : ' disabled') + '><span class="lbl o2 fit">' + (own ? esc(titleName(t)) : '🔒 ???') + '</span></button>'; }).join('') + '</div>';
  else if (tab === 'frames') body = '<p class="muted">' + 'Рамка прикрашає аватарку в лобі та профілі. Маєш ' + has + ' з ' + list.length + '.</p>' + nav + '<div class="fr-grid">' + '<button class="fr-cell ' + (!S.frame ? 'on' : '') + '" data-act="framePick" data-arg=""><span class="fr-prev"></span><small class="fit">' + 'Без рамки' + '</small></button>' + slice.map((f) => { const own = S.col.frames.includes(f); return '<button class="fr-cell ' + (S.frame === f ? 'on ' : '') + (own ? '' : 'lock') + '" data-act="framePick" data-arg="' + f + '"><span class="fr-prev" style="' + (own ? frameStyle(f) : '') + '">' + (own ? frameBadge(f) : '🔒') + '</span><small class="fit">' + (own ? esc(frameName(f)) : '???') + '</small></button>'; }).join('') + '</div>';
  else { let own = 0, all = 0; for (const d of BRAWLERS) for (const s of d.skins) { all++; if (S.b[d.id] && S.b[d.id].skins.includes(s.id)) own++; } body = '<p>Скинів зібрано: <b>' + own + ' / ' + all + '</b>.</p><p class="muted">' + 'Нові скини купуй на сторінці бійця або вибивай у колесі удачі.' + '</p>'; }
  openModal({ title: 'Колекція', cls: 'wide', body: tabs + body });
};
ACT.titlePick = function (t) { colSync2(); if (!S.col.titles.includes(t)) return; S.title = t; saveSoon(); toast('Титул: ' + titleName(t), 'good'); ACT.collection('titles|' + Math.floor((TITLES.concat(NEW_TITLES).indexOf(t)) / COL_PAGE)); };
ACT.framePick = function (f) {
  colSync2();
  if (f && !S.col.frames.includes(f)) { toast('Цю рамку ще не відкрито. Шукай у скринях і колесі!', 'bad'); return; }
  S.frame = f || ''; saveSoon(); toast(f ? frameName(f) : 'Без рамки', 'good');
  ACT.collection('frames|' + (f ? Math.floor(FRAMES.indexOf(f) / COL_PAGE) : 0)); if (UI.cur === 'lobby' || UI.cur === 'profile') UI.refresh();
};
const _pinPick26 = ACT.pinPick;
ACT.pinPick = function (p) {
  const origCol = ACT.collection; const page = Math.floor(PINS_ALL.indexOf(p) / COL_PAGE);
  ACT.collection = (a) => origCol(a === 'pins' ? 'pins|' + page : a);
  try { _pinPick26(p); } finally { ACT.collection = origCol; }
};
/* титул і рамка в профілі та лобі */
const _prof26 = SCREENS.profile;
SCREENS.profile = function () {
  const real = S.title; S.title = titleName(real); let h;
  try { h = _prof26.call(this); } finally { S.title = real; }
  if (S.frame) h = h.replace('<div class="pf-av">', '<div class="pf-av" style="' + frameStyle(S.frame) + '">' + frameBadge(S.frame));
  return h;
};
const _lob26 = SCREENS.lobby;
SCREENS.lobby = function () {
  let h = _lob26.call(this);
  if (S.frame) h = h.replace('<span class="av">', '<span class="av" style="' + frameStyle(S.frame) + '">' + frameBadge(S.frame));
  return h;
};
