// Word Search, in three sizes. It follows the same pattern as the games in arcade.js.
{
  const text = (c, s, x, y, size, col, o = {}) => { c.font = `${o.w || 800} ${size}px Park, sans-serif`; c.textAlign = o.a || 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y) };
  const box = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h) }, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  /* add a theme by adding a line: a title and 14 or more single words of 3 to 10 letters */
  const THEMES = Object.entries({
    'At the Lake': 'dock loon boat canoe wave sand beach swim sunset island anchor paddle kayak shore cabin pontoon lily fish raft breeze',
    'Gone Fishing': 'bait hook lure bobber walleye perch pike bass net reel rod line minnow worm tackle sinker crappie muskie cast catch',
    'Up North': 'moose pine birch cabin wolf bear eagle trail lodge sauna plaid timber beaver rice hotdish canoe loon maple forest',
    'Winter': 'snow ice sled skate mitten scarf icicle shovel boots cocoa frost blizzard igloo ski parka snowman flurry freeze drift cold',
    'Christmas': 'tree star angel santa sleigh reindeer gift bow carol candle cookie wreath holly elf ribbon stocking bells tinsel ornament joy',
    'Around the Campfire': 'tent smore flame spark log story lantern blanket ember guitar stars smoke marshmallow match stick song night owl hike',
    'Birds': 'robin loon eagle heron duck goose owl hawk finch wren crow jay swan pelican cardinal sparrow grouse osprey oriole gull',
    'Animals': 'deer moose bear fox otter beaver rabbit wolf mouse turtle frog skunk badger raccoon squirrel bat mink toad porcupine lynx',
    'Breakfast': 'eggs bacon toast waffle pancake syrup butter coffee juice cereal muffin bagel jam sausage oatmeal donut milk omelet fruit honey',
    'On the Grill': 'burger corn steak ribs kabob brat bun ketchup mustard onion pickle chicken salmon tongs sauce smoke relish charcoal apron plate',
    'Dessert': 'pie cake cookie fudge brownie candy sundae tart pudding sprinkles cherry caramel cobbler donut smore taffy cupcake toffee cone mint',
    'Game Night': 'cards dice chess puzzle trivia spades hearts rummy checkers bingo board token score winner cribbage domino marble joker deal bluff',
    'Up in the Air': 'plane drone pilot wing cloud runway tower hangar jet glider propeller flight rudder altitude kite balloon takeoff landing sky map',
    'Sports': 'hockey golf soccer tennis baseball skiing bowling puck ball bat glove goal putter racket coach team referee jersey hoop swim',
    'In the Garden': 'tomato carrot bean pea corn seed shovel hose rake flower bee squash pepper lettuce worm sunflower weed sprout rose potato',
    'Weather': 'rain snow wind cloud thunder sunny fog hail storm rainbow lightning breeze sleet humid frost tornado drizzle warm cold mist',
    'Music': 'piano guitar drum violin flute trumpet banjo song choir melody rhythm note singer band fiddle tuba harp chord concert stage',
    'Road Trip': 'map car gas snack music motel highway bridge detour luggage camera window bingo radio sign exit cooler driver van tunnel'
  }).map(([n, l]) => ({ n, l: l.split(' ') }));
  const DIRS = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]], COL = ['#e2552f', '#2f8f7a', '#2f7fd0', '#c2861b', '#7b55c7', '#c2497f', '#4d8f2f', '#a3562b'];
  /* letters that must not turn up by chance, written with the alphabet flipped (a is z) */
  const NOT = 'ufxp hsrg xfmg yrgxs mrt hvc zhh grg xlxp wrxp krhh kllk gdzg hofg uzt izkv xfn dsliv klim zihv yfgg'.split(' ').map(w => [...w].map(ch => String.fromCharCode(219 - ch.charCodeAt(0))).join(''));
  const SZ = 384, GX = 8, GY = 58;
  function sheet(c, h) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2b6d63'); g.addColorStop(1, '#17453f'); c.fillStyle = g; c.fillRect(0, 0, 400, h) }
  function pill(c, x0, y0, x1, y1, r, col, a) { c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = r * 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 + .01, y1); c.stroke(); c.restore() }
  const search = {
    id: 'search', name: 'Word Search', blurb: 'Find the hidden words before the bonus runs out.', W: 400, H: 600, bg: ['#2b6d63', '#17453f'],
    levels: [{ id: 'searcheasy', label: 'easy', s: 'Easy', more: '6 words, across and down', n: 8, words: 6, dirs: 2, max: 6, par: 120 }, { id: 'searchmedium', label: 'medium', s: 'Medium', more: '9 words, with diagonals', n: 10, words: 9, dirs: 4, max: 8, par: 240 }, { id: 'searchhard', label: 'hard', s: 'Hard', more: '12 words, every direction', n: 12, words: 12, dirs: 8, max: 10, par: 420 }], start: 0, levelAsk: 'How hard?', help: ['hint', 'hints'],
    how: ['Drag across a word from one end to the other. You can also tap its first letter, then its last.', 'Easy words go across and down. Medium adds diagonals. Hard goes every way, even backwards.', 'There is no time limit, but the faster you finish, the bigger the bonus. Each hint takes 50 off it.'],
    make(api) {
      const L = api.level, n = L.n, rng = api.rng('search'), theme = THEMES[Math.floor(rng() * THEMES.length)], S = SZ / n; let grid, spots, t = 0, a = null, z = null, down = false, moved = false, hints = 0, found = [], cur = null, tip = null, ended = false, bad = null;
      const mixUp = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1));[l[i], l[j]] = [l[j], l[i]] } return l };
      const at = (r, c, d, i) => [r + DIRS[d][0] * i, c + DIRS[d][1] * i], ok = (r, c) => r >= 0 && c >= 0 && r < n && c < n;
      function lay() {
        grid = [...Array(n)].map(() => Array(n).fill('')); spots = [];
        const pool = mixUp(theme.l.filter(w => w.length <= L.max && w.length > 2)), words = []; for (const w of pool) if (words.length < L.words && !words.some(x => x.includes(w) || w.includes(x))) words.push(w); words.sort((x, y) => y.length - x.length);
        for (const w of words) { let done = false; for (let k = 0; k < 400 && !done; k++) { const d = Math.floor(rng() * L.dirs), r = Math.floor(rng() * n), c = Math.floor(rng() * n), end = at(r, c, d, w.length - 1); if (!ok(...end) || [...w].some((ch, i) => { const [y, x] = at(r, c, d, i); return grid[y][x] && grid[y][x] !== ch })) continue; [...w].forEach((ch, i) => { const [y, x] = at(r, c, d, i); grid[y][x] = ch }); spots.push({ w, r, c, d, end }); done = true } if (!done) return false }
        const fixed = grid.map(l => l.map(Boolean)), abc = 'eeeaaaiioourrttnnsslldhcmpgbfywkv'; const fill = () => grid.forEach((l, r) => l.forEach((_, c) => { if (!fixed[r][c]) l[c] = abc[Math.floor(rng() * abc.length)] })); fill();
        const lines = () => { const out = []; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) for (const d of [0, 1, 2, 3]) { const [pr, pc] = at(r, c, d, -1); if (ok(pr, pc)) continue; let s = ''; for (let i = 0; ; i++) { const [y, x] = at(r, c, d, i); if (!ok(y, x)) break; s += grid[y][x] } out.push(s, [...s].reverse().join('')) } return out };
        for (let k = 0; k < 60; k++) { const all = lines(), count = w => { let q = 0; for (const s of all) for (let i = s.indexOf(w); i >= 0; i = s.indexOf(w, i + 1)) q++; return q }; if (NOT.every(w => count(w) <= words.filter(x => x.includes(w)).length) && words.every(w => count(w) === ([...w].reverse().join('') === w ? 2 : 1))) return true; fill() } return false;
      }
      while (!lay()); const list = spots.map(s => s.w).sort(), mid = (r, c) => [GX + (c + .5) * S, GY + (r + .5) * S];
      const cell = (x, y) => { const c = Math.floor((x - GX) / S), r = Math.floor((y - GY) / S); return ok(r, c) ? [r, c] : null };
      /* the straight line nearest to where the finger is */
      function snap(from, x, y) { const [mx, my] = mid(...from), dx = x - mx, dy = y - my; if (Math.hypot(dx, dy) < S * .5) return from; const k = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)), dc = Math.round(Math.cos(k * Math.PI / 4)), dr = Math.round(Math.sin(k * Math.PI / 4)); let len = Math.round((dx * dc + dy * dr) / (S * (dc && dr ? 2 : 1))); while (len > 0 && !ok(from[0] + dr * len, from[1] + dc * len)) len--; return [from[0] + dr * len, from[1] + dc * len] }
      function read(p, q) { const len = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])), dr = Math.sign(q[0] - p[0]), dc = Math.sign(q[1] - p[1]); let s = ''; for (let i = 0; i <= len; i++) s += grid[p[0] + dr * i][p[1] + dc * i]; return s }
      function check(p, q) {
        const s = read(p, q), w = [s, [...s].reverse().join('')].find(x => list.includes(x)); if (!w || found.some(f => f.w === w)) { if (s.length > 1) { bad = { p, q, t: 0 }; api.sfx('no') } return }
        found.push({ w, p, q, col: COL[found.length % COL.length], t: 0 }); if (tip && tip.w === w) tip = null; const pts = w.length * 10; api.add(pts); const [x0, y0] = mid(...p), [x1, y1] = mid(...q); api.float('+' + pts, (x0 + x1) / 2, (y0 + y1) / 2, 28, '#ffe27a'); for (let i = 0; i < 5; i++) api.burst(x0 + (x1 - x0) * i / 4, y0 + (y1 - y0) * i / 4, COL[(found.length - 1) % COL.length], 3); api.sfx('pop', found.length);
        if (found.length === list.length) { ended = true; const b = bonus(); api.add(b); api.say(`All found! +${b}`); api.sfx('win'); setTimeout(() => api.over(), 900) }
      }
      const bonus = () => 100 + Math.max(0, Math.round((L.par - t) * 3) - hints * 50), clock = () => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
      function hint() { if (ended) return; const s = tip ? null : spots.find(q => !found.some(f => f.w === q.w)); if (!s) return; hints++; tip = { w: s.w, r: s.r, c: s.c }; api.sfx('blink'); api.float('-50 bonus', 340, 70, 20, '#ffb4a3') }
      if (window.STUART_TESTING) window.TS = { get: () => ({ theme: theme.n, list, spots, n, found: found.map(f => f.w), grid: grid.map(l => l.join('')), t, a }), THEMES, mid };
      return {
        update(dt) { if (!ended) t += dt; for (const f of found) f.t += dt; if (bad && (bad.t += dt) > .35) bad = null },
        draw(c, now) {
          sheet(c, 600); text(c, theme.n, 12, 29, 21, '#fff', { a: 'left' }); text(c, clock(), 268, 29, 20, '#d4efe6', { w: 700 }); c.fillStyle = tip ? 'rgba(255,255,255,.12)' : '#c7402a'; box(c, 316, 9, 76, 38, 10); c.fill(); text(c, 'Hint', 354, 29, 18, '#fff', { w: 700 });
          c.fillStyle = '#fbf6e9'; box(c, GX - 3, GY - 3, SZ + 6, SZ + 6, 12); c.fill(); const R = S * .38;
          for (const f of found) { const [x0, y0] = mid(...f.p), [x1, y1] = mid(...f.q), k = clamp(f.t / .2, 0, 1); pill(c, x0, y0, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, R, f.col, .38) }
          if (bad) { const [x0, y0] = mid(...bad.p), [x1, y1] = mid(...bad.q); pill(c, x0, y0, x1, y1, R, '#888', .4 * (1 - bad.t / .35)) } if (a && z) { const [x0, y0] = mid(...a), [x1, y1] = mid(...z); pill(c, x0, y0, x1, y1, R, '#f0b429', .65) }
          if (tip) { const [x, y] = mid(tip.r, tip.c); c.strokeStyle = '#c7402a'; c.lineWidth = 3.5; c.beginPath(); c.arc(x, y, S * (.42 + .05 * Math.sin(now * 6)), 0, 7); c.stroke() } if (cur) { const [x, y] = mid(...cur); c.strokeStyle = '#123f3a'; c.lineWidth = 3; box(c, x - S / 2 + 2, y - S / 2 + 2, S - 4, S - 4, 6); c.stroke() }
          for (let r = 0; r < n; r++) for (let q = 0; q < n; q++) { const [x, y] = mid(r, q); text(c, grid[r][q].toUpperCase(), x, y + S * .03, S * .56, '#1c2f2c', { w: 700 }) }
          const rows = Math.ceil(list.length / 3), lh = Math.min(34, 136 / rows), fs = Math.min(19, lh * .68); list.forEach((w, i) => { const x = 14 + i % 3 * 129, y = 470 + lh * .4 + Math.floor(i / 3) * lh, f = found.find(q => q.w === w); text(c, w.toUpperCase(), x, y, fs, f ? 'rgba(212,239,230,.6)' : tip && tip.w === w ? '#ffe27a' : '#fff', { a: 'left', w: 700 }); if (f) { c.strokeStyle = 'rgba(212,239,230,.8)'; c.lineWidth = 2; const m = c.measureText(w.toUpperCase()).width; c.beginPath(); c.moveTo(x - 2, y); c.lineTo(x + m + 2, y); c.stroke() } });
        },
        down(x, y) { if (ended) return; cur = null; if (y < 52 && x > 308) return hint(); const p = cell(x, y); if (!p) { a = z = null; return } down = true; moved = false; if (a && !(a[0] === p[0] && a[1] === p[1])) { const q = snap(a, x, y); if (q[0] === p[0] && q[1] === p[1]) { check(a, q); a = z = null; down = false; return } } a = z = p; api.sfx('land') },
        move(x, y) { if (!down || !a) return; const q = snap(a, x, y); if (q[0] !== a[0] || q[1] !== a[1]) moved = true; z = q }, up() { if (!down) return; down = false; if (moved && a && z) { if (a[0] !== z[0] || a[1] !== z[1]) check(a, z); a = z = null } }, cancel() { down = false; a = z = null },
        key(k) { if (ended) return; const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[k]; if (!cur) { cur = [0, 0]; return } if (d) { cur = [clamp(cur[0] + d[0], 0, n - 1), clamp(cur[1] + d[1], 0, n - 1)]; if (a) z = snap(a, ...mid(...cur)) } else if (a) { check(a, z); a = z = null } else a = z = cur.slice() },
        helped: () => hints,
        after: () => `<p>${ended ? `You found all ${list.length} words in ${clock()}` : `You found ${found.length} of ${list.length} words`}${hints ? `, with ${hints} ${hints === 1 ? 'hint' : 'hints'}` : ''}. Theme: ${theme.n}.</p>`
      };
    },
    art(c) { sheet(c, 250); c.fillStyle = '#fbf6e9'; box(c, 14, 12, 372, 226, 12); c.fill(); const G = ['BRLOONTE', 'ACANOEWI', 'DOCKSMLR', 'EUFISHAN', 'LPINETKO'], X = q => 46 + q * 44, Y = r => 38 + r * 43; pill(c, X(2), Y(0), X(5), Y(0), 17, COL[0], .4); pill(c, X(1), Y(1), X(5), Y(1), 17, COL[1], .4); pill(c, X(0), Y(2), X(3), Y(2), 17, COL[2], .4); pill(c, X(2), Y(3), X(5), Y(3), 17, '#f0b429', .6); G.forEach((l, r) => [...l].forEach((ch, q) => text(c, ch, X(q), Y(r) + 1, 27, '#1c2f2c', { w: 700 }))) }
  };
  window.ARCADE.push(search);
}
