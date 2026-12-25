// Birthdays and anniversaries. Everyone on the family list sees them and can add one.
// The year is optional (0 when left out); with it, the page can say "turns 8" or "25 years".
window.Dates = (() => {
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const midnight = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()) };
  /* February 29 is kept on February 28 in other years */
  const inYear = (x, y) => new Date(y, x.month - 1, Math.min(x.day, new Date(y, x.month, 0).getDate()));
  function coming(list) {
    const t = midnight(); return list.map(x => { let d = inYear(x, t.getFullYear()); if (d < t) d = inYear(x, t.getFullYear() + 1); return { ...x, next: d, away: Math.round((d - t) / 864e5), n: x.year ? d.getFullYear() - x.year : 0 } })
      .sort((a, b) => a.next - b.next || a.name.localeCompare(b.name));
  }
  const what = x => x.kind === 'anniversary' ? (x.n > 0 ? `${x.n} ${x.n === 1 ? 'year' : 'years'} together` : 'Anniversary') : (x.n > 0 ? `Turns ${x.n}` : 'Birthday');
  const soon = x => x.away === 0 ? 'today' : x.away === 1 ? 'tomorrow' : `in ${x.away} days`;
  const nice = d => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const cheer = x => `Happy ${x.kind}, ${x.name}!`;
  let editing = '';

  function card(k) {
    const l = coming(k.dates), now = l.filter(x => !x.away), next = l.filter(x => x.away && x.away <= 30).slice(0, 3);
    return (now.length ? `<section class="place today"><h2>${now.map(x => k.esc(cheer(x))).join('<br>')}</h2>${now.some(x => x.n > 0) ? `<p style="margin:0 0 12px">${now.filter(x => x.n > 0).map(x => k.esc(now.length > 1 ? `${x.name}: ${what(x)}` : what(x)) + ' today').join('. ')}.</p>` : ''}<button class="btn" data-wish>Post a wish</button></section>` : '') +
      (next.length ? `<section class="place"><h2>Coming up</h2><ul class="feed">${next.map(x => `<li><div><b>${k.esc(x.name)}</b><small>${what(x)}, ${nice(x.next)} (${soon(x)})</small></div></li>`).join('')}</ul><p style="margin:14px 0 0"><a href="#birthdays">All birthdays</a></p></section>` : '');
  }
  function wire(k) { const b = k.view.querySelector('[data-wish]'); if (b) b.onclick = () => k.wish(coming(k.dates).filter(x => !x.away).map(cheer).join(' ') + ' ') }

  function page(k) {
    editing = '';
    k.view.innerHTML = `<div class="head"><div><h1>Birthdays and anniversaries</h1><p class="lede">Whoever is next comes first. Anyone can add one.</p></div><button class="btn go" id="dNew">Add a date</button></div><div id="dList"></div>
    <h2 id="dTitle" style="margin-top:48px"></h2><form id="f"><div><span class="lab">What is it</span><div class="seg" id="dk"><button type="button" class="btn" data-v="birthday">Birthday</button><button type="button" class="btn" data-v="anniversary">Anniversary</button></div></div>
    <label><span id="dWho"></span><input type="text" id="dn" maxlength="60" required autocomplete="off"></label>
    <div class="three"><label>Month<select id="dm" required><option value="">Pick one</option>${MON.map((m, i) => `<option value="${i + 1}">${m}</option>`).join('')}</select></label><label>Day<input type="number" id="dd" min="1" max="31" inputmode="numeric" required></label><label>Year<input type="number" id="dy" min="1850" max="2200" inputmode="numeric" placeholder="Optional"></label></div>
    <p class="lede" style="margin:0;font-size:15px">With a year, everyone sees the age or how many years. Leave it out to keep that private.</p>
    <p class="err" role="alert"></p><div class="seg"><button class="btn go" id="save"></button><button type="button" class="btn" id="dx" hidden>Cancel</button><button type="button" class="btn" id="dz" hidden>Delete</button></div></form>`;
    const $ = k.$;
    $('dk').onclick = e => { const b = e.target.closest('button'); if (b) kind(k, b.dataset.v) }; $('dx').onclick = () => fill(k);
    $('dNew').onclick = () => { fill(k); $('dTitle').scrollIntoView({ block: 'start' }); $('dn').focus({ preventScroll: true }) };
    $('f').onsubmit = e => { e.preventDefault(); k.busy($('save'), async () => {
      const x = { name: $('dn').value.trim(), month: +$('dm').value, day: +$('dd').value, year: +$('dy').value || 0, kind: $('dk').querySelector('[aria-pressed=true]').dataset.v };
      if (!x.name) throw { say: 'Type a name.' }; if (!x.month) throw { say: 'Pick a month.' };
      if (!Number.isInteger(x.day) || x.day < 1 || x.day > new Date(x.year || 2024, x.month, 0).getDate()) throw { say: `${MON[x.month - 1]}${x.year ? ' ' + x.year : ''} does not have that day.` };
      if (x.year && (!Number.isInteger(x.year) || x.year < 1850 || new Date(x.year, x.month - 1, x.day) > midnight())) throw { say: 'Check the year. It should be the year it first happened, with all four numbers.' };
      if (k.dates.some(d => d.id !== editing && d.kind === x.kind && d.name.toLowerCase() === x.name.toLowerCase() && d.month === x.month && d.day === x.day)) throw { say: 'That one is already on the list.' };
      const was = editing; await k.store.saveDate(was, x); await k.reload(); if (!$('dList')) return; list(k); fill(k); k.toast(was ? 'Changes saved' : `Added: ${x.name}, ${MON[x.month - 1]} ${x.day}`) }) };
    list(k); fill(k);
  }
  function kind(k, v) { for (const b of k.$('dk').children) b.setAttribute('aria-pressed', String(b.dataset.v === v)); k.$('dWho').textContent = v === 'anniversary' ? 'Whose (such as Pat and Lee)' : 'Whose' }
  function fill(k, x) {
    const $ = k.$; editing = x ? x.id : ''; $('dTitle').textContent = x ? 'Change this date' : 'Add a date'; $('save').textContent = x ? 'Save changes' : 'Add to the list'; k.view.querySelector('.err').textContent = '';
    $('dn').value = x ? x.name : ''; $('dm').value = x ? x.month : ''; $('dd').value = x ? x.day : ''; $('dy').value = x && x.year ? x.year : ''; kind(k, x ? x.kind : 'birthday');
    $('dx').hidden = $('dz').hidden = !x; $('dz').textContent = 'Delete';
    if (x) { k.twice($('dz'), 'Tap again to delete', async () => { await k.store.removeDate(x.id); await k.reload(); if (!$('dList')) return; list(k); fill(k); k.toast('Removed') }); $('dTitle').scrollIntoView({ block: 'start' }) }
  }
  function list(k) {
    const g = new Map(); for (const x of coming(k.dates)) { const m = `${MON[x.month - 1]} ${x.next.getFullYear()}`; if (!g.has(m)) g.set(m, []); g.get(m).push(x) }
    const box = k.$('dList'); box.innerHTML = [...g].map(([m, l]) => `<section class="mon"><h2>${m}</h2><ul class="feed">${l.map(x => `<li><div class="dnum">${x.day}</div><div><b>${k.esc(x.name)}</b>${x.away === 0 ? ' <mark>Today</mark>' : ''}<small>${what(x)}${x.away ? ', ' + soon(x) : ''}</small></div>${x.by === k.me.id || k.manager() ? `<button class="btn" data-ed="${k.esc(x.id)}" aria-label="Edit ${k.esc(x.name)}">Edit</button>` : ''}</li>`).join('')}</ul></section>`).join('') || '<p class="wait">Nothing here yet. Add the first birthday below.</p>';
    box.onclick = e => { const b = e.target.closest('[data-ed]'); if (b) { const x = k.dates.find(d => d.id === b.dataset.ed); if (x) fill(k, x) } };
  }
  return { card, page, wire, coming };
})();
