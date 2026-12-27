/* ===================== ВИПРАВЛЕННЯ МЕХАНІК ===================== */
/* 1. Ефекти влучань (вибух, ланцюг, отрута…) завдавали шкоди, яка знову запускала ті самі ефекти — без кінця. Тепер ефект не запускає сам себе. */
let M2_IN = 0;
const _m2hF = m2Hit;
m2Hit = function (b, s, t, got, m) { if (M2_IN) return; M2_IN = 1; try { return _m2hF(b, s, t, got, m); } finally { M2_IN = 0; } };
/* 2. Блискавка й лазер зовсім не заряджали супер */
let SPH_NOW = 0;
const _faF2 = fireAbility;
fireAbility = function (f, ab, ang, d, isSuper, hyper) { const k = !isSuper && ab && (ab.kind === 'chain' || ab.kind === 'laser'); if (!k) return _faF2(f, ab, ang, d, isSuper, hyper); const q = SPH_NOW; SPH_NOW = ab.kind === 'chain' ? 0.16 : ab.sph || 0.22; try { return _faF2(f, ab, ang, d, isSuper, hyper); } finally { SPH_NOW = q; } };
const _ddF2 = dealDamage;
dealDamage = function (t, amount, src, o) { if (SPH_NOW && !M2_IN && (!o || o.sph == null)) o = Object.assign({}, o, { sph: SPH_NOW }); return _ddF2(t, amount, src, o); };
/* 3. Оглушення перериває чергу пострілів; після смерті черга не продовжується */
const _ufF2 = updateFighter;
updateFighter = function (f, dt) { if (f.burst && (f.stunT > 0.05 || f.dead)) f.burst = null; return _ufF2(f, dt); };
/* 4. У виживанні з переможеного випадає половина зібраних кубів сили */
const _killF2 = kill;
kill = function (t, src) {
  const was = t && t.kind === 'fighter' && !t.dead, n = was && G && (G.modeId === 'solo' || G.modeId === 'duo') ? Math.min(5, Math.ceil((t.cubes || 0) / 2)) : 0; const r = _killF2(t, src);
  if (n && t.dead) { t.maxHp = Math.max(1, t.maxHp - 420 * t.cubes); t.cubes = 0; for (let i = 0; i < n; i++) spawnPickup('orb', t.x, t.y); }
  return r;
};
/* 5. Автоприціл: спершу той, у кого справді можна влучити (не за стіною), трохи пріоритету пораненим, і стріляє на випередження */
const _atF2 = autoTarget;
autoTarget = function (f, range) {
  const ab = f && f.def && f.def.attack; if (!ab || !G) return _atF2(f, range); const over = ab.kind === 'lob'; let best = null, bs = 1e9;
  for (const e of G.fighters) { if (e.dead || e.team === f.team || e.leap || e.horror || !e.vis[f.team]) continue; const d = dist(f.x, f.y, e.x, e.y); if (d > range + 0.6) continue; let sc = d + (e.hp / e.maxHp) * 1.2; if (!over && !losClear(f.x, f.y, e.x, e.y)) sc += 6; if (e.invuln > 0) sc += 5; if (sc < bs) { bs = sc; best = e; } }
  if (!best) return _atF2(f, range);
  const sp = ab.speed || (over ? 9 : 0); if (!sp || !(best.vx || best.vy)) return best;
  const t = Math.min(0.7, dist(f.x, f.y, best.x, best.y) / sp) * 0.75, x = best.x + clamp(best.vx || 0, -5, 5) * t, y = best.y + clamp(best.vy || 0, -5, 5) * t;
  return tAt(Math.floor(x), Math.floor(y)) === T_WALL ? best : Object.assign(Object.create(best), { x, y });
};
/* 6. Баланс: занадто сильних бійців послаблено, занадто слабких посилено (пораховано симуляцією всіх бійців) */
(function () { const B = "g604:0.55 g692:0.58 g871:0.59 g879:0.69 g204:0.69 g369:0.71 g545:0.74 g772:0.75 g877:0.76 drakosha:0.78 g116:0.79 g314:0.8 g599:0.81 g836:0.83 g260:0.9 g526:0.9 g364:0.9 g329:0.91 g313:0.92 g866:0.92 g869:0.94 g895:0.94 g833:0.94 g901:0.95 g873:0.95 g878:0.95 g73:0.95 g492:0.95 g41:0.96 g114:0.96 g270:0.96 g28:0.97 g685:0.98 g801:0.98 g862:0.99 g783:1.0 g729:1.17 khvylia:1.18 g470:1.19 g42:1.2 g546:1.2 g714:1.2 g375:1.21 g824:1.21 g690:1.26 g447:1.27 g404:1.28 g338:1.3 g527:1.3 g350:1.31 g644:1.32 g760:1.32 g298:1.34 g62:1.35 g334:1.35 g534:1.35 klepka:1.35 g90:1.35 g207:1.35 g650:1.35 g218:1.35 g258:1.35 g679:1.35 g198:1.35 g354:1.35 g390:1.35 g111:1.35 g122:1.35 g346:1.35 g463:1.35 g76:1.35 g318:1.35 g167:1.35"; for (const q of B.split(' ')) { const [id, k] = q.split(':'), d = BR[id]; if (d && d.attack && d.attack.dmg) d.attack.dmg = Math.round(d.attack.dmg * +k); } })();
