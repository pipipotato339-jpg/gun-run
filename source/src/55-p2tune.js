/* ===================== ЧАСТИНА 2: МЕНШЕ ЗБИРАННЯ, ДУШІ ЗВІЛЬНЯЮТЬСЯ САМІ ===================== */
/* Збирати треба лише в Самоцвітах. Деінде — інші завдання. Щойно завдання виконано, колби в локації тріскаються самі.
   Колби на острівцях лишаються на тих, хто вміє стрибати. */
(function () {
  const T = { shop: { t: 'npc', txt: 'Поговори з Мурчиком-торговцем' }, gem2: { t: 'zone', time: 10, ic: '💠', txt: 'Постій біля великого кристала, поки він не засвітиться' }, bounty: { t: 'race', n: 5, time: 40, ic: '⭐', txt: 'Наздожени падаючі зірки: пробіжи 5 точок за 40 секунд' },
    club: { t: 'order', n: 5, ic: '🚩', txt: 'Підніми прапори клубу по порядку: від 1 до 5' }, solo: { t: 'npc', txt: 'Знайди в лісі гриба Шапчика й поговори з ним' }, sd2: { t: 'order', n: 5, ic: '🌴', txt: 'Пройди оазиси по порядку: від 1 до 5' },
    serv: { t: 'code', n: 3, ic: '💾', txt: 'Знайди 3 цифри пароля й увімкни сервер' }, train: { t: 'none' }, lab: { t: 'none' } };
  for (const R2 of P2W_REGS) if (T[R2.k]) R2.task = T[R2.k];
})();
/* p2yTalk ставить ACT.p2yAns лише після реплік — перехоплюємо його в момент вибору */
const _openP2T = openModal;
openModal = function (o) {
  if (o && o.actions && o.actions.some((a) => a.act === 'p2yAns') && G && G.p2w) { const W2 = G.p2w, orig = ACT.p2yAns; const n = W2.npcs && W2.npcs.find((q) => q.near); ACT.p2yAns = (i) => { if (n) n.answered = true; return orig(i); }; }
  return _openP2T(o);
};
const _stepP2T = stepPlay;
stepPlay = function (dt) {
  _stepP2T(dt);
  const W2 = G && G.p2w; if (!W2 || !W2.tasks || !G.player) return;
  const R2 = P2W.regs[W2.reg]; if (!R2) return; const st = W2.tasks[R2.i];
  if (st && !st.done && st.t === 'npc') { const n = W2.npcs.find((q) => q.reg === R2.i); if (n && n.answered) p2xTaskDone(W2, R2, st); }
  /* душі вириваються самі, коли завдання локації виконано */
  W2.auto = W2.auto || {};
  if (st && st.done && !W2.auto[R2.i] && !G.paused && !modalOpen() && !W2.sayPending) {
    W2.auto[R2.i] = true; const list = W2.flasks.filter((f) => f.reg === R2.i && !f.island && !f.freed), sv = p2wSave();
    list.forEach((f, k) => setTimeout(() => {
      if (!G || G.p2w !== W2 || f.freed) return;
      f.freed = true; sv.freed[f.id] = 1; saveSoon(); Sound.play('reward', 0.7); burstFx(f.x, f.y, 24, '#7ff0ff', { smax: 4, life: 0.8 }); W2.ghosts.push({ x: f.x, y: f.y, t: 0 });
      const n = W2.flasks.filter((q) => q.freed).length; toast('👻 ' + n + '/' + W2.flasks.length + ' · «' + stTxt(f.line) + '»', 'good');
    }, 400 + k * 1400));
  }
};
