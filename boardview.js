// Draws the eight board kinds. The rules are in boards.js, the pictures in pics.js.
(function (root) {
  const { ODD } = root, { fit } = ODD.callParts, range = (n) => [...Array(n).keys()], W = 336, L = 12, END = 450, V = (ODD.boardViews = {});
  const hues = ['sky', 'peach', 'sage', 'lilac', 'butter', 'rose'], same = (a, b) => String(a) === String(b);

  // The bubble at the top. `says` holds everything it will ever show, so the picture below never jumps.
  function bubble(K, stage, l, says = [l.say], cap = 104) {
    const list = [...new Set(says.filter(Boolean))]; if (!list.length) return { y: L, tell: () => false };
    const face = l.who !== undefined, x = face ? 64 : L, w = L + W - x, rows = (s, size) => K.text(0, 0, s, { size, weight: 500, w: w - 24, lines: 12 }).childElementCount; let size = 17, h = 0;
    for (; size >= 14; size--) { h = Math.max(...list.map((s) => rows(s, size))) * size * 1.14 + 20; if (h <= cap || size === 14) break; }
    if (face) { h = Math.max(h, 50); stage.append(K.circle(34, L + h / 2, 23, 'peach'), K.person(l.who, 34, L + h / 2 + 3, 44), K.path(`M${x + 2} ${L + h / 2 - 8}L${x - 9} ${L + h / 2}L${x + 2} ${L + h / 2 + 8}Z`, 'paper')); }
    const g = K.g(x + w / 2, L + h / 2, K.rect(-w / 2, -h / 2, w, h, 'paper', 16)), text = K.g(); g.append(text); stage.append(g); let now = null;
    const tell = (s) => { if (s === now) return false; now = s; K.clear(text); if (s) text.append(K.text(0, 0, s, { size, weight: 500, fill: 'on', w: w - 24, lines: 12 })); return true; };
    tell(list[0]); return { y: L + h + 10, tell, pop: () => g.pop(180) };
  }
  // A spoken command with its pieces in [brackets]. The piece that is wanted now is lit, the ones before it are ticked off.
  function command(K, stage, l) {
    const face = l.who !== undefined, x = face ? 64 : L, w = L + W - x, words = [...l.cmd.matchAll(/\[([^\]]*)\]|[^[\]]+/g)].flatMap((m, i, all) => { const k = m[1] === undefined ? -1 : all.slice(0, i).filter((q) => q[1] !== undefined).length; return (m[1] ?? m[0]).split(/(?<= )/).map((t) => ({ t, k })); });
    const lay = (size) => { let cx = 0, row = 0; const out = []; for (const o of words) { const full = K.measure(o.t, size, 600), bare = K.measure(o.t.trimEnd(), size, 600); if (cx + bare > w - 26 && cx) { cx = 0; row += 1; } out.push({ ...o, x: cx, row, w: full, bare }); cx += full; } return { out, rows: row + 1 }; };
    let size = 18, got = lay(size); while (size > 15 && got.rows * size * 1.36 > 112) { size -= 1; got = lay(size); }
    const lh = size * 1.36, h = Math.max(face ? 50 : 0, got.rows * lh + 18), g = K.g(x + w / 2, L + h / 2, K.rect(-w / 2, -h / 2, w, h, 'paper', 16)), text = K.g(); g.append(text); if (face) stage.append(K.circle(34, L + h / 2, 23, 'peach'), K.person(l.who, 34, L + h / 2 + 3, 44), K.path(`M${x + 2} ${L + h / 2 - 8}L${x - 9} ${L + h / 2}L${x + 2} ${L + h / 2 + 8}Z`, 'paper')); stage.append(g);
    const tell = (at) => { K.clear(text); const top = -got.rows * lh / 2; got.out.forEach((o, i) => { const px = -w / 2 + 13 + o.x, py = top + lh * (o.row + 0.5), next = got.out[i + 1], joined = next && next.k === o.k && next.row === o.row; if (o.k >= 0 && o.k <= at) text.append(K.rect(px - 3, py - lh / 2 + 1, (joined ? o.w + 3 : o.bare + 6), lh - 3, o.k === at ? 'butter' : 'sage', 5)); }); got.out.forEach((o) => text.append(K.text(-w / 2 + 13 + o.x, top + lh * (o.row + 0.5), o.t.trimEnd(), { size, weight: 600, fill: 'on', anchor: 'start' }))); };
    tell(0); return { y: L + h + 10, tell, pop: () => g.pop(180) };
  }
  const paper = (K, stage, x, y, w, h, on, label, fill = 'paper') => { const t = K.tile({ x: x + w / 2, y: y + (h - 4) / 2, w, h: h - 4, r: Math.min(14, h / 3), fill }); stage.append(t); if (on) K.tap(t, on, label); return t; };
  const button = (K, stage, label, on, y = 424) => { const b = K.btn({ x: 180, y, w: 168, h: 48, label, on }); stage.append(b); return b; };
  // Redraws a picture into its zone and makes the wanted parts touchable. Keyboard focus stays where it was.
  function board(K, zone, box, l, act) {
    let parts = {};
    return {
      paint(look = {}, live = true) {
        const held = document.activeElement?.closest?.('.tap'), key = held && zone.contains(held) ? held.getAttribute('aria-label') : null; K.clear(zone); parts = ODD.pic(zone, box, look.pic || l.pic, look);
        if (live) for (const id of l.touch || l.slots || []) { const p = parts[id]; if (!p) continue; const name = nameOf(l, id, look, p); K.tap(p.n, () => act(id), name); if (name === key) p.n.focus({ preventScroll: true }); }
        return parts;
      },
      part: (id) => parts[id], where: (id) => [{ tap: [parts[id].x, parts[id].y] }],
    };
  }
  const nameOf = (l, id, look, p) => { const pic = look.pic || l.pic, e = /^l\d+$/.test(id) && (pic.links || l.net?.links)?.[+String(id).slice(1)], label = look.labels?.[id], s = p.n.textContent; return e ? `Line ${pic.spots[e.a].t ?? e.a} to ${pic.spots[e.b].t ?? e.b}` : pic.type === 'venn' ? `Area ${id}` : pic.type === 'grid' && pic.cells[0].length ? `Row ${Math.floor(id / pic.cells[0].length) + 1}, column ${id % pic.cells[0].length + 1}${s ? `: ${s}` : ''}` : String(label || s || `Place ${Number(id) + 1 || id}`); };
  const roomFor = (l, y, bottom) => ({ x: L, y, w: W, h: bottom - y });

  // ---- choose ---------------------------------------------------------------------------------------
  V.choose = (K, stage, l, act) => {
    const n = l.options.length, pics = l.options.some((o) => o.pic), long = Math.max(...l.options.map((o) => o.t.length + (l.unit && !l.pic ? 0 : 0))), { y } = bubble(K, stage, l, [l.say], l.pic ? (long > 14 ? 96 : 120) : 190), cols = pics ? (n === 4 || n === 2 ? 2 : 3) : l.mono ? 1 : long <= 5 ? (n <= 4 ? n : 3) : long <= 15 ? (n === 3 && long <= 9 ? 3 : 2) : 1, lines = Math.ceil(n / cols), gap = 8, room = END - y;
    const lead = (s) => { const w = W - 30; for (const size of [17, 16, 15]) { const k = K.text(0, 0, s, { size, weight: 500, w, lines: 9 }).childElementCount; if (k <= 2 || size === 15) return k * size * 1.12; } return 40; };
    const least = pics ? 84 : cols > 1 ? 54 : l.mono ? Math.max(48, Math.max(...l.options.map((o) => o.t.split('\n').length)) * 22 + 16) : Math.max(48, Math.max(...l.options.map((o) => lead(o.t))) + 20), most = pics ? 150 : cols > 1 ? 76 : 88, floor = lines * least + gap * (lines - 1), want = l.pic ? ODD.picRoom(l.pic) : 0, ph = l.pic ? Math.max(60, Math.min(room - floor - 12, want * 1.25)) : 0;
    const ch = Math.min(most, (room - ph - (ph ? 12 : 0) - gap * (lines - 1)) / lines), used = ph + (ph ? 12 : 0) + ch * lines + gap * (lines - 1), top = y + (room - used) / 2, start = top + ph + (ph ? 12 : 0), cw = (W - gap * (cols - 1)) / cols;
    if (l.pic) ODD.pic(stage, { x: L, y: top, w: W, h: ph }, l.pic);
    const at = (i) => { const row = Math.floor(i / cols), inRow = Math.min(cols, n - row * cols), left = L + (W - inRow * cw - (inRow - 1) * gap) / 2; return [left + (i % cols) * (cw + gap), start + row * (ch + gap), cw, ch]; };
    const cards = l.options.map((o, i) => paper(K, stage, ...at(i), () => act(i), o.t ? `${o.t} ${l.unit}`.trim() : `Picture ${i + 1}`));
    const paint = (s) => l.options.forEach((o, i) => {
      const bad = s.wrong.includes(i), good = s.right === i, t = cards[i]; t.set({ fill: good ? 'sage' : bad ? 'rose' : 'paper', mark: good ? 'pick' : undefined }); t.style.opacity = bad || (s.right !== null && !good) ? 0.55 : 1;
      if (o.pic) ODD.pic(t.firstChild, { x: -cw / 2 + 8, y: -ch / 2 + 6, w: cw - 16, h: ch - 16 - (o.t ? 18 : 0) }, o.pic); if (!o.t) return;
      if (o.pic) t.firstChild.append(K.text(0, ch / 2 - 16, o.t, { size: 15, fill: 'on', w: cw - 12, lines: 1 })); else if (cols > 1) t.firstChild.append(l.unit && cw > 90 && ch >= 60 ? K.g(0, 0, fit(K, 0, -9, o.t, { w: cw - 14, h: ch - 30, size: 26, weight: 700 }), K.text(0, ch / 2 - 17, l.unit, { size: 14, weight: 500, fill: 'on', w: cw - 10, lines: 1 })) : fit(K, 0, 0, o.t, { w: cw - 14, h: ch - 12, size: long <= 5 ? 24 : 19, weight: 700 })); else if (l.mono) { const k = K.g(0, 0); ODD.pic(k, { x: -W / 2 + 4, y: -ch / 2 + 2, w: W - 8, h: ch - 8 }, { type: 'code', lines: o.t.split('\n'), bare: true }); t.firstChild.append(k); } else t.firstChild.append(fit(K, 0, 0, o.t, { w: W - 26, h: ch - 10, size: 17 }));
    });
    return { async draw(s, prev, a) { paint(s); if (!prev) return; K.sfx(s.right === null ? 'no' : 'good'); await (s.right === null ? cards[a].shake() : cards[a].pop()); }, where: (s, a) => { const o = at(a); return [{ tap: [o[0] + o[2] / 2, o[1] + o[3] / 2 - 2] }]; } };
  };

  // ---- pad ------------------------------------------------------------------------------------------
  V.pad = (K, stage, l, act) => {
    const { y } = bubble(K, stage, l, [l.say], l.pic ? 120 : 190), extra = [l.dot ? '.' : null, l.sign ? '-' : null].filter(Boolean), rows = [['1', '2', '3', '4', '5', 'del'], ['6', '7', '8', '9', '0', 'ok']]; if (extra.length) { rows[0].splice(5, 0, extra[0]); rows[1].splice(5, 0, extra[1] || ''); }
    const n = rows[0].length, gap = 6, kw = (W - gap * (n - 1)) / n, kh = 54, top = END - 2 * kh - gap, spot = {}, keys = {}, fy = top - 66;
    if (l.pic) ODD.pic(stage, { x: L, y, w: W, h: Math.max(60, fy - y - 10) }, l.pic);
    const field = K.g(180, l.pic ? fy + 26 : (y + top - 12) / 2); stage.append(field);
    rows.forEach((r, k) => r.forEach((key, i) => { if (!key) return; const x = L + i * (kw + gap), yy = top + k * (kh + gap), t = K.tile({ x: x + kw / 2, y: yy + (kh - 4) / 2, w: kw, h: kh - 4, fill: key === 'ok' ? 'butter' : key === 'del' ? 'lilac' : 'paper', label: key === 'ok' ? 'OK' : key === 'del' ? '' : key === '-' ? '−' : key, size: key === 'ok' ? 18 : 22 }); if (key === 'del') t.firstChild.append(K.path('M-3 0H9M-3 0l5-5M-3 0l5 5', 'none', { stroke: 'on', 'stroke-width': 2.6, 'stroke-linecap': 'round', transform: 'translate(-3 0)' })); stage.append(t); K.tap(t, () => act(key), { del: 'Delete', ok: 'OK', '-': 'Minus', '.': 'Point' }[key] || key); keys[key] = t; spot[key] = [x + kw / 2, yy + kh / 2 - 2]; }));
    const paint = (s) => { K.clear(field); const last = s.tried[s.tried.length - 1], wrong = !s.typed && !s.right && last !== undefined, text = s.right ? ODD.num(l.answer) : s.typed || (wrong ? ODD.num(last) : ''), w = Math.max(120, K.measure(text, 30, 700) + 50), uw = l.unit ? K.measure(l.unit, 18) + 10 : 0; field.append(K.rect(-(w + uw) / 2, -27, w, 54, s.right ? 'sage' : wrong ? 'rose' : 'paper', 14, { stroke: s.right ? 'sage-d' : wrong ? 'rose-d' : 'line', 'stroke-width': 2.5 }), text ? K.text(-uw / 2, 0, text.replace('-', '−'), { size: 30, weight: 700, fill: 'on' }) : K.line(-uw / 2, -12, -uw / 2, 12, 'line', 2.5)); if (l.unit) field.append(K.text((w + uw) / 2 - uw + 10, 0, l.unit, { size: 18, anchor: 'start' })); };
    return { async draw(s, prev, a) { paint(s); if (!prev) return; if (a === 'ok') { K.sfx(s.right ? 'good' : 'no'); await (s.right ? field.pop() : field.shake()); } else K.sfx('tap'); }, where: (s, a) => [{ tap: spot[a] }], key: (k) => { const a = k === 'enter' ? 'ok' : k === 'backspace' ? 'del' : k; if (!keys[a]) return false; act(a); return true; } };
  };

  // ---- trace ----------------------------------------------------------------------------------------
  V.trace = (K, stage, l, act) => {
    const { y, tell, pop } = l.cmd ? command(K, stage, l) : bubble(K, stage, l, l.asks ? [l.say, ...l.asks] : [l.say]), zone = K.g(); stage.append(zone); const b = board(K, zone, roomFor(l, y, END), l, act);
    const paint = (s) => {
      if (l.cmd) tell(s.at); else if (l.asks) tell(l.asks[Math.min(s.at, l.asks.length - 1)] || l.say); const look = { ...(l.looks?.[Math.min(s.at, l.looks.length - 1)] || {}) }, fills = {}, badges = {};
      if (!l.looks) s.trail.forEach((id, i) => { fills[id] = l.trail; if (l.count) badges[id] = i + 1; }); else s.got.forEach((id) => { fills[id] = l.trail; }); s.wrong.forEach((id) => { fills[id] = 'rose'; });
      look.fills = { ...look.fills, ...fills }; look.badges = { ...look.badges, ...badges }; const wide = [...s.trail, ...s.wrong].filter((i) => /^l\d/.test(i)); look.wide = [...(look.wide || []), ...wide]; return b.paint(look, s.at < l.path.length);
    };
    return { async draw(s, prev, a) { const was = prev && l.asks?.[prev.at], p = paint(s); if (!prev) return; const n = Object.entries(p).find(([k]) => same(k, a))?.[1].n, ok = s.trail.length > prev.trail.length; K.sfx(ok ? 'place' : 'no'); if (ok && was !== undefined && s.at < l.path.length && l.asks?.[s.at] !== was) pop(); await (n ? (ok ? n.pop(170) : n.shake()) : 0); }, where: (s, a) => b.where(a) };
  };

  // ---- mark -----------------------------------------------------------------------------------------
  V.mark = (K, stage, l, act) => {
    const { y } = bubble(K, stage, l), zone = K.g(); stage.append(zone); const b = board(K, zone, roomFor(l, y, 392), l, act), go = button(K, stage, l.button, () => act('go'));
    const paint = (s) => { const vals = { ...l.fixed, ...s.vals }, fills = Object.fromEntries(Object.entries(vals).filter(([, v]) => v).map(([k, v]) => [k, l.fills[v - 1]])), r = s.missed ? ODD.tests[l.rule.name](l, Object.keys(s.vals).map((k) => l.touch.find((t) => same(t, k))), vals) : null, look = { fills, wide: Object.keys(fills) }; if (r && r.bad !== undefined) { look.marks = { [r.bad]: 'bad' }; if (s.vals[r.bad]) look.fills = { ...fills, [r.bad]: 'rose' }; } return b.paint(look, !s.done); };
    return { async draw(s, prev, a) { const p = paint(s); if (!prev) return; if (a === 'go') { K.sfx(s.done ? 'good' : 'no'); await (s.done ? go.pop() : go.shake()); } else { K.sfx('tap'); await Object.entries(p).find(([k]) => same(k, a))?.[1].n.pop(130); } }, where: (s, a) => (a === 'go' ? [{ tap: [180, 424] }] : b.where(a)) };
  };

  // ---- walk -----------------------------------------------------------------------------------------
  V.walk = (K, stage, l, act) => {
    const { y } = bubble(K, stage, l), zone = K.g(); stage.append(zone); const me = { ...l, touch: range(l.net.n) }, b = board(K, zone, roomFor(l, y, END), me, act);
    const link = (a, c) => l.net.links.findIndex((e) => (e.a === a && e.b === c) || (!l.net.directed && e.b === a && e.a === c));
    const paint = (s) => { const at = s.path[s.path.length - 1], fills = {}, wide = [], marks = {}; s.path.slice(1).forEach((x, i) => { const k = `l${link(s.path[i], x)}`; wide.push(k); fills[k] = 'sage'; }); s.path.forEach((i) => { fills[i] = 'sage'; }); if (at !== undefined) { fills[at] = 'butter'; for (const i of ODD.onward(l, s.path)) marks[i] = 'sage-d'; } if (l.to !== null && at !== l.to) marks[l.to] = 'pick'; return b.paint({ fills, wide, marks }); };
    return { async draw(s, prev, a) { const p = paint(s); if (!prev) return; K.sfx('place'); await p[a].n.pop(150); }, where: (s, a) => b.where(a) };
  };

  // ---- pair -----------------------------------------------------------------------------------------
  V.pair = (K, stage, l, act) => {
    const { y } = bubble(K, stage, l), n = l.left.length, m = l.right.length, gap = 8, most = 92, sizes = (k) => Math.min(most, (END - y - gap * (k - 1)) / k), lh = Math.max(...l.right.map((r) => (r.t ? r.t.length : 0))), lw = lh > 16 ? 124 : lh ? 160 : 180, rw = W - lw - 12, spot = {};
    const col = (list, side, x, w, k) => { const h = sizes(k), used = h * k + gap * (k - 1), top = y + (END - y - used) / 2; return list.map((o, i) => { const yy = top + i * (h + gap), t = paper(K, stage, x, yy, w, h, () => act(`${side}${i}`), o.t || o.art || 'picture'); spot[`${side}${i}`] = [x + w / 2, yy + h / 2 - 2]; t.box = [w, h]; return t; }); };
    const left = col(l.left, 'L', L, lw, n), right = col(l.right, 'R', L + lw + 12, rw, m), put = (t, o, look, mono) => { const [w, h] = t.box; t.set(look); if (o.pic) ODD.pic(t.firstChild, { x: -w / 2 + 6, y: -h / 2 + 5, w: w - 12, h: h - 14 }, o.pic); if (o.art) t.firstChild.append(K.art(o.art, o.t ? -w / 2 + 26 : 0, 0, Math.min(h - 14, o.t ? 34 : 54))); if (o.t) { const x = fit(K, o.art ? 18 : 0, 0, o.t, { w: w - (o.art ? 58 : 16), h: h - 12, size: mono ? 15 : 17, weight: mono ? 500 : 600 }); if (mono) x.setAttribute('class', 'mono'); t.firstChild.append(x); } };
    const paint = (s) => { const mate = Object.fromEntries(Object.entries(s.done).map(([a, c]) => [c, +a])); l.left.forEach((o, i) => { const d = s.done[i] !== undefined, h = s.hold === `L${i}`; put(left[i], o, { fill: d ? hues[i % 6] : s.miss?.[0] === i ? 'rose' : 'paper', mark: h ? 'pick' : undefined }, l.mono === 'left' || l.mono === 'both'); }); l.right.forEach((o, i) => { const d = mate[i] !== undefined, h = s.hold === `R${i}`; put(right[i], o, { fill: d ? hues[mate[i] % 6] : s.miss?.[1] === i ? 'rose' : 'paper', mark: h ? 'pick' : undefined, dim: !d && Object.keys(s.done).length === n }, l.mono === 'right' || l.mono === 'both'); }); };
    const tile = (a) => (a[0] === 'L' ? left : right)[+a.slice(1)];
    return { async draw(s, prev, a) { paint(s); if (!prev) return; if (s.miss && s.miss !== prev.miss) { K.sfx('no'); left[s.miss[0]].shake(); await right[s.miss[1]].shake(); } else if (Object.keys(s.done).length > Object.keys(prev.done).length) { K.sfx('good'); await tile(a).pop(170); } else K.sfx('tap'); }, where: (s, a) => [{ tap: spot[a] }] };
  };

  // ---- fill -----------------------------------------------------------------------------------------
  V.fill = (K, stage, l, act) => {
    const { y } = bubble(K, stage, l), n = l.tray.length, long = Math.max(...l.tray.map((o) => (o.t ? K.measure(o.t, 17) : 30))), per = Math.min(n, Math.max(2, Math.floor((W + 6) / (Math.max(44, long + 18) + 6)))), lines = Math.ceil(n / per), th = 48, trayTop = 394 - lines * (th + 6), tw = Math.min(78, (W - 6 * (per - 1)) / per), wide = long + 18 > 78 ? (W - 6 * (per - 1)) / per : tw, zone = K.g(); stage.append(zone);
    const b = board(K, zone, roomFor(l, y, trayTop - 8), l, act), spot = {}, go = button(K, stage, l.button, () => act('go'), 426), tiles = l.tray.map((o, i) => { const row = Math.floor(i / per), inRow = Math.min(per, n - row * per), x = L + (W - inRow * wide - (inRow - 1) * 6) / 2 + (i % per) * (wide + 6), yy = trayTop + row * (th + 6), t = paper(K, stage, x, yy, wide, th, () => act(`T${i}`), o.t || o.art || `Piece ${i + 1}`); spot[`T${i}`] = [x + wide / 2, yy + th / 2 - 2]; return t; });
    const paint = (s) => { const labels = {}, fills = {}, arts = {}, marks = {}; l.slots.forEach((i) => { const v = s.put[i]; fills[i] = s.bad.includes(i) ? 'rose' : v !== undefined ? (s.done ? 'sage' : 'sky') : same(s.at, i) ? 'butter' : 'paper-d'; labels[i] = v === undefined ? '' : l.tray[v].t; if (v !== undefined && l.tray[v].art) arts[i] = l.tray[v].art; if (same(s.at, i) && !s.done) marks[i] = 'pick'; }); const parts = b.paint({ labels, fills, arts, marks }, !s.done), used = Object.values(s.put); l.tray.forEach((o, i) => { const gone = !l.reuse && used.includes(i); tiles[i].set({ fill: 'paper' }); tiles[i].style.opacity = gone ? 0.25 : 1; if (o.art) tiles[i].firstChild.append(K.art(o.art, 0, o.t ? -7 : 0, o.t ? 24 : 36)); if (o.t) tiles[i].firstChild.append(K.text(0, o.art ? 13 : 0, o.t, { size: o.art ? 13 : 18, fill: 'on', w: wide - 8, lines: 2 })); }); go.style.opacity = used.length === l.slots.length ? 1 : 0.4; return parts; };
    return { async draw(s, prev, a) { const p = paint(s); if (!prev) return; if (a === 'go') { K.sfx(s.done ? 'good' : 'no'); await (s.done ? go.pop() : go.shake()); } else { K.sfx('place'); const id = /^T\d+$/.test(a) ? prev.at : a; await Object.entries(p).find(([k]) => same(k, id))?.[1].n.pop(130); } }, where: (s, a) => (a === 'go' ? [{ tap: [180, 426] }] : spot[a] ? [{ tap: spot[a] }] : b.where(a)), key: (k) => { const i = l.tray.findIndex((o, j) => o.t === k && (l.reuse || tiles[j].style.opacity > 0.5)); if (i < 0) return false; act(`T${i}`); return true; } };
  };

  // ---- dial -----------------------------------------------------------------------------------------
  V.dial = (K, stage, l, act) => {
    const { y } = bubble(K, stage, l), zone = K.g(); stage.append(zone); const n = l.ticks.length, ty = 366, x0 = 74, x1 = 286, x = (i) => x0 + (x1 - x0) * i / (n - 1), box = roomFor(l, y, l.quiet ? 328 : 300), step = (by) => { const s = view.s; act({ to: s.at + by }); };
    const track = K.g(0, 0, K.rect(x0 - 16, ty - 22, x1 - x0 + 32, 44, 'transparent', 22, { class: 'hit' }), K.line(x0, ty, x1, ty, 'line', 8)), knob = K.g(x(l.start), ty, K.circle(0, 2, 17, 'butter-d'), K.circle(0, 0, 17, 'butter')), value = K.g(180, 324); range(n).forEach((i) => { if (n <= 24) track.append(K.circle(x(i), ty, 2.5, 'paper')); }); track.append(knob); stage.append(track, value);
    if (l.ends) stage.append(K.text(x0, ty + 28, l.ends[0], { size: 13, weight: 500, fill: 'soft' }), K.text(x1, ty + 28, l.ends[1], { size: 13, weight: 500, fill: 'soft' }));
    const to = (e) => Math.max(0, Math.min(n - 1, Math.round((K.point(track, e)[0] - x0) / (x1 - x0) * (n - 1)))); K.tap(track, (e) => { if (e.clientX) act({ to: to(e) }); }, 'Dial'); track.style.touchAction = 'none'; track.addEventListener('pointermove', (e) => { if (e.buttons) { const i = to(e); if (i !== view.s.at) act({ to: i }); } });
    for (const [d, bx] of [[-1, 34], [1, 326]]) stage.append(K.tap(K.tile({ x: bx, y: ty, w: 44, h: 44, r: 22, label: d < 0 ? '−' : '+', size: 24 }), () => step(d), d < 0 ? 'Less' : 'More'));
    const go = button(K, stage, l.button, () => act('go')); const view = {
      s: null, async draw(s, prev, a) { view.s = s; K.clear(zone); if (l.frames) ODD.pic(zone, box, l.frames[s.at]); else if (l.pic) ODD.pic(zone, box, l.pic); K.clear(value); if (!l.quiet) value.append(K.text(0, 0, l.ticks[s.at], { size: 24, weight: 700, fill: 'ink' })); if (!prev) { knob.at(x(s.at), ty); return; } if (a === 'go') { K.sfx(s.done ? 'good' : 'no'); await (s.done ? go.pop() : go.shake()); } else { K.sfx('tap'); knob.move(x(s.at), ty, 90); } },
      where: (s, a) => (a === 'go' ? [{ tap: [180, 424] }] : [{ tap: [x(a.to), ty] }]),
    }; return view;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
