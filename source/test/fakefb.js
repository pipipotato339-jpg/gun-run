/* Тестова заміна Firebase: спільна база між вкладками через BroadcastChannel */
(function () {
  const ch = new BroadcastChannel('fakefb');
  let tree = {};
  const listeners = [];
  const norm = (p) => String(p || '').split('/').filter(Boolean);
  const getAt = (parts) => { let n = tree; for (const k of parts) { if (n == null || typeof n !== 'object') return null; n = n[k]; } return n === undefined ? null : n; };
  const clone = (v) => (v == null ? null : JSON.parse(JSON.stringify(v)));
  function setAt(parts, v) {
    if (!parts.length) { tree = v == null ? {} : clone(v); return; }
    let n = tree; for (let i = 0; i < parts.length - 1; i++) { if (n[parts[i]] == null || typeof n[parts[i]] !== 'object') n[parts[i]] = {}; n = n[parts[i]]; }
    const last = parts[parts.length - 1]; if (v == null) delete n[last]; else n[last] = clone(v);
  }
  function fire(parts) {
    const p = parts.join('/');
    for (const l of listeners.slice()) { const lp = l.parts.join('/'); if (!lp || p.startsWith(lp) || lp.startsWith(p) || !p) setTimeout(() => { if (listeners.includes(l)) l.cb(snap(l.parts)); }, 0); }
  }
  function apply(op) { if (op.t === 'set') setAt(norm(op.p), op.v); else if (op.t === 'upd') for (const k in op.v) setAt(norm(op.p).concat(norm(k)), op.v[k]); fire(norm(op.p)); }
  function send(op) { apply(op); ch.postMessage({ k: 'op', op }); }
  ch.onmessage = (e) => { const m = e.data; if (m.k === 'op') apply(m.op); else if (m.k === 'hello') ch.postMessage({ k: 'tree', tree }); else if (m.k === 'tree' && !Object.keys(tree).length) { tree = m.tree || {}; fire([]); } };
  ch.postMessage({ k: 'hello' });
  function snap(parts, q) {
    let v = clone(getAt(parts));
    if (q && v && typeof v === 'object') { const o = {}; let ks = Object.keys(v).filter((k) => v[k] && v[k][q.by] === q.eq); if (q.last) ks = ks.slice(-q.last); ks.forEach((k) => { o[k] = v[k]; }); v = Object.keys(o).length ? o : null; }
    return { val: () => v, exists: () => v != null };
  }
  function ref(path, q) {
    const parts = norm(path);
    const r = {
      set: (v) => { send({ t: 'set', p: parts.join('/'), v: clone(v) }); return Promise.resolve(); },
      update: (v) => { send({ t: 'upd', p: parts.join('/'), v: clone(v) }); return Promise.resolve(); },
      remove: () => r.set(null),
      child: (c) => ref(parts.concat(norm(c)).join('/')),
      once: () => Promise.resolve(snap(parts, q)),
      on: (ev, cb) => { if (parts[0] === '.info') { cb({ val: () => 0 }); return cb; } const l = { parts, cb }; listeners.push(l); setTimeout(() => cb(snap(parts)), 0); return cb; },
      off: () => { for (let i = listeners.length - 1; i >= 0; i--) if (listeners[i].parts.join('/') === parts.join('/')) listeners.splice(i, 1); },
      onDisconnect: () => ({ remove: () => Promise.resolve() }),
      orderByChild: (by) => ({ equalTo: (eq) => ({ limitToLast: (n) => ref(path, { by, eq, last: n }) }) }),
    };
    return r;
  }
  const uid = 'u' + Math.random().toString(36).slice(2, 8);
  let user = null; const authCbs = [];
  const setUser = (u) => { user = u; authCbs.forEach((cb) => setTimeout(() => cb(u), 0)); };
  window.__FAKE_FB = {
    auth: () => ({
      onAuthStateChanged: (cb) => { authCbs.push(cb); setTimeout(() => cb(user), 0); },
      signInWithEmailAndPassword: (e) => { setUser({ uid, email: e }); return Promise.resolve(); },
      createUserWithEmailAndPassword: (e) => { setUser({ uid, email: e }); return Promise.resolve(); },
      signOut: () => { setUser(null); return Promise.resolve(); },
      sendPasswordResetEmail: () => Promise.resolve(),
    }),
    database: () => ({ ref: (p) => ref(p) }),
  };
  window.__fakeTree = () => tree;
})();
