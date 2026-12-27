// Fedahage Schedule (Fedahage is the family's name for the lake place). Only people in the Owners group get this page, and
// firestore.rules makes the database refuse everyone else.
// Dates are plain "2026-07-04" text, so no time zone can shift them. "to" is the day they leave.
window.Lake = (() => {
  const pad = n => String(n).padStart(2, '0'), iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const date = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }, plus = (s, n) => { const d = date(s); d.setDate(d.getDate() + n); return iso(d) };
  const today = () => iso(new Date());
  const nice = (s, y) => date(s).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', ...(y || s.slice(0, 4) !== today().slice(0, 4) ? { year: 'numeric' } : {}) });
  const span = s => s.from === s.to ? nice(s.from) : `${nice(s.from)} to ${nice(s.to)}`;
  const KIND = { stay: 'Staying', open: 'Open', event: 'Event', closed: 'Closed for the Season' };
  const type = s => s.kind === 'work' ? 'event' : s.kind, plain = v => v === 'open' || v === 'closed'; // 'work' is what events used to be called; open and closed need no name
  const label = s => plain(type(s)) ? KIND[type(s)] : type(s) === 'event' ? `Event: ${s.who}` : s.who;
  const byDate = (a, b) => a.from < b.from ? -1 : a.from > b.from ? 1 : 0;
  let month = null, editing = '';

  function card(k) {
    const t = today(), up = k.stays.filter(s => s.to >= t).sort(byDate), now = up.filter(s => s.from <= t), next = up.filter(s => s.from > t).slice(0, 3);
    const line = s => `<li><div><b>${k.esc(label(s))}</b><small>${span(s)}${s.note ? `. ${k.esc(s.note)}` : ''}</small></div></li>`;
    return `<section class="place"><h2>Fedahage Schedule</h2><p>${now.length ? 'Today:' : 'Nothing on the schedule today.'}</p>${now.length ? `<ul class="feed">${now.map(line).join('')}</ul>` : ''}${next.length ? `<p style="margin:14px 0 0">Coming up:</p><ul class="feed">${next.map(line).join('')}</ul>` : ''}<p style="margin:14px 0 0"><a href="#lake">Open the schedule</a></p></section>`;
  }

  function page(k) {
    month = month || today().slice(0, 7); editing = '';
    k.view.innerHTML = `<h1>Fedahage Schedule</h1><p class="lede">Who is at Fedahage, and when it is open. Tap a day to add to the schedule. Only the Owners group can see this page.</p>
    <div class="month"><h2 id="mName" aria-live="polite"></h2><button class="btn" id="mPrev" aria-label="Earlier month">Earlier</button><button class="btn" id="mNow">Today</button><button class="btn" id="mNext" aria-label="Later month">Later</button></div>
    <div class="cal"><div class="dow">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => `<span>${d}</span>`).join('')}</div><div id="weeks"></div></div>
    <div class="key"><span>Staying</span><span class="o">Open</span><span class="w">Event</span><span class="c">Closed for the Season</span></div>
    <h2 id="fTitle">Add to the schedule</h2><form id="f"><div><span class="lab">What is it?</span><div class="seg" id="sk">${Object.entries(KIND).map(([v, t]) => `<button type="button" class="btn" data-v="${v}">${t}</button>`).join('')}</div></div><label id="swl"><span id="swt">Who</span><input type="text" id="sw" maxlength="60" required autocomplete="off"></label>
    <div class="two"><label><span id="sft">Arriving</span><input type="date" id="sf" required></label><label><span id="stt">Leaving</span><input type="date" id="st" required></label></div>
    <label>A note, if you like<input type="text" id="sn" maxlength="300" autocomplete="off"></label>
    <p class="warn" id="clash" role="status"></p><p class="err" role="alert"></p>
    <div class="seg"><button class="btn go" id="save"></button><button type="button" class="btn" id="sx" hidden>Cancel</button><button type="button" class="btn" id="sd" hidden>Delete</button></div></form>`;
    const $ = k.$, move = n => { const [y, m] = month.split('-').map(Number); month = iso(new Date(y, m - 1 + n, 1)).slice(0, 7); draw(k) };
    $('mPrev').onclick = () => move(-1); $('mNext').onclick = () => move(1); $('mNow').onclick = () => { month = today().slice(0, 7); draw(k) };
    $('sk').onclick = e => { const b = e.target.closest('button'); if (b) { kind(k, b.dataset.v); clash(k) } };
    $('sf').onchange = () => { if ($('sf').value && (!$('st').value || $('st').value < $('sf').value)) $('st').value = plus($('sf').value, 2); clash(k) };
    $('st').onchange = () => clash(k); $('sx').onclick = () => fill(k);
    $('f').onsubmit = e => { e.preventDefault(); k.busy($('save'), async () => {
      const x = { who: $('sw').value.trim(), from: $('sf').value, to: $('st').value, kind: $('sk').querySelector('[aria-pressed=true]').dataset.v, note: $('sn').value.trim() };
      if (plain(x.kind)) x.who = KIND[x.kind]; if (!x.who) throw { say: x.kind === 'event' ? 'Say what the event is.' : 'Say who is coming.' }; if (!/^\d{4}-\d\d-\d\d$/.test(x.from) || !/^\d{4}-\d\d-\d\d$/.test(x.to)) throw { say: 'Pick both dates.' }; if (x.to < x.from) throw { say: x.kind === 'stay' ? 'The leaving date is before the arriving date.' : 'The last day is before the first day.' };
      const was = editing; await k.store.saveStay(was, x); await k.reload(); if (!$('weeks')) return; month = x.from.slice(0, 7); draw(k); fill(k); k.toast(was ? 'Schedule updated' : `On the schedule: ${label(x)}, ${span(x)}`) }) };
    draw(k); fill(k);
  }
  function kind(k, v) { for (const b of k.$('sk').children) b.setAttribute('aria-pressed', String(b.dataset.v === v)); const $ = k.$, w = $('sw'), stay = v === 'stay';
    $('swl').hidden = plain(v); w.required = !plain(v); $('swt').textContent = stay ? 'Who' : 'What is happening'; w.placeholder = stay ? '' : 'Dock weekend'; if (!editing) { if (!stay && w.value === k.me.name) w.value = ''; else if (stay && !w.value) w.value = k.me.name }
    $('sft').textContent = stay ? 'Arriving' : 'First day'; $('stt').textContent = stay ? 'Leaving' : 'Last day' }
  function fill(k, s, day) {
    const $ = k.$; editing = s ? s.id : ''; $('fTitle').textContent = s ? 'Change this entry' : 'Add to the schedule'; $('save').textContent = s ? 'Save changes' : 'Add to the schedule';
    $('sw').value = s ? plain(type(s)) ? '' : s.who : k.me.name; $('sf').value = s ? s.from : day || ''; $('st').value = s ? s.to : day ? plus(day, 2) : ''; $('sn').value = s ? s.note || '' : ''; kind(k, s ? type(s) : 'stay');
    $('sx').hidden = $('sd').hidden = !s; $('sd').textContent = 'Delete'; if (s) k.twice($('sd'), 'Tap again to delete', async () => { await k.store.removeStay(s.id); await k.reload(); if (!$('weeks')) return; draw(k); fill(k); k.toast('Taken off the schedule') });
    clash(k); if (s || day) $('fTitle').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  /* "Open" is an invitation, so nothing clashes with it. Otherwise sharing is allowed, so an overlap is only a heads-up; leaving the day someone else arrives is fine */
  function clash(k) {
    const a = k.$('sf').value, b = k.$('st').value, v = k.$('sk').querySelector('[aria-pressed=true]').dataset.v, l = a && b && v !== 'open' ? k.stays.filter(s => s.id !== editing && s.kind !== 'open' && (s.from < b && s.to > a || s.from === a && s.to === b)).sort(byDate) : [];
    k.$('clash').textContent = l.length ? `Heads up, those dates overlap with ${l.map(s => `${label(s)} (${span(s)})`).join('; ')}. You can still add it.` : '';
  }
  function draw(k) {
    const [y, m] = month.split('-').map(Number), first = new Date(y, m - 1, 1), t = today(); k.$('mName').textContent = first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    let d = plus(iso(first), -first.getDay()), html = ''; const end = iso(new Date(y, m, 0));
    while (d <= end) {
      const days = Array.from({ length: 7 }, (_, i) => plus(d, i)), last = days[6];
      html += `<div class="week"><div class="days">${days.map(x => `<button type="button" data-day="${x}" class="${x.slice(0, 7) !== month ? 'off ' : ''}${x === t ? 'now' : ''}" aria-label="Add to the schedule from ${nice(x, 1)}"><b>${+x.slice(8)}</b></button>`).join('')}</div>${k.stays.filter(s => s.from <= last && s.to >= d).sort(byDate).map(s => {
        const a = s.from < d ? 0 : days.indexOf(s.from), b = s.to > last ? 6 : days.indexOf(s.to);
        return `<button type="button" data-stay="${k.esc(s.id)}" class="stay ${k.esc(type(s))}${s.from < d ? ' pre' : ''}${s.to > last ? ' post' : ''}" style="grid-column:${a + 1}/span ${b - a + 1}" title="${k.esc(label(s))}, ${span(s)}" aria-label="${k.esc(label(s))}, ${span(s)}">${k.esc(plain(type(s)) ? label(s) : s.who)}</button>` }).join('')}</div>`;
      d = plus(d, 7);
    }
    const w = k.$('weeks'); w.innerHTML = html;
    w.onclick = e => { const s = e.target.closest('[data-stay]'), x = e.target.closest('[data-day]');
      if (s) { const it = k.stays.find(q => q.id === s.dataset.stay); if (!it) return; if (it.by === k.me.id || k.me.role === 'owner') fill(k, it); else k.toast(`${label(it)}, ${span(it)}${it.note ? '. ' + it.note : ''}. Added by ${it.byName}.`) }
      else if (x) fill(k, null, x.dataset.day) };
  }
  return { card, page };
})();
