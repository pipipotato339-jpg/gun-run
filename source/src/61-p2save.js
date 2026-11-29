/* ===================== ЧАСТИНА 2: НАДІЙНЕ ЗБЕРЕЖЕННЯ + СКИДАННЯ ПРОГРЕСУ ===================== */
function p2SaveNow() { try { if (typeof saveNow === 'function') saveNow(true); else saveSoon(); } catch (e) { /* */ } }
/* зберігаємо одразу, коли щось змінюється */
const _stepP2S = stepPlay;
stepPlay = function (dt) {
  _stepP2S(dt);
  const W2 = G && G.p2w; if (!W2) return; const sv = S.story2w; if (!sv) return;
  const key = (sv.reg || 0) + ':' + Object.keys(sv.freed || {}).length + ':' + Object.keys(sv.tasks || {}).length + ':' + Object.keys(sv.notes || {}).length;
  if (key !== W2.saveKey) { W2.saveKey = key; p2SaveNow(); }
};
document.addEventListener('visibilitychange', () => { if (document.hidden && G && G.p2w) p2SaveNow(); });
window.addEventListener('pagehide', () => { if (G && G.p2w) p2SaveNow(); });
/* кнопка «Скинути частину 2» у виборі частини */
const _omP2S = openModal;
openModal = function (o) {
  if (o && o.actions && o.actions.some((a) => a.act === 'p2Pick') && !o.actions.some((a) => a.act === 'p2Reset')) o = Object.assign({}, o, { actions: o.actions.concat([{ label: '🗑 Скинути частину 2', c: 'dark', act: 'p2Reset' }]) });
  return _omP2S(o);
};
ACT.p2Reset = function () {
  closeModal();
  ACT.p2ResetYes = () => { closeModal(); S.story2w = null; p2SaveNow(); toast('🗑 ' + 'Прогрес частини 2 скинуто', 'good'); if (G) G.paused = false; };
  openModal({ title: '🗑 ' + 'Скинути частину 2?', body: '<p>' + 'Усі звільнені душі, завдання й записки другої частини зникнуть, і вона почнеться спочатку. Нагороди й титули залишаться.' + '</p>', onClose: () => { if (G) G.paused = false; }, actions: [{ label: 'Так, скинути', c: 'red', act: 'p2ResetYes' }, { label: 'Ні', c: 'dark', act: 'closeModal' }] });
};
