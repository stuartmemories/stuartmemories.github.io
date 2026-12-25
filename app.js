// Pages of the family site: sign in, the shelf, add a picture, the family list, and opening a puzzle.
{
const $ = id => document.getElementById(id), view = $('view');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const day = t => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
let store, me = null, data = { puzzles: [], solves: [] }, toastT = 0;
function toast(t) { $('toast').textContent = t; $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { $('toast').hidden = true }, 5000) }
const why = e => ({ 'auth/popup-closed-by-user': 'The sign-in window was closed before finishing.', 'auth/popup-blocked': 'Your browser blocked the sign-in window. Allow pop-ups for this site and try again.', 'auth/invalid-email': 'That email address does not look right.', 'auth/quota-exceeded': 'Too many email links went out today. Use Google, or try again tomorrow.', 'auth/too-many-requests': 'Too many tries. Wait a few minutes and try again.', 'permission-denied': 'You do not have permission to do that.' }[e && e.code] || 'That did not work. Check your connection and try again.');
async function busy(btn, fn) { const e = view.querySelector('.err'); if (e) e.textContent = ''; btn.disabled = true; try { await fn() } catch (x) { console.error(x); if (e) e.textContent = x.say || why(x); else toast(x.say || why(x)) } btn.disabled = false }
/* deleting takes a second tap on the same button */
function twice(btn, ask, fn) { let armed = 0; const t = btn.textContent; btn.onclick = () => { if (armed) { armed = 0; btn.textContent = t; busy(btn, fn) } else { armed = 1; btn.textContent = ask; setTimeout(() => { if (armed) { armed = 0; btn.textContent = t } }, 4000) } } }

/* sign in */
function signIn(msg) {
  view.innerHTML = `<h1>Welcome back to the lake</h1><p class="lede">This shelf of photo puzzles is just for family. Sign in with the email address you gave us, once on each device.</p>
  <form id="f"><button type="button" class="btn go" id="g">Sign in with Google</button><div class="or">or</div>
  <label>Email<input type="email" id="em" autocomplete="email" required></label><button class="btn" id="sendLink">Email me a sign-in link</button><p class="err" role="alert"></p></form>`;
  view.querySelector('.err').textContent = msg || '';
  $('g').onclick = e => busy(e.currentTarget, () => store.google());
  $('f').onsubmit = e => { e.preventDefault(); busy($('sendLink'), async () => { const a = $('em').value; await store.emailLink(a); view.innerHTML = `<h1>Check your email</h1><p class="lede">We sent a sign-in link to ${esc(a)}. Open it on this device. If it is not there in a few minutes, look in the spam folder.</p>` }) };
}
function confirmEmail(s) {
  view.innerHTML = `<h1>One more step</h1><p class="lede">Type the email address that this link was sent to.</p><form id="f"><label>Email<input type="email" id="em" autocomplete="email" required></label><button class="btn go" id="ok">Finish signing in</button><p class="err" role="alert"></p></form>`;
  $('f').onsubmit = e => { e.preventDefault(); busy($('ok'), async () => { try { await s.confirm($('em').value) } catch (x) { throw x.code === 'auth/invalid-action-code' ? { say: 'That link has expired or was already used. Reload the page to get a new one.' } : x } }) };
}
function denied(email) {
  view.innerHTML = `<h1>You are not on the family list yet</h1><p class="lede">You signed in as ${esc(email)}. Ask the person who shared this site to add that address, then reload the page.</p><button class="btn" id="other">Use a different address</button>`;
  $('other').onclick = () => store.signOut();
}

/* the shelf */
const best = l => l.reduce((a, b) => !a || b.secs < a.secs ? b : a, null);
function shelf() {
  const { puzzles, solves } = data;
  view.innerHTML = `<div class="head"><div><h1>Pick a picture and piece it together</h1><p class="lede">${puzzles.length ? 'Newest pictures first. Every finish counts toward the family board below.' : 'The shelf is empty. Add the first picture.'}</p></div><a class="btn go" href="#add">Add a picture</a></div><div class="shelf">${puzzles.map(p => {
    const l = solves.filter(s => s.puzzle === p.id), sets = l.map(s => s.set), top = sets.sort((a, b) => sets.filter(x => x === b).length - sets.filter(x => x === a).length)[0], b = best(l.filter(s => s.set === top && !s.rotate));
    return `<article class="pz"><a href="#p-${esc(p.id)}"><img src="${esc(p.thumb)}" alt="" loading="lazy"><h3>${esc(p.title)}</h3></a>${p.note ? `<p>${esc(p.note)}</p>` : ''}<p>From ${esc(p.byName)}, ${day(p.at)}</p><p class="best">${b ? `Best at ${top} pieces: ${esc(b.byName)}, ${fmt(b.secs)}` : l.length ? 'Solved with turned pieces' : 'Nobody has solved it yet'}</p>${p.by === me.id || manager() ? `<div class="acts"><a class="btn quiet" href="#edit-${esc(p.id)}">Edit</a><button class="btn quiet" data-del="${esc(p.id)}">Remove</button></div>` : ''}</article>` }).join('')}</div>${board()}`;
  for (const b of view.querySelectorAll('[data-del]')) twice(b, 'Tap again to remove for everyone', async () => { await store.remove(b.dataset.del); await refresh(); route() });
}
function board() {
  const m = new Map();
  for (const s of data.solves) { const k = s.by, r = m.get(k) || { name: s.byName, n: 0, pieces: 0 }; r.n++; r.pieces += s.pieces; m.set(k, r) }
  const rows = [...m.values()].sort((a, b) => b.pieces - a.pieces);
  return rows.length ? `<section class="board"><h2>Family board</h2><table><tr><th>Player</th><th class="n">Puzzles solved</th><th class="n">Pieces placed</th></tr>${rows.map(r => `<tr><td>${esc(r.name)}</td><td class="n">${r.n}</td><td class="n">${r.pieces.toLocaleString()}</td></tr>`).join('')}</table></section>` : '';
}

/* message board: messages with one level of replies */
let posts = [], stopPosts = null, openRep = '', draft = '', repDraft = '';
const seen = { get() { try { return +localStorage.getItem('stuart-seen') || 0 } catch (e) { return 0 } }, set(v) { try { localStorage.setItem('stuart-seen', v) } catch (e) {} } };
const when = t => { const m = (Date.now() - t) / 6e4; return m < 1 ? 'just now' : m < 60 ? Math.floor(m) + ' min ago' : m < 1440 ? Math.floor(m / 60) + ' hr ago' : day(t) };
function fresh() { const on = location.hash === '#board'; if (on && posts.length) seen.set(Math.max(...posts.map(p => p.at))); const n = on ? 0 : posts.filter(p => p.by !== me.id && p.at > seen.get()).length; $('fresh').hidden = !n; $('fresh').textContent = n; $('fresh').setAttribute('aria-label', n + ' new') }
function board2() {
  view.innerHTML = `<h1>Message board</h1><p class="lede">News, plans, stories and old jokes. Everyone on the family list can read it.</p><form id="f"><label>Your message<textarea id="tx" maxlength="2000" required></textarea></label><p class="err" role="alert"></p><div><button class="btn go" id="send">Post message</button></div></form><div class="posts" id="posts"></div>`;
  $('tx').value = draft; $('tx').oninput = e => { draft = e.target.value };
  $('f').onsubmit = e => { e.preventDefault(); const t = $('tx').value.trim(); if (t) busy($('send'), async () => { await store.post(t, ''); draft = ''; if ($('tx')) $('tx').value = '' }) };
  drawPosts();
}
function drawPosts() {
  const box = $('posts'); if (!box) return;
  const typing = document.activeElement && document.activeElement.id === 'rt', ids = new Set(posts.map(p => p.id)), kids = id => posts.filter(p => p.parent === id).sort((a, b) => a.at - b.at);
  const last = p => Math.max(p.at, ...kids(p.id).map(k => k.at)), tops = posts.filter(p => !p.parent || !ids.has(p.parent)).sort((a, b) => last(b) - last(a));
  const one = (p, top) => `<div><p class="who">${esc(p.byName)}<span>${when(p.at)}</span></p><p class="said">${esc(p.text)}</p><div class="acts">${top ? `<button class="btn quiet" data-rep="${esc(p.id)}">Reply</button>` : ''}${p.by === me.id || manager() ? `<button class="btn quiet" data-rm="${esc(p.id)}">Delete</button>` : ''}</div></div>`;
  box.innerHTML = tops.map(p => { const k = kids(p.id); return `<article class="post">${one(p, true)}${k.length ? `<div class="reps">${k.map(x => one(x)).join('')}</div>` : ''}${openRep === p.id ? '<form id="rf"><textarea id="rt" maxlength="2000" aria-label="Your reply" required></textarea><div class="seg"><button class="btn go" id="rs">Post reply</button><button type="button" class="btn" id="rc">Cancel</button></div></form>' : ''}</article>` }).join('') || '<p class="wait">No messages yet. Say hello.</p>';
  for (const b of box.querySelectorAll('[data-rep]')) b.onclick = () => { openRep = b.dataset.rep; repDraft = ''; drawPosts(); $('rt').focus() };
  for (const b of box.querySelectorAll('[data-rm]')) twice(b, 'Tap again to delete', async () => { for (const k of kids(b.dataset.rm).filter(k => k.by === me.id || manager())) await store.removePost(k.id); await store.removePost(b.dataset.rm) });
  if ($('rf')) { $('rt').value = repDraft; if (typing) $('rt').focus(); $('rt').oninput = e => { repDraft = e.target.value }; $('rc').onclick = () => { openRep = ''; drawPosts() };
    $('rf').onsubmit = e => { e.preventDefault(); const t = $('rt').value.trim(), to = openRep; if (t) busy($('rs'), async () => { await store.post(t, to); openRep = repDraft = ''; drawPosts() }) } }
}

/* add a picture: redrawn here, which shrinks it and drops hidden details such as GPS location */
const MAX = 900000;
const toBlob = (c, q) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(Error('blob')), 'image/jpeg', q));
function scaled(im, side) { const k = Math.min(1, side / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k)); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); return c }
async function shrink(im) { for (const side of [2400, 2000, 1600, 1200]) { const c = scaled(im, side); for (const q of [.88, .8, .7]) { const b = await toBlob(c, q); if (b.size <= MAX) return b } } throw { say: 'That picture is too detailed to shrink enough. Try a different one.' } }
function thumb(im) { for (const side of [640, 480, 320]) for (const q of [.78, .6]) { const u = scaled(im, side).toDataURL('image/jpeg', q); if (u.length < 115000) return u } throw { say: 'That picture did not work. Try a different one.' } }
function add() {
  let im = null, pieces = 48;
  view.innerHTML = `<h1>Add a picture</h1><p class="lede">Anyone on the family list can see it and solve it. The location hidden in phone photos is removed.</p><form id="f">
  <div class="pick" id="pick"><span id="ph">Tap to choose a photo</span><input type="file" id="file" accept="image/*" aria-label="Choose a photo"></div>
  <label>Title<input type="text" id="ti" maxlength="80" required autocomplete="off"></label><label>A note, if you like<input type="text" id="no" maxlength="300" autocomplete="off"></label>
  <div><span class="lab">Suggested pieces</span><div class="seg" id="pc">${[12, 24, 48, 100, 200].map(n => `<button type="button" class="btn" aria-pressed="${n === 48}">${n}</button>`).join('')}</div></div>
  <p class="err" role="alert"></p><div class="seg"><button class="btn go" id="save">Add to the shelf</button><a class="btn" href="#">Cancel</a></div></form>`;
  const err = view.querySelector('.err');
  const take = f => { if (!f) return; err.textContent = ''; const u = URL.createObjectURL(f), i = new Image(); i.alt = 'Your picture';
    i.onload = () => { im = i; $('ph').replaceChildren(i) }; i.onerror = () => { im = null; URL.revokeObjectURL(u); err.textContent = 'This browser cannot open that picture. Try a JPG or PNG.' }; i.src = u };
  $('file').onchange = e => take(e.target.files[0]);
  $('pc').onclick = e => { const b = e.target.closest('button'); if (b) { pieces = +b.textContent; for (const x of $('pc').children) x.setAttribute('aria-pressed', String(x === b)) } };
  $('f').onsubmit = e => { e.preventDefault(); if (!im) { err.textContent = 'Choose a photo first.'; return }
    const title = $('ti').value.trim(); if (!title) { err.textContent = 'Give it a title.'; return }
    busy($('save'), async () => { $('save').textContent = 'Adding…'; try { await store.add({ title, note: $('no').value.trim(), thumb: thumb(im), pieces, shape: 'jigsaw' }, await shrink(im)); await refresh(); location.hash = ''; toast('Added to the shelf') } finally { if ($('save')) $('save').textContent = 'Add to the shelf' } }) };
}

/* change a picture's title or note; its times stay with it */
function edit(id) {
  const p = data.puzzles.find(x => x.id === id);
  if (!p || !(p.by === me.id || manager())) { location.hash = ''; return }
  view.innerHTML = `<h1>Edit title and note</h1><p class="lede">The picture and everyone's times stay the same.</p><form id="f"><div class="pz"><img src="${esc(p.thumb)}" alt=""></div>
  <label>Title<input type="text" id="ti" maxlength="80" required autocomplete="off"></label><label>A note, if you like<input type="text" id="no" maxlength="300" autocomplete="off"></label>
  <p class="err" role="alert"></p><div class="seg"><button class="btn go" id="save">Save changes</button><a class="btn" href="#">Cancel</a></div></form>`;
  $('ti').value = p.title; $('no').value = p.note || '';
  $('f').onsubmit = e => { e.preventDefault(); busy($('save'), async () => { const title = $('ti').value.trim(); if (!title) throw { say: 'Give it a title.' }; await store.edit(id, { title, note: $('no').value.trim() }); await refresh(); location.hash = ''; toast('Changes saved') }) };
}

/* the family list: everyone sees names; managers also see emails and can add or remove people.
   roles: owner (cannot be removed, chooses managers), admin (a manager), member */
const manager = () => me.role === 'owner' || me.role === 'admin';
const tag = r => r === 'owner' ? ' (runs the site)' : r === 'admin' ? ' (can add people)' : '';
async function people() {
  view.innerHTML = '<p class="wait">Opening the family list…</p>';
  const mine = manager(), byName = (a, b) => a.name.localeCompare(b.name); let l;
  try { l = (mine ? await store.members() : await store.roster()).sort(byName); if (mine && store.saveRoster) await store.saveRoster(l) } catch (e) { console.error(e); view.innerHTML = '<p class="err"></p>'; view.firstChild.textContent = why(e); return }
  if (location.hash !== '#people') return;
  const canRemove = m => mine && m.role !== 'owner' && m.email !== me.email && (m.role === 'member' || me.role === 'owner');
  view.innerHTML = `<h1>Family list</h1><p class="lede">${mine ? 'Only these people can open the site. Everyone sees the names. Only you and other managers see the email addresses.' : 'Everyone who can open this site. To add someone, ask a person marked below.'}</p><ul class="people">${l.map(m => `<li><div>${esc(m.name)}${tag(m.role)}${mine ? `<small>${esc(m.email)}</small>` : ''}</div>${canRemove(m) ? `<button class="btn" data-e="${esc(m.email)}">Remove</button>` : ''}</li>`).join('')}</ul>` +
    (mine ? `<h2>Add someone</h2><form id="f"><label>Name<input type="text" id="nm" maxlength="40" required autocomplete="off"></label><label>Email they will sign in with<input type="email" id="em" required autocomplete="off"></label>${me.role === 'owner' ? '<label class="chk"><input type="checkbox" id="mg"> Let this person add and remove family members, and delete posts or pictures</label>' : ''}<p class="err" role="alert"></p><button class="btn go" id="save">Add to the family list</button></form>` : '');
  if (!mine) return;
  for (const b of view.querySelectorAll('[data-e]')) twice(b, 'Tap again to remove', async () => { await store.removeMember(b.dataset.e); people() });
  $('f').onsubmit = e => { e.preventDefault(); busy($('save'), async () => { const m = { name: $('nm').value.trim(), email: $('em').value.trim().toLowerCase(), role: $('mg') && $('mg').checked ? 'admin' : 'member' }; if (!m.name) throw { say: 'Type a name.' }; if (l.some(x => x.email === m.email)) throw { say: 'That address is already on the list.' }; await store.saveMember(m); await people(); toast(m.name + ' can sign in now') }) };
}

/* puzzle links look like #p-<id>, or #p-<id>-<pieces>-<shape>-<turned> for a challenge */
async function share(p, o) {
  const url = location.href.split('#')[0] + `#p-${p.id}-${o.n}-${o.s}-${o.r ? 1 : 0}`;
  if (store.demo) return toast('On the real site this sends: ' + o.text);
  if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title: 'Stuart Memories', text: o.text, url }); return } catch (e) { if (e && e.name === 'AbortError') return } }
  try { await navigator.clipboard.writeText(o.text + ' ' + url); toast('Copied. Paste it into a message.') } catch (e) { toast(url) }
}
let opening = 0;
async function play(h) {
  const [, id, n, s, r] = h.split('-'), p = data.puzzles.find(x => x.id === id), my = ++opening;
  if (!p) { location.hash = ''; toast('That puzzle is no longer on the shelf.'); return }
  toast('Opening the picture…'); let url;
  try { url = await store.image(id) } catch (e) { if (my === opening) { toast(why(e)); location.hash = '' } return }
  if (my !== opening || location.hash.slice(1) !== h) return;
  $('toast').hidden = true; $('site').hidden = true; $('player').hidden = false;
  Player.open(p, url, {
    dare: n ? { n, s, r: r === '1' } : null, exit: () => { location.hash = '' }, share: o => share(p, o),
    times: (set, rot) => { const m = new Map(); for (const x of data.solves) if (x.puzzle === id && x.set === set && !!x.rotate === rot && !(m.has(x.by) && m.get(x.by).secs <= x.secs)) m.set(x.by, { name: x.byName, secs: x.secs }); return [...m.values()].sort((a, b) => a.secs - b.secs).slice(0, 5) },
    solved: async o => { const row = { puzzle: id, ...o }; try { await store.solve(row) } catch (e) { console.error(e); toast('Your time could not be saved. Check your connection.'); return } data.solves.unshift({ ...row, by: me.id, byName: me.name, at: Date.now() }) }
  });
}
async function refresh() { data = await store.load() }
function route() {
  if (!me) return; const h = location.hash.slice(1);
  if (h.startsWith('p-')) return play(h);
  opening++; if (!$('player').hidden) { Player.close(); $('player').hidden = true; $('site').hidden = false }
  $('nav').hidden = false; for (const a of $('nav').querySelectorAll('a')) if (a.dataset.s === (h === 'board' || h === 'people' ? h : 'puzzles')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); fresh(); $('navPeople').hidden = false; $('out').hidden = store.demo;
  if (h === 'add') add(); else if (h.startsWith('edit-')) edit(h.slice(5)); else if (h === 'board') board2(); else if (h === 'people') people(); else shelf();
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
addEventListener('beforeunload', e => { if (Player.busy()) e.preventDefault() });
$('out').onclick = () => store.signOut();

/* treeline and its reflection */
{ let x = 0, d = 'M0 72', r = 'M0 72', s = 11; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  while (x < 1200) { const w = 9 + rnd() * 13, h = 14 + rnd() * 34 * (.5 + .5 * Math.sin(x / 140 + 1)) + 6; d += `L${x} 66L${x + w / 2} ${72 - h}L${x + w} 66`; r += `L${x} 76L${x + w / 2} ${72 + h * .7}L${x + w} 76`; x += w }
  $('trees').setAttribute('d', d + 'L1200 72Z'); $('refl').setAttribute('d', r + 'L1200 72Z') }

(async () => {
  try { store = await makeStore(window.STUART_CONFIG) } catch (e) { console.error(e); view.innerHTML = '<h1>The site could not load</h1><p class="lede">Check your connection and reload the page.</p>'; return }
  $('demo').hidden = !store.demo; $('bDlPhoto').hidden = $('bDlKeep').hidden = store.demo;
  store.start(async s => {
    if (s.state === 'in') { me = s.me; try { await refresh(); if (stopPosts) stopPosts(); route(); stopPosts = store.watchPosts(l => { posts = l; drawPosts(); fresh() }, e => { console.error(e); if ($('posts')) $('posts').textContent = 'The messages could not load. Reload the page.' }) } catch (e) { console.error(e); view.innerHTML = '<h1>The shelf could not load</h1><p class="lede">Check your connection and reload the page.</p>' } return }
    if (stopPosts) { stopPosts(); stopPosts = null } posts = []; draft = repDraft = openRep = ''; me = null; $('nav').hidden = true; Player.close(); $('player').hidden = true; $('site').hidden = false;
    if (s.state === 'out') signIn(s.error); else if (s.state === 'confirm') confirmEmail(s); else if (s.state === 'denied') denied(s.email); else view.innerHTML = '<h1>Could not sign you in</h1><p class="lede">Check your connection and reload the page.</p>';
  });
})();
}
