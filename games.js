// The Games page: Round the Table for playing together, and solo games with family high scores.
// A score is kept per person, game and period: "all" (best ever), "w<Monday>" (this week), "d<day>" (daily challenge, one try).
window.Games = (() => {
  const RTT = 'https://roundthetable.github.io/', LIST = window.ARCADE, find = id => LIST.find(g => g.id === id), num = n => n.toLocaleString('en-US');
  /* the day turns over at midnight Central for everyone, so the daily challenge matches wherever people are */
  const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });
  function week() { const d = new Date(today() + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10) }
  const periods = () => ['all', 'w' + week(), 'd' + today()];
  const NAMES = ['All time', 'This week', 'Today\'s challenge'];
  const table = (k, game, i) => { const p = periods()[i]; return k.scores.filter(s => s.game === game && s.period === p).sort((a, b) => b.score - a.score || a.at - b.at) };
  const mine = (k, game, i) => table(k, game, i).find(s => s.by === k.me.id);

  /* a game can come in sizes, each with its own scores; the last one picked is remembered on this device */
  const picks = {}, lv = g => { if (!g.levels) return g; if (!(g.id in picks)) { let i = NaN; try { i = parseInt(localStorage.getItem('stuart-level-' + g.id)) } catch (e) {} picks[g.id] = g.levels[i] ? i : g.start } return g.levels[picks[g.id]] };
  const choose = (g, i) => { picks[g.id] = i; try { localStorage.setItem('stuart-level-' + g.id, i) } catch (e) {} };
  const title = (g, l = lv(g)) => g.levels ? `${g.name}, ${l.label}` : g.name;
  const sizes = (g, at) => g.levels ? `<div class="seg lvls" data-lv="${g.id}" role="group" aria-label="${g.levelAsk}">${g.levels.map((l, i) => `<button class="btn" data-i="${i}" aria-pressed="${i === at}" aria-label="${l.label}">${l.s || l.n}</button>`).join('')}</div>` : '';

  /* what a score was set on: the level, and whether hints were used. Scores from before hints were kept say nothing about them */
  const caps = s => s[0].toUpperCase() + s.slice(1), whose = id => LIST.find(g => g.id === id || (g.levels || []).some(l => l.id === id));
  const aid = s => { const g = whose(s.game); return g && g.help && Number.isInteger(s.help) ? s.help ? `${s.help} ${g.help[s.help === 1 ? 0 : 1]}` : g.help[2] || `no ${g.help[1]}` : '' };
  const about = l => l.label ? `<b>${caps(l.label)}</b>${l.more ? ': ' + l.more : ''}` : '';

  /* home page */
  function card(k) {
    const l = LIST.map(g => { if (!g.levels) return [g, table(k, g.id, 0)[0], g, 0]; const a = g.levels.map((x, i) => [g, table(k, x.id, 0)[0], x, i]).filter(x => x[1]); return a.sort((x, y) => (y[1].beatId === k.me.id) - (x[1].beatId === k.me.id) || y[1].at - x[1].at)[0] || [g, null, lv(g), g.levels.indexOf(lv(g))] }).sort((x, y) => { const f = ([, t]) => t ? (t.beatId === k.me.id && t.by !== k.me.id && Date.now() - t.beatAt < 7 * 864e5 ? 1e15 : 0) + t.at : 0; return f(y) - f(x) }).slice(0, 4);
    return `<section class="place"><h2>Games</h2><ul class="feed">${l.map(([g, t, x, i]) => { const beat = t && t.beat && Date.now() - t.beatAt < 7 * 864e5, me = beat && t.beatId === k.me.id && t.by !== k.me.id;
      return `<li><div><b>${title(g, x)}</b> ${t ? (me ? `<mark>You've been beaten!</mark> ` : '') + `${k.esc(t.byName)}${beat ? ` took the top spot from ${me ? 'you' : k.esc(t.beat)}` : ' has the high score'}<small>${num(t.score)} points${aid(t) ? ', ' + aid(t) : ''}, ${k.when(t.at)}</small>` : '<small>No scores yet. Easy pickings.</small>'}</div><a class="btn" href="#g-${g.id}${g.levels ? '-size-' + i : ''}">${me ? 'Win it back' : 'Play'}</a></li>` }).join('')}</ul><p style="margin:12px 0 0"><a href="#games">All ${LIST.length} games and high scores</a></p></section>`;
  }

  /* the Games page */
  let tab = 0;
  function page(k) {
    k.view.innerHTML = `<h1>Games</h1><p class="lede">Gather a crowd, or go it alone and chase the family high scores. Every solo game feeds the <a href="#rankings">power rankings</a>.</p>
    <section class="together"><div><h2>Play together</h2><p><b>Round the Table</b> has card games, dice, trivia and party games. Everyone plays on their own phone, tablet or laptop, and the game can go up on the TV.</p><p>One person taps <b>Host a game</b>. Everyone else taps <b>Join a game</b>. Friends who are not on the family list can play too.</p></div><a class="btn go" href="${RTT}" target="_blank" rel="noopener">Open Round the Table</a></section>
    <h2>Play solo</h2><p class="lede">Every score counts toward this week and all time. The daily challenge deals everyone the same game, and you get one try.</p>
    <div class="shelf solo">${LIST.map(g => { const q = lv(g), t = table(k, q.id, 0)[0], m = mine(k, q.id, 0), d = mine(k, q.id, 2); return `<article class="pz"><a href="#g-${g.id}"><canvas width="800" height="500" data-art="${g.id}" aria-hidden="true"></canvas><h3>${g.name}</h3></a><p>${g.blurb}</p>${g.levels ? `<p style="margin-bottom:0">${g.levelAsk}</p>${sizes(g, g.levels.indexOf(q))}` : ''}<p class="best">${g.levels ? `<small>${about(q)}</small><br>` : ''}${t ? `High score${g.levels ? ` on ${q.label}` : ''}: ${k.esc(t.byName)}, ${num(t.score)}${aid(t) ? ` <small>(${aid(t)})</small>` : ''}` : `No high score${g.levels ? ` on ${q.label}` : ''} yet`}${m ? `<br><small>Your best: ${num(m.score)}. Played ${num(m.plays)} ${m.plays === 1 ? 'time' : 'times'}</small>` : ''}</p><div class="seg"><a class="btn go" href="#g-${g.id}">Play</a>${d ? `<span class="btn done">Today: ${num(d.score)}</span>` : `<a class="btn" href="#g-${g.id}-daily">Daily challenge</a>`}</div></article>` }).join('')}</div>
    <section class="board" style="margin-top:48px"><h2>High scores</h2><div class="seg" id="gtab">${NAMES.map((n, i) => `<button class="btn" data-i="${i}" aria-pressed="${i === tab}">${n}</button>`).join('')}</div><div class="cols" id="gtop"></div></section>`;
    for (const c of k.view.querySelectorAll('[data-art]')) { const x = c.getContext('2d'); x.scale(2, 2); find(c.dataset.art).art(x) }
    const show = () => { k.$('gtop').innerHTML = LIST.map(g => `<div><h3>${g.name}</h3>${sizes(g, g.levels && g.levels.indexOf(lv(g)))}${g.levels ? `<p class="lvl">${about(lv(g))}</p>` : ''}${rows(k, table(k, lv(g).id, tab), 10) || `<p class="wait">${tab === 2 ? 'Nobody has tried it today.' : 'No scores yet.'}</p>`}${others(k, g)}</div>`).join('') }; show();
    for (const s of k.view.querySelectorAll('[data-lv]')) s.closest('.pz') && (s.onclick = e => pickSize(e)); k.$('gtop').onclick = e => pickSize(e);
    function pickSize(e) { const b = e.target.closest('[data-lv] button'); if (!b) return; const g = find(b.closest('[data-lv]').dataset.lv), inTop = !!b.closest('#gtop'); choose(g, +b.dataset.i); const y = scrollY; page(k); scrollTo(0, y); const f = (inTop ? k.$('gtop') : k.view.querySelector('.solo')).querySelector(`[data-lv="${g.id}"] [data-i="${b.dataset.i}"]`); if (f) f.focus({ preventScroll: true }) }
    k.$('gtab').onclick = e => { const b = e.target.closest('button'); if (!b) return; tab = +b.dataset.i; for (const x of k.$('gtab').children) x.setAttribute('aria-pressed', String(x === b)); show() };
    k.reload().then(ch => { if (ch && k.$('gtop')) page(k) });
  }
  /* who leads the sizes that are not showing */
  const others = (k, g) => { if (!g.levels) return ''; const l = g.levels.filter(x => x !== lv(g)).map(x => [x, table(k, x.id, tab)[0]]).filter(x => x[1]); return l.length ? `<p class="lvl">Leading elsewhere: ${l.map(([x, t]) => `${x.label}, ${k.esc(t.byName)} ${num(t.score)}`).join('; ')}</p>` : '' };
  const rows = (k, l, n) => l.length ? `<ol class="ranks">${l.slice(0, n).map((s, i) => `<li${s.by === k.me.id ? ' class="me"' : ''}><i>${i + 1}</i><span>${k.esc(s.byName)}${aid(s) ? ` <small>${aid(s)}</small>` : ''}</span><b>${num(s.score)}</b></li>`).join('')}</ol>` : '';

  /* sound: short made-up tones, off with one tap and remembered on this device */
  let AC = null, mute = false; try { mute = localStorage.getItem('stuart-mute') === '1' } catch (e) {}
  function tone(f, at, len, type, vol, to) { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02) }
  function wake() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state !== 'running') AC.resume() } catch (e) {} }
  function sfx(n, k = 1) { if (mute || !AC || AC.state !== 'running') return; const s = 2 ** (Math.min(k - 1, 8) / 6);
    ({ rim: () => { tone(420, 0, .16, 'square', .05, 390); tone(1130, 0, .12, 'triangle', .07) }, swish: () => { [523, 784, 1047].forEach((f, i) => tone(f, i * .05, .14, 'triangle', .1)) }, putt: () => tone(900, 0, .05, 'triangle', .16, 500), splash: () => { tone(500, 0, .3, 'sine', .13, 90); tone(260, .08, .25, 'triangle', .08, 70) }, pop: () => { tone(520 * s, 0, .13, 'triangle', .16, 780 * s); tone(780 * s, .05, .14, 'sine', .1) }, swap: () => tone(330, 0, .09, 'sine', .1, 440), no: () => tone(190, 0, .16, 'triangle', .14, 130), land: () => tone(120, 0, .07, 'sine', .12, 80), star: () => [660, 880, 1175].forEach((f, i) => tone(f, i * .05, .22, 'triangle', .11)), good: () => [523, 659, 784].forEach((f, i) => tone(f, i * .06, .16, 'triangle', .11)), bad: () => { tone(220, 0, .3, 'sawtooth', .07, 90) }, blink: () => tone(1250, 0, .08, 'sine', .07), dive: () => tone(300, 0, .16, 'sine', .1, 150), win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .1, .3, 'triangle', .13)), end: () => [440, 370, 330].forEach((f, i) => tone(f, i * .13, .24, 'triangle', .1)) }[n] || (() => {}))() }

  /* the cabinet: one screen that runs any of the games */
  const el = document.getElementById('arcade');
  el.innerHTML = `<header><button class="btn" id="aBack">Back to games</button><b id="aName"></b><div class="tools"><span id="aScore" role="status" aria-live="off">0</span><button class="btn" id="aMute" aria-pressed="true">Sound</button></div></header><main><canvas id="aCv" tabindex="0"></canvas><div class="overlay" id="aCard"></div></main>`;
  const $ = id => document.getElementById(id), cv = $('aCv'), ctx = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  let K = null, G = null, run = null, daily = false, day = '', score = 0, on = false, paused = false, parts = [], floats = [], beams = [], says = null, view = { s: 1, x: 0, y: 0, d: 1 }, last = 0, armed = 0, saved = true, mode = '';
  const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 };
  const seeded = s => { let a = hash(s); return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } };
  const api = seed => ({
    level: G.levels ? lv(G) : null,    rng: n => seeded(seed + n), sfx, add(n) { score += n; $('aScore').textContent = num(score) }, over: () => finish(),
    burst(x, y, col, n) { if (calm.matches) return; for (let i = 0; i < n && parts.length < 500; i++) { const a = Math.random() * 6.3, v = 40 + Math.random() * 170; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 1.5 + Math.random() * 3.5, t: 0, l: .35 + Math.random() * .4, col }) } },
    float(s, x, y, size, col = '#fff') { floats.push({ s, x: Math.max(40, Math.min(G.W - 40, x)), y, size, col, t: 0 }) }, beam(x, y) { beams.push({ x, y, t: 0 }) }, say(s) { says = { s, t: 0 } }
  });
  /* Practice: anyone, one round per game per day, saves nothing. Test: the owner and managers, as many as they like, also saves nothing. */
  const tester = () => K && K.me && (K.me.role === 'owner' || K.me.role === 'admin');
  const pkey = () => 'stuart-practice-' + (K.me.id || '') + '-' + G.id;
  const practiced = () => { try { return localStorage.getItem(pkey()) === today() } catch (e) { return false } };
  const canPractice = () => tester() || !practiced();
  function size() { if (!G || el.hidden) return; const b = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), s = Math.min((b.width - 12) / G.W, (b.height - 12) / G.H, 1.7); cv.width = Math.max(1, b.width * d); cv.height = Math.max(1, b.height * d); view = { s, x: (b.width - G.W * s) / 2, y: (b.height - G.H * s) / 2, d } }
  new ResizeObserver(size).observe(cv);
  function frame(ms) {
    if (el.hidden) { last = 0; return } requestAnimationFrame(frame); const dt = last ? Math.min(.05, (ms - last) / 1000) : 0; last = ms; if (!run) return; const go = !paused;
    if (go && on) run.update(dt); if (go) { for (const p of parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt } parts = parts.filter(p => p.t < p.l); for (const l of [floats, beams]) for (const f of l) f.t += dt; floats = floats.filter(f => f.t < .95); beams = beams.filter(f => f.t < .35); if (says && (says.t += dt) > 1.5) says = null }
    const { s, x, y, d } = view, c = ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(d * s, 0, 0, d * s, d * x, d * y); c.save(); c.beginPath(); c.roundRect ? c.roundRect(0, 0, G.W, G.H, 14) : c.rect(0, 0, G.W, G.H); c.clip(); run.draw(c, ms / 1000);
    for (const b of beams) { const a = 1 - b.t / .35; c.fillStyle = `rgba(255,255,255,${a * .75})`; const w = 26 * a + 4; c.fillRect(0, b.y - w / 2, G.W, w); c.fillRect(b.x - w / 2, 62, w, G.H) }
    for (const p of parts) { c.globalAlpha = 1 - p.t / p.l; c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.3); c.fill() } c.globalAlpha = 1; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const word = (t, px, py, z, col, a) => { c.globalAlpha = a; c.font = `800 ${z}px Park, sans-serif`; c.lineWidth = z / 6; c.strokeStyle = 'rgba(5,22,30,.75)'; c.strokeText(t, px, py); c.fillStyle = col; c.fillText(t, px, py); c.globalAlpha = 1 };
    for (const f of floats) word(f.s, f.x, f.y - f.t * 46, f.size * (f.t < .12 ? .6 + f.t * 4 : 1.08), f.col, Math.min(1, (0.95 - f.t) * 3)); if (says) word(says.s, G.W / 2, G.H * .45, 40, '#ffe27a', Math.min(1, (1.5 - says.t) * 3)); c.restore();
  }
  const pt = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left - view.x) / view.s, (e.clientY - b.top - view.y) / view.s] };
  cv.addEventListener('pointerdown', e => { wake(); if (on && !paused && run && e.isPrimary) { cv.setPointerCapture(e.pointerId); run.down(...pt(e)) } });
  cv.addEventListener('pointermove', e => { if (on && !paused && run && run.move && e.isPrimary) run.move(...pt(e)) });
  cv.addEventListener('pointerup', () => { if (run && run.up) run.up() });
  cv.addEventListener('pointercancel', () => { if (run && (run.cancel || run.up)) (run.cancel || run.up)() });
  addEventListener('keydown', e => { if (el.hidden || !on || paused || (e.repeat && !(G && G.hold)) || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('#arcade button')) return; if ([' ', 'Enter', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) || (G.typing && /^([a-z]|Backspace)$/i.test(e.key))) { e.preventDefault(); wake(); run.key(e.key) } });
  document.addEventListener('visibilitychange', () => { if (document.hidden && on && !paused && !el.hidden) { paused = true; dialog(`<h2>Paused</h2><p>Take a breath. ${G.name} will wait.</p><div class="row"><button class="btn go" id="aGo">Keep going</button></div>`); $('aGo').onclick = () => { paused = false; $('aCard').hidden = true; cv.focus({ preventScroll: true }) } } });
  const dialog = h => { $('aCard').innerHTML = `<div class="card">${h}</div>`; $('aCard').hidden = false; const b = $('aCard').querySelector('.go'); if (b) b.focus({ preventScroll: true }) };
  const sound = () => { $('aMute').setAttribute('aria-pressed', String(!mute)); $('aMute').textContent = mute ? 'Sound off' : 'Sound on' };
  $('aMute').onclick = () => { mute = !mute; try { localStorage.setItem('stuart-mute', mute ? '1' : '0') } catch (e) {} sound(); wake() };
  $('aBack').onclick = () => { if (on && daily && !armed) { armed = 1; K.toast('Leaving ends today\'s only try. Tap Back again to leave.'); setTimeout(() => { armed = 0 }, 5000); return } if (on && score > 0 && !mode) { on = false; save().catch(() => {}) } on = false; location.hash = 'games' };

  function fresh(seed) { parts = []; floats = []; beams = []; says = null; score = 0; paused = false; armed = 0; $('aScore').textContent = '0'; run = G.make(api(seed)) }
  function start(d, m = '') { wake(); mode = m; if (m === 'practice') { try { localStorage.setItem(pkey(), today()) } catch (e) {} } daily = m ? false : d; d = daily; day = today(); fresh(d ? lv(G).id + day : G.id + Math.random() + Date.now()); $('aName').innerHTML = G.name + (G.levels || d || m ? `<small>${[G.levels && caps(lv(G).label), d && (G.levels ? 'daily' : 'Daily challenge'), m && (m === 'test' ? 'Test, does not count' : 'Practice, does not count')].filter(Boolean).join(', ')}</small>` : ''); $('aCard').hidden = true; on = true; saved = false; cv.focus({ preventScroll: true }) }
  function intro(d) {
    const id = lv(G).id, done = mine(K, id, 2), l = table(K, id, d ? 2 : 0); d = d && !done;
    dialog(`<h2>${G.name}${d ? ': daily challenge' : ''}</h2>${G.levels ? `<h3>${G.levelAsk}</h3>${sizes(G, G.levels.indexOf(lv(G)))}<p>${about(lv(G))}</p>` : ''}<ul class="how">${G.how.map(h => `<li>${h}</li>`).join('')}</ul>${d ? '<p><b>Everyone gets this same game today. You get one try.</b> Your score also counts for this week and all time.</p>' : ''}${l.length ? `<h3>${d ? 'Today so far' : 'Scores to beat'}${G.levels ? ` on ${lv(G).label}` : ''}</h3>${rows(K, l, 5)}` : `<p>${d ? 'Nobody has tried it yet today.' : 'Nobody has a score yet. The top spot is yours for the taking.'}</p>`}${d ? '' : tester() ? '<p class="lvl">Test runs as many times as you like and saves nothing.</p>' : canPractice() ? '<p class="lvl">Practice is one free round a day for each game. It saves nothing.</p>' : '<p class="lvl">You used today\'s practice round for this game. Practice is back tomorrow.</p>'}<div class="row">${done ? '' : d ? '<button class="btn" id="aAlt">Regular game instead</button>' : '<button class="btn" id="aAlt">Daily challenge</button>'}${!d && canPractice() ? `<button class="btn" id="aPr">${tester() ? 'Test' : 'Practice'}</button>` : ''}<button class="btn go" id="aGo">${d ? 'Start my one try' : 'Play'}</button></div>`);
    const z = $('aCard').querySelector('.lvls'); if (z) z.onclick = e => { const b = e.target.closest('button'); if (b) { choose(G, +b.dataset.i); intro(d); $('aCard').querySelector(`[data-i="${b.dataset.i}"]`).focus({ preventScroll: true }) } };
    $('aGo').onclick = () => start(d); if ($('aPr')) $('aPr').onclick = () => start(false, tester() ? 'test' : 'practice'); if ($('aAlt')) $('aAlt').onclick = () => { if (d) start(false); else intro(true) };
  }
  async function save() {
    const id = lv(G).id, top = table(K, id, 0)[0], [a, w] = periods(), x = { game: id, score, ...(G.help && run && run.helped ? { help: Math.min(99, run.helped()) } : {}), periods: daily ? [a, w, 'd' + day] : [a, w] };
    if (top && top.by !== K.me.id && score > top.score) x.beat = { beat: top.byName, beatId: top.by, beatAt: Date.now() };
    await K.store.saveScore(x); saved = true; Ranks.stale(); await K.reload();
  }
  async function finish() {
    if (!on) return; on = false; const game = G, my = run, pts = score, was = daily, size = lv(G), top = table(K, size.id, 0)[0], old = mine(K, size.id, 0);
    if (mode) { const m = mode; saved = true; sfx('end'); await new Promise(r => setTimeout(r, 650)); if (run !== my || el.hidden) return;
      const again = m === 'test' ? '<button class="btn" id="aPr">Test again</button>' : '';
      dialog(`<h2>${num(pts)} points</h2>${game.levels ? `<p class="lvl">${about(size)}. ${m === 'test' ? 'Test' : 'Practice'}</p>` : ''}<p class="word">${m === 'test' ? 'Test round. Nothing was saved.' : 'Practice round. This one did not count.'}${top ? ` The record to beat is ${num(top.score)} by ${K.esc(top.byName)}.` : ''}</p>${my.after ? my.after() : ''}<div class="row"><a class="btn" href="#games">All games</a>${again}<button class="btn go" id="aGo">Play for real</button></div>`);
      $('aGo').onclick = () => start(false); if ($('aPr')) $('aPr').onclick = () => start(false, 'test'); return }
    const word = !pts ? 'We will not tell anyone.' : !top ? 'The first high score is yours!' : pts > top.score ? (top.by === K.me.id ? `You beat your own family record of ${num(top.score)}!` : `You took the top spot from ${K.esc(top.byName)}!`) : !old || pts > old.score ? `Your best yet! ${num(top.score - pts + 1)} more to catch ${K.esc(top.byName)}.` : `Your best is ${num(old.score)}. ${top.by === K.me.id ? 'You still hold the top spot.' : `${K.esc(top.byName)} leads with ${num(top.score)}.`}`;
    const won = pts > 0 && (!top || pts > top.score); sfx(won ? 'win' : 'end'); if (won) for (let i = 0; i < 6; i++) api('').burst(G.W * Math.random(), G.H * .3 * Math.random() + 60, ['#f3c65f', '#ffffff', '#e2452e'][i % 3], 26);
    await new Promise(r => setTimeout(r, 650)); if (run !== my || el.hidden && !pts) return;
    const aided = my.helped ? aid({ game: size.id, help: my.helped() }) : '', set = `${game.levels ? about(size) : ''}${was ? `${game.levels ? '. ' : ''}Daily challenge` : ''}${aided ? `${game.levels || was ? '. ' : ''}${caps(aided)}` : ''}`;
    const draw = note => { if (run !== my || el.hidden) return; const i = was ? 2 : 0, l = table(K, size.id, i); dialog(`<h2>${num(pts)} points</h2>${set ? `<p class="lvl">${set}</p>` : ''}<p class="word">${word}</p>${note}${my.after ? my.after() : ''}${l.length ? `<h3>${NAMES[i]}${game.levels ? `, ${size.label}` : ''}</h3>${rows(K, l, 5)}` : ''}<div class="row">${pts ? '<button class="btn" id="aBrag">Brag about it</button>' : ''}<a class="btn" href="#games">All games</a><button class="btn go" id="aGo">Play again</button></div>`); $('aGo').onclick = () => start(false);
      if ($('aBrag')) $('aBrag').onclick = () => K.brag(`I scored ${num(pts)} in ${title(game, size)}${aided ? ` (${aided})` : ''}${was ? ' on today\'s challenge' : ''}. Who thinks they can beat that?`); if ($('aRetry')) $('aRetry').onclick = attempt };
    async function attempt() { if (!pts && !was) return draw(''); draw('<p>Saving your score…</p>'); try { await save(); draw('') } catch (e) { console.error(e); draw('<p class="bad">Your score could not be saved. <button class="btn" id="aRetry">Try again</button></p>') } }
    await attempt();
  }
  async function play(k, h) {
    const [, id, d, at] = h.split('-'), g = find(id); if (!g) { location.hash = 'games'; return } if (d === 'size' && g.levels && g.levels[at]) choose(g, +at);
    if (g.load) { try { k.toast('Opening the game…'); await g.load(); document.getElementById('toast').hidden = true } catch (e) { console.error(e); k.toast('The game could not load. Check your connection.'); if (location.hash.slice(1) === h) location.hash = 'games'; return } if (location.hash.slice(1) !== h) return }
    K = k; G = g; on = false; daily = false; mode = ''; el.style.background = `linear-gradient(${g.bg[0]},${g.bg[1]})`; el.hidden = false; k.$('site').hidden = true; $('aName').textContent = g.name; sound(); size(); fresh('look'); if (g.id === 'tackle') for (let i = 0; i < 90; i++) run.update(1 / 60); parts = []; floats = []; score = 0; $('aScore').textContent = '0'; last = 0; requestAnimationFrame(frame); intro(d === 'daily') }
  function close() { if (el.hidden) return; on = false; run = null; el.hidden = true; $('aCard').hidden = true; document.getElementById('site').hidden = false }
  if (window.STUART_TESTING) window.GX = { score: n => api('').add(n), finish, state: () => ({ on, paused, score, daily, mode }), tick: n => { for (let i = 0; i < n && run && on; i++) run.update(1 / 60) } };
  return { card, page, play, close, periods, busy: () => on && score > 0 && !mode };
})();
