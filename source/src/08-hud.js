/* ===================== HUD БОЮ ===================== */
const HUD = {
  el: null, cache: {}, lastFeed: '', bannerKey: '',
  build() {
    const root = document.getElementById('hud');
    const p = G.player, M = G.modeId;
    let score = '';
    const gemI = ICONS.mGem, side = (t, inner) => '<div class="sc-side t' + t + '">' + inner + '</div>';
    if (M === 'gem') score = side(0, '<span class="sc-ico">' + ico('mGem') + '</span><b class="o2" data-h="s0">0</b>') + '<div class="sc-mid"><span class="sc-clock o2" data-h="clk"></span><span class="sc-cd o2" data-h="cd"></span></div>' + side(1, '<b class="o2" data-h="s1">0</b><span class="sc-ico">' + ico('mGem') + '</span>');
    else if (M === 'ball') score = side(0, '<span class="sc-ico">' + ico('mBall') + '</span><b class="o2" data-h="s0">0</b>') + '<div class="sc-mid"><span class="sc-clock o2" data-h="clk"></span><span class="sc-cd o2" data-h="ot"></span></div>' + side(1, '<b class="o2" data-h="s1">0</b><span class="sc-ico">' + ico('mBall') + '</span>');
    else if (M === 'bounty') score = side(0, '<span class="sc-ico">' + ico('mStar') + '</span><b class="o2" data-h="s0">0</b>') + '<div class="sc-mid"><span class="sc-clock o2" data-h="clk"></span></div>' + side(1, '<b class="o2" data-h="s1">0</b><span class="sc-ico">' + ico('mStar') + '</span>');
    else if (M === 'zone' || M === 'heist') score = side(0, '<span class="sc-ico">' + ico(M === 'zone' ? 'mZone' : 'mSafe') + '</span><span class="sc-bar"><i data-h="b0"></i></span><b class="o2 sm" data-h="s0">0%</b>') + '<div class="sc-mid"><span class="sc-clock o2" data-h="clk"></span></div>' + side(1, '<b class="o2 sm" data-h="s1">0%</b><span class="sc-bar"><i data-h="b1"></i></span><span class="sc-ico">' + ico(M === 'zone' ? 'mZone' : 'mSafe') + '</span>');
    else if (M === 'knockout') score = side(0, '<span class="pips" data-h="r0"></span><span class="heads" data-h="a0"></span>') + '<div class="sc-mid"><span class="sc-clock o2 sm" data-h="rnd"></span></div>' + side(1, '<span class="heads" data-h="a1"></span><span class="pips red" data-h="r1"></span>');
    else if (M === 'solo' || M === 'duo') score = '<div class="sc-surv"><span class="sc-ico">' + ico('person') + '</span><b class="o2" data-h="left">10</b><span class="sc-lbl o2 fit">залишилось</span></div><div class="sc-gas o2" data-h="gas"></div>';
    else score = '<div class="sc-surv wide"><span class="sc-ico">' + ico('mTrain') + '</span><span class="sc-lbl o2 fit">ПОЛІГОН</span></div>';
    void gemI;
    root.innerHTML =
      '<div class="hud-top">' +
      (G.modeId === 'training' ? '<button class="btn dark sq hud-pause" data-act="pause" aria-label="Пауза">' + ico('pause') + '</button>' : '') +
      '<div class="hud-score m-' + M + '">' + score + '</div>' +
      '<div class="hud-right"><button class="btn dark sq hud-emote" data-act="emotes" aria-label="Емоції">' + ico('emote') + '</button><div class="feed" data-h="feed"></div></div>' +
      '</div>' +
      '<div class="hud-banner" data-h="banner"></div>' + (S.settings.fps ? '<div class="fpsbox" data-h="fps"></div>' : '') +
      '<div class="hud-msg o2" data-h="msg"></div>' +
      '<div class="emote-panel" id="emotePanel">' + PINS.map((e, i) => '<button class="pin" data-act="pin" data-arg="' + i + '">' + e + '</button>').join('') + '</div>' +
      '<div class="ctl move" id="cMove"><div class="ctl-base"></div><div class="ctl-knob"></div></div>' +
      '<div class="ctl atk" id="cAtk"><div class="ctl-ring"></div><div class="ctl-knob">' + ico('range') + '</div><span class="ctl-ball">' + ico('mBall') + '</span></div>' +
      '<div class="ctl sup" id="cSup"><div class="ctl-ring" data-h="supRing"></div><div class="ctl-knob">' + ico('superI') + '</div></div>' +
      '<div class="ctl gad" id="cGad"><div class="ctl-knob">' + ico('gadget') + '</div><span class="gpips" data-h="gp"><i></i><i></i><i></i></span><span class="gcd" data-h="gcd"></span></div>' +
      '<div class="ctl hyp" id="cHyp"><div class="ctl-ring" data-h="hypRing"></div><div class="ctl-knob">' + ico('hyper') + '</div></div>' +
      (SCALE.touch ? '' : '<div class="hud-keys">WASD — рух · ЛКМ — атака · ПКМ або E — супер · Q — гаджет · F — гіпер</div>');
    this.el = root; this.cache = {}; this.lastFeed = ''; this.bannerKey = '';
    this.h = {}; root.querySelectorAll('[data-h]').forEach((n) => { this.h[n.dataset.h] = n; });
    this.c = { move: document.getElementById('cMove'), atk: document.getElementById('cAtk'), sup: document.getElementById('cSup'), gad: document.getElementById('cGad'), hyp: document.getElementById('cHyp') };
    this.c.gad.style.display = p.hasGad ? '' : 'none';
    this.c.hyp.style.display = p.hasHyp ? '' : 'none';
    this.layout(); fitAll(root);
  },
  layout() {
    if (!this.c) return; layoutControls();
    const pos = (el, c, k) => { el.style.left = c.x - c.r + 'px'; el.style.top = c.y - c.r + 'px'; el.style.width = c.r * 2 + 'px'; el.style.height = c.r * 2 + 'px'; el.style.setProperty('--ks', (c.r / CTRL_DEF_R[k]).toFixed(3)); };
    pos(this.c.atk, CTRL.atk, 'atk'); pos(this.c.sup, CTRL.sup, 'sup'); pos(this.c.gad, CTRL.gad, 'gad'); pos(this.c.hyp, CTRL.hyp, 'hyp');
    this.c.move.style.setProperty('--ks', (CTRL.moveR / 68).toFixed(3));
    this.el.style.setProperty('--ba', S.settings.btnAlpha || 1);
    this.joyVisual();
  },
  set(key, val, prop) { if (this.cache[key] === val) return; this.cache[key] = val; const n = this.h[key]; if (!n) return; if (prop) n.style[prop] = val; else n.textContent = val; },
  press(name) { const el = this.c && this.c[name]; if (!el) return; el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); },
  joyVisual() {
    if (!this.c) return;
    const jm = Input.joyMove, mv = this.c.move, R0 = CTRL.moveR;
    const bx = jm ? jm.bx : CTRL.home.x, by = jm ? jm.by : CTRL.home.y;
    mv.style.transform = 'translate(' + (bx - R0) + 'px,' + (by - R0) + 'px)'; mv.style.width = mv.style.height = R0 * 2 + 'px';
    mv.classList.toggle('on', !!jm);
    mv.lastChild.style.transform = 'translate(' + (jm ? jm.kx : 0) + 'px,' + (jm ? jm.ky : 0) + 'px)';
    const j = Input.joy;
    this.c.atk.lastChild.previousSibling.style.transform = j && j.kind === 'attack' ? 'translate(' + j.dx * 0.6 + 'px,' + j.dy * 0.6 + 'px)' : '';
    this.c.sup.lastChild.style.transform = j && j.kind === 'super' ? 'translate(' + j.dx * 0.6 + 'px,' + j.dy * 0.6 + 'px)' : '';
    this.c.atk.classList.toggle('drag', !!(j && j.kind === 'attack') || !!(Input.mouseAim && Input.mouseAim.kind === 'attack'));
    this.c.sup.classList.toggle('drag', !!(j && j.kind === 'super'));
  },
  update() {
    if (!G || !this.el) return;
    if (this.h.fps) { const now = performance.now(); this._fn = (this._fn || 0) + 1; if (!this._ft) this._ft = now; if (now - this._ft >= 500) { this.set('fps', Math.round(this._fn * 1000 / (now - this._ft)) + ' FPS'); this._fn = 0; this._ft = now; } }
    const p = G.player, M = G.modeId, T = G.teams;
    if (G.mode.time > 0) this.set('clk', fmtClock(G.clock));
    const mine = p.team, other = 1 - mine;
    if (M === 'gem') {
      this.set('s0', String(T[0].score)); this.set('s1', String(T[1].score));
      if (G.gemCd) { this.set('cd', String(Math.ceil(G.gemCd.t))); this.h.cd.className = 'sc-cd o2 on ' + (G.gemCd.team === mine ? 'good' : 'bad'); }
      else { this.set('cd', ''); this.h.cd.className = 'sc-cd o2'; }
    } else if (M === 'ball' || M === 'bounty') {
      this.set('s0', String(Math.round(T[0].score))); this.set('s1', String(Math.round(T[1].score)));
      if (M === 'ball') this.set('ot', G.overtime ? 'ДОДАТКОВИЙ' : '');
    } else if (M === 'zone' || M === 'heist') {
      const a = Math.floor(T[0].score), b = Math.floor(T[1].score);
      this.set('s0', a + '%'); this.set('s1', b + '%'); this.set('b0', a + '%', 'width'); this.set('b1', b + '%', 'width');
    } else if (M === 'knockout') {
      const pip = (n) => '<i class="' + (n >= 1 ? 'on' : '') + '"></i><i class="' + (n >= 2 ? 'on' : '') + '"></i>';
      const heads = (t) => G.fighters.filter((f) => f.team === t).map((f) => '<i class="' + (f.dead ? 'dead' : '') + '"></i>').join('');
      const k0 = pip(G.roundWins[0]), k1 = pip(G.roundWins[1]), h0 = heads(0), h1 = heads(1);
      if (this.cache.r0 !== k0) { this.cache.r0 = k0; this.h.r0.innerHTML = k0; }
      if (this.cache.r1 !== k1) { this.cache.r1 = k1; this.h.r1.innerHTML = k1; }
      if (this.cache.a0 !== h0) { this.cache.a0 = h0; this.h.a0.innerHTML = h0; }
      if (this.cache.a1 !== h1) { this.cache.a1 = h1; this.h.a1.innerHTML = h1; }
      this.set('rnd', 'РАУНД ' + G.round);
    } else if (M === 'solo' || M === 'duo') {
      const alive = M === 'solo' ? G.fighters.filter((f) => !f.dead).length : countAliveTeams();
      this.set('left', String(alive));
      const g = G.gas; let gs = '';
      if (g) gs = G.time < g.start ? 'Туман через ' + Math.ceil(g.start - G.time) + 'с' : 'Туман звужується';
      this.set('gas', gs);
    }
    void other;
    // повідомлення
    let msg = '';
    if (p.dead && p.respawnT > 0) msg = 'Відродження через ' + Math.ceil(p.respawnT);
    else if (G.state === 'pause' && M === 'ball') msg = '';
    this.set('msg', msg);
    // банер
    const b = G.banner; const bk = b ? b.txt + b.kind + (b.max) : '';
    if (bk !== this.bannerKey) {
      this.bannerKey = bk; const el = this.h.banner;
      if (b) { el.className = 'hud-banner on ' + b.kind; el.innerHTML = '<span class="o3">' + esc(b.txt) + '</span>'; } else el.className = 'hud-banner';
    }
    // стрічка
    const now = G.time; const items = G.feed.filter((f) => now - f.t < 5);
    const fk = items.map((f) => (f.k ? f.k.id : 0) + '-' + f.v.id + '-' + f.t.toFixed(1)).join('|');
    if (fk !== this.lastFeed) {
      this.lastFeed = fk;
      this.h.feed.innerHTML = items.map((f) => {
        const side = (x) => (x ? (x.team === mine ? 'me' : 'en') : 'gas');
        const img = (x) => (x ? '<img alt="" src="' + portraitURL(x.def.id, x.skin, 64) + '">' : '<span class="kf-gas"></span>');
        return '<div class="kf"><span class="kf-p ' + side(f.k) + '">' + img(f.k) + '</span>' + ico('swords', 'kf-x') + '<span class="kf-p ' + side(f.v) + '">' + img(f.v) + '</span></div>';
      }).join('');
    }
    // кнопки
    const sc = Math.min(1, p.superC); this.set('supP', sc.toFixed(2)); if (this.cache.supP2 !== sc.toFixed(2)) { this.cache.supP2 = sc.toFixed(2); this.h.supRing.style.setProperty('--p', sc); }
    this.c.sup.classList.toggle('ready', sc >= 1 && !p.dead);
    this.c.atk.classList.toggle('ball', !!p.hasBall);
    this.c.atk.classList.toggle('empty', p.ammo < 1 && !p.hasBall);
    if (p.hasGad) {
      const g = p.gadLeft + '|' + (p.gadCd > 0 ? Math.ceil(p.gadCd) : 0);
      if (this.cache.gad !== g) { this.cache.gad = g; this.h.gp.innerHTML = '<i class="' + (p.gadLeft >= 1 ? 'on' : '') + '"></i><i class="' + (p.gadLeft >= 2 ? 'on' : '') + '"></i><i class="' + (p.gadLeft >= 3 ? 'on' : '') + '"></i>'; this.h.gcd.textContent = p.gadCd > 0 && p.gadLeft > 0 ? Math.ceil(p.gadCd) : ''; this.c.gad.classList.toggle('off', p.gadLeft <= 0 || p.gadCd > 0); }
    }
    if (p.hasHyp) {
      const hv = p.hyperT > 0 ? 1 : Math.min(1, p.hyperC);
      if (this.cache.hyp !== hv.toFixed(2)) { this.cache.hyp = hv.toFixed(2); this.h.hypRing.style.setProperty('--p', hv); }
      this.c.hyp.classList.toggle('ready', p.hyperC >= 1 && p.hyperT <= 0); this.c.hyp.classList.toggle('active', p.hyperT > 0);
    }
    const hide = G.state === 'end' || G.state === 'vs';
    if (this.cache.hide !== hide) { this.cache.hide = hide; this.el.classList.toggle('ended', hide); }
  },
};
