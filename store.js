// Where the pictures and times live. Two versions with the same functions:
// demo (sample pictures, kept only until the page closes) and Firebase (the real family site).
window.makeStore = async function (cfg) {
  const toUrl = b => URL.createObjectURL(b);
  if (!cfg) {
    const D = window.DEMO_IMAGES || { a: 'demo/a.jpg', b: 'demo/b.jpg', c: 'demo/c.jpg', d: 'demo/d.jpg' };
    const now = Date.now(), day = 864e5, me = { id: 'me', email: 'you@example.com', name: 'You', role: 'owner' };
    const P = (id, title, note, ago, pieces) => ({ id, title, note, by: me.id, byName: 'Sample', at: now - ago * day, thumb: D[id], pieces, shape: 'jigsaw' });
    let puzzles = [P('b', 'Christmas cookies', 'Straight off the rack', 1, 24), P('a', 'Morning on the water', '', 27, 48), P('d', 'Docks in October', 'The last boats still in', 60, 24), P('c', 'The island in fall', '', 70, 100)];
    const S = (puzzle, byName, set, secs, ago, x) => ({ puzzle, by: byName, byName, secs, set, pieces: set, rotate: false, shape: 'jigsaw', help: 'hint', ...x, at: now - ago * day });
    let solves = [S('b', 'Player A', 24, 171, 0), S('b', 'Player B', 24, 204, 0), S('a', 'Player B', 48, 512, 4), S('a', 'Player A', 48, 476, 9), S('a', 'Player C', 48, 655, 12), S('d', 'Player C', 24, 238, 20), S('d', 'Player A', 24, 611, 3, { rotate: true, help: 'none' }), S('a', 'Player B', 48, 730, 2, { help: 'lid' })];
    const posts = [
      { id: 's1', text: 'Who has old pictures from the dock? Post them and I will try every one.', by: 'a', byName: 'Player A', at: now - 2 * day, parent: '' },
      { id: 's2', text: 'I have a whole shoebox. Give me a week to scan them.', by: 'b', byName: 'Player B', at: now - 1.8 * day, parent: 's1' },
      { id: 's3', text: 'The cookies puzzle made me hungry.', by: 'c', byName: 'Player C', at: now - .2 * day, parent: '' }];
    const rooms = { board: posts, owners: [{ id: 'o1', text: 'Dock comes out the first weekend of October. Who can help?', by: 'a', byName: 'Player A', at: now - day, parent: '' }] }, hears = {}, tell = r => hears[r] && hears[r]();
    let groups = []; const tabs = {}, seats = {};
    const iso = n => { const d = new Date(now + n * day); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-') };
    const St = (id, who, a, b, kind, note) => ({ id, who, from: iso(a), to: iso(b), kind, note, by: id, byName: who, at: now });
    const Dt = (id, name, n, year, kind) => { const d = new Date(now + n * day); return { id, name, month: d.getMonth() + 1, day: d.getDate(), year, kind, by: id, byName: 'Sample', at: now } };
    let dates = [Dt('e1', 'Player A', 0, 1961, 'birthday'), Dt('e2', 'Player C', 9, 0, 'birthday'), Dt('e3', 'Player B and Pat', 22, 2001, 'anniversary'), Dt('e4', 'Player B', 160, 1984, 'birthday'), Dt('e5', 'Sam', -3, 2015, 'birthday')];
    let stays = [St('k1', 'Player A', -1, 2, 'stay', 'Ice fishing'), St('k2', 'Player B and kids', 1, 5, 'stay', ''), St('k3', 'Dock weekend', 14, 16, 'work', 'Dock repairs and firewood')];
    const [pa, pw, pd] = window.Games ? Games.periods() : ['all', 'w', 'd'], Sc = (game, by, period, score, ago, x) => ({ id: game + '_' + by + '_' + period, game, period, score, plays: 3, by, byName: by === 'me' ? 'You' : by, at: now - ago * day, ...x });
    let scores = [Sc('tackle', 'Player A', pa, 4210, .1, { beat: 'You', beatId: 'me', beatAt: now - .1 * day }), Sc('tackle', 'me', pa, 3980, 2), Sc('tackle', 'Player C', pa, 1500, 5), Sc('tackle', 'Player A', pw, 4210, .1), Sc('firefly', 'Player B', pa, 760, 1, { beat: 'Player C', beatId: 'x', beatAt: now - day }), Sc('firefly', 'Player B', pd, 420, 0), Sc('firefly', 'Player C', pa, 655, 3)];
    let snaps = [];
    let mades = [{ id: 'd1', recipe: 'rcookie', text: 'Made a double batch. Told everyone it was a single.', thumb: D.b, pic: 'b', by: 'b', byName: 'Player B', at: now - .5 * day }];
    let cards = [
      { id: 'rcookie', title: 'Sample chocolate chip cookies', cook: 'Player A', cat: 'Desserts', makes: '24 cookies', time: '30 minutes', stamps: ['Lick the spoon', 'Family favorite'], items: '2 1/4 cups flour\n1 tsp baking soda\n1/2 tsp salt\n1 cup butter, softened\n3/4 cup sugar\n3/4 cup brown sugar\n2 eggs\n1 Tbsp vanilla\n2 cups chocolate chips', steps: '🔥 Heat the oven to 375°F.\nStir the flour, baking soda and salt together in a bowl.\nBeat the butter, both sugars and vanilla until fluffy. Beat in the eggs one at a time.\nMix in the flour, a little at a time, then the chocolate chips.\n⏲️ Bake spoonfuls for 9 to 11 minutes. Cool on a rack, if they last that long.', note: 'Chill the dough for 1/2 hour if they spread too much.', thumb: D.b, pic: 'b', hearts: { a: 'Player A', b: 'Player B' }, by: 'a', byName: 'Player A', at: now - day },
      { id: 'rchili', title: 'Sample cabin chili', cook: 'Player B', cat: 'Main dishes', makes: '8 servings', time: '1 1/2 hours', stamps: ['Hot stuff'], items: '2 lb ground beef\n1 onion, chopped\n2-3 cloves garlic\n1 28 oz can tomatoes\n2 Tbsp chili powder\nToppings:\nSour cream\n1 cup cheese', steps: '1. Brown the beef with the onion and garlic.\n2. Add everything else and simmer for an hour.\n3. Argue about beans.', note: '', thumb: '', pic: '', hearts: {}, by: 'b', byName: 'Player B', at: now - 2 * day }];
    const members = [{ ...me }, { email: 'player.a@example.com', name: 'Player A', role: 'member' }], full = {};
    return {
      demo: true, start(cb) { cb({ state: 'in', me }) }, async signOut() {}, async google() {}, async emailLink() {},
      async load() { return { puzzles: puzzles.slice(), solves: solves.slice() } },
      async image(id) { return full[id] || D[id] },
      async add(p, blob) { const id = 'n' + Date.now(); full[id] = toUrl(blob); puzzles.unshift({ ...p, id, by: me.id, byName: me.name, at: Date.now() }); return id },
      async edit(id, c) { puzzles = puzzles.map(p => p.id === id ? { ...p, ...c } : p) },
      async remove(id) { puzzles = puzzles.filter(p => p.id !== id) },
      async solve(s) { solves.unshift({ ...s, by: me.id, byName: me.name, at: Date.now() }) },
      watchPosts(cb, err, r) { hears[r] = () => cb(rooms[r].slice()); hears[r](); return () => { delete hears[r] } },
      async post(text, parent, r) { rooms[r].push({ id: 'm' + Date.now(), text, parent, by: me.id, byName: me.name, at: Date.now() }); tell(r) },
      async editPost(id, text, r) { rooms[r] = rooms[r].map(p => p.id === id ? { ...p, text, edited: Date.now() } : p); tell(r) },
      async pin(id, on, r) { rooms[r] = rooms[r].map(p => p.id === id ? { ...p, pinned: on ? Date.now() : 0 } : p); tell(r) },
      async removePost(id, r) { rooms[r] = rooms[r].filter(p => p.id !== id && p.parent !== id); tell(r) },
      async members() { return members.slice() },
      async visit() {}, async visits() { return { [me.email]: now, 'player.a@example.com': now - 3 * day } },
      async dates() { return dates.slice() },
      async saveDate(id, x) { if (id) dates = dates.map(s => s.id === id ? { ...s, ...x } : s); else dates.push({ ...x, id: 'd' + Date.now(), by: me.id, byName: me.name, at: Date.now() }) },
      async removeDate(id) { dates = dates.filter(s => s.id !== id) },
      async stays() { return stays.slice() },
      async saveStay(id, x) { if (id) stays = stays.map(s => s.id === id ? { ...s, ...x } : s); else stays.push({ ...x, id: 's' + Date.now(), by: me.id, byName: me.name, at: Date.now() }) },
      async removeStay(id) { stays = stays.filter(s => s.id !== id) },
      async scores() { return scores.slice() },
      async saveScore({ game, score, periods, beat, help }) { for (const period of periods) { const id = game + '_me_' + period, o = scores.find(s => s.id === id); scores = scores.filter(s => s.id !== id); scores.push({ ...o, id, game, period, by: 'me', byName: me.name, plays: (o ? o.plays : 0) + 1, score: Math.max(score, o ? o.score : 0), at: !o || score > o.score ? Date.now() : o.at, ...(help !== undefined && (!o || score > o.score) ? { help } : {}), ...(period === 'all' && beat) }) } },
      async getSave() { try { return JSON.parse(sessionStorage.getItem('demo-save')) } catch (e) { return null } }, async putSave(s) { sessionStorage.setItem('demo-save', JSON.stringify(s)) },
      async recipes(n) { return cards.slice().sort((a, b) => b.at - a.at).slice(0, n || 1000).map(r => ({ ...r })) },
      async heart(id, on) { const r = cards.find(x => x.id === id); r.hearts = { ...r.hearts }; if (on) r.hearts[me.id] = me.name; else delete r.hearts[me.id] },
      async saveRecipe(id, d, pic, hands) { const o = cards.find(r => r.id === id), n = id || 'r' + Date.now(), up = b => { if (typeof b === 'string') return b; const i = 'q' + Date.now() + Object.keys(full).length; full[i] = toUrl(b); return i }; pic = up(pic); hands = hands.map(up); cards = cards.filter(r => r !== o); cards.push({ hearts: {}, by: me.id, byName: me.name, at: Date.now(), ...o, ...d, id: n, pic, hands, ...(o ? { edited: Date.now() } : {}) }); return n },
      async removeRecipe(id) { cards = cards.filter(r => r.id !== id) },
      async made(id) { return mades.filter(m => m.recipe === id) },
      async addMade(x, blob) { let pic = ''; if (blob) { pic = 'm' + Date.now(); full[pic] = toUrl(blob) } mades.push({ ...x, pic, id: 'd' + Date.now(), by: me.id, byName: me.name, at: Date.now() }) },
      async removeMade(m) { mades = mades.filter(x => x.id !== m.id) },
      async getList() { try { return JSON.parse(sessionStorage.getItem('demo-list')) } catch (e) { return null } }, async putList(s) { sessionStorage.setItem('demo-list', JSON.stringify(s)) },
      async ranks(n) { return snaps.slice(0, n) }, async putRanks(id, d) { snaps = [{ id, ...d }, ...snaps.filter(s => s.id !== id)] },
      async tables() { return Object.values(tabs) }, async table(id) { return tabs[id] || null },
      async createTable(t) { const id = 't' + Date.now(); tabs[id] = { ...t, id, by: me.id, byName: me.name, at: Date.now() }; return id },
      watchTable(id, cb) { seats[id] = cb; if (tabs[id]) cb(tabs[id]); return () => { delete seats[id] } },
      async changeTable(id, fn) { const p = fn(tabs[id]); if (p) await this.patchTable(id, p); return tabs[id] },
      async patchTable(id, p) { if (tabs[id]) { tabs[id] = Together.patched(tabs[id], p); if (seats[id]) seats[id](tabs[id]) } }, async removeTable(id) { delete tabs[id] },
      async groups() { return groups.slice() }, async saveGroups(l) { groups = l.slice() },
      async setGroups(e, g) { members.find(m => m.email === e).groups = g },
      async roster() { return members.map(({ name, role }) => ({ name, role })) },
      async saveMember(m) { const i = members.findIndex(x => x.email === m.email); if (i < 0) members.push(m); else members[i] = m },
      async removeMember(e) { members.splice(members.findIndex(x => x.email === e), 1) }
    };
  }
  const V = 'https://www.gstatic.com/firebasejs/12.4.0/', [A, U, F] = await Promise.all(['app', 'auth', 'firestore'].map(n => import(window.STUART_SDK ? window.STUART_SDK(n) : V + `firebase-${n}.js`)));
  const app = A.initializeApp(cfg), auth = U.getAuth(app), db = F.getFirestore(app);
  if (window.STUART_TEST) window.STUART_TEST({ U, F, auth, db });
  let me = null;
  const col = n => F.collection(db, n), ref = (n, id) => F.doc(db, n, id), rows = s => s.docs.map(d => ({ ...d.data(), id: d.id }));
  const gone = p => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, v === undefined ? F.deleteField() : v]));
  const sweep = ids => { for (const i of ids) F.deleteDoc(ref('images', i)).catch(e => console.warn(e)) }; // old pictures; a leftover does no harm
  const BOARD = { board: 'posts', owners: 'ownerposts' }; // the database only answers the Owners group about ownerposts
  const KEY = 'stuart-email', mem = { get() { try { return localStorage.getItem(KEY) } catch (e) { return null } }, set(v) { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY) } catch (e) {} } };
  return {
    demo: false,
    async start(cb) {
      if (U.isSignInWithEmailLink(auth, location.href)) {
        const link = location.href, finish = async email => { await U.signInWithEmailLink(auth, email, link); mem.set(''); history.replaceState(null, '', location.pathname) };
        const known = mem.get();
        if (known) { try { await finish(known) } catch (e) { history.replaceState(null, '', location.pathname); this.note = 'That sign-in link has expired or was already used. Ask for a new one below.' } }
        else return cb({ state: 'confirm', async confirm(email) { await finish(email.trim().toLowerCase()); this.go() }, go: () => this.watch(cb) });
      }
      this.watch(cb);
    },
    watch(cb) {
      U.onAuthStateChanged(auth, async u => {
        if (!u) { me = null; const error = this.note; this.note = ''; return cb({ state: 'out', error }) }
        const email = (u.email || '').toLowerCase();
        try { const d = await F.getDoc(ref('members', email)); if (!d.exists()) return cb({ state: 'denied', email }); me = { ...d.data(), id: u.uid, email }; cb({ state: 'in', me }) }
        catch (e) { cb(e.code === 'permission-denied' ? { state: 'denied', email } : { state: 'error' }) }
      });
    },
    signOut: () => U.signOut(auth),
    google: () => { const p = new U.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return U.signInWithPopup(auth, p) },
    async emailLink(email) { email = email.trim().toLowerCase(); await U.sendSignInLinkToEmail(auth, email, { url: location.origin + location.pathname, handleCodeInApp: true }); mem.set(email) },
    // for the home screen app, where the emailed link would open in the browser instead
    async pasteLink(email, link) { link = link.trim(); if (!U.isSignInWithEmailLink(auth, link)) throw { say: 'That is not the whole sign-in link. Copy it from the email again.' }; await U.signInWithEmailLink(auth, email.trim().toLowerCase(), link); mem.set('') },
    async load() {
      const [p, s] = await Promise.all([F.getDocs(F.query(col('puzzles'), F.orderBy('at', 'desc'), F.limit(300))), F.getDocs(F.query(col('solves'), F.orderBy('at', 'desc'), F.limit(1000)))]);
      return { puzzles: rows(p), solves: rows(s) };
    },
    async image(id) { const d = await F.getDoc(ref('images', id)); if (!d.exists()) throw Error('missing'); return toUrl(new Blob([d.data().jpg.toUint8Array()], { type: 'image/jpeg' })) },
    async add(p, blob) {
      const r = F.doc(col('puzzles')), b = F.writeBatch(db), bytes = new Uint8Array(await blob.arrayBuffer());
      b.set(ref('images', r.id), { by: me.id, jpg: F.Bytes.fromUint8Array(bytes) });
      b.set(r, { ...p, by: me.id, byName: me.name, at: Date.now() }); await b.commit(); return r.id;
    },
    edit: (id, { title, note }) => F.updateDoc(ref('puzzles', id), { title, note }),
    async remove(id) { const b = F.writeBatch(db); b.delete(ref('images', id)); b.delete(ref('puzzles', id)); await b.commit() },
    solve: s => F.addDoc(col('solves'), { ...s, by: me.id, byName: me.name, at: Date.now() }),
    // live: new messages appear for everyone without reloading. r is 'board' or 'owners'
    watchPosts: (cb, err, r) => F.onSnapshot(F.query(col(BOARD[r]), F.orderBy('at', 'desc'), F.limit(500)), s => cb(rows(s)), err),
    post: (text, parent, r) => F.addDoc(col(BOARD[r]), { text, parent, by: me.id, byName: me.name, at: Date.now() }),
    // only the person who wrote it
    editPost: (id, text, r) => F.updateDoc(ref(BOARD[r], id), { text, edited: Date.now() }),
    // managers only: pinned is the time it was pinned, or 0
    pin: (id, on, r) => F.updateDoc(ref(BOARD[r], id), { pinned: on ? Date.now() : 0 }),
    removePost: (id, r) => F.deleteDoc(ref(BOARD[r], id)),
    // the recipe box. The full photo sits with the puzzle pictures in images; the card keeps a small copy
    async recipes(n) { return rows(await F.getDocs(F.query(col('recipes'), F.orderBy('at', 'desc'), F.limit(n || 1000)))) },
    heart: (id, on) => F.updateDoc(ref('recipes', id), { ['hearts.' + me.id]: on ? me.name : F.deleteField() }),
    // pic and each of hands is either a new picture (a blob) or the id of one already saved. was: ids the card used before
    async saveRecipe(id, { title, cook, cat, makes, time, items, steps, note, stamps, thumb }, pic, hands, was = []) {
      const r = id ? ref('recipes', id) : F.doc(col('recipes')), b = F.writeBatch(db);
      const up = async x => { if (typeof x === 'string') return x; const im = F.doc(col('images')); b.set(im, { by: me.id, jpg: F.Bytes.fromUint8Array(new Uint8Array(await x.arrayBuffer())) }); return im.id };
      pic = await up(pic); hands = await Promise.all(hands.map(up)); const d = { title, cook, cat, makes, time, items, steps, note, stamps, thumb, pic, hands };
      if (id) b.update(r, { ...d, edited: Date.now() }); else b.set(r, { ...d, hearts: {}, by: me.id, byName: me.name, at: Date.now() }); await b.commit();
      sweep(was.filter(x => x && x !== pic && !hands.includes(x))); return r.id;
    },
    // takes down the card, then whatever of its pictures and "I made this" posts this person is allowed to remove
    async removeRecipe(id, was) { let l = []; try { l = await this.made(id) } catch (e) {} await F.deleteDoc(ref('recipes', id)); sweep([...was, ...l.map(m => m.pic)].filter(Boolean)); for (const m of l) F.deleteDoc(ref('made', m.id)).catch(() => {}) },
    async made(id) { return rows(await F.getDocs(F.query(col('made'), F.where('recipe', '==', id), F.limit(300)))) },
    async addMade({ recipe, text, thumb }, blob) { const b = F.writeBatch(db); let pic = ''; if (blob) { const im = F.doc(col('images')); b.set(im, { by: me.id, jpg: F.Bytes.fromUint8Array(new Uint8Array(await blob.arrayBuffer())) }); pic = im.id } b.set(F.doc(col('made')), { recipe, text, thumb, pic, by: me.id, byName: me.name, at: Date.now() }); await b.commit() },
    async removeMade(m) { await F.deleteDoc(ref('made', m.id)); if (m.pic) sweep([m.pic]) },
    // each person's own shopping list
    async getList() { const d = await F.getDoc(ref('lists', me.id)); return d.exists() ? d.data() : null }, putList: s => F.setDoc(ref('lists', me.id), s),
    // one copy of the power rankings per day, so the page can show who moved. Anyone's visit refreshes today's
    async ranks(n) { return rows(await F.getDocs(F.query(col('ranks'), F.orderBy('at', 'desc'), F.limit(n)))) }, putRanks: (id, d) => F.setDoc(ref('ranks', id), d),
    // the one solo puzzle this person has not finished. state is '' when there is none
    async getSave() { const d = await F.getDoc(ref('saves', me.id)); return d.exists() ? d.data() : null },
    putSave: s => F.setDoc(ref('saves', me.id), s),
    // last visit: one time per person, which only the owner can read back
    visit: () => F.setDoc(ref('visits', me.email), { at: F.serverTimestamp() }),
    async visits() { return Object.fromEntries((await F.getDocs(col('visits'))).docs.map(d => [d.id, d.data().at.toMillis()])) },
    async members() { return (await F.getDocs(col('members'))).docs.map(d => ({ email: d.id, ...d.data() })) },
    async dates() { return rows(await F.getDocs(F.query(col('dates'), F.limit(500)))) },
    saveDate: (id, x) => id ? F.updateDoc(ref('dates', id), x) : F.addDoc(col('dates'), { ...x, by: me.id, byName: me.name, at: Date.now() }),
    removeDate: id => F.deleteDoc(ref('dates', id)),
    // the Fedahage schedule: the database only answers people in the Owners group
    async stays() { return rows(await F.getDocs(F.query(col('stays'), F.orderBy('from', 'desc'), F.limit(500)))) },
    saveStay: (id, x) => id ? F.updateDoc(ref('stays', id), x) : F.addDoc(col('stays'), { ...x, by: me.id, byName: me.name, at: Date.now() }),
    removeStay: id => F.deleteDoc(ref('stays', id)),
    // game scores: one entry per person, game and period (all, this week, today's challenge), holding their best
    async scores(periods) { return rows(await F.getDocs(F.query(col('scores'), F.where('period', 'in', periods)))) },
    saveScore: ({ game, score, periods, beat, help }) => F.runTransaction(db, async t => {
      const refs = periods.map(p => ref('scores', `${game}_${me.id}_${p}`)), old = []; for (const r of refs) old.push(await t.get(r));
      refs.forEach((r, i) => { const o = old[i].exists() ? old[i].data() : null, top = !o || score > o.score, at = Date.now(), aid = help === undefined ? {} : { help }, b = periods[i] === 'all' && top && beat ? beat : {};
        if (!o) t.set(r, { game, period: periods[i], score, plays: 1, by: me.id, byName: me.name, at, ...aid, ...b });
        else if (periods[i][0] !== 'd') t.update(r, { plays: o.plays + 1, ...(top ? { score, at, byName: me.name, ...aid, ...b } : {}) }) });
    }),
    // puzzles worked on together: one document per table, watched live. In a patch, undefined means remove.
    async tables() { const q = (...x) => F.getDocs(F.query(col('tables'), ...x)), [a, b] = await Promise.all([q(F.where('done', '==', 0), F.limit(12)), q(F.where('done', '>', 0), F.orderBy('done', 'desc'), F.limit(40))]); return [...rows(a), ...rows(b)] },
    async table(id) { const d = await F.getDoc(ref('tables', id)); return d.exists() ? { ...d.data(), id } : null },
    createTable: async t => (await F.addDoc(col('tables'), { ...t, by: me.id, byName: me.name, at: Date.now() })).id,
    watchTable: (id, cb, err) => F.onSnapshot(ref('tables', id), d => cb(d.exists() ? { ...d.data(), id } : null), err),
    changeTable: (id, fn) => F.runTransaction(db, async t => { const s = await t.get(ref('tables', id)); if (!s.exists()) return null; const d = { ...s.data(), id }, p = fn(d); if (p) t.update(ref('tables', id), gone(p)); return p ? Together.patched(d, p) : d }, { maxAttempts: 12 }),
    patchTable: (id, p) => F.updateDoc(ref('tables', id), gone(p)),
    removeTable: id => F.deleteDoc(ref('tables', id)),
    // names of the extra groups; only the owner can read or change them
    async groups() { const d = await F.getDoc(ref('site', 'groups')); return d.exists() ? d.data().list : [] },
    saveGroups: l => F.setDoc(ref('site', 'groups'), { list: l }),
    setGroups: (e, g) => F.updateDoc(ref('members', e), { groups: g }),
    // names only, for everyone; the managers' page rewrites it from the real list each time it opens
    async roster() { const d = await F.getDoc(ref('site', 'roster')); return d.exists() ? d.data().people : [] },
    saveRoster: l => F.setDoc(ref('site', 'roster'), { people: l.map(({ name, role }) => ({ name, role })) }),
    saveMember: m => F.setDoc(ref('members', m.email), { name: m.name, role: m.role, groups: m.groups || [] }),
    async removeMember(e) { await F.deleteDoc(ref('members', e)); F.deleteDoc(ref('visits', e)).catch(x => console.warn(x)) }
  };
};
