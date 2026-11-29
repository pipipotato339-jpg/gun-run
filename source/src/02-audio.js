/* ===================== ЗВУК ===================== */
const Sound = {
  ctx: null, master: null, sfx: null, mus: null, noiseBuf: null, last: {}, track: null, timer: null, step: 0, nextT: 0,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.gain.value = 0.85; this.master.connect(this.ctx.destination);
      this.sfx = this.ctx.createGain(); this.sfx.connect(this.master);
      this.mus = this.ctx.createGain(); this.mus.connect(this.master);
      const len = this.ctx.sampleRate; const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate); const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf; this.setVolumes();
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    } catch (e) { this.ctx = null; }
  },
  setVolumes() {
    if (!this.ctx) return;
    this.sfx.gain.value = S && S.settings.sfx ? 0.55 : 0;
    this.mus.gain.value = S && S.settings.music ? 0.2 : 0;
  },
  tone(f, dur, o) {
    const c = this.ctx; if (!c) return; o = o || {};
    const t = c.currentTime + (o.delay || 0);
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = o.type || 'square'; osc.frequency.setValueAtTime(f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + dur);
    const v = o.vol == null ? 0.3 : o.vol;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + (o.a || 0.006));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(o.dest || this.sfx); osc.start(t); osc.stop(t + dur + 0.03);
  },
  noise(dur, o) {
    const c = this.ctx; if (!c || !this.noiseBuf) return; o = o || {};
    const t = c.currentTime + (o.delay || 0);
    const src = c.createBufferSource(); src.buffer = this.noiseBuf;
    const f = c.createBiquadFilter(); f.type = o.ft || 'lowpass'; f.frequency.setValueAtTime(o.f || 2000, t);
    if (o.fto) f.frequency.exponentialRampToValueAtTime(o.fto, t + dur); f.Q.value = o.q || 0.7;
    const g = c.createGain(); const v = o.vol == null ? 0.3 : o.vol;
    g.gain.setValueAtTime(Math.max(0.0002, v), t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(o.dest || this.sfx); src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.03);
  },
  play(name, vol) {
    if (!this.ctx || !S || !S.settings.sfx) return;
    const now = performance.now(); if (this.last[name] && now - this.last[name] < 40) return; this.last[name] = now;
    const v = vol == null ? 1 : vol; if (v < 0.03) return;
    const T = this;
    switch (name) {
      case 'click': T.tone(620, 0.07, { type: 'triangle', vol: 0.22 * v, to: 980 }); break;
      case 'back': T.tone(540, 0.08, { type: 'triangle', vol: 0.18 * v, to: 320 }); break;
      case 'tab': T.tone(800, 0.05, { type: 'sine', vol: 0.2 * v }); break;
      case 'deny': T.tone(240, 0.09, { type: 'square', vol: 0.1 * v }); T.tone(180, 0.12, { type: 'square', vol: 0.1 * v, delay: 0.08 }); break;
      case 'shotgun': T.noise(0.16, { f: 2600, fto: 400, vol: 0.42 * v }); T.tone(150, 0.1, { vol: 0.1 * v, to: 60 }); break;
      case 'blast': T.noise(0.3, { f: 3000, fto: 200, vol: 0.5 * v }); T.tone(110, 0.25, { type: 'sawtooth', vol: 0.15 * v, to: 40 }); break;
      case 'pew': T.tone(880, 0.09, { vol: 0.1 * v, to: 300 }); break;
      case 'snipe': T.tone(1500, 0.18, { type: 'sawtooth', vol: 0.12 * v, to: 220 }); T.noise(0.07, { f: 5000, vol: 0.14 * v }); break;
      case 'laser': T.tone(1900, 0.32, { type: 'sawtooth', vol: 0.14 * v, to: 120 }); T.noise(0.2, { ft: 'highpass', f: 2000, vol: 0.1 * v }); break;
      case 'laser2': T.tone(1250, 0.06, { vol: 0.08 * v, to: 700 }); break;
      case 'throw': T.noise(0.2, { ft: 'bandpass', f: 500, fto: 1800, vol: 0.22 * v, q: 2 }); break;
      case 'boom': T.noise(0.45, { f: 1200, fto: 80, vol: 0.5 * v }); T.tone(90, 0.35, { type: 'sine', vol: 0.36 * v, to: 40 }); break;
      case 'punch': T.tone(130, 0.12, { vol: 0.22 * v, to: 50 }); T.noise(0.08, { f: 1500, vol: 0.22 * v }); break;
      case 'swish': T.noise(0.2, { ft: 'bandpass', f: 3200, fto: 800, vol: 0.3 * v, q: 1.5 }); break;
      case 'whirl': T.noise(0.4, { ft: 'bandpass', f: 600, fto: 3500, vol: 0.32 * v, q: 2 }); break;
      case 'slam': T.tone(75, 0.5, { type: 'sine', vol: 0.55 * v, to: 30 }); T.noise(0.4, { f: 800, fto: 60, vol: 0.45 * v }); break;
      case 'rocket': T.noise(0.3, { ft: 'bandpass', f: 900, fto: 300, vol: 0.3 * v, q: 3 }); break;
      case 'bloom': [523, 659, 784].forEach((f, i) => T.tone(f, 0.18, { type: 'sine', vol: 0.12 * v, delay: i * 0.05 })); break;
      case 'build': T.tone(300, 0.08, { vol: 0.12 * v }); T.tone(450, 0.08, { vol: 0.12 * v, delay: 0.09 }); T.tone(600, 0.12, { vol: 0.12 * v, delay: 0.18 }); break;
      case 'hit': T.tone(300, 0.05, { vol: 0.07 * v, to: 150 }); break;
      case 'hurt': T.tone(210, 0.12, { type: 'sawtooth', vol: 0.11 * v, to: 90 }); break;
      case 'ko': T.tone(620, 0.25, { vol: 0.14 * v, to: 80 }); T.noise(0.2, { f: 1500, vol: 0.15 * v }); break;
      case 'break': T.noise(0.25, { f: 1100, fto: 200, vol: 0.32 * v }); break;
      case 'gem': T.tone(1320, 0.08, { type: 'triangle', vol: 0.16 * v }); T.tone(1760, 0.12, { type: 'triangle', vol: 0.16 * v, delay: 0.06 }); break;
      case 'orb': T.tone(520, 0.12, { type: 'triangle', vol: 0.2 * v, to: 1040 }); break;
      case 'super': [660, 880, 1320].forEach((f, i) => T.tone(f, 0.12, { type: 'triangle', vol: 0.13 * v, delay: i * 0.06 })); break;
      case 'gadget': T.tone(440, 0.16, { type: 'sine', vol: 0.2 * v, to: 1200 }); break;
      case 'hyper': T.tone(220, 0.5, { type: 'sawtooth', vol: 0.12 * v, to: 880 }); T.tone(330, 0.5, { type: 'square', vol: 0.06 * v, to: 1320 }); break;
      case 'heal': T.tone(700, 0.25, { type: 'sine', vol: 0.13 * v, to: 1100 }); break;
      case 'kick': T.tone(170, 0.08, { type: 'sine', vol: 0.38 * v, to: 80 }); T.noise(0.05, { f: 3000, vol: 0.2 * v }); break;
      case 'goal': [523, 659, 784, 1047, 1319].forEach((f, i) => T.tone(f, 0.2, { vol: 0.1, delay: i * 0.08 })); T.noise(0.8, { ft: 'highpass', f: 1500, vol: 0.12 }); break;
      case 'win': [523, 659, 784, 1047].forEach((f, i) => T.tone(f, 0.28, { vol: 0.11, delay: i * 0.12 })); T.tone(1047, 0.6, { type: 'triangle', vol: 0.12, delay: 0.5 }); break;
      case 'lose': [392, 330, 262].forEach((f, i) => T.tone(f, 0.32, { type: 'triangle', vol: 0.14, delay: i * 0.18 })); break;
      case 'count': T.tone(880, 0.1, { vol: 0.1 }); break;
      case 'go': T.tone(1320, 0.3, { vol: 0.12 }); T.tone(660, 0.3, { type: 'triangle', vol: 0.12 }); break;
      case 'coin': T.tone(1568, 0.06, { type: 'square', vol: 0.08 }); T.tone(2093, 0.1, { type: 'square', vol: 0.08, delay: 0.05 }); break;
      case 'reward': [784, 988, 1175, 1568].forEach((f, i) => T.tone(f, 0.14, { type: 'triangle', vol: 0.12, delay: i * 0.07 })); break;
      case 'upgrade': [392, 523, 659, 784, 1047].forEach((f, i) => T.tone(f, 0.12, { vol: 0.09, delay: i * 0.06 })); break;
      case 'drop': T.noise(0.3, { ft: 'bandpass', f: 400, fto: 2500, vol: 0.2, q: 3 }); T.tone(300, 0.3, { type: 'sine', vol: 0.2, to: 900 }); break;
      case 'dropup': T.tone(600, 0.15, { type: 'triangle', vol: 0.16, to: 1200 }); T.tone(900, 0.2, { type: 'triangle', vol: 0.12, to: 1800, delay: 0.08 }); break;
      case 'empty': T.tone(220, 0.05, { vol: 0.07 }); break;
      case 'emote': T.tone(990, 0.06, { type: 'sine', vol: 0.14 }); T.tone(1320, 0.08, { type: 'sine', vol: 0.12, delay: 0.05 }); break;
      case 'match': T.tone(440, 0.12, { type: 'triangle', vol: 0.14 }); T.tone(660, 0.16, { type: 'triangle', vol: 0.14, delay: 0.1 }); break;
      case 'warn': T.tone(520, 0.12, { vol: 0.08 }); T.tone(520, 0.12, { vol: 0.08, delay: 0.2 }); break;
      default: break;
    }
  },
  /* Простий секвенсор для музики лобі й бою */
  midi(m) { return 440 * Math.pow(2, (m - 69) / 12); },
  startMusic(track) {
    if (!this.ctx) return;
    if (this.track === track) return;
    this.stopMusic(); this.track = track; this.step = 0; this.nextT = this.ctx.currentTime + 0.1;
    this.timer = setInterval(() => this.sched(), 60);
  },
  stopMusic() { if (this.timer) clearInterval(this.timer); this.timer = null; this.track = null; },
  sched() {
    const c = this.ctx; if (!c || !this.track) return;
    if (!S.settings.music) { this.nextT = c.currentTime + 0.1; return; }
    const lobby = this.track === 'lobby';
    const bpm = lobby ? 100 : 126; const stepDur = 60 / bpm / 4;
    while (this.nextT < c.currentTime + 0.18) {
      this.note(this.step, this.nextT, lobby, stepDur);
      this.nextT += stepDur; this.step = (this.step + 1) % 64;
    }
  },
  note(step, t, lobby, sd) {
    const bar = Math.floor(step / 16), s = step % 16, d = this.mus;
    const delay = Math.max(0, t - this.ctx.currentTime);
    if (lobby) {
      const chords = [[69, 72, 76], [65, 69, 72], [64, 67, 72], [62, 67, 71]], bass = [45, 41, 48, 43];
      const ch = chords[bar];
      if (s % 2 === 0) { const arp = [0, 1, 2, 1, 0, 2, 1, 2]; this.tone(this.midi(ch[arp[(s / 2) % 8]] + (s % 8 === 6 ? 12 : 0)), sd * 1.8, { type: 'triangle', vol: 0.09, dest: d, delay }); }
      if (s === 0 || s === 6 || s === 8 || s === 14) this.tone(this.midi(bass[bar]), sd * 3, { type: 'triangle', vol: 0.2, dest: d, delay });
      if (s === 0 || s === 8) this.tone(150, 0.16, { type: 'sine', vol: 0.3, to: 45, dest: d, delay });
      if (s === 4 || s === 12) this.noise(0.05, { ft: 'highpass', f: 6000, vol: 0.08, dest: d, delay });
    } else {
      const chords = [[62, 65, 69], [58, 62, 65], [60, 65, 69], [60, 64, 67]], bass = [38, 34, 41, 36];
      const ch = chords[bar];
      if (s % 2 === 0) this.tone(this.midi(bass[bar] + (s % 4 === 2 ? 12 : 0)), sd * 1.6, { type: 'square', vol: 0.07, dest: d, delay });
      if (s % 4 === 0) this.tone(150, 0.14, { type: 'sine', vol: 0.32, to: 42, dest: d, delay });
      if (s === 4 || s === 12) this.noise(0.12, { ft: 'bandpass', f: 1800, vol: 0.16, dest: d, delay, q: 0.8 });
      if (s % 2 === 1) this.noise(0.03, { ft: 'highpass', f: 7000, vol: 0.05, dest: d, delay });
      if (s === 0 || s === 10) this.tone(this.midi(ch[s === 0 ? 2 : 1] + 12), sd * 4, { type: 'triangle', vol: 0.05, dest: d, delay });
    }
  },
};
function vibrate(ms) { try { if (S && S.settings.vib && navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* не підтримується */ } }
