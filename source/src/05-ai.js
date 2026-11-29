/* ===================== ШІ БОТІВ ===================== */
function makeAI(skill) {
  return {
    skill, think: rand(0, 0.3), target: null, obj: null, goal: null, path: null, pi: 0, pathT: 0, pathGoal: null, direct: false,
    strafe: Math.random() < 0.5 ? 1 : -1, strafeT: rand(0.5, 1.5), react: 0.6, shotT: rand(0.3, 0.8), stuckT: 0, lx: 0, ly: 0,
    offX: rand(-2.5, 2.5), offY: rand(-1.5, 1.5), role: Math.random() < 0.34 ? 'def' : 'atk', superT: 0, gadT: rand(1, 3),
    retreat: false, wanderT: 0, wander: null, emoteT: rand(10, 25),
  };
}
function nearestPickup(f, kind, maxD) {
  let best = null, bd = maxD * maxD;
  for (const p of G.pickups) { if (p.kind !== kind || p.age < 0.3) continue; const d2 = dist2(f.x, f.y, p.x, p.y); if (d2 < bd) { bd = d2; best = p; } }
  return best;
}
function nearestBox(f, maxD) {
  let best = null, bd = maxD * maxD;
  for (const o of G.objs) { if (o.dead || o.kind !== 'box') continue; const d2 = dist2(f.x, f.y, o.x, o.y); if (d2 < bd) { bd = d2; best = o; } }
  return best;
}
function aiUpdate(f, dt) {
  const ai = f.bot;
  ai.think -= dt; ai.shotT -= dt; ai.strafeT -= dt; ai.pathT -= dt; ai.superT -= dt; ai.gadT -= dt; ai.wanderT -= dt; ai.emoteT -= dt;
  if (ai.strafeT <= 0) { ai.strafe = -ai.strafe; ai.strafeT = rand(0.5, 1.6) * (1.3 - ai.skill * 0.5); }
  if (ai.think <= 0) { ai.think = lerp(0.42, 0.18, ai.skill) + rand(0, 0.1); aiThink(f, ai); }
  if (ai.emoteT <= 0) { ai.emoteT = rand(15, 35); if (Math.random() < 0.3) emote(f, pick(PINS)); }
  aiMove(f, ai, dt);
  aiShoot(f, ai, dt);
}
function aiThink(f, ai) {
  let best = null, bs = 1e9;
  const calm = (G.modeId === 'solo' || G.modeId === 'duo') && G.time < 45 && !(G.gas && G.time > G.gas.start) && G.time - f.lastHurt > 3;
  for (const e of G.fighters) {
    if (e.dead || e.team === f.team || e.leap || !e.vis[f.team]) continue;
    const d = dist(f.x, f.y, e.x, e.y); if (d > 12) continue;
    if (calm && d > 4.5) continue;
    let s = d + (e.hp / e.maxHp) * 3;
    if (e === ai.target) s -= 1.5;
    if (e.hasBall) s -= 2.5;
    if (s < bs) { bs = s; best = e; }
  }
  if (best && !ai.target) ai.react = lerp(0.7, 0.15, ai.skill);
  else if (best && ai.target !== best) ai.react = Math.max(ai.react, lerp(0.35, 0.08, ai.skill));
  ai.target = best; ai.obj = null;
  const hpR = f.hp / f.maxHp;
  const thr = lerp(0.22, 0.38, ai.skill) + (G.modeId === 'bounty' ? f.bounty * 0.02 : 0);
  ai.retreat = !!best && hpR < thr && dist(f.x, f.y, best.x, best.y) < 8 && !f.hasBall && !f.dummy;
  const MA = MODE_AI[G.modeId];
  let goal = MA ? MA(f, ai, best) : combatGoal(f, ai, best);
  if (ai.retreat) goal = retreatGoal(f, ai, best);
  if (G.gas && G.time > G.gas.start - 3) {
    const m = G.gas.inset + 1.8;
    if (f.x < m || f.y < m || f.x > G.w - m || f.y > G.h - m) goal = { x: G.w / 2 + ai.offX, y: G.h / 2 + ai.offY, tol: 1 };
    else if (goal && (goal.x < m || goal.y < m || goal.x > G.w - m || goal.y > G.h - m)) goal = { x: clamp(goal.x, m, G.w - m), y: clamp(goal.y, m, G.h - m), tol: goal.tol };
  }
  if (!goal) goal = { x: f.x, y: f.y, tol: 0.5, hold: true };
  ai.goal = goal;
  if (goal.hold) { ai.path = null; ai.direct = true; }
  else {
    ai.direct = walkClear(f.x, f.y, goal.x, goal.y, f.r);
    if (!ai.direct) {
      const changed = !ai.pathGoal || dist(ai.pathGoal.x, ai.pathGoal.y, goal.x, goal.y) > 1.5;
      if (!ai.path || changed || ai.pathT <= 0) { ai.path = findPath(f.x, f.y, goal.x, goal.y); ai.pi = 0; ai.pathT = 1.2; ai.pathGoal = { x: goal.x, y: goal.y }; }
      if (ai.path) while (ai.pi < ai.path.length - 1 && walkClear(f.x, f.y, ai.path[ai.pi + 1].x, ai.path[ai.pi + 1].y, f.r)) ai.pi++;
    } else ai.path = null;
  }
  aiAbilities(f, ai, best);
}
function combatGoal(f, ai, t) {
  if (!t) return null;
  const a = f.def.attack; const d = dist(f.x, f.y, t.x, t.y);
  let pref;
  if (a.kind === 'melee' || a.kind === 'dash') pref = 0.6;
  else if (a.kind === 'lob') pref = a.range * 0.8;
  else pref = a.range * (a.kind === 'spread' ? 0.55 : 0.72);
  if (t.hp < f.hp * 0.6) pref *= 0.8;
  const los = a.kind === 'lob' || losClear(f.x, f.y, t.x, t.y);
  if (d > pref + 0.8 || !los) return { x: t.x, y: t.y, tol: los ? pref : 0.5 };
  if (d < pref - 1.2 && a.kind !== 'melee' && a.kind !== 'dash') { const ang = Math.atan2(f.y - t.y, f.x - t.x); return { x: f.x + Math.cos(ang) * 2, y: f.y + Math.sin(ang) * 2, tol: 0.4 }; }
  return { x: f.x, y: f.y, tol: 99, hold: true };
}
function retreatGoal(f, ai, t) {
  const ang = Math.atan2(f.y - t.y, f.x - t.x);
  let gx = f.x + Math.cos(ang) * 4, gy = f.y + Math.sin(ang) * 4;
  if (TEAM_MODES.includes(G.modeId)) { gx = lerp(gx, f.spawn.x, 0.5); gy = lerp(gy, f.spawn.y, 0.5); }
  return { x: clamp(gx, 1, G.w - 1), y: clamp(gy, 1, G.h - 1), tol: 0.6 };
}
function survivalGoal(f, ai, t) {
  const hpR = f.hp / f.maxHp;
  if (t) { if (hpR > 0.45 || t.hp < f.hp) return combatGoal(f, ai, t); return retreatGoal(f, ai, t); }
  const orb = nearestPickup(f, 'orb', 9); if (orb) return { x: orb.x, y: orb.y, tol: 0.1 };
  if (G.modeId === 'duo') { const mate = G.fighters.find((m) => m !== f && m.team === f.team && !m.dead); if (mate && dist(f.x, f.y, mate.x, mate.y) > 6) return { x: mate.x, y: mate.y, tol: 3 }; }
  const box = nearestBox(f, 16);
  if (box) { ai.obj = box; const rng = Math.min(atkRange(f) * 0.7, 5); const ang = Math.atan2(f.y - box.y, f.x - box.x); return { x: box.x + Math.cos(ang) * rng, y: box.y + Math.sin(ang) * rng, tol: 0.6 }; }
  if (!ai.wander || ai.wanderT <= 0 || dist(f.x, f.y, ai.wander.x, ai.wander.y) < 1) { ai.wander = { x: G.w / 2 + rand(-6, 6), y: G.h / 2 + rand(-6, 6) }; ai.wanderT = 6; }
  return { x: ai.wander.x, y: ai.wander.y, tol: 1 };
}
const MODE_AI = {
  gem(f, ai, t) {
    const my = teamGems(f.team), their = teamGems(1 - f.team);
    if (f.gems >= 4 || (my >= 10 && my > their && f.gems > 0)) {
      if (t && dist(f.x, f.y, t.x, t.y) < 4) return combatGoal(f, ai, t);
      return { x: f.spawn.x + ai.offX, y: f.spawn.y + (f.team === 0 ? -3 : 3), tol: 1.2 };
    }
    const g = nearestPickup(f, 'gem', 10);
    if (g && (!t || dist(f.x, f.y, g.x, g.y) < dist(f.x, f.y, t.x, t.y) + 1)) return { x: g.x, y: g.y, tol: 0.15 };
    if (t) return combatGoal(f, ai, t);
    const m = G.mine; return { x: m.x + ai.offX, y: m.y + (f.team === 0 ? 2.5 : -2.5) + ai.offY * 0.5, tol: 1 };
  },
  ball(f, ai, t) {
    const b = G.ball, eg = G.goals[1 - f.team], og = G.goals[f.team], dir = f.team === 0 ? -1 : 1;
    if (b.carrier === f) {
      let ex = 0, n = 0;
      for (const e of G.fighters) if (!e.dead && e.team !== f.team && dist(e.x, e.y, f.x, f.y) < 6) { ex += e.x; n++; }
      let lane = eg.x; if (n) lane = ex / n < f.x ? Math.min(G.w - 3, f.x + 2.5) : Math.max(3, f.x - 2.5);
      const far = Math.abs(f.y - eg.y);
      const k = clamp(1 - far / 12, 0, 1);
      return { x: lerp(lane, eg.x, k), y: far > 6 ? f.y + dir * 4 : eg.y - dir * 3.5, tol: 0.3 };
    }
    if (!b.carrier) {
      let closest = null, cd = 1e9;
      for (const m of G.fighters) { if (m.team !== f.team || m.dead) continue; const d = dist(m.x, m.y, b.x, b.y); if (d < cd) { cd = d; closest = m; } }
      if (closest === f || dist(f.x, f.y, b.x, b.y) < 3.5) return { x: b.x, y: b.y, tol: 0.05 };
      if (ai.role === 'def') return { x: lerp(og.x, b.x, 0.3), y: lerp(og.y, b.y, 0.3), tol: 0.8 };
      if (t && dist(f.x, f.y, t.x, t.y) < 6) return combatGoal(f, ai, t);
      return { x: b.x + ai.offX, y: b.y + dir * 2.5, tol: 1 };
    }
    if (b.carrier.team === f.team) {
      let thr = null, td = 1e9;
      for (const e of G.fighters) { if (e.dead || e.team === f.team || !e.vis[f.team]) continue; const d = dist(e.x, e.y, b.carrier.x, b.carrier.y); if (d < 7 && d < td) { td = d; thr = e; } }
      if (thr) { ai.target = thr; return combatGoal(f, ai, thr); }
      if (ai.role === 'def') return { x: lerp(og.x, b.carrier.x, 0.4), y: lerp(og.y, b.carrier.y, 0.4), tol: 1 };
      return { x: b.carrier.x + ai.offX * 1.4, y: b.carrier.y + dir * 4, tol: 1 };
    }
    const c = b.carrier;
    if (ai.role === 'def' && dist(c.x, c.y, og.x, og.y) > 5) return { x: lerp(og.x, c.x, 0.3), y: lerp(og.y, c.y, 0.3), tol: 0.8 };
    if (c.vis[f.team]) { ai.target = c; return combatGoal(f, ai, c); }
    return { x: og.x, y: og.y - dir * 3, tol: 1 };
  },
  bounty(f, ai, t) {
    const s = G.pickups.find((p) => p.kind === 'bstar');
    if (s && dist(f.x, f.y, s.x, s.y) < 9) return { x: s.x, y: s.y, tol: 0.1 };
    if (t) return combatGoal(f, ai, t);
    return { x: G.w / 2 + ai.offX, y: G.h / 2 + (f.team === 0 ? 3 : -3) + ai.offY, tol: 1.2 };
  },
  knockout(f, ai, t) {
    if (t) return combatGoal(f, ai, t);
    return { x: G.w / 2 + ai.offX, y: G.h / 2 + (f.team === 0 ? 2 : -2) + ai.offY, tol: 1.2 };
  },
  zone(f, ai, t) {
    const z = G.zone;
    if (t && dist(f.x, f.y, t.x, t.y) < 5.5) return combatGoal(f, ai, t);
    return { x: z.x + ai.offX * 0.6, y: z.y + ai.offY * 0.6, tol: 0.8 };
  },
  heist(f, ai, t) {
    const es = G.safes[1 - f.team], ms = G.safes[f.team];
    if (ai.role === 'def') {
      if (t && dist(t.x, t.y, ms.x, ms.y) < 9) return combatGoal(f, ai, t);
      return { x: ms.x + ai.offX, y: ms.y + (f.team === 0 ? -3.5 : 3.5), tol: 1 };
    }
    if (t && dist(f.x, f.y, t.x, t.y) < 4.5) return combatGoal(f, ai, t);
    ai.obj = es;
    const rng = Math.min(atkRange(f) * 0.8, 6), ang = Math.atan2(f.y - es.y, f.x - es.x);
    return { x: es.x + Math.cos(ang) * rng, y: es.y + Math.sin(ang) * rng, tol: 0.8 };
  },
  solo: survivalGoal,
  duo: survivalGoal,
};
function aiMove(f, ai, dt) {
  const g = ai.goal; if (!g) { f.moveX = f.moveY = 0; return; }
  let mx = 0, my = 0;
  const d = dist(f.x, f.y, g.x, g.y);
  if (!g.hold && d > (g.tol || 0.3)) {
    let tx = g.x, ty = g.y;
    if (!ai.direct && ai.path && ai.path.length) {
      if (ai.pi >= ai.path.length) ai.pi = ai.path.length - 1;
      const wp = ai.path[ai.pi];
      if (dist(f.x, f.y, wp.x, wp.y) < 0.3 && ai.pi < ai.path.length - 1) ai.pi++;
      tx = ai.path[ai.pi].x; ty = ai.path[ai.pi].y;
    }
    const dx = tx - f.x, dy = ty - f.y, l = Math.hypot(dx, dy) || 1; mx = dx / l; my = dy / l;
  }
  const t = ai.target;
  if (t && !t.dead && !f.hasBall && dist(f.x, f.y, t.x, t.y) < 9) {
    const a = Math.atan2(t.y - f.y, t.x - f.x), sw = (0.45 + ai.skill * 0.5) * ai.strafe * (g.hold ? 1 : 0.6);
    mx += -Math.sin(a) * sw; my += Math.cos(a) * sw;
  }
  const l = Math.hypot(mx, my); if (l > 1) { mx /= l; my /= l; }
  f.moveX = mx; f.moveY = my;
  const moved = dist(f.x, f.y, ai.lx, ai.ly);
  if (l > 0.3 && moved < 0.008 && !f.stunT) { ai.stuckT += dt; if (ai.stuckT > 0.45) { ai.stuckT = 0; ai.path = null; ai.pathT = 0; ai.strafe = -ai.strafe; ai.offX = rand(-2.5, 2.5); ai.think = 0; } }
  else ai.stuckT = 0;
  ai.lx = f.x; ai.ly = f.y;
}
function aiShoot(f, ai, dt) {
  if (ai.react > 0) ai.react -= dt;
  if (!canAct(f) || f.atkCd > 0) return;
  if (G.modeId === 'ball' && f.hasBall) { aiBallCarrier(f, ai); return; }
  const t = ai.target;
  if (t && !t.dead && t.vis[f.team]) {
    if (ai.react > 0 || ai.shotT > 0 || f.ammo < 1) return;
    if (aiFireAt(f, ai, t, f.def.attack, false)) ai.shotT = (f.ammo < 1.5 ? rand(0.35, 0.8) : rand(0.12, 0.45)) * (1.4 - ai.skill * 0.6);
    return;
  }
  const o = ai.obj;
  if (o && !o.dead && f.ammo >= 1.5 && ai.shotT <= 0) { if (aiFireAt(f, ai, o, f.def.attack, false)) ai.shotT = rand(0.3, 0.6); }
}
function aiFireAt(f, ai, t, ab, isSuper) {
  const d = dist(f.x, f.y, t.x, t.y), tr = t.r || 0.4;
  const reach = (ab.kind === 'melee' ? ab.range + tr : ab.kind === 'dash' ? ab.range + 0.4 : ab.range * 0.97) + tr * 0.3;
  if (d > reach) return false;
  const lob = ab.kind === 'lob' || ab.kind === 'leap' || ab.kind === 'zone' || ab.kind === 'turret' || ab.kind === 'vortex' || ab.kind === 'wall';
  if (!lob && !ab.wallBreak && !losClear(f.x, f.y, t.x, t.y)) return false;
  const spd = ab.speed || 15;
  const tt = ab.kind === 'lob' ? (ab.flight || 0.7) * (0.55 + (0.45 * d) / ab.range) : ab.kind === 'leap' ? ab.flight : d / spd;
  const lead = t.kind === 'fighter' ? ai.skill * 0.95 : 0;
  const px = t.x + (t.vx || 0) * tt * lead, py = t.y + (t.vy || 0) * tt * lead;
  const err = (1 - ai.skill) * 0.32 + 0.025;
  const ang = Math.atan2(py - f.y, px - f.x) + rand(-err, err);
  const dd = Math.hypot(px - f.x, py - f.y) * (1 + rand(-err, err) * 0.6);
  return isSuper ? useSuper(f, ang, dd) : useAttack(f, ang, dd);
}
function aiAbilities(f, ai, t) {
  if (!canAct(f)) return;
  if (f.hasHyp && f.hyperC >= 1 && t && dist(f.x, f.y, t.x, t.y) < 7) useHyper(f);
  if (f.superC >= 1 && ai.superT <= 0 && !f.hasBall) {
    const s = f.def.super; let used = false;
    if (s.kind === 'zone') {
      let tgt = null;
      for (const m of G.fighters) if (!m.dead && m.team === f.team && m.hp < m.maxHp * 0.6 && dist(f.x, f.y, m.x, m.y) < s.range) { tgt = m; break; }
      if (!tgt && t && dist(f.x, f.y, t.x, t.y) < s.range) tgt = t;
      if (tgt) used = useSuper(f, Math.atan2(tgt.y - f.y, tgt.x - f.x), dist(f.x, f.y, tgt.x, tgt.y));
    } else if (s.kind === 'wall') {
      if (t && dist(f.x, f.y, t.x, t.y) < 7 && f.hp < f.maxHp * 0.8) used = useSuper(f, Math.atan2(t.y - f.y, t.x - f.x), 2);
    } else if (s.kind === 'turret') {
      if (t && dist(f.x, f.y, t.x, t.y) < 8.5) used = useSuper(f, Math.atan2(t.y - f.y, t.x - f.x), 1.6);
      else if (ai.obj && dist(f.x, f.y, ai.obj.x, ai.obj.y) < 8) used = useSuper(f, Math.atan2(ai.obj.y - f.y, ai.obj.x - f.x), 2.5);
    } else if (s.kind === 'leap') {
      if (t && dist(f.x, f.y, t.x, t.y) < s.range && (t.hp < t.maxHp * 0.7 || f.hp > f.maxHp * 0.5)) used = aiFireAt(f, ai, t, s, true);
    } else if (t && dist(f.x, f.y, t.x, t.y) < (s.range || 6) * 0.85) used = aiFireAt(f, ai, t, s, true);
    else if (!t && ai.obj && ai.obj.kind === 'safe' && dist(f.x, f.y, ai.obj.x, ai.obj.y) < (s.range || 6) * 0.8) used = aiFireAt(f, ai, ai.obj, s, true);
    ai.superT = used ? 1 : 0.4;
  }
  if (f.hasGad && f.gadLeft > 0 && f.gadCd <= 0 && ai.gadT <= 0) {
    const fx = f.def.gadget.fx, hpR = f.hp / f.maxHp, d = t ? dist(f.x, f.y, t.x, t.y) : 99;
    let use = false;
    if (fx === 'heal' && hpR < 0.45) use = true;
    else if (fx === 'push' && d < 2.3) use = true;
    else if (fx === 'wall' && d < 6 && hpR < 0.6) use = true;
    else if (fx === 'roar' && d < 4 && hpR < 0.75) use = true;
    else if (fx === 'invis' && (ai.retreat || (d > 3 && d < 7))) use = true;
    else if (fx === 'healAura' && (hpR < 0.5 || G.fighters.some((m) => m !== f && !m.dead && m.team === f.team && m.hp < m.maxHp * 0.5 && dist(m.x, m.y, f.x, f.y) < 4))) use = true;
    else if (fx === 'reload' && f.ammo < 0.6 && d < atkRange(f)) use = true;
    else if ((fx === 'boost' || fx === 'dash') && (ai.retreat || (d > 3.5 && d < 8))) use = true;
    if (use) { useGadget(f); ai.gadT = rand(2, 4); } else ai.gadT = 0.5;
  }
}
function aiBallCarrier(f, ai) {
  const eg = G.goals[1 - f.team];
  const d = dist(f.x, f.y, eg.x, eg.y);
  const near = G.fighters.some((e) => !e.dead && e.team !== f.team && dist(e.x, e.y, f.x, f.y) < 2.4);
  const aimX = eg.x + rand(-1.6, 1.6);
  const clear = losClear(f.x, f.y, aimX, eg.y + (f.team === 0 ? 0.9 : -0.9));
  const ang = Math.atan2(eg.y - f.y, aimX - f.x) + rand(-0.12, 0.12) * (1 - ai.skill);
  if (clear && (d < 11 || (f.superC >= 1 && d < 15))) { if (f.superC >= 1 && d > 3) useSuper(f, ang, 9); else useAttack(f, ang, 6); }
  else if (near && ai.shotT <= 0) {
    if (clear && d < 13) useAttack(f, ang, 6);
    else { let mate = null, md = 1e9; for (const m of G.fighters) { if (m === f || m.dead || m.team !== f.team) continue; const ahead = (f.team === 0 ? f.y - m.y : m.y - f.y); if (ahead < 0.5) continue; const dd = dist(m.x, m.y, f.x, f.y); if (dd < md && dd < 8 && losClear(f.x, f.y, m.x, m.y)) { md = dd; mate = m; } }
      const a = mate ? Math.atan2(mate.y - f.y, mate.x - f.x) : Math.atan2(eg.y - f.y, eg.x - f.x) + rand(-0.4, 0.4); useAttack(f, a, 6); }
    ai.shotT = 0.6;
  }
}
