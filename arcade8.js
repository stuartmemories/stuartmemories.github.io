// Home Run Derby: tap to swing. Timing decides where the ball goes. Ten outs and you are done.
// Same pattern as the games in arcade.js: make(api) returns update/draw/down/key, and art(c) draws the card picture.
{
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const text = (c, s, x, y, size, col, o = {}) => { c.font = `${o.w || 800} ${size}px Park, sans-serif`; c.textAlign = o.a || 'center'; c.textBaseline = 'middle'; if (o.line) { c.lineWidth = o.line; c.strokeStyle = 'rgba(0,0,0,.45)'; c.strokeText(s, x, y) } c.fillStyle = col; c.fillText(s, x, y) };

  /* the ballpark, seen from just behind home plate. Field spots are in feet: x across, z out toward center field. */
  const HZ = 196, FY = 1133, FX = 240, CAM = 60, EYE = 18, OUTS = 10;
  const P = (x, z, h = 0) => [200 + x * FX / (z + CAM), HZ + (EYE - h) * FY / (z + CAM)];
  const fence = a => 330 + 70 * Math.cos(2 * a); // 330 down the lines, 400 to center
  const at = (d, a, h) => P(d * Math.sin(a), d * Math.cos(a), h);
  const LAKE = 455; // a ball that carries this far lands in Stuart Lake

  function park(c, now = 0) {
    const sky = c.createLinearGradient(0, 0, 0, HZ); sky.addColorStop(0, '#5aa6e0'); sky.addColorStop(1, '#cfe8f5'); c.fillStyle = sky; c.fillRect(0, 0, 400, HZ + 2);
    c.fillStyle = 'rgba(255,255,255,.85)'; for (const [x, y, s] of [[70, 50, 1], [250, 34, .8], [340, 80, .6]]) { c.beginPath(); c.ellipse(x + Math.sin(now / 9 + x) * 6, y, 34 * s, 12 * s, 0, 0, TAU); c.ellipse(x + 22 * s, y - 8 * s, 22 * s, 12 * s, 0, 0, TAU); c.fill() }
    // far shore, then Stuart Lake right behind the outfield
    c.fillStyle = '#3f6f45'; c.beginPath(); c.moveTo(0, HZ - 6); for (let i = 0; i <= 40; i++) c.lineTo(i * 10, HZ - 10 - (i * 37 % 11) - (i % 3) * 3); c.lineTo(400, HZ + 4); c.lineTo(0, HZ + 4); c.fill();
    c.fillStyle = '#2b5236'; for (let i = 0; i < 26; i++) { const x = (i * 61) % 400 + 6, h = 12 + (i * 13) % 10; c.beginPath(); c.moveTo(x, HZ - 6 - h); c.lineTo(x - 5, HZ - 4); c.lineTo(x + 5, HZ - 4); c.fill() }
    const [, ly] = at(LAKE - 30, 0, 0), lake = c.createLinearGradient(0, HZ, 0, ly); lake.addColorStop(0, '#6fa9cf'); lake.addColorStop(1, '#3f82b2'); c.fillStyle = lake; c.fillRect(0, HZ, 400, ly - HZ + 30);
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.5; for (let i = 0; i < 10; i++) { const x = (i * 47 + now * 6) % 420 - 10, y = HZ + 4 + (i * 7) % (ly - HZ); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 14, y); c.stroke() }
    // grass, mowed in rings
    const A = Math.PI / 4, arc = (d, h) => { const pts = []; for (let i = 0; i <= 24; i++) { const a = -A + i / 24 * 2 * A; pts.push(at(d * (fence(a) / 400), a, h)) } return pts };
    const wall = arc(400, 0); c.fillStyle = '#3e8f3e'; c.beginPath(); c.moveTo(-40, 700); c.lineTo(-40, wall[0][1]); for (const [x, y] of wall) c.lineTo(x, y); c.lineTo(440, wall[24][1]); c.lineTo(440, 700); c.fill();
    for (let r = 380; r > 40; r -= 40) { c.fillStyle = (r / 40) % 2 ? '#47a047' : '#3e8f3e'; c.beginPath(); const p = arc(r, 0), q = arc(r - 20, 0); c.moveTo(...p[0]); for (const v of p) c.lineTo(...v); for (const v of q.reverse()) c.lineTo(...v); c.fill() }
    // the outfield wall, with distance signs
    const top = arc(400, 9); c.fillStyle = '#1f4d33'; c.beginPath(); c.moveTo(...wall[0]); for (const v of wall) c.lineTo(...v); for (const v of [...top].reverse()) c.lineTo(...v); c.fill();
    c.strokeStyle = '#f1c40f'; c.lineWidth = 2; c.beginPath(); c.moveTo(...top[0]); for (const v of top) c.lineTo(...v); c.stroke();
    for (const a of [-A, -A / 2, 0, A / 2, A]) { const b = Math.abs(a) === A ? a * .86 : a, [x, y] = at(fence(b) - 2, b, 4.5); text(c, String(Math.round(fence(a))), x, y, 9, '#fff', { w: 900 }) }
    for (const s of [-1, 1]) { const [x0, y0] = at(fence(A * s), A * s, 0), [x1, y1] = at(fence(A * s), A * s, 34); c.strokeStyle = '#f1c40f'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke() }
    // infield dirt, grass, bases, mound and foul lines
    c.fillStyle = '#c58b55'; c.beginPath(); c.moveTo(...P(0, -6)); for (let i = 0; i <= 20; i++) { const a = -A - .05 + i / 20 * (2 * A + .1); c.lineTo(...at(130, a, 0)) } c.closePath(); c.fill();
    c.fillStyle = '#47a047'; c.beginPath(); for (const [x, z] of [[0, 9], [57, 63.6], [0, 118], [-57, 63.6]]) c.lineTo(...P(x, z)); c.closePath(); c.fill();
    c.fillStyle = '#c58b55'; const [mx, my] = P(0, 60.5); c.beginPath(); c.ellipse(mx, my, 15, 4.5, 0, 0, TAU); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 2; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(...P(0, 0)); c.lineTo(...at(fence(A * s), A * s, 0)); c.stroke() }
    c.fillStyle = '#fff'; for (const [x, z] of [[63.6, 63.6], [0, 127], [-63.6, 63.6]]) { const [bx, by] = P(x, z); c.fillRect(bx - 3, by - 1.5, 6, 3) }
    c.fillStyle = '#c58b55'; c.beginPath(); c.ellipse(200, 552, 120, 34, 0, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(186, 540); c.lineTo(214, 540); c.lineTo(214, 548); c.lineTo(200, 556); c.lineTo(186, 548); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.strokeRect(126, 520, 46, 58); c.strokeRect(228, 520, 46, 58);
  }

  function pitcher(c, k) { // k: 0 set, rising to 1 at release
    const [x, y] = P(0, 60.5), s = 1.05; c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, 0, 9, 2.5, 0, 0, TAU); c.fill();
    c.strokeStyle = '#eee'; c.lineWidth = 3; c.beginPath(); c.moveTo(-3, 0); c.lineTo(-1, -11); c.moveTo(3, 0); c.lineTo(1, -11); c.stroke();
    c.fillStyle = '#b33a2b'; c.fillRect(-4.5, -22, 9, 12);
    const arm = -2.6 + k * 3.6; c.strokeStyle = '#e8b48a'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(3, -20); c.lineTo(3 + Math.cos(arm) * 9, -20 + Math.sin(arm) * 9); c.stroke();
    c.fillStyle = '#e8b48a'; c.beginPath(); c.arc(0, -25.5, 3.6, 0, TAU); c.fill(); c.fillStyle = '#b33a2b'; c.beginPath(); c.arc(0, -27, 3.8, Math.PI, TAU); c.fill(); c.fillRect(-1, -28, 6, 2);
    c.restore();
  }
  function batter(c, swing) { // swing: 0 loaded, 1 follow-through
    c.save(); c.translate(150, 548);
    c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 6, 30, 8, 0, 0, TAU); c.fill();
    c.strokeStyle = '#e9e9e9'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-12, 0); c.lineTo(-6, -36); c.moveTo(12, 0); c.lineTo(6, -36); c.stroke();
    const twist = swing * .5; c.fillStyle = '#1e3a6e'; c.save(); c.translate(0, -60); c.rotate(twist * .4); c.beginPath(); c.roundRect ? c.roundRect(-15, -26, 30, 46, 8) : c.rect(-15, -26, 30, 46); c.fill(); c.fillStyle = '#fff'; text(c, '7', 0, -4, 16, '#fff', { w: 900 }); c.restore();
    // bat swings around the hands
    const hx = 14 + swing * 10, hy = -76 + swing * 6, ang = mix(-2.35, .55, swing < 1 ? 1 - (1 - swing) ** 2 : 1);
    c.strokeStyle = '#7a4b22'; c.lineWidth = 7; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + Math.cos(ang) * 30, hy + Math.sin(ang) * 30); c.stroke();
    c.strokeStyle = '#c98b4b'; c.lineWidth = 11; c.beginPath(); c.moveTo(hx + Math.cos(ang) * 30, hy + Math.sin(ang) * 30); c.lineTo(hx + Math.cos(ang) * 82, hy + Math.sin(ang) * 82); c.stroke();
    c.strokeStyle = '#e8b48a'; c.lineWidth = 8; c.beginPath(); c.moveTo(-8, -78); c.lineTo(hx, hy); c.moveTo(10, -78); c.lineTo(hx, hy); c.stroke();
    c.fillStyle = '#e8b48a'; c.beginPath(); c.arc(0, -96, 12, 0, TAU); c.fill(); c.fillStyle = '#1e3a6e'; c.beginPath(); c.arc(0, -99, 13, Math.PI * .95, TAU + .1); c.fill(); c.fillRect(2, -100, 18, 5);
    c.restore();
  }
  function baseball(c, x, y, r) {
    const g = c.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#d8d3c8'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    if (r > 5) { c.strokeStyle = '#c0392b'; c.lineWidth = Math.max(1, r * .12); c.beginPath(); c.arc(x - r * 1.05, y, r * .8, -.9, .9); c.stroke(); c.beginPath(); c.arc(x + r * 1.05, y, r * .8, Math.PI - .9, Math.PI + .9); c.stroke() }
  }

  const ZX = 200, ZY = 474, ZW = 64, ZH = 78; // the strike zone, as it looks over the plate
  const derby = {
    id: 'derby', name: 'Home Run Derby', blurb: 'Tap to swing. Time it right and send it over the fence, or all the way into the lake.', W: 400, H: 600, bg: ['#5aa6e0', '#3e8f3e'],
    levels: [
      { id: 'derbyeasy', label: 'easy', s: 'Easy', more: 'slow fastballs right down the middle', T: .95, win: .22, pw: .5, mix: [1, 0, 0], balls: 0 },
      { id: 'derby', label: 'medium', s: 'Medium', more: 'faster pitches, some changeups, and a few balls to lay off', T: .78, win: .13, pw: .55, mix: [.75, .25, 0], balls: .15 },
      { id: 'derbyhard', label: 'hard', s: 'Hard', more: 'heat, changeups and curveballs, and more balls to lay off', T: .64, win: .09, mix: [.55, .2, .25], balls: .25 }],
    start: 1, levelAsk: 'How hard?',
    how: ['Tap (or press the space bar) to swing as the ball reaches the plate. Dead on goes to center; early pulls it to left, late pushes it to right.', 'Any swing that is not a home run is an out, and so is a strike you watch go by. Lay off pitches outside the box: those are balls and cost nothing.', 'Every home run scores its distance in feet. Land one in the lake for a 100-point splash bonus. Three in a row and you are on fire: +50 each. Ten outs ends it.'],
    make(api) {
      const L = api.level || derby.levels[1], rng = api.rng('pitch');
      let st = 'wait', t = 0, T = 0, outs = 0, hrs = 0, streak = 0, longest = 0, swing = -1, swingT = 0, pitch = null, hit = null, acc = 0, n = 0, msg = '';
      function nextPitch() {
        const r = rng(), kind = n < 2 && L.mix[0] < 1 ? 'fast' : r < L.mix[0] ? 'fast' : r < L.mix[0] + L.mix[1] ? 'change' : 'curve', ball = n > 1 && rng() < L.balls;
        const speed = (kind === 'fast' ? 1 : kind === 'change' ? 1.32 : 1.12) * (.95 + rng() * .1);
        const side = rng() < .5 ? -1 : 1, dx = ball ? side * (ZW / 2 + 26 + rng() * 22) : (rng() - .5) * ZW * .6, dy = ball && rng() < .4 ? -(ZH / 2 + 24) : (rng() - .5) * ZH * .55 + (kind === 'change' ? 10 : 0);
        pitch = { kind, ball, T: L.T * speed, dx, dy, bend: kind === 'curve' ? -side * 46 : 0, wind: .55 + rng() * .55, u: 0, gone: false }; n++; st = 'windup'; t = 0; swing = -1; hit = null; msg = '';
      }
      const ballAt = u => { const p = pitch, e = u ** 1.55, x = mix(200, ZX + p.dx, e) + p.bend * Math.sin(Math.PI * Math.min(1, u)) * (1 - u) * .9, y = mix(358, ZY + p.dy, e) - Math.sin(Math.PI * Math.min(1, u)) * (p.kind === 'change' ? 26 : 12); return [x, y, mix(3, 12, e)] };
      function out(say, color = '#fff') { outs++; streak = 0; api.say(say); api.sfx('bad'); msg = say; if (color) {} }
      function tap() {
        if (st !== 'pitch' || swing >= 0) return; swing = 0; swingT = T; api.sfx('swap');
        const e = t - pitch.T; // seconds early (minus) or late (plus)
        if (Math.abs(e) > L.win) { pitch.missed = true; return } // the ball goes by; judged when it reaches the mitt
        let q = 1 - Math.abs(e) / L.win; if (pitch.ball) q *= .35;
        const a = clamp(e / L.win, -1.3, 1.3) * Math.PI / 4 * 1.12 + (rng() - .5) * .08, dist = Math.round(205 + 265 * q ** (L.pw || .6) + (rng() - .5) * 26), foul = Math.abs(a) > Math.PI / 4;
        const hr = !foul && dist > fence(a), lift = hr ? 70 + q * 60 : q < .3 ? 6 : 40 + q * 70;
        hit = { a, dist: hr ? dist : foul ? 240 + q * 120 : q < .3 ? 70 + q * 200 : Math.min(dist, fence(a) - 25), lift, hr, foul, q, t: 0, dur: hr ? 2.1 + dist / 900 : 1.5, kind: foul ? 'foul' : hr ? 'hr' : q < .3 ? 'ground' : 'fly' };
        st = 'hit'; t = 0; api.sfx(q > .6 ? 'pop' : 'land'); if (hr) api.burst(ZX + pitch.dx * .3, ZY, '#fff', 10);
      }
      function result() {
        const h = hit;
        if (h.hr) {
          hrs++; streak++; let pts = h.dist; const splash = h.dist >= LAKE; if (splash) pts += 100; if (streak >= 3) pts += 50; api.add(pts); longest = Math.max(longest, h.dist);
          const [x, y] = at(Math.min(h.dist, LAKE + 20), h.a, 0); api.float(`+${pts}`, x, Math.max(80, y - 30), 30, splash ? '#bfe7ff' : '#ffe27a');
          msg = splash ? `SPLASH! ${h.dist} ft into the lake!` : streak >= 3 ? `On fire! ${h.dist} ft` : h.dist >= 440 ? `Crushed it! ${h.dist} ft` : `Home run! ${h.dist} ft`; api.say(msg); api.sfx(splash ? 'splash' : 'star'); if (splash) api.burst(x, y, '#9fd6ff', 18); api.sfx('good');
        } else out(h.kind === 'foul' ? 'Foul ball. Out!' : h.kind === 'ground' ? 'Grounder. Out!' : `Caught at the wall, ${Math.round(h.dist)} ft. Out!`);
      }
      function step(dt) {
        t += dt; T += dt;
        if (st === 'wait') { if (t > (n ? 1.1 : .9)) nextPitch(); return }
        if (st === 'windup') { if (t > pitch.wind) { st = 'pitch'; t = 0 } return }
        if (st === 'pitch') {
          pitch.u = t / pitch.T;
          if (t > pitch.T + .2) { // reached the mitt
            if (swing >= 0) out(pitch.ball ? 'Swung at a ball. Out!' : 'Swing and a miss. Out!');
            else if (pitch.ball) { msg = 'Ball. Good eye!'; api.say(msg); api.sfx('blink') }
            else out('Strike looking. Out!');
            st = 'after'; t = 0;
          }
          return;
        }
        if (st === 'hit') { hit.t += dt; if (hit.t >= hit.dur && !hit.done) { hit.done = true; result(); st = 'after'; t = 0 } return }
        if (st === 'after' && t > (hit && hit.hr ? 1.1 : .9)) { if (outs >= OUTS) { st = 'end'; api.over() } else { st = 'wait'; t = 0 } }
      }
      if (window.STUART_TESTING) window.THR = { tap, get: () => ({ st, t, outs, hrs, longest, streak, pitch: pitch && { kind: pitch.kind, ball: pitch.ball, T: pitch.T }, hit: hit && { kind: hit.kind, dist: hit.dist, hr: hit.hr } }), swingAt: e => { const go = () => { if (st === 'pitch' && t >= pitch.T + e) tap(); else if (st !== 'end') requestAnimationFrame(go) }; go() } };
      return {
        update(dt) { acc += dt; while (acc >= 1 / 120) { step(1 / 120); acc -= 1 / 120 } },
        draw(c, now) {
          park(c, now);
          const wk = st === 'windup' ? clamp(t / pitch.wind, 0, 1) : st === 'pitch' ? 1 : 0; pitcher(c, wk);
          // the batted ball, with its shadow on the grass
          if (hit && st !== 'wait') {
            const h = hit, u = clamp(h.t / h.dur, 0, 1), d = h.dist * (h.kind === 'ground' ? Math.sqrt(u) : u), z = Math.max(0, 4 * h.lift * u * (1 - u)) + (h.kind === 'ground' ? 0 : 3 * (1 - u)), shown = Math.min(d, h.hr ? LAKE + 40 : d);
            const [sx, sy] = at(shown, h.a, 0), [bx, by] = at(shown, h.a, z), r = Math.max(1.6, 900 / (shown + CAM) * .55);
            c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(sx, sy, r * 1.1, r * .4, 0, 0, TAU); c.fill(); baseball(c, bx, by, r);
          }
          // the pitch on its way in
          if (pitch && (st === 'pitch' || (st === 'windup' && false))) {
            const u = Math.min(pitch.u, 1.15); if (u > 0 && !(swing >= 0 && !pitch.missed && hit)) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.5; c.strokeRect(ZX - ZW / 2, ZY - ZH / 2, ZW, ZH); const [x, y, r] = ballAt(u); baseball(c, x, y, r) }
          }
          const sw = swing >= 0 ? clamp((T - swingT) / .2, 0, 1) : 0; batter(c, sw);
          // scoreboard
          c.fillStyle = 'rgba(10,24,40,.78)'; c.beginPath(); c.roundRect ? c.roundRect(8, 8, 384, 40, 10) : c.rect(8, 8, 384, 40); c.fill();
          text(c, `HR ${hrs}`, 22, 28, 17, '#ffe27a', { a: 'left' }); text(c, longest ? `Long ${longest} ft` : 'Long —', 82, 28, 14, '#fff', { a: 'left', w: 700 });
          text(c, 'Outs', 208, 28, 13, '#cfe0ee', { a: 'left', w: 700 }); for (let i = 0; i < OUTS; i++) { c.fillStyle = i < outs ? '#e2452e' : 'rgba(255,255,255,.28)'; c.beginPath(); c.arc(248 + i * 14, 28, 5, 0, TAU); c.fill() }
          if (streak >= 3) text(c, `🔥 ${streak} in a row`, 200, 66, 16, '#ffb347', { line: 3 });
          if (st === 'windup' || (st === 'wait' && n === 0)) text(c, n === 0 && st === 'wait' ? 'Batter up!' : pitch && pitch.kind === 'curve' ? 'Here comes the hook…' : 'Here comes the pitch…', 200, 590, 15, '#fff', { w: 700, line: 3 });
          else if (st === 'pitch') text(c, 'Tap to swing!', 200, 590, 15, '#fff', { w: 700, line: 3 });
          else if (msg && st === 'after') text(c, msg, 200, 590, 15, '#fff', { w: 700, line: 3 });
        },
        down() { tap() }, key(k) { if (k === ' ' || k === 'Enter') tap() }
      };
    },
    art(c) { c.save(); c.translate(0, -150); park(c, 1); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.5; c.setLineDash([5, 6]); c.beginPath(); c.moveTo(214, 410); c.quadraticCurveTo(196, 196, 146, 214); c.stroke(); c.setLineDash([]); baseball(c, 146, 214, 8); text(c, '452 ft', 146, 192, 13, '#fff', { line: 3 }); c.restore() }
  };
  window.ARCADE.push(derby);
}
