// The family recipe box: index cards with a photo, measuring cup pictures, hearts, stamps, scaling and printing.
// Recipes load only when someone opens the box, so the rest of the site stays quick.
window.Recipes = (() => {
  const CATS = [['Main dishes', '🍲'], ['Breakfast', '🥞'], ['Snacks and starters', '🧀'], ['Soups and salads', '🥗'], ['Sides', '🌽'], ['Breads', '🍞'], ['Desserts', '🍰'], ['Drinks', '🍹'], ['Something else', '🍽️']];
  const STAMPS = ['Family favorite', 'Grandma approved', 'Lick the spoon', 'Worth the dishes', 'Potluck hero', 'Lake day', 'Holiday must', 'Quick and easy', 'Hot stuff', 'Hide the leftovers', 'Kids will eat it', 'Diet starts Monday'];
  const ICONS = '🔥 ⏲️ 🌡️ 🥣 🥄 🔪 🍳 🫕 ❄️ 🧈 🥚 🥛 🧀 🧂 🌶️ 🧄 🧅 🍅 🥔 🥕 🌽 🥓 🍗 🥩 🐟 🍎 🍋 🍓 🫐 🍫 🍯 🌿 ⭐ ❤️ 😋 🤤';
  const FR = [[1 / 8, '⅛'], [1 / 6, '⅙'], [1 / 4, '¼'], [1 / 3, '⅓'], [3 / 8, '⅜'], [1 / 2, '½'], [5 / 8, '⅝'], [2 / 3, '⅔'], [3 / 4, '¾'], [5 / 6, '⅚'], [7 / 8, '⅞']], G = FR.map(f => f[1]).join(''), val = Object.fromEntries(FR.map(([v, g]) => [g, v]));
  let all = null, latest = null, find = '', only = '', shown = '', scale = 1, ticks = new Set(), cooking = false, lock = null, busyForm = null; const pics = new Map();

  /* 1 1/2 becomes 1½ */
  const pretty = t => String(t || '').replace(/(^|[^\d/])(?:(\d+)[ -])?(\d)\/(\d)(?![\d/])/g, (m, a, w, n, d) => { const f = FR.find(x => Math.abs(x[0] - n / d) < 1e-6); return f ? a + (w || '') + f[1] : m });
  function amount(v) { /* a number the way a cook would write it */
    const w = Math.floor(v + 1e-6), r = v - w; if (r < .01) return String(w); const f = FR.find(x => Math.abs(x[0] - r) < .012); if (f) return (w || '') + f[1];
    const s = [16, 12, 5, 10].map(d => [Math.round(r * d), d]).find(([n, d]) => Math.abs(n / d - r) < .004); return s && !w ? s.join('/') : String(+v.toFixed(2)) }
  const read = s => { s = s.trim(); if (s.includes('/')) { const [a, b] = s.split('/'); return a / b } const g = s.slice(-1); return val[g] ? (parseFloat(s) || 0) + val[g] : parseFloat(s) };
  const N = `(?:\\d+ ?[${G}]|[${G}]|\\d+\\/\\d+|\\d+(?:\\.\\d+)?)`, LINE = new RegExp(`^(${N})(?:( ?(?:-|–|to|or) ?)(${N}))?(?=\\D|$)(.*)$`);
  const COUNT = /^(\s*)(cup|teaspoon|tablespoon|pound|ounce|can|clove|stick|slice|package|egg|onion|quart|pint|jar|box|bag)(s|es)?\b/i;
  function ingredient(t, k) {
    const line = pretty(t).replace(/^[-•*]\s*/, '').trim(), m = line.match(LINE);
    if (!m || /^\s?(x ?\d|["”%°]|-?inch|in\.)/i.test(m[4])) return { n: '', rest: line, v: 0, unit: '' };
    const a = read(m[1]) * k, b = m[3] ? read(m[3]) * k : 0, u = m[4].match(/^\s*(cups?\b|c\.|tablespoons?\b|tbsps?\b|tbs\b|teaspoons?\b|tsps?\b|T\b|t\b)/i), w = u ? u[1] : '';
    let rest = m[4]; if (k !== 1) rest = rest.replace(COUNT, (x, s, c, p) => s + c + ((b || a) > 1 ? (/box$/i.test(c) ? 'es' : 's') : ''));
    return { n: amount(a) + (b ? m[2] + amount(b) : ''), rest, v: a, unit: !w ? '' : /^c/i.test(w) ? 'cup' : w === 'T' || /^tb|^table/i.test(w) ? 'tbsp' : 'tsp' };
  }
  /* a measuring cup or spoon filled to the right line */
  function cup(f) { const y = 21 - 17 * f, l = 3 + 1.8 * (y - 4) / 17, r = 18 - 1.8 * (y - 4) / 17; return `<svg viewBox="0 0 26 24" width="26" height="24" aria-hidden="true"><path d="M${l} ${y}L${r} ${y}L16.2 21H4.8Z" fill="#c9402c"/><path d="M3 3L4.8 21H16.2L18 3M17.6 7H22.5V14.5H17M3 3H18" fill="none" stroke="#123f3a" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/><path d="M4.4 8.2h3M4.6 12.5h3M5 16.8h3" stroke="#123f3a" stroke-width="1"/></svg>` }
  function spoon(f, R) { const y = 7 + R * (1 - f), h = Math.sqrt(Math.max(0, R * R - (y - 7) ** 2)), x = 2 + R; return `<svg viewBox="0 0 32 18" width="32" height="18" aria-hidden="true"><path d="M${x - h} ${y}A${R} ${R} 0 0 0 ${x + h} ${y}Z" fill="#c9402c"/><path d="M${x - R} 7A${R} ${R} 0 0 0 ${x + R} 7ZM${x + R} 7H30" fill="none" stroke="#123f3a" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/></svg>` }
  function gauge(v, unit) { if (!unit || !v) return ''; const one = f => unit === 'cup' ? cup(f) : spoon(f, unit === 'tbsp' ? 8 : 5.5), w = Math.floor(v + .01), r = v - w; return v > 3.01 ? one(1) : one(1).repeat(w) + (r > .02 ? one(r) : '') }
  const lines = t => String(t || '').split('\n').map(l => l.trim()).filter(Boolean), head = l => /:$/.test(l) && l.length < 60;
  const steps = t => lines(t).map(l => pretty(l.replace(/^(?:step\s*)?\d{1,2}[.):]\s+/i, '')));
  const icon = c => (CATS.find(x => x[0] === c) || CATS[8])[1], hearts = r => Object.entries(r.hearts || {}), loved = (k, r) => !!(r.hearts || {})[k.me.id];
  const names = (k, r) => { const l = hearts(r).map(([id, n]) => id === k.me.id ? 'You' : n).sort((a, b) => (b === 'You') - (a === 'You') || a.localeCompare(b)); return l.length ? (l.length > 4 ? l.slice(0, 3).join(', ') + ` and ${l.length - 3} more` : Together.and(l)) + (l.length === 1 && l[0] !== 'You' ? ' loves this' : ' love this') : '' };
  const mine = (k, r) => r.by === k.me.id || k.manager();
  const heart = (k, r) => `<button class="heart" data-heart="${k.esc(r.id)}" aria-pressed="${loved(k, r)}" aria-label="${loved(k, r) ? 'Remove from my favorites' : 'Add to my favorites'}: ${k.esc(r.title)}"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 20.5C5 15.5 2.5 12 2.5 8.4 2.500 5.500 4.700 3.500 7.300 3.500 9.300 3.500 11 4.600 12 6.300 13 4.600 14.700 3.500 16.700 3.500 19.300 3.500 21.500 5.500 21.500 8.400 21.500 12 19 15.500 12 20.500Z"/></svg><span>${hearts(r).length || ''}</span></button>`;
  const stampRow = (k, r) => (r.stamps || []).length ? `<p class="stamps">${r.stamps.map(s => `<span>${k.esc(s)}</span>`).join('')}</p>` : '';

  async function load(k) { all = await k.store.recipes(); latest = all.slice().sort((a, b) => b.at - a.at)[0] || null; return all }
  async function peek(k) { try { latest = (await k.store.recipes(1))[0] || null } catch (e) { console.error(e); latest = null } }
  function wireHearts(k, after) {
    for (const b of k.view.querySelectorAll('[data-heart]')) b.onclick = async e => { e.preventDefault(); const r = all.find(x => x.id === b.dataset.heart); if (!r) return; const on = !loved(k, r), was = r.hearts; r.hearts = { ...was }; if (on) r.hearts[k.me.id] = k.me.name; else delete r.hearts[k.me.id];
      after(r); try { await k.store.heart(r.id, on) } catch (x) { console.error(x); r.hearts = was; after(r); k.toast('That heart could not be saved. Check your connection.') } } }

  /* ---------- the box ---------- */
  function list(k) {
    leave(); k.view.innerHTML = `<div class="head"><div><h1>The family recipe box</h1><p class="lede">Tap a card to cook from it. Tap the heart to keep it in your favorites.</p></div><a class="btn go" href="#recipe-new">Add a recipe</a></div>
    <div class="rfind"><label>Find a recipe<input type="text" id="rq" autocomplete="off" placeholder="Try a name, an ingredient or a cook"></label><div class="seg" id="rf"></div></div><div class="rbox" id="rl"><p class="wait">Opening the recipe box…</p></div>`;
    k.$('rq').value = find; k.$('rq').oninput = e => { find = e.target.value; fill(k) }; if (all) fill(k);
    load(k).then(() => { if (k.$('rl')) fill(k) }).catch(e => { console.error(e); if (k.$('rl') && !all) k.$('rl').innerHTML = '<p class="wait">The recipes could not load. Check your connection and reload the page.</p>' });
  }
  function fill(k) {
    const fav = all.filter(r => loved(k, r)).length, cats = CATS.map(c => c[0]).filter(c => all.some(r => r.cat === c)); if (only && only !== 'fav' && !cats.includes(only)) only = '';
    const chip = (id, t) => `<button class="btn" data-only="${k.esc(id)}" aria-pressed="${only === id}">${t}</button>`;
    k.$('rf').innerHTML = all.length ? chip('', 'All') + chip('fav', `<span class="hh">♥</span>&nbsp;My favorites${fav ? ' (' + fav + ')' : ''}`) + (cats.length > 1 ? cats.map(c => chip(c, k.esc(c))).join('') : '') : '';
    for (const b of k.$('rf').children) b.onclick = () => { only = b.dataset.only; fill(k) };
    const q = find.toLowerCase().split(/\s+/).filter(Boolean), l = all.filter(r => (!only || (only === 'fav' ? loved(k, r) : r.cat === only)) && q.every(w => [r.title, r.cook, r.cat, r.items, r.byName, ...(r.stamps || [])].join(' ').toLowerCase().includes(w))).sort((a, b) => a.title.localeCompare(b.title));
    k.$('rl').innerHTML = l.map(r => `<article class="rc"><a href="#recipe-${k.esc(r.id)}">${r.thumb ? `<img src="${k.esc(r.thumb)}" alt="" loading="lazy">` : `<span class="noimg" aria-hidden="true">${icon(r.cat)}</span>`}<h3>${k.esc(r.title)}</h3><p>From the kitchen of ${k.esc(r.cook || r.byName)}</p>${stampRow(k, r)}</a>${heart(k, r)}</article>`).join('') || `<p class="wait">${!all.length ? 'The box is empty. Add the first recipe, and choose wisely: it will be judged.' : only === 'fav' && !q.length ? 'No favorites yet. Tap the heart on a recipe to keep it here.' : 'Nothing matches that. Try another word.'}</p>`;
    wireHearts(k, () => { if (k.$('rl')) fill(k) });
  }

  /* ---------- one card ---------- */
  async function show(k, id) {
    leave(); const here = location.hash; if (!all) { k.view.innerHTML = '<p class="wait">Finding the card…</p>'; try { await load(k) } catch (e) { console.error(e); if (location.hash === here) k.view.innerHTML = '<h1>The card could not load</h1><p class="lede">Check your connection and reload the page.</p>'; return } if (location.hash !== here) return }
    const r = all.find(x => x.id === id); if (!r) { all = null; location.hash = 'recipes'; k.toast('That recipe is no longer in the box.'); return }
    if (shown !== id) { shown = id; scale = 1; ticks = new Set(); cooking = false }
    k.view.innerHTML = `<p class="rback"><a href="#recipes">Back to the recipe box</a></p><article class="rcard" id="card"></article>
    <div class="ract"><button class="btn go" id="rCook" aria-pressed="false">Start cooking</button><button class="btn" id="rPage">Print full page</button><button class="btn" id="rCard">Print 4 × 6 card</button><button class="btn" id="rSend">Send to someone</button>${mine(k, r) ? `<a class="btn" href="#recipe-edit-${k.esc(r.id)}">Edit</a><button class="btn quiet" id="rDel">Delete</button>` : ''}</div>`;
    card(k, r);
    k.$('rCook').onclick = () => { cooking = !cooking; awake(cooking); card(k, r); if (cooking) k.toast('Your screen will stay on. Tap a line to cross it off.') };
    k.$('rPage').onclick = () => print(k, r, 'page'); k.$('rCard').onclick = () => print(k, r, 'card'); k.$('rSend').onclick = () => send(k, r);
    if (k.$('rDel')) k.twice(k.$('rDel'), 'Tap again to delete for everyone', async () => { await k.store.removeRecipe(r.id, r.pic); all = all.filter(x => x !== r); await peek(k); location.hash = 'recipes'; k.toast('Recipe deleted') });
    if (r.pic) photo(k, r).then(u => { const im = k.$('rpic'); if (im && shown === id) im.src = u }).catch(e => console.warn(e));
  }
  async function photo(k, r) { if (!pics.has(r.pic)) pics.set(r.pic, await k.store.image(r.pic)); return pics.get(r.pic) }
  function card(k, r) {
    const c = k.$('card'), e = k.esc, tick = (id, html, x = '') => `<li><button class="tick" data-t="${id}" aria-pressed="${ticks.has(id)}">${html}</button>${x}</li>`, its = lines(r.items), st = steps(r.steps), makes = r.makes ? ingredient(r.makes, scale) : null, anyCups = its.some(l => !head(l) && ingredient(l, 1).unit);
    c.classList.toggle('cooking', cooking); k.$('rCook').textContent = cooking ? 'Done cooking' : 'Start cooking';
    const pic = c.querySelector('#rpic');
    c.innerHTML = `<header><div><h1>${e(r.title)}</h1><p class="from">From the kitchen of ${e(r.cook || r.byName)}</p></div>${heart(k, r)}</header>
    <div class="rtop">${r.thumb ? `<img id="rpic" src="${e(pic ? pic.src : r.thumb)}" alt="${e(r.title)}">` : ''}<div class="rmeta"><p>${[`${icon(r.cat)} ${e(r.cat)}`, makes && 'Makes ' + e(makes.n + makes.rest), r.time && 'Takes ' + e(pretty(r.time))].filter(Boolean).join('<br>')}</p>${stampRow(k, r)}${hearts(r).length ? `<p class="lovers">${e(names(k, r))}</p>` : ''}
    <div class="seg" role="group" aria-label="How much to make">${[[.5, 'Half'], [1, 'As written'], [2, 'Double'], [3, 'Triple']].map(([v, t]) => `<button class="btn" data-x="${v}" aria-pressed="${scale === v}">${t}</button>`).join('')}</div>${scale !== 1 ? '<p class="warn">The ingredients are adjusted. Amounts and times in the steps are not, so keep an eye on the oven.</p>' : ''}</div></div>
    <h2>Ingredients</h2><ul class="ritems${anyCups ? ' cups' : ''}">${its.map((l, i) => { if (head(l)) return `<li class="rh">${e(pretty(l))}</li>`; const x = ingredient(l, scale); return tick('i' + i, `${anyCups ? `<span class="g">${gauge(x.v, x.unit)}</span>` : ''}<span>${x.n ? `<b>${e(x.n)}</b>` : ''}${e(x.rest)}</span>`) }).join('')}</ul>
    <h2>What to do</h2><ol class="rsteps">${st.map((l, i) => head(l) ? `<li class="rh">${e(l)}</li>` : tick('s' + i, `<span>${e(l)}</span>`)).join('')}</ol>
    ${r.note ? `<div class="rnote"><h2>Notes</h2><p>${e(pretty(r.note))}</p></div>` : ''}<p class="rby">Added by ${e(r.byName)}, ${k.day(r.at)}${r.edited ? ', edited ' + k.day(r.edited) : ''}</p>`;
    for (const b of c.querySelectorAll('[data-x]')) b.onclick = () => { scale = +b.dataset.x; card(k, r) };
    for (const b of c.querySelectorAll('[data-t]')) b.onclick = () => { const t = b.dataset.t, on = !ticks.has(t); on ? ticks.add(t) : ticks.delete(t); b.setAttribute('aria-pressed', String(on)) };
    wireHearts(k, () => { if (k.$('card') && shown === r.id) card(k, r) });
  }
  async function awake(on) { try { if (on && navigator.wakeLock && !document.hidden) lock = await navigator.wakeLock.request('screen'); else if (!on && lock) { const l = lock; lock = null; await l.release() } } catch (e) { console.warn(e) } }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && cooking) awake(true) });
  function leave() { if (cooking) { cooking = false; awake(false) } busyForm = null; document.documentElement.classList.remove('printing') }

  const words = r => { const its = lines(r.items).map(l => { if (head(l)) return '\n' + pretty(l); const x = ingredient(l, scale); return '- ' + x.n + x.rest }), m = r.makes && ingredient(r.makes, scale);
    return [`${r.title}`, `From the kitchen of ${r.cook || r.byName}`, m && 'Makes ' + m.n + m.rest, '', 'INGREDIENTS', ...its, '', 'WHAT TO DO', ...steps(r.steps).map((l, i) => `${i + 1}. ${l}`), ...(r.note ? ['', 'NOTES', pretty(r.note)] : [])].filter(x => x || x === '').join('\n') };
  async function send(k, r) { const text = words(r); if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title: r.title, text }); return } catch (e) { if (e && e.name === 'AbortError') return } } try { await navigator.clipboard.writeText(text); k.toast('Copied. Paste it into an email or text.') } catch (e) { k.toast('This browser would not copy it. Try Print instead.') } }

  /* ---------- printing: a plain copy that only the printer sees, at the amounts on screen ---------- */
  /* the biggest type that keeps it on one card; a very long recipe runs onto a second */
  function fitCard(r) { const all = [...lines(r.items), ...steps(r.steps).map(l => l + '   '), ...(r.note ? pretty(r.note).split('\n') : [])], col = 190, room = 2 * (252 - 42) * .9;
    for (const f of [11.5, 11, 10.5, 10, 9.5, 9, 8.5]) if ((all.reduce((n, l) => n + Math.ceil(Math.max(1, l.length) * .5 * f / (col - f)) + .15, 0) + (r.note ? 4.8 : 3.2)) * f * 1.25 < room) return f; return 9.5 }
  async function print(k, r, kind) {
    const e = k.esc; let p = k.$('print'), s = k.$('printsize'); if (!p) { p = document.createElement('div'); p.id = 'print'; s = document.createElement('style'); s.id = 'printsize'; document.body.append(p); document.head.append(s) }
    s.textContent = kind === 'card' ? '@page{size:6in 4in;margin:.25in}' : '@page{size:letter;margin:.6in}'; p.className = kind === 'card' ? 'c46' : 'full'; p.style.fontSize = kind === 'card' ? fitCard(r) + 'pt' : '';
    const m = r.makes && ingredient(r.makes, scale), meta = ['From the kitchen of ' + (r.cook || r.byName), m && 'Makes ' + m.n + m.rest, r.time && 'Takes ' + pretty(r.time)].filter(Boolean).map(e).join(' &nbsp;·&nbsp; '); let u = ''; if (kind === 'page' && r.thumb) { u = r.thumb; try { if (r.pic) u = await photo(k, r) } catch (x) {} }
    p.innerHTML = `<h1>${e(r.title)}</h1><p class="m">${meta}</p><div class="b">${u ? `<img src="${e(u)}" alt="">` : ''}<h2>Ingredients${scale !== 1 ? ` (${{ .5: 'half', 2: 'double', 3: 'triple' }[scale]})` : ''}</h2><ul>${lines(r.items).map(l => { if (head(l)) return `<li class="rh">${e(pretty(l))}</li>`; const x = ingredient(l, scale); return `<li>${x.n ? `<b>${e(x.n)}</b>` : ''}${e(x.rest)}</li>` }).join('')}</ul><h2>What to do</h2><ol>${steps(r.steps).map(l => head(l) ? `<li class="rh">${e(l)}</li>` : `<li>${e(l)}</li>`).join('')}</ol>${r.note ? `<h2>Notes</h2><p class="n">${e(pretty(r.note))}</p>` : ''}</div>`;
    const im = p.querySelector('img'); if (im) try { await im.decode() } catch (x) {} try { await document.fonts.load('20px Hand') } catch (x) {}
    document.documentElement.classList.add('printing'); window.print();
  }
  addEventListener('afterprint', () => document.documentElement.classList.remove('printing'));

  /* ---------- add or edit ---------- */
  const KEY = k => 'stuart-recipe-' + k.me.id;
  const draft = { get(k, id) { try { const d = JSON.parse(localStorage.getItem(KEY(k))); return d && d.id === id ? d.v : null } catch (e) { return null } }, set(k, id, v) { try { localStorage.setItem(KEY(k), JSON.stringify({ id, v })) } catch (e) {} }, drop(k) { try { localStorage.removeItem(KEY(k)) } catch (e) {} } };
  const ins = (t, art, label) => `<button type="button" data-ins="${t}" aria-label="${label || t.trim()}">${art || ''}<span>${t.trim()}</span></button>`;
  const cupBar = () => `<div class="bar" data-for="rit"><div role="group" aria-label="Cups">${[[.25, '¼'], [1 / 3, '⅓'], [.5, '½'], [2 / 3, '⅔'], [.75, '¾'], [1, '1']].map(([v, t]) => ins(t + ' cup ', cup(v))).join('')}</div><div role="group" aria-label="Spoons">${[[.125, '⅛'], [.25, '¼'], [.5, '½'], [1, '1']].map(([v, t]) => ins(t + ' tsp ', spoon(v, 5.5))).join('')}${[[.5, '½'], [1, '1']].map(([v, t]) => ins(t + ' Tbsp ', spoon(v, 8))).join('')}</div><div role="group" aria-label="Fractions and other amounts" class="sm">${['⅛', '¼', '⅓', '⅜', '½', '⅝', '⅔', '¾', '⅞'].map(f => ins(f)).join('')}${['oz ', 'lb ', 'pinch of '].map(f => ins(f)).join('')}</div></div>`;
  const icoBar = f => `<div class="bar" data-for="${f}"><button type="button" class="btn" data-ico aria-expanded="false"><span aria-hidden="true">🥣</span>&nbsp;Kitchen icons</button><div role="group" class="sm ico" hidden>${ICONS.split(' ').map(i => `<button type="button" data-ins="${i}">${i}</button>`).join('')}${['½', '¼', '¾', '°F '].map(f => ins(f)).join('')}</div></div>`;
  async function form(k, id) {
    leave(); const here = location.hash; if (id && !all) { k.view.innerHTML = '<p class="wait">Finding the card…</p>'; try { await load(k) } catch (e) { console.error(e) } if (location.hash !== here) return }
    const r = id ? (all || []).find(x => x.id === id) : null; if (id && (!r || !mine(k, r))) { location.hash = 'recipes'; return }
    const kept = draft.get(k, id || 'new'), v = kept || (r ? { title: r.title, cook: r.cook, cat: r.cat, makes: r.makes, time: r.time, items: r.items, steps: r.steps, note: r.note, stamps: r.stamps || [] } : { title: '', cook: '', cat: '', makes: '', time: '', items: '', steps: '', note: '', stamps: [] });
    let im = null, drop = false; const e = k.esc, stamps = new Set(v.stamps);
    k.view.innerHTML = `<h1>${r ? 'Edit recipe' : 'Add a recipe'}</h1><p class="lede">Only the name, the ingredients and the steps are required. You can paste a whole list at once.</p>${kept ? '<p class="warn" id="rk">This is what you had typed earlier. <button type="button" class="btn quiet" id="rClear">Start fresh</button></p>' : ''}<form id="f" class="rform">
    <label>Recipe name<input type="text" id="rti" maxlength="80" required autocomplete="off"></label>
    <div class="pick rpick"><span id="ph">${r && r.thumb ? `<img src="${e(r.thumb)}" alt="The photo on this recipe">` : 'Tap to add a photo of the finished dish'}</span><input type="file" id="file" accept="image/*" aria-label="Choose a photo"></div>${r && r.thumb ? '<label class="chk"><input type="checkbox" id="rnp"> Remove the photo</label>' : ''}
    <div class="two"><label>From the kitchen of<input type="text" id="rco" maxlength="40" autocomplete="off" placeholder="${e(k.me.name)}"></label><label>Kind<select id="rca">${CATS.map(c => `<option value="${c[0]}">${c[1]} ${c[0]}</option>`).join('')}</select></label></div>
    <div class="two"><label>Makes<input type="text" id="rma" maxlength="40" autocomplete="off" placeholder="6 servings"></label><label>Time<input type="text" id="rtm" maxlength="40" autocomplete="off" placeholder="45 minutes"></label></div>
    <div><label for="rit">Ingredients</label><p class="hint">One on each line. Tap a cup or spoon to drop in the amount. End a line with a colon to make a heading, like "Frosting:"</p>${cupBar()}<textarea id="rit" maxlength="4000" rows="9" required placeholder="2 ¼ cups flour&#10;1 tsp baking soda&#10;2 eggs"></textarea></div>
    <div><label for="rst">What to do</label><p class="hint">One step on each line. They are numbered for you.</p>${icoBar('rst')}<textarea id="rst" maxlength="8000" rows="8" required></textarea></div>
    <div><label for="rno">Notes</label><p class="hint">Who made it first, what to swap, what went wrong that one Thanksgiving.</p>${icoBar('rno')}<textarea id="rno" maxlength="2000" rows="4"></textarea></div>
    <div><span class="lab">Stamps, up to three</span><div class="stamps pickst">${STAMPS.map(s => `<button type="button" data-st="${s}" aria-pressed="${stamps.has(s)}">${s}</button>`).join('')}</div></div>
    <p class="err" role="alert"></p><div class="seg"><button class="btn go" id="save">${r ? 'Save changes' : 'Add to the recipe box'}</button><a class="btn" href="${r ? '#recipe-' + e(r.id) : '#recipes'}" id="rCan">Cancel</a></div></form>`;
    const F = { title: 'rti', cook: 'rco', cat: 'rca', makes: 'rma', time: 'rtm', items: 'rit', steps: 'rst', note: 'rno' }, err = k.view.querySelector('.err'); for (const [n, x] of Object.entries(F)) k.$(x).value = v[n] || ''; if (!v.cat) k.$('rca').value = 'Something else';
    const vals = () => ({ ...Object.fromEntries(Object.entries(F).map(([n, x]) => [n, k.$(x).value])), stamps: [...stamps] }), note = () => draft.set(k, id || 'new', vals()); k.$('f').oninput = note;
    if (kept) k.$('rClear').onclick = () => { draft.drop(k); form(k, id) }; k.$('rCan').onclick = () => draft.drop(k);
    for (const b of k.view.querySelectorAll('.bar')) { b.onmousedown = x => { if (x.target.closest('button')) x.preventDefault() };
      b.onclick = x => { const t = x.target.closest('[data-ins]'), o = x.target.closest('[data-ico]'); if (o) { const l = o.nextElementSibling; l.hidden = !l.hidden; o.setAttribute('aria-expanded', String(!l.hidden)) }
        if (t) { const box = k.$(b.dataset.for); let s = t.dataset.ins; const prev = box.value[box.selectionStart - 1]; if (/^[⅛¼⅓½⅔¾1] |^\p{Emoji_Presentation}/u.test(s) && prev && !/\s/.test(prev)) s = ' ' + s; if (/^[a-z]/.test(s) && prev && !/\s/.test(prev)) s = ' ' + s;
          if (box.value.length + s.length > box.maxLength) return k.toast('That box is full.'); box.setRangeText(s, box.selectionStart, box.selectionEnd, 'end'); if (document.activeElement !== box && !matchMedia('(pointer:coarse)').matches) box.focus(); note() } } }
    for (const b of k.view.querySelectorAll('[data-st]')) b.onclick = () => { const s = b.dataset.st; if (stamps.has(s)) stamps.delete(s); else if (stamps.size >= 3) return k.toast('Three stamps is plenty. Tap one to take it off first.'); else stamps.add(s); b.setAttribute('aria-pressed', String(stamps.has(s))); note() };
    k.$('file').onchange = x => { const f = x.target.files[0]; if (!f) return; err.textContent = ''; const u = URL.createObjectURL(f), i = new Image(); i.alt = 'Your photo'; i.onload = () => { im = i; if (k.$('ph')) k.$('ph').replaceChildren(i); if (k.$('rnp')) k.$('rnp').checked = false }; i.onerror = () => { URL.revokeObjectURL(u); err.textContent = 'This browser cannot open that picture. Try a JPG or PNG.' }; i.src = u };
    k.$('f').onsubmit = x => { x.preventDefault(); const d = vals(); for (const n of Object.keys(F)) d[n] = d[n].trim();
      k.busy(k.$('save'), async () => { if (!d.title || !lines(d.items).length || !lines(d.steps).length) throw { say: 'Add a name, the ingredients and the steps first.' };
        drop = !im && !!(k.$('rnp') && k.$('rnp').checked); const label = k.$('save').textContent; k.$('save').textContent = 'Saving…';
        try { d.cat = d.cat || 'Something else'; d.cook = d.cook || (r ? r.byName : k.me.name); d.thumb = im ? k.thumb(im, [480, 360], 60000) : drop || !r ? '' : r.thumb; const nid = await k.store.saveRecipe(id, d, im ? await k.shrink(im) : null, r ? r.pic : '', drop); draft.drop(k); await load(k); shown = ''; if (location.hash === here) location.hash = 'recipe-' + nid; k.toast(r ? 'Changes saved' : 'Added to the recipe box') } finally { if (k.$('save')) k.$('save').textContent = label } }) };
  }

  function page(k, h) { if (h === 'recipes') list(k); else if (h === 'recipe-new') form(k, ''); else if (h.startsWith('recipe-edit-')) form(k, h.slice(12)); else show(k, h.slice(7)) }
  /* the front page shows the newest one */
  function home(k) { const r = latest; return `<section class="place"><h2>Recipe box</h2>${r ? `<ul class="feed"><li>${r.thumb ? `<img class="mini-pic" src="${k.esc(r.thumb)}" alt="">` : `<span class="mini-pic noimg" aria-hidden="true">${icon(r.cat)}</span>`}<div><b>${k.esc(r.title)}</b><small>Newest card, from the kitchen of ${k.esc(r.cook || r.byName)}</small></div><a class="btn go" href="#recipe-${k.esc(r.id)}">Cook it</a></li></ul><p><a href="#recipes">Open the recipe box</a></p>` : '<p>Brand new and empty. Somebody bring a dish to pass.</p><p><a class="btn go" href="#recipe-new">Add the first recipe</a></p>'}</section>` }
  return { page, home, peek, leave, clear() { leave(); all = latest = null; find = only = shown = ''; pics.clear() }, test: { ingredient, pretty, amount, steps } };
})();
