/* ===================== ГРАФІКА: ІКОНКИ Й ПЕРСОНАЖІ ===================== */
const INK = '#160c2c';
const SW = 'stroke="' + INK + '" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
const SW3 = 'stroke="' + INK + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const ICONS = {
  trophy: `<path d="M19 14H10c0 8 4 13 10 14M45 14h9c0 8-4 13-10 14" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M19 14H10c0 8 4 13 10 14M45 14h9c0 8-4 13-10 14" fill="none" stroke="#ffc531" stroke-width="4" stroke-linecap="round"/><path d="M18 8h28v14c0 9-6 16-14 16S18 31 18 22z" fill="#ffc531" ${SW}/><path d="M27 37h10l2 9H25z" fill="#f0a020" ${SW}/><rect x="16" y="46" width="32" height="10" rx="3" fill="#ffc531" ${SW}/><path d="M24 14v7c0 4 2 7 5 8" fill="none" stroke="#fff6c2" stroke-width="3" stroke-linecap="round"/>`,
  coin: `<circle cx="32" cy="32" r="25" fill="#ffc531" ${SW}/><circle cx="32" cy="32" r="17" fill="#f3a514" stroke="#c47a00" stroke-width="2.5"/><path d="M35 18L24 35h8l-3 12 11-18h-8z" fill="#fff3b0" stroke="#b86f00" stroke-width="2" stroke-linejoin="round"/>`,
  gem: `<path d="M20 10h24l12 14-24 31L8 24z" fill="#2fe08f" ${SW}/><path d="M8 24h48M26 24l6-14 6 14M20 10l6 14 6 31 6-31 6-14" fill="none" stroke="#11a463" stroke-width="2.5" stroke-linejoin="round"/><path d="M15 21l5-6" stroke="#d4ffe9" stroke-width="3.5" stroke-linecap="round"/>`,
  pp: `<path d="M32 5l23 13v28L32 59 9 46V18z" fill="#a83df0" ${SW}/><path d="M32 12l17 10v20L32 52 15 42V22z" fill="#c873ff"/><path d="M35 14L23 35h8l-3 15 13-22h-8z" fill="#fff" ${SW3}/>`,
  xp: `<circle cx="32" cy="32" r="25" fill="#38b6ff" ${SW}/><path d="M32 14l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#fff" ${SW3}/>`,
  token: `<path d="M8 18h48v8a6 6 0 0 0 0 12v8H8v-8a6 6 0 0 0 0-12z" fill="#ff8a3d" ${SW}/><path d="M23 25h18L23 39h18" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`,
  pass: `<path d="M6 16h52v10a6 6 0 0 0 0 12v10H6V38a6 6 0 0 0 0-12z" fill="#ffc531" ${SW}/><path d="M19 18v28" stroke="${INK}" stroke-width="3" stroke-dasharray="4 4"/><path d="M38 20l4 8 8 1-6 6 2 9-8-5-8 5 2-9-6-6 8-1z" fill="#ff5fa8" ${SW3}/>`,
  menu: `<path d="M14 18h36M14 32h36M14 46h36" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M14 18h36M14 32h36M14 46h36" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  shop: `<path d="M12 22h40l-4 32H16z" fill="#ff5fa8" ${SW}/><path d="M22 26v-6a10 10 0 0 1 20 0v6" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M17 29h30" stroke="#ffb3d6" stroke-width="3" stroke-linecap="round"/><path d="M32 32l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffc531" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`,
  fist: `<path d="M17 27c0-4 3-7 7-7h18c5 0 8 3 8 8v12c0 9-7 16-16 16h-2c-9 0-15-6-15-15z" fill="#ffd2ad" ${SW}/><path d="M25 20v10M33 20v10M41 21v9" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path d="M17 35c4-2 9-1 12 3" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path d="M46 4l-7 10h6l-4 8 10-11h-6z" fill="#ffc531" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`,
  target: `<circle cx="30" cy="34" r="23" fill="#fff" ${SW}/><circle cx="30" cy="34" r="15" fill="#ff4867"/><circle cx="30" cy="34" r="8" fill="#fff"/><circle cx="30" cy="34" r="3.5" fill="#ff4867"/><path d="M54 8L32 32" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M54 8l-1 8 8-1z" fill="#ffc531" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`,
  news: `<rect x="8" y="12" width="40" height="42" rx="4" fill="#fff" ${SW}/><path d="M48 22h6v26a6 6 0 0 1-6 6" fill="#dfe6f5" ${SW}/><rect x="14" y="18" width="14" height="12" rx="2" fill="#38b6ff"/><path d="M32 20h10M32 27h10M14 36h28M14 44h28" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`,
  friends: `<circle cx="23" cy="30" r="15" fill="#ffc531" ${SW}/><circle cx="43" cy="36" r="14" fill="#38b6ff" ${SW}/><circle cx="18" cy="27" r="2.5" fill="${INK}"/><circle cx="27" cy="27" r="2.5" fill="${INK}"/><path d="M17 34c3 4 9 4 12 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="39" cy="33" r="2.5" fill="${INK}"/><circle cx="48" cy="33" r="2.5" fill="${INK}"/><path d="M38 40c3 3 8 3 11 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  club: `<path d="M32 6l22 8v16c0 14-10 23-22 28C20 53 10 44 10 30V14z" fill="#38b6ff" ${SW}/><path d="M32 13l15 5v12c0 10-7 17-15 21z" fill="#1f84d6"/><path d="M24 44V20h16l-4 6 4 6H24" fill="#ffc531" ${SW3}/>`,
  calendar: `<rect x="10" y="14" width="44" height="40" rx="6" fill="#fff" ${SW}/><path d="M10 20a6 6 0 0 1 6-6h32a6 6 0 0 1 6 6v6H10z" fill="#ff4867" ${SW}/><path d="M22 8v10M42 8v10" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M23 40l6 6 12-13" fill="none" stroke="#2fe08f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
  quests: `<rect x="12" y="12" width="40" height="46" rx="5" fill="#fff" ${SW}/><rect x="22" y="7" width="20" height="10" rx="3" fill="#38b6ff" ${SW}/><path d="M21 36l7 7 15-17" fill="none" stroke="#38b6ff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
  rank: `<path d="M14 21L4 17l4 12-4 6 12 2M50 21l10-4-4 12 4 6-12 2" fill="#ffa21f" ${SW3}/><path d="M32 7l18 8v14c0 12-8 20-18 25-10-5-18-13-18-25V15z" fill="#ffc531" ${SW}/><path d="M32 18l4 8 8 1-6 6 2 8-8-4-8 4 2-8-6-6 8-1z" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`,
  info: `<circle cx="32" cy="32" r="25" fill="#38b6ff" ${SW}/><circle cx="32" cy="19" r="4.5" fill="#fff"/><path d="M32 29v17" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`,
  close: `<path d="M17 17l30 30M47 17L17 47" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M17 17l30 30M47 17L17 47" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
  back: `<path d="M38 12L18 32l20 20" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path d="M38 12L18 32l20 20" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
  lock: `<path d="M20 28v-8a12 12 0 0 1 24 0v8" fill="none" stroke="${INK}" stroke-width="9"/><path d="M20 28v-8a12 12 0 0 1 24 0v8" fill="none" stroke="#c7d0e6" stroke-width="4"/><rect x="12" y="28" width="40" height="28" rx="6" fill="#ffc531" ${SW}/><circle cx="32" cy="40" r="4" fill="${INK}"/><path d="M32 42v6" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
  check: `<path d="M12 34l13 13 27-29" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 34l13 13 27-29" fill="none" stroke="#2fe08f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
  minus: `<path d="M12 32h40" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="M12 32h40" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
  boom: `<path d="M32 4l6 14 14-6-5 14 13 6-13 6 5 14-14-6-6 14-6-14-14 6 5-14-13-6 13-6-5-14 14 6z" fill="#ff8a1a" ${SW}/><circle cx="32" cy="32" r="10" fill="#ffe46b" ${SW3}/>`,
  star: `<path d="M32 6l7.6 16.3 17.8 2-13.2 12.1 3.6 17.6L32 45.2 16.2 54l3.6-17.6L6.6 24.3l17.8-2z" fill="#ffd21f" ${SW}/>`,
  plus: `<path d="M32 12v40M12 32h40" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="M32 12v40M12 32h40" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
  hanger: `<path d="M32 23v-4a6 6 0 1 1 6-6" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M32 23L7 42c-3 2-2 6 2 6h46c4 0 5-4 2-6z" fill="none" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/><path d="M32 23v-4a6 6 0 1 1 6-6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M32 23L7 42c-3 2-2 6 2 6h46c4 0 5-4 2-6z" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>`,
  gear: `<path d="M28 6h8l2 7 6 3 7-3 5 6-4 6 2 6 7 2v8l-7 2-2 6 4 6-5 6-7-3-6 3-2 7h-8l-2-7-6-3-7 3-5-6 4-6-2-6-7-2v-8l7-2 2-6-4-6 5-6 7 3 6-3z" fill="#c7d0e6" ${SW}/><circle cx="32" cy="32" r="9" fill="#5b4a99" stroke="${INK}" stroke-width="3.5"/>`,
  sound: `<path d="M10 24h10l14-12v40L20 40H10z" fill="#fff" ${SW}/><path d="M42 22c4 3 4 17 0 20M48 16c8 6 8 26 0 32" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
  music: `<path d="M24 46V14l28-6v30" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="18" cy="46" rx="8" ry="6" fill="#ff5fa8" ${SW}/><ellipse cx="46" cy="40" rx="8" ry="6" fill="#ff5fa8" ${SW}/>`,
  vib: `<rect x="20" y="8" width="24" height="48" rx="5" fill="#fff" ${SW}/><path d="M28 48h8" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path d="M11 22l-4 5 4 5-4 5 4 5M53 22l4 5-4 5 4 5-4 5" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  swords: `<path d="M12 12l26 26M52 12L26 38" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M12 12l26 26M52 12L26 38" stroke="#dfe8f5" stroke-width="4" stroke-linecap="round"/><path d="M34 44l10-10 5 5-10 10zM30 44L20 34l-5 5 10 10z" fill="#ffc531" ${SW3}/><path d="M45 48l7 7M19 48l-7 7" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`,
  heart: `<path d="M32 54S8 40 8 23c0-8 6-13 12-13 5 0 9 3 12 8 3-5 7-8 12-8 6 0 12 5 12 13 0 17-24 31-24 31z" fill="#ff4867" ${SW}/><path d="M17 20c1-3 3-4 6-4" stroke="#ffc2cc" stroke-width="3.5" stroke-linecap="round" fill="none"/>`,
  dmg: `<path d="M32 5l6 15 15-6-7 15 13 7-15 4 4 15-14-9-10 12-2-15-15 1 10-12-11-10 15-2z" fill="#ff8a3d" ${SW}/><circle cx="32" cy="32" r="7" fill="#fff3b0"/>`,
  speed: `<path d="M18 12h15l2 23 17 6c4 1 6 4 6 8v5H14z" fill="#38b6ff" ${SW}/><path d="M14 46h44" stroke="${INK}" stroke-width="3"/><path d="M3 22h11M2 30h12M5 38h9" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
  range: `<circle cx="32" cy="32" r="20" fill="none" stroke="${INK}" stroke-width="9"/><circle cx="32" cy="32" r="20" fill="none" stroke="#ffc531" stroke-width="4"/><path d="M32 4v14M32 46v14M4 32h14M46 32h14" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="32" r="4.5" fill="#ff4867" stroke="${INK}" stroke-width="2"/>`,
  reload: `<path d="M50 30a18 18 0 0 1-32 10M14 34a18 18 0 0 1 32-10" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M50 30a18 18 0 0 1-32 10M14 34a18 18 0 0 1 32-10" fill="none" stroke="#2fe08f" stroke-width="4" stroke-linecap="round"/><path d="M46 13v12H34M18 51V39h12" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`,
  gadget: `<rect x="7" y="18" width="50" height="28" rx="14" fill="#2fe08f" ${SW}/><circle cx="32" cy="32" r="8" fill="#fff" ${SW3}/><path d="M32 20v4M32 40v4M20 32h4M40 32h4" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`,
  starp: `<circle cx="32" cy="32" r="26" fill="#ffd21f" ${SW}/><path d="M32 13l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#fff" ${SW3}/>`,
  hyper: `<circle cx="32" cy="32" r="26" fill="#9b3df0" ${SW}/><path d="M36 9L19 36h11l-4 19 19-29H34z" fill="#fff" ${SW3}/>`,
  superI: `<path d="M32 4l5 12 12-6-4 13 13 3-11 8 9 10H43l2 13-11-8-11 8 2-13H12l9-10-11-8 13-3-4-13 12 6z" fill="#ffc531" ${SW}/><circle cx="32" cy="32" r="9" fill="#fff" ${SW3}/>`,
  drop: `<rect x="10" y="12" width="44" height="42" rx="15" fill="#38b6ff" ${SW}/><path d="M10 33h44" stroke="${INK}" stroke-width="4"/><rect x="25" y="27" width="14" height="12" rx="3" fill="#ffc531" ${SW3}/><path d="M18 21c2-2 5-3 8-3" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none"/>`,
  emote: `<circle cx="32" cy="32" r="24" fill="#ffc531" ${SW}/><circle cx="24" cy="27" r="3.5" fill="${INK}"/><circle cx="40" cy="27" r="3.5" fill="${INK}"/><path d="M21 37c6 8 16 8 22 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
  pause: `<rect x="15" y="12" width="12" height="40" rx="4" fill="#fff" ${SW}/><rect x="37" y="12" width="12" height="40" rx="4" fill="#fff" ${SW}/>`,
  chat: `<path d="M10 12h44a4 4 0 0 1 4 4v22a4 4 0 0 1-4 4H30L18 52V42h-8a4 4 0 0 1-4-4V16a4 4 0 0 1 4-4z" fill="#fff" ${SW}/><circle cx="22" cy="27" r="3" fill="${INK}"/><circle cx="32" cy="27" r="3" fill="${INK}"/><circle cx="42" cy="27" r="3" fill="${INK}"/>`,
  edit: `<path d="M14 50l4-14 26-26 10 10-26 26z" fill="#ffc531" ${SW}/><path d="M38 16l10 10" stroke="${INK}" stroke-width="4"/><path d="M14 50l4-14 10 10z" fill="#ffd2ad" ${SW}/>`,
  full: `<path d="M10 24V10h14M40 10h14v14M54 40v14H40M24 54H10V40" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 24V10h14M40 10h14v14M54 40v14H40M24 54H10V40" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
  help: `<circle cx="32" cy="32" r="25" fill="#38b6ff" ${SW}/><path d="M24 25c0-5 4-8 8-8s8 3 8 7c0 6-8 6-8 12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="46" r="3.5" fill="#fff"/>`,
  person: `<circle cx="32" cy="22" r="11" fill="#fff" ${SW}/><path d="M12 54c2-12 10-18 20-18s18 6 20 18z" fill="#fff" ${SW}/>`,
  ko: `<circle cx="32" cy="32" r="24" fill="#dfe8f5" ${SW}/><path d="M20 22l8 8M28 22l-8 8M36 22l8 8M44 22l-8 8" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M24 44h16" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
  send: `<path d="M8 30L56 8 44 56 32 36z" fill="#2fe08f" ${SW}/><path d="M32 36l24-28" stroke="${INK}" stroke-width="3.5"/>`,
  logout: `<path d="M28 10H12v44h16" fill="none" stroke="${INK}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/><path d="M28 10H12v44h16" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M26 32h28M44 22l10 10-10 10" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M26 32h28M44 22l10 10-10 10" fill="none" stroke="#ff4867" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
  orb: `<circle cx="32" cy="32" r="22" fill="#ff8a1a" ${SW}/><circle cx="32" cy="32" r="13" fill="#ffd27a"/><path d="M34 20l-8 13h6l-2 11 8-14h-6z" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`,
  ball: `<circle cx="32" cy="32" r="25" fill="#fff" ${SW}/><path d="M32 21l9 6-3 10H26l-3-10z" fill="${INK}"/><path d="M32 21V8M41 27l12-4M38 37l7 11M26 37l-7 11M23 27l-12-4" stroke="${INK}" stroke-width="3"/>`,
  /* Режими */
  mGem: `<path d="M20 9h24l12 15-24 32L8 24z" fill="#b26bff" ${SW}/><path d="M8 24h48M26 24l6-15 6 15M20 9l6 15 6 32 6-32 6-15" fill="none" stroke="#7a2bd6" stroke-width="2.5" stroke-linejoin="round"/><path d="M15 21l5-7" stroke="#f0dcff" stroke-width="3.5" stroke-linecap="round"/>`,
  mCrown: `<path d="M8 22l12 10 12-18 12 18 12-10-5 26H13z" fill="#ffc531" ${SW}/><rect x="12" y="46" width="40" height="9" rx="3" fill="#f0a020" ${SW}/><circle cx="32" cy="34" r="4.5" fill="#ff4867" stroke="${INK}" stroke-width="2.5"/>`,
  mDuo: `<path d="M4 26l8 7 8-12 8 12 8-7-3 18H7z" fill="#ffc531" ${SW3}/><path d="M28 30l8 7 8-12 8 12 8-7-3 18H31z" fill="#7ee0a0" ${SW3}/><rect x="6" y="44" width="54" height="8" rx="3" fill="#f0a020" ${SW3}/>`,
  mBall: `<circle cx="32" cy="32" r="25" fill="#fff" ${SW}/><path d="M32 21l9 6-3 10H26l-3-10z" fill="${INK}"/><path d="M32 21V8M41 27l12-4M38 37l7 11M26 37l-7 11M23 27l-12-4" stroke="${INK}" stroke-width="3"/>`,
  mStar: `<path d="M32 5l7.6 16.4 17.9 2-13.3 12.2 3.7 17.6L32 44.3 16.1 53.2l3.7-17.6L6.5 23.4l17.9-2z" fill="#ffd21f" ${SW}/><path d="M32 15l4 9 9 1" fill="none" stroke="#fff6c2" stroke-width="3" stroke-linecap="round"/>`,
  mSafe: `<rect x="8" y="9" width="48" height="42" rx="6" fill="#9aa6c2" ${SW}/><rect x="14" y="15" width="36" height="30" rx="4" fill="#c7d0e6" ${SW3}/><circle cx="32" cy="30" r="9" fill="#ffc531" ${SW3}/><path d="M32 23v14M25 30h14" stroke="${INK}" stroke-width="2.5"/><path d="M15 52v5M49 52v5" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
  mZone: `<circle cx="32" cy="32" r="25" fill="#ff4867" ${SW}/><circle cx="32" cy="32" r="16" fill="#ffb3c0" ${SW3}/><circle cx="32" cy="32" r="7" fill="#fff" ${SW3}/>`,
  mFist: `<path d="M17 27c0-4 3-7 7-7h18c5 0 8 3 8 8v12c0 9-7 16-16 16h-2c-9 0-15-6-15-15z" fill="#ff9a3d" ${SW}/><path d="M25 20v10M33 20v10M41 21v9" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path d="M17 35c4-2 9-1 12 3" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`,
  mTrain: `<circle cx="32" cy="32" r="24" fill="#fff" ${SW}/><circle cx="32" cy="32" r="16" fill="#8a7bd6"/><circle cx="32" cy="32" r="9" fill="#fff"/><circle cx="32" cy="32" r="4" fill="#8a7bd6"/>`,
};
function ico(name, cls) { return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 64 64" aria-hidden="true">' + (ICONS[name] || '') + '</svg>'; }
const CUR_ICON = { coins: 'coin', gems: 'gem', pp: 'pp', tokens: 'token', xp: 'xp' };

/* ---------- персонажі ---------- */
function lookOf(id, skinId) {
  const def = BR[id] || DUMMY_DEF;
  const sk = (def.skins || []).find((s) => s.id === skinId);
  return Object.assign({}, def.look, sk && sk.look ? sk.look : {});
}
function fs(ctx, fill) { ctx.fillStyle = fill; ctx.fill(); ctx.stroke(); }

function legs(ctx, P, color, w, top) {
  w = w || 0.12; top = top || -0.32; const sw = P.sw;
  rrPath(ctx, -0.17 + sw * 0.03, top - Math.max(0, sw) * 0.05, w, -top - 0.01, w / 2); fs(ctx, P.C(color));
  rrPath(ctx, 0.05 - sw * 0.03, top - Math.max(0, -sw) * 0.05, w, -top - 0.01, w / 2); fs(ctx, P.C(color));
}
function eyes(ctx, P, ex, ey, er, iris) {
  const lx = Math.cos(P.la) * er * 0.35, ly = Math.sin(P.la) * er * 0.3;
  for (const sx of [-ex, ex]) {
    if (P.blink) { ctx.beginPath(); ctx.moveTo(sx - er * 0.8, ey); ctx.lineTo(sx + er * 0.8, ey); ctx.stroke(); continue; }
    ellPath(ctx, sx, ey, er * 0.8, er); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 0.035; ctx.stroke(); ctx.lineWidth = 0.05;
    circPath(ctx, sx + lx, ey + ly, er * 0.52); ctx.fillStyle = iris || INK; ctx.fill();
    circPath(ctx, sx + lx - er * 0.2, ey + ly - er * 0.22, er * 0.17); ctx.fillStyle = '#ffffff'; ctx.fill();
  }
}
function smile(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0.25, Math.PI - 0.25); ctx.stroke(); }
function armDraw(ctx, P, fn) { ctx.save(); ctx.translate(0.1, -0.5); ctx.rotate(P.la); ctx.translate(-P.rec * 0.07, 0); fn(ctx); ctx.restore(); }

const CHAR_DRAW = {
  klepka(ctx, P) {
    const { C, L } = P;
    legs(ctx, P, '#3a2a55');
    circPath(ctx, -0.27, -0.76, 0.085); fs(ctx, C(L.hair)); circPath(ctx, 0.27, -0.76, 0.085); fs(ctx, C(L.hair));
    circPath(ctx, -0.27, -0.42, 0.075); fs(ctx, C(L.skin));
    rrPath(ctx, -0.25, -0.66, 0.5, 0.42, 0.14); fs(ctx, C(L.shirt));
    rrPath(ctx, -0.2, -0.56, 0.4, 0.33, 0.08); fs(ctx, C(L.body));
    ctx.fillStyle = C(L.accent); circPath(ctx, -0.11, -0.5, 0.035); ctx.fill(); circPath(ctx, 0.11, -0.5, 0.035); ctx.fill();
    circPath(ctx, 0, -0.88, 0.29); fs(ctx, C(L.skin));
    ctx.beginPath(); ctx.moveTo(-0.28, -0.88); ctx.quadraticCurveTo(-0.12, -0.78, 0.04, -0.92); ctx.quadraticCurveTo(0.17, -0.8, 0.28, -0.88); ctx.lineTo(0.28, -1.0); ctx.lineTo(-0.28, -1.0); ctx.closePath(); fs(ctx, C(L.hair));
    eyes(ctx, P, 0.11, -0.83, 0.065);
    ctx.fillStyle = 'rgba(190,100,50,0.55)';[[-0.18, -0.73], [-0.14, -0.71], [0.14, -0.71], [0.18, -0.73]].forEach((p) => { circPath(ctx, p[0], p[1], 0.013); ctx.fill(); });
    smile(ctx, 0.01, -0.75, 0.05);
    ctx.beginPath(); ctx.arc(0, -0.96, 0.31, Math.PI, 0); ctx.closePath(); fs(ctx, C(L.hat));
    rrPath(ctx, -0.37, -0.99, 0.74, 0.08, 0.04); fs(ctx, C(shade(L.hat, -0.18)));
    rrPath(ctx, -0.035, -1.26, 0.07, 0.26, 0.03); ctx.fillStyle = C(shade(L.hat, 0.35)); ctx.fill();
    circPath(ctx, 0, -1.1, 0.06); fs(ctx, '#fff7a8');
    armDraw(ctx, P, (c) => {
      rrPath(c, 0.02, -0.1, 0.44, 0.2, 0.06); fs(c, C(L.metal));
      rrPath(c, 0.44, -0.06, 0.14, 0.12, 0.03); fs(c, C(shade(L.metal, -0.3)));
      c.fillStyle = C(L.accent); c.fillRect(0.13, -0.08, 0.05, 0.16); c.fillRect(0.25, -0.08, 0.05, 0.16);
      rrPath(c, 0.07, 0.06, 0.1, 0.14, 0.03); fs(c, C(shade(L.metal, -0.2)));
      circPath(c, 0.04, 0.02, 0.075); fs(c, C(L.skin));
    });
  },
  sova(ctx, P) {
    const { C, L } = P;
    ellPath(ctx, -0.12, -0.03, 0.08, 0.04); fs(ctx, C('#ff9a1f')); ellPath(ctx, 0.12, -0.03, 0.08, 0.04); fs(ctx, C('#ff9a1f'));
    ellPath(ctx, -0.3, -0.45, 0.12, 0.22, 0.3); fs(ctx, C(shade(L.body, -0.2)));
    ellPath(ctx, 0, -0.56, 0.34, 0.5); fs(ctx, C(L.body));
    ellPath(ctx, 0, -0.38, 0.2, 0.25); fs(ctx, C(L.face));
    ctx.strokeStyle = C(shade(L.body, -0.05)); ctx.lineWidth = 0.025;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-0.08, -0.47 + i * 0.09); ctx.lineTo(0, -0.43 + i * 0.09); ctx.lineTo(0.08, -0.47 + i * 0.09); ctx.stroke(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 0.05;
    ctx.beginPath(); ctx.moveTo(-0.27, -0.88); ctx.lineTo(-0.31, -1.13); ctx.lineTo(-0.09, -0.99); ctx.closePath(); fs(ctx, C(L.body));
    ctx.beginPath(); ctx.moveTo(0.27, -0.88); ctx.lineTo(0.31, -1.13); ctx.lineTo(0.09, -0.99); ctx.closePath(); fs(ctx, C(L.body));
    circPath(ctx, -0.125, -0.75, 0.145); fs(ctx, C(L.face)); circPath(ctx, 0.125, -0.75, 0.145); fs(ctx, C(L.face));
    const lx = Math.cos(P.la) * 0.03, ly = Math.sin(P.la) * 0.025;
    for (const sx of [-0.125, 0.125]) {
      if (P.blink) { ctx.beginPath(); ctx.moveTo(sx - 0.07, -0.75); ctx.lineTo(sx + 0.07, -0.75); ctx.stroke(); continue; }
      circPath(ctx, sx, -0.75, 0.088); fs(ctx, C(L.eye));
      circPath(ctx, sx + lx, -0.75 + ly, 0.045); ctx.fillStyle = INK; ctx.fill();
      circPath(ctx, sx + lx - 0.02, -0.77 + ly, 0.016); ctx.fillStyle = '#fff'; ctx.fill();
    }
    ctx.beginPath(); ctx.moveTo(-0.05, -0.66); ctx.lineTo(0.05, -0.66); ctx.lineTo(0, -0.57); ctx.closePath(); fs(ctx, C('#ff9a1f'));
    rrPath(ctx, -0.28, -0.6, 0.56, 0.08, 0.04); fs(ctx, C(L.scarf));
    const sw = Math.sin(P.t * 5) * 0.03;
    ctx.beginPath(); ctx.moveTo(-0.2, -0.55); ctx.quadraticCurveTo(-0.38, -0.46 + sw, -0.43, -0.36 + sw); ctx.lineTo(-0.33, -0.35 + sw); ctx.quadraticCurveTo(-0.29, -0.47, -0.13, -0.53); ctx.closePath(); fs(ctx, C(L.scarf));
    armDraw(ctx, P, (c) => {
      rrPath(c, -0.02, -0.04, 0.5, 0.08, 0.03); fs(c, C(L.wood));
      c.beginPath(); c.moveTo(0.36, -0.22); c.quadraticCurveTo(0.48, 0, 0.36, 0.22); c.lineWidth = 0.07; c.strokeStyle = INK; c.stroke(); c.lineWidth = 0.035; c.strokeStyle = C(L.metal); c.stroke();
      c.lineWidth = 0.015; c.strokeStyle = '#f4f4f4'; c.beginPath(); c.moveTo(0.36, -0.21); c.lineTo(0.22 - P.rec * 0.04, 0); c.lineTo(0.36, 0.21); c.stroke();
      c.lineWidth = 0.05; c.strokeStyle = INK;
      c.beginPath(); c.moveTo(0.6, 0); c.lineTo(0.5, -0.045); c.lineTo(0.5, 0.045); c.closePath(); fs(c, C('#ffd34d'));
      ellPath(c, 0.04, 0.03, 0.1, 0.07); fs(c, C(shade(L.body, -0.1)));
    });
  },
  pyrizhok(ctx, P) {
    const { C, L } = P;
    legs(ctx, P, L.pants, 0.13);
    circPath(ctx, -0.33, -0.42, 0.08); fs(ctx, C(L.skin));
    rrPath(ctx, -0.32, -0.68, 0.64, 0.47, 0.21); fs(ctx, C(L.body));
    rrPath(ctx, -0.2, -0.62, 0.4, 0.42, 0.1); fs(ctx, C(L.apron));
    rrPath(ctx, -0.08, -0.48, 0.16, 0.1, 0.03); fs(ctx, C(shade(L.apron, -0.14)));
    circPath(ctx, 0, -0.9, 0.28); fs(ctx, C(L.skin));
    ctx.fillStyle = 'rgba(255,90,90,0.45)'; circPath(ctx, -0.17, -0.82, 0.05); ctx.fill(); circPath(ctx, 0.17, -0.82, 0.05); ctx.fill();
    eyes(ctx, P, 0.1, -0.93, 0.055);
    circPath(ctx, 0, -0.85, 0.05); fs(ctx, C(shade(L.skin, -0.12)));
    ctx.beginPath(); ctx.moveTo(0, -0.8); ctx.quadraticCurveTo(-0.12, -0.87, -0.21, -0.76); ctx.quadraticCurveTo(-0.1, -0.73, 0, -0.78); ctx.quadraticCurveTo(0.1, -0.73, 0.21, -0.76); ctx.quadraticCurveTo(0.12, -0.87, 0, -0.8); fs(ctx, C(L.mustache));
    circPath(ctx, -0.14, -1.24, 0.12); fs(ctx, C(L.hat)); circPath(ctx, 0.14, -1.24, 0.12); fs(ctx, C(L.hat)); circPath(ctx, 0, -1.3, 0.15); fs(ctx, C(L.hat));
    rrPath(ctx, -0.22, -1.17, 0.44, 0.13, 0.04); fs(ctx, C(L.hat));
    ctx.fillStyle = C(L.hat); ctx.fillRect(-0.19, -1.22, 0.38, 0.06);
    armDraw(ctx, P, (c) => {
      circPath(c, 0.06, 0.02, 0.08); fs(c, C(L.skin));
      ellPath(c, 0.24, -0.04, 0.17, 0.1); fs(c, C('#e8a64a'));
      c.strokeStyle = C('#b06a22'); c.lineWidth = 0.025;
      c.beginPath(); c.moveTo(0.14, -0.09); c.lineTo(0.3, 0.03); c.moveTo(0.22, -0.12); c.lineTo(0.36, -0.01); c.moveTo(0.3, -0.12); c.lineTo(0.16, 0.02); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 0.025; const st = (P.t * 2) % 1;
      c.beginPath(); c.moveTo(0.22, -0.16 - st * 0.08); c.quadraticCurveTo(0.27, -0.22 - st * 0.08, 0.22, -0.28 - st * 0.08); c.stroke();
      c.strokeStyle = INK; c.lineWidth = 0.05;
    });
  },
  burmylo(ctx, P) {
    const { C, L } = P;
    legs(ctx, P, L.pants, 0.15, -0.3);
    circPath(ctx, -0.37, -0.46, 0.14); fs(ctx, C(L.glove));
    circPath(ctx, 0, -0.9, 0.37); fs(ctx, C(shade(L.hood, -0.18)));
    rrPath(ctx, -0.35, -0.72, 0.7, 0.53, 0.22); fs(ctx, C(L.hood));
    rrPath(ctx, -0.16, -0.45, 0.32, 0.15, 0.06); fs(ctx, C(shade(L.hood, -0.12)));
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.moveTo(-0.06, -0.66); ctx.lineTo(-0.07, -0.55); ctx.moveTo(0.06, -0.66); ctx.lineTo(0.07, -0.55); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 0.05;
    circPath(ctx, -0.22, -1.12, 0.09); fs(ctx, C(L.fur)); circPath(ctx, 0.22, -1.12, 0.09); fs(ctx, C(L.fur));
    ctx.fillStyle = C(L.muzzle); circPath(ctx, -0.22, -1.12, 0.045); ctx.fill(); circPath(ctx, 0.22, -1.12, 0.045); ctx.fill();
    circPath(ctx, 0, -0.9, 0.3); fs(ctx, C(L.fur));
    if (L.patches) { ctx.fillStyle = C('#222233'); ellPath(ctx, -0.11, -0.93, 0.08, 0.1, -0.4); ctx.fill(); ellPath(ctx, 0.11, -0.93, 0.08, 0.1, 0.4); ctx.fill(); }
    eyes(ctx, P, 0.11, -0.93, 0.05);
    ellPath(ctx, 0, -0.81, 0.13, 0.09); fs(ctx, C(L.muzzle));
    ellPath(ctx, 0, -0.845, 0.05, 0.035); ctx.fillStyle = INK; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -0.81); ctx.lineTo(0, -0.77); ctx.stroke();
    armDraw(ctx, P, (c) => {
      const ext = 0.16 + P.rec * 0.3;
      rrPath(c, 0, -0.07, ext + 0.02, 0.14, 0.06); fs(c, C(L.fur));
      circPath(c, ext + 0.09, 0, 0.16); fs(c, C(L.glove));
      c.strokeStyle = C(shade(L.glove, 0.45)); c.lineWidth = 0.03; c.beginPath(); c.arc(ext + 0.07, -0.03, 0.08, -2.4, -1.2); c.stroke(); c.strokeStyle = INK; c.lineWidth = 0.05;
    });
  },
  vykhor(ctx, P) {
    const { C, L } = P;
    const tw = Math.sin(P.t * 3) * 0.06;
    ctx.beginPath(); ctx.moveTo(-0.12, -0.33); ctx.quadraticCurveTo(-0.56, -0.34 + tw, -0.57, -0.74 + tw); ctx.quadraticCurveTo(-0.38, -0.62, -0.08, -0.5); ctx.closePath(); fs(ctx, C(L.fur));
    ctx.beginPath(); ctx.moveTo(-0.5, -0.6 + tw); ctx.quadraticCurveTo(-0.6, -0.68 + tw, -0.57, -0.74 + tw); ctx.quadraticCurveTo(-0.49, -0.69 + tw, -0.43, -0.63 + tw); ctx.closePath(); fs(ctx, C(L.muzzle));
    legs(ctx, P, L.suit);
    const sw = Math.sin(P.t * 7) * 0.05;
    ctx.beginPath(); ctx.moveTo(-0.1, -0.67); ctx.quadraticCurveTo(-0.35, -0.71 + sw, -0.52, -0.58 + sw); ctx.lineTo(-0.47, -0.51 + sw); ctx.quadraticCurveTo(-0.3, -0.6, -0.08, -0.6); ctx.closePath(); fs(ctx, C(L.scarf));
    circPath(ctx, -0.27, -0.42, 0.07); fs(ctx, C(L.fur));
    rrPath(ctx, -0.23, -0.66, 0.46, 0.42, 0.13); fs(ctx, C(L.suit));
    rrPath(ctx, -0.23, -0.42, 0.46, 0.07, 0.03); fs(ctx, C(L.scarf));
    ctx.beginPath(); ctx.moveTo(-0.24, -0.97); ctx.lineTo(-0.28, -1.29); ctx.lineTo(-0.05, -1.11); ctx.closePath(); fs(ctx, C(L.fur));
    ctx.beginPath(); ctx.moveTo(0.24, -0.97); ctx.lineTo(0.28, -1.29); ctx.lineTo(0.05, -1.11); ctx.closePath(); fs(ctx, C(L.fur));
    ctx.fillStyle = C(shade(L.fur, -0.45)); ctx.beginPath(); ctx.moveTo(-0.21, -1.02); ctx.lineTo(-0.24, -1.2); ctx.lineTo(-0.11, -1.09); ctx.fill(); ctx.beginPath(); ctx.moveTo(0.21, -1.02); ctx.lineTo(0.24, -1.2); ctx.lineTo(0.11, -1.09); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-0.3, -0.93); ctx.quadraticCurveTo(-0.3, -1.18, 0, -1.18); ctx.quadraticCurveTo(0.3, -1.18, 0.3, -0.93); ctx.lineTo(0.35, -0.8); ctx.lineTo(0.18, -0.78); ctx.quadraticCurveTo(0, -0.62, -0.18, -0.78); ctx.lineTo(-0.35, -0.8); ctx.closePath(); fs(ctx, C(L.fur));
    ctx.beginPath(); ctx.moveTo(-0.2, -0.83); ctx.quadraticCurveTo(0, -0.9, 0.2, -0.83); ctx.quadraticCurveTo(0, -0.62, -0.2, -0.83); ctx.closePath(); fs(ctx, C(L.muzzle));
    rrPath(ctx, -0.3, -1.04, 0.6, 0.08, 0.04); fs(ctx, C(L.scarf));
    const lx = Math.cos(P.la) * 0.02;
    for (const sx of [-0.11, 0.11]) {
      if (P.blink) { ctx.beginPath(); ctx.moveTo(sx - 0.05, -0.92); ctx.lineTo(sx + 0.05, -0.92); ctx.stroke(); continue; }
      ctx.beginPath(); ctx.moveTo(sx - 0.07, -0.93); ctx.quadraticCurveTo(sx, -0.99, sx + 0.07, -0.93); ctx.quadraticCurveTo(sx, -0.88, sx - 0.07, -0.93); ctx.closePath(); fs(ctx, '#fff6d6');
      circPath(ctx, sx + lx, -0.928, 0.026); ctx.fillStyle = INK; ctx.fill();
    }
    ellPath(ctx, 0, -0.79, 0.035, 0.025); ctx.fillStyle = INK; ctx.fill();
    armDraw(ctx, P, (c) => {
      circPath(c, 0.05, 0, 0.07); fs(c, C(L.fur));
      rrPath(c, 0.09, -0.03, 0.1, 0.06, 0.02); fs(c, C(L.scarf));
      c.beginPath(); c.moveTo(0.19, -0.065); c.lineTo(0.45, 0); c.lineTo(0.19, 0.065); c.closePath(); fs(c, C(L.blade));
    });
  },
  kulbaba(ctx, P) {
    const { C, L } = P;
    legs(ctx, P, '#2f8a3a', 0.1);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + Math.sin(P.t * 2) * 0.05;
      ctx.save(); ctx.translate(Math.cos(a) * 0.29, -0.9 + Math.sin(a) * 0.29); ctx.rotate(a); ellPath(ctx, 0, 0, 0.13, 0.065); fs(ctx, C(L.petal)); ctx.restore();
    }
    circPath(ctx, -0.25, -0.42, 0.065); fs(ctx, C(L.skin));
    ctx.beginPath(); ctx.moveTo(-0.15, -0.67); ctx.lineTo(0.15, -0.67); ctx.lineTo(0.31, -0.25);
    for (let i = 0; i < 6; i++) { ctx.lineTo(0.31 - (i + 0.5) * 0.103, -0.2); ctx.lineTo(0.31 - (i + 1) * 0.103, -0.25); }
    ctx.closePath(); fs(ctx, C(L.dress));
    ctx.fillStyle = C(shade(L.dress, 0.25)); ctx.beginPath(); ctx.moveTo(0, -0.64); ctx.quadraticCurveTo(0.1, -0.5, 0, -0.34); ctx.quadraticCurveTo(-0.1, -0.5, 0, -0.64); ctx.fill();
    circPath(ctx, 0, -0.9, 0.25); fs(ctx, C(L.skin));
    ctx.beginPath(); ctx.moveTo(0, -1.14); ctx.quadraticCurveTo(0.13, -1.3, 0.21, -1.21); ctx.quadraticCurveTo(0.11, -1.13, 0, -1.14); ctx.closePath(); fs(ctx, C(L.stem));
    eyes(ctx, P, 0.1, -0.89, 0.066);
    ctx.fillStyle = 'rgba(255,110,140,0.45)'; circPath(ctx, -0.15, -0.8, 0.04); ctx.fill(); circPath(ctx, 0.15, -0.8, 0.04); ctx.fill();
    smile(ctx, 0, -0.79, 0.045);
    armDraw(ctx, P, (c) => {
      c.lineWidth = 0.09; c.beginPath(); c.moveTo(-0.05, 0); c.lineTo(0.5, 0); c.stroke();
      c.lineWidth = 0.045; c.strokeStyle = C(L.stem); c.stroke(); c.lineWidth = 0.05; c.strokeStyle = INK;
      circPath(c, 0.04, 0, 0.065); fs(c, C(L.skin));
      circPath(c, 0.6, 0, 0.15); fs(c, C(L.puff));
      c.strokeStyle = C(shade(L.puff, -0.25)); c.lineWidth = 0.02;
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + P.t; c.beginPath(); c.moveTo(0.6, 0); c.lineTo(0.6 + Math.cos(a) * 0.12, Math.sin(a) * 0.12); c.stroke(); }
      c.strokeStyle = INK; c.lineWidth = 0.05;
    });
  },
  hayka(ctx, P) {
    const { C, L } = P;
    legs(ctx, P, '#6b7a8f', 0.09);
    rrPath(ctx, -0.21, -0.07, 0.15, 0.07, 0.03); fs(ctx, C(L.dark)); rrPath(ctx, 0.06, -0.07, 0.15, 0.07, 0.03); fs(ctx, C(L.dark));
    circPath(ctx, -0.27, -0.42, 0.07); fs(ctx, C(shade(L.metal, -0.2)));
    rrPath(ctx, -0.25, -0.64, 0.5, 0.4, 0.1); fs(ctx, C(L.metal));
    rrPath(ctx, -0.13, -0.56, 0.26, 0.18, 0.05); fs(ctx, C(L.accent));
    ctx.fillStyle = INK;[[-0.19, -0.58], [0.19, -0.58], [-0.19, -0.32], [0.19, -0.32]].forEach((p) => { circPath(ctx, p[0], p[1], 0.018); ctx.fill(); });
    ctx.beginPath(); ctx.moveTo(0, -1.12); ctx.lineTo(0, -1.27); ctx.stroke();
    ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; ctx.lineTo(Math.cos(a) * 0.07, -1.32 + Math.sin(a) * 0.07); } ctx.closePath(); fs(ctx, C(L.accent));
    circPath(ctx, 0, -1.32, 0.025); ctx.fillStyle = INK; ctx.fill();
    circPath(ctx, -0.3, -0.92, 0.05); fs(ctx, C(L.accent)); circPath(ctx, 0.3, -0.92, 0.05); fs(ctx, C(L.accent));
    rrPath(ctx, -0.28, -1.14, 0.56, 0.44, 0.12); fs(ctx, C(L.metal));
    rrPath(ctx, -0.21, -1.07, 0.42, 0.3, 0.08); fs(ctx, C(L.screen));
    const eh = P.blink ? 0.015 : 0.09, ox = Math.cos(P.la) * 0.025, oy = Math.sin(P.la) * 0.015;
    ctx.fillStyle = rgba(L.led, 0.25); rrPath(ctx, -0.16 + ox, -0.99 + oy, 0.32, 0.12, 0.04); ctx.fill();
    ctx.fillStyle = L.led; rrPath(ctx, -0.13 + ox, -0.96 - eh / 2 + oy, 0.07, eh, 0.03); ctx.fill(); rrPath(ctx, 0.06 + ox, -0.96 - eh / 2 + oy, 0.07, eh, 0.03); ctx.fill();
    ctx.strokeStyle = L.led; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.moveTo(-0.06 + ox, -0.85); ctx.quadraticCurveTo(ox, -0.82, 0.06 + ox, -0.85); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 0.05;
    armDraw(ctx, P, (c) => {
      rrPath(c, 0, -0.08, 0.4, 0.16, 0.05); fs(c, C(L.dark));
      rrPath(c, 0.38, -0.06, 0.12, 0.12, 0.03); fs(c, C(L.accent));
      circPath(c, 0.04, 0.02, 0.07); fs(c, C(shade(L.metal, -0.2)));
    });
  },
  kometa(ctx, P) {
    const { C, L } = P;
    rrPath(ctx, -0.37, -0.7, 0.16, 0.38, 0.06); fs(ctx, C(L.metal));
    if (P.o.boost) { ctx.fillStyle = '#ffb21f'; ctx.beginPath(); ctx.moveTo(-0.36, -0.32); ctx.lineTo(-0.29, -0.12 - Math.random() * 0.1); ctx.lineTo(-0.22, -0.32); ctx.fill(); }
    legs(ctx, P, L.suit, 0.11);
    rrPath(ctx, -0.18, -0.08, 0.13, 0.08, 0.03); fs(ctx, '#ffffff'); rrPath(ctx, 0.05, -0.08, 0.13, 0.08, 0.03); fs(ctx, '#ffffff');
    circPath(ctx, -0.25, -0.42, 0.065); fs(ctx, '#ffffff');
    rrPath(ctx, -0.23, -0.66, 0.46, 0.42, 0.13); fs(ctx, C(L.suit));
    starPath(ctx, 0, -0.48, 0.09, 0.04, 5); fs(ctx, C(L.star));
    rrPath(ctx, -0.23, -0.34, 0.46, 0.06, 0.03); fs(ctx, '#ffffff');
    circPath(ctx, 0, -0.89, 0.27); fs(ctx, C(L.hair));
    circPath(ctx, 0, -0.87, 0.235); fs(ctx, C(L.skin));
    ctx.beginPath(); ctx.moveTo(-0.26, -0.88); ctx.quadraticCurveTo(-0.2, -1.16, 0.05, -1.12); ctx.quadraticCurveTo(0.24, -1.12, 0.27, -0.92); ctx.quadraticCurveTo(0.12, -1.02, -0.02, -0.96); ctx.quadraticCurveTo(-0.14, -0.9, -0.26, -0.88); ctx.closePath(); fs(ctx, C(L.hair));
    eyes(ctx, P, 0.1, -0.85, 0.06);
    smile(ctx, 0.01, -0.77, 0.04);
    circPath(ctx, 0, -0.9, 0.37); ctx.fillStyle = rgba(L.glass, 0.22); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.arc(0, -0.9, 0.3, -2.6, -1.9); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 0.05;
    armDraw(ctx, P, (c) => {
      circPath(c, 0.04, 0.02, 0.07); fs(c, '#ffffff');
      rrPath(c, 0.05, -0.08, 0.32, 0.15, 0.06); fs(c, C(L.metal));
      rrPath(c, 0.34, -0.05, 0.1, 0.09, 0.03); fs(c, C(L.hair));
      c.fillStyle = rgba(L.hair, 0.35 + 0.3 * Math.sin(P.t * 8) ** 2); circPath(c, 0.47, -0.005, 0.07); c.fill();
    });
  },
  iskra(ctx, P) {
    const { C, L } = P;
    legs(ctx, P, shade(L.body, -0.3), 0.11);
    circPath(ctx, -0.25, -0.42, 0.07); fs(ctx, C(L.glove));
    rrPath(ctx, -0.22, -0.66, 0.44, 0.4, 0.12); fs(ctx, C(L.body));
    ctx.beginPath(); ctx.moveTo(0.02, -0.62); ctx.lineTo(-0.07, -0.47); ctx.lineTo(0.02, -0.47); ctx.lineTo(-0.04, -0.33); ctx.lineTo(0.1, -0.52); ctx.lineTo(0.01, -0.52); ctx.lineTo(0.07, -0.62); ctx.closePath(); fs(ctx, C(L.bolt));
    ctx.beginPath(); ctx.moveTo(-0.26, -0.86); ctx.quadraticCurveTo(-0.34, -0.55, -0.18, -0.6); ctx.lineTo(0.18, -0.6); ctx.quadraticCurveTo(0.34, -0.55, 0.26, -0.86); ctx.closePath(); fs(ctx, C(L.hair));
    circPath(ctx, 0, -0.88, 0.25); fs(ctx, C(L.skin));
    ctx.beginPath(); ctx.moveTo(-0.27, -0.9); ctx.quadraticCurveTo(-0.25, -1.17, 0.02, -1.15); ctx.quadraticCurveTo(0.28, -1.14, 0.27, -0.9); ctx.quadraticCurveTo(0.1, -1.0, -0.27, -0.9); ctx.closePath(); fs(ctx, C(L.hair));
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 0.12, -1.1); ctx.lineTo(s * 0.2, -1.3); ctx.lineTo(s * 0.24, -1.08); ctx.closePath(); fs(ctx, C(L.hair)); }
    rrPath(ctx, -0.25, -1.03, 0.5, 0.1, 0.05); fs(ctx, C(shade(L.body, -0.2)));
    circPath(ctx, -0.1, -0.98, 0.07); fs(ctx, C(L.goggle)); circPath(ctx, 0.1, -0.98, 0.07); fs(ctx, C(L.goggle));
    eyes(ctx, P, 0.095, -0.84, 0.058);
    smile(ctx, 0, -0.75, 0.045);
    armDraw(ctx, P, (c) => {
      c.lineWidth = 0.09; c.beginPath(); c.moveTo(-0.05, 0); c.lineTo(0.28, 0); c.stroke();
      c.lineWidth = 0.05; rrPath(c, 0.18, -0.1, 0.2, 0.2, 0.07); fs(c, C(L.glove));
      c.fillStyle = rgba(L.bolt, 0.4 + 0.4 * Math.sin(P.t * 9) ** 2); circPath(c, 0.46, 0, 0.09 + P.rec * 0.05); c.fill();
      c.strokeStyle = C(L.bolt); c.lineWidth = 0.03; c.beginPath(); c.moveTo(0.38, -0.1); c.lineTo(0.44, -0.02); c.lineTo(0.4, 0.02); c.lineTo(0.48, 0.12); c.stroke(); c.strokeStyle = INK; c.lineWidth = 0.05;
    });
  },
  teslia(ctx, P) {
    const { C, L } = P;
    rrPath(ctx, -0.42, -0.86, 0.12, 0.62, 0.03); fs(ctx, C(L.plank));
    ctx.strokeStyle = C(shade(L.plank, -0.3)); ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(-0.39, -0.75); ctx.lineTo(-0.33, -0.75); ctx.moveTo(-0.39, -0.45); ctx.lineTo(-0.33, -0.45); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 0.05;
    legs(ctx, P, '#3a3a5a', 0.13);
    circPath(ctx, -0.26, -0.42, 0.075); fs(ctx, C(L.skin));
    rrPath(ctx, -0.25, -0.68, 0.5, 0.44, 0.12); fs(ctx, C(L.body));
    rrPath(ctx, -0.18, -0.6, 0.36, 0.26, 0.06); fs(ctx, C(shade(L.body, 0.2)));
    rrPath(ctx, -0.25, -0.33, 0.5, 0.07, 0.03); fs(ctx, C('#5a3a1a'));
    circPath(ctx, 0, -0.9, 0.25); fs(ctx, C(L.skin));
    ctx.beginPath(); ctx.moveTo(-0.24, -0.86); ctx.quadraticCurveTo(-0.22, -0.6, 0, -0.6); ctx.quadraticCurveTo(0.22, -0.6, 0.24, -0.86); ctx.quadraticCurveTo(0.12, -0.76, 0, -0.78); ctx.quadraticCurveTo(-0.12, -0.76, -0.24, -0.86); ctx.closePath(); fs(ctx, C(L.beard));
    ctx.beginPath(); ctx.arc(0, -0.98, 0.26, Math.PI, 0); ctx.closePath(); fs(ctx, C(L.cap));
    rrPath(ctx, 0.0, -1.0, 0.36, 0.07, 0.03); fs(ctx, C(shade(L.cap, -0.2)));
    eyes(ctx, P, 0.095, -0.9, 0.055);
    armDraw(ctx, P, (c) => {
      circPath(c, 0.04, 0, 0.075); fs(c, C(L.skin));
      rrPath(c, 0.06, -0.035, 0.34, 0.07, 0.03); fs(c, C('#8a5a34'));
      rrPath(c, 0.34, -0.14, 0.12, 0.28, 0.03); fs(c, C(L.metal));
    });
  },
  lykhtar(ctx, P) {
    const { C, L } = P;
    legs(ctx, P, L.frame, 0.11, -0.28);
    circPath(ctx, -0.25, -0.42, 0.065); fs(ctx, C(L.frame));
    rrPath(ctx, -0.22, -0.66, 0.44, 0.42, 0.08); fs(ctx, C(L.body));
    for (let i = 0; i < 3; i++) { rrPath(ctx, -0.22, -0.62 + i * 0.13, 0.44, 0.05, 0.02); ctx.fillStyle = C('#ff4867'); ctx.fill(); }
    rrPath(ctx, -0.27, -0.72, 0.54, 0.08, 0.03); fs(ctx, C(L.frame));
    const gl = 0.55 + 0.35 * Math.sin(P.t * 3) ** 2;
    ctx.fillStyle = rgba(L.glow, 0.35 * gl); circPath(ctx, 0, -0.93, 0.45); ctx.fill();
    rrPath(ctx, -0.21, -1.12, 0.42, 0.4, 0.1); fs(ctx, C(L.glass));
    ctx.strokeStyle = C(L.frame); ctx.beginPath(); ctx.moveTo(-0.21, -0.92); ctx.lineTo(0.21, -0.92); ctx.stroke(); ctx.strokeStyle = INK;
    ctx.beginPath(); ctx.moveTo(-0.24, -1.12); ctx.lineTo(0, -1.3); ctx.lineTo(0.24, -1.12); ctx.closePath(); fs(ctx, C(L.frame));
    circPath(ctx, 0, -1.33, 0.05); fs(ctx, C(L.glow));
    circPath(ctx, -0.08, -1.0, 0.05); ctx.fillStyle = C(L.eye); ctx.fill(); ctx.stroke(); circPath(ctx, 0.08, -1.0, 0.05); ctx.fill(); ctx.stroke();
    smile(ctx, 0, -0.85, 0.05);
    armDraw(ctx, P, (c) => {
      rrPath(c, 0.0, -0.05, 0.3, 0.1, 0.05); fs(c, C(L.frame));
      circPath(c, 0.38, 0, 0.1); fs(c, C(L.glass));
      c.fillStyle = rgba(L.glow, 0.5 + P.rec * 0.4); circPath(c, 0.5, 0, 0.1 + P.rec * 0.06); c.fill();
    });
  },
  mahnit(ctx, P) {
    const { C, L } = P;
    legs(ctx, P, L.boots, 0.12);
    circPath(ctx, -0.25, -0.42, 0.07); fs(ctx, C(L.skin));
    rrPath(ctx, -0.23, -0.67, 0.46, 0.43, 0.13); fs(ctx, C(L.body));
    ctx.beginPath(); ctx.arc(0, -0.5, 0.1, Math.PI, 0); ctx.lineWidth = 0.07; ctx.strokeStyle = C(L.mag); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 0.05;
    circPath(ctx, 0, -0.9, 0.25); fs(ctx, C(L.skin));
    ctx.beginPath(); ctx.moveTo(-0.26, -0.92); ctx.quadraticCurveTo(-0.3, -1.2, 0, -1.18); ctx.quadraticCurveTo(0.3, -1.2, 0.26, -0.92); ctx.quadraticCurveTo(0.05, -1.08, -0.26, -0.92); ctx.closePath(); fs(ctx, C(L.hair));
    ctx.fillStyle = C(L.hair); ctx.beginPath(); ctx.moveTo(-0.13, -0.78); ctx.quadraticCurveTo(0, -0.73, 0.13, -0.78); ctx.lineTo(0.12, -0.75); ctx.quadraticCurveTo(0, -0.7, -0.12, -0.75); ctx.closePath(); ctx.fill();
    eyes(ctx, P, 0.095, -0.88, 0.058);
    armDraw(ctx, P, (c) => {
      circPath(c, 0.04, 0, 0.07); fs(c, C(L.skin));
      c.lineWidth = 0.16; c.strokeStyle = INK; c.beginPath(); c.moveTo(0.42, -0.14); c.lineTo(0.2, -0.14); c.arc(0.2, 0, 0.14, -Math.PI / 2, Math.PI / 2, true); c.lineTo(0.42, 0.14); c.stroke();
      c.lineWidth = 0.08; c.strokeStyle = C(L.mag); c.stroke();
      c.lineWidth = 0.05; c.strokeStyle = INK;
      rrPath(c, 0.38, -0.2, 0.1, 0.11, 0.02); fs(c, C(L.tip)); rrPath(c, 0.38, 0.09, 0.1, 0.11, 0.02); fs(c, C(L.tip));
    });
  },
  zhar(ctx, P) {
    const { C, L } = P; const fl = Math.sin(P.t * 4) * 0.03;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 0.12, -0.6); ctx.quadraticCurveTo(s * 0.62, -0.95 + fl, s * 0.58, -0.45); ctx.quadraticCurveTo(s * 0.4, -0.5, s * 0.16, -0.42); ctx.closePath(); fs(ctx, C(L.wing)); ctx.beginPath(); ctx.moveTo(s * 0.48, -0.78 + fl); ctx.lineTo(s * 0.58, -0.5); ctx.lineWidth = 0.03; ctx.strokeStyle = C(L.tip); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 0.05; }
    legs(ctx, P, shade(L.body, -0.3), 0.11);
    circPath(ctx, -0.25, -0.42, 0.07); fs(ctx, C(L.skin));
    rrPath(ctx, -0.22, -0.66, 0.44, 0.4, 0.12); fs(ctx, C(L.body));
    circPath(ctx, 0, -0.9, 0.25); fs(ctx, C(L.skin));
    ctx.beginPath(); ctx.moveTo(-0.27, -0.88); ctx.quadraticCurveTo(-0.3, -1.2, 0, -1.2); ctx.quadraticCurveTo(0.3, -1.2, 0.27, -0.88); ctx.quadraticCurveTo(0.1, -1.02, -0.27, -0.88); ctx.closePath(); fs(ctx, C(L.hair));
    ctx.beginPath(); ctx.moveTo(-0.08, -1.17); ctx.quadraticCurveTo(0.02, -1.42 + fl, 0.12, -1.16); ctx.closePath(); fs(ctx, C(L.tip));
    eyes(ctx, P, 0.095, -0.88, 0.058); smile(ctx, 0, -0.77, 0.045);
    armDraw(ctx, P, (c) => { circPath(c, 0.04, 0, 0.07); fs(c, C(L.skin)); c.fillStyle = rgba(L.tip, 0.5 + 0.4 * Math.sin(P.t * 8) ** 2); circPath(c, 0.22, 0, 0.1 + P.rec * 0.05); c.fill(); });
  },
  kryhobor(ctx, P) {
    const { C, L } = P;
    rrPath(ctx, -0.3, -0.7, 0.6, 0.55, 0.06); fs(ctx, C(L.cape));
    legs(ctx, P, L.metal, 0.13);
    rrPath(ctx, -0.26, -0.7, 0.52, 0.46, 0.12); fs(ctx, C(L.metal));
    rrPath(ctx, -0.07, -0.6, 0.14, 0.2, 0.04); fs(ctx, C(L.ice));
    ctx.beginPath(); ctx.ellipse(-0.3, -0.48, 0.13, 0.17, 0, 0, TAU); fs(ctx, C(L.metal)); circPath(ctx, -0.3, -0.48, 0.06); fs(ctx, C(L.ice));
    circPath(ctx, 0, -0.92, 0.26); fs(ctx, C(L.metal));
    rrPath(ctx, -0.17, -0.95, 0.34, 0.1, 0.04); ctx.fillStyle = '#160c2c'; ctx.fill();
    ctx.fillStyle = L.ice; circPath(ctx, -0.07, -0.9, 0.03); ctx.fill(); circPath(ctx, 0.07, -0.9, 0.03); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -1.18); ctx.lineTo(0.06, -1.32); ctx.lineTo(-0.06, -1.32); ctx.closePath(); fs(ctx, C(L.ice));
    armDraw(ctx, P, (c) => { circPath(c, 0.04, 0, 0.075); fs(c, C(L.metal)); rrPath(c, 0.08, -0.035, 0.08, 0.07, 0.02); fs(c, C(L.metal)); c.beginPath(); c.moveTo(0.16, -0.05); c.lineTo(0.62, -0.02); c.lineTo(0.66, 0); c.lineTo(0.62, 0.02); c.lineTo(0.16, 0.05); c.closePath(); fs(c, C(L.ice)); });
  },
  khvylia(ctx, P) {
    const { C, L } = P;
    legs(ctx, P, L.hat, 0.11);
    circPath(ctx, -0.25, -0.42, 0.07); fs(ctx, C(L.skin));
    rrPath(ctx, -0.24, -0.68, 0.48, 0.44, 0.12); fs(ctx, C(L.coat)); rrPath(ctx, -0.08, -0.68, 0.16, 0.44, 0.04); fs(ctx, C(L.body));
    ctx.beginPath(); ctx.moveTo(-0.26, -0.86); ctx.quadraticCurveTo(-0.36, -0.5, -0.2, -0.45); ctx.lineTo(-0.1, -0.7); ctx.closePath(); fs(ctx, C(L.hair));
    circPath(ctx, 0, -0.9, 0.25); fs(ctx, C(L.skin));
    ctx.beginPath(); ctx.ellipse(0, -1.08, 0.36, 0.08, 0, 0, TAU); fs(ctx, C(L.hat)); rrPath(ctx, -0.2, -1.3, 0.4, 0.24, 0.08); fs(ctx, C(L.hat));
    ctx.fillStyle = '#ffc531'; circPath(ctx, 0, -1.18, 0.05); ctx.fill();
    eyes(ctx, P, 0.095, -0.88, 0.058); smile(ctx, 0, -0.77, 0.045);
    armDraw(ctx, P, (c) => { circPath(c, 0.04, 0, 0.07); fs(c, C(L.skin)); c.lineWidth = 0.05; rrPath(c, 0.06, -0.03, 0.5, 0.06, 0.02); fs(c, C('#8a5a34')); c.beginPath(); c.moveTo(0.56, -0.08); c.lineTo(0.7, 0); c.lineTo(0.56, 0.08); c.closePath(); fs(c, C(L.metal)); });
  },
  pufyk(ctx, P) {
    const { C, L } = P; const sq = Math.sin(P.t * 3) * 0.02;
    legs(ctx, P, shade(L.body, -0.2), 0.1, -0.24);
    rrPath(ctx, -0.2, -0.72, 0.4, 0.52, 0.14); fs(ctx, C(L.body));
    ctx.beginPath(); ctx.ellipse(0, -0.86 - sq, 0.44 + sq, 0.3, 0, Math.PI, 0); ctx.quadraticCurveTo(0, -0.7, -0.44 - sq, -0.86 - sq); ctx.closePath(); fs(ctx, C(L.cap));
    ctx.fillStyle = L.spot; for (const [x, y, r] of [[-0.22, -0.98, 0.07], [0.12, -1.06, 0.08], [0.28, -0.92, 0.05], [-0.04, -0.9, 0.04]]) { circPath(ctx, x, y - sq, r); ctx.fill(); }
    eyes(ctx, P, 0.08, -0.55, 0.05); smile(ctx, 0, -0.45, 0.04);
    armDraw(ctx, P, (c) => { circPath(c, 0.06, 0, 0.06); fs(c, C(L.body)); c.fillStyle = rgba('#b8f07a', 0.6); circPath(c, 0.22, 0, 0.08 + P.rec * 0.05); c.fill(); });
  },
  dummy(ctx, P) {
    const { C, L } = P;
    rrPath(ctx, -0.04, -0.4, 0.08, 0.4, 0.03); fs(ctx, C('#8a5a34'));
    ctx.lineWidth = 0.1; ctx.beginPath(); ctx.moveTo(-0.42, -0.62); ctx.lineTo(0.42, -0.62); ctx.stroke();
    ctx.lineWidth = 0.05; ctx.strokeStyle = C('#8a5a34'); ctx.stroke(); ctx.strokeStyle = INK;
    rrPath(ctx, -0.26, -0.8, 0.52, 0.52, 0.18); fs(ctx, C(L.cloth));
    circPath(ctx, 0, -0.54, 0.15); fs(ctx, '#ffffff'); circPath(ctx, 0, -0.54, 0.085); ctx.fillStyle = C(L.target); ctx.fill(); circPath(ctx, 0, -0.54, 0.03); ctx.fillStyle = '#fff'; ctx.fill();
    circPath(ctx, 0, -0.97, 0.23); fs(ctx, C(L.straw));
    ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(-0.13, -1.02); ctx.lineTo(-0.05, -0.94); ctx.moveTo(-0.05, -1.02); ctx.lineTo(-0.13, -0.94); ctx.moveTo(0.05, -1.02); ctx.lineTo(0.13, -0.94); ctx.moveTo(0.13, -1.02); ctx.lineTo(0.05, -0.94); ctx.moveTo(-0.08, -0.85); ctx.lineTo(0.08, -0.85); ctx.stroke();
    ctx.lineWidth = 0.05;
  },
};

function drawChar(ctx, L, x, y, s, o) {
  o = o || {};
  const t = o.t || 0, aim = o.aim == null ? 0.3 : o.aim;
  const flip = Math.cos(aim) < -0.05;
  let la = flip ? Math.PI - aim : aim; la = Math.atan2(Math.sin(la), Math.cos(la));
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  if (!o.noShadow) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellPath(ctx, 0, 0, 0.36, 0.13); ctx.fill(); }
  if (o.z) ctx.translate(0, -o.z);
  const moving = !!o.moving, ph = o.walk || 0;
  const bob = moving ? Math.abs(Math.sin(ph)) * 0.045 : Math.sin(t * 2.4) * 0.012;
  ctx.translate(0, -bob);
  if (o.squash) ctx.scale(1 + o.squash, 1 - o.squash);
  if (flip) ctx.scale(-1, 1);
  ctx.lineWidth = 0.05; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const F = o.flash || 0;
  const C = F > 0 ? (h) => mix(h, '#ffffff', F) : (h) => h;
  const P = { t, la, sw: moving ? Math.sin(ph) : 0, rec: o.recoil || 0, C, L, blink: t % 3.7 < 0.12, o };
  (CHAR_DRAW[L.type] || CHAR_DRAW.klepka)(ctx, P);
  ctx.restore();
}

const _portraits = new Map();
function portraitURL(id, skinId, size) {
  size = size || 180; const key = id + ':' + (skinId || 'base') + ':' + size;
  if (_portraits.has(key)) return _portraits.get(key);
  let url = '';
  try {
    const cv = document.createElement('canvas'); cv.width = cv.height = size; const ctx = cv.getContext('2d');
    drawChar(ctx, lookOf(id, skinId), size * 0.47, size * 1.1, size * 0.8, { t: 0.6, aim: 0.25, noShadow: true });
    url = cv.toDataURL('image/png');
  } catch (e) { url = ''; }
  _portraits.set(key, url); return url;
}
