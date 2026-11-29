// Headless-симуляція рушія: усі режими, всі гравці — боти.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const src = ['00-util.js', '01-data.js', '02-audio.js', '03-art.js', '04-engine.js', '05-ai.js'].map((f) => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8')).join('\n');
const stub = `
var S = { name: 'Тест', settings: { sfx: false, music: false, vib: false, dmgNums: true, quality: 'high', autoAim: true } };
var Input = { move: { x: 0, y: 0 }, actions: [], aim: null };
var navigator = {};
var __over = null; function onMatchOver(o) { __over = o; }
`;
const ctx = vm.createContext({ console, Math, Date, JSON, Set, Map, Array, Object, Uint8Array, Uint32Array, Int32Array, Float32Array, performance: { now: () => Date.now() }, setInterval: () => 0, clearInterval: () => {} });
vm.runInContext(stub + src + `
function runSim(modeId, mapId, brawler, secs) {
  __over = null;
  const cfg = { modeId, mapId, brawler, skin: 'base', level: 9, gad: true, star: true, hyp: true, friends: [], skill: 0.6 };
  startMatch(cfg);
  G.player.bot = makeAI(0.7);
  beginCountdown();
  const dt = 1 / 60; let t = 0; let maxProj = 0;
  while (t < secs && !G.over) { updateMatch(dt); t += dt; maxProj = Math.max(maxProj, G.projs.length);
    for (const f of G.fighters) { if (!Number.isFinite(f.x) || !Number.isFinite(f.y) || !Number.isFinite(f.hp)) throw new Error('NaN in fighter ' + f.name + ' ' + f.def.id); }
  }
  const st = G.fighters.map(f => f.def.id + ':' + Math.round(f.st.dmg) + '/' + f.st.kills + (f.st.supers ? 's' + f.st.supers : '')).join(' ');
  return { modeId, mapId, brawler, t: Math.round(t), over: G.over, outcome: G.outcome ? G.outcome.result + (G.outcome.rank ? '#' + G.outcome.rank : '') : '-', scores: G.teams.map(x => Math.round(x.score)).slice(0, 2).join(':'), maxProj, st, broken: G.rubble.length, rw: (G.roundWins||[]).join('-') };
}
this.runSim = runSim;
`, ctx);
const modes = [['gem', 'gem1'], ['gem', 'gem2'], ['ball', 'ball1'], ['bounty', 'bounty1'], ['knockout', 'knock1'], ['zone', 'zone1'], ['heist', 'heist1'], ['solo', 'sd1'], ['solo', 'sd2'], ['duo', 'sd2'], ['duo', 'sd1'], ['training', 'train']];
const brawlers = ['klepka', 'sova', 'pyrizhok', 'burmylo', 'vykhor', 'kulbaba', 'hayka', 'kometa'];
let fails = 0; let i = 0;
for (const [m, map] of modes) {
  for (let k = 0; k < 2; k++) {
    const b = brawlers[(i++) % brawlers.length];
    try {
      const r = ctx.runSim(m, map, b, m === 'training' ? 40 : 420);
      console.log(JSON.stringify(r));
      if (!r.over && m !== 'training') { console.log('  !! не завершився'); fails++; }
    } catch (e) { fails++; console.log('ERR', m, map, b, e.stack.split('\n').slice(0, 4).join(' | ')); }
  }
}
console.log('fails', fails);
