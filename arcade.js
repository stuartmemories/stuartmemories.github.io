// The solo games: Tackle Box (match three), Firefly Count and Loon Dive.
// Each game draws on a canvas with its own fixed size (W x H) and is run by the shell in games.js.
// Everything random comes from api.rng, so the daily challenge is the same for everyone.
window.ARCADE = (() => {
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = t => 1 - (1 - t) ** 3;
  const text = (c, s, x, y, size, col, o = {}) => { c.font = `${o.w || 800} ${size}px Park, sans-serif`; c.textAlign = o.a || 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y) };
  const box = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h) };

  /* ---------- Tackle Box ---------- */
  const TILES = ['#d9402b', '#2f9e5b', '#f0b429', '#2f7fd0', '#ee7d22', '#7b55c7', '#d4508a'], S = 50, N = 8, TOP = 62;
  let art3 = null;
  function tiles() {
    if (art3) return art3;
    return art3 = TILES.map((col, t) => {
      const k = document.createElement('canvas'); k.width = k.height = 150; const c = k.getContext('2d'); c.scale(3, 3);
      const g = c.createLinearGradient(0, 3, 0, 47); g.addColorStop(0, col); g.addColorStop(1, shade(col, -.32));
      c.fillStyle = shade(col, -.5); box(c, 3, 4.5, 44, 43, 12); c.fill(); c.fillStyle = g; box(c, 3, 2.5, 44, 43, 12); c.fill();
      c.fillStyle = 'rgba(255,255,255,.24)'; box(c, 6, 4.5, 38, 15, 9); c.fill();
      c.translate(25, 24); c.fillStyle = '#fff'; c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.lineJoin = c.lineCap = 'round'; c.beginPath();
      if (t === 0) { c.arc(0, 2, 11, 0, TAU); c.fill(); c.fillStyle = '#8f1f10'; c.beginPath(); c.arc(0, 2, 11, Math.PI, TAU); c.fill(); c.fillStyle = '#fff'; c.fillRect(-1.5, -15, 3, 7); c.fillRect(-11, .5, 22, 3) }
      if (t === 1) { for (const [y, w] of [[-14, 8], [-7, 11], [0, 14]]) { c.moveTo(0, y); c.lineTo(w, y + 11); c.lineTo(-w, y + 11); c.closePath() } c.fill(); c.fillRect(-2, 10, 4, 5) }
      if (t === 2) { c.arc(0, 0, 7.5, 0, TAU); c.fill(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; c.beginPath(); c.moveTo(Math.cos(a) * 11, Math.sin(a) * 11); c.lineTo(Math.cos(a) * 15, Math.sin(a) * 15); c.stroke() } }
      if (t === 3) { c.ellipse(-2, 0, 12, 7.5, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(7, 0); c.lineTo(16, -8); c.lineTo(16, 8); c.closePath(); c.fill(); c.fillStyle = '#174a80'; c.beginPath(); c.arc(-8, -1.5, 2, 0, TAU); c.fill() }
      if (t === 4) { c.moveTo(0, -15); c.bezierCurveTo(4, -7, 12, -3, 11, 5); c.bezierCurveTo(10, 13, -10, 13, -11, 5); c.bezierCurveTo(-11, 0, -7, -2, -6, -7); c.bezierCurveTo(-3, -5, -1, -8, 0, -15); c.fill(); c.fillStyle = '#c4500d'; c.beginPath(); c.ellipse(0, 6, 4, 5, 0, 0, TAU); c.fill() }
      if (t === 5) { c.arc(0, 0, 13, .35 * Math.PI, 1.65 * Math.PI); c.bezierCurveTo(-3, -6, -3, 6, 5.9, 11.6); c.fill() }
      if (t === 6) { c.lineWidth = 6.5; c.moveTo(-14, 8); c.bezierCurveTo(-10, -6, -3, -6, -1, 2); c.bezierCurveTo(1, 10, 8, 10, 10, -3); c.stroke(); c.beginPath(); c.arc(10.5, -4.5, 4.6, 0, TAU); c.fill(); c.lineWidth = 1.6; c.strokeStyle = '#a3306a'; for (const [x, y] of [[-10.5, 1], [-6, -2.5], [3, 6], [7, 4]]) { c.beginPath(); c.moveTo(x - 2, y - 2); c.lineTo(x + 2, y + 2); c.stroke() } c.fillStyle = '#5c1238'; c.beginPath(); c.arc(11.8, -5.6, 1.3, 0, TAU); c.fill() } // worm (Hard only)
      return k });
  }
  function shade(h, k) { const n = parseInt(h.slice(1), 16), f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})` }
  function drawTile(c, p, x, y, k = 1, a = 1, now = 0) {
    c.save(); c.globalAlpha = a; c.translate(x + S / 2, y + S / 2); c.scale(k, k);
    if (p.star) { c.save(); c.rotate(now * .8); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 21 : 27, q = i * TAU / 16; c.lineTo(Math.cos(q) * r, Math.sin(q) * r) } c.fill(); c.restore() }
    c.drawImage(tiles()[p.t], -S / 2, -S / 2, S, S); if (p.star) { c.strokeStyle = '#fff'; c.lineWidth = 3; box(c, -21, -21.5, 42, 42, 11); c.stroke() } c.restore();
  }
  const tackle = {
    id: 'tackle', name: 'Tackle Box', blurb: 'Swap neighbors to line up three or more. Big chains, big scores.', W: 400, H: 470, bg: ['#1b5a68', '#0c2f3a'],
    // Medium keeps the game's original id, so the high scores set before levels existed stay as the Medium scores.
    levels: [{ id: 'tackleeasy', label: 'easy', s: 'Easy', more: '5 kinds of tiles, 30 moves, quick hints', kinds: 5, moves: 30, hint: 4 }, { id: 'tackle', label: 'medium', s: 'Medium', more: '6 kinds of tiles, 25 moves', kinds: 6, moves: 25, hint: 7 }, { id: 'tacklehard', label: 'hard', s: 'Hard', more: '7 kinds of tiles (the worm joins in), 20 moves, no hints', kinds: 7, moves: 20, hint: 0 }], start: 1, levelAsk: 'How hard?',
    how: ['Drag a tile, or tap two side by side, to swap them. Line up 3 or more of the same.', 'Four in a row makes a star tile. Match it to clear its whole row and column.', 'Five in a row gives you 2 extra moves.'],
    make(api) {
      const L = api.level || { kinds: 6, moves: 25, hint: 7 };
      const rng = api.rng('board'), cols = [...Array(N)].map((_, i) => api.rng('col' + i)), pick = r => Math.floor(r() * L.kinds);
      const g = [...Array(N)].map(() => Array(N)); let moves = L.moves, phase = 'idle', t = 0, sel = null, from = null, sw = null, chain = 0, gone = [], idle = 0, cursor = null, last = null, ended = false;
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { let k; do k = pick(rng); while ((c > 1 && g[r][c - 1].t === k && g[r][c - 2].t === k) || (r > 1 && g[r - 1][c].t === k && g[r - 2][c].t === k)); g[r][c] = { t: k, dy: -(N - r) * 14 - 260, v: 0 } }
      phase = 'fall';
      const runs = () => { const out = []; for (const flip of [0, 1]) for (let a = 0; a < N; a++) { let s = 0; for (let b = 1; b <= N; b++) { const at = i => flip ? g[i][a] : g[a][i]; if (b < N && at(b).t === at(s).t) continue; if (b - s > 2) out.push([...Array(b - s)].map((_, i) => flip ? [s + i, a] : [a, s + i])); s = b } } return out };
      const swap = (a, b) => { const x = g[a[0]][a[1]]; g[a[0]][a[1]] = g[b[0]][b[1]]; g[b[0]][b[1]] = x };
      const hint = () => { for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) for (const [dr, dc] of [[0, 1], [1, 0]]) { const a = [r, c], b = [r + dr, c + dc]; if (b[0] >= N || b[1] >= N) continue; swap(a, b); const ok = runs().length; swap(a, b); if (ok) return [a, b] } return null };
      const same = (a, b) => a && b && a[0] === b[0] && a[1] === b[1], near = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;
      function attempt(a, b) { sel = null; from = null; last = b; swap(a, b); const ok = runs().length > 0; sw = { a, b, ok }; phase = 'swap'; t = 0; chain = 0; idle = 0; if (ok) { moves--; api.sfx('swap') } else { api.sfx('no') } }
      function clear() {
        const rs = runs(); if (!rs.length) { phase = 'idle'; idle = 0; if (moves <= 0) { ended = true; api.over() } else if (!hint()) { api.say('No moves left. Shuffling!'); const f = g.flat().map(p => p.t); do { for (let i = f.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1));[f[i], f[j]] = [f[j], f[i]] } g.flat().forEach((p, i) => { p.t = f[i] }) } while (runs().length || !hint()); g.flat().forEach(p => { p.dy = -300 }); phase = 'fall' } return }
        chain++; const set = new Map(), make = [], add = (r, c) => { const k = r * N + c; if (set.has(k)) return; set.set(k, [r, c]); if (g[r][c].star) { api.sfx('star'); for (let i = 0; i < N; i++) { add(r, i); add(i, c) } api.beam(c * S + S / 2, TOP + r * S + S / 2) } };
        for (const run of rs) { for (const [r, c] of run) add(r, c); if (run.length > 3) { make.push([run.find(x => sw && (same(x, sw.a) || same(x, sw.b))) || run[run.length >> 1], g[run[0][0]][run[0][1]].t]); if (run.length > 4) { moves += 2; api.say('+2 moves!') } } }
        const pts = set.size * 10 * chain; api.add(pts); gone = [...set.values()]; let x = 0, y = 0; for (const [r, c] of gone) { x += c; y += r; api.burst(c * S + S / 2, TOP + r * S + S / 2, TILES[g[r][c].t], 5) }
        api.float('+' + pts, x / gone.length * S + S / 2, TOP + y / gone.length * S + S / 2, chain > 1 ? 34 : 26); if (chain > 2) api.say(`Chain of ${chain}!`); api.sfx('pop', chain);
        const keep = new Set(); for (const [[r, c], k] of make) { g[r][c] = { t: k, star: true, dy: 0, v: 0, born: 1 }; keep.add(r * N + c) } gone = gone.filter(([r, c]) => !keep.has(r * N + c)); sw = null; phase = 'clear'; t = 0;
      }
      function drop() { for (const [r, c] of gone) g[r][c] = null; for (let c = 0; c < N; c++) { let w = N - 1; for (let r = N - 1; r >= 0; r--) if (g[r][c]) { const p = g[r][c]; g[r][c] = null; p.dy -= (w - r) * S; g[w--][c] = p } const miss = w + 1; for (; w >= 0; w--) g[w][c] = { t: pick(cols[c]), dy: -miss * S - 6, v: 0 } } gone = []; phase = 'fall' }
      const cell = (x, y) => { const c = Math.floor(x / S), r = Math.floor((y - TOP) / S); return r >= 0 && r < N && c >= 0 && c < N ? [r, c] : null };
      if (window.STUART_TESTING) window.T3 = { hint, attempt, get: () => ({ moves, phase }) };
      return {
        update(dt) { t += dt; idle += dt;
          if (phase === 'swap' && t > .16) { if (sw.ok) clear(); else if (!sw.back) { swap(sw.a, sw.b); sw.back = true; t = 0 } else { sw = null; phase = 'idle' } }
          else if (phase === 'clear' && t > .24) drop();
          else if (phase === 'fall') { let busy = false; for (const p of g.flat()) if (p.dy < 0) { p.v += 2600 * dt; p.dy += p.v * dt; if (p.dy >= 0) { p.dy = 0; p.v = 0 } else busy = true } if (!busy) { api.sfx('land'); clear() } } },
        draw(c, now) {
          text(c, String(Math.max(0, moves)), 20, 24, 30, moves < 6 ? '#ffb4a3' : '#fff', { a: 'left' }); text(c, moves === 1 ? 'move left' : 'moves left', 20, 48, 15, '#cfe3de', { a: 'left', w: 600 });
          c.save(); box(c, 0, TOP, 400, 400, 14); c.clip(); for (let r = 0; r < N; r++) for (let q = 0; q < N; q++) { c.fillStyle = (r + q) % 2 ? 'rgba(3,22,30,.5)' : 'rgba(3,22,30,.36)'; c.fillRect(q * S, TOP + r * S, S, S) }
          const h = phase === 'idle' && L.hint && idle > L.hint && !ended ? hint() : null, dying = new Set(gone.map(([r, q]) => r * N + q));
          for (let r = 0; r < N; r++) for (let q = 0; q < N; q++) { const p = g[r][q]; if (!p) continue; let x = q * S, y = TOP + r * S + p.dy, k = 1, a = 1;
            if (phase === 'swap' && sw) { const f = 1 - ease(clamp(t / .16, 0, 1)); if (same([r, q], sw.a)) { x += (sw.b[1] - q) * S * f; y += (sw.b[0] - r) * S * f } if (same([r, q], sw.b)) { x += (sw.a[1] - q) * S * f; y += (sw.a[0] - r) * S * f } }
            if (phase === 'clear' && dying.has(r * N + q)) { const f = clamp(t / .24, 0, 1); k = f < .3 ? 1 + f * .5 : (1 - f) * 1.6; a = 1 - f * f }
            if (same([r, q], sel)) k = 1 + Math.sin(now * 9) * .06; if (h && (same([r, q], h[0]) || same([r, q], h[1]))) k = 1 + Math.max(0, Math.sin(now * 7)) * .1; drawTile(c, p, x, y, k, a, now) }
          for (const s of [sel, cursor]) if (s) { c.strokeStyle = s === sel ? '#fff' : '#f3c65f'; c.lineWidth = 3; box(c, s[1] * S + 2, TOP + s[0] * S + 2, S - 4, S - 4, 12); c.stroke() } c.restore() },
        down(x, y) { if (phase !== 'idle' || ended) return; const p = cell(x, y); cursor = null; if (!p) { sel = null; return } if (sel && near(sel, p)) return attempt(sel, p); from = { p, x, y, was: same(sel, p) }; sel = p },
        move(x, y) { if (!from || phase !== 'idle') return; const dx = x - from.x, dy = y - from.y; if (Math.hypot(dx, dy) < 20) return; const b = Math.abs(dx) > Math.abs(dy) ? [from.p[0], from.p[1] + Math.sign(dx)] : [from.p[0] + Math.sign(dy), from.p[1]]; const a = from.p; from = null; if (b[0] >= 0 && b[1] >= 0 && b[0] < N && b[1] < N) attempt(a, b) },
        up() { if (from && from.was) sel = null; from = null },
        key(k) { const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[k]; if (phase !== 'idle' || ended) return; if (d) { const q = cursor || [3, 3], b = [clamp(q[0] + d[0], 0, 7), clamp(q[1] + d[1], 0, 7)]; if (sel && cursor && !same(b, sel) && near(sel, b)) { attempt(sel, b); cursor = b } else cursor = cursor ? b : q } else if (k === ' ' || k === 'Enter') { if (!cursor) cursor = [3, 3]; else sel = same(sel, cursor) ? null : cursor } }
      };
    },
    art(c) { const rows = ['01234501', '34150223', '52001134', '13425540', '40312205']; c.fillStyle = '#0f3a47'; c.fillRect(0, 0, 400, 250); rows.forEach((r, i) => [...r].forEach((t, q) => drawTile(c, { t: +t, star: i === 2 && q === 3 }, q * S, i * S, 1, 1, .2))) }
  };

  /* ---------- Firefly Count ---------- */
  const NX = 400, SKY = 400;
  function night(c, h, now) {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b1533'); g.addColorStop(.7, '#1d3560'); g.addColorStop(1, '#0a1d33'); c.fillStyle = g; c.fillRect(0, 0, NX, h);
    c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 26; i++) c.fillRect((i * 97) % 400, (i * 53) % 230, 1.4, 1.4);
    c.fillStyle = '#081426'; c.beginPath(); c.moveTo(0, h); for (let i = 0; i <= 40; i++) { const b = h - 26 - (i * 37 % 17); c.lineTo(i * 10, i % 2 ? b - 14 - (i * 29 % 13) : b) } c.lineTo(400, h); c.fill();
  }
  function fly(c, x, y, a, ring) { c.save(); c.globalAlpha = a; if (ring) { c.strokeStyle = '#8fd0ff'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 8, 0, TAU); c.stroke() } else { const g = c.createRadialGradient(x, y, 1, x, y, 20); g.addColorStop(0, 'rgba(255,226,110,.75)'); g.addColorStop(1, 'rgba(255,206,60,0)'); c.fillStyle = g; c.fillRect(x - 20, y - 20, 40, 40); c.fillStyle = '#fff3b8'; c.beginPath(); c.arc(x, y, 6.5, 0, TAU); c.fill() } c.restore() }
  const firefly = {
    id: 'firefly', name: 'Firefly Count', blurb: 'Fireflies light up for a blink. How many did you see?', W: 400, H: 560, bg: ['#0b1533', '#081426'],
    // Medium keeps the game's original id, so the high scores set before levels existed stay as the Medium scores.
    levels: [{ id: 'fireflyeasy', label: 'easy', s: 'Easy', more: 'fewer fireflies that glow longer; blue rings from round 11', base: 1, grow: .6, cap: 30, ring: 11, s0: 1.6, ds: .05, smin: .6 }, { id: 'firefly', label: 'medium', s: 'Medium', more: 'the classic game; blue rings from round 7', base: 2, grow: .9, cap: 40, ring: 7, s0: 1.15, ds: .055, smin: .35 }, { id: 'fireflyhard', label: 'hard', s: 'Hard', more: 'more fireflies, quicker blinks; blue rings from round 4', base: 3, grow: 1.1, cap: 46, ring: 4, s0: .95, ds: .06, smin: .25 }], start: 1, levelAsk: 'How hard?',
    how: ['Fireflies glow for a moment, then go dark. Tap how many you saw.', 'Every round has more of them, for less time. A quick answer earns a bonus.', 'Later on, blue rings show up too. Count only the gold fireflies. Three misses and you are done.'],
    make(api) {
      const L = api.level || { base: 2, grow: .9, cap: 40, ring: 7, s0: 1.15, ds: .055, smin: .35 };
      const rng = api.rng('flies'); let round = 0, lives = 3, phase = '', t = 0, dots = [], n = 0, opts = [], picked = -1, focus = -1, show = 1;
      function next() { round++; n = Math.min(L.cap, L.base + Math.floor(round * L.grow) + Math.floor(rng() * (3 + round / 3))); const extra = round >= L.ring ? Math.min(14, Math.floor(rng() * 4) + Math.floor(round / 3)) : 0; dots = []; let gap = 36;
        while (dots.length < n + extra) { let ok = false; for (let i = 0; i < 60 && !ok; i++) { const x = 28 + rng() * 344, y = 70 + rng() * 262; if (dots.every(d => Math.hypot(d.x - x, d.y - y) > gap)) { dots.push({ x, y, ring: dots.length >= n }); ok = true } } if (!ok) gap *= .92 }
        const lo = Math.max(1, n - Math.floor(rng() * 4)); opts = [0, 1, 2, 3].map(i => lo + i); show = Math.max(L.smin, L.s0 - round * L.ds); picked = -1; focus = -1; phase = 'ready'; t = 0 }
      function answer(i) { if (phase !== 'ask') return; picked = i; const right = opts[i] === n; if (right) { const pts = n * 10 + Math.round(Math.max(0, 1 - t / 5) * 50); api.add(pts); api.float('+' + pts, 200, 210, 40); api.sfx('good'); for (const d of dots) if (!d.ring) api.burst(d.x, d.y, '#ffe27a', 2) } else { lives--; api.sfx('bad') } phase = 'result'; t = 0 }
      next(); if (window.STUART_TESTING) window.TF = { get: () => ({ phase, n, opts, round, lives, shown: dots.filter(d => !d.ring).length }), answer };
      const at = i => [14 + i * 95, 448, 87, 88];
      return {
        update(dt) { t += dt; if (phase === 'ready' && t > (round === 1 || round === L.ring ? 1.7 : .95)) { phase = 'show'; t = 0; api.sfx('blink') } else if (phase === 'show' && t > show) { phase = 'ask'; t = 0 } else if (phase === 'result' && t > (picked >= 0 && opts[picked] === n ? .95 : 1.9)) { if (lives <= 0) { phase = 'end'; api.over() } else next() } },
        draw(c, now) {
          night(c, SKY + 20, now); text(c, 'Round ' + round, 16, 24, 20, '#fff', { a: 'left' }); for (let i = 0; i < 3; i++) fly(c, 330 + i * 26, 24, i < lives ? 1 : .15);
          if (phase === 'ready') { text(c, round === L.ring ? 'New trick!' : 'Watch closely', 200, 180, 34, '#fff'); if (round >= L.ring) text(c, 'Count the gold ones, not the blue rings', 200, 220, 19, '#bfe2ff', { w: 600 }) }
          if (phase === 'show') { const a = clamp(t / .07, 0, 1) * clamp((show - t) / .07, 0, 1); for (const d of dots) fly(c, d.x, d.y, a, d.ring) }
          if (phase === 'ask') { text(c, dots.some(d => d.ring) ? 'How many gold ones?' : 'How many?', 200, 190, 36, '#fff'); c.fillStyle = 'rgba(255,255,255,.15)'; box(c, 100, 226, 200, 8, 4); c.fill(); c.fillStyle = '#ffd95e'; box(c, 100, 226, 200 * Math.max(0, 1 - t / 5), 8, 4); c.fill() }
          if (phase === 'result' || phase === 'end') { const ok = opts[picked] === n; for (const d of dots) fly(c, d.x, d.y, d.ring ? .5 : 1, d.ring); if (!ok) { c.fillStyle = 'rgba(8,20,38,.9)'; box(c, 90, 180, 220, 56, 14); c.fill(); text(c, `There were ${n}`, 200, 209, 28, '#fff') } }
          for (let i = 0; i < 4; i++) { const [x, y, w, h] = at(i), live = phase === 'ask', res = phase === 'result' || phase === 'end'; c.globalAlpha = live || res ? 1 : .35; c.fillStyle = res && opts[i] === n ? '#2f9e5b' : res && i === picked ? '#b8321f' : '#28497c'; box(c, x, y, w, h, 14); c.fill(); if (focus === i && live) { c.strokeStyle = '#f3c65f'; c.lineWidth = 4; c.stroke() } if (live || res) text(c, String(opts[i]), x + w / 2, y + h / 2 + 2, 36, '#fff'); c.globalAlpha = 1 } },
        down(x, y) { for (let i = 0; i < 4; i++) { const [a, b, w, h] = at(i); if (x >= a - 4 && x <= a + w + 4 && y >= b - 10 && y <= b + h + 20) return answer(i) } },
        key(k) { if (phase !== 'ask') return; if (k === 'ArrowLeft' || k === 'ArrowRight') focus = focus < 0 ? 0 : clamp(focus + (k === 'ArrowRight' ? 1 : -1), 0, 3); else if ((k === 'Enter' || k === ' ') && focus >= 0) answer(focus) }
      };
    },
    art(c) { night(c, 250); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647, d = []; while (d.length < 11) { const x = 30 + r() * 340, y = 25 + r() * 160; if (d.every(q => Math.hypot(q[0] - x, q[1] - y) > 44)) d.push([x, y]) } d.forEach(([x, y], i) => fly(c, x, y, 1, i > 8)) }
  };

  /* ---------- Loon Dive ---------- */
  const SURF = 74, BED = 566, LX = 112;
  function water(c, h, off, now) {
    const s = c.createLinearGradient(0, 0, 0, SURF); s.addColorStop(0, '#9fd3ea'); s.addColorStop(1, '#e4f3f5'); c.fillStyle = s; c.fillRect(0, 0, 400, SURF);
    c.fillStyle = '#2c6b57'; c.beginPath(); c.moveTo(0, SURF); for (let i = -1; i < 24; i++) { const o = off * .08, k = i + Math.floor(o / 20), x = i * 20 - o % 20; c.lineTo(x, SURF - 6); c.lineTo(x + 10, SURF - 20 - ((k * 37 % 17) + 17) % 17); c.lineTo(x + 20, SURF - 6) } c.lineTo(400, SURF); c.fill();
    const g = c.createLinearGradient(0, SURF, 0, h); g.addColorStop(0, '#3fa7b0'); g.addColorStop(.45, '#1c6f86'); g.addColorStop(1, '#0c3550'); c.fillStyle = g; c.fillRect(0, SURF, 400, h - SURF);
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const x = i * 110 - (off * .2) % 110; c.fillStyle = `rgba(160,235,235,${.05 + .03 * Math.sin(now + i * 2)})`; c.beginPath(); c.moveTo(x, SURF); c.lineTo(x + 40, SURF); c.lineTo(x - 50, h); c.lineTo(x - 130, h); c.fill() } c.restore();
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= 400; x += 8) c.lineTo(x, SURF + Math.sin((x + off) * .045 + now * 2) * 2.5); c.stroke();
  }
  function bed(c, off, h) { c.fillStyle = '#c9ab70'; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= 400; x += 10) c.lineTo(x, BED + Math.sin((x + off) * .03) * 4); c.lineTo(400, h); c.fill(); c.fillStyle = '#a98b53'; for (let i = 0; i < 12; i++) { const x = ((i * 71 - off) % 460 + 460) % 460 - 30; c.beginPath(); c.ellipse(x, BED + 16 + i * 7 % 12, 7, 3, 0, 0, TAU); c.fill() } }
  function gate(c, x, top, bot, now) {
    for (const px of [x + 3, x + 31]) { const g = c.createLinearGradient(px, 0, px + 22, 0); g.addColorStop(0, '#7a5230'); g.addColorStop(.4, '#a9774a'); g.addColorStop(1, '#5a3a20'); c.fillStyle = g; box(c, px, SURF - 22, 22, top - SURF + 22 - (px > x + 9 ? 12 : 0), [3, 3, 9, 9]); c.fill() } c.fillStyle = '#c08d5a'; box(c, x - 8, SURF - 30, 72, 11, 3); c.fill();
    c.fillStyle = '#5b9a4b'; box(c, x + 3, top - 34, 22, 12, 4); c.fill();
    const g = c.createLinearGradient(0, bot, 0, BED); g.addColorStop(0, '#8b97a0'); g.addColorStop(1, '#4b5963'); c.fillStyle = g; box(c, x, bot, 56, BED - bot + 10, [22, 16, 0, 0]); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; box(c, x + 8, bot + 6, 22, 10, 6); c.fill(); c.fillStyle = 'rgba(0,0,0,.13)'; box(c, x + 6, bot + 40, 44, 7, 4); c.fill(); box(c, x + 14, bot + 86, 36, 7, 4); c.fill();
    c.strokeStyle = '#4fae5e'; c.lineWidth = 5; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const q = x + 10 + i * 17, sway = Math.sin(now * 2 + x * .02 + i) * 6; c.beginPath(); c.moveTo(q, bot + 5); c.quadraticCurveTo(q + sway, bot - 5, q + sway * 1.3, bot - 12); c.stroke() }
  }
  function fish(c, x, y, now) { c.save(); c.translate(x, y + Math.sin(now * 4 + x * .01) * 2); c.fillStyle = '#ffb63d'; c.beginPath(); c.ellipse(0, 0, 11, 6.5, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(8, 0); c.lineTo(18, -7); c.lineTo(18, 7); c.fill(); c.fillStyle = '#3b2400'; c.beginPath(); c.arc(-6, -1.5, 1.7, 0, TAU); c.fill(); c.restore() }
  function loon(c, x, y, rot, now, k = 1) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); const kick = Math.sin(now * 14) * 5;
    c.strokeStyle = '#2b3338'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-18, 6); c.lineTo(-29, 8 + kick); c.stroke();
    c.fillStyle = '#f4f7f5'; c.beginPath(); c.ellipse(-2, 4, 23, 10, 0, 0, TAU); c.fill(); c.fillStyle = '#14191c'; c.beginPath(); c.ellipse(-4, -1, 23, 9.5, 0, Math.PI, TAU); c.lineTo(17, 3); c.quadraticCurveTo(0, 8, -27, 0); c.fill();
    c.fillStyle = '#fff'; for (let i = 0; i < 9; i++) c.fillRect(-19 + (i % 5) * 7 + (i > 4 ? 3 : 0), i > 4 ? -1.5 : -6, 3, 2.4);
    c.strokeStyle = '#14191c'; c.lineWidth = 11; c.beginPath(); c.moveTo(13, 0); c.lineTo(23, -5); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(14 + i * 3.4, -5 - i * 1.4); c.lineTo(16 + i * 3.4, 3 - i * 1.4); c.stroke() }
    c.fillStyle = '#14191c'; c.beginPath(); c.ellipse(28, -7, 9, 7.5, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(35, -10); c.lineTo(50, -5.5); c.lineTo(35, -3); c.fill(); c.fillStyle = '#ff4a2e'; c.beginPath(); c.arc(31, -9, 2.4, 0, TAU); c.fill(); c.restore();
  }
  const loonDive = {
    id: 'loon', name: 'Loon Dive', blurb: 'Tap to dive under the dock and over the rocks. One bump ends it.', W: 400, H: 600, bg: ['#9fd3ea', '#a98b53'],
    levels: [{ id: 'looneasy', label: 'easy', s: 'Easy', more: 'slower swimming and bigger gaps', g0: 215, gd: 1.5, gmin: 160, space: 250, v0: 110, vg: 1.6, vmax: 195 }, { id: 'loon', label: 'medium', s: 'Medium', more: 'the classic dive', g0: 190, gd: 2, gmin: 132, space: 225, v0: 132, vg: 2.2, vmax: 235 }, { id: 'loonhard', label: 'hard', s: 'Hard', more: 'faster, tighter gaps, docks closer together', g0: 172, gd: 2.2, gmin: 118, space: 210, v0: 150, vg: 2.6, vmax: 270 }], start: 1, levelAsk: 'How hard?',
    how: ['A loon always floats back up. Tap, click or press the space bar to push it down.', 'Swim through the gaps between the docks and the rocks: 10 points each. Fish are worth 5.', 'It keeps getting faster. One bump and the dive is over.'],
    make(api) {
      const L = api.level || { g0: 190, gd: 2, gmin: 132, space: 225, v0: 132, vg: 2.2, vmax: 235 };
      const rng = api.rng('lake'); let y = SURF + 2, vy = 0, off = 0, on = false, dead = 0, t = 0, mid = 280, count = 0, acc = 0, bub = 0; const gates = [], food = [];
      function spawn() { const x = (gates.length ? gates[gates.length - 1].x : 330) + L.space, i = count++, gap = Math.max(L.gmin, L.g0 - i * L.gd); mid = clamp(mid + (rng() * 2 - 1) * 175, 175, 465); gates.push({ x, top: mid - gap / 2, bot: mid + gap / 2, done: false }); const fr = rng(), fy = rng(); if (fr < .6) food.push({ x: x + 28 + 112, y: 130 + fy * 370 }) }
      for (let i = 0; i < 4; i++) spawn(); if (window.STUART_TESTING) window.TL = { get: () => ({ y, vy, dead, on, off, gates, count }), push: () => push() };
      function push() { if (dead) return; if (!on) on = true; vy = 285; api.sfx('dive'); api.burst(LX - 20, y, '#d8f6f8', 3) }
      function hit() { if (dead) return; dead = .001; api.sfx('bad'); api.burst(LX, y, '#ffffff', 22); vy = -60 }
      function step(dt) {
        if (dead) { dead += dt; y += (SURF + 4 - y) * dt * 1.6; if (dead > 1.1 && dead < 50) { dead = 99; api.over() } return }
        if (!on) { y = SURF + 2 + Math.sin(t * 2.4) * 3; return }
        const sp = Math.min(L.vmax, L.v0 + count * L.vg); off += sp * dt; vy = Math.max(-265, vy - 820 * dt); y += vy * dt; if (y < SURF + 2) { y = SURF + 2; vy = Math.max(0, vy) } if (y > BED - 10) return hit();
        for (const q of gates) { q.x -= sp * dt; const dx = LX + 6; if (dx + 26 > q.x && dx - 24 < q.x + 56 && (y - 9 < q.top || y + 10 > q.bot)) return hit(); if (!q.done && q.x + 56 < LX - 20) { q.done = true; api.add(10); api.float('+10', LX + 30, y - 34, 24); api.sfx('good', 1) } }
        for (const f of food) { f.x -= sp * dt; if (!f.ate && Math.abs(f.x - LX - 14) < 34 && Math.abs(f.y - y) < 24) { f.ate = true; api.add(5); api.float('+5', f.x, f.y - 14, 22, '#ffe0a0'); api.sfx('pop', 3) } }
        while (gates[0].x < -90) { gates.shift(); spawn() } while (food[0] && (food[0].x < -40 || food[0].ate)) food.shift(); bub += dt; if (bub > .35) { bub = 0; api.burst(LX + 40, y - 6, '#d8f6f8', 1) }
      }
      return {
        update(dt) { t += dt; acc += dt; while (acc >= 1 / 120) { step(1 / 120); acc -= 1 / 120 } },
        draw(c, now) { water(c, 600, off, t); for (const f of food) if (!f.ate) fish(c, f.x, f.y, t); for (const q of gates) if (q.x < 420) gate(c, q.x, q.top, q.bot, t); bed(c, off, 600); loon(c, LX, y, dead ? Math.min(Math.PI, dead * 4) : clamp(vy / 520, -.5, .55), dead ? 0 : t, 1.05); if (!on) { c.fillStyle = 'rgba(8,40,56,.82)'; box(c, 60, 250, 280, 64, 16); c.fill(); text(c, 'Tap to dive', 200, 283, 32, '#fff') } },
        down() { push() }, key(k) { if (k === ' ' || k === 'ArrowDown' || k === 'Enter') push() }
      };
    },
    art(c) { c.save(); c.translate(0, -30); water(c, 600, 30, 1); c.restore(); c.save(); c.translate(0, -30); gate(c, 262, 128, 226, 1); fish(c, 216, 176, 1); c.restore(); loon(c, 120, 138, .18, 1, 1.7) }
  };
  return [tackle, firefly, loonDive];
})();
