// Two sports games: Free Throws and Lakeside Putting. They follow the same pattern as the games in arcade.js.
{
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const text = (c, s, x, y, size, col, o = {}) => { c.font = `${o.w || 800} ${size}px Park, sans-serif`; c.textAlign = o.a || 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y) };
  const box = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h) };

  /* ---------- Free Throws ---------- */
  const RY = 212, BX = 200, BY = 512;
  function court(c, h, now) {
    const g = c.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, '#34437f'); g.addColorStop(.55, '#d9795f'); g.addColorStop(1, '#f9cf86'); c.fillStyle = g; c.fillRect(0, 0, 400, 340); c.fillStyle = 'rgba(255,236,180,.9)'; c.beginPath(); c.arc(318, 262, 24, 0, TAU); c.fill();
    c.fillStyle = '#1f4a4a'; c.beginPath(); c.moveTo(0, 300); for (let i = 0; i < 27; i++) { c.lineTo(i * 16 + 8, 262 - i * 37 % 26); c.lineTo(i * 16 + 16, 292) } c.lineTo(400, 300); c.fill(); c.fillStyle = '#c98a72'; c.fillRect(0, 298, 400, 34); c.strokeStyle = 'rgba(255,240,200,.5)'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { const x = (i * 83 + Math.sin(now + i) * 8) % 400; c.beginPath(); c.moveTo(x, 304 + i * 3); c.lineTo(x + 32, 304 + i * 3); c.stroke() }
    const f = c.createLinearGradient(0, 330, 0, h); f.addColorStop(0, '#6f7480'); f.addColorStop(1, '#4b505c'); c.fillStyle = f; c.fillRect(0, 330, 400, h - 330); c.fillStyle = '#3d7a52'; c.fillRect(0, 326, 400, 8);
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4; c.beginPath(); c.moveTo(128, 334); c.lineTo(52, h > 470 ? 470 : h); c.lineTo(348, h > 470 ? 470 : h); c.lineTo(272, 334); c.stroke(); if (h > 480) { c.beginPath(); c.ellipse(200, 470, 100, 26, 0, 0, Math.PI); c.stroke() }
  }
  function hoop(c, x) {
    c.fillStyle = '#30353f'; c.fillRect(x - 6, RY - 20, 12, 146); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x, 340, 40, 7, 0, 0, TAU); c.fill(); c.fillStyle = '#f4f4ef'; box(c, x - 78, RY - 118, 156, 104, 7); c.fill(); c.strokeStyle = '#c7402a'; c.lineWidth = 5; c.stroke(); c.lineWidth = 4; c.strokeRect(x - 27, RY - 66, 54, 42); c.fillStyle = '#8a2a18'; c.fillRect(x - 9, RY - 16, 18, 14);
    c.strokeStyle = '#b8391f'; c.lineWidth = 5; c.beginPath(); c.ellipse(x, RY, 36, 10, 0, Math.PI, TAU); c.stroke();
  }
  function net(c, x, sway) {
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.8; const L = 44 + sway * 9, P = (i, j) => { const f = j / 4, r = mix(36, 19 + sway * 5, f), a = Math.PI * i / 8; return [x + Math.cos(a) * r + Math.sin(sway * 9) * f * 2, RY + Math.sin(a) * mix(10, 5, f) + f * L] };
    c.beginPath(); for (let i = 0; i <= 8; i++) for (const s of [1, -1]) { let k = i; c.moveTo(...P(k, 0)); for (let j = 1; j <= 4; j++) { k += s * (j % 2 ? 1 : -1) * .5; c.lineTo(...P(clamp(k, 0, 8), j)) } } c.stroke(); c.strokeStyle = '#e2552f'; c.lineWidth = 5.5; c.beginPath(); c.ellipse(x, RY, 36, 10, 0, 0, Math.PI); c.stroke();
  }
  function ball(c, x, y, r, rot) { c.save(); c.translate(x, y); c.rotate(rot); const g = c.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r); g.addColorStop(0, '#ffae5c'); g.addColorStop(1, '#c65a16'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.strokeStyle = '#4a2109'; c.lineWidth = Math.max(1.2, r * .07); c.stroke(); c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.moveTo(0, -r); c.lineTo(0, r); c.stroke(); for (const s of [-1, 1]) { c.beginPath(); c.arc(s * r * 1.25, 0, r * .85, s > 0 ? Math.PI * .7 : -Math.PI * .3, s > 0 ? Math.PI * 1.3 : Math.PI * .3); c.stroke() } c.restore() }
  const OK = .2, NEAR = .36;
  const hoops = {
    id: 'hoops', name: 'Free Throws', blurb: 'Two taps to a shot: one for aim, one for power. Three misses and you sit.', W: 400, H: 600, bg: ['#34437f', '#4b505c'],
    // Medium keeps the game's original id, so the high scores set before levels existed stay as the Medium scores.
    levels: [{ id: 'hoopseasy', label: 'easy', s: 'Easy', more: 'slower meters, a bigger green zone; the hoop moves after 14 baskets', sp0: .8, spg: .03, spmax: 1.6, ok: .25, near: .42, move: 14 }, { id: 'hoops', label: 'medium', s: 'Medium', more: 'the classic shootout; the hoop moves after 8 baskets', sp0: 1, spg: .045, spmax: 2.1, ok: .2, near: .36, move: 8 }, { id: 'hoopshard', label: 'hard', s: 'Hard', more: 'faster meters, a smaller green zone; the hoop moves after 4 baskets', sp0: 1.2, spg: .055, spmax: 2.4, ok: .16, near: .3, move: 4 }], start: 1, levelAsk: 'How hard?',
    how: ['First tap stops the arrow, so tap when it points straight at the hoop.', 'Second tap stops the power bar. Aim for the green. On a keyboard, use the space bar.', 'A basket is 10, a swish is 20, and streaks add more. Later the hoop starts to move. Three misses ends it.'],
    make(api) {
      const L = api.level || { sp0: 1, spg: .045, spmax: 2.1, ok: .2, near: .36, move: 8 }, OK = L.ok, NEAR = L.near;
      const rng = api.rng('hoop'), phase0 = rng() * TAU, wob = [...Array(200)].map(() => [rng() < .5 ? -1 : 1, .92 + rng() * .16]); let st = 'aim', t = 0, T = 0, made = 0, shots = 0, lives = 3, streak = 0, a = 0, p = 0, hx = BX, fly = null, sway = 0, acc = 0, mt = phase0;
      const speed = () => Math.min(L.spmax, L.sp0 + made * L.spg) * wob[shots % 200][1], needle = () => Math.sin(t * 2.5 * speed()) * wob[shots % 200][0], bar = () => 1 - Math.abs(1 - (t * .95 * speed()) % 2);
      function shoot() {
        const ex = a * 150, ep = p, ax = Math.abs(a), ap = Math.abs(p); let how; if (ax < OK * .45 && ap < OK * .5) how = 'swish'; else if (ax < OK && ap < OK) how = 'in'; else if (p > 0 && p < NEAR && ax < OK * .7) how = 'bank'; else if (ax < NEAR && ap < NEAR) how = 'rim'; else how = p > 0 && ax < .55 ? 'board' : 'air';
        fly = { how, ex, ep, t: 0, done: false, x: BX, y: BY, r: 40, rot: 0 }; st = 'fly'; shots++; api.sfx('dive');
      }
      function tap() { if (st === 'aim') { a = needle(); st = 'power'; t = 0; api.sfx('swap') } else if (st === 'power') { p = (bar() - .72) * 2.1; shoot() } }
      function result() {
        const f = fly, good = ['swish', 'in', 'bank'].includes(f.how); f.done = true;
        if (good) { made++; streak++; const pts = (f.how === 'swish' ? 20 : 10) + Math.min(4, Math.max(0, streak - 1)) * 5; api.add(pts); api.float(`+${pts}`, hx, RY - 30, 32, f.how === 'swish' ? '#ffe27a' : '#fff'); api.say(streak > 2 && streak % 3 === 0 ? `${streak} in a row!` : f.how === 'swish' ? 'Swish!' : f.how === 'bank' ? 'Off the glass!' : 'It\'s good!'); sway = 1; api.sfx('swish'); api.burst(hx, RY + 40, '#ffe27a', f.how === 'swish' ? 14 : 6) }
        else { lives--; streak = 0; api.sfx('bad'); const s = f.how === 'air' ? 'Air ball!' : f.ep > .1 ? 'Too long' : f.ep < -.1 ? 'Too short' : f.ex > 0 ? 'Just right of it' : 'Just left of it'; api.say(s) }
      }
      function step(dt) {
        t += dt; T += dt; sway = Math.max(0, sway - dt * 1.7); if (made >= L.move && st !== 'fly') mt += dt * Math.min(1.9, .8 + (made - L.move) * .05); const goal = made >= L.move ? BX + Math.sin(mt) * Math.min(95, 40 + (made - L.move) * 5) : BX; if (st !== 'fly') hx += (goal - hx) * Math.min(1, dt * 6);
        if (st !== 'fly') return; const f = fly; f.t += dt; f.rot -= dt * 7; const D = .92, u = Math.min(1, f.t / D), tx = hx + (f.how === 'swish' ? f.ex * .3 : f.how === 'bank' ? f.ex * .4 : f.ex), hit = f.how === 'board' || f.how === 'bank' ? -46 : f.how === 'air' ? (f.ep < 0 ? 34 : -70) : f.how === 'rim' ? -14 : -4;
        if (u < 1) { f.x = mix(BX, tx, u); f.y = mix(BY, RY + hit, u) - 4 * u * (1 - u) * 190; f.r = mix(40, 18, u); f.up = u < .62; return }
        const v = f.t - D; f.up = false; if (!f.hit) { f.hit = true; if (f.how !== 'swish' && f.how !== 'air') api.sfx('rim') }
        const side = Math.sign(f.ex) || 1; if (f.how === 'swish') { f.x = tx; f.y = RY - 4 + v * 260 } else if (f.how === 'in' || f.how === 'bank') { const w = .3; if (v < w) { const q = v / w; f.x = mix(tx, hx, q); f.y = mix(RY + hit, RY - 6, q) - 4 * q * (1 - q) * (f.how === 'in' ? 24 : 6) } else { f.x = hx; f.y = RY - 6 + (v - w) * 260 } } else if (f.how === 'air') { f.x = tx + f.ex * .2 * v; f.y = RY + hit + 200 * v + 420 * v * v; f.front = f.ep < 0 } else { f.x = tx + (Math.abs(f.ex) > 14 ? side : f.ex >= 0 ? .6 : -.6) * 130 * v; f.y = RY + hit - 150 * v + 620 * v * v; f.r = 18 + v * 9; f.front = true }
        const when = f.how === 'swish' ? .03 : f.how === 'in' || f.how === 'bank' ? .32 : .12; if (!f.done && v > when) result();
        if (v > (f.how === 'rim' || f.how === 'board' ? .95 : .85)) { if (lives <= 0) { st = 'end'; api.over() } else { st = 'aim'; t = 0; fly = null } }
      }
      if (window.STUART_TESTING) window.TH = { tap, get: () => ({ st, made, lives, a: needle(), p: (bar() - .72) * 2.1, how: fly && fly.how }) };
      return {
        update(dt) { acc += dt; while (acc >= 1 / 120) { step(1 / 120); acc -= 1 / 120 } },
        draw(c, now) {
          court(c, 600, now); hoop(c, hx); const f = fly, inNet = f && !f.up && !f.front && !(f.how === 'air'); if (f && !f.up && (inNet || (f.how === 'air' && !f.front))) ball(c, f.x, f.y, f.r, f.rot); net(c, hx, sway); if (f && (f.up || f.front || f.t < .92 * .62)) ball(c, f.x, f.y, f.r, f.rot);
          text(c, `${made} made`, 16, 26, 20, '#fff', { a: 'left' }); if (streak > 1) text(c, `${streak} in a row`, 200, 26, 18, '#ffe27a'); for (let i = 0; i < 3; i++) { c.globalAlpha = i < lives ? 1 : .22; ball(c, 332 + i * 26, 26, 10, 0) } c.globalAlpha = 1;
          if (!f) {
            c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(BX, BY + 40, 38, 9, 0, 0, TAU); c.fill(); const n = st === 'aim' ? needle() : a, ang = Math.atan2(n * 150 + (hx - BX), BY - RY - 40);
            c.save(); c.translate(BX, BY); c.rotate(ang); c.fillStyle = st === 'aim' ? '#fff' : '#ffe27a'; c.globalAlpha = .92; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(0, -58 - i * 20, 4.5, 0, TAU); c.fill() } c.beginPath(); c.moveTo(0, -176); c.lineTo(-13, -152); c.lineTo(13, -152); c.fill(); c.restore(); ball(c, BX, BY, 40, 0);
            if (st === 'power') { const h = 210, y0 = 550; c.fillStyle = 'rgba(8,16,30,.75)'; box(c, 338, y0 - h - 8, 36, h + 16, 12); c.fill(); const Y = v => y0 - h * clamp(v / 2.1 + .72, 0, 1); c.fillStyle = '#d9a63a'; c.fillRect(344, Y(NEAR), 24, Y(-NEAR) - Y(NEAR)); c.fillStyle = '#3fae62'; c.fillRect(344, Y(OK), 24, Y(-OK) - Y(OK)); c.fillStyle = '#c8ffd2'; c.fillRect(344, Y(OK * .5), 24, Y(-OK * .5) - Y(OK * .5)); const b = y0 - h * bar(); c.fillStyle = '#fff'; box(c, 332, b - 4, 48, 8, 4); c.fill() }
            text(c, st === 'aim' ? 'Tap to aim' : st === 'power' ? 'Tap for power' : '', 200, 580, 18, '#fff', { w: 700 });
          }
        },
        down() { tap() }, key(k) { if (k === ' ' || k === 'Enter') tap() }
      };
    },
    art(c) { c.save(); c.translate(0, -88); court(c, 400, 1); hoop(c, 200); ball(c, 206, 196, 18, .5); net(c, 200, .3); c.restore() }
  };

  /* ---------- Lakeside Putting ---------- */
  /* a hole: out is the edge of the green; rocks [x, y, r]; logs [x, y, w, h]; sand and water [x, y, rx, ry]; hill [x, y, w, h, pushX, pushY]; boat [x, y, w, h, travel, seconds] */
  const HOLES = [
    { n: 'Easy Does It', out: [[130, 90], [270, 90], [270, 540], [130, 540]], tee: [200, 490], cup: [200, 150] },
    { n: 'The Dogleg', out: [[60, 90], [340, 90], [340, 230], [200, 230], [200, 540], [60, 540]], tee: [130, 490], cup: [285, 160] },
    { n: 'Between the Rocks', out: [[90, 90], [310, 90], [310, 540], [90, 540]], tee: [200, 495], cup: [200, 145], rocks: [[150, 310, 32], [256, 310, 32], [200, 220, 17]] },
    { n: 'Sidehill', out: [[80, 90], [320, 90], [320, 540], [80, 540]], tee: [140, 490], cup: [250, 150], hill: [80, 220, 240, 170, -150, 0] },
    { n: 'Beach Day', out: [[80, 90], [320, 90], [320, 540], [80, 540]], tee: [200, 495], cup: [200, 145], sand: [[200, 300, 80, 46]] },
    { n: 'Water Hazard', out: [[70, 90], [330, 90], [330, 540], [70, 540]], tee: [120, 490], cup: [280, 150], water: [[200, 320, 78, 54]] },
    { n: 'Bank Shot', out: [[70, 90], [330, 90], [330, 540], [70, 540]], tee: [120, 490], cup: [120, 160], logs: [[70, 300, 150, 22]] },
    { n: 'The Zigzag', out: [[70, 90], [330, 90], [330, 540], [70, 540]], tee: [120, 495], cup: [280, 135], logs: [[70, 390, 160, 20], [170, 230, 160, 20]] },
    { n: 'Canoe Crossing', out: [[90, 90], [310, 90], [310, 540], [90, 540]], tee: [200, 495], cup: [200, 140], boat: [158, 296, 84, 26, 40, 2.8] },
    { n: 'Uphill Battle', out: [[120, 90], [280, 90], [280, 540], [120, 540]], tee: [200, 495], cup: [200, 150], hill: [120, 200, 160, 200, 0, 170] },
    { n: 'Island Green', out: [[60, 90], [340, 90], [340, 540], [60, 540]], tee: [200, 500], cup: [200, 150], water: [[100, 290, 58, 90], [300, 290, 58, 90]] },
    { n: 'The Funnel', out: [[60, 540], [60, 380], [160, 270], [160, 90], [260, 90], [260, 270], [340, 380], [340, 540]], tee: [100, 495], cup: [210, 135] },
    { n: 'Rock Garden', out: [[70, 90], [330, 90], [330, 540], [70, 540]], tee: [200, 500], cup: [200, 135], rocks: [[130, 390, 22], [210, 360, 22], [285, 395, 22], [165, 250, 22], [250, 245, 22]] },
    { n: 'The Horseshoe', out: [[60, 540], [60, 90], [340, 90], [340, 540], [230, 540], [230, 210], [170, 210], [170, 540]], tee: [115, 495], cup: [285, 480] },
    { n: 'Sand and Slide', out: [[80, 90], [320, 90], [320, 540], [80, 540]], tee: [260, 490], cup: [150, 150], hill: [80, 300, 240, 100, 140, 0], sand: [[270, 200, 44, 34]] }
  ];
  const PAY = [0, 100, 60, 35, 20, 10], BR = 7.5, MAXV = 720;
  // how forgiving the greens are: cup size, how it pulls a ball in, how hard hills push. Each putting level sets its own.
  const TUNE0 = { cup: 11, cupV: 330, pull: 16, pullV: 420, hill: 1.05 }; let TUNE = TUNE0;
  const flip = (h, on) => { if (!on) return h; const X = x => 400 - x, m = k => h[k] && h[k].map(q => [X(q[0]), ...q.slice(1)]); return { ...h, out: h.out.map(([x, y]) => [X(x), y]), tee: [X(h.tee[0]), h.tee[1]], cup: [X(h.cup[0]), h.cup[1]], rocks: m('rocks'), sand: m('sand'), water: m('water'), logs: h.logs && h.logs.map(([x, y, w, q]) => [400 - x - w, y, w, q]), hill: h.hill && [400 - h.hill[0] - h.hill[2], h.hill[1], h.hill[2], h.hill[3], -h.hill[4], h.hill[5]], boat: h.boat && [400 - h.boat[0] - h.boat[2], ...h.boat.slice(1)] } };
  const inEl = (e, x, y) => ((x - e[0]) / e[2]) ** 2 + ((y - e[1]) / e[3]) ** 2 < 1, boatAt = (h, t) => { const b = h.boat; return [b[0] + Math.sin(t / b[5] * TAU) * b[4], b[1], b[2], b[3]] };
  /* one small step of the ball; says 'cup', 'wet', 'stop' or, on a bounce, 'hit' */
  function roll(h, b, dt, t) {
    let say = ''; const sp = Math.hypot(b.vx, b.vy), sand = (h.sand || []).some(e => inEl(e, b.x, b.y)), drag = (sand ? 900 : 125) + sp * .55, on = h.hill && b.x > h.hill[0] && b.x < h.hill[0] + h.hill[2] && b.y > h.hill[1] && b.y < h.hill[1] + h.hill[3];
    if (sp > 0) { const n = Math.max(0, sp - drag * dt); b.vx *= n / sp; b.vy *= n / sp } if (on && !sand) { b.vx += h.hill[4] * dt * TUNE.hill; b.vy += h.hill[5] * dt * TUNE.hill }
    const cx = h.cup[0] - b.x, cy = h.cup[1] - b.y, cd = Math.hypot(cx, cy); if (cd < TUNE.cup && sp < TUNE.cupV) return 'cup'; if (cd < TUNE.pull && sp < TUNE.pullV && cd > 0) { b.vx += cx / cd * 900 * dt; b.vy += cy / cd * 900 * dt }
    b.x += b.vx * dt; b.y += b.vy * dt; const bounce = (nx, ny, over, keep = .74, wx = 0) => { b.x += nx * over; b.y += ny * over; const v = (b.vx - wx) * nx + b.vy * ny; if (v < 0) { b.vx -= (1 + keep) * v * nx; b.vy -= (1 + keep) * v * ny; if (v < -30) say = 'hit' } };
    const o = h.out; for (let i = 0; i < o.length; i++) { const [ax, ay] = o[i], [bx, by] = o[(i + 1) % o.length], ex = bx - ax, ey = by - ay, k = clamp(((b.x - ax) * ex + (b.y - ay) * ey) / (ex * ex + ey * ey), 0, 1), dx = b.x - ax - ex * k, dy = b.y - ay - ey * k, d = Math.hypot(dx, dy); if (d < BR && d > 0) bounce(dx / d, dy / d, BR - d) }
    for (const [x, y, r] of h.rocks || []) { const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy); if (d < r + BR && d > 0) bounce(dx / d, dy / d, r + BR - d, .85) }
    const rect = ([x, y, w, q], wx) => { const px = clamp(b.x, x, x + w), py = clamp(b.y, y, y + q), dx = b.x - px, dy = b.y - py, d = Math.hypot(dx, dy); if (d >= BR) return; if (d > 0) bounce(dx / d, dy / d, BR - d, .74, wx); else { const s = [[b.x - x, -1, 0], [x + w - b.x, 1, 0], [b.y - y, 0, -1], [y + q - b.y, 0, 1]].sort((a, c) => a[0] - c[0])[0]; bounce(s[1], s[2], s[0] + BR, .74, wx) } };
    for (const l of h.logs || []) rect(l, 0); if (h.boat) rect(boatAt(h, t), Math.cos(t / h.boat[5] * TAU) * h.boat[4] * TAU / h.boat[5]);
    if ((h.water || []).some(e => inEl([e[0], e[1], e[2] - 3, e[3] - 3], b.x, b.y))) return 'wet'; b.q = (b.q || 0) + dt; if (b.q > .4) { const still = b.lx !== undefined && Math.hypot(b.x - b.lx, b.y - b.ly) < 2.5; b.q = 0; b.lx = b.x; b.ly = b.y; if (still) { b.vx = b.vy = 0; return 'stop' } } /* resting against a wall on a hill */
    const v = Math.hypot(b.vx, b.vy); if (v < 9 && !(on && !sand)) { b.vx = b.vy = 0; return 'stop' } return say;
  }
  function green(c, h, t) {
    const path = () => { c.beginPath(); h.out.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath() }; c.lineJoin = 'round'; path(); c.strokeStyle = 'rgba(0,30,20,.35)'; c.lineWidth = 26; c.stroke(); c.strokeStyle = '#8b5a33'; c.lineWidth = 18; c.stroke(); c.strokeStyle = '#c08a58'; c.lineWidth = 11; c.stroke(); c.save(); path(); c.fillStyle = '#58b368'; c.fill(); c.clip(); c.fillStyle = 'rgba(255,255,255,.07)'; for (let y = 60; y < 580; y += 56) c.fillRect(0, y, 400, 28);
    if (h.hill) { const [x, y, w, q, px, py] = h.hill, g = c.createLinearGradient(px ? (px > 0 ? x : x + w) : 0, py ? (py > 0 ? y : y + q) : 0, px ? (px > 0 ? x + w : x) : 0, py ? (py > 0 ? y + q : y) : 0); g.addColorStop(0, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(0,50,25,.4)'); c.fillStyle = g; c.fillRect(x, y, w, q); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.lineCap = 'round'; const a = Math.atan2(py, px); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const s = (t * 14) % 18 - 9; c.save(); c.translate(x + w * (i + .5) / 3, y + q * (j + .5) / 3); c.rotate(a); c.translate(s, 0); c.globalAlpha = 1 - Math.abs(s) / 10; c.beginPath(); c.moveTo(-5, -7); c.lineTo(3, 0); c.lineTo(-5, 7); c.stroke(); c.restore() } }
    for (const [x, y, a, b] of h.sand || []) { c.fillStyle = '#c9a869'; c.beginPath(); c.ellipse(x, y + 2, a, b, 0, 0, TAU); c.fill(); c.fillStyle = '#ecd59b'; c.beginPath(); c.ellipse(x, y + 4, a - 4, b - 5, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(150,115,55,.4)'; for (let i = 0; i < 26; i++) { const q = i * 2.4, r = Math.sqrt(i / 27); c.fillRect(x + Math.cos(q) * r * (a - 10), y + 3 + Math.sin(q) * r * (b - 10), 2, 2) } }
    for (const [x, y, a, b] of h.water || []) { c.fillStyle = '#3b8f52'; c.beginPath(); c.ellipse(x, y, a + 4, b + 4, 0, 0, TAU); c.fill(); const g = c.createLinearGradient(0, y - b, 0, y + b); g.addColorStop(0, '#2f8fb0'); g.addColorStop(1, '#5cc0d6'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; for (let i = -1; i < 2; i++) { const s = Math.sin(t * 1.4 + i) * 5; c.beginPath(); c.moveTo(x - a * .4 + s, y + i * b * .42); c.quadraticCurveTo(x + s, y + i * b * .42 - 5, x + a * .4 + s, y + i * b * .42); c.stroke() } } c.restore();
    for (const [x, y, w, q] of h.logs || []) { c.fillStyle = 'rgba(0,40,20,.35)'; box(c, x + 2, y + 5, w, q, 9); c.fill(); const g = c.createLinearGradient(0, y, 0, y + q); g.addColorStop(0, '#b67d4b'); g.addColorStop(1, '#74481f'); c.fillStyle = g; box(c, x, y, w, q, 7); c.fill(); c.strokeStyle = 'rgba(60,30,8,.45)'; c.lineWidth = 1.5; for (let i = 0; i < w / 40; i++) { c.beginPath(); c.moveTo(x + 10 + i * 40, y + 7 + i % 2 * 6); c.lineTo(x + 32 + i * 40, y + 7 + i % 2 * 6); c.stroke() } }
    for (const [x, y, r] of h.rocks || []) { c.fillStyle = 'rgba(0,40,20,.35)'; c.beginPath(); c.ellipse(x + 3, y + 5, r, r, 0, 0, TAU); c.fill(); const g = c.createRadialGradient(x - r * .4, y - r * .4, 1, x, y, r); g.addColorStop(0, '#c3cbd0'); g.addColorStop(1, '#6d7a83'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill() }
    c.fillStyle = '#123022'; c.beginPath(); c.arc(...h.cup, TUNE.cup + .5, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.5; c.stroke();
    if (h.boat) { const [x, y, w, q] = boatAt(h, t); c.fillStyle = 'rgba(0,40,20,.35)'; c.beginPath(); c.ellipse(x + w / 2 + 2, y + q / 2 + 6, w / 2, q / 2, 0, 0, TAU); c.fill(); c.fillStyle = '#c7402a'; c.beginPath(); c.moveTo(x, y + q / 2); c.quadraticCurveTo(x + w / 2, y - q * .55, x + w, y + q / 2); c.quadraticCurveTo(x + w / 2, y + q * 1.55, x, y + q / 2); c.fill(); c.fillStyle = '#7d2415'; c.beginPath(); c.ellipse(x + w / 2, y + q / 2, w * .34, q * .27, 0, 0, TAU); c.fill(); c.fillStyle = '#e0b07a'; c.fillRect(x + w * .36, y + 5, 5, q - 10); c.fillRect(x + w * .6, y + 5, 5, q - 10) }
  }
  function flag(c, h, t, a = 1) { const [x, y] = h.cup; c.globalAlpha = a; c.strokeStyle = '#f4f4ef'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 52); c.stroke(); c.fillStyle = '#e2452e'; c.beginPath(); c.moveTo(x, y - 52); c.quadraticCurveTo(x + 17, y - 54 + Math.sin(t * 4) * 3, x + 31, y - 43 + Math.sin(t * 4) * 3); c.lineTo(x, y - 33); c.fill(); c.globalAlpha = 1 }
  function shore(c, h) { const g = c.createLinearGradient(0, 0, 400, h); g.addColorStop(0, '#2d7f4b'); g.addColorStop(1, '#1f6240'); c.fillStyle = g; c.fillRect(0, 0, 400, h); for (let i = 0; i < 60; i++) { const x = i * 97 % 400, y = i * 61 % h; c.fillStyle = i % 9 ? 'rgba(255,255,255,.07)' : i % 2 ? '#f6e27a' : '#f7f7f2'; c.beginPath(); c.arc(x, y, i % 9 ? 3 : 2.2, 0, TAU); c.fill() } }
  const golf = (c, x, y, r = BR) => { c.fillStyle = 'rgba(0,40,20,.4)'; c.beginPath(); c.arc(x + 2, y + 3, r, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = 'rgba(120,140,140,.35)'; c.beginPath(); c.arc(x + r * .25, y + r * .3, r * .6, 0, TAU); c.fill() };
  const putting = {
    id: 'putting', name: 'Lakeside Putting', blurb: 'Nine holes by the lake. Pull back, let go and hope.', W: 400, H: 600, bg: ['#2d7f4b', '#174a31'], hold: true,
    // Medium keeps the game's original id, so the high scores set before levels existed stay as the Medium scores.
    levels: [{ id: 'puttingeasy', label: 'easy', s: 'Easy', more: 'a bigger cup that pulls the ball in, gentler hills', tune: { cup: 14, cupV: 400, pull: 22, pullV: 520, hill: .6 } }, { id: 'putting', label: 'medium', s: 'Medium', more: 'the classic nine holes', tune: TUNE0 }, { id: 'puttinghard', label: 'hard', s: 'Hard', more: 'a smaller cup, steeper hills', tune: { cup: 9, cupV: 280, pull: 13, pullV: 360, hill: 1.4 } }], start: 1, levelAsk: 'How hard?',
    how: ['Touch anywhere, pull back like a slingshot, and let go. Pull farther to hit harder.', 'A hole in one is 100 points, then 60, 35, 20 and 10. After five strokes, you move on.', 'White arrows show which way a hill pushes. Water costs a stroke. On a keyboard, use the arrow keys and the space bar.'],
    make(api) {
      TUNE = (api.level && api.level.tune) || TUNE0;
      const rng = api.rng('course'), pool = HOLES.map((h, i) => i).slice(1); for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1));[pool[i], pool[j]] = [pool[j], pool[i]] } const course = [0, ...pool.slice(0, 8)].map(i => flip(HOLES[i], rng() < .5));
      let k = -1, h = null, b = null, st = 'aim', strokes = 0, t = 0, wait = 0, drag = null, ang = -Math.PI / 2, pow = .45, keys = false, last = null, acc = 0, trail = [], aces = 0, card = [], intro = 0, ended = false;
      function next() { k++; if (k >= 9) { ended = true; k = 8; api.over(); return } h = course[k]; b = { x: h.tee[0], y: h.tee[1], vx: 0, vy: 0 }; strokes = 0; st = 'aim'; trail = []; ang = Math.atan2(h.cup[1] - b.y, h.cup[0] - b.x); pow = .45; intro = 1.6 }
      next();
      function hit(a, p) { if (st !== 'aim' || ended) return; last = { x: b.x, y: b.y }; strokes++; b.q = 0; b.lx = undefined; b.vx = Math.cos(a) * p * MAXV; b.vy = Math.sin(a) * p * MAXV; st = 'roll'; wait = 0; trail = []; intro = 0; api.sfx('putt') }
      function endHole(pts, word) { card.push(pts ? strokes : 6); if (pts) { api.add(pts); api.float('+' + pts, h.cup[0], h.cup[1] - 62, 34, '#ffe27a'); api.burst(h.cup[0], h.cup[1], '#ffe27a', strokes === 1 ? 40 : 12); api.sfx(strokes === 1 ? 'win' : 'good') } else api.sfx('bad'); api.say(word); st = 'done'; wait = 0 }
      function step(dt) {
        t += dt; if (intro > 0) intro -= dt; if (st === 'done') { wait += dt; if (wait > 1.5) next(); return } if (st === 'wet') { wait += dt; if (wait > .9) { b = { x: last.x, y: last.y, vx: 0, vy: 0 }; if (strokes >= 5) endHole(0, 'On to the next one'); else st = 'aim' } return } if (st !== 'roll') return; wait += dt;
        const r = roll(h, b, dt, t); if (r === 'cup') { b.x = h.cup[0]; b.y = h.cup[1]; if (strokes === 1) aces++; endHole(PAY[strokes], ['', aces > 1 ? `${aces} holes in one!` : 'Hole in one!', 'Nice putt!', 'In the cup', 'Got there', 'Finally!'][strokes]) } else if (r === 'wet') { st = 'wet'; wait = 0; strokes++; api.burst(b.x, b.y, '#cdf3fb', 20); api.say('Splash! One stroke'); api.sfx('splash') } else if (r === 'stop' || wait > 14) { b.vx = b.vy = 0; if (strokes >= 5) endHole(0, 'On to the next one'); else { st = 'aim'; ang = Math.atan2(h.cup[1] - b.y, h.cup[0] - b.x) } } else if (r === 'hit') api.sfx('land')
      }
      const pull = () => { const dx = drag.x - drag.nx, dy = drag.y - drag.ny, l = Math.hypot(dx, dy); return l < 10 ? null : [Math.atan2(dy, dx), Math.min(1, (l - 6) / 150)] };
      if (window.STUART_TESTING) window.TP = { HOLES, roll, flip, hit, get: () => ({ k, st, strokes, h, b, card, t }) };
      return {
        update(dt) { acc += dt; while (acc >= 1 / 240) { step(1 / 240); acc -= 1 / 240 } if (st === 'roll') { trail.push([b.x, b.y]); if (trail.length > 16) trail.shift() } else if (trail.length) trail.shift() },
        draw(c, now) {
          shore(c, 600); green(c, h, t); const aim = st === 'aim' && !ended ? drag ? pull() : keys ? [ang, pow] : null : null, near = Math.hypot(b.x - h.cup[0], b.y - h.cup[1]);
          trail.forEach(([x, y], i) => { c.fillStyle = `rgba(255,255,255,${i / trail.length * .3})`; c.beginPath(); c.arc(x, y, BR * i / trail.length, 0, TAU); c.fill() });
          if (aim) { const [a, p] = aim, L = 30 + p * 120; c.strokeStyle = p > .8 ? '#ff8f6b' : p > .45 ? '#ffe27a' : '#fff'; c.fillStyle = c.strokeStyle; c.lineWidth = 5; c.lineCap = 'round'; c.setLineDash([1, 11]); c.beginPath(); c.moveTo(b.x + Math.cos(a) * 16, b.y + Math.sin(a) * 16); c.lineTo(b.x + Math.cos(a) * L, b.y + Math.sin(a) * L); c.stroke(); c.setLineDash([]); c.save(); c.translate(b.x + Math.cos(a) * (L + 6), b.y + Math.sin(a) * (L + 6)); c.rotate(a); c.beginPath(); c.moveTo(10, 0); c.lineTo(-6, -9); c.lineTo(-6, 9); c.fill(); c.restore() }
          if (st !== 'wet') { const s = st === 'done' && card[k] < 6 ? Math.max(0, 1 - wait * 3) : 1; if (s > 0) golf(c, b.x, b.y, BR * s) } if (st === 'aim' && !aim) { c.strokeStyle = `rgba(255,255,255,${.5 + .4 * Math.sin(now * 5)})`; c.lineWidth = 2.5; c.beginPath(); c.arc(b.x, b.y, 14 + Math.sin(now * 5) * 2, 0, TAU); c.stroke() } flag(c, h, t, near < 60 ? .35 : 1);
          c.fillStyle = 'rgba(5,40,25,.75)'; c.fillRect(0, 0, 400, 50); text(c, `Hole ${k + 1} of 9`, 14, 26, 20, '#fff', { a: 'left' }); text(c, h.n, 200, 26, 17, '#d4f0d9', { w: 600 }); text(c, `Stroke ${Math.min(5, strokes + (st === 'aim' ? 1 : 0))}`, 386, 26, 18, '#fff', { a: 'right' });
          if (st === 'aim' && k === 0 && strokes === 0 && !aim) text(c, 'Pull back and let go', 200, 572, 21, '#fff');
        },
        down(x, y) { if (st === 'aim' && !ended) { drag = { x, y, nx: x, ny: y }; keys = false } }, move(x, y) { if (drag) { drag.nx = x; drag.ny = y } }, up() { if (!drag) return; const p = pull(); drag = null; if (p) hit(...p) }, cancel() { drag = null },
        key(q) { if (st !== 'aim') return; if (!keys) { keys = true; if (q !== ' ' && q !== 'Enter') return } if (q === 'ArrowLeft') ang -= .03; else if (q === 'ArrowRight') ang += .03; else if (q === 'ArrowUp') pow = Math.min(1, pow + .03); else if (q === 'ArrowDown') pow = Math.max(.05, pow - .03); else if (q === ' ' || q === 'Enter') hit(ang, pow) },
        after() { const n = card.filter(x => x < 6).length; return `<p>${aces ? `${aces === 1 ? 'One hole' : aces + ' holes'} in one. ` : ''}${n === 9 ? 'You finished every hole.' : `You finished ${n} of 9 holes.`} Strokes: ${card.map(x => x > 5 ? 'X' : x).join(' ')}</p>` }
      };
    },
    art(c) { shore(c, 250); const h = { out: [[30, 36], [370, 36], [370, 214], [30, 214]], cup: [300, 104], water: [[190, 164, 58, 32]], rocks: [[150, 74, 20]], sand: [[330, 176, 26, 22]] }; green(c, h, 1); golf(c, 82, 150, 10); c.strokeStyle = '#fff'; c.lineWidth = 5; c.lineCap = 'round'; c.setLineDash([1, 12]); c.beginPath(); c.moveTo(104, 145); c.lineTo(270, 111); c.stroke(); c.setLineDash([]); flag(c, h, 1) }
  };
  window.ARCADE.push(hoops, putting);
}
