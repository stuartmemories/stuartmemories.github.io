// Power rankings: one fun number per person, 0 to 1,000, from solo games and solo puzzles. Team puzzles never count.
//   Skill 500     your 8 best events, each compared with the best in the family (puzzles are compared with a par time)
//   Crowns 200    first, second and third places held right now
//   Variety 150   how many different games you have tried, plus puzzles
//   Momentum 150  how much you have played lately; it fades by half each week, so nobody can coast
window.Ranks = (() => {
  const LIST = window.ARCADE, DAY = 864e5, num = n => Math.round(n).toLocaleString('en-US');
  const BOARDS = LIST.flatMap(g => (g.levels || [g]).map((l, i) => ({ id: l.id, g, i, name: g.levels ? `${g.name}, ${l.label}` : g.name, w: l.label === 'easy' ? .8 : l.label === 'medium' ? .9 : 1, href: `#g-${g.id}${g.levels ? '-size-' + i : ''}` }))), EVENTS = LIST.length + 1;
  const TIERS = [[900, 'Legend of the Lake', '👑'], [750, 'Muskie', '💪'], [600, 'Northern Pike', '🐟'], [450, 'Walleye', '🎣'], [300, 'Perch', '🐠'], [150, 'Sunfish', '☀️'], [0, 'Minnow', '🫧']];
  const tier = r => TIERS.find(t => r >= t[0]);
  const noon = d => Date.parse(d + 'T12:00:00Z'), iso = t => new Date(t).toISOString().slice(0, 10), today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });
  const monday = d => { const t = noon(d); return iso(t - (new Date(t).getUTCDay() + 6) % 7 * DAY) };
  const past = d => ({ weeks: [1, 2, 3].map(n => 'w' + iso(noon(monday(d)) - n * 7 * DAY)), days: [1, 2, 3, 4, 5, 6].map(n => 'd' + iso(noon(d) - n * DAY)) });

  /* a fair time for a puzzle: more pieces, turning and less help all allow more */
  const par = s => 1.9 * s.pieces ** 1.3 * (s.rotate ? 1.4 : 1) * ({ lid: 1.15, none: 1.35 }[s.help] || 1);
  const puzzleValue = s => Math.min(1, par(s) / s.secs) * Math.min(1, .5 + s.pieces / 200 + (s.rotate ? .1 : 0) + (s.help === 'none' ? .1 : 0));

  function compute(scores, solves, day = today(), now = Date.now()) {
    const P = new Map(), who = s => { let p = P.get(s.by); if (!p) P.set(s.by, p = { id: s.by, name: s.byName, at: 0, ev: new Map(), pz: [], first: [], pts: 0, plays: 0, lately: 0, week: 0, daily: new Set(), solves: 0, pieces: 0 }); if (s.at > p.at) { p.at = s.at; p.name = s.byName } return p };
    const races = []; let boards = 0;
    for (const b of BOARDS) {
      const l = scores.filter(s => s.game === b.id && s.period === 'all').sort((x, y) => y.score - x.score || x.at - y.at); if (!l.length) continue;
      const top = l[0].score || 1, field = .6 + .4 * Math.min(1, (l.length - 1) / 3); /* beating nobody is worth less */
      l.forEach((s, i) => { const p = who(s), v = s.score / top * field * b.w, o = p.ev.get(b.g.id); p.plays += s.plays; if (!o || v > o.v) p.ev.set(b.g.id, { v, b, s, place: i + 1, of: l.length });
        if (l.length > 1 && i < 3) p.pts += 3 - i; if (l.length > 1 && !i) p.first.push(b.name) });
      if (l.length > 1) { boards++; races.push({ b, a: l[0], z: l[1], gap: l[0].score - l[1].score, pct: (l[0].score - l[1].score) / top }) }
    }
    const keys = new Map(); for (const s of solves) { const p = who(s), v = puzzleValue(s); p.solves++; p.pieces += s.pieces; p.pz.push({ v, s }); p.lately += 5 * .5 ** ((now - s.at) / (7 * DAY)); if (now - s.at < 7 * DAY) p.week += 5; const k = [s.puzzle, s.pieces, s.shape, s.rotate, s.help || 'hint'].join(); keys.set(k, [...keys.get(k) || [], s]) }
    for (const l of keys.values()) { const m = [...new Map(l.sort((a, b) => b.secs - a.secs || b.at - a.at).map(s => [s.by, s])).values()].sort((a, b) => a.secs - b.secs || a.at - b.at); if (m.length > 1) { boards++; m.slice(0, 3).forEach((s, i) => { const p = who(s); p.pts += 3 - i; if (!i) p.first.push('a puzzle record') }) } }
    const mon = noon(monday(day)); for (const s of scores) { if (s.period[0] === 'w') { const end = noon(s.period.slice(1)) + 6 * DAY, age = Math.max(0, (noon(day) - end) / (7 * DAY)), p = who(s); p.lately += s.plays * .5 ** age; if (noon(s.period.slice(1)) === mon) p.week += s.plays } else if (s.period[0] === 'd' && noon(day) - noon(s.period.slice(1)) < 7 * DAY) who(s).daily.add(s.period) }
    const l = [...P.values()].map(p => {
      const ev = [...[...p.ev.values()].map(e => e.v), ...p.pz.map(x => x.v).sort((a, b) => b - a).slice(0, 3)].sort((a, b) => b - a).slice(0, 8), tried = p.ev.size + (p.pz.length ? 1 : 0);
      const part = { skill: 500 * ev.reduce((a, b) => a + b, 0) / 8, crowns: boards ? 200 * Math.sqrt(Math.min(1, p.pts / (3 * boards))) : 0, variety: 150 * tried / EVENTS, momentum: 100 * (1 - Math.exp(-p.lately / 60)) + 50 * Math.min(1, p.daily.size / 5) };
      for (const k in part) part[k] = Math.round(part[k]); return { ...p, part, tried, r: part.skill + part.crowns + part.variety + part.momentum } }).sort((a, b) => b.r - a.r || b.part.skill - a.part.skill || a.name.localeCompare(b.name));
    l.forEach((p, i) => { p.rank = i + 1 }); return { l, races: races.sort((a, b) => a.pct - b.pct), boards };
  }

  /* what would help this person most: try the likely moves and see what each does to the rating */
  function tips(k, scores, solves, day, me) {
    const base = me ? me.r : 0, out = [], gain = (s, z) => { const p = compute(s, z, day).l.find(p => p.id === k.me.id); return p ? p.r - base : 0 }, mineAt = (id, score) => ({ game: id, period: 'all', by: k.me.id, byName: k.me.name, score, plays: 1, at: Date.now() });
    for (const b of BOARDS) {
      const l = scores.filter(s => s.game === b.id && s.period === 'all').sort((x, y) => y.score - x.score || x.at - y.at); if (!l.length) continue; const i = l.findIndex(s => s.by === k.me.id), tried = me && me.ev.has(b.g.id);
      if (i < 0 && !tried) { const mid = l[Math.floor(l.length / 2)].score; out.push({ g: b.g.id, href: b.href, t: `Try ${b.name}`, d: `${num(mid)} would put you mid-pack`, n: gain([...scores, mineAt(b.id, mid)], solves) }) }
      else if (i > 0) { const up = l[i - 1], goal = up.score + 1; out.push({ g: b.g.id, href: b.href, t: `Beat ${up.byName} at ${b.name}`, d: `${num(l[i].score)} is your best, ${num(up.score)} is theirs`, n: gain(scores.map(s => s === l[i] ? { ...s, score: goal } : s), solves) }) }
    }
    if (!me || !me.pz.length) out.push({ g: 'puzzle', href: '#puzzles', t: 'Solve a puzzle on your own', d: '24 pieces at a steady pace will do', n: gain(scores, [...solves, { puzzle: 'x', by: k.me.id, byName: k.me.name, pieces: 24, shape: 'jigsaw', rotate: false, help: 'hint', secs: Math.round(1.9 * 24 ** 1.3), at: Date.now() }]) });
    const seen = new Set(); return out.sort((a, b) => b.n - a.n).filter(t => t.n > 0 && !seen.has(t.g) && seen.add(t.g)).slice(0, 3);
  }
  /* a one-line scouting report */
  function report(p) {
    const best = [...p.ev.values()].sort((a, b) => b.v - a.v)[0], per = p.part.skill / Math.max(1, p.plays), n = p.first.length;
    if (p.tried <= 2) return best ? `Barely unpacked. Showed promise in ${best.b.g.name}.` : 'Here for the puzzles, and only the puzzles.';
    if (n >= 5) return `Holds ${n} first places and is running out of shelf space.`;
    if (p.plays >= 150) return `${num(p.plays)} games played. The dishes can wait.`;
    if (p.tried === EVENTS) return 'Has tried everything on the menu.';
    if (per > 5) return 'Hardly practices and it is a little annoying.';
    if (n) return `King of the hill in ${p.first[0]}.`;
    return best ? `Most dangerous in ${best.b.g.name}.` : 'Puzzle specialist.';
  }

  /* yesterday's standings, kept one per day, are what the arrows and the "on top since" line come from */
  const read = d => { try { return JSON.parse(d.list) } catch (e) { return [] } };
  const nice = id => new Date(id + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  function reign(snaps, id, day) { let since = ''; for (const s of snaps) { if (s.id >= day) continue; const l = read(s); if (!l.length || l[0].i !== id) break; since = s.id } return since }
  let cache = null, snaps = [];
  async function load(k) {
    const day = today(); if (cache && cache.day === day && Date.now() - cache.t < 60000) return cache;
    const p = past(day), [s, o] = await Promise.all([k.store.scores(['all', 'w' + monday(day), 'd' + day, ...p.weeks, ...p.days]), k.store.ranks(60).catch(e => { console.warn(e); return [] })]); snaps = o.sort((a, b) => b.id < a.id ? -1 : 1);
    const now = compute(s, k.solves, day), prev = snaps.find(x => x.id < day), old = prev ? read(prev) : []; for (const x of now.l) { const i = old.findIndex(q => q.i === x.id); x.was = i < 0 ? null : { rank: i + 1, r: old[i].r } }
    const list = JSON.stringify(now.l.slice(0, 60).map(x => ({ i: x.id, n: x.name, r: x.r }))), mine = snaps.find(x => x.id === day);
    if (now.l.length && (!mine || mine.list !== list)) { const doc = { id: day, at: Date.now(), list }; snaps = [doc, ...snaps.filter(x => x.id !== day)]; k.store.putRanks(day, { at: doc.at, list }).catch(e => console.warn(e)) }
    return cache = { ...now, day, t: Date.now(), scores: s, prev, old, lost: old.length && now.l.length && old[0].i !== now.l[0].id ? old[0] : null, since: now.l.length ? reign(snaps, now.l[0].id, day) : '' };
  }
  const PARTS = [['skill', 'Skill', 500], ['crowns', 'Crowns', 200], ['variety', 'Variety', 150], ['momentum', 'Momentum', 150]];
  const bar = p => `<span class="pbar" role="img" aria-label="${PARTS.map(([id, n]) => `${n} ${p.part[id]}`).join(', ')}">${PARTS.map(([id]) => `<i class="p-${id}" style="width:${p.part[id] / 10}%"></i>`).join('')}</span>`;
  const move = p => { if (!p.was) return ''; const d = p.was.rank - p.rank; return d ? `<span class="mv ${d > 0 ? 'up' : 'dn'}" aria-label="${d > 0 ? 'Up' : 'Down'} ${Math.abs(d)}">${d > 0 ? '▲' : '▼'}${Math.abs(d)}</span>` : '' };
  const change = p => { const d = p.was ? p.r - p.was.r : 0; return d ? `, ${d > 0 ? 'up' : 'down'} ${Math.abs(d)}` : '' };

  async function page(k) {
    const here = location.hash; if (!cache) k.view.innerHTML = '<h1>Power rankings</h1><p class="wait">Counting everything twice…</p>'; let c; try { c = await load(k) } catch (e) { console.error(e); if (location.hash === here) k.view.innerHTML = '<h1>Power rankings</h1><p class="lede">The rankings could not load. Check your connection and reload the page.</p>'; return } if (location.hash !== here) return;
    const e = k.esc, l = c.l, me = l.find(p => p.id === k.me.id), top = l[0], two = l[1]; if (!top) { k.view.innerHTML = '<h1>Power rankings</h1><p class="lede">Nobody has played yet, so the top spot is free. <a href="#games">Go take it.</a></p>'; return }
    const ahead = me && me.rank > 1 ? l[me.rank - 2] : null, tp = tips(k, c.scores, k.solves, c.day, me), t = tier(top.r), next = me && [...TIERS].reverse().find(x => x[0] > me.r);
    const cat = (name, sub, v, say) => { const m = l.filter(p => v(p) > 0).sort((a, b) => v(b) - v(a) || b.r - a.r).slice(0, 3); return m.length ? `<div><h3>${name}</h3><p class="lvl">${sub}</p><ol class="ranks">${m.map((p, i) => `<li${p.id === k.me.id ? ' class="me"' : ''}><i>${i + 1}</i><span>${e(p.name)}</span><b>${say(p)}</b></li>`).join('')}</ol></div>` : '' }, s = (n, w) => `${num(n)} ${w}${n === 1 ? '' : 's'}`;
    k.view.innerHTML = `<h1>Power rankings</h1><p class="lede">One number for bragging rights, out of 1,000. It counts solo games and solo puzzles: how good you are, how many top spots you hold, how much you try, and whether you keep showing up.</p>
    <section class="champ"><span class="crown" aria-hidden="true">👑</span><div><p>${c.lost ? `New champion! ${e(c.lost.n)} has been overthrown.` : c.since ? `On top since ${nice(c.since)}` : 'Top of the family'}</p><h2>${top === me ? 'You!' : e(top.name)}</h2><p>${two ? `${e(two === me ? 'You are' : two.name + ' is')} ${top.r === two.r ? 'dead even' : s(top.r - two.r, 'point') + ' behind'}.` : 'No challengers yet.'}</p></div><b class="big">${num(top.r)}<small>${t[1]}</small></b></section>
    <section class="mine"><h2>${me ? `You are number ${me.rank} of ${l.length}` : 'You are not on the board yet'}</h2>${me ? `<p>${num(me.r)} points${change(me)}. ${tier(me.r)[2]} ${tier(me.r)[1]}${next ? `, ${next[0] - me.r} away from ${next[1]}` : ''}.${ahead ? ` ${e(ahead.name)} is ${ahead.r === me.r ? 'dead even with you' : s(ahead.r - me.r, 'point') + ' ahead'}.` : ' Everybody is coming for you.'}</p><dl class="parts">${PARTS.map(([id, n, max]) => `<div><dt>${n}</dt><dd><span class="pbar"><i class="p-${id}" style="width:${me.part[id] / max * 100}%"></i></span></dd><dd>${me.part[id]} <small>of ${max}</small></dd></div>`).join('')}</dl>` : '<p>Play any solo game or finish a puzzle on your own, and you are in.</p>'}
    ${tp.length ? `<h3>Your quickest way up</h3><ul class="feed">${tp.map(x => `<li><div><b>${e(x.t)}</b><small>${e(x.d)}. Worth about ${s(x.n, 'point')}.</small></div><a class="btn" href="${x.href}">Play</a></li>`).join('')}</ul>` : ''}</section>
    <h2>The standings</h2><p class="pkey">${PARTS.map(([id, n]) => `<span><i class="p-${id}"></i>${n}</span>`).join('')}</p><div class="stand">${l.map(p => { const b = [...p.ev.values()].sort((x, y) => y.v - x.v).slice(0, 3); return `<details${p === me ? ' class="me"' : ''}><summary><i>${p.rank}</i><span class="nm"><b>${e(p.name)}</b> ${move(p)}<small>${tier(p.r)[2]} ${tier(p.r)[1]}</small></span>${bar(p)}<b class="pts">${num(p.r)}</b></summary><div><p>${e(report(p))}</p><p>${PARTS.map(([id, n, max]) => `${n} ${p.part[id]} of ${max}`).join(', ')}.${p.was ? ` ${p.r === p.was.r ? 'No change' : (p.r > p.was.r ? 'Up ' : 'Down ') + Math.abs(p.r - p.was.r)} since ${nice(c.prev.id)}.` : ''}</p>${b.length ? `<p>Best events: ${b.map(x => `${e(x.b.name)} (${num(x.s.score)}, ${x.place === 1 ? 'first' : x.place === 2 ? 'second' : x.place === 3 ? 'third' : x.place + 'th'} of ${x.of})`).join('; ')}.</p>` : ''}</div></details>` }).join('')}</div>
    <h2>Bragging rights</h2><div class="cols">${cat('Sharpshooter', 'Highest skill score', p => p.part.skill, p => p.part.skill)}${cat('Crown collector', 'Most first places right now', p => p.first.length, p => s(p.first.length, 'first'))}${cat('Hot this week', 'Most plays since Monday', p => p.week, p => s(p.week, 'play'))}${cat('Never sits down', 'Most games played, all time', p => p.plays, p => s(p.plays, 'game'))}${cat('Will try anything', `Different events played, out of ${EVENTS}`, p => p.tried, p => num(p.tried))}${cat('Puzzle pro', 'Pieces placed in solo puzzles', p => p.pieces, p => s(p.pieces, 'piece'))}</div>
    ${c.races.length ? `<h2>Ripe for a takeover</h2><p class="lede">The closest races for first place.</p><ul class="feed races">${c.races.slice(0, 5).map(r => `<li><div><b>${e(r.b.name)}</b><small>${r.gap ? `${e(r.a.byName)} leads ${e(r.z.byName)} by ${s(r.gap, 'point')}` : `${e(r.a.byName)} and ${e(r.z.byName)} are tied. ${e(r.a.byName)} got there first`}</small></div><a class="btn" href="${r.b.href}">Take it</a></li>`).join('')}</ul>` : ''}
    <details class="how"><summary>How the rating works</summary><div><p><b>Skill, up to 500.</b> Your best 8 events, each measured against the best score in the family. Hard levels count more than easy ones, and beating a crowd counts more than beating nobody. Puzzles are measured against a fair time for their size and settings. Up to 3 puzzles can count.</p><p><b>Crowns, up to 200.</b> First, second and third places you hold right now. Lose the spot, lose the points.</p><p><b>Variety, up to 150.</b> How many of the ${LIST.length} games you have tried, plus puzzles.</p><p><b>Momentum, up to 150.</b> How much you have played lately, plus daily challenges in the past week. It fades by half each week, so the champion cannot retire.</p><p><b>Titles:</b> ${[...TIERS].reverse().map(x => `${x[1]} ${x[0] || 'to start'}`).join(', ')}.</p><p>Puzzles solved together never count, so help each other all you like.</p></div></details>`;
  }
  /* front page: worked out the same way as the rankings page, so the two always agree. It shows the last saved
     standings for a moment while it counts, then swaps in today's numbers (counted at most once a minute,
     and again right after anyone here finishes a game or puzzle) */
  async function peek(k) { try { snaps = (await k.store.ranks(2)).sort((a, b) => b.id < a.id ? -1 : 1) } catch (e) { console.warn(e); snaps = [] } }
  let busy = null;
  function card(k) {
    if ((!cache || cache.day !== today() || Date.now() - cache.t > 60000) && !busy) busy = load(k).then(() => { const el = document.getElementById('rankCard'); if (el) el.outerHTML = card(k) }).catch(e => console.warn(e)).finally(() => { busy = null });
    const live = cache && cache.day === today() ? cache.l.map(x => ({ i: x.id, n: x.name, r: x.r })) : null;
    const l = live || (snaps[0] ? read(snaps[0]) : []), i = l.findIndex(p => p.i === k.me.id), row = (p, n) => `<li${p.i === k.me.id ? ' class="me"' : ''}><i>${n}</i><span>${k.esc(p.n)}</span><b>${num(p.r)}</b></li>`;
    return `<section class="place" id="rankCard"><h2>Power rankings</h2>${l.length ? `<ol class="ranks">${l.slice(0, 3).map((p, n) => row(p, n + 1)).join('')}${i > 2 ? row(l[i], i + 1) : ''}</ol><p style="margin:14px 0 0">${i === 0 ? 'You are on top. For now.' : i > 0 ? `You are ${num(l[i - 1].r - l[i].r)} behind ${k.esc(l[i - 1].n)}.` : 'You are not on the board yet.'} <a href="#rankings">See the rankings</a></p>` : '<p>Who is the best in the family? There is a number for that now.</p><p><a class="btn go" href="#rankings">See the rankings</a></p>'}</section>`;
  }
  return { compute, tier, past, today, BOARDS, puzzleValue, page, card, peek, stale() { cache = null }, clear() { cache = null; snaps = [] } };
})();
