// Draws the Fedahage Schedule as a real PDF file, always letter size and landscape, right in the browser.
// Uses the Helvetica built into every PDF reader, so nothing has to be downloaded or embedded.
window.SchedulePDF = (() => {
  const W = 792, H = 612, M = 36, C = { ink: '#0f2f2b', mute: '#55706a', line: '#c3d2ce', wash: '#edf4f2', off: '#a9b5b2', stay: '#1c665f', open: '#d3ecd9', event: '#f3c65f', closed: '#5d6f6b' }, INK = { stay: '#ffffff', open: '#114a28', event: '#3b2900', closed: '#ffffff' };
  const ODD = { '\u2013': 0x96, '\u2014': 0x97, '\u2018': 0x91, '\u2019': 0x92, '\u201c': 0x93, '\u201d': 0x94, '\u2026': 0x85, '\u2022': 0x95 };
  const clean = t => [...String(t).normalize('NFC')].map(c => ODD[c] ? String.fromCharCode(ODD[c]) : c >= ' ' && c <= '~' || c >= '\u00a0' && c <= '\u00ff' ? c : '').join('').replace(/ {2,}/g, ' ').trim(); // emoji cannot be drawn in this font
  const pen = document.createElement('canvas').getContext('2d'), wide = (t, s, b) => { pen.font = `${b ? 'bold ' : ''}100px Helvetica,Arial,"Liberation Sans",sans-serif`; return pen.measureText(t).width * s / 100 };
  const rgb = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3)).join(' '), n = v => +v.toFixed(2);
  function doc() {
    const pages = []; let p; const at = y => H - y;
    const d = { page() { pages.push(p = []) }, box(x, y, w, h, fill, edge) { p.push(`${fill ? rgb(fill) + ' rg ' : ''}${edge ? rgb(edge) + ' RG .75 w ' : ''}${n(x)} ${n(at(y + h))} ${n(w)} ${n(h)} re ${fill && edge ? 'B' : fill ? 'f' : 'S'}`) },
      line(x, y, x2, y2, c = C.line, w = .75) { p.push(`${rgb(c)} RG ${w} w ${n(x)} ${n(at(y))} m ${n(x2)} ${n(at(y2))} l S`) },
      text(t, x, y, s, o = {}) { t = clean(t); if (!t) return; const w = wide(t, s, o.b); if (o.right) x -= w; if (o.mid) x -= w / 2; p.push(`BT ${rgb(o.c || C.ink)} rg /F${o.b ? 2 : 1} ${n(s)} Tf ${n(x)} ${n(at(y))} Td (${t.replace(/[\\()]/g, '\\$&')}) Tj ET`) },
      fit(t, x, y, w, s, o = {}) { t = clean(t); while (s > 7 && wide(t, s, o.b) > w) s -= .25; if (wide(t, s, o.b) > w) { while (t && wide(t + '\x85', s, o.b) > w) t = t.slice(0, -1); t = t.trimEnd() + '\u2026' } d.text(t, x, y, s, o) },
      wrap(t, w, s, b) { const out = []; let l = ''; for (const x of clean(t).split(' ')) { const q = l ? l + ' ' + x : x; if (l && wide(q, s, b) > w) { out.push(l); l = x } else l = q } if (l) out.push(l); return out.map(s => [...s].map(c => { const o = Object.entries(ODD).find(e => e[1] === c.charCodeAt(0)); return o ? o[0] : c }).join('')) },
      done(title) { const o = ['<</Type/Catalog/Pages 2 0 R>>', `<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_, i) => `${6 + i * 2} 0 R`).join(' ')}]>>`, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>', '<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>', `<</Title(${title})/Creator(Stuart Memories)>>`];
        pages.forEach((l, i) => { const s = l.join('\n'); o.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>/Contents ${7 + i * 2} 0 R>>`, `<</Length ${s.length}>>\nstream\n${s}\nendstream`) });
        let f = '%PDF-1.4\n'; const pos = o.map((x, i) => { const a = f.length; f += `${i + 1} 0 obj\n${x}\nendobj\n`; return a }), x = f.length; f += `xref\n0 ${o.length + 1}\n0000000000 65535 f \n${pos.map(a => String(a).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${o.length + 1}/Root 1 0 R/Info 5 0 R>>\nstartxref\n${x}\n%%EOF`;
        return new Blob([Uint8Array.from(f, c => c.charCodeAt(0))], { type: 'application/pdf' }) } };
    return d;
  }
  // months: [{ name, weeks: [{ days: [{ n, off }], bars: [{ a, b, kind, text, pre, post }] }] }]
  function calendar(months) {
    const d = doc(), cw = (W - 2 * M) / 7, top = M + 32, first = top + 18, foot = H - M - 20;
    for (const m of months) {
      d.page(); d.text(m.name, M, M + 18, 24, { b: 1 }); d.text('Fedahage Schedule', W - M, M + 18, 14, { right: 1, c: C.mute }); d.box(M, top, W - 2 * M, 18, C.wash); ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach((x, i) => d.text(x, M + cw * (i + .5), top + 12.5, 10, { b: 1, mid: 1, c: C.mute }));
      const h = (foot - first) / m.weeks.length;
      m.weeks.forEach((w, i) => { const y = first + i * h; w.days.forEach((x, j) => { if (x.off) d.box(M + j * cw, y, cw, h, '#f6f8f7'); d.text(String(x.n), M + j * cw + 5, y + 13, 10.5, { b: 1, c: x.off ? C.off : C.ink }) }); d.line(M, y, W - M, y); for (let j = 1; j < 7; j++) d.line(M + j * cw, y, M + j * cw, y + h);
        const lanes = []; for (const b of w.bars) { let l = lanes.findIndex(q => q.every(z => z.b < b.a || z.a > b.b)); if (l < 0) l = lanes.push([]) - 1; lanes[l].push(b); b.lane = l }
        const bh = Math.min(16, (h - 21) / Math.max(1, lanes.length) - 2); for (const b of w.bars) { const x = M + b.a * cw + (b.pre ? 0 : 2), z = M + (b.b + 1) * cw - (b.post ? 0 : 2), by = y + 18 + b.lane * (bh + 2); d.box(x, by, z - x, bh, C[b.kind], b.kind === 'open' ? '#3f9460' : ''); d.fit(b.text, x + 5, by + bh * .5 + Math.min(10, bh * .68) * .35, z - x - 9, Math.min(10, bh * .68), { b: 1, c: INK[b.kind] }) } });
      d.box(M, top, W - 2 * M, foot - top, '', C.line); let x = M; for (const [k, t] of [['stay', 'Staying'], ['open', 'Open'], ['event', 'Event'], ['closed', 'Closed for the Season']]) { d.box(x, foot + 9, 10, 10, C[k], k === 'open' ? '#3f9460' : ''); d.text(t, x + 15, foot + 17.5, 10); x += 34 + wide(t, 10) }
    }
    return d.done('Fedahage Schedule');
  }
  // rows: [{ month }, { dates, text, note, kind }]
  function list(range, rows) {
    const d = doc(), nx = M + 250, nw = W - M - nx; let y = H; const fresh = () => { d.page(); d.text('Fedahage Schedule', M, M + 18, 24, { b: 1 }); d.text(range, W - M, M + 18, 12, { right: 1, c: C.mute }); d.line(M, M + 28, W - M, M + 28, '#d8695a', 1.5); y = M + 36 }; fresh();
    if (!rows.length) d.text('Nothing is on the schedule for these dates.', M, y + 18, 13);
    rows.forEach((r, i) => { const t = r.month ? [] : d.wrap(r.text, nw, 12, 1), q = r.month ? [] : d.wrap(r.note || '', nw, 11), h = r.month ? 32 : 12 + t.length * 15 + q.length * 14, next = r.month && rows[i + 1] ? 44 : 0; if (y + h + next > H - M) fresh();
      if (r.month) d.text(r.month, M, y + 23, 15, { b: 1 }); else { d.box(M, y + 7, 9, 9, C[r.kind], r.kind === 'open' ? '#3f9460' : ''); d.fit(r.dates, M + 17, y + 16, nx - M - 30, 12); t.forEach((l, j) => d.text(l, nx, y + 16 + j * 15, 12, { b: 1 })); q.forEach((l, j) => d.text(l, nx, y + 15.5 + t.length * 15 + j * 14, 11, { c: C.mute })); d.line(M, y + h, W - M, y + h) } y += h });
    return d.done('Fedahage Schedule');
  }
  return { calendar, list };
})();
