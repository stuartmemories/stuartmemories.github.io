// Pages of the family site: sign in, the shelf, add a picture, the family list, and opening a puzzle.
{
const $ = id => document.getElementById(id), view = $('view');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const day = t => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
let store, me = null, stays = [], dates = [], scores = [], tables = [], data = { puzzles: [], solves: [] }, toastT = 0;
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
  $('f').onsubmit = e => { e.preventDefault(); busy($('sendLink'), async () => { const a = $('em').value; await store.emailLink(a); view.innerHTML = `<h1>Check your email</h1><p class="lede">We sent a sign-in link to ${esc(a)}. Open it on this device. If it is not there in a few minutes, look in the spam folder.</p><details class="how2"${Install.inside() ? ' open' : ''}><summary>Using the Stuart Memories icon, or reading email on another device?</summary><p>Do not tap the link in the email. Press and hold it (or right-click), copy the link, and paste it here.</p><form id="lf"><label>Sign-in link<input type="text" id="ln" autocomplete="off" autocapitalize="off" spellcheck="false" required></label><button class="btn go" id="lk">Sign in with this link</button><p class="err" role="alert"></p></form></details>`;
    $('lf').onsubmit = x => { x.preventDefault(); busy($('lk'), async () => { try { await store.pasteLink(a, $('ln').value) } catch (y) { throw y.code === 'auth/invalid-action-code' ? { say: 'That link has expired or was already used. Reload the page to get a new one.' } : y } }) } }) };
}
function confirmEmail(s) {
  view.innerHTML = `<h1>One more step</h1><p class="lede">Type the email address that this link was sent to.</p><form id="f"><label>Email<input type="email" id="em" autocomplete="email" required></label><button class="btn go" id="ok">Finish signing in</button><p class="err" role="alert"></p></form>`;
  $('f').onsubmit = e => { e.preventDefault(); busy($('ok'), async () => { try { await s.confirm($('em').value) } catch (x) { throw x.code === 'auth/invalid-action-code' ? { say: 'That link has expired or was already used. Reload the page to get a new one.' } : x } }) };
}
function denied(email) {
  view.innerHTML = `<h1>You are not on the family list yet</h1><p class="lede">You signed in as ${esc(email)}. Ask the person who shared this site to add that address, then reload the page.</p><button class="btn" id="other">Use a different address</button>`;
  $('other').onclick = () => store.signOut();
}

/* records: a time only competes with times made with exactly the same settings */
const help = s => s.help || 'hint';
const describe = s => `${s.pieces} pieces${s.shape === 'rect' ? ', rectangles' : s.shape === 'square' ? ', squares' : ''}, ${s.rotate ? 'hard' : 'easy'}, ${{ hint: 'with hint', lid: 'box lid', none: 'mystery' }[help(s)]}`;
const key = s => [s.puzzle, s.set, s.rotate ? 1 : 0, s.shape, help(s)].join('|');
const best = l => l.reduce((a, b) => !a || b.secs < a.secs || (b.secs === a.secs && b.at < a.at) ? b : a, null);
function records() { const m = new Map(), on = new Set(data.puzzles.map(p => p.id)); for (const s of data.solves) if (on.has(s.puzzle)) { const k = key(s); m.set(k, best([m.get(k), s].filter(Boolean))) } return m }
const dare = s => `#p-${esc(s.puzzle)}-${s.set}-${esc(s.shape)}-${s.rotate ? 1 : 0}-${esc(help(s))}`;
const titleOf = id => (data.puzzles.find(p => p.id === id) || {}).title;

/* home */
function home() {
  const p = data.puzzles[0], rec = records(), l = p ? [...rec.values()].filter(s => s.puzzle === p.id) : [], top = best(l), latest = data.solves.filter(s => titleOf(s.puzzle)).slice(0, 5);
  view.innerHTML = `<h1 class="back">Stuart Memories is back!</h1><p class="lede">Open for business - and FUN</p>
  ${p ? `<section class="lead"><a href="#p-${esc(p.id)}"><img src="${esc(p.thumb)}" alt=""></a><div><p class="tagline">${p.clip ? 'Newest puzzle, and it moves' : 'Newest puzzle'}</p><h2>${esc(p.title)}</h2><p>From ${esc(p.byName)}, ${day(p.at)}</p><p class="big">${top ? `${esc(top.byName)} has the time to beat: <b>${fmt(top.secs)}</b><br><small>${describe(top)}</small>` : 'Nobody has solved it yet. Set the first time.'}</p><div class="seg"><a class="btn go" href="${top ? dare(top) : '#p-' + esc(p.id)}">${top ? 'Beat it' : 'Play it first'}</a><a class="btn" href="#puzzles">All puzzles</a></div></div></section>` : '<p><a class="btn go" href="#add">Add the first picture</a></p>'}
  <div class="cards">${onPause()}${Together.card(teamKit)}${Dates.card(datesKit)}${Ranks.card(rankKit)}${Games.card(gamesKit)}${Recipes.home(cookKit)}${inOwners() ? Lake.card(lakeKit) : ''}</div>
  <div class="cols"><section><h2>Latest solves</h2>${latest.length ? `<ul class="feed">${latest.map(s => `<li><div><b>${esc(s.byName)}</b> solved ${esc(titleOf(s.puzzle))} in <b>${fmt(s.secs)}</b>${rec.get(key(s)) === s ? ' <mark>Record</mark>' : ''}<small>${describe(s)}, ${when(s.at)}</small></div><a class="btn" href="${dare(s)}">Beat it</a></li>`).join('')}</ul><p><a href="#records">See all the records</a></p>` : '<p class="wait">No times yet. Somebody has to go first.</p>'}</section>
  <section><h2>Latest messages</h2><div id="news"></div><p><a href="#board">Open the message board</a></p></section></div>${Install.note()}`;
  news(); Dates.wire(datesKit); Install.wire(instKit);
}
function news() { const n = $('news'); if (!n) return; const top = lastPin(posts), l = [top, ...posts.filter(p => p !== top).sort((a, b) => b.at - a.at)].filter(Boolean).slice(0, 3); n.innerHTML = l.length ? `<ul class="feed">${l.map(p => `<li><div><b>${esc(p.byName)}</b> <span class="clip">${esc(p.text)}</span><small>${p.pinned ? 'Pinned, ' : ''}${when(p.at)}</small></div></li>`).join('')}</ul>` : '<p class="wait">No messages yet. Say hello.</p>' }
const lastPin = l => l.filter(p => p.pinned).sort((a, b) => b.pinned - a.pinned)[0]; /* the newest pin */

/* the records page */
function recordsPage() {
  const rec = [...records().values()], per = data.puzzles.map(p => [p, rec.filter(s => s.puzzle === p.id).sort((a, b) => b.set - a.set || b.rotate - a.rotate || a.secs - b.secs)]).filter(x => x[1].length);
  view.innerHTML = `<h1>Puzzle records</h1><p class="lede">Looking for game scores? They are on the <a href="#games">Games page</a>. A puzzle record only counts against times with the same settings: pieces, shape, easy or hard, and picture help. If you turn on more help partway, the easier setting counts.</p>${board(rec)}${Together.records(teamKit)}${per.map(([p, l]) => `<section class="rec"><img src="${esc(p.thumb)}" alt=""><div><h2>${esc(p.title)}</h2><ul class="feed">${l.map(s => `<li><div><b>${fmt(s.secs)}</b> ${esc(s.byName)}<small>${describe(s)}, ${day(s.at)}</small></div><a class="btn" href="${dare(s)}">Beat it</a></li>`).join('')}</ul></div></section>`).join('') || '<p class="wait">No times yet. Solve a puzzle and the first record is yours.</p>'}`;
}

/* the shelf */
function shelf() {
  const { puzzles, solves } = data, rec = records();
  view.innerHTML = `<div class="head"><div><h1>Pick a picture and piece it together</h1><p class="lede">${puzzles.length ? 'Newest pictures first. Every finish is timed and goes up against the family.' : 'The shelf is empty. Add the first picture.'}</p></div><a class="btn go" href="#add">Add a picture</a></div>${onPause()}${Together.shelf(teamKit)}<div class="shelf">${puzzles.map(p => {
    const l = solves.filter(s => s.puzzle === p.id), b = best([...rec.values()].filter(s => s.puzzle === p.id));
    return `<article class="pz"><a href="#p-${esc(p.id)}"><img src="${esc(p.thumb)}" alt="" loading="lazy"><h3>${esc(p.title)}</h3></a>${p.clip ? '<p class="moving">Moving puzzle: every piece keeps playing</p>' : ''}${p.note ? `<p>${esc(p.note)}</p>` : ''}<p>From ${esc(p.byName)}, ${day(p.at)}</p><p class="best">${b ? `Time to beat: ${esc(b.byName)}, ${fmt(b.secs)}<br><small>${describe(b)}${l.length > 1 ? `. Solved ${l.length} times` : ''}</small>` : 'Nobody has solved it yet'}</p>${p.clip ? `<div class="acts"><a class="btn quiet" href="${esc(p.youtube)}" target="_blank" rel="noopener">Watch the full flight</a></div>` : p.by === me.id || manager() ? `<div class="acts"><a class="btn quiet" href="#edit-${esc(p.id)}">Edit</a><button class="btn quiet" data-del="${esc(p.id)}">Remove</button></div>` : ''}</article>` }).join('')}</div>`;
  for (const b of view.querySelectorAll('[data-away]')) twice(b, 'Tap again to put away for everyone', async () => { await store.removeTable(b.dataset.away); await loadTables(); shelf() });
  for (const b of view.querySelectorAll('[data-del]')) twice(b, 'Tap again to remove for everyone', async () => { await store.remove(b.dataset.del); await refresh(); route() });
}
function board(rec) {
  const m = new Map(), row = x => { if (!m.has(x.by)) m.set(x.by, { name: x.byName, n: 0, pieces: 0, rec: 0 }); return m.get(x.by) };
  for (const x of data.solves) { const r = row(x); r.n++; r.pieces += x.pieces }
  for (const x of rec) row(x).rec++;
  const rows = [...m.values()].sort((a, b) => b.rec - a.rec || b.pieces - a.pieces);
  return rows.length ? `<section class="board"><h2>Family standings</h2><table><tr><th>Player</th><th class="n">Records</th><th class="n">Solved</th><th class="n">Pieces</th></tr>${rows.map(r => `<tr><td>${esc(r.name)}</td><td class="n">${r.rec}</td><td class="n">${r.n}</td><td class="n">${r.pieces.toLocaleString()}</td></tr>`).join('')}</table></section>` : '';
}

/* emoji picker for the message, reply and edit boxes; it stays open so several can be added */
const EMOJI = [['Faces', '😀 😂 🤣 😊 😍 🥰 😎 😉 😜 🤔 🙄 😮 😢 😭 😡 🥳 😴 🤓 🤪 🤷'], ['Hands and hearts', '👍 👎 👏 🙌 👋 🙏 💪 🤞 ✌️ 🤝 ❤️ 💚 💙 💔 🔥 ⭐'], ['Celebrate', '🎉 🎂 🎁 🎈 🏆 🥇 🧩 🎮 🎲 🎵 📷 💯'], ['Lake and seasons', '🌅 🌲 🏕️ 🛶 🚤 🎣 🐟 🏊 ☀️ 🌧️ ❄️ ⛄ 🎄 🎅 🍁 🌻'], ['Animals', '🦆 🦅 🦌 🐻 🐶 🐱 🐢 🦟'], ['Food and drink', '☕ 🍺 🍷 🍕 🍔 🌭 🥓 🌽 🍪 🍦 🥧 🍿']];
let emoOpen = '';
const emoji = id => `<div class="emo"><button type="button" class="btn" data-emo="${id}" aria-expanded="${emoOpen === id}"><span aria-hidden="true">😀</span> Emoji</button><div class="emos" data-for="${id}"${emoOpen === id ? '' : ' hidden'}>${EMOJI.map(([n, l]) => `<div role="group" aria-label="${n}">${l.split(' ').map(e => `<button type="button" data-e1="${e}">${e}</button>`).join('')}</div>`).join('')}</div></div>`;
view.addEventListener('mousedown', e => { if (e.target.closest('.emo')) e.preventDefault() }); /* keeps the cursor where it was */
view.addEventListener('click', e => {
  const t = e.target.closest('[data-emo]'), p = e.target.closest('[data-e1]');
  if (t) { emoOpen = emoOpen === t.dataset.emo ? '' : t.dataset.emo; for (const b of view.querySelectorAll('[data-emo]')) { const on = b.dataset.emo === emoOpen; b.setAttribute('aria-expanded', String(on)); b.nextElementSibling.hidden = !on } }
  if (p) { const box = $(p.closest('.emos').dataset.for), c = p.dataset.e1; if (box.value.length - (box.selectionEnd - box.selectionStart) + c.length > (box.maxLength > 0 ? box.maxLength : 2000)) return toast('That message is as long as it can be.'); box.setRangeText(c, box.selectionStart, box.selectionEnd, 'end'); box.dispatchEvent(new Event('input')) }
});

/* message board: messages with one level of replies */
/* two boards share this code: the family one, and #owners, which the database only opens to the Owners group.
   Drafts are kept apart so nothing typed on one ever turns up on the other. */
let posts = [], ownPosts = [], stopPosts = null, openRep = '', drafts = { board: '', owners: '' }, repDraft = '', editing = '', editDraft = '';
const room = () => location.hash === '#owners' ? 'owners' : 'board', inRoom = r => r === 'owners' ? ownPosts : posts;
const SEEN = { board: 'stuart-seen', owners: 'stuart-seen-owners' }, seen = { get(r) { try { return +localStorage.getItem(SEEN[r]) || 0 } catch (e) { return 0 } }, set(r, v) { try { localStorage.setItem(SEEN[r], v) } catch (e) {} } };
const when = t => { const m = (Date.now() - t) / 6e4; return m < 1 ? 'just now' : m < 60 ? Math.floor(m) + ' min ago' : m < 1440 ? Math.floor(m / 60) + ' hr ago' : day(t) };
function fresh() { for (const [r, ids] of [['board', ['fresh']], ['owners', ['freshOwn', 'freshMore']]]) { const l = inRoom(r), on = location.hash === '#' + r; if (on && l.length) seen.set(r, Math.max(...l.map(p => p.at))); const n = on ? 0 : l.filter(p => p.by !== me.id && p.at > seen.get(r)).length; for (const id of ids) { $(id).hidden = !n; $(id).textContent = n; $(id).setAttribute('aria-label', n + ' new') } } }
function board2() {
  const r = room(); openRep = editing = '';
  view.innerHTML = `${r === 'owners' ? '<h1>Owners message board</h1><p class="lede">For Fedahage business. Only the Owners group can read or post here.</p>' : '<h1>Message board</h1><p class="lede">News, plans, stories and old jokes. Everyone on the family list can read it.</p>'}<form id="f"><label>Your message<textarea id="tx" maxlength="2000" required></textarea></label>${emoji('tx')}<p class="err" role="alert"></p><div><button class="btn go" id="send">Post message</button></div></form><div class="posts" id="posts"></div>`;
  $('tx').value = drafts[r]; $('tx').oninput = e => { drafts[r] = e.target.value };
  $('f').onsubmit = e => { e.preventDefault(); const t = $('tx').value.trim(); if (t) busy($('send'), async () => { await store.post(t, '', r); drafts[r] = ''; if ($('tx') && room() === r) $('tx').value = '' }) };
  drawPosts();
}
function drawPosts() {
  const box = $('posts'); if (!box) return; const r = room(), posts = inRoom(r);
  const act = document.activeElement, typing = act && ['rt', 'et'].includes(act.id) && [act.id, act.selectionStart, act.selectionEnd], ids = new Set(posts.map(p => p.id)), kids = id => posts.filter(p => p.parent === id).sort((a, b) => a.at - b.at);
  const last = p => Math.max(p.at, ...kids(p.id).map(k => k.at)), tops = posts.filter(p => !p.parent || !ids.has(p.parent)).sort((a, b) => (b.pinned || 0) - (a.pinned || 0) || last(b) - last(a));
  const one = (p, top) => `<div>${p.pinned ? '<p class="pin">Pinned</p>' : ''}<p class="who">${esc(p.byName)}<span>${when(p.at)}${p.edited ? ', edited' : ''}</span></p>${editing === p.id ? '<form id="ef"><textarea id="et" maxlength="2000" aria-label="Edit your message" required></textarea>' + emoji('et') + '<div class="seg"><button class="btn go" id="es">Save changes</button><button type="button" class="btn" id="ec">Cancel</button></div></form>' : `<p class="said">${esc(p.text)}</p><div class="acts">${top ? `<button class="btn quiet" data-rep="${esc(p.id)}">Reply</button>` : ''}${p.by === me.id ? `<button class="btn quiet" data-ed="${esc(p.id)}">Edit</button>` : ''}${top && !p.parent && manager() ? `<button class="btn quiet" data-pin="${esc(p.id)}">${p.pinned ? 'Unpin' : 'Pin to top'}</button>` : ''}${p.by === me.id || manager() ? `<button class="btn quiet" data-rm="${esc(p.id)}">Delete</button>` : ''}</div>`}</div>`;
  box.innerHTML = tops.map(p => { const k = kids(p.id); return `<article class="post${p.pinned ? ' pinned' : ''}">${one(p, true)}${k.length ? `<div class="reps">${k.map(x => one(x)).join('')}</div>` : ''}${openRep === p.id ? '<form id="rf"><textarea id="rt" maxlength="2000" aria-label="Your reply" required></textarea>' + emoji('rt') + '<div class="seg"><button class="btn go" id="rs">Post reply</button><button type="button" class="btn" id="rc">Cancel</button></div></form>' : ''}</article>` }).join('') || '<p class="wait">No messages yet. Say hello.</p>';
  for (const b of box.querySelectorAll('[data-rep]')) b.onclick = () => { openRep = b.dataset.rep; repDraft = editing = ''; drawPosts(); $('rt').focus() };
  for (const b of box.querySelectorAll('[data-pin]')) b.onclick = () => busy(b, async () => { const on = !(posts.find(p => p.id === b.dataset.pin) || {}).pinned; await store.pin(b.dataset.pin, on, r); toast(on ? r === 'owners' ? 'Pinned to the top for the owners' : 'Pinned to the top for everyone' : 'No longer pinned') });
  for (const b of box.querySelectorAll('[data-rm]')) twice(b, 'Tap again to delete', async () => { for (const k of kids(b.dataset.rm).filter(k => k.by === me.id || manager())) await store.removePost(k.id, r); await store.removePost(b.dataset.rm, r) });
  for (const b of box.querySelectorAll('[data-ed]')) b.onclick = () => { editing = b.dataset.ed; openRep = ''; editDraft = (posts.find(p => p.id === editing) || {}).text || ''; drawPosts(); $('et').focus() };
  if ($('ef')) { const size = () => { $('et').style.height = 'auto'; $('et').style.height = Math.min(innerHeight * .6, $('et').scrollHeight + 4) + 'px' }; $('et').value = editDraft; size(); $('et').oninput = e => { editDraft = e.target.value; size() }; $('ec').onclick = () => { editing = ''; drawPosts() };
    $('ef').onsubmit = e => { e.preventDefault(); const t = $('et').value.trim(), id = editing, old = posts.find(p => p.id === id); if (!t) return; if (old && old.text === t) { editing = ''; return drawPosts() } busy($('es'), async () => { await store.editPost(id, t, r); if (editing === id) editing = editDraft = ''; drawPosts(); toast('Changes saved') }) } }
  if ($('rf')) { $('rt').value = repDraft; $('rt').oninput = e => { repDraft = e.target.value }; $('rc').onclick = () => { openRep = ''; drawPosts() };
    $('rf').onsubmit = e => { e.preventDefault(); const t = $('rt').value.trim(), to = openRep; if (t) busy($('rs'), async () => { await store.post(t, to, r); openRep = repDraft = ''; drawPosts() }) } }
  if (typing && $(typing[0])) { $(typing[0]).focus(); $(typing[0]).setSelectionRange(typing[1], typing[2]) }
}

/* add a picture: redrawn here, which shrinks it and drops hidden details such as GPS location */
const MAX = 900000;
const toBlob = (c, q) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(Error('blob')), 'image/jpeg', q));
function scaled(im, side) { const k = Math.min(1, side / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k)); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); return c }
async function shrink(im, sides = [2400, 2000, 1600, 1200], cap = MAX) { for (const side of sides) { const c = scaled(im, side); for (const q of [.88, .8, .7]) { const b = await toBlob(c, q); if (b.size <= cap) return b } } throw { say: 'That picture is too detailed to shrink enough. Try a different one.' } }
function thumb(im, sides = [640, 480, 320], cap = 115000) { for (const side of sides) for (const q of [.78, .6]) { const u = scaled(im, side).toDataURL('image/jpeg', q); if (u.length < cap) return u } throw { say: 'That picture did not work. Try a different one.' } }
function add() {
  let im = null, pieces = 48;
  view.innerHTML = `<h1>Add a picture</h1><p class="lede">Anyone on the family list can see it and solve it. The location hidden in phone photos is removed.</p><form id="f">
  <div class="pick" id="pick"><span id="ph">Tap to choose a photo</span><input type="file" id="file" accept="image/*" aria-label="Choose a photo"></div>
  <label>Title<input type="text" id="ti" maxlength="80" required autocomplete="off"></label><label>A note, if you like<input type="text" id="no" maxlength="300" autocomplete="off"></label>
  <div><span class="lab">Suggested pieces</span><div class="seg" id="pc">${[12, 24, 48, 100, 200].map(n => `<button type="button" class="btn" aria-pressed="${n === 48}">${n}</button>`).join('')}</div></div>
  <p class="err" role="alert"></p><div class="seg"><button class="btn go" id="save">Add to the shelf</button><a class="btn" href="#puzzles">Cancel</a></div></form>`;
  const err = view.querySelector('.err');
  const take = f => { if (!f) return; err.textContent = ''; const u = URL.createObjectURL(f), i = new Image(); i.alt = 'Your picture';
    i.onload = () => { im = i; $('ph').replaceChildren(i) }; i.onerror = () => { im = null; URL.revokeObjectURL(u); err.textContent = 'This browser cannot open that picture. Try a JPG or PNG.' }; i.src = u };
  $('file').onchange = e => take(e.target.files[0]);
  $('pc').onclick = e => { const b = e.target.closest('button'); if (b) { pieces = +b.textContent; for (const x of $('pc').children) x.setAttribute('aria-pressed', String(x === b)) } };
  $('f').onsubmit = e => { e.preventDefault(); if (!im) { err.textContent = 'Choose a photo first.'; return }
    const title = $('ti').value.trim(); if (!title) { err.textContent = 'Give it a title.'; return }
    busy($('save'), async () => { $('save').textContent = 'Adding…'; try { await store.add({ title, note: $('no').value.trim(), thumb: thumb(im), pieces, shape: 'jigsaw' }, await shrink(im)); await refresh(); location.hash = 'puzzles'; toast('Added to the shelf') } finally { if ($('save')) $('save').textContent = 'Add to the shelf' } }) };
}

/* change a picture's title or note; its times stay with it */
function edit(id) {
  const p = data.puzzles.find(x => x.id === id);
  if (!p || p.clip || !(p.by === me.id || manager())) { location.hash = 'puzzles'; return }
  view.innerHTML = `<h1>Edit title and note</h1><p class="lede">The picture and everyone's times stay the same.</p><form id="f"><div class="pz"><img src="${esc(p.thumb)}" alt=""></div>
  <label>Title<input type="text" id="ti" maxlength="80" required autocomplete="off"></label><label>A note, if you like<input type="text" id="no" maxlength="300" autocomplete="off"></label>
  <p class="err" role="alert"></p><div class="seg"><button class="btn go" id="save">Save changes</button><a class="btn" href="#puzzles">Cancel</a></div></form>`;
  $('ti').value = p.title; $('no').value = p.note || '';
  $('f').onsubmit = e => { e.preventDefault(); busy($('save'), async () => { const title = $('ti').value.trim(); if (!title) throw { say: 'Give it a title.' }; await store.edit(id, { title, note: $('no').value.trim() }); await refresh(); location.hash = 'puzzles'; toast('Changes saved') }) };
}

/* the family list: everyone sees names; managers also see emails and can add or remove people.
   roles: owner (cannot be removed, chooses managers), admin (a manager), member */
const manager = () => me.role === 'owner' || me.role === 'admin';
const tag = r => r === 'owner' ? ' (runs the site)' : r === 'admin' ? ' (can add people)' : '';
/* groups: everyone is always in "Everyone"; the owner ticks the rest. A new person starts with none. */
const count = n => n === 1 ? '1 person' : n + ' people';
const BUILT_IN = [{ id: 'owners', name: 'Owners' }, { id: 'immediate', name: 'Immediate Family' }, { id: 'kids', name: 'Kids' }];
/* last visit: noted when someone opens the site or comes back to it, at most once an hour. Only the owner sees them. */
let visitAt = 0;
const visited = () => { if (!me || document.hidden || Date.now() - visitAt < 36e5) return; visitAt = Date.now(); store.visit().catch(e => console.warn(e)) };
document.addEventListener('visibilitychange', visited);
const daysAgo = t => { const d = new Date(t), n = new Date(); return Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5) };
const lastVisit = t => { if (!t) return 'No visit noted yet'; const n = daysAgo(t); return 'Last visit: ' + (n < 1 ? 'today' : n === 1 ? 'yesterday' : n < 7 ? n + ' days ago' : new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })) };
async function people() {
  view.innerHTML = '<p class="wait">Opening the family list…</p>';
  const mine = manager(), boss = me.role === 'owner', byName = (a, b) => a.name.localeCompare(b.name); let l, extra = [], seenAt = null;
  try { l = (mine ? await store.members() : await store.roster()).sort(byName); if (mine && store.saveRoster) await store.saveRoster(l); if (boss) { extra = await store.groups(); seenAt = await store.visits().catch(e => { console.warn(e); return null }) } } catch (e) { console.error(e); view.innerHTML = '<p class="err"></p>'; view.firstChild.textContent = why(e); return }
  if (location.hash !== '#people') return;
  const canRemove = m => mine && m.role !== 'owner' && m.email !== me.email && (m.role === 'member' || me.role === 'owner');
  const groups = [...BUILT_IN, ...extra], chips = (on, who) => `<div class="groups" role="group" aria-label="Groups for ${esc(who)}">${groups.map(g => `<button type="button" class="btn" data-g="${esc(g.id)}" aria-pressed="${on.includes(g.id)}">${esc(g.name)}</button>`).join('')}</div>`;
  view.innerHTML = `<h1>Family list</h1><p class="lede">${mine ? 'Only these people can open the site. Everyone sees the names. Only you and other managers see the email addresses.' : 'Everyone who can open this site. To add someone, ask a person marked below.'}</p>${seenAt ? `<p><b>${count(l.filter(m => seenAt[m.email] && daysAgo(seenAt[m.email]) < 7).length)} visited in the last 7 days.</b> <small>Only you can see visits.</small></p>` : ''}<ul class="people">${l.map(m => `<li><div>${esc(m.name)}${tag(m.role)}${mine ? `<small>${esc(m.email)}</small>` : ''}${seenAt ? `<small>${lastVisit(seenAt[m.email])}</small>` : ''}${boss && m.email !== me.email ? `<div data-who="${esc(m.email)}">${chips(m.groups || [], m.name)}</div>` : ''}</div>${canRemove(m) ? `<button class="btn" data-e="${esc(m.email)}">Remove</button>` : ''}</li>`).join('')}</ul>` +
    (mine ? `<h2>Add someone</h2><form id="f"><label>Name<input type="text" id="nm" maxlength="40" required autocomplete="off"></label><label>Email they will sign in with<input type="email" id="em" required autocomplete="off"></label>${me.role === 'owner' ? '<label class="chk"><input type="checkbox" id="mg"> Let this person add and remove family members, and delete posts or pictures</label>' : ''}${boss ? `<div id="ng"><span class="lab">Groups</span>${chips([], 'the new person')}</div>` : ''}<p class="err" role="alert"></p><button class="btn go" id="save">Add to the family list</button></form>` : '') +
    (boss ? `<h2 style="margin-top:44px">Groups</h2><p class="lede">Groups decide who can see private sections as they are added. Everyone on the list can always see puzzles, the family message board and records. You see everything. Only you can change groups.</p><ul class="glist">${groups.map(g => { const n = l.filter(m => (m.groups || []).includes(g.id)).length; return `<li><div>${esc(g.name)}${g.id === 'owners' ? ' <small>sees the Fedahage Schedule and Owners messages,</small>' : ''}<small data-c="${esc(g.id)}"> ${count(n)}</small></div>${extra.includes(g) ? `<button class="btn" data-gone="${esc(g.id)}">Remove</button>` : ''}</li>` }).join('')}</ul><form id="gf"><label>New group<input type="text" id="gn" maxlength="30" autocomplete="off" required></label><div><button class="btn" id="gs">Create group</button></div></form>` : '');
  if (!mine) return;
  if (boss) {
    for (const w of view.querySelectorAll('[data-who]')) w.onclick = async e => { const b = e.target.closest('[data-g]'); if (!b || b.disabled) return; const m = l.find(x => x.email === w.dataset.who), g = new Set(m.groups || []), on = !g.has(b.dataset.g); on ? g.add(b.dataset.g) : g.delete(b.dataset.g);
      for (const x of w.querySelectorAll('button')) x.disabled = true; try { await store.setGroups(m.email, [...g]); m.groups = [...g]; b.setAttribute('aria-pressed', String(on)); for (const c of view.querySelectorAll('[data-c]')) c.textContent = ' ' + count(l.filter(x => (x.groups || []).includes(c.dataset.c)).length); toast(on ? `${m.name} is in ${b.textContent}` : `${m.name} is out of ${b.textContent}`) } catch (x) { console.error(x); toast(why(x)) } for (const x of w.querySelectorAll('button')) x.disabled = false };
    $('ng').onclick = e => { const b = e.target.closest('[data-g]'); if (b) b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')) };
    $('gf').onsubmit = async e => { e.preventDefault(); const name = $('gn').value.trim(); if (!name) return; if (groups.some(g => g.name.toLowerCase() === name.toLowerCase()) || name.toLowerCase() === 'everyone') return toast('There is already a group with that name.'); $('gs').disabled = true; try { await store.saveGroups([...extra, { id: 'g' + Date.now().toString(36), name }]); await people(); toast('Group created: ' + name) } catch (x) { console.error(x); toast(why(x)); if ($('gs')) $('gs').disabled = false } };
    for (const b of view.querySelectorAll('[data-gone]')) twice(b, 'Tap again to remove', async () => { await store.saveGroups(extra.filter(g => g.id !== b.dataset.gone)); people() });
  }
  for (const b of view.querySelectorAll('[data-e]')) twice(b, 'Tap again to remove', async () => { await store.removeMember(b.dataset.e); people() });
  $('f').onsubmit = e => { e.preventDefault(); busy($('save'), async () => { const m = { name: $('nm').value.trim(), email: $('em').value.trim().toLowerCase(), role: $('mg') && $('mg').checked ? 'admin' : 'member', groups: $('ng') ? [...$('ng').querySelectorAll('[aria-pressed=true]')].map(b => b.dataset.g) : [] }; if (!m.name) throw { say: 'Type a name.' }; if (l.some(x => x.email === m.email)) throw { say: 'That address is already on the list.' }; await store.saveMember(m); await people(); toast(m.name + ' can sign in now') }) };
}

/* puzzle links look like #p-<id>, or #p-<id>-<pieces>-<shape>-<turned> for a challenge */
async function share(p, o) {
  const url = location.href.split('#')[0] + `#p-${p.id}-${o.n}-${o.s}-${o.r ? 1 : 0}-${o.h}`;
  if (store.demo) return toast('On the real site this sends: ' + o.text);
  if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title: 'Stuart Memories', text: o.text, url }); return } catch (e) { if (e && e.name === 'AbortError') return } }
  try { await navigator.clipboard.writeText(o.text + ' ' + url); toast('Copied. Paste it into a message.') } catch (e) { toast(url) }
}
let opening = 0, moved = '';
/* the solo puzzle someone is partway through: one per person. It is kept on their account so it follows them from device
   to device, with a copy on this device in case the connection drops. Whichever copy is newest counts. */
const solo = { at: 0, state: '',
  key: () => 'stuart-solo-' + me.id,
  local() { try { return JSON.parse(localStorage.getItem(solo.key())) } catch (e) { return null } },
  take(s) { if (s && s.at > solo.at) { solo.at = s.at; solo.state = s.state; return true } return false },
  send() { const s = { at: solo.at, state: solo.state }; return store.putSave(s).catch(e => console.warn(e)) },
  async load() { const near = solo.take(solo.local()); try { const s = await store.getSave(); if (solo.at > (s ? s.at : 0)) solo.send(); return solo.take(s) || near } catch (e) { console.warn(e); return near } },
  get() { try { const s = solo.state && JSON.parse(solo.state); return s && data.puzzles.some(p => p.id === s.puzzle) ? s : null } catch (e) { return null } },
  put(s, send) { solo.at = Math.max(Date.now(), solo.at + 1); solo.state = s ? JSON.stringify(s) : ''; let ok = true; try { localStorage.setItem(solo.key(), JSON.stringify({ at: solo.at, state: solo.state })) } catch (e) { ok = false } if (send) solo.send(); return ok },
  drop: () => solo.put(null, true),
  title: () => titleOf((solo.get() || {}).puzzle),
  moved: () => Promise.race([solo.load(), new Promise(r => setTimeout(r, 2500, false))]),
  reopen(other) { const s = solo.get(); if (other) moved = s ? 'You played on another device, so this is the newer one.' : 'You already finished or gave up that puzzle on another device.'; const h = s ? `p-${s.puzzle}-resume` : 'puzzles'; if (location.hash.slice(1) === h) route(); else location.hash = h; if (other && !s) { toast(moved); moved = '' } },
  clear() { solo.at = 0; solo.state = '' } };
function onPause() {
  const s = solo.get(), p = s && data.puzzles.find(x => x.id === s.puzzle); if (!p) return '';
  return `<section class="place tables"><h2>Your puzzle on pause</h2><ul class="feed"><li><img class="mini-pic" src="${esc(p.thumb)}" alt=""><div><b>${esc(p.title)}</b><small>${s.placed} of ${s.pieces} placed, ${fmt(s.ms / 1000)} on the clock. ${teamKit.settings(s)}. Saved ${when(solo.at)}</small></div><a class="btn go" href="#p-${esc(p.id)}-resume">Continue</a></li></ul></section>`;
}
async function play(h) {
  const [, id, n0, s, r, help_] = h.split('-'), resume = n0 === 'resume', n = resume ? '' : n0, p = data.puzzles.find(x => x.id === id), my = ++opening;
  Player.close();
  if (!p) { location.hash = 'puzzles'; toast('That puzzle is no longer on the shelf.'); return }
  toast(p.clip ? 'Opening the clip…' : 'Opening the picture…'); let url;
  try { [url] = await Promise.all([p.clip || store.image(id), solo.moved()]) } catch (e) { if (my === opening) { toast(why(e)); location.hash = 'puzzles' } return }
  if (my !== opening || location.hash.slice(1) !== h) return;
  $('toast').hidden = true; $('site').hidden = true; $('player').hidden = false; if (moved) { toast(moved); moved = '' }
  Player.open(p, url, {
    tables: () => Together.open(teamKit).filter(d => d.puzzle === id),
    team: async t => { const tid = await store.createTable({ ...t, puzzle: id, grp: {}, hold: {}, crew: {}, rev: 0, last: 0, work: 0, done: 0 }); await loadTables(); newTable = tid; if (my === opening) location.hash = 't-' + tid },
    solo, resume, dare: n ? { n, s, r: r === '1', h: help_ } : null, describe, exit: () => { location.hash = 'puzzles' }, share: o => share(p, o),
    times: o => { const k = key({ ...o, puzzle: id }), m = new Map(); for (const x of data.solves) if (key(x) === k && !(m.has(x.by) && m.get(x.by).secs <= x.secs)) m.set(x.by, { name: x.byName, secs: x.secs }); return [...m.values()].sort((a, b) => a.secs - b.secs).slice(0, 5) },
    solved: o => { const row = { puzzle: id, ...o, by: me.id, byName: me.name, at: Date.now() }, old = records().get(key(row));
      data.solves.unshift(row); Ranks.stale();
      store.solve({ puzzle: id, ...o }).catch(e => { console.error(e); data.solves = data.solves.filter(x => x !== row); toast('Your time could not be saved. Check your connection.') });
      return !old ? 'First time with these settings, so the record is yours!' : row.secs < old.secs ? `New family record! The old one was ${fmt(old.secs)}, by ${old.byName}.` : `The time to beat is ${fmt(old.secs)}, by ${old.byName}.` }
  });
}
/* a shared table: links look like #t-<id> */
const teamKit = { esc, fmt, describe, settings: d => { const s = describe(d).replace(/^\d+ pieces, /, ''); return s[0].toUpperCase() + s.slice(1) }, manager: () => manager(), when: t => when(t), puzzle: id => data.puzzles.find(p => p.id === id), get me() { return me }, get tables() { return tables } };
async function loadTables() { try { const l = await store.tables(), sum = x => x.map(d => d.id + d.rev + '/' + d.done).join(), ch = sum(l) !== sum(tables); tables = l; return ch } catch (e) { console.error(e); return false } }
let newTable = '';
const inviteTo = async d => { const p = teamKit.puzzle(d.puzzle), url = location.href.split('#')[0] + '#t-' + d.id, text = `Come help with "${p.title}" on Stuart Memories. ${d.pieces} pieces, ${describe(d).replace(/^\d+ pieces, /, '')}, and I could use a hand.`;
  if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title: 'Stuart Memories', text, url }); return } catch (e) { if (e && e.name === 'AbortError') return } }
  try { await navigator.clipboard.writeText(text + ' ' + url); toast('Invitation copied. Paste it into a message.') } catch (e) { toast(url) } };
async function team(h) {
  const id = h.slice(2), my = ++opening; Player.close(); toast('Opening the shared table…'); let d, url, p;
  try { d = await store.table(id); p = d && teamKit.puzzle(d.puzzle); if (d && !p) { await refresh(); p = teamKit.puzzle(d.puzzle) } if (p) url = p.clip || await store.image(p.id) } catch (e) { if (my === opening) { toast(why(e)); location.hash = 'puzzles' } return }
  if (my !== opening || location.hash.slice(1) !== h) return;
  if (!p) { location.hash = 'puzzles'; toast('That shared puzzle was put away.'); return }
  $('toast').hidden = true; $('site').hidden = true; $('player').hidden = false;
  const T = Together.sit({ store, me, d, change: () => Player.sync(), fail: w => { if (w === 'move') Player.tip('That move could not be saved. Check your connection.'); else if (my === opening) { toast(w === 'gone' ? 'That shared puzzle was put away.' : 'The connection to the table was lost. Open it again to keep going.'); location.hash = 'puzzles' } } });
  Player.join(p, url, T, { describe, exit: () => { location.hash = 'puzzles' }, invite: inviteTo, brag: t => { drafts.board = t; location.hash = 'board' } });
  if (newTable === id) { newTable = ''; toast('Your table is open to the whole family. Tap Invite to send someone the link.') }
}
const inOwners = () => me.role === 'owner' || (me.groups || []).includes('owners');
const lakeKit = { $, view, esc, toast, twice, busy, get me() { return me }, get store() { return store }, get stays() { return stays }, reload: loadStays };
const datesKit = { $, view, esc, toast, twice, busy, get me() { return me }, get store() { return store }, get dates() { return dates }, manager: () => manager(), reload: loadDates, wish: t => { drafts.board = t; location.hash = 'board' } };
async function loadDates() { try { dates = await store.dates() } catch (e) { console.error(e); dates = [] } }
async function loadStays() { stays = []; if (inOwners()) try { stays = await store.stays() } catch (e) { console.error(e); if (e.code !== 'permission-denied') throw e } }
const rankKit = { $, view, esc, get me() { return me }, get store() { return store }, get solves() { return data.solves } };
const cookKit = { $, view, esc, toast, twice, busy, day, thumb: (...a) => thumb(...a), shrink: (...a) => shrink(...a), emoji: id => emoji(id), when: t => when(t), get me() { return me }, get store() { return store }, manager: () => manager() };
const instKit = { $, view, toast };
Install.onchange(done => { if (done) toast('Installed. Look for the lake and pines icon.'); if (me && location.hash === '#install') Install.page(instKit) });
const gamesKit = { $, view, esc, toast, when: t => when(t), get me() { return me }, get store() { return store }, get scores() { return scores }, reload: loadScores, brag: t => { drafts.board = t; location.hash = 'board' } };
/* high scores; says whether anything changed. A hiccup here never blocks the rest of the site. */
async function loadScores() { try { const l = await store.scores(Games.periods()), sum = x => x.map(s => s.id + s.score + '/' + s.plays).sort().join(), ch = sum(l) !== sum(scores); scores = l; return ch } catch (e) { console.error(e); return false } }
async function refresh() { [data] = await Promise.all([store.load(), loadStays(), loadDates(), loadScores(), loadTables(), solo.load(), Recipes.peek(cookKit), Ranks.peek(rankKit)]); data.puzzles = [...CLIPS, ...data.puzzles].sort((a, b) => b.at - a.at) }
function route() {
  if (!me) return; const h = location.hash.slice(1);
  if (h.startsWith('g-')) { opening++; Player.close(); $('player').hidden = true; return Games.play(gamesKit, h) }
  Games.close();
  if (h.startsWith('p-')) return play(h);
  if (h.startsWith('t-')) return team(h);
  Recipes.leave(); opening++; if (!$('player').hidden) { Player.close(); $('player').hidden = true; $('site').hidden = false }
  $('nav').hidden = false; for (const a of $('nav').querySelectorAll('a')) if (a.dataset.s === (['board', 'owners', 'people', 'records', 'lake', 'birthdays', 'games', 'install', 'rankings'].includes(h) ? h : /^(recipe(s$|-)|shopping$|cookbook$)/.test(h) ? 'recipes' : h ? 'puzzles' : 'home')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); fresh(); $('navLake').hidden = $('navOwn').hidden = !inOwners(); menu(false); $('more').classList.toggle('here', ['people', 'lake', 'owners', 'birthdays', 'install', 'rankings'].includes(h)); $('more').classList.toggle('recipes', /^(recipe(s$|-)|shopping$|cookbook$)/.test(h)); $('navInst').hidden = Install.inside(); $('navInst').textContent = Install.label; $('out').hidden = store.demo;
  if (h === 'add') add(); else if (h.startsWith('edit-')) edit(h.slice(5)); else if (h === 'board') board2(); else if (h === 'owners') { if (inOwners()) board2(); else { location.hash = ''; return } } else if (h === 'records') recordsPage(); else if (h === 'games') Games.page(gamesKit); else if (h === 'rankings') Ranks.page(rankKit); else if (/^(recipe(s$|-)|shopping$|cookbook$)/.test(h)) Recipes.page(cookKit, h); else if (h === 'install') Install.page(instKit); else if (h === 'birthdays') Dates.page(datesKit); else if (h === 'lake') { if (inOwners()) Lake.page(lakeKit); else { location.hash = ''; return } } else if (!h) home(); else if (h === 'people') people(); else shelf();
  scrollTo(0, 0); if (!h || h === 'puzzles' || h === 'records') loadTables().then(ch => { if (ch && location.hash.slice(1) === h) h === 'puzzles' ? shelf() : h ? recordsPage() : home() });
}
function menu(on) { $('menu').hidden = !on; $('more').setAttribute('aria-expanded', String(on)) }
$('more').onclick = () => menu($('menu').hidden);
document.addEventListener('click', e => { if (!e.target.closest('.more') || e.target.closest('#menu')) menu(false) });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('menu').hidden) { menu(false); $('more').focus() } });
addEventListener('hashchange', route);
addEventListener('beforeunload', e => { if (Player.busy() || Games.busy()) e.preventDefault() });
$('out').onclick = () => store.signOut();

/* treeline and its reflection */
{ let x = 0, d = 'M0 72', r = 'M0 72', s = 11; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  while (x < 1200) { const w = 9 + rnd() * 13, h = 14 + rnd() * 34 * (.5 + .5 * Math.sin(x / 140 + 1)) + 6; d += `L${x} 66L${x + w / 2} ${72 - h}L${x + w} 66`; r += `L${x} 76L${x + w / 2} ${72 + h * .7}L${x + w} 76`; x += w }
  $('trees').setAttribute('d', d + 'L1200 72Z'); $('refl').setAttribute('d', r + 'L1200 72Z') }

(async () => {
  try { store = await makeStore(window.STUART_CONFIG) } catch (e) { console.error(e); view.innerHTML = '<h1>The site could not load</h1><p class="lede">Check your connection and reload the page.</p>'; return }
  $('demo').hidden = !store.demo; $('bDlPhoto').hidden = $('bDlKeep').hidden = store.demo;
  store.start(async s => {
    if (s.state === 'in') { me = s.me; visited(); try { await refresh(); if (stopPosts) stopPosts(); route(); const hear = (r, put) => store.watchPosts(l => { put(l); if (room() === r) drawPosts(); news(); fresh() }, e => { console.error(e); put([]); if ($('posts') && room() === r) $('posts').textContent = 'The messages could not load. Reload the page.' }, r), offs = [hear('board', l => { posts = l })]; if (inOwners()) offs.push(hear('owners', l => { ownPosts = l })); stopPosts = () => offs.forEach(f => f()) } catch (e) { console.error(e); view.innerHTML = '<h1>The shelf could not load</h1><p class="lede">Check your connection and reload the page.</p>' } return }
    if (me) Player.close(); solo.clear(); Recipes.clear(); Ranks.clear(); if (stopPosts) { stopPosts(); stopPosts = null } posts = []; ownPosts = []; drafts = { board: '', owners: '' }; repDraft = openRep = editing = editDraft = ''; me = null; visitAt = 0; stays = []; dates = []; scores = []; tables = []; $('nav').hidden = true; Games.close(); Player.close(); $('player').hidden = true; $('site').hidden = false;
    if (s.state === 'out') signIn(s.error); else if (s.state === 'confirm') confirmEmail(s); else if (s.state === 'denied') denied(s.email); else view.innerHTML = '<h1>Could not sign you in</h1><p class="lede">Check your connection and reload the page.</p>';
  });
})();
}
