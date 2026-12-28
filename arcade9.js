// Lake Road Rally: drive the shore road, switch lanes to dodge traffic, grab gas, and see how far you get.
// Same pattern as the games in arcade.js: make(api) returns update/draw/down/key, and art(c) draws the card picture.
{
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const text = (c, s, x, y, size, col, o = {}) => { c.font = `${o.w || 800} ${size}px Park, sans-serif`; c.textAlign = o.a || 'center'; c.textBaseline = 'middle'; if (o.line) { c.lineWidth = o.line; c.strokeStyle = 'rgba(0,0,0,.5)'; c.strokeText(s, x, y) } c.fillStyle = col; c.fillText(s, x, y) };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h) };
  const W = 400, H = 600, CY = 470, MILE = 4000; // the player's car sits at CY; 4000 pixels of road make a mile
  const roadX = wy => 208 + 26 * Math.sin(wy / 600) + 10 * Math.sin(wy / 240); // the road's center, by distance along it

  /* the scenery: the lake on the left, pines on the right, the road between */
  function scene(c, dist, L, now) {
    const half = L.lanes * L.lw / 2;
    c.fillStyle = '#3d7d3a'; c.fillRect(0, 0, W, H);
    // lake and shore, following the road's bends
    c.fillStyle = '#d8c48e'; c.beginPath(); c.moveTo(0, 0); for (let y = 0; y <= H; y += 20) c.lineTo(roadX(dist + H - y) - half - 22, y); c.lineTo(0, H); c.fill();
    c.fillStyle = '#2f6f9a'; c.beginPath(); c.moveTo(0, 0); for (let y = 0; y <= H; y += 20) c.lineTo(roadX(dist + H - y) - half - 38 + 6 * Math.sin((dist + H - y) / 90), y); c.lineTo(0, H); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 2; c.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const wy = Math.floor(dist / 170) * 170 + i * 170 - 340, y = H - (wy - dist) + (i % 2) * 40, x = 14 + ((i * 47) % 50); if (x < roadX(dist + H - y) - half - 60) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 8, y - 5, x + 16, y); c.stroke() } }
    // docks and a boat now and then
    for (let k = Math.floor((dist - 200) / 1300); k <= Math.floor((dist + H) / 1300); k++) { const wy = k * 1300 + 600, y = H - (wy - dist), sx = roadX(wy) - half - 34; if (y < -40 || y > H + 40) continue; c.fillStyle = '#8a6a43'; c.fillRect(sx - 52, y - 5, 54, 10); if (k % 2) { c.fillStyle = '#f4f4f4'; c.beginPath(); c.ellipse(sx - 40, y + 20, 15, 6, 0, 0, TAU); c.fill(); c.fillStyle = '#c0392b'; c.fillRect(sx - 46, y + 17, 8, 5) } }
    // pines on the right
    for (let k = Math.floor((dist - 100) / 70); k <= Math.floor((dist + H + 60) / 70); k++) {
      const wy = k * 70, y = H - (wy - dist), r = ((k * 7919) % 13) / 13, sx = roadX(wy) + half + 34 + r * 60; if (sx > W + 20) continue;
      c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(sx + 6, y + 14, 15, 6, 0, 0, TAU); c.fill();
      c.fillStyle = r > .5 ? '#1f5130' : '#24603a'; for (const [s, o] of [[19, 10], [14, -2], [9, -13]]) { c.beginPath(); c.moveTo(sx, y + o - s); c.lineTo(sx - s, y + o + s * .45); c.lineTo(sx + s, y + o + s * .45); c.fill() }
    }
    // the road
    c.fillStyle = '#55595e'; c.beginPath(); for (let y = 0; y <= H; y += 20) c.lineTo(roadX(dist + H - y) - half - 8, y); for (let y = H; y >= 0; y -= 20) c.lineTo(roadX(dist + H - y) + half + 8, y); c.fill();
    c.strokeStyle = '#f2f2f2'; c.lineWidth = 3; for (const s of [-1, 1]) { c.beginPath(); for (let y = 0; y <= H; y += 20) c.lineTo(roadX(dist + H - y) + s * (half + 2), y); c.stroke() }
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.setLineDash([26, 30]); c.lineDashOffset = -(dist % 56);
    for (let i = 1; i < L.lanes; i++) { c.beginPath(); for (let y = -20; y <= H + 20; y += 20) c.lineTo(roadX(dist + H - y) - half + i * L.lw, y); c.stroke() }
    c.setLineDash([]);
  }

  const car = (c, x, y, col, o = {}) => { // a car seen from above, nose up
    c.save(); c.translate(x, y); if (o.tilt) c.rotate(o.tilt);
    c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, -15, -25, 34, 56, 9); c.fill();
    c.fillStyle = col; rr(c, -17, -29, 34, 58, 9); c.fill();
    c.fillStyle = 'rgba(20,35,55,.85)'; rr(c, -13, -17, 26, 12, 4); c.fill(); rr(c, -12, 10, 24, 9, 3); c.fill();
    c.fillStyle = 'rgba(255,255,255,.2)'; rr(c, -11, -4, 22, 13, 3); c.fill();
    if (o.stripe) { c.fillStyle = '#fff'; c.fillRect(-4, -29, 3, 58); c.fillRect(2, -29, 3, 58) }
    c.fillStyle = '#ffe9a8'; c.fillRect(-14, -29, 7, 3); c.fillRect(7, -29, 7, 3); c.fillStyle = '#b8261d'; c.fillRect(-14, 26, 7, 3); c.fillRect(7, 26, 7, 3);
    c.restore();
  };
  const pickup = (c, x, y, col) => { // a pickup pulling a boat on a trailer
    c.fillStyle = 'rgba(0,0,0,.22)'; rr(c, -16 + x + 3, y - 30, 34, 120, 8); c.fill();
    c.fillStyle = '#333'; c.fillRect(x - 2, y + 28, 4, 12);
    c.fillStyle = '#6d6d6d'; rr(c, x - 15, y + 38, 30, 52, 4); c.fill();
    c.fillStyle = '#f5f5f5'; c.beginPath(); c.moveTo(x, y + 36); c.quadraticCurveTo(x + 17, y + 50, x + 13, y + 90); c.lineTo(x - 13, y + 90); c.quadraticCurveTo(x - 17, y + 50, x, y + 36); c.fill();
    c.fillStyle = '#2e86c1'; c.fillRect(x - 13, y + 62, 26, 4); c.fillStyle = 'rgba(20,35,55,.6)'; c.fillRect(x - 8, y + 50, 16, 7);
    c.fillStyle = col; rr(c, x - 17, y - 30, 34, 60, 7); c.fill(); c.fillStyle = 'rgba(20,35,55,.85)'; rr(c, x - 13, y - 17, 26, 11, 3); c.fill();
    c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, x - 13, y + 2, 26, 24, 3); c.fill();
    c.fillStyle = '#b8261d'; c.fillRect(x - 14, y + 87, 6, 3); c.fillRect(x + 8, y + 87, 6, 3);
  };
  const deer = (c, x, y, dir, now) => {
    c.save(); c.translate(x, y); c.scale(dir, 1); const leg = Math.sin(now * 14) * 4;
    c.strokeStyle = '#6b4423'; c.lineWidth = 3; c.lineCap = 'round'; for (const [lx, s] of [[-11, 1], [-7, -1], [8, 1], [12, -1]]) { c.beginPath(); c.moveTo(lx, 2); c.lineTo(lx + leg * s, 13); c.stroke() }
    c.fillStyle = '#9a6a3c'; c.beginPath(); c.ellipse(0, 0, 17, 8, 0, 0, TAU); c.fill(); c.fillStyle = '#f4e6d0'; c.beginPath(); c.arc(-16, -2, 3.5, 0, TAU); c.fill();
    c.fillStyle = '#9a6a3c'; c.beginPath(); c.ellipse(19, -7, 7, 5, -.4, 0, TAU); c.fill();
    c.strokeStyle = '#5a3a1c'; c.lineWidth = 2; c.beginPath(); c.moveTo(19, -11); c.lineTo(16, -20); c.moveTo(17, -16); c.lineTo(12, -19); c.moveTo(21, -11); c.lineTo(25, -20); c.moveTo(24, -16); c.lineTo(29, -18); c.stroke();
    c.restore();
  };
  const gas = (c, x, y, now) => {
    const b = Math.sin(now * 5) * 2; c.fillStyle = 'rgba(255,230,120,.35)'; c.beginPath(); c.arc(x, y + b, 19, 0, TAU); c.fill();
    c.fillStyle = '#d63a2a'; rr(c, x - 10, y - 12 + b, 20, 25, 3); c.fill(); c.fillStyle = '#222'; c.fillRect(x + 3, y - 17 + b, 6, 6);
    text(c, 'GAS', x, y + 1 + b, 8, '#fff', { w: 900 });
  };
  const hole = (c, x, y) => { c.fillStyle = '#34373a'; c.beginPath(); c.ellipse(x, y, 17, 10, .2, 0, TAU); c.fill(); c.fillStyle = '#26282a'; c.beginPath(); c.ellipse(x + 2, y + 1, 11, 6, .2, 0, TAU); c.fill() };
  const COLORS = ['#2e86c1', '#f1c40f', '#ecf0f1', '#27ae60', '#8e44ad', '#e67e22', '#34495e'];

  const rally = {
    id: 'rally', name: 'Lake Road Rally', blurb: 'Drive the shore road. Switch lanes to dodge traffic and deer, grab gas, and see how far you get.', W, H, bg: ['#2f6f9a', '#3d7d3a'],
    levels: [
      { id: 'rallyeasy', label: 'easy', s: 'Easy', more: 'four lanes, light traffic, no deer', lanes: 4, lw: 60, v0: 230, vg: 3.2, vmax: 430, gap: 1.3, two: .15, deer: 0, holes: .1, gasP: .2, burn: 1 / 45, lives: 3, night: false },
      { id: 'rally', label: 'medium', s: 'Medium', more: 'three lanes, more traffic, and deer on the road', lanes: 3, lw: 70, v0: 260, vg: 4.2, vmax: 520, gap: 1.05, two: .35, deer: .1, holes: .15, gasP: .16, burn: 1 / 36, lives: 3, night: false },
      { id: 'rallyhard', label: 'hard', s: 'Hard', more: 'night driving by headlights, faster and busier, two dents and you are done', lanes: 3, lw: 70, v0: 300, vg: 5.2, vmax: 600, gap: .9, two: .45, deer: .15, holes: .18, gasP: .15, burn: 1 / 30, lives: 2, night: true }],
    start: 1, levelAsk: 'How hard?',
    how: ['Tap the left or right side of the screen (or use the arrow keys) to change lanes. You can also drag the car with your finger.', 'Dodge cars, boat trailers, potholes and deer. Each hit is a dent; three dents and the rally is over. Hard gives you two.', 'Watch the gas gauge and grab gas cans. Every mile scores 100. A gas can is +25, and a last-second dodge is a close shave: +50.'],
    make(api) {
      const L = api.level || rally.levels[1], rng = api.rng('road'), half = L.lanes * L.lw / 2;
      let st = 'go', T = 0, dist = 0, v = L.v0, slow = 1, lane = Math.floor((L.lanes - 1) / 2), cx = 0, fuel = 1, dents = 0, hurt = 0, things = [], nextAt = 500, longLast = false, acc = 0, miles = 0, pts = 0, from = -1, moved = -9, drag = null, shaves = 0, cans = 0, endT = 0, why = '';
      const laneX = (i, y) => roadX(dist + H - y) - half + (i + .5) * L.lw;
      cx = laneX(lane, CY);
      function row() { // put the next row of things on the road, always leaving a way through
        const y = -130, free = Array.from({ length: L.lanes }, (_, i) => i), take = () => free.splice(Math.floor(rng() * free.length), 1)[0];
        if (L.deer && rng() < L.deer) { const dir = rng() < .5 ? 1 : -1; things.push({ k: 'deer', y, lane: dir > 0 ? -.6 : L.lanes - .4, dir, sp: L.lw / (1.2 + rng() * .5), h: 26, w: 40 }); return }
        const n = L.lanes > 2 && !longLast && rng() < L.two ? 2 : 1; longLast = false;
        for (let i = 0; i < n; i++) { const ln = take(), r = rng(); if (r < L.holes) things.push({ k: 'hole', y, lane: ln, h: 18, w: 30 }); else if (r < L.holes + .22 && (longLast = true)) things.push({ k: 'truck', y: y - 60, lane: ln, h: 118, w: 32, col: COLORS[Math.floor(rng() * COLORS.length)], top: -30 }); else things.push({ k: 'car', y, lane: ln, h: 56, w: 32, col: COLORS[Math.floor(rng() * COLORS.length)] }) }
        if (rng() < L.gasP + (fuel < .35 ? .25 : 0)) things.push({ k: 'gas', y: y - 10, lane: take(), h: 26, w: 26 });
      }
      function steer(d) { if (st !== 'go') return; const to = clamp(lane + d, 0, L.lanes - 1); if (to !== lane) { from = lane; lane = to; moved = T; api.sfx('swap') } else api.sfx('no') }
      function hit(o) {
        if (o.k === 'gas') { o.gone = true; fuel = Math.min(1, fuel + .4); cans++; pts += 25; api.add(25); api.float('+25 gas', cx, CY - 50, 22, '#ffe27a'); api.sfx('good'); return }
        if (hurt > 0) return; o.gone = o.k !== 'hole'; dents++; hurt = 1.6; slow = .55; api.sfx('bad'); api.burst(cx, CY - 20, '#ffb347', 22);
        api.say(dents >= L.lives ? 'Crash!' : o.k === 'deer' ? 'Oh deer! A dent.' : o.k === 'hole' ? 'Pothole! A dent.' : 'Bump! A dent.');
        if (dents >= L.lives) { st = 'crash'; endT = T; why = 'crash' }
      }
      function step(dt) {
        T += dt; if (st === 'done') return;
        if (st !== 'go') { v = Math.max(0, v - 420 * dt); dist += v * dt; if (T - endT > 1.6) { st = 'done'; api.over() } return }
        slow = Math.min(1, slow + dt * .3); hurt = Math.max(0, hurt - dt); v = Math.min(L.vmax, L.v0 + L.vg * T) * slow;
        const dd = v * dt; dist += dd; fuel -= L.burn * dt;
        if (fuel <= 0) { fuel = 0; st = 'empty'; endT = T; why = 'gas'; api.say('Out of gas!'); api.sfx('end'); return }
        const m = Math.floor(dist / MILE * 100) / 100, got = Math.floor(dist / MILE * 100) - Math.floor(miles * 100); if (got > 0) { pts += got; api.add(got) } if (Math.floor(dist / MILE) > Math.floor(miles)) { api.float(`Mile ${Math.floor(dist / MILE)}`, 200, 150, 26, '#fff'); api.sfx('star') } miles = m;
        nextAt -= dd; if (nextAt <= 0) { row(); nextAt = L.gap * Math.max(v, L.v0) * (.85 + rng() * .3) }
        const tx = drag !== null ? clamp(drag, laneX(0, CY), laneX(L.lanes - 1, CY)) : laneX(lane, CY); cx += (tx - cx) * Math.min(1, dt * 16);
        for (const o of things) {
          const was = o.y; o.y += dd; if (o.k === 'deer') { o.lane += o.dir * o.sp / L.lw * dt; if (o.lane < -1 || o.lane > L.lanes) o.gone = true }
          const ox = laneX(o.lane, o.y), top = o.y + (o.top || 0) - (o.k === 'truck' ? 0 : o.h / 2), bot = o.k === 'truck' ? o.y + 90 : o.y + o.h / 2;
          if (!o.gone && Math.abs(ox - cx) < (o.w + 30) / 2 - 4 && bot > CY - 26 && top < CY + 26) hit(o);
          // a close shave: it was in the lane you just left, and you left it in the last moment
          if (!o.gone && !o.shaved && o.k !== 'gas' && was + (o.k === 'truck' ? 90 : o.h / 2) < CY - 26 && bot >= CY - 26 && Math.round(o.lane) === from && T - moved < .45 && hurt <= 0) { o.shaved = true; shaves++; pts += 50; api.add(50); api.float('Close shave! +50', cx, CY - 70, 20, '#bfe7ff'); api.sfx('pop') }
        }
        things = things.filter(o => !o.gone && o.y < H + 140);
      }
      if (window.STUART_TESTING) window.TR = { steer, get: () => ({ st, lane, dist, miles, v, fuel, dents, shaves, cans, n: things.length, things: things.map(o => ({ k: o.k, lane: o.lane, y: o.y })) }), setFuel: f => { fuel = f } };
      return {
        update(dt) { acc += dt; while (acc >= 1 / 120) { step(1 / 120); acc -= 1 / 120 } },
        draw(c, now) {
          scene(c, dist, L, now);
          for (const o of things) { const x = laneX(o.lane, o.y); if (o.k === 'hole') hole(c, x, o.y); else if (o.k === 'gas') gas(c, x, o.y, now); else if (o.k === 'car') car(c, x, o.y, o.col); else if (o.k === 'truck') pickup(c, x, o.y, o.col); else deer(c, x, o.y, o.dir, now) }
          const tilt = clamp((laneX(lane, CY) - cx) / 160, -.3, .3) * (drag === null ? 1 : .5), blink = hurt > 0 && Math.floor(now * 12) % 2;
          if (!blink) car(c, cx, CY, '#d63a2a', { stripe: true, tilt: st === 'crash' ? Math.sin(T * 9) * .4 : tilt });
          if (L.night) { // dark all around, except where the headlights reach
            c.save(); c.fillStyle = 'rgba(4,8,22,.86)'; c.beginPath(); c.rect(0, 0, W, H); const hx = cx, hy = CY - 28;
            c.moveTo(hx - 15, hy); c.lineTo(hx - 95, hy - 300); c.quadraticCurveTo(hx, hy - 360, hx + 95, hy - 300); c.lineTo(hx + 15, hy); c.lineTo(hx + 30, CY + 40); c.lineTo(hx - 30, CY + 40); c.closePath(); c.fill('evenodd');
            const g = c.createLinearGradient(0, hy, 0, hy - 320); g.addColorStop(0, 'rgba(255,240,190,.18)'); g.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(hx - 15, hy); c.lineTo(hx - 95, hy - 300); c.quadraticCurveTo(hx, hy - 360, hx + 95, hy - 300); c.lineTo(hx + 15, hy); c.fill(); c.restore();
            for (const o of things) { const x = laneX(o.lane, o.y); if (o.k === 'car' || o.k === 'truck') { const ty = o.k === 'truck' ? o.y + 88 : o.y + 27; c.fillStyle = '#ff3b2f'; c.shadowColor = '#ff3b2f'; c.shadowBlur = 10; c.fillRect(x - 14, ty, 6, 3); c.fillRect(x + 8, ty, 6, 3); c.shadowBlur = 0 } else if (o.k === 'deer') { c.fillStyle = '#d8ffb0'; c.beginPath(); c.arc(x + o.dir * 21, o.y - 8, 2, 0, TAU); c.fill() } else if (o.k === 'gas') { c.fillStyle = 'rgba(255,220,110,.7)'; c.beginPath(); c.arc(x, o.y, 5, 0, TAU); c.fill() } }
          }
          // dashboard: miles, gas gauge, dents left
          c.fillStyle = 'rgba(10,24,40,.8)'; rr(c, 8, 8, 384, 40, 10); c.fill();
          text(c, `${miles.toFixed(2)} mi`, 22, 28, 17, '#ffe27a', { a: 'left' }); text(c, `${Math.round(v / 6.2)} mph`, 112, 28, 13, '#cfe0ee', { a: 'left', w: 700 });
          text(c, 'Gas', 182, 28, 13, '#cfe0ee', { a: 'left', w: 700 }); c.fillStyle = 'rgba(255,255,255,.2)'; rr(c, 212, 21, 90, 14, 6); c.fill();
          const low = fuel < .25; c.fillStyle = low ? (Math.floor(now * 4) % 2 ? '#e2452e' : '#ff8a70') : fuel < .5 ? '#f1c40f' : '#5ec26a'; rr(c, 212, 21, Math.max(4, 90 * fuel), 14, 6); c.fill();
          for (let i = 0; i < L.lives; i++) { c.fillStyle = i < L.lives - dents ? '#d63a2a' : 'rgba(255,255,255,.25)'; rr(c, 318 + i * 22, 18, 14, 20, 4); c.fill() }
          if (low && st === 'go') text(c, 'Low on gas! Grab a can.', 200, 66, 15, '#ffb347', { line: 3 });
          if (T < 2.5 && st === 'go') text(c, 'Tap left or right to change lanes', 200, 590, 15, '#fff', { w: 700, line: 3 });
          if (st === 'empty') text(c, 'Out of gas!', 200, 300, 34, '#ffe27a', { line: 5 });
        },
        down(x) { if (st !== 'go') return; drag = null; this.sx = x; this.moved = false; steer(x < cx ? -1 : 1) },
        move(x) { if (st !== 'go' || this.sx === undefined) return; if (!this.moved && Math.abs(x - this.sx) < 18) return; this.moved = true; drag = x },
        up() { if (drag !== null) { let best = 0; for (let i = 1; i < L.lanes; i++) if (Math.abs(laneX(i, CY) - drag) < Math.abs(laneX(best, CY) - drag)) best = i; if (best !== lane) { from = lane; lane = best; moved = T } } drag = null; this.sx = undefined },
        key(k) { if (k === 'ArrowLeft') steer(-1); else if (k === 'ArrowRight') steer(1) },
        after: () => `<p class="lvl">${miles.toFixed(2)} miles${why === 'gas' ? ', out of gas' : ''}. ${cans} gas can${cans === 1 ? '' : 's'}, ${shaves} close shave${shaves === 1 ? '' : 's'}.</p>`
      };
    },
    art(c) {
      const L = rally.levels[1]; c.save(); c.translate(0, -230); scene(c, 1800, L, 0);
      const half = L.lanes * L.lw / 2, lx = (i, y) => roadX(1800 + H - y) - half + (i + .5) * L.lw;
      car(c, lx(0, 330), 330, '#2e86c1'); pickup(c, lx(2, 300), 300, '#ecf0f1'); gas(c, lx(1, 350), 350, 0); car(c, lx(1, 440), 440, '#d63a2a', { stripe: true, tilt: -.12 });
      c.restore(); c.fillStyle = 'rgba(10,24,40,.8)'; rr(c, 12, 12, 92, 30, 8); c.fill(); text(c, '12.40 mi', 58, 27, 14, '#ffe27a');
    }
  };
  window.ARCADE.push(rally);
}
