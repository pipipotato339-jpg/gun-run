'use strict';
/* ===================== УТИЛІТИ ===================== */
const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
const dist2 = (ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay; return dx * dx + dy * dy; };
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; else if (d < -Math.PI) d += TAU; return d; };
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function mulberry(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function hashStr(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const fmt = (n) => String(Math.max(0, Math.floor(n)));
function fmtK(n) { n = Math.floor(n); if (n >= 1e6) return (n / 1e6).toFixed(1).replace('.0', '') + 'M'; if (n >= 1e5) return Math.floor(n / 1e3) + 'K'; return String(n); }
function plural(n, f) { const a = Math.abs(n) % 100, b = a % 10; if (a > 10 && a < 20) return f[2]; if (b > 1 && b < 5) return f[1]; if (b === 1) return f[0]; return f[2]; }
function fmtDur(sec) {
  sec = Math.max(0, Math.floor(sec));
  const d = Math.floor(sec / 86400), h = Math.floor((sec % 86400) / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  if (d > 0) return d + 'д ' + h + 'год';
  if (h > 0) return h + 'год ' + m + 'хв';
  if (m > 0) return m + 'хв ' + s + 'с';
  return s + 'с';
}
function fmtClock(sec) { sec = Math.max(0, Math.ceil(sec)); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); }
function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function weekKey(d) { d = d || new Date(); const t = new Date(d); t.setHours(0, 0, 0, 0); const day = (t.getDay() + 6) % 7; t.setDate(t.getDate() - day); return 'w' + dayKey(t); }
function secToMidnight() { const n = new Date(); const m = new Date(n); m.setHours(24, 0, 0, 0); return (m - n) / 1000; }
function secToWeekEnd() { const n = new Date(); const day = (n.getDay() + 6) % 7; const m = new Date(n); m.setHours(24, 0, 0, 0); m.setDate(m.getDate() + (6 - day)); return (m - n) / 1000; }
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

/* ---- кольори ---- */
const _rgbCache = new Map();
function hexToRgb(h) {
  let v = _rgbCache.get(h); if (v) return v;
  let s = h.replace('#', ''); if (s.length === 3) s = s.split('').map((c) => c + c).join('');
  const n = parseInt(s, 16); v = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; _rgbCache.set(h, v); return v;
}
const _mixCache = new Map();
function mix(a, b, t) {
  const q = Math.round(clamp(t, 0, 1) * 20);
  const key = a + b + q; let v = _mixCache.get(key); if (v) return v;
  const A = hexToRgb(a), B = hexToRgb(b), k = q / 20;
  const r = Math.round(A[0] + (B[0] - A[0]) * k), g = Math.round(A[1] + (B[1] - A[1]) * k), bl = Math.round(A[2] + (B[2] - A[2]) * k);
  v = '#' + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
  _mixCache.set(key, v); return v;
}
const shade = (hex, amt) => (amt >= 0 ? mix(hex, '#ffffff', amt) : mix(hex, '#000000', -amt));
function rgba(hex, a) { const c = hexToRgb(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }

/* ---- полотно ---- */
function rrPath(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
}
function circPath(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.0001, r), 0, TAU); }
function ellPath(ctx, x, y, rx, ry, rot) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.0001, rx), Math.max(0.0001, ry), rot || 0, 0, TAU); }
function starPath(ctx, x, y, r1, r2, n, rot) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1; const a = (rot || -Math.PI / 2) + (i * Math.PI) / n; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  ctx.closePath();
}

/* ---- сховище ---- */
const Store = {
  key: 'zaruba-arena-save-v1',
  load() { try { const s = localStorage.getItem(this.key); return s ? JSON.parse(s) : null; } catch (e) { return null; } },
  save(d) { try { localStorage.setItem(this.key, JSON.stringify(d)); return true; } catch (e) { return false; } },
  clear() { try { localStorage.removeItem(this.key); } catch (e) { /* немає сховища */ } },
};

/* ---- мін-купа для A* ---- */
class MinHeap {
  constructor() { this.i = []; this.p = []; }
  get size() { return this.i.length; }
  push(idx, pr) {
    const I = this.i, P = this.p; let n = I.length; I.push(idx); P.push(pr);
    while (n > 0) { const m = (n - 1) >> 1; if (P[m] <= P[n]) break; [I[m], I[n]] = [I[n], I[m]]; [P[m], P[n]] = [P[n], P[m]]; n = m; }
  }
  pop() {
    const I = this.i, P = this.p; const top = I[0]; const li = I.pop(), lp = P.pop();
    if (I.length) {
      I[0] = li; P[0] = lp; let n = 0; const L = I.length;
      for (;;) { const a = 2 * n + 1, b = a + 1; let m = n; if (a < L && P[a] < P[m]) m = a; if (b < L && P[b] < P[m]) m = b; if (m === n) break; [I[m], I[n]] = [I[n], I[m]]; [P[m], P[n]] = [P[n], P[m]]; n = m; }
    }
    return top;
  }
}
