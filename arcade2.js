// Two more solo games: Dock Stacker and Word Lake. They follow the same pattern as the games in arcade.js.
{
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const text = (c, s, x, y, size, col, o = {}) => { c.font = `${o.w || 800} ${size}px Park, sans-serif`; c.textAlign = o.a || 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y) };
  const box = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h) };

  /* ---------- Dock Stacker ---------- */
  const H = 24, KX = .84, KY = .46, BASE = 130, SKY = [[['#ffd9a0', '#f7efe0'], 0], [['#7cc4e8', '#d8eef5'], 12], [['#4b7fc4', '#f3b98a'], 26], [['#1b2a5c', '#7a4f86'], 40], [['#070d24', '#16305a'], 56]];
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), blend = (a, b, t) => { a = rgb(a); b = rgb(b); return `rgb(${a.map((v, i) => Math.round(mix(v, b[i], t)))})` };
  const sky = n => { let i = 0; while (i < SKY.length - 2 && n > SKY[i + 1][1]) i++; const t = clamp((n - SKY[i][1]) / (SKY[i + 1][1] - SKY[i][1]), 0, 1); return [0, 1].map(j => blend(SKY[i][0][j], SKY[i + 1][0][j], t)) };
  const WOODS = [['#d9a066', '#b87a42', '#8f5a2c'], ['#c98d55', '#a86d3a', '#7f4e26'], ['#e0b07a', '#c08a50', '#976236'], ['#b98a63', '#976a45', '#6f4a2e']];
  /* a plank deck: x, z are its center on the lake, w, d its size, y how high its bottom sits */
  function deck(c, p, cy, a = 1) {
    const P = (x, z, y) => [200 + (x - z) * KX, cy + (x + z) * KY - y], x0 = p.x - p.w / 2, x1 = p.x + p.w / 2, z0 = p.z - p.d / 2, z1 = p.z + p.d / 2, col = WOODS[p.k % 4], quad = (q, f) => { c.beginPath(); q.forEach((v, i) => i ? c.lineTo(...v) : c.moveTo(...v)); c.closePath(); c.fillStyle = f; c.fill() };
    c.save(); c.globalAlpha = a; if (p.rot) { const m = P(p.x, p.z, p.y); c.translate(...m); c.rotate(p.rot); c.translate(-m[0], -m[1]) }
    quad([P(x0, z1, p.y), P(x1, z1, p.y), P(x1, z1, p.y + H), P(x0, z1, p.y + H)], col[1]); quad([P(x1, z0, p.y), P(x1, z1, p.y), P(x1, z1, p.y + H), P(x1, z0, p.y + H)], col[2]); quad([P(x0, z0, p.y + H), P(x1, z0, p.y + H), P(x1, z1, p.y + H), P(x0, z1, p.y + H)], col[0]);
    c.strokeStyle = 'rgba(70,38,12,.35)'; c.lineWidth = 1.2; const y = p.y + H; c.beginPath(); if (p.k % 2) for (let x = Math.ceil((x0 + 1) / 22) * 22; x < x1 - 1; x += 22) { c.moveTo(...P(x, z0, y)); c.lineTo(...P(x, z1, y)); c.lineTo(...P(x, z1, p.y)) } else for (let z = Math.ceil((z0 + 1) / 22) * 22; z < z1 - 1; z += 22) { c.moveTo(...P(x0, z, y)); c.lineTo(...P(x1, z, y)); c.lineTo(...P(x1, z, p.y)) } c.stroke();
    c.strokeStyle = 'rgba(255,240,215,.55)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(...P(x0, z1, y)); c.lineTo(...P(x1, z1, y)); c.lineTo(...P(x1, z0, y)); c.stroke(); c.restore();
  }
  function scene(c, h, n, lake, now) {
    const [a, b] = sky(n), g = c.createLinearGradient(0, 0, 0, Math.min(h, Math.max(lake, h * .7))); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, 400, h);
    if (n > 30) { const s = clamp((n - 30) / 20, 0, 1); for (let i = 0; i < 60; i++) { c.globalAlpha = s * (.4 + .6 * Math.abs(Math.sin(now * .8 + i))); c.fillStyle = '#fff'; c.fillRect(i * 83 % 400, i * 47 % h, 1.8, 1.8) } c.globalAlpha = 1 }
    if (n > 44) { const s = clamp((n - 44) / 12, 0, 1); for (let j = 0; j < 3; j++) { const q = c.createLinearGradient(0, 60 + j * 40, 0, 230 + j * 40); q.addColorStop(0, 'rgba(90,255,190,0)'); q.addColorStop(.6, `rgba(${j ? 90 : 160},255,${190 - j * 40},${.2 * s})`); q.addColorStop(1, 'rgba(90,255,190,0)'); c.fillStyle = q; c.beginPath(); for (let x = 0; x <= 400; x += 20) c.lineTo(x, 60 + j * 40 + Math.sin(x * .015 + now * .4 + j) * 26); for (let x = 400; x >= 0; x -= 20) c.lineTo(x, 230 + j * 40 + Math.sin(x * .012 + now * .3 + j) * 26); c.fill() } }
    for (let i = 0; i < 5; i++) { const y = ((i * 170 + 60 + n * 9) % 900) - 100; if (n > 34) break; c.fillStyle = 'rgba(255,255,255,.5)'; const x = (i * 137 + now * 5) % 520 - 60; for (const [dx, dy, r] of [[0, 0, 17], [20, -7, 21], [42, 0, 16]]) { c.beginPath(); c.arc(x + dx, y + dy, r, 0, TAU); c.fill() } }
    if (lake < h) { c.fillStyle = '#2c6b57'; c.beginPath(); c.moveTo(0, lake); for (let i = 0; i < 21; i++) { c.lineTo(i * 20 + 10, lake - 16 - i * 37 % 19); c.lineTo(i * 20 + 20, lake - 5) } c.lineTo(400, lake); c.fill(); const q = c.createLinearGradient(0, lake, 0, lake + 260); q.addColorStop(0, '#4bb0b3'); q.addColorStop(1, '#155468'); c.fillStyle = q; c.fillRect(0, lake, 400, h - lake); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 2; for (let i = 0; i < 16; i++) { const y = lake + 14 + i * 17, x = (i * 97 + Math.sin(now + i) * 10) % 400; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 26 + i * 2, y); c.stroke() } }
  }
  const stacker = {
    id: 'stacker', name: 'Dock Stacker', blurb: 'Drop each deck on the last one. Miss the edge and it gets sawed off.', W: 400, H: 600, bg: ['#7cc4e8', '#155468'],
    // Medium keeps the game's original id, so the high scores set before levels existed stay as the Medium scores.
    levels: [{ id: 'stackereasy', label: 'easy', s: 'Easy', more: 'slower decks, roomier perfect drops', v0: 100, vg: 3, vmax: 250, perfect: 7 }, { id: 'stacker', label: 'medium', s: 'Medium', more: 'the classic stack', v0: 135, vg: 4.2, vmax: 330, perfect: 4.5 }, { id: 'stackerhard', label: 'hard', s: 'Hard', more: 'faster decks, perfect drops must be spot on', v0: 165, vg: 5.2, vmax: 400, perfect: 3.5 }], start: 1, levelAsk: 'How hard?',
    how: ['A deck slides back and forth. Tap, click or press the space bar to drop it.', 'Whatever hangs over the edge falls in the lake, so the next deck is smaller. Each deck is worth 10.', 'Line it up perfectly for a bonus. Three perfect drops in a row and it starts growing back.'],
    make(api) {
      const L = api.level || { v0: 135, vg: 4.2, vmax: 330, perfect: 4.5 };
      const rng = api.rng('dock'), done = [{ x: 0, z: 0, w: BASE, d: BASE, y: 0, k: 0 }]; let cur = null, t = 0, dir = 1, streak = 0, cam = 0, bits = [], over = 0, acc = 0, glow = 0;
      const top = () => done[done.length - 1];
      function next() { const b = top(), n = done.length, ax = n % 2 ? 'x' : 'z', side = rng() < .5 ? -1 : 1; cur = { x: b.x, z: b.z, w: b.w, d: b.d, y: n * H, k: n, ax, v: Math.min(L.vmax, L.v0 + n * L.vg) * (.9 + rng() * .2) }; cur[ax] = b[ax] + side * 175; dir = -side }
      next();
      function drop() {
        if (over || !cur) return; const b = top(), ax = cur.ax, s = ax === 'x' ? 'w' : 'd', off = cur[ax] - b[ax], left = b[s] - Math.abs(off), at = () => [200 + (cur.x - cur.z) * KX, base() + (cur.x + cur.z) * KY - cur.y - H];
        if (left <= 0) { bits.push({ ...cur, vy: 0, vr: Math.sign(off) * 1.5, rot: 0, t: 0 }); cur = null; over = .001; api.sfx('bad'); return }
        if (Math.abs(off) < L.perfect) { cur[ax] = b[ax]; streak++; if (streak >= 3 && cur[s] < BASE) { cur[s] = Math.min(BASE, cur[s] + 9) } const pts = 10 + Math.min(streak, 5) * 5; api.add(pts); const [x, y] = at(); api.float(streak > 1 ? `Perfect x${streak}! +${pts}` : `Perfect! +${pts}`, x, y - 26, 26, '#ffe27a'); api.sfx('pop', streak + 1); glow = 1 }
        else { streak = 0; const cut = Math.abs(off), sg = Math.sign(off); bits.push({ ...cur, [s]: cut, [ax]: b[ax] + sg * (b[s] / 2 + cut / 2), vy: 0, vr: sg * 1.6, rot: 0, t: 0 }); cur[s] = left; cur[ax] = b[ax] + off / 2; api.add(10); const [x, y] = at(); api.float('+10', x, y - 20, 22); api.sfx('land'); api.sfx('swap') }
        delete cur.v; done.push(cur); next();
      }
      const base = () => 455 + cam;
      function step(dt) { t += dt; glow = Math.max(0, glow - dt * 2.4); if (cur) { cur[cur.ax] += dir * cur.v * dt; const o = cur[cur.ax] - top()[cur.ax]; if (Math.abs(o) > 175) { cur[cur.ax] = top()[cur.ax] + Math.sign(o) * 175; dir = -Math.sign(o) } } const want = Math.max(0, (done.length - 6) * H); cam += (want - cam) * Math.min(1, dt * 5); for (const b of bits) { b.t += dt; b.vy -= 900 * dt; b.y += b.vy * dt; b.rot += b.vr * dt } bits = bits.filter(b => b.t < 1.6); if (over) { over += dt; if (over > 1.1 && over < 50) { over = 99; api.over() } } }
      if (window.STUART_TESTING) window.TD = { get: () => ({ n: done.length - 1, off: cur ? cur[cur.ax] - top()[cur.ax] : null, w: top().w, d: top().d, streak }), drop };
      return {
        update(dt) { acc += dt; while (acc >= 1 / 120) { step(1 / 120); acc -= 1 / 120 } },
        draw(c, now) {
          const n = done.length - 1, b = base(); scene(c, 600, n, 410 + cam * .9, now);
          if (b < 760) { c.fillStyle = '#6b4526'; for (const [x, z] of [[-55, 55], [55, 55], [55, -55]]) { const px = 200 + (x - z) * KX, py = b + (x + z) * KY; box(c, px - 7, py - 4, 14, 70, 5); c.fill() } c.fillStyle = 'rgba(8,50,64,.35)'; c.beginPath(); c.ellipse(200, b + 72, 120, 22, 0, 0, TAU); c.fill() }
          for (const q of bits) if (q.rot < 0) deck(c, q, b, clamp(1.6 - q.t, 0, 1)); for (const p of done) if (b - p.y < 760) deck(c, p, b); if (glow) { const p = top(); c.save(); c.globalAlpha = glow; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]]) c.lineTo(200 + (p.x + x * p.w / 2 - p.z - z * p.d / 2) * KX, b + (p.x + x * p.w / 2 + p.z + z * p.d / 2) * KY - p.y - H); c.stroke(); c.restore() }
          if (cur) deck(c, cur, b); for (const q of bits) if (q.rot >= 0) deck(c, q, b, clamp(1.6 - q.t, 0, 1));
          c.fillStyle = 'rgba(5,30,42,.55)'; box(c, 140, 14, 120, 40, 20); c.fill(); text(c, n === 1 ? '1 deck' : n + ' decks', 200, 35, 20, '#fff');
        },
        down() { drop() }, key(k) { if (k === ' ' || k === 'Enter' || k === 'ArrowDown') drop() }
      };
    },
    art(c) { scene(c, 250, 9, 170, 1); let w = BASE, d = BASE, x = 0, z = 0; for (let i = 0; i < 6; i++) { deck(c, { x, z, w, d, y: i * H, k: i }, 200); if (i % 2) { w -= 14; x += 6 } else { d -= 13; z -= 5 } } deck(c, { x: x - 62, z, w, d, y: 6 * H + 4, k: 6 }, 200) }
  };

  /* ---------- Word Lake ---------- */
  const PTS = { 3: 30, 4: 60, 5: 110, 6: 180, 7: 300 }, TIME = 120;
  let W = null;
  const keyOf = w => [...w].sort().join(''), fits = (k, w) => { let i = 0; for (const ch of k) if (i < w.length && ch === w[i]) i++; return i === w.length };
  function water(c, h, now) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1d7480'); g.addColorStop(1, '#0c3a4c'); c.fillStyle = g; c.fillRect(0, 0, 400, h); c.strokeStyle = 'rgba(190,240,240,.13)'; c.lineWidth = 2.5; for (let i = 0; i < h / 22; i++) { const y = 12 + i * 22, x = (i * 131) % 420 - 40 + Math.sin(now * .6 + i) * 12; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 24, y - 6, x + 48, y); c.stroke() } }
  function pad(c, x, y, r, ch, on, turn) { c.save(); c.translate(x, y); c.fillStyle = 'rgba(3,26,34,.4)'; c.beginPath(); c.ellipse(2, 5, r, r * .96, 0, 0, TAU); c.fill(); c.save(); c.rotate(turn); const g = c.createRadialGradient(-r * .3, -r * .3, 2, 0, 0, r); g.addColorStop(0, on ? '#f6cf63' : '#4fb25f'); g.addColorStop(1, on ? '#d99a1f' : '#247a3f'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, .16, TAU - .16); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1.3; for (let i = 1; i < 7; i++) { const a = i * TAU / 7; c.beginPath(); c.moveTo(Math.cos(a) * r * .45, Math.sin(a) * r * .45); c.lineTo(Math.cos(a) * r * .88, Math.sin(a) * r * .88); c.stroke() } c.restore(); c.lineWidth = r * .17; c.lineJoin = 'round'; c.strokeStyle = on ? 'rgba(90,55,0,.55)' : 'rgba(5,50,25,.7)'; c.font = `800 ${r * 1.1}px Park, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(ch.toUpperCase(), 0, r * .06); c.fillStyle = '#fff'; c.fillText(ch.toUpperCase(), 0, r * .06); c.restore() }
  const BTN = [['shuffle', 'Shuffle', 12, 90], ['new', 'New letters', 108, 116], ['back', 'Undo', 230, 66], ['enter', 'Enter', 302, 86]];
  const word = {
    id: 'word', name: 'Word Lake', blurb: 'Make words from the letters on the lily pads. Two minutes on the clock.', W: 400, H: 600, bg: ['#1d7480', '#0c3a4c'], typing: true,
    levels: [3, 4, 5, 6, 7].map(n => ({ id: 'word' + ['three', 'four', 'five', 'six', 'seven'][n - 3], label: n + ' letters', n })), start: 2, levelAsk: 'How many letters?',
    how: ['Tap the lily pads to spell a word, then tap Enter. On a keyboard, just type.', 'You have 2 minutes. Longer words are worth a lot more: 30 points for 3 letters, 300 for 7.', 'The dots are everyday words to find. Rarer words count too. Find them all and you get a bonus and new letters.'],
    async load() { if (W) return; if (!window.WORDS) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'words.js?v=16'; s.onload = ok; s.onerror = () => { s.remove(); no(Error('words')) }; document.head.append(s) }); const R = {}; for (const n in WORDS.RACKS) R[n] = WORDS.RACKS[n].split(' '); W = { all: new Set(WORDS.ALL.split(' ')), common: WORDS.COMMON.split(' ').map(w => [w, keyOf(w)]), racks: R } },
    make(api) {
      const n = api.level.n, rng = api.rng('letters'), bag = W.racks[n].slice(); let left = TIME, letters = [], picked = [], goal = [], found = new Set(), extra = 0, lakes = 0, ended = false, note = null, t = 0, tick = 11, missed = [], total = 0, best = '';
      function deal() { const w = bag.splice(Math.floor(rng() * bag.length), 1)[0], k = keyOf(w); if (!bag.length) bag.push(...W.racks[n]); letters = [...w].map(ch => ({ ch })); do { for (let i = letters.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1));[letters[i], letters[j]] = [letters[j], letters[i]] } } while (letters.map(l => l.ch).join('') === w && n > 3 && new Set(w).size > 1); letters.forEach((l, i) => { l.x = pos(i)[0]; l.y = 660 + i * 20; l.turn = rng() * TAU }); goal = W.common.filter(([x, q]) => x.length <= n && fits(k, q)).map(x => x[0]).sort((a, b) => a.length - b.length || a.localeCompare(b)); found = new Set(); extra = 0; picked = [] }
      const R = n > 6 ? 25 : n > 5 ? 28 : 32, gap = Math.min(80, 384 / n), pos = i => [200 + (i - (n - 1) / 2) * gap, 478 + (n > 4 && i % 2 ? 14 : -8)];
      const slot = i => { const m = picked.length, s = Math.min(50, 372 / Math.max(m, 1)); return [200 + (i - (m - 1) / 2) * s, 388] };
      const miss = () => { missed.push(...goal.filter(w => !found.has(w))) }, say = (s, good) => { note = { s, good, t: 0 } };
      function enter() {
        const w = picked.map(l => l.ch).join(''); if (!w) return; picked = [];
        if (w.length < 3) { api.sfx('no'); return say('3 letters or more', false) } if (found.has(w)) { api.sfx('no'); return say(`Already got ${w}`, false) } if (!W.all.has(w)) { api.sfx('no'); return say(`${w} is not on the list`, false) }
        found.add(w); total++; if (w.length > best.length) best = w; const everyday = goal.includes(w); if (!everyday) extra++; const pts = PTS[w.length] + (n > 3 && w.length === n ? 50 : 0); api.add(pts); api.float('+' + pts, 200, 372, 24 + w.length * 2, w.length >= 5 ? '#ffe27a' : '#fff'); api.burst(200, 388, '#bff0f0', w.length * 3); api.sfx('pop', w.length); say(w.length === n && n > 3 ? `${w}! All ${n} letters!` : everyday ? w : `${w}: nice find!`, true);
        if (goal.every(x => found.has(x))) { lakes++; const b = goal.length * 15; api.add(b); api.say(`All of them! +${b}`); api.sfx('win'); deal() }
      }
      function press(id) { if (ended) return; if (id === 'enter') enter(); else if (id === 'back') { if (picked.pop()) api.sfx('swap') } else if (id === 'shuffle') { const o = letters.map(l => l.ch).join(''); for (let k = 0; k < 9 && letters.map(l => l.ch).join('') === o; k++) for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[letters[i], letters[j]] = [letters[j], letters[i]] } api.sfx('swap') } else if (id === 'new') { miss(); left = Math.max(.1, left - 5); api.float('-5 seconds', 330, 40, 20, '#ffb4a3'); api.sfx('swap'); deal() } }
      function pick(l) { if (ended || picked.includes(l)) return; picked.push(l); api.sfx('land') }
      deal(); if (window.STUART_TESTING) window.TW = { get: () => ({ left, goal, found: [...found], letters: letters.map(l => l.ch).join(''), word: picked.map(l => l.ch).join(''), total }), type: w => { for (const ch of w) { const l = letters.find(q => q.ch === ch && !picked.includes(q)); if (l) pick(l) } enter() }, all: () => [...W.all] };
      return {
        update(dt) { t += dt; if (note && (note.t += dt) > 1.7) note = null; letters.forEach((l, i) => { const k = picked.indexOf(l), [x, y] = k < 0 ? pos(i) : slot(k), f = Math.min(1, dt * 15); l.x += (x - l.x) * f; l.y += (y - l.y) * f }); if (ended) return; left -= dt; if (left < tick && left > 0) { tick = Math.floor(left); api.sfx('blink') } if (left <= 0) { left = 0; ended = true; miss(); api.over() } },
        draw(c, now) {
          water(c, 600, now); const lit = left < 10.5; c.fillStyle = 'rgba(0,20,30,.45)'; box(c, 12, 12, 376, 12, 6); c.fill(); c.fillStyle = lit ? '#ff8f7a' : '#f3c65f'; if (left > 0) { box(c, 12, 12, Math.max(12, 376 * left / TIME), 12, 6); c.fill() }
          text(c, `${Math.floor(Math.ceil(left) / 60)}:${String(Math.ceil(left) % 60).padStart(2, '0')}`, 388, 45, 24, lit ? '#ffb4a3' : '#fff', { a: 'right' }); const got = goal.filter(w => found.has(w)).length; text(c, `${got} of ${goal.length} words${extra ? `, plus ${extra} rare` : ''}`, 12, 45, 18, '#d8efee', { a: 'left', w: 600 });
          const cols = goal.length > 36 ? 4 : goal.length > 10 ? 3 : 2, per = Math.ceil(goal.length / cols), lh = Math.min(30, 270 / per), fs = Math.min(21, lh * .82); goal.forEach((w, i) => { const x = 18 + Math.floor(i / per) * (372 / cols), y = 80 + (i % per) * lh; if (found.has(w)) text(c, w, x, y, fs, '#fff', { a: 'left', w: 700 }); else { c.fillStyle = 'rgba(200,238,238,.38)'; for (let j = 0; j < w.length; j++) { c.beginPath(); c.arc(x + 4 + j * fs * .58, y, fs * .17, 0, TAU); c.fill() } } });
          c.fillStyle = 'rgba(0,20,30,.35)'; box(c, 12, 356, 376, 64, 14); c.fill(); if (!picked.length) text(c, note ? note.s : 'Tap the letters', 200, 389, note ? 23 : 19, note ? (note.good ? '#ffe27a' : '#ffb4a3') : 'rgba(216,239,238,.75)', { w: note ? 800 : 600 });
          for (const l of letters) { const on = picked.includes(l); pad(c, l.x, l.y + Math.sin(now * 1.7 + l.turn) * (on ? 0 : 2.5), on ? Math.min(R, 26, 186 / picked.length) : R, l.ch, on, l.turn) }
          for (const [id, s, x, w] of BTN) { c.fillStyle = id === 'enter' ? '#c7402a' : '#0f5563'; box(c, x, 534, w, 52, 12); c.fill(); text(c, s, x + w / 2, 561, 17, '#fff', { w: 700 }) }
        },
        down(x, y) { for (const [id, , bx, w] of BTN) if (y > 526 && x >= bx - 3 && x <= bx + w + 3) return press(id); const k = picked.findIndex(l => Math.hypot(l.x - x, l.y - y) < 27); if (k >= 0) { picked.splice(k, 1); return api.sfx('swap') } let b = null, bd = R + 12; for (const l of letters) if (!picked.includes(l)) { const d = Math.hypot(l.x - x, l.y - y); if (d < bd) { bd = d; b = l } } if (b) pick(b) },
        key(k) { if (k === 'Enter') enter(); else if (k === 'Backspace') press('back'); else if (k === ' ') press('shuffle'); else if (/^[a-z]$/i.test(k)) { const l = letters.find(q => q.ch === k.toLowerCase() && !picked.includes(q)); if (l) pick(l) } },
        after() { const m = [...new Set(missed)].sort((a, b) => b.length - a.length).slice(0, 8); return `<p>${total === 1 ? '1 word' : total + ' words'}${best ? `, longest <b>${best}</b>` : ''}.${m.length ? ` You missed ${m.join(', ')}.` : ''}</p>` }
      };
    },
    art(c) { water(c, 250, 1); [...'LAKE'].forEach((ch, i) => pad(c, 78 + i * 82, 84 + (i % 2) * 14, 37, ch, true, i * 1.7 + .5)); [...'SMTRD'].forEach((ch, i) => pad(c, 48 + i * 77, 186 + (i % 2 ? 12 : -6), 30, ch, false, i * 2.1 + 1)) }
  };
  window.ARCADE.push(stacker, word);
}
