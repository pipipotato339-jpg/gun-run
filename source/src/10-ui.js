/* ===================== ІНТЕРФЕЙС ===================== */
function fitText(el) {
  if (!el.isConnected) return;
  let base = +el.dataset.fs;
  if (!base) { el.style.fontSize = ''; base = parseFloat(getComputedStyle(el).fontSize) || 16; el.dataset.fs = base; }
  el.style.fontSize = base + 'px';
  if (el.clientWidth === 0) return;
  const min = Math.max(9, base * 0.5); let fs = base, n = 0;
  while (el.scrollWidth > el.clientWidth && fs > min && n++ < 40) { fs = Math.max(min, fs * 0.93); el.style.fontSize = fs + 'px'; }
  if (fs < base) el.style.fontSize = Math.max(min, fs * 0.96) + 'px';
}
function fitBlock(el) {
  if (!el.isConnected) return;
  let base = +el.dataset.fs;
  if (!base) { el.style.fontSize = ''; base = parseFloat(getComputedStyle(el).fontSize) || 16; el.dataset.fs = base; }
  el.style.fontSize = base + 'px';
  if (el.clientHeight === 0) return;
  const min = Math.max(10, base * 0.62); let fs = base, n = 0;
  while ((el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) && fs > min && n++ < 30) { fs = Math.max(min, fs * 0.94); el.style.fontSize = fs + 'px'; }
}
function fitAll(root) { root = root || document.getElementById('stage'); root.querySelectorAll('.fit').forEach(fitText); root.querySelectorAll('.fitb').forEach(fitBlock); }
function B(label, act, o) {
  o = o || {};
  const cls = 'btn ' + (o.c || 'yellow') + (o.cls ? ' ' + o.cls : '');
  const arg = o.arg != null ? ' data-arg="' + esc(o.arg) + '"' : '';
  const icon = o.ico ? ico(o.ico, 'bi') : '';
  const lab = label != null && label !== '' ? '<span class="lbl ' + (o.o3 ? 'o3' : 'o2') + ' fit">' + label + '</span>' : '';
  return '<button class="' + cls + '" data-act="' + act + '"' + arg + (o.dis ? ' disabled' : '') + (o.style ? ' style="' + o.style + '"' : '') + (o.aria ? ' aria-label="' + esc(o.aria) + '"' : '') + '>' + icon + lab + (o.extra || '') + '</button>';
}
function priceKey(p) { return p.gems ? 'gems' : p.coins ? 'coins' : p.pp ? 'pp' : null; }
function priceBtn(price, act, arg, o) {
  o = o || {};
  if (price.free) return B('Безкоштовно', act, { c: 'green', arg, dis: o.dis, cls: o.cls });
  const k = priceKey(price);
  return B(fmt(price[k]), act, { c: S[k] >= price[k] ? 'green' : 'dark', arg, dis: o.dis, ico: CUR_ICON[k], cls: o.cls });
}
function curPills(withPlus) {
  return '<div class="pill"><span class="pi">' + ico('pp') + '</span><span class="pv o2 fit" data-cur="pp">' + fmt(S.pp) + '</span></div>' +
    '<div class="pill"><span class="pi">' + ico('coin') + '</span><span class="pv o2 fit" data-cur="coins">' + fmt(S.coins) + '</span></div>' +
    '<div class="pill gems" data-act="shop"><span class="pi">' + ico('gem') + '</span><span class="pv o2 fit" data-cur="gems">' + fmt(S.gems) + '</span>' + (withPlus !== false ? '<span class="pplus">+</span>' : '') + '</div>';
}
function header(title) { return '<div class="hdr">' + B('', 'back', { c: 'blue', cls: 'back', ico: 'back', aria: 'Назад' }) + '<div class="hdr-title o3"><span class="fit">' + title + '</span></div><div class="hdr-cur">' + curPills() + '</div></div>'; }
function refreshCurrencies() {
  $$('[data-cur]').forEach((n) => { const k = n.dataset.cur; const v = fmt(S[k]); if (n.textContent !== v) { n.textContent = v; delete n.dataset.fs; fitText(n); } });
}
function dropIcon(rar, cls) {
  const c = RARITY[rar] || RARITY.rare;
  return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 64 64" aria-hidden="true"><rect x="10" y="12" width="44" height="42" rx="15" fill="' + c.c2 + '" ' + SW + '/><rect x="15" y="15" width="34" height="15" rx="7" fill="' + c.c1 + '" opacity=".7"/><path d="M10 33h44" stroke="' + INK + '" stroke-width="4"/><rect x="25" y="27" width="14" height="12" rx="3" fill="#ffc531" ' + SW3 + '/></svg>';
}
function rewardVis(r) {
  if (!r) return { ic: '', t: '', n: '' };
  if (r.coins && r.gems) return { ic: ico('coin', 'ri'), t: '+' + r.coins + ' і ' + r.gems, n: 'Монети й кристали' };
  if (r.coins) return { ic: ico('coin', 'ri'), t: '+' + r.coins, n: 'Монети' };
  if (r.gems) return { ic: ico('gem', 'ri'), t: '+' + r.gems, n: 'Кристали' };
  if (r.pp) return { ic: ico('pp', 'ri'), t: '+' + r.pp, n: 'Енергія' };
  if (r.tokens) return { ic: ico('token', 'ri'), t: '+' + r.tokens, n: 'Жетони пропуску' };
  if (r.brawler) return { ic: '<img class="ri" alt="" src="' + portraitURL(r.brawler, 'base', 128) + '">', t: BR[r.brawler].name, n: 'Боєць' };
  if (r.skin) { const [b, s] = r.skin.split(':'); const sk = BR[b].skins.find((x) => x.id === s) || BASE_SKIN; return { ic: '<img class="ri" alt="" src="' + portraitURL(b, s, 128) + '">', t: sk.name, n: 'Скин · ' + BR[b].name }; }
  if (r.drop) return { ic: dropIcon(r.drop, 'ri'), t: DROP_NAMES[r.drop], n: 'Скриня удачі' };
  return { ic: '', t: '', n: '' };
}
function itemVis(it) {
  if (it.k === 'brawler') return rewardVis({ brawler: it.id });
  if (it.k === 'skin') return rewardVis({ skin: it.id + ':' + it.s });
  if (it.k === 'drop') return rewardVis({ drop: it.r });
  const r = {}; r[it.k] = it.n; return rewardVis(r);
}
function rankBadge(tr) {
  const r = bRank(tr), c = rankColor(r);
  return '<span class="rbadge"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4l24 14v28L32 60 8 46V18z" fill="' + c[1] + '" ' + SW + '/><path d="M32 10l19 11v10H13V21z" fill="' + c[0] + '" opacity=".75"/></svg><b class="o2">' + r + '</b></span>';
}
function leagueSvg(i) {
  const L = LEAGUES[i];
  return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M13 22L3 18l4 12-4 6 12 2M51 22l10-4-4 12 4 6-12 2" fill="' + L.c2 + '" ' + SW3 + '/><path d="M32 5l19 8v15c0 13-8 22-19 28C21 50 13 41 13 28V13z" fill="' + L.c2 + '" ' + SW + '/><path d="M32 11l13 5v12c0 9-5 15-13 20z" fill="' + L.c1 + '" opacity=".8"/><path d="M32 19l3.5 7 7.5 1-5.5 5 1.5 7.5L32 36l-7 3.5L26.5 32 21 27l7.5-1z" fill="#fff" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/></svg>';
}
function modeIcon(id, cls) { return ico(MODES[id].icon, cls); }
function rarStyle(r) { const R2 = RARITY[r]; return '--r1:' + R2.c1 + ';--r2:' + R2.c2; }

/* ---- вікна й підказки ---- */
let _modalClose = null;
function openModal(o) {
  const m = document.getElementById('modal');
  const acts = (o.actions || []).map((a) => B(a.label, a.act, { c: a.c || 'yellow', arg: a.arg, ico: a.ico, dis: a.dis })).join('');
  m.innerHTML = '<div class="mbox ' + (o.cls || '') + '" role="dialog" aria-modal="true">' +
    '<div class="mhead"><span class="lbl o3 fit">' + o.title + '</span></div>' +
    (o.noClose ? '' : B('', 'closeModal', { c: 'red', cls: 'sq mclose', ico: 'close', aria: 'Закрити' })) +
    '<div class="mbody scroller y">' + (o.body || '') + '</div>' + (acts ? '<div class="mfoot">' + acts + '</div>' : '') + '</div>';
  m.classList.add('on'); _modalClose = o.onClose || null;
  m.onclick = (e) => { if (e.target === m && !o.noClose) closeModal(); };
  fitAll(m);
}
function closeModal() { const m = document.getElementById('modal'); if (!m.classList.contains('on')) return; m.classList.remove('on'); m.innerHTML = ''; const f = _modalClose; _modalClose = null; if (f) f(); }
function modalOpen() { return document.getElementById('modal').classList.contains('on'); }
let _toastT = 0;
function toast(txt, kind) {
  const t = document.getElementById('toast'); t.textContent = txt; t.className = 'on ' + (kind || '');
  clearTimeout(_toastT); _toastT = setTimeout(() => { t.className = ''; }, 2200);
}
function confirmBuy(title, what, price, onYes) {
  const k = priceKey(price);
  const body = '<div class="mlist"><div class="mrow2">' + (what.ic || '') + '<div class="mt3"><b class="fit">' + esc(what.t || '') + '</b><small>' + esc(what.n || '') + '</small></div></div></div>';
  UI.onYes = onYes;
  openModal({ title, body, actions: [{ label: 'Скасувати', c: 'dark', act: 'closeModal' }, { label: k ? fmt(price[k]) : 'Отримати', c: 'green', act: 'confirmYes', ico: k ? CUR_ICON[k] : null }] });
}
function showRewards(items, title, after) {
  if (!items || !items.length) { if (after) after(); return; }
  const html = '<div class="rewards">' + items.map((it, i) => { const v = itemVis(it); return '<div class="rwi" style="animation-delay:' + i * 0.08 + 's">' + v.ic + '<b class="o2 fit">' + esc(v.t) + '</b><small class="muted fit">' + esc(v.n) + '</small></div>'; }).join('') + '</div>';
  openModal({ title: title || 'Нагорода', body: html, actions: [{ label: 'Забрати', c: 'green', act: 'closeModal' }], onClose: () => { refreshCurrencies(); UI.refresh(); if (after) after(); else UI.maybeDrops(); } });
  Sound.play('reward');
}

/* ---- головний об'єкт інтерфейсу ---- */
const UI = {
  cur: 'load', stack: [], teamSlots: [null, null], hopT: 0, bg: 'load', arg: null, bfilter: 'all', qtab: 'daily', drop: null, mmT: 0, mm: null,
  vsT: 0, clubT: 30, tickT: 0, previewCv: null, previewId: null, onYes: null, lastRes: null, loadP: 0, loaded: false, downEl: null,
  overlays: { mm: false, vs: false, result: false, drop: false },
  show(id, arg, noPush) {
    const prev = this.cur;
    if (!noPush && prev && prev !== id && !['load', 'battle'].includes(prev)) { if (id === 'lobby') this.stack = []; else this.stack.push({ id: prev, arg: this.arg }); }
    this.cur = id; this.arg = arg;
    $$('#stage > .screen').forEach((s) => { if (!s.classList.contains('ovl')) s.classList.toggle('on', s.id === 's-' + id); });
    this.bg = id === 'lobby' ? 'lobby' : id === 'load' ? 'load' : id === 'battle' ? 'battle' : 'none';
    this.render(id);
    if (id === 'lobby') Sound.startMusic('lobby');
  },
  back() {
    if (this.cur === 'battle') return;
    const p = this.stack.pop();
    if (p) this.show(p.id, p.arg, true); else this.show('lobby', null, true);
  },
  overlay(id, on) {
    const el = document.getElementById('s-' + id); el.classList.add('ovl'); el.classList.toggle('on', on); this.overlays[id] = on;
  },
  render(id) {
    const el = document.getElementById('s-' + id); const fn = SCREENS[id];
    if (fn) { el.innerHTML = fn.call(this, this.arg); }
    if (id === 'brawler') this.setupPreview();
    if (id === 'lobby' && typeof spinBind === 'function') spinBind(document.getElementById('spinZone'));
    fitAll(el);
    if (id === 'pass') { const tr = el.querySelector('.pass-track'), cur = el.querySelector('.tier.cur'); if (tr && cur) tr.scrollLeft = Math.max(0, cur.offsetLeft - tr.clientWidth / 2 + 60); }
    if (id === 'road') { const rd = el.querySelector('.road'), me = el.querySelector('.road-me'); if (rd && me) rd.scrollLeft = Math.max(0, me.offsetLeft - rd.clientWidth / 2); }
    if (id === 'club') { const ms = el.querySelector('.msgs'); if (ms) ms.scrollTop = ms.scrollHeight; }
  },
  refresh() { if (this.cur !== 'battle' && this.cur !== 'load') this.render(this.cur); },
  setupPreview() { this.previewCv = document.querySelector('#s-brawler .bd-stage canvas'); this.previewId = this.arg; if (this.previewCv) { const r = this.previewCv.getBoundingClientRect(); void r; } },
  drawPreview() {
    const cv = this.previewCv; if (!cv || this.cur !== 'brawler') return;
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    const k = R.k; const bw = Math.round(w * k), bh = Math.round(h * k);
    if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh; }
    const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, w, h);
    const id = this.arg; const sk = this.previewSkin || S.b[id].skin;
    const s = Math.min(w / 1.6, h / 1.75);
    c.fillStyle = 'rgba(0,0,0,0.25)'; ellPath(c, w / 2, h * 0.86, s * 0.42, s * 0.12); c.fill();
    const nowT = performance.now(), pdt = Math.min(0.1, (nowT - (this._pvT || nowT)) / 1000); this._pvT = nowT;
    const yw = typeof spinYaw === 'function' ? spinYaw(pdt) : 0; if (typeof spinBind === 'function') spinBind(cv);
    drawChar(c, lookOf(id, sk), w / 2, h * 0.86, s, { t: R.t, aim: use3D() ? 1.1 : Math.sin(R.t * 0.8) * 0.5, yaw: yw, noShadow: true });
  },
  tick(dt) {
    this.tickT -= dt; this.clubT -= dt;
    if (this.cur === 'brawler') this.drawPreview();
    if (this.clubT <= 0) { this.clubT = rand(22, 40); nextClubMessage(); if (this.cur === 'lobby') this.updateClubBubble(); else if (this.cur === 'club') this.render('club'); }
    if (this.tickT <= 0) {
      this.tickT = 1;
      $$('[data-timer]').forEach((n) => { const k = n.dataset.timer; let v = ''; if (k === 'mode') v = 'Нова мапа за: ' + fmtDur(currentMap(S.mode).left); else if (k === 'quest') v = fmtDur(secToMidnight()); else if (k.startsWith('m:')) v = 'Нова мапа за: ' + fmtDur(currentMap(k.slice(2)).left); else if (k === 'week') v = fmtDur(secToWeekEnd()); else if (k === 'event' && typeof evLeft === 'function') v = fmtDur(evLeft()); else if (k === 'bonus') { const st = offerState({ id: 'bonus', cd: 4 * 3600 }); v = st.sold ? fmtDur(st.left) : ''; } if (n.textContent !== v) n.textContent = v; });
      if (S.qDay !== dayKey()) { dailyRefresh(); if (this.cur === 'lobby') this.render('lobby'); }
    }
  },
  updateClubBubble() { const el = document.querySelector('#s-lobby .clubmsg'); if (!el) return; const m = S.club.chat[S.club.chat.length - 1]; el.querySelector('.cw span').textContent = m.who; el.querySelector('.ct').textContent = m.txt; },
  maybeDrops() { if (S.drops.length && !this.overlays.drop && !this.overlays.mm && !this.overlays.vs && !G && this.cur === 'lobby' && !modalOpen()) this.openDrop(); },
  openDrop() {
    if (!S.drops.length) return;
    this.drop = { rar: S.drops[0], taps: 4, open: false, items: null };
    this.overlay('drop', true); this.renderDrop(); Sound.play('drop');
  },
  renderDrop() {
    const D = this.drop, el = document.getElementById('s-drop'); const c = RARITY[D.rar] || RARITY.rare;
    el.style.setProperty('--d1', c.c1); el.style.setProperty('--d2', c.c2);
    if (!D.open) {
      el.innerHTML = '<div class="drop" data-act="dropTap"><div class="dn o3 fit">' + DROP_NAMES[D.rar] + ' скриня</div><div class="capsule" id="capsule"></div><div class="dh o2">Торкнися, щоб покращити!</div><div class="taps">' + [0, 1, 2, 3].map((i) => '<i class="' + (i >= D.taps ? 'used' : '') + '"></i>').join('') + '</div></div>';
    } else {
      const it = D.items[0]; const v = itemVis(it); const more = D.items.length > 1 ? ' + ' + D.items.slice(1).map((x) => itemVis(x).t).join(', ') : '';
      el.innerHTML = '<div class="drop"><div class="dn o3 fit">' + DROP_NAMES[D.rar] + ' скриня</div><div class="reveal">' + v.ic.replace('class="ri"', 'class="rv"').replace('class="ico ri"', 'class="ico rv"') + '<div class="rt2 o3 fit">' + esc(v.t + more) + '</div><div class="rs2">' + esc(v.n) + '</div>' + B(S.drops.length ? 'Далі (' + S.drops.length + ')' : 'Забрати', 'dropDone', { c: 'green' }) + '</div></div>';
    }
    fitAll(el);
  },
  /* ---- бій ---- */
  play(ranked) {
    if (S.mode === 'training' && !ranked) { this.launch('training', false); return; }
    const mode = ranked ? pick(TEAM_MODES) : S.mode;
    this.matchmake(mode, ranked);
  },
  matchmake(mode, ranked) {
    const total = TEAM_MODES.includes(mode) ? 6 : 10;
    const friends = this.teamSlots.filter(Boolean).length;
    this.mm = { mode, ranked, total, n: 1 + Math.min(friends, total === 6 ? 2 : 1), t: 0, next: rand(0.25, 0.6), done: false };
    this.overlay('mm', true); this.renderMM(); Sound.play('match');
  },
  renderMM() {
    const m = this.mm, el = document.getElementById('s-mm'); const M = MODES[m.mode];
    el.innerHTML = '<div class="mm"><div class="mi">' + modeIcon(m.mode) + '</div><div class="mt o3 fit">' + (m.ranked ? 'Рейтинговий бій' : modeTitle(m.mode)) + '</div><div class="ms o2">Пошук бійців: <span data-mm>' + m.n + '/' + m.total + '</span></div><div class="dots">' + Array.from({ length: m.total }, (_, i) => '<i class="' + (i < m.n ? 'on' : '') + '"></i>').join('') + '</div>' + B('Скасувати', 'mmCancel', { c: 'red' }) + '</div>';
    void M; fitAll(el);
  },
  tickMM(dt) {
    const m = this.mm; if (!m || m.done) return;
    m.t += dt; m.next -= dt;
    if (m.next <= 0 && m.n < m.total) { m.n++; m.next = rand(0.12, 0.45); const el = document.querySelector('#s-mm [data-mm]'); if (el) el.textContent = m.n + '/' + m.total; const dots = $$('#s-mm .dots i'); if (dots[m.n - 1]) dots[m.n - 1].classList.add('on'); Sound.play('tab'); }
    if (m.n >= m.total && m.next <= -0.35) { m.done = true; this.launch(m.mode, m.ranked); }
  },
  launch(mode, ranked) {
    const sel = S.sel, b = S.b[sel];
    const mapId = mode === 'training' ? 'train' : currentMap(mode).id;
    const friends = this.teamSlots.filter(Boolean).map((f) => ({ name: f.name, brawler: f.brawler }));
    const skill = ranked ? clamp(0.32 + S.ranked.pts / 2000, 0.32, 0.95) : botSkill();
    if (this.overlays.drop) { this.overlay('drop', false); this.drop = null; }
    startMatch({ modeId: mode, mapId, brawler: sel, skin: b.skin, level: b.lvl, gad: b.gad, star: b.star, hyp: b.hyp, friends, skill, ranked: !!ranked });
    resetInput();
    this.overlay('mm', false);
    if (mode === 'training') { this.enterBattle(); return; }
    this.renderVS(); this.overlay('vs', true); this.vsT = 0.9; Sound.play('match');
  },
  renderVS() {
    const el = document.getElementById('s-vs'); const p = G.player;
    const card = (f) => '<div class="vs-card ' + (f.isPlayer ? 'me' : '') + '"><img alt="" src="' + portraitURL(f.def.id, f.skin, 128) + '"><div class="vn"><b class="o2 fit">' + esc(f.name) + '</b><small class="fit">' + f.def.name + ' · рівень ' + f.level + '</small></div></div>';
    const mapLine = '<div class="vs-map o2">' + esc(modeTitle(G.modeId)) + ' · ' + esc(G.map.name) + (G.cfg.ranked ? ' · рейтинг' : '') + '</div>';
    if (G.modeId === 'solo' || G.modeId === 'duo') {
      el.innerHTML = '<div class="vs-surv"><div class="t o3">' + (G.modeId === 'solo' ? '10 бійців' : '5 команд') + '</div><div class="row">' + G.fighters.map((f) => '<img alt="" class="' + (f.team === p.team ? 'me' : '') + '" src="' + portraitURL(f.def.id, f.skin, 128) + '">').join('') + '</div></div>' + mapLine;
    } else {
      el.innerHTML = '<div class="vs-side l">' + G.fighters.filter((f) => f.team === 0).map(card).join('') + '</div><div class="vs-side r">' + G.fighters.filter((f) => f.team === 1).map(card).join('') + '</div><div class="vs-mid o3">VS</div>' + mapLine;
    }
    fitAll(el);
  },
  enterBattle() {
    this.overlay('vs', false);
    this.show('battle');
    HUD.build(); beginCountdown();
    if (G.modeId === 'training') { G.state = 'play'; setBanner('ПОЛІГОН', 'info', 1.4); }
    Sound.startMusic('battle');
  },
  pauseBattle() {
    if (!G || this.cur !== 'battle' || G.state === 'end' || this.overlays.result) return;
    G.paused = true; resetInput();
    const train = G.modeId === 'training';
    openModal({ title: 'Пауза', body: '<div class="mlist"><div class="mrow2">' + modeIcon(G.modeId, '') + '<div class="mt3"><b>' + esc(modeTitle(G.modeId)) + ' · ' + esc(G.map.name) + '</b><small>' + (train ? 'Трофеї тут не втрачаються.' : 'Якщо покинеш бій, це рахується як поразка.') + '</small></div></div></div>', actions: [{ label: train ? 'Вийти' : 'Покинути', c: 'red', act: 'forfeit' }, { label: 'Продовжити', c: 'green', act: 'closeModal' }], onClose: () => { if (G) G.paused = false; } });
  },
  showResult(o) {
    const p = G.player; const train = G.modeId === 'training';
    const res = { modeId: G.modeId, brawler: p.def.id, result: o.result, rank: o.rank, ranked: G.cfg.ranked, mvp: o.mvp === p, stats: p.st };
    const out = applyMatchResult(res); this.lastRes = { res, out };
    G.paused = true; Sound.stopMusic(); if (HUD.el) HUD.el.classList.add('ended');
    const el = document.getElementById('s-result');
    const title = train ? 'Тренування' : o.rank ? (o.rank === 1 ? 'Перемога!' : '#' + o.rank + ' місце') : o.result === 'win' ? 'Перемога!' : o.result === 'lose' ? 'Поразка' : 'Нічия';
    let team = G.fighters.filter((f) => f.team === p.team && !f.dummy);
    if (o.rank && G.modeId === 'solo') { const others = G.fighters.filter((f) => f !== p).sort((a, b) => (G.teams[a.team].rank || 1) - (G.teams[b.team].rank || 1)).slice(0, 2); team = [p].concat(others); }
    const card = (f, i) => '<div class="res-card panel ' + (f === p ? 'me' : '') + '" style="animation-delay:' + i * 0.08 + 's">' + (o.mvp === f ? '<span class="ribbon mvp">MVP</span>' : '') + '<img alt="" src="' + portraitURL(f.def.id, f.skin, 160) + '"><div class="rn o2 fit">' + esc(f.name) + '</div><div class="rs"><span>' + ico('swords') + f.st.kills + '</span><span>' + ico('dmg') + fmtK(f.st.dmg) + '</span></div></div>';
    const chips = [];
    if (!train) {
      if (!res.ranked) chips.push('<div class="rwc ' + (out.trophies > 0 ? 'pos' : out.trophies < 0 ? 'neg' : '') + '">' + ico('trophy') + (out.trophies > 0 ? '+' : '') + out.trophies + '</div>');
      else chips.push('<div class="rwc ' + (out.ranked > 0 ? 'pos' : out.ranked < 0 ? 'neg' : '') + '">' + ico('rank') + (out.ranked > 0 ? '+' : '') + out.ranked + '</div>');
      chips.push('<div class="rwc">' + ico('xp') + '+' + out.xp + '</div>');
      chips.push('<div class="rwc">' + ico('token') + '+' + out.tokens + '</div>');
      chips.push('<div class="rwc">' + ico('coin') + '+' + out.coins + '</div>');
      if (out.dust) chips.push('<div class="rwc ev">' + ico('dust') + '+' + out.dust + '</div>');
      if (out.drop) chips.push('<div class="rwc">' + dropIcon(out.drop) + DROP_NAMES[out.drop] + '</div>');
    }
    const notes = [];
    if (out.quests.length) notes.push('Завдання виконано: ' + out.quests.map(questText).join('; '));
    if (out.lvlUp) notes.push('Новий рівень профілю: ' + S.lvl + '! +100 монет');
    if (out.tiers) notes.push('Новий рівень пропуску: ' + passTier());
    if (out.league >= 0) notes.push('Нова ліга: ' + LEAGUES[out.league].name + '!');
    const cls = o.rank ? (o.result === 'win' ? 'win' : 'lose') : o.result;
    el.innerHTML = '<div class="res"><div class="res-banner o3 ' + cls + '"><span class="fit">' + title + '</span></div><div class="res-sub o2 fit">' + esc(modeTitle(G.modeId)) + ' · ' + esc(G.map.name) + (res.ranked ? ' · рейтинговий бій' : '') + '</div><div class="res-team">' + team.map(card).join('') + '</div><div class="res-rw">' + chips.join('') + '</div>' + (notes.length ? '<div class="res-q o2">' + esc(notes.join(' · ')) + '</div>' : '') + '<div class="res-act">' + B('Вийти', 'resExit', { c: 'blue' }) + (train ? '' : B('Грати знову', 'resAgain', { c: 'yellow' })) + '</div></div>';
    this.overlay('result', true); fitAll(el);
  },
  exitBattle(again) {
    this.overlay('result', false); closeModal();
    G = null; resetInput();
    this.show('lobby');
    if (again) this.play(this.lastRes && this.lastRes.res.ranked);
    else setTimeout(() => this.maybeDrops(), 250);
  },
};
function onMatchOver(o) { UI.showResult(o); }

/* ---- екрани ---- */
const SCREENS = {
  load() {
    return '<div class="logo"><svg class="logo-bolt" viewBox="0 0 100 100" aria-hidden="true"><path d="M58 2L18 58h26L30 98 84 34H56z" fill="#fff6c2" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/></svg><div class="logo-word" data-t="GUN">GUN</div><br><div class="logo-rib o2">RUN</div></div>' +
      '<div class="load-hello"><img alt="" src="' + portraitURL(S.icon, 'base', 96) + '"><div><b>Вітаємо, ' + esc(S.name) + '</b>Рівень ' + S.lvl + '</div></div>' +
      '<div class="load-foot"><div class="load-pct o3" data-load>0%</div><div class="load-bar"><i data-loadbar></i></div><div class="load-tip o2">' + esc(pick(TIPS)) + '</div></div>';
  },
  lobby() {
    const sel = S.sel, b = S.b[sel], def = BR[sel], tot = totalTr();
    const nextRoad = ROAD.find((r) => r.t > tot); const prevRoad = ROAD.filter((r) => r.t <= tot).pop();
    const roadK = nextRoad ? clamp((tot - (prevRoad ? prevRoad.t : 0)) / (nextRoad.t - (prevRoad ? prevRoad.t : 0)), 0, 1) : 1;
    const roadClaim = ROAD.filter((r, i) => r.t <= tot && !S.road.includes(i)).length;
    const cm = currentMap(S.mode), M = MODES[S.mode];
    const pp = passProgress(); const qc = questsClaimable(); const upg = upgradesAvailable();
    const unseen = NEWS.filter((n) => n.id > S.newsSeen).length; const calOk = S.login.day !== dayKey();
    const lastMsg = S.club.chat[S.club.chat.length - 1];
    const slot = (i) => { const f = this.teamSlots[i]; return f ? '<button class="slot full s' + i + '" data-act="slot" data-arg="' + i + '"><span class="tag o2 fit">' + esc(f.name) + '</span></button>' : '<button class="slot s' + i + '" data-act="slot" data-arg="' + i + '" aria-label="Запросити друга">' + ico('plus') + '</button>'; };
    const wins = WIN_DROPS.map((r, i) => '<div class="w ' + (i === S.wins.n ? 'next' : '') + '">' + (i < S.wins.n ? ico('check') : dropIcon(r)) + '</div>').join('');
    return '<div class="l-top"><div class="grp">' +
      '<button class="btn dark prof" data-act="profile"><span class="av"><img alt="" src="' + portraitURL(S.icon, 'base', 96) + '"><span class="lv"><span class="o2">' + S.lvl + '</span></span></span><span class="pn"><span class="lbl o2 fit">' + esc(S.name) + '</span><span class="sub fit">Рівень ' + S.lvl + ' · ' + S.xp + '/' + xpNeed(S.lvl) + ' XP</span></span></button>' +
      '<button class="btn dark trb" data-act="road"><span class="ti">' + ico('trophy') + '</span><span class="tv"><span class="lbl o2 fit">' + fmt(tot) + '</span><span class="bar"><i style="width:' + Math.round(roadK * 100) + '%"></i></span></span>' + (roadClaim ? '<span class="badge">' + roadClaim + '</span>' : '') + '</button>' +
      '<button class="btn dark sq rankb" data-act="ranked" aria-label="Рейтинг">' + ico('rank') + '</button>' +
      '</div><div class="grp"><div class="l-cur">' + curPills() + '</div><button class="btn dark sq menub" data-act="menu" aria-label="Меню">' + ico('menu') + '</button></div></div>' +
      '<div class="lcol left">' +
      B('Магазин', 'shop', { c: 'dark', cls: 'side', ico: 'shop', extra: offerState({ id: 'gift' }).sold ? '' : '<span class="badge dot"></span>' }) +
      B('Бійці', 'brawlers', { c: 'dark', cls: 'side', ico: 'fist', extra: upg ? '<span class="badge">' + upg + '</span>' : '' }) +
      B('Івент', 'event', { c: 'dark', cls: 'side evside', ico: 'event', extra: (typeof evActive === 'function' && evActive() ? '<span class="badge dot"></span>' : '') + '<span class="sub" data-timer="event"></span>' }) +
      '</div>' +
      '<div class="lcol right">' +
      B('Новини', 'news', { c: 'dark', cls: 'side', ico: 'news', extra: unseen ? '<span class="badge">' + unseen + '</span>' : '' }) +
      B('Друзі', 'friends', { c: 'dark', cls: 'side', ico: 'friends' }) +
      B('Клуб', 'club', { c: 'dark', cls: 'side', ico: 'club' }) +
      B('Вхід', 'calendar', { c: 'dark', cls: 'side', ico: 'calendar', extra: (calOk ? '<span class="badge dot"></span>' : '') + '<span class="sub" data-timer="quest">' + fmtDur(secToMidnight()) + '</span>' }) + '</div>' +
      '<div class="spinzone" id="spinZone" aria-label="Покрути бійця пальцем"></div>' +
      '<div class="binfo" data-act="brawler" data-arg="' + sel + '"><div class="row">' + rankBadge(b.tr) + '<span class="trp">' + ico('trophy') + '<span class="o2">' + b.tr + '</span></span><span class="plv o2">' + b.lvl + '</span><span class="gears">' + ico('gadget', b.gad ? '' : 'off') + ico('starp', b.star ? '' : 'off') + ico('hyper', b.hyp ? '' : 'off') + '</span></div><div class="bn o3">' + def.name + '</div></div>' +
      slot(0) + slot(1) +
      '<button class="clubmsg" data-act="club" style="left:calc(50% - 395px);top:calc(50% - 150px)"><span class="cw">' + ico('club') + '<span class="fit">' + esc(lastMsg.who) + '</span></span><span class="ct">' + esc(lastMsg.txt) + '</span></button>' +
      '<button class="hero-hit" data-act="brawler" data-arg="' + sel + '" aria-label="' + def.name + '"></button>' +
      B('', 'skins', { c: 'dark', cls: 'sq hanger', ico: 'hanger', style: 'left:calc(50% - 215px)', aria: 'Скини' }) +
      (S.drops.length ? '<div class="dropq">' + B('Скриня ×' + S.drops.length, 'openDrop', { c: 'purple', extra: '' }) + '</div>' : '') +
      '<div class="wins" data-act="winsInfo"><span class="wins-tip o2">Перемоги дня ' + S.wins.n + '/6</span>' + wins + '</div>' +
      '<div class="l-bot">' +
      '<button class="btn passbtn" data-act="pass"><span class="pt">' + ico('pass') + '<span class="tt"><span class="lbl o2 fit">GUN-пас</span><span class="tier o2">' + passTier() + '</span></span></span><span class="bar"><i style="width:' + Math.round((pp.cur / pp.max) * 100) + '%"></i><span class="o2">' + pp.cur + '/' + pp.max + '</span></span></button>' +
      '<button class="btn questbtn" data-act="quests"><span class="timebub" data-timer="quest">' + fmtDur(secToMidnight()) + '</span>' + ico('quests') + '<span class="lbl o2 fit">Завдання</span>' + (qc ? '<span class="ribbon">Готово ' + qc + '</span>' : '<span class="ribbon">Нове</span>') + '</button>' +
      '<div class="spacer"></div>' +
      '<div class="modewrap"><button class="btn modebtn" data-act="modes" style="--m1:' + M.color + ';--m2:' + M.c2 + '"><span class="mi">' + modeIcon(S.mode) + '</span><span class="mt"><span class="mtime fit" data-timer="mode">Нова мапа за: ' + fmtDur(cm.left) + '</span><span class="mname o2 fit">' + esc(modeTitle(S.mode)) + '</span><span class="mmap o2 fit">' + esc(MAPS[cm.id].name) + '</span></span></button>' +
      '<button class="modeinfo" data-act="modeInfo" data-arg="' + S.mode + '" aria-label="Про режим">' + ico('info') + '</button></div>' +
      B('Грати', 'play', { c: 'yellow', cls: 'playbtn', o3: true }) +
      '</div>';
  },
  brawlers() {
    const list = BRAWLERS.slice().sort((a, b) => (S.b[b.id].owned - S.b[a.id].owned) || (S.bsort === 'tr' ? S.b[b.id].tr - S.b[a.id].tr : RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity)));
    const f = this.bfilter;
    const shown = list.filter((d) => !(d.story && !S.b[d.id].owned)).filter((d) => f === 'all' || (f === 'own' ? S.b[d.id].owned : !S.b[d.id].owned));
    const card = (d) => {
      const st = S.b[d.id]; const own = st.owned;
      const road = ROAD.find((r) => r.r.brawler === d.id);
      const lock = own ? '' : '<span class="lockinfo o2">' + ico('lock') + '<span>' + (road ? road.t + ' трофеїв' : d.story ? 'Сюжет' : d.rarity === 'ultra' ? 'Скриня 0.1%' : RARITY_PRICE[d.rarity] + ' кристалів') + '</span></span>';
      return '<button class="bcard ' + (own ? '' : 'locked ') + (S.sel === d.id ? 'sel' : '') + '" data-act="brawler" data-arg="' + d.id + '" style="' + rarStyle(d.rarity) + '"><img alt="" src="' + portraitURL(d.id, st.skin, 160) + '">' + (own ? '<span class="blv plv o2">' + st.lvl + '</span><span class="btr">' + ico('trophy') + '<span class="o2">' + st.tr + '</span></span>' : '') + (own && canUpgrade(d.id) ? '<span class="upg o2">↑</span>' : '') + lock + '<span class="bname"><span class="lbl o2 fit">' + d.name + '</span></span></button>';
    };
    const tab = (id, txt) => '<button class="tab ' + (f === id ? 'on' : '') + '" data-act="bfilter" data-arg="' + id + '">' + txt + '</button>';
    return header('Бійці') + '<div class="body" style="display:flex;flex-direction:column"><div class="bfilter"><div class="tabs">' + tab('all', 'Усі') + tab('own', 'Відкриті') + tab('lock', 'Закриті') + '</div><div class="tabs">' + '<button class="tab ' + (S.bsort !== 'tr' ? 'on' : '') + '" data-act="bsort" data-arg="rar">Рідкість</button><button class="tab ' + (S.bsort === 'tr' ? 'on' : '') + '" data-act="bsort" data-arg="tr">Трофеї</button></div><span class="count o2">Відкрито ' + ownedCount() + '/' + BRAWLERS.length + '</span></div><div class="scroller y" style="flex:1;min-height:0"><div class="bgrid">' + shown.map(card).join('') + '</div></div></div>';
  },
  brawler(id) {
    const d = BR[id], st = S.b[id], own = st.owned; const L = st.lvl, m = 1 + 0.1 * (L - 1), nm = 1 + 0.1 * L;
    const atk = d.attack, sup = d.super;
        const stat = (icon, lbl, val, up) => '<div class="stat">' + ico(icon) + '<div class="sv"><small class="fit">' + lbl + '</small><b class="o2 fit">' + val + (up ? '<em>' + up + '</em>' : '') + '</b></div></div>';
    const lvUp = own && L < MAX_LVL;
    const sc = (v) => Math.round(v * m), scn = (v) => (lvUp ? '+' + (Math.round(v * nm) - Math.round(v * m)) : '');
    const supDmg = sup.dmg ? Math.round(sup.dmg * m) + (sup.count ? ' × ' + sup.count : '') : sup.kind === 'zone' ? Math.round(sup.heal * m) + '/с' : sup.kind === 'turret' ? Math.round(3000 * m) + ' хп' : sup.kind === 'vortex' ? Math.round(sup.dps * m) + '/с' : sup.kind === 'wall' ? sup.len + ' блоків' : '—';
    const spd = d.speed >= 3.1 ? 'Дуже швидко' : d.speed >= 2.8 ? 'Швидко' : 'Нормально';
    const rng = atk.range >= 9 ? 'Дуже далеко' : atk.range >= 7 ? 'Далеко' : atk.range >= 4 ? 'Середньо' : 'Близько';
    const gear = (key, icon, info) => {
      const G2 = GEAR[key]; const has = st[key];
      let right;
      if (!own) right = '<span class="stt">Відкрий бійця</span>';
      else if (has) right = '<span class="stt ok">' + ico('check', '') + '</span>';
      else if (L < G2.lvl) right = '<span class="stt">Рівень сили ' + G2.lvl + '</span>';
      else right = B(fmt(G2.coins), 'buyGear', { c: S.coins >= G2.coins ? 'green' : 'dark', cls: 'sm', ico: 'coin', arg: id + ':' + key });
      return '<div class="abil ' + (has ? '' : 'lock') + '">' + ico(icon) + '<div class="at"><span class="an">' + esc(info.name || G2.name) + '<small>' + G2.name + '</small></span><span class="ad">' + esc(info.desc) + '</span></div><div class="aa">' + right + '</div></div>';
    };
    const skins = d.skins.map((s) => {
      const has = st.skins.includes(s.id), on = st.skin === s.id;
      const price = has ? (on ? '<span class="sp">Обрано</span>' : '<span class="sp">Вдягти</span>') : '<span class="sp">' + ico('gem') + '<span class="o2">' + s.price + '</span></span>';
      return '<button class="skin ' + (on ? 'on ' : '') + (has ? '' : 'lock') + '" data-act="skin" data-arg="' + id + ':' + s.id + '"><img alt="" src="' + portraitURL(id, s.id, 128) + '"><span class="sn o2 fit">' + esc(s.name) + '</span>' + price + '</button>';
    }).join('');
    const cost = upgradeCost(id);
    let actions;
    if (!own) {
      const road = ROAD.find((r) => r.r.brawler === id);
      if (d.rarity === 'ultra') actions = '<div class="stat" style="flex:1;height:70px">' + ico('lock') + '<div class="sv"><small class="fit">' + 'Ультра-боєць' + '</small><b class="o2 fit">' + (d.story ? 'Нагорода за сюжет на полігоні' : 'Тільки зі скрині · шанс 0.1%') + '</b></div></div>';
      else actions = (road ? '<div class="stat" style="flex:1;height:70px">' + ico('trophy') + '<div class="sv"><small class="fit">Трофейна дорога</small><b class="o2 fit">' + road.t + ' трофеїв</b></div></div>' : '') + B('Відкрити за ' + RARITY_PRICE[d.rarity], 'unlockBr', { c: S.gems >= RARITY_PRICE[d.rarity] ? 'green' : 'dark', ico: 'gem', arg: id });
    } else {
      const upBtn = cost ? '<button class="btn ' + (canUpgrade(id) ? 'green' : 'dark') + '" data-act="upgrade" data-arg="' + id + '"><span class="uplbl"><span class="lbl o2 fit">Покращити до ' + (L + 1) + '</span><span class="costs"><span class="o2">' + ico('pp') + cost.pp + '</span><span class="o2">' + ico('coin') + cost.coins + '</span></span></span></button>' : B('Максимальний рівень', 'noop', { c: 'purple', dis: true });
      actions = upBtn + B(S.sel === id ? 'Обрано' : 'Обрати', 'selectBr', { c: 'yellow', arg: id, dis: S.sel === id });
    }
    return header('Боєць') + '<div class="body"><div class="bd"><div class="bd-left"><div class="bd-stage" style="' + rarStyle(d.rarity) + '"><canvas></canvas><div class="bd-tags"><span class="chip" style="background:' + RARITY[d.rarity].c2 + '">' + RARITY[d.rarity].name + '</span><span class="chip" style="background:rgba(18,9,40,.6)">' + d.role + '</span></div></div><div class="bd-skins">' + skins + '</div></div>' +
      '<div class="bd-right"><div class="bd-head"><span class="bn o3 fit">' + d.name + '</span>' + (own ? rankBadge(st.tr) + '<span class="chip" style="background:rgba(18,9,40,.6);height:44px;font-size:20px">' + ico('trophy', '') + '<span class="o2">' + st.tr + '</span></span><span class="plv o2">' + L + '</span>' : '') + '</div>' +
      '<div class="bd-scroll scroller y"><div class="bd-bio">' + esc(d.bio) + '</div><div class="bd-stats">' +
      stat('heart', 'Здоров’я', sc(d.hp), scn(d.hp)) + stat('dmg', 'Атака', atk.kind === 'spread' || atk.kind === 'burst' ? sc(atk.dmg) + ' × ' + atk.count : sc(atk.dmg), lvUp ? '+' + (Math.round(atk.dmg * nm) - Math.round(atk.dmg * m)) : '') + stat('superI', 'Супер', supDmg) +
      stat('speed', 'Швидкість', spd) + stat('range', 'Дальність', rng) + stat('reload', 'Перезарядка', (d.reload * ((st.star && d.star.mods.reload) || 1)).toFixed(1) + ' с') + '</div>' +
      '<div class="abil"><span class="aico atk">' + ico('range') + '</span><div class="at"><span class="an">' + esc(atk.name) + '<small>Атака</small></span><span class="ad">' + esc(atk.desc) + '</span></div></div>' +
      '<div class="abil"><span class="aico sup">' + ico('superI') + '</span><div class="at"><span class="an">' + esc(sup.name) + '<small>Супер</small></span><span class="ad">' + esc(sup.desc) + '</span></div></div>' +
      gear('gad', 'gadget', d.gadget) + gear('star', 'starp', d.star) + gear('hyp', 'hyper', { name: 'Гіперзаряд', desc: 'Швидкість, шкода, щит і посилений супер на 5 секунд. ' + d.hyper.desc }) +
      '</div><div class="bd-act">' + actions + '</div></div></div></div>';
  },
  modes() {
    const card = (id) => {
      const M = MODES[id], cm = currentMap(id);
      return '<button class="mcard ' + (S.mode === id ? 'sel' : '') + '" data-act="pickMode" data-arg="' + id + '" style="--m1:' + M.color + ';--m2:' + M.c2 + '"><span class="mi">' + modeIcon(id) + '</span><span class="mt"><span class="chip">' + M.tag + '</span><span class="mname o2 fit">' + esc(M.name) + '</span><span class="mmap o2 fit">' + esc(MAPS[cm.id].name) + '</span><span class="mtime fit" data-timer="m:' + id + '">Нова мапа за: ' + fmtDur(cm.left) + '</span></span>' + (S.mode === id ? '<span class="selmark">' + ico('check') + '</span>' : '') + '</button>';
    };
    const extra = '<button class="mcard" data-act="training" style="--m1:#8a7bd6;--m2:#4b3d9a"><span class="mi">' + ico('mTrain') + '</span><span class="mt"><span class="chip">Тренування</span><span class="mname o2 fit">Полігон</span><span class="mmap o2 fit">Манекени й стрільці</span><span class="mtime fit">Без втрати трофеїв</span></span></button>' +
      '<button class="mcard" data-act="ranked" style="--m1:#2a6ad8;--m2:#1d2f80"><span class="mi">' + ico('rank') + '</span><span class="mt"><span class="chip">' + LEAGUES[leagueIdx(S.ranked.pts)].name + '</span><span class="mname o2 fit">Рейтингові бої</span><span class="mmap o2 fit">Випадковий режим 3 на 3</span><span class="mtime fit">Очки ліги замість трофеїв</span></span></button>';
    return header('Режими') + '<div class="body scroller y"><div class="mgrid">' + MODE_ORDER.map(card).join('') + extra + '</div></div>';
  },
  shop() {
    const offers = shopOffers();
    const card = (o) => {
      const st = offerState(o); const v = rewardVis(o.r);
      const tone = o.id === 'gift' || o.id === 'bonus' ? 'mint' : o.r.brawler ? '' : o.r.skin ? 'gold' : '';
      const big = v.ic.replace('class="ri"', 'class="big"').replace('class="ico ri"', 'class="ico big"');
      const btn = st.sold ? (o.id === 'bonus' ? B('<span data-timer="bonus">' + fmtDur(st.left) + '</span>', 'noop', { c: 'dark', dis: true }) : B('Куплено', 'noop', { c: 'dark', dis: true })) : priceBtn(o.price, 'buy', o.id);
      return '<div class="offer ' + tone + (st.sold ? ' sold' : '') + '" style="' + (o.r.brawler ? rarStyle(BR[o.r.brawler].rarity) + ';background:linear-gradient(var(--r1),var(--r2))' : '') + '"><div class="ot"><span class="lbl o2 fit">' + esc(o.title) + '</span></div><div class="ov">' + big + '<span class="amt o2 fit">' + esc(v.t) + '</span><span class="sub2 fit">' + esc(v.n) + '</span></div><div class="op">' + btn + '</div>' + (o.sale ? '<span class="sale o2">' + o.sale + '</span>' : '') + (st.sold && o.id !== 'bonus' ? '<span class="sold-l o2">Отримано</span>' : '') + '</div>';
    };
    const sec = (title, sub, list) => list.length ? '<div class="ssec"><div class="h3 o2">' + title + (sub ? ' <small>' + sub + '</small>' : '') + '</div><div class="srow">' + list.map(card).join('') + '</div></div>' : '';
    return header('Магазин') + '<div class="body"><div class="shop scroller x">' + sec('Новинки дня', 'щодня нові товари', offers.filter((o) => o.sec === 'new')) + sec('Пропозиції дня', 'оновлення через <span data-timer="quest">' + fmtDur(secToMidnight()) + '</span>', offers.filter((o) => o.sec === 'daily')) + sec('Кристали й скрині', '', offers.filter((o) => o.sec === 'gems')) + sec('Бійці', '', offers.filter((o) => o.sec === 'br')) + '</div></div>';
  },
  pass() {
    const tier = passTier(), pp = passProgress();
    const cell = (t, prem) => {
      const r = passReward(t, prem), v = rewardVis(r), reached = tier >= t;
      const claimed = (prem ? S.pass.cp : S.pass.cf).includes(t);
      const lockP = prem && !S.pass.prem;
      let btn = '';
      if (reached && !claimed && !lockP) btn = B('Забрати', 'passClaim', { c: 'green', cls: 'sm', arg: t + ':' + (prem ? 'p' : 'f') });
      return '<div class="cell ' + (prem ? 'prem ' : '') + (claimed ? 'got' : '') + '">' + v.ic + '<span class="ra o2 fit">' + esc(v.t) + '</span>' + btn + (claimed ? ico('check', 'gotmark') : '') + (lockP ? ico('lock', 'lockmark') : '') + '</div>';
    };
    let cols = '';
    for (let t = 1; t <= PASS_TIERS; t++) cols += '<div class="tier ' + (tier >= t ? 'reached ' : '') + (tier + 1 === t || (tier === PASS_TIERS && t === PASS_TIERS) ? 'cur' : '') + '">' + cell(t, false) + '<div class="tn"><b class="o2">' + t + '</b></div>' + cell(t, true) + '</div>';
    return header('GUN-пас') + '<div class="body"><div class="pass"><div class="pass-side panel"><div class="season o2">Сезон 1: Нічна арена</div><div class="tierbig">' + ico('pass') + '<div><small>Рівень пропуску</small><b class="o3">' + tier + '</b></div></div><div class="bar"><i style="width:' + Math.round((pp.cur / pp.max) * 100) + '%"></i><span class="o2">' + pp.cur + ' / ' + pp.max + '</span></div><div class="note">Жетони дають за кожен бій і за завдання. Кожні ' + PASS_COST + ' жетонів відкривають новий рівень.</div>' +
      (S.pass.prem ? '<div class="note"><b>Преміум активний.</b> Забирай нагороди з золотої доріжки.</div>' : B('Преміум за ' + PASS_PRICE, 'passBuy', { c: 'yellow', ico: 'gem' })) + '</div><div class="pass-track scroller x">' + cols + '</div></div></div>';
  },
  quests() {
    const list = this.qtab === 'daily' ? S.quests : S.wq;
    const card = (q) => {
      const icon = q.br ? '<img alt="" src="' + portraitURL(q.br, 'base', 64) + '">' : q.mode && q.mode !== 'surv' ? modeIcon(q.mode) : q.mode === 'surv' ? ico('mCrown') : ico('quests');
      const M = q.mode && MODES[q.mode] ? MODES[q.mode] : null;
      const btn = q.claimed ? B('Отримано', 'noop', { c: 'dark', cls: 'sm', dis: true }) : q.done ? B('Забрати', 'qClaim', { c: 'green', cls: 'sm', arg: q.id }) : '';
      return '<div class="qcard panel ' + (q.claimed ? 'claimed' : '') + '">' + (q.weekly ? '<span class="ribbon wtag">Сезонне</span>' : '') + '<div class="qh"><span class="qi" style="' + (M ? '--m1:' + M.color + ';--m2:' + M.c2 : '') + '">' + icon + '</span><div class="qtxt">' + esc(questText(q)) + '</div></div><div class="bar"><i style="width:' + Math.round((q.prog / q.n) * 100) + '%"></i><span class="o2">' + q.prog + ' / ' + q.n + '</span></div><div class="qf"><span class="qrw">' + ico('token') + '<span class="o2">' + q.rw + '</span></span>' + btn + '</div></div>';
    };
    const tab = (id, txt) => '<button class="tab ' + (this.qtab === id ? 'on' : '') + '" data-act="qtab" data-arg="' + id + '">' + txt + '</button>';
    return header('Завдання') + '<div class="body"><div class="qwrap"><div class="qtop"><div class="tabs">' + tab('daily', 'Щоденні') + tab('week', 'Сезонні') + '</div><span class="tmr">' + ico('calendar', '') + 'Нові через <span data-timer="' + (this.qtab === 'daily' ? 'quest' : 'week') + '">' + fmtDur(this.qtab === 'daily' ? secToMidnight() : secToWeekEnd()) + '</span></span></div><div class="qgrid">' + list.map(card).join('') + '</div></div></div>';
  },
  road() {
    const tot = totalTr(); const W = 176;
    let reachedX = 0;
    const nodes = ROAD.map((n, i) => {
      const reached = tot >= n.t, got = S.road.includes(i), v = rewardVis(n.r);
      if (reached) reachedX = 60 + i * W + W / 2;
      const btn = got ? '' : reached ? B('Забрати', 'roadClaim', { c: 'green', cls: 'sm', arg: i }) : '<span class="muted" style="font:700 14px/1 var(--font-body)">Ще ' + (n.t - tot) + '</span>';
      return '<div class="rnode ' + (reached ? 'reached' : '') + '"><div class="rcard panel ' + (got ? 'got' : '') + '">' + v.ic + '<span class="ra o2 fit">' + esc(v.t) + '</span>' + btn + (got ? ico('check', 'gotmark') : '') + '</div><span class="rt">' + ico('trophy') + n.t + '</span></div>';
    }).join('');
    const idx = ROAD.findIndex((n) => n.t > tot); const i0 = idx === -1 ? ROAD.length - 1 : idx;
    const prevT = i0 > 0 ? ROAD[i0 - 1].t : 0, nextT = ROAD[i0].t;
    const k = idx === -1 ? 1 : clamp((tot - prevT) / (nextT - prevT), 0, 1);
    const meX = idx === -1 ? 60 + (ROAD.length - 1) * W + W / 2 : 60 + (i0 - 1) * W + W / 2 + k * W;
    const lineW = 60 + ROAD.length * W;
    void reachedX;
    return header('Трофейна дорога') + '<div class="body"><div class="road scroller x"><div class="road-in" style="width:' + (lineW + 30) + 'px"><div class="road-line" style="width:' + lineW + 'px"><i style="width:' + Math.max(0, meX) + 'px"></i></div>' + nodes + '<div class="road-me" style="left:' + Math.max(30, meX) + 'px"><img alt="" src="' + portraitURL(S.icon, 'base', 96) + '"><span>' + tot + '</span></div></div></div></div>';
  },
  ranked() {
    const pts = S.ranked.pts, li = leagueIdx(pts), L = LEAGUES[li], N = LEAGUES[li + 1];
    const k = N ? (pts - L.min) / (N.min - L.min) : 1;
    const rows = LEAGUES.map((l, i) => {
      const v = rewardVis(l.reward); const reached = S.ranked.best >= l.min; const got = S.ranked.claimed.includes(i);
      const act = got ? ico('check', '') : reached ? B('Забрати', 'rkClaim', { c: 'green', cls: 'sm', arg: i }) : '<span class="muted" style="font:700 15px/1 var(--font-body)">з ' + l.min + ' очок</span>';
      return '<div class="rk-row panel ' + (i === li ? 'cur' : '') + '"><span class="lemb">' + leagueSvg(i) + '</span><div class="rn"><b class="o2 fit">' + l.name + '</b><small class="fit">' + (i === li ? 'Твоя ліга' : 'Від ' + l.min + ' очок') + '</small></div><div class="rr">' + v.ic.replace('class="ri"', '').replace('class="ico ri"', 'class="ico"') + '<span class="o2" style="font:900 18px/1 var(--font-body)">' + esc(v.t) + '</span>' + act + '</div></div>';
    }).join('');
    return header('Рейтингові бої') + '<div class="body"><div class="rk"><div class="rk-main panel"><span class="lemb">' + leagueSvg(li) + '<b class="o3">' + leagueDiv(pts) + '</b></span><div class="ln o3">' + L.name + '</div><div class="lp">' + pts + ' очок' + (N ? ' · до ліги «' + N.name + '» ' + (N.min - pts) : '') + '</div><div class="bar"><i style="width:' + Math.round(k * 100) + '%"></i></div><div class="note">Випадковий режим 3 на 3 із сильнішими суперниками. Перемога +25 очок, поразка −15. Трофеї бійців не змінюються.</div>' + B('Грати', 'playRanked', { c: 'yellow', o3: true }) + '</div><div class="rk-ladder scroller y">' + rows + '</div></div></div>';
  },
  profile() {
    const icons = BRAWLERS.filter((d) => S.b[d.id].owned || S.icon === d.id).map((d) => { const own = S.b[d.id].owned; return '<button class="' + (S.icon === d.id ? 'on ' : '') + (own ? '' : 'lock') + '" data-act="setIcon" data-arg="' + d.id + '" aria-label="' + d.name + '"><img alt="" src="' + portraitURL(d.id, 'base', 96) + '"></button>'; }).join('');
    const fav = BRAWLERS.slice().sort((a, b) => S.b[b.id].tr - S.b[a.id].tr)[0];
    const ps = (icon, lbl, val) => '<div class="pstat panel">' + icon + '<div class="pv"><small class="fit">' + lbl + '</small><b class="o2 fit">' + val + '</b></div></div>';
    return header('Профіль') + '<div class="body"><div class="pf"><div class="pf-card panel"><div class="pf-av"><img alt="" src="' + portraitURL(S.icon, 'base', 160) + '"></div><div class="pf-name"><span class="lbl o3 fit">' + esc(S.name) + '</span>' + B('', 'editName', { c: 'blue', cls: 'sq', ico: 'edit', aria: 'Змінити ім’я' }) + '</div><div class="pf-lvl"><span class="lv"><b class="o2">' + S.lvl + '</b></span><span class="bar"><i style="width:' + Math.round((S.xp / xpNeed(S.lvl)) * 100) + '%"></i><span class="o2">' + S.xp + ' / ' + xpNeed(S.lvl) + ' XP</span></span></div><div class="h3 o2" style="align-self:flex-start">Іконка гравця</div><div class="pf-icons">' + icons + '</div></div>' +
      '<div class="pf-stats scroller y">' + ps(ico('trophy'), 'Трофеї', fmt(totalTr())) + ps(ico('trophy'), 'Рекорд трофеїв', fmt(S.best)) + ps(ico('fist'), 'Перемоги 3 на 3', S.stats.w3) + ps(ico('mCrown'), 'Перемоги соло', S.stats.wSolo) + ps(ico('mDuo'), 'Перемоги дуо', S.stats.wDuo) + ps(ico('swords'), 'Переможено суперників', S.stats.kills) + ps(ico('dmg'), 'Усього шкоди', fmtK(S.stats.dmg)) + ps(ico('starp'), 'Нагород MVP', S.stats.mvp) + ps(ico('person'), 'Бійців відкрито', ownedCount() + '/' + BRAWLERS.length) + ps('<img alt="" src="' + portraitURL(fav.id, 'base', 96) + '">', 'Найкращий боєць', fav.name) + ps(leagueSvg(leagueIdx(S.ranked.best)).replace('<svg', '<svg class="ico"'), 'Найвища ліга', LEAGUES[leagueIdx(S.ranked.best)].name) + ps(ico('quests'), 'Зіграно боїв', S.stats.m) + '</div></div></div>';
  },
  friends() {
    const inTeam = (f) => this.teamSlots.some((s) => s && s.id === f.id);
    const stTxt = { on: 'У мережі', game: 'У бою', off: 'Не в мережі' };
    const rows = S.friends.slice().sort((a, b) => ({ on: 0, game: 1, off: 2 }[a.st] - { on: 0, game: 1, off: 2 }[b.st])).map((f) => '<div class="frow panel"><img alt="" src="' + portraitURL(f.br, 'base', 96) + '"><div class="fi"><b class="o2 fit">' + esc(f.name) + '</b><small class="fit"><i class="st ' + f.st + '"></i>' + stTxt[f.st] + ' · ' + ico('trophy', '') + f.tr + '</small></div>' + (inTeam(f) ? B('У команді', 'uninvite', { c: 'blue', arg: f.id }) : B('Запросити', 'invite', { c: f.st === 'on' ? 'green' : 'dark', arg: f.id, dis: f.st !== 'on' })) + '</div>').join('');
    return header('Друзі') + '<div class="body"><div class="fr"><div class="fr-top panel">' + ico('friends', '') + '<span class="code">Твій код друга: <b>#ZRB' + (hashStr(S.name + S.created) % 900000 + 100000) + '</b></span>' + B('Додати друга', 'addFriend', { c: 'green', ico: 'plus' }) + '</div><div class="flist scroller y">' + rows + '</div></div></div>';
  },
  club() {
    const C = S.club; const sum = C.members.reduce((s, m) => s + m.tr, 0) + totalTr();
    const all = C.members.concat([{ name: S.name, role: 'Учасник', tr: totalTr(), br: S.icon, on: true, me: true }]).sort((a, b) => b.tr - a.tr);
    const mem = all.map((m) => '<div class="mrow ' + (m.me ? 'me' : '') + '"><img alt="" src="' + portraitURL(m.br, 'base', 64) + '"><div class="mi2"><b class="fit">' + esc(m.name) + '</b><small class="fit">' + (m.on ? '● ' : '') + m.role + '</small></div><span class="mt2">' + ico('trophy') + m.tr + '</span></div>').join('');
    const msgs = C.chat.map((m) => '<div class="msg ' + (m.me ? 'me' : '') + '"><b>' + esc(m.who) + '</b><span>' + esc(m.txt) + '</span></div>').join('');
    return header('Клуб') + '<div class="body"><div class="cl"><div class="cl-info panel"><div class="cl-head">' + ico('club') + '<div class="cn"><b class="o2 fit">' + esc(C.name) + '</b><small class="fit">' + C.tag + ' · відкритий</small></div></div><div class="cl-sum"><div>' + ico('trophy') + '<span class="o2 fit">' + fmtK(sum) + '</span></div><div>' + ico('person') + '<span class="o2">' + all.length + '/30</span></div></div><div class="members scroller y">' + mem + '</div></div><div class="chat panel"><div class="msgs scroller y">' + msgs + '</div><form class="chat-in" data-form="chat"><input id="chatInput" maxlength="80" placeholder="Напиши повідомлення…" autocomplete="off" aria-label="Повідомлення в клуб">' + B('', 'sendChat', { c: 'green', ico: 'send', aria: 'Надіслати' }) + '</form></div></div></div>';
  },
  news() {
    S.newsSeen = Math.max(S.newsSeen, ...NEWS.map((n) => n.id)); saveSoon();
    const imgs = ['kometa', 'kometa', 'klepka', 'burmylo'];
    return header('Новини') + '<div class="body"><div class="news scroller x">' + NEWS.map((n, i) => '<div class="ncard panel" style="--n1:' + n.color + ';--n2:' + shade(n.color, -0.45) + '"><div class="nb"><span class="chip">' + n.tag + '</span><img alt="" src="' + portraitURL(imgs[i % imgs.length], 'base', 160) + '"></div><div class="nt o2">' + esc(n.title) + '</div><div class="nd">' + esc(n.date) + '</div><div class="nx">' + esc(n.text) + '</div></div>').join('') + '</div></div>';
  },
};
