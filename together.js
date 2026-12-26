// Work on it together: one puzzle table that several people share, live.
// The table is one document: pos holds where each loose group sits, by the number of its anchor piece: [x, y, quarter turns].
// grp says which group a piece has joined (-1 once it is locked in place). Every move is worked out from the newest
// table inside a transaction, so two people moving at once can never lose a piece. A move also shows on your own
// screen right away, by replaying moves that are still being saved on top of the newest table.
window.Together = (() => {
  const REACH = 25000, IDLE = 60000, COLORS = ['#ffb13d', '#7cc6ff', '#ff8f7a', '#9be37f', '#d6a5ff', '#ffe066', '#5fe0cf', '#ff9ed2'];
  const color = id => COLORS[[...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % COLORS.length];
  const seeded = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
  const turned = (x, y, r) => { for (let i = 0; i < r; i++) [x, y] = [-y, x]; return [x, y] };
  const gid = (s, i) => i in s.grp ? s.grp[i] : i;
  /* corner of piece i when its group's anchor a sits at [x, y, r] */
  function where(G, a, at, i) { const [dx, dy] = turned((i % G.cols - a % G.cols) * G.cw, (Math.floor(i / G.cols) - Math.floor(a / G.cols)) * G.ch, at[2]); return [at[0] + dx, at[1] + dy] }
  const home = (G, i) => [G.ox + i % G.cols * G.cw, G.oy + Math.floor(i / G.cols) * G.ch];
  /* put group a down and join everything it touches; returns how many joins that made */
  function settle(G, s, a, blocked) {
    const N = G.cols * G.rows, th = G.S * .3; let n = 0;
    for (;;) {
      const at = s.pos[a], mem = []; for (let i = 0; i < N; i++) if (gid(s, i) === a) mem.push(i);
      const lock = () => { for (const i of mem) s.grp[i] = -1; delete s.pos[a]; return n + 1 }, [hx, hy] = home(G, a);
      if (!at[2] && Math.hypot(at[0] - hx, at[1] - hy) < th) return lock();
      let to = -1;
      find: for (const i of mem) { const [x, y] = where(G, a, at, i), c = i % G.cols, r = Math.floor(i / G.cols);
        for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { if (r + dr < 0 || c + dc < 0 || r + dr >= G.rows || c + dc >= G.cols) continue; const q = (r + dr) * G.cols + c + dc, b = gid(s, q); if (b === a || blocked.has(b)) continue;
          if ((b === -1 ? 0 : s.pos[b][2]) !== at[2]) continue; const [qx, qy] = b === -1 ? home(G, q) : where(G, b, s.pos[b], q), [vx, vy] = turned(dc * G.cw, dr * G.ch, at[2]);
          if (Math.hypot(qx - x - vx, qy - y - vy) < th) { if (b === -1) return lock(); to = b; break find } } }
      if (to < 0) return n; for (const i of mem) s.grp[i] = to; delete s.pos[a]; a = to; n++;
    }
  }
  const copy = d => ({ pos: { ...d.pos }, grp: { ...d.grp } });
  function patched(d, patch) { const o = { ...d }; for (const [k, v] of Object.entries(patch)) { const [a, b] = k.split('.'); if (b === undefined) o[a] = v; else { o[a] = { ...o[a] }; if (v === undefined) delete o[a][b]; else o[a][b] = v } } return o }
  const crew = d => Object.entries(d.crew || {}).map(([id, c]) => ({ id, ...c })).sort((a, b) => b.c - a.c || a.n.localeCompare(b.n));
  const placed = d => d.done ? d.pieces : Object.values(d.grp || {}).filter(v => v === -1).length;
  const and = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1];

  /* one person's seat at a table */
  function sit({ store, me, d, change, fail }) {
    let since = 0, queue = [], chain = Promise.resolve(), stop = null, keep = 0, holding = null, over = false; const first = new Map();
    const note = () => { for (const [id, h] of Object.entries(d.hold || {})) { const k = h.g + '/' + h.t, o = first.get(id); if (!o || o.k !== k) first.set(id, { k, at: Date.now() }) } };
    const take = x => { if (over || !x || x.rev < d.rev) return; d = x; note(); change() };
    const quiet = p => p.catch(e => console.warn(e)), hold = g => quiet(store.patchTable(d.id, { ['hold.' + me.id]: { g, n: me.name, t: Date.now(), s: since } }));
    const seat = s => { const c = (d.crew || {})[me.id]; return quiet(store.patchTable(d.id, { ['crew.' + me.id]: { n: me.name, c: c ? c.c : 0, s } })) };
    note();
    const T = {
      get d() { return d }, me, color, where, home,
      open() { stop = store.watchTable(d.id, x => { if (!x) { if (!over) fail('gone') } else take(x) }, e => { console.error(e); fail('lost') }); if (!d.done) seat(Date.now()) },
      /* groups other people have in hand right now */
      held() { const m = new Map(), now = Date.now(); if (!d.done) for (const [id, h] of Object.entries(d.hold || {})) if (id !== me.id && first.has(id) && now - first.get(id).at < REACH) m.set(h.g, { id, name: h.n, s: h.s }); return m },
      /* two people reached for the same group: whoever got there first keeps it */
      beaten(g) { const h = T.held().get(g); return h && holding === g && (h.s < since || (h.s === since && h.id < me.id)) ? h : null },
      here() { const now = Date.now(); return crew(d).map(c => ({ ...c, on: c.id === me.id || now - c.s < 180000 })) },
      view(G) { const s = copy(d); for (const o of queue) if (s.pos[o.a]) { s.pos[o.a] = [o.x, o.y, o.r]; settle(G, s, o.a, new Set(T.held().keys())) } return s },
      grab(g) { if (d.done) return; holding = g; since = Date.now(); hold(g); clearInterval(keep); keep = setInterval(() => { if (holding !== null) hold(holding) }, 10000) },
      /* put a group down; the answer is how many joins it made as far as this screen knows */
      move(G, a, x, y, r) {
        clearInterval(keep); const began = since; holding = null; const s = T.view(G); if (!s.pos[a]) return 0; const o = { a, x: Math.round(x), y: Math.round(y), r }; s.pos[a] = [o.x, o.y, r]; const n = settle(G, s, a, new Set(T.held().keys())); queue.push(o);
        chain = chain.then(async () => {
          let after = null; try { after = await store.changeTable(d.id, t => {
            const mine = 'hold.' + me.id, now = Date.now(), p = {}; if ((t.hold || {})[me.id] && t.hold[me.id].g === a) p[mine] = undefined; if (t.done) return null;
            const theirs = Object.entries(t.hold || {}).filter(([id, h]) => id !== me.id && now - h.t < 40000 && now - h.t > -40000), others = theirs.map(([, h]) => h.g).filter(g => g !== a); if (!t.pos[a] || theirs.some(([id, h]) => h.g === a && (h.s < began || (h.s === began && id < me.id)))) return Object.keys(p).length ? p : null;
            const w = copy(t); w.pos[a] = [o.x, o.y, o.r]; const c = settle(G, w, a, new Set(others));
            for (const k of new Set([...Object.keys(t.pos), ...Object.keys(w.pos)])) if (!w.pos[k]) p['pos.' + k] = undefined; else if (String(w.pos[k]) !== String(t.pos[k])) p['pos.' + k] = w.pos[k];
            for (const k of Object.keys(w.grp)) if (w.grp[k] !== t.grp[k]) p['grp.' + k] = w.grp[k];
            const was = (t.crew || {})[me.id]; p['crew.' + me.id] = { n: me.name, c: (was ? was.c : 0) + c, s: now }; p.rev = t.rev + 1; p.work = t.work + (t.last ? Math.max(0, Math.min(IDLE, now - t.last)) : 0); p.last = now;
            if (!Object.keys(w.pos).length) { for (const k of Object.keys(p)) if (/^(pos|grp)\./.test(k)) delete p[k]; p.pos = {}; p.grp = {}; p.done = now } return p }) } catch (e) { console.error(e); fail('move') }
          queue.shift(); if (after && after.rev > d.rev) take(after); else if (!over) change();
        }); return n;
      },
      help(h) { if (!d.done) quiet(store.patchTable(d.id, { help: h })) },
      secs() { return (d.work + (d.done || !d.last ? 0 : Math.max(0, Math.min(IDLE, Date.now() - d.last)))) / 1000 },
      letGo() { clearInterval(keep); if (holding === null) return; holding = null; quiet(store.patchTable(d.id, { ['hold.' + me.id]: undefined })) },
      saving: () => queue.length > 0,
      close() { if (over) return; over = true; clearInterval(keep); if (stop) stop(); if (d.done) return; const p = {}; if (holding !== null || (d.hold || {})[me.id]) p['hold.' + me.id] = undefined; chain.then(() => { const c = d.crew && d.crew[me.id]; if (c) p['crew.' + me.id] = { ...c, s: 0 }; if (Object.keys(p).length) quiet(store.patchTable(d.id, p)) }) }
    };
    return T;
  }

  /* lists of tables for the home page, the shelf and the records */
  const people = (k, d) => { const l = crew(d).filter(c => c.c > 0 || c.id === d.by); return and(l.slice(0, 4).map(c => c.id === k.me.id ? 'you' : c.n)) + (l.length > 4 ? ` and ${l.length - 4} more` : '') };
  const open = k => k.tables.filter(d => !d.done && k.puzzle(d.puzzle)).sort((a, b) => (b.last || b.at) - (a.last || a.at));
  function card(k) {
    const l = open(k), won = k.tables.filter(d => d.done && k.puzzle(d.puzzle) && Date.now() - d.done < 7 * 864e5).sort((a, b) => b.done - a.done).slice(0, 2); if (!l.length && !won.length) return '';
    return `<section class="place"><h2>${l.length ? 'Puzzle in progress' : 'Solved together'}</h2><ul class="feed">${l.slice(0, 4).map(d => line(k, d)).join('')}${won.map(d => `<li><div><b>${k.esc(k.puzzle(d.puzzle).title)}</b> solved by ${k.esc(people(k, d))}<small>${k.fmt(d.work / 1000)} for ${k.describe(d)}, ${k.when(d.done)}</small></div></li>`).join('')}</ul></section>`;
  }
  const line = (k, d) => { const p = k.puzzle(d.puzzle), n = placed(d); return `<li><img class="mini-pic" src="${k.esc(p.thumb)}" alt=""><div><b>${k.esc(p.title)}</b><small>${n} of ${d.pieces} placed. ${k.settings(d)}. Started by ${k.esc(d.by === k.me.id ? 'you' : d.byName)}, ${k.when(d.at)}</small></div><a class="btn go" href="#t-${k.esc(d.id)}">Join in</a></li>` };
  function shelf(k) { const l = open(k); return l.length ? `<section class="place tables"><h2>${l.length > 1 ? 'Puzzles' : 'Puzzle'} in progress</h2><p>Pull up a chair. Anyone can add a few pieces, and it saves as you go.</p><ul class="feed">${l.map(d => line(k, d).replace('</li>', d.by === k.me.id || k.manager() ? `<button class="btn quiet" data-away="${k.esc(d.id)}">Put away</button></li>` : '</li>')).join('')}</ul></section>` : '' }
  function records(k) {
    const m = new Map(); for (const d of k.tables) if (d.done && k.puzzle(d.puzzle)) { const key = [d.puzzle, d.set, d.rotate, d.shape, d.help].join('|'), o = m.get(key); if (!o || d.work < o.work) m.set(key, d) }
    const l = [...m.values()].sort((a, b) => b.done - a.done); return l.length ? `<section class="board" style="margin-top:28px"><h2>Team times</h2><p>Puzzles worked on together. Only time spent moving pieces counts, and team times never compete with solo times.</p><ul class="feed">${l.map(d => `<li><div><b>${k.fmt(d.work / 1000)}</b> ${k.esc(k.puzzle(d.puzzle).title)}<small>${k.describe(d)}. ${crew(d).filter(c => c.c).map(c => `${k.esc(c.n)} placed ${c.c}`).join(', ')}</small></div></li>`).join('')}</ul></section>` : '';
  }
  return { sit, settle, where, home, seeded, patched, crew, placed, open, card, shelf, records, and, color };
})();
