/* ===================== ВЛАСНІ ІКОНКИ ЗАМІСТЬ ЕМОДЗІ ===================== */
/* Найуживаніші емодзі в меню, вікнах і сповіщеннях автоматично замінюються на намальовані вручну іконки в стилі гри. */
(function () {
  const S = SW, T = 'fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
  Object.assign(ICONS, {
    e_eye: `<path d="M4 32c8-14 18-20 28-20s20 6 28 20c-8 14-18 20-28 20S12 46 4 32z" fill="#fff" ${S}/><circle cx="32" cy="32" r="12" fill="#8a3df0" ${S}/><circle cx="32" cy="32" r="5" fill="${INK}"/><circle cx="28" cy="28" r="3" fill="#fff"/>`,
    e_mega: `<path d="M10 26h10l26-14v40L20 38H10z" fill="#ff5a6a" ${S}/><path d="M18 38l4 16h8l-4-14" fill="#ffc531" ${S}/><path d="M52 24c4 4 4 12 0 16M56 18c7 8 7 20 0 28" ${T}/>`,
    e_bolt: `<path d="M22 8h20l6 10-6 10H22l-6-10z" fill="#c8d0e0" ${S}/><path d="M26 28h12v26l-6 6-6-6z" fill="#9aa6bb" ${S}/><path d="M26 36h12M26 44h12" ${T}/>`,
    e_hat: `<path d="M18 40V16c0-4 28-4 28 0v24" fill="#3a2a55" ${S}/><path d="M18 34h28v6H18z" fill="#ff5a6a" ${S}/><ellipse cx="32" cy="42" rx="26" ry="8" fill="#3a2a55" ${S}/>`,
    e_timer: `<circle cx="32" cy="36" r="22" fill="#fff" ${S}/><path d="M26 6h12M32 6v8M48 16l4-4" ${T}/><path d="M32 36V22" stroke="#ff5a6a" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="36" r="4" fill="${INK}"/>`,
    e_check: `<circle cx="32" cy="32" r="26" fill="#2fe08f" ${S}/><path d="M19 33l9 9 17-19" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`,
    e_fire: `<path d="M32 4c4 10 16 16 16 32a16 16 0 0 1-32 0c0-6 3-10 6-13 0 5 2 8 5 9-2-10 1-20 5-28z" fill="#ff7a1a" ${S}/><path d="M32 30c3 5 8 8 8 15a8 8 0 0 1-16 0c0-4 2-6 4-8 0 2 1 4 2 4 0-4 0-8 2-11z" fill="#ffe46b"/>`,
    e_chat: `<path d="M8 12h48a4 4 0 0 1 4 4v24a4 4 0 0 1-4 4H30L16 56V44H8a4 4 0 0 1-4-4V16a4 4 0 0 1 4-4z" fill="#38b6ff" ${S}/><circle cx="20" cy="28" r="4" fill="#fff"/><circle cx="32" cy="28" r="4" fill="#fff"/><circle cx="44" cy="28" r="4" fill="#fff"/>`,
    e_bag: `<path d="M22 16c0-12 20-12 20 0" ${T}/><path d="M12 22c0-6 40-6 40 0v30a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6z" fill="#ff8a3d" ${S}/><path d="M20 36h24v14H20z" fill="#ffc531" ${S}/><path d="M12 28h40" ${T}/>`,
    e_swords: `<path d="M10 8l8 2 26 28-6 6L12 16z" fill="#dfe6f2" ${S}/><path d="M54 8l-8 2-26 28 6 6 26-28z" fill="#c8d0e0" ${S}/><path d="M36 46l10-10M28 46L18 36M14 50l-6 6M50 50l6 6" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M36 46l10-10M28 46L18 36M14 50l-6 6M50 50l6 6" stroke="#ffc531" stroke-width="4" stroke-linecap="round"/>`,
    e_ghost: `<path d="M10 56V28a22 22 0 0 1 44 0v28l-7-6-7 6-8-6-8 6-7-6z" fill="#e8f8ff" ${S}/><circle cx="24" cy="28" r="5" fill="${INK}"/><circle cx="40" cy="28" r="5" fill="${INK}"/><ellipse cx="32" cy="40" rx="4" ry="5" fill="${INK}"/>`,
    e_box: `<path d="M6 22l26-12 26 12v24L32 58 6 46z" fill="#d9a05a" ${S}/><path d="M6 22l26 12 26-12M32 34v24" ${T}/><path d="M19 16l26 12v9" fill="none" stroke="#fff3b0" stroke-width="4" stroke-linejoin="round"/>`,
    e_door: `<path d="M14 58V10a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v48z" fill="#b06a22" ${S}/><path d="M22 14h20v16H22zM22 36h20v16H22z" fill="#8a4a12" stroke="${INK}" stroke-width="2.5"/><circle cx="42" cy="34" r="3.5" fill="#ffc531" stroke="${INK}" stroke-width="2"/><path d="M6 58h52" ${T}/>`,
    e_swirl: `<circle cx="32" cy="32" r="26" fill="#3a1a70" ${S}/><path d="M32 32c0-8 10-8 10 0s-14 14-22 4 2-26 16-24 18 20 6 32" fill="none" stroke="#c873ff" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="32" r="3" fill="#fff"/>`,
    e_lock: `<path d="M20 28V20a12 12 0 0 1 24 0v8" ${T}/><path d="M12 28h40v26a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z" fill="#ffc531" ${S}/><circle cx="32" cy="40" r="5" fill="${INK}"/><path d="M32 42v8" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
    e_gift: `<path d="M8 22h48v12H8z" fill="#ff5fa8" ${S}/><path d="M12 34h40v24H12z" fill="#ff8ac0" ${S}/><path d="M26 22h12v36H26z" fill="#ffc531" ${S}/><path d="M32 22c-4-12-18-12-14-4s14 4 14 4zm0 0c4-12 18-12 14-4s-14 4-14 4z" fill="#ffc531" ${S}/>`,
    e_star: `<path d="M32 4l8 18 20 2-15 13 5 20-18-11-18 11 5-20L4 24l20-2z" fill="#ffc531" ${S}/><path d="M24 22l-10 2" stroke="#fff3b0" stroke-width="4" stroke-linecap="round"/>`,
    e_rocket: `<path d="M40 6c12 2 16 6 18 18L36 46 18 28z" fill="#e8eef8" ${S}/><circle cx="42" cy="22" r="6" fill="#38b6ff" ${S}/><path d="M18 28l-10 2 4-10 12-2M36 46l-2 10 10-4 2-12" fill="#ff5a6a" ${S}/><path d="M20 40c-8 2-10 8-12 16 8-2 14-4 16-12z" fill="#ffc531" ${S}/>`,
    e_scroll: `<path d="M14 8h34a6 6 0 0 1 6 6v36H20V14a6 6 0 0 0-12 0v4h12" fill="#fff3d0" ${S}/><path d="M20 50a6 6 0 0 0 12 0h24a6 6 0 0 1-6 6H26a6 6 0 0 1-6-6z" fill="#e8c88a" ${S}/><path d="M28 20h18M28 30h18M28 40h12" stroke="#b08a4a" stroke-width="3.5" stroke-linecap="round"/>`,
    e_zap: `<path d="M38 4L12 36h16l-4 24 28-34H36z" fill="#ffe46b" ${S}/>`,
    e_map: `<path d="M6 14l16-6 20 6 16-6v42l-16 6-20-6-16 6z" fill="#b8f0a0" ${S}/><path d="M22 8v42M42 14v42" ${T}/><path d="M30 26l6 6m0-6l-6 6" stroke="#ff5a6a" stroke-width="4" stroke-linecap="round"/>`,
    e_thumb: `<path d="M22 28l10-20c6 0 8 4 6 10l-2 8h14c6 0 8 4 6 10l-4 14c-1 4-4 6-8 6H22z" fill="#ffc531" ${S}/><path d="M8 28h14v28H8z" fill="#38b6ff" ${S}/>`,
    e_shield: `<path d="M32 4l24 8v18c0 14-10 24-24 30C18 54 8 44 8 30V12z" fill="#38b6ff" ${S}/><path d="M32 12v40c10-5 16-12 16-22V17z" fill="#1a8ad8"/><path d="M22 30l8 8 14-16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
    e_flag: `<path d="M12 6v54" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M14 8h40v28H14z" fill="#fff" ${S}/><path d="M14 8h10v7H14zM34 8h10v7H34zM24 15h10v7H24zM44 15h10v7H44zM14 22h10v7H14zM34 22h10v7H34zM24 29h10v7H24zM44 29h10v7H44z" fill="${INK}"/>`,
    e_drop: `<path d="M32 4c10 14 20 24 20 36a20 20 0 0 1-40 0C12 28 22 18 32 4z" fill="#38b6ff" ${S}/><path d="M22 40c0 6 4 10 9 11" stroke="#d0f0ff" stroke-width="4" stroke-linecap="round" fill="none"/>`,
    e_book: `<path d="M6 12c10-4 18-2 26 4 8-6 16-8 26-4v38c-10-4-18-2-26 4-8-6-16-8-26-4z" fill="#fff" ${S}/><path d="M32 16v38" ${T}/><path d="M12 22c6-1 10 0 14 2M12 32c6-1 10 0 14 2M38 24c4-2 8-3 14-2M38 34c4-2 8-3 14-2" stroke="#9aa6bb" stroke-width="3" stroke-linecap="round" fill="none"/>`,
    e_key: `<circle cx="20" cy="22" r="14" fill="#ffc531" ${S}/><circle cx="18" cy="20" r="5" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M30 32l26 26M46 48l6-6M38 40l5-5" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M30 32l26 26M46 48l6-6M38 40l5-5" stroke="#ffc531" stroke-width="5" stroke-linecap="round"/>`,
    e_skull: `<path d="M8 30a24 24 0 0 1 48 0c0 8-3 12-8 16v10H16V46c-5-4-8-8-8-16z" fill="#f4f4f4" ${S}/><ellipse cx="22" cy="30" rx="7" ry="8" fill="${INK}"/><ellipse cx="42" cy="30" rx="7" ry="8" fill="${INK}"/><path d="M32 38l-4 7h8zM24 48v8M32 48v8M40 48v8" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
    e_spark: `<path d="M26 6l6 18 18 6-18 6-6 18-6-18-18-6 18-6z" fill="#ffe46b" ${S}/><path d="M50 36l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
    e_boom: `<path d="M32 2l7 14 13-8-2 15 14 3-11 10 9 12-15 0-1 14-11-10-11 10-1-14-15 0 9-12L6 26l14-3-2-15 13 8z" fill="#ff5a3a" ${S}/><path d="M32 18l4 8 8-3-3 8 7 5-8 3 1 8-7-5-6 6-2-9-8-1 6-6-4-8 8 2z" fill="#ffe46b"/>`,
    e_target: `<circle cx="32" cy="32" r="27" fill="#fff" ${S}/><circle cx="32" cy="32" r="18" fill="#ff5a6a" stroke="${INK}" stroke-width="3"/><circle cx="32" cy="32" r="9" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="32" cy="32" r="3.5" fill="${INK}"/>`,
    e_quest: `<circle cx="32" cy="32" r="27" fill="#8a3df0" ${S}/><path d="M23 24c0-12 18-12 18 0 0 7-9 7-9 15" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="32" cy="48" r="4" fill="#fff"/>`,
    e_gear: `<path d="M27 4h10l2 8 6 3 7-4 7 7-4 7 3 6 8 2v10l-8 2-3 6 4 7-7 7-7-4-6 3-2 8H27l-2-8-6-3-7 4-7-7 4-7-3-6-8-2V28l8-2 3-6-4-7 7-7 7 4 6-3z" transform="translate(4 4) scale(.875)" fill="#9aa6bb" ${S}/><circle cx="32" cy="32" r="9" fill="#fff" ${S}/>`,
    e_trash: `<path d="M12 16h40l-4 40a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4z" fill="#9aa6bb" ${S}/><path d="M6 16h52M24 16V8h16v8M26 26v24M38 26v24" ${T}/>`,
    e_hammer: `<path d="M30 26L10 54" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M30 26L10 54" stroke="#b06a22" stroke-width="6" stroke-linecap="round"/><path d="M24 8l28 12-6 16-28-12z" fill="#c8d0e0" ${S}/>`,
    e_cross: `<circle cx="32" cy="32" r="26" fill="#ff5a6a" ${S}/><path d="M22 22l20 20M42 22L22 42" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`,
    e_heart: `<path d="M32 56C12 42 4 32 4 20a14 14 0 0 1 28-4 14 14 0 0 1 28 4c0 12-8 22-28 36z" fill="#ff5a6a" ${S}/><path d="M14 20a6 6 0 0 1 6-6" stroke="#ffd0d8" stroke-width="4" stroke-linecap="round" fill="none"/>`,
    e_pin: `<path d="M32 4a20 20 0 0 1 20 20c0 14-20 36-20 36S12 38 12 24A20 20 0 0 1 32 4z" fill="#ff5a6a" ${S}/><circle cx="32" cy="24" r="8" fill="#fff" ${S}/>`,
    e_gun: `<path d="M4 14h50v6h6v10H34l-4 8H18l2-8H12l-4 22H2l2-28z" fill="#9aa6bb" ${S}/><path d="M24 30c0 6 8 6 10 0" ${T}/><path d="M10 20h36" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
    e_run: `<circle cx="40" cy="10" r="7" fill="#ffc531" ${S}/><path d="M38 20l-12 6-6 12M30 24l8 14-10 6-8 14M38 38l10 6 4 12M36 22l12 6 8-4" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M38 20l-12 6-6 12M30 24l8 14-10 6-8 14M38 38l10 6 4 12M36 22l12 6 8-4" fill="none" stroke="#38b6ff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
    e_bell: `<path d="M12 46c6-6 4-14 6-22a14 14 0 0 1 28 0c2 8 0 16 6 22z" fill="#ffc531" ${S}/><path d="M26 50a6 6 0 0 0 12 0M32 4v6" ${T}/>`,
    e_crown: `<path d="M6 48l-2-30 16 12 12-22 12 22 16-12-2 30z" fill="#ffc531" ${S}/><path d="M6 48h52v8H6z" fill="#f3a514" ${S}/><circle cx="32" cy="38" r="5" fill="#ff5a6a" stroke="${INK}" stroke-width="2.5"/>`,
    e_note: `<path d="M22 46V12l30-6v34" ${T}/><ellipse cx="14" cy="48" rx="10" ry="8" fill="${INK}"/><ellipse cx="44" cy="42" rx="10" ry="8" fill="${INK}"/><path d="M22 22l30-6" ${T}/>`,
    e_cart: `<path d="M4 8h8l8 32h30l6-22H16" fill="#ffc531" ${S}/><circle cx="24" cy="52" r="6" fill="#fff" ${S}/><circle cx="46" cy="52" r="6" fill="#fff" ${S}/>`,
    e_people: `<circle cx="22" cy="20" r="10" fill="#ffc531" ${S}/><path d="M4 56c0-16 36-16 36 0z" fill="#38b6ff" ${S}/><circle cx="44" cy="24" r="8" fill="#ffc531" ${S}/><path d="M36 56c0-6 2-10 6-12 8-2 18 2 18 12z" fill="#2fe08f" ${S}/>`,
    e_home: `<path d="M6 32L32 8l26 24" ${T}/><path d="M12 30v26h40V30L32 12z" fill="#fff3d0" ${S}/><path d="M26 56V40h12v16" fill="#b06a22" ${S}/><path d="M4 32L32 6l28 26" fill="none" stroke="#ff5a6a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`,
    e_tools: `<path d="M12 8a12 12 0 0 0 14 16l26 26a5 5 0 0 0 8-8L34 16A12 12 0 0 0 20 4l8 8-4 8-8 4z" fill="#c8d0e0" ${S}/><path d="M48 6l10 10-8 8-10-10zM40 24L10 52l4 6 30-30" fill="#ff8a3d" ${S}/>`,
  });
  const EMO = { '👁': 'e_eye', '📢': 'e_mega', '💎': 'gem', '🔩': 'e_bolt', '🎩': 'e_hat', '⏱': 'e_timer', '⏳': 'e_timer', '🪙': 'coin', '✓': 'e_check', '✅': 'e_check', '🔥': 'e_fire', '💬': 'e_chat', '🎒': 'e_bag', '⚔': 'e_swords', '👻': 'e_ghost', '📦': 'e_box', '🚪': 'e_door', '🌀': 'e_swirl', '🏆': 'trophy', '🔒': 'e_lock', '🔓': 'e_key', '🎁': 'e_gift', '⭐': 'e_star', '★': 'e_star', '🚀': 'e_rocket', '📜': 'e_scroll', '⚡': 'e_zap', '🗺': 'e_map', '👍': 'e_thumb', '🛡': 'e_shield', '🏁': 'e_flag', '💧': 'e_drop', '📖': 'e_book', '📚': 'e_book', '🔑': 'e_key', '💀': 'e_skull', '☠': 'e_skull', '✨': 'e_spark', '💥': 'e_boom', '🎯': 'e_target', '❓': 'e_quest', '⚙': 'e_gear', '🗑': 'e_trash', '🔨': 'e_hammer', '⚒': 'e_hammer', '❌': 'e_cross', '❤': 'e_heart', '💚': 'e_heart', '📍': 'e_pin', '🔫': 'e_gun', '🏃': 'e_run', '🔔': 'e_bell', '👑': 'e_crown', '🎵': 'e_note', '🛒': 'e_cart', '👥': 'e_people', '🤝': 'e_people', '🏠': 'e_home', '🛠': 'e_tools' };
  const keys = Object.keys(EMO).filter((k) => ICONS[EMO[k]]), RE = new RegExp('(' + keys.join('|') + ')\\uFE0F?', 'g'), TEST = new RegExp(keys.join('|'));
  const BAD = /^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION|SELECT|TITLE)$/;
  function fix(root) {
    if (!root || (root.nodeType !== 1 && root.nodeType !== 3)) return;
    const list = [];
    if (root.nodeType === 3) { if (TEST.test(root.nodeValue)) list.push(root); }
    else { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (TEST.test(n.nodeValue)) list.push(n); }
    for (const n of list) {
      const p = n.parentNode; if (!p || BAD.test(p.nodeName) || (p.closest && p.closest('svg,[contenteditable],.no-emo'))) continue;
      const t = document.createElement('template');
      t.innerHTML = n.nodeValue.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(RE, (m, e) => '<svg class="emo" viewBox="0 0 64 64" aria-hidden="true">' + ICONS[EMO[e]] + '</svg>');
      p.replaceChild(t.content, n);
    }
  }
  const st = document.createElement('style'); st.textContent = 'svg.emo{width:1.2em;height:1.2em;vertical-align:-0.22em;display:inline-block;flex:none;overflow:visible}'; document.head.appendChild(st);
  let pend = new Set(), raf = 0;
  const run = () => { raf = 0; const L = pend; pend = new Set(); for (const n of L) if (n.isConnected) fix(n); };
  const start = () => {
    fix(document.body);
    new MutationObserver((ms) => { for (const m of ms) { if (m.type === 'characterData') pend.add(m.target); else for (const n of m.addedNodes) if (n.nodeType === 1 || n.nodeType === 3) pend.add(n); } if (pend.size && !raf) raf = requestAnimationFrame(run); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
