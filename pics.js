// Pictures that levels are made of: rows, grids, networks, charts, circles, clocks, scales. Each is described by plain data
// ({ type, ... }) and drawn into a box. Parts that can be touched come back in `parts`, by id.
(function (root) {
  const { ODD } = root, { K } = ODD, P = (ODD.pics = {});
  const T = (x, y, s, o = {}) => K.text(x, y, s, o), HUES = ['sky', 'peach', 'sage', 'lilac', 'butter', 'rose'];
  const hue = (i) => HUES[i % HUES.length], one = (v) => (v !== null && typeof v === 'object' ? v : { t: v });
  const nice = (n) => (typeof n === 'number' ? ODD.num(n) : n);

  // A touchable piece that `look` can repaint: { fill, label, mark, badge, dim }.
  const piece = (g, id, parts, { x, y, w, h, r = 10, fill = 'paper', t, art, person, size = 18, depth = 4 }, look = {}) => {
    const n = K.tile({ x, y, w, h, r, fill: look.fill || fill, size, depth, mark: look.mark, dim: look.dim }), face = n.firstChild, label = look.label ?? t; art = look.art || art;
    if (art) face.append(K.art(art, 0, label === undefined || label === '' ? 0 : -h * 0.13, Math.min(w, h) * (label === undefined || label === '' ? 0.74 : 0.54)));
    if (person !== undefined) face.append(K.person(person, 0, label === undefined ? 0 : -h * 0.1, Math.min(w, h) * 0.66));
    if (label !== undefined && label !== '') face.append(T(0, art || person !== undefined ? h * 0.32 : 0, nice(label), { size: art || person !== undefined ? Math.min(size, 14) : size, fill: 'on', w: w - 6, lines: art || person !== undefined ? 1 : Math.max(1, Math.floor(h / (size * 1.15))) }));
    if (look.badge !== undefined) face.append(K.circle(w / 2 - 5, -h / 2 + 5, 10, 'on'), T(w / 2 - 5, -h / 2 + 5, look.badge, { size: 13, weight: 700, fill: 'paper' }));
    g.append(n); parts[id] = { n, x, y, w, h }; return n;
  };
  const pick = (l, i) => ({ fill: l.fills?.[i], label: l.labels?.[i], mark: l.marks?.[i], badge: l.badges?.[i], art: l.arts?.[i], dim: l.dims?.includes?.(i) });

  // items: [label | { t, art, person, fill, n }]. `bars` draws n as height. `under` writes small text below, `arrows` puts named pointers under places, `chain` draws a > between neighbours.
  P.row = (g, b, s, l = {}) => {
    const it = s.items.map(one), n = it.length, gap = s.chain ? 18 : n > 9 ? 3 : 6, parts = {}, foot = (s.under ? 20 : 0) + (s.arrows || l.arrows ? 34 : 0), w = Math.min(s.max || 64, (b.w - gap * (n - 1)) / n), h = Math.min(b.h - foot - 6, s.bars ? 400 : Math.max(w, Math.min(52, b.h - foot - 6)));
    const left = b.x + (b.w - n * w - gap * (n - 1)) / 2, top = b.y + (b.h - h - foot) / 2, big = Math.max(1, ...it.map((x) => x.n || 0));
    it.forEach((x, i) => {
      const cx = left + i * (w + gap) + w / 2, hh = s.bars ? Math.max(24, h * x.n / big) : h, cy = top + h - hh / 2;
      piece(g, i, parts, { x: cx, y: cy, w, h: hh, r: Math.min(10, w / 4), fill: x.fill || 'paper', t: x.t, art: x.art, person: x.person, size: Math.min(20, Math.max(13, w * 0.42)) }, pick(l, i));
      if (s.under) g.append(T(cx, top + h + 16, s.under[i] ?? '', { size: 13, weight: 500, fill: 'soft' }));
    });
    if (s.chain) for (let i = 1; i < n; i++) g.append(K.path(`M${left + i * (w + gap) - gap / 2 - 3} ${top + h / 2 - 7}l7 7-7 7`, 'none', { stroke: 'line', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    for (const a of l.arrows || s.arrows || []) { const cx = left + a.at * (w + gap) + w / 2, y = top + h + (s.under ? 26 : 8); g.append(K.path(`M${cx} ${y}l-7 10h14Z`, a.fill || 'rose-d'), T(cx, y + 19, a.t, { size: 13, weight: 700, fill: 'ink' })); }
    return parts;
  };

  // cells: rows of [label | { t, art, fill } | null]. Ids count along the rows: 0, 1, 2 ...
  P.grid = (g, b, s, l = {}) => {
    const R = s.cells.length, C = s.cells[0].length, hx = s.side ? 44 : 0, hy = s.head ? 22 : 0, gap = s.gap ?? (C > 7 || R > 7 ? 2 : 4), cell = Math.min(s.max || 58, (b.w - hx - gap * (C - 1)) / C, (b.h - hy - 4 - gap * (R - 1)) / R), cw = s.wide ? Math.min(s.wide, (b.w - hx - gap * (C - 1)) / C) : cell, parts = {};
    const left = b.x + (b.w - hx - C * cw - gap * (C - 1)) / 2 + hx, top = b.y + (b.h - hy - 4 - R * cell - gap * (R - 1)) / 2 + hy;
    s.head?.forEach((t, c) => g.append(T(left + c * (cw + gap) + cw / 2, top - 12, t, { size: 14, weight: 700, fill: 'soft', w: cw + 4, lines: 1 })));
    s.side?.forEach((t, r) => g.append(T(left - 8, top + r * (cell + gap) + cell / 2, t, { size: 14, weight: 700, fill: 'soft', anchor: 'end' })));
    s.cells.forEach((row, r) => row.forEach((v, c) => { if (v === null) return; const x = one(v), i = r * C + c; piece(g, i, parts, { x: left + c * (cw + gap) + cw / 2, y: top + r * (cell + gap) + cell / 2, w: cw, h: cell, r: Math.min(10, cell / 5), fill: x.fill || 'paper', t: x.t, art: x.art, size: Math.min(20, Math.max(13, cell * 0.44)), depth: cell < 34 ? 0 : 3 }, pick(l, i)); }));
    return parts;
  };

  // spots: [{ x, y, t, art }] in any units, links: [{ a, b, w, t }]. `directed` adds arrowheads. Nodes have ids 0.. and links 'l0'..
  P.net = (g, b, s, l = {}) => {
    if (s.spots.some((p) => p.under !== undefined) || l.under) b = { ...b, h: b.h - 14 };
    const parts = {}, xs = s.spots.map((p) => p.x), ys = s.spots.map((p) => p.y), size = s.size || (s.spots.length > 12 ? 34 : s.spots.length > 8 ? 40 : 46), low = s.spots.some((p) => p.under !== undefined) || l.under ? 17 : 0, pad = size / 2 + 5 + (low ? 6 : 0), x0 = Math.min(...xs), y0 = Math.min(...ys), fx = Math.max(...xs) - x0, fy = Math.max(...ys) - y0, sx = fx || 1, sy = fy || 1;
    const kx = (b.w - 2 * pad) / sx, ky = (b.h - 2 * pad) / sy, k = s.keep ? Math.min(kx, ky) : null, at = (p) => [fx ? b.x + (k ? (b.w - sx * k) / 2 : pad) + (p.x - x0) * (k || kx) : b.x + b.w / 2, fy ? b.y + (k ? (b.h - sy * k) / 2 : pad) + (p.y - y0) * (k || ky) : b.y + b.h / 2];
    const wires = K.g(), tags = K.el('g', { 'pointer-events': 'none' }); g.append(wires, tags);
    const placed = s.spots.map((p) => { const [x, y] = at(p); return { x, y: y + low / 2, w: size, h: size + low }; });
    // A number on a line slides along it until it touches no place and no other number.
    const free = (x1, y1, x2, y2, w, want) => { const far = (x, y) => Math.min(...placed.map((q) => Math.max(Math.abs(q.x - x) - (q.w + w) / 2, Math.abs(q.y - y) - (q.h + 22) / 2))); let best = null; for (const t of want ? [want] : [0.5, 0.44, 0.56, 0.38, 0.62, 0.33, 0.67, 0.28, 0.72]) { const x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t, room = far(x, y); if (!best || room > best.room + 0.5) best = { x, y, room }; if (room > 1.5) break; } placed.push({ x: best.x, y: best.y, w, h: 22 }); return [best.x, best.y]; };
    s.links.forEach((e, i) => {
      const [x1, y1] = at(s.spots[e.a]), [x2, y2] = at(s.spots[e.b]), d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / d, uy = (y2 - y1) / d, id = `l${i}`, two = s.directed && s.links.some((f) => f.a === e.b && f.b === e.a), off = two ? 7 : 0, ox = -uy * off, oy = ux * off;
      const look = { fill: l.fills?.[id], w: l.wide?.includes?.(id) ? 8 : 4, dash: l.dash?.includes?.(id) || e.dash ? '6 7' : undefined }, stroke = look.fill ? (K.PASTELS.includes(look.fill) ? `${look.fill}-d` : look.fill) : 'line', n = K.g();
      const a = [x1 + ox, y1 + oy], z = [x2 + ox - ux * (s.directed ? size / 2 + 9 : 0), y2 + oy - uy * (s.directed ? size / 2 + 9 : 0)];
      n.append(K.line(a[0], a[1], z[0], z[1], stroke, look.w, look.dash ? { 'stroke-dasharray': look.dash } : {}), K.line(a[0], a[1], z[0], z[1], 'transparent', 30, { class: 'hit' }));
      if (s.directed) { const ex = x2 + ox - ux * (size / 2 + 3), ey = y2 + oy - uy * (size / 2 + 3); n.append(K.path(`M${ex} ${ey}L${ex - ux * 13 - uy * 7} ${ey - uy * 13 + ux * 7}L${ex - ux * 13 + uy * 7} ${ey - uy * 13 - ux * 7}Z`, stroke)); }
      wires.append(n); const tag = l.labels?.[id] ?? e.t ?? e.w, mid = tag === undefined ? [x1 + ox + (x2 - x1) * (e.at || 0.5), y1 + oy + (y2 - y1) * (e.at || 0.5)] : free(x1 + ox, y1 + oy, x2 + ox, y2 + oy, Math.max(24, K.measure(nice(tag), 15) + 12), e.at);
      if (tag !== undefined) { const tw = Math.max(24, K.measure(nice(tag), 15) + 12); tags.append(K.rect(mid[0] - tw / 2, mid[1] - 11, tw, 22, look.fill && K.PASTELS.includes(look.fill) ? look.fill : 'paper', 11, { stroke: 'line', 'stroke-width': 1.2 }), T(mid[0], mid[1], nice(tag), { size: 15, fill: 'on' })); }
      parts[id] = { n, x: mid[0], y: mid[1], w: 30, h: 30 };
    });
    s.spots.forEach((p, i) => { const [x, y] = at(p); piece(g, i, parts, { x, y, w: p.w || size, h: size, r: s.square ? 10 : size / 2, fill: p.fill || 'paper', t: p.t, art: p.art, person: p.person, size: size > 40 ? 18 : 15, depth: 3 }, pick(l, i)); if (p.under || l.under?.[i] !== undefined) { const u = T(x, y + size / 2 + 13, nice(l.under?.[i] ?? p.under), { size: 13, weight: 600, fill: 'ink' }); u.setAttribute('class', 'halo'); g.append(u); }; });
    return parts;
  };
  // nodes: [label], kids: [[child ids, null for a gap]]. Node 0 is at the top. Drawn as a net with its places worked out.
  P.tree = (g, b, s, l = {}) => {
    const spots = [], links = []; let slot = 0;
    const lay = (i, d) => { const kids = s.kids[i] || [], mine = kids.map((c) => (c === null ? ((slot += 1), slot - 1) : lay(c, d + 1))), x = mine.length ? (mine[0] + mine[mine.length - 1]) / 2 : slot++; spots[i] = { x, y: d, ...one(s.nodes[i]) }; kids.forEach((c, k) => { if (c !== null) links.push({ a: i, b: c, t: s.tags?.[i]?.[k] }); }); return x; };
    lay(0, 0); return P.net(g, b, { ...s, spots, links }, l);
  };

  // ---- numbers as pictures ----------------------------------------------------------------------
  // One bar cut into shares: parts [{ n, t, fill }]. Shows ratios, percentages, budgets.
  P.split = (g, b, s, l = {}) => {
    const parts = {}, lines = s.rows || [s.parts], h = Math.min(54, (b.h - (lines.length - 1) * 10) / lines.length - (s.under ? 20 : 0)), all = s.total || Math.max(...lines.map((r) => r.reduce((t, x) => t + x.n, 0))); let id = 0;
    lines.forEach((r, k) => { let x = b.x; const y = b.y + (b.h - lines.length * (h + 10) + 10) / 2 + k * (h + 10); r.forEach((p, i) => { const w = b.w * p.n / all; piece(g, id, parts, { x: x + w / 2, y: y + h / 2, w: Math.max(3, w - 3), h, r: 6, fill: p.fill || hue(i + k), t: w > 22 ? p.t ?? p.n : undefined, size: 17, depth: 0 }, pick(l, id)); id += 1; x += w; }); });
    return parts;
  };
  P.bars = (g, b, s, l = {}) => {
    s = { ...s, items: s.items.map((x, i) => (x !== null && typeof x === 'object' ? { ...x, t: x.t ?? s.under?.[i] ?? '' } : { n: x, t: s.under?.[i] ?? '' })) };
    const parts = {}, n = s.items.length, top = s.max || Math.max(...s.items.map((x) => (x.n === '?' ? 0 : x.n))) * 1.12, w = Math.min(64, b.w / n - 8), H = b.h - 44, base = b.y + b.h - 24;
    g.append(K.line(b.x, base, b.x + b.w, base, 'line', 2));
    s.items.forEach((x, i) => { const cx = b.x + b.w * (i + 0.5) / n, h = Math.max(4, x.n === '?' ? H * 0.5 : H * x.n / top); piece(g, i, parts, { x: cx, y: base - h / 2 - 1, w, h, r: 5, fill: x.fill || (x.n === '?' ? 'paper' : hue(i)), depth: 0 }, { ...pick(l, i), label: '' }); if (!s.hide) g.append(T(cx, base - h - 11, nice(l.labels?.[i] ?? x.n) + (s.unit || ''), { size: 15 })); g.append(T(cx, base + 13, x.t, { size: 14, weight: 500, w: b.w / n - 2, lines: 1 })); });
    if (s.line !== undefined) { const y = base - H * s.line / top, near = (x) => !s.hide && Math.abs(H * (x.n - s.line) / top) < 16, left = near(s.items[n - 1]) && !near(s.items[0]); // the note keeps clear of the last bar's number
      g.append(K.line(b.x, y, b.x + b.w, y, 'rose-d', 2.5, { 'stroke-dasharray': '7 6' }), s.lineText ? T(left ? b.x + 2 : b.x + b.w - 2, y - 10, s.lineText, { size: 13, fill: 'ink', anchor: left ? 'start' : 'end' }) : ''); }
    return parts;
  };
  P.pie = (g, b, s) => {
    const all = s.items.reduce((t, x) => t + x.n, 0), r = Math.min(b.h / 2 - 4, 92), cx = b.x + r + 10, cy = b.y + b.h / 2; let a = -Math.PI / 2;
    s.items.forEach((x, i) => { const z = a + 2 * Math.PI * x.n / all, m = (a + z) / 2, big = x.n / all > 0.5; g.append(x.n === all ? K.circle(cx, cy, r, hue(i)) : K.path(`M${cx} ${cy}L${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}A${r} ${r} 0 ${big ? 1 : 0} 1 ${cx + r * Math.cos(z)} ${cy + r * Math.sin(z)}Z`, hue(i), { stroke: 'paper', 'stroke-width': 2 })); if (x.n / all > 0.07) g.append(T(cx + r * 0.64 * Math.cos(m), cy + r * 0.64 * Math.sin(m), nice(x.label ?? x.n) + (s.unit || ''), { size: 15, fill: 'on' })); a = z; });
    const step = Math.min(26, b.h / s.items.length); s.items.forEach((x, i) => { const y = cy + (i - (s.items.length - 1) / 2) * step, lx = cx + r + 20; g.append(K.rect(lx, y - 7, 14, 14, hue(i), 4), T(lx + 22, y, x.t, { size: 15, weight: 500, anchor: 'start' })); });
    return {};
  };
  P.lines = (g, b, s) => {
    const top = s.max || Math.max(...s.series.flatMap((r) => r.ns)) * 1.1, n = s.xs.length, x = (i) => b.x + 34 + (b.w - 46) * i / (n - 1), base = b.y + b.h - 22, H = b.h - 40, y = (v) => base - H * v / top;
    for (const v of s.ticks || [0, top / 2, top].map((q) => Math.round(q))) g.append(K.line(b.x + 30, y(v), b.x + b.w, y(v), 'well', 2), T(b.x + 24, y(v), nice(v), { size: 13, weight: 500, fill: 'soft', anchor: 'end' }));
    s.xs.forEach((t, i) => g.append(T(x(i), base + 13, t, { size: 13, weight: 500, fill: 'soft' })));
    s.series.forEach((r, k) => { g.append(K.path(r.ns.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join(''), 'none', { stroke: `${r.fill || hue(k)}-d`, 'stroke-width': 3.5, 'stroke-linejoin': 'round', 'stroke-dasharray': r.dash ? '7 6' : undefined })); r.ns.forEach((v, i) => g.append(K.circle(x(i), y(v), 4.5, `${r.fill || hue(k)}-d`))); if (r.t) g.append(T(x(n - 1) - 4, y(r.ns[n - 1]) - 13, r.t, { size: 14, weight: 700, anchor: 'end' })); });
    return {};
  };
  P.table = (g, b, s, l = {}) => {
    const cols = s.cols.length, rh = Math.min(38, b.h / (s.rows.length + 1)), wide = s.wide ? s.wide.map((w) => w * b.w) : s.cols.map(() => b.w / cols), left = wide.map((_, i) => b.x + wide.slice(0, i).reduce((p, q) => p + q, 0)), top = b.y + (b.h - rh * (s.rows.length + 1)) / 2, parts = {};
    s.cols.forEach((t, c) => g.append(T(left[c] + wide[c] / 2, top + rh / 2, t, { size: 14, weight: 700, fill: 'soft', w: wide[c] - 4, lines: 1 })));
    s.rows.forEach((row, r) => row.forEach((v, c) => { const x = one(v), i = r * cols + c; piece(g, i, parts, { x: left[c] + wide[c] / 2, y: top + rh * (r + 1.5), w: wide[c] - 3, h: rh - 3, r: 6, fill: x.fill || (c === 0 && s.first !== false ? 'lilac' : 'paper'), t: x.t, size: 15, depth: 0 }, pick(l, i)); }));
    return parts;
  };
  // Axes from x[0] to x[1] and y[0] to y[1]. curves: [{ pts: [[x, y]], fill, dash }], dots, arrows: [{ from, to, t }], shade: [[x, y]].
  P.plot = (g, b, s, l = {}) => {
    const parts = {}, same = s.square !== false && !s.free, kx = (b.w - 24) / (s.x[1] - s.x[0]), ky = (b.h - 20) / (s.y[1] - s.y[0]), k = Math.min(kx, ky), X = same ? k : kx, Y = same ? k : ky, ox = b.x + b.w / 2 - X * (s.x[0] + s.x[1]) / 2, oy = b.y + b.h / 2 + Y * (s.y[0] + s.y[1]) / 2, x = (v) => ox + X * v, y = (v) => oy - Y * v;
    const st = s.step || 1; if (s.grid !== false) { for (let v = Math.ceil(s.x[0] / st) * st; v <= s.x[1] + 1e-9; v += st) g.append(K.line(x(v), y(s.y[0]), x(v), y(s.y[1]), 'well', 1.5)); for (let v = Math.ceil(s.y[0] / st) * st; v <= s.y[1] + 1e-9; v += st) g.append(K.line(x(s.x[0]), y(v), x(s.x[1]), y(v), 'well', 1.5)); }
    const zx = Math.min(Math.max(0, s.x[0]), s.x[1]), zy = Math.min(Math.max(0, s.y[0]), s.y[1]); g.append(K.line(x(s.x[0]), y(zy), x(s.x[1]), y(zy), 'line', 2), K.line(x(zx), y(s.y[0]), x(zx), y(s.y[1]), 'line', 2));
    if (s.names) g.append(T(x(s.x[1]), y(zy) + 13, s.names[0], { size: 13, weight: 600, fill: 'soft', anchor: 'end' }), T(x(zx) + 6, y(s.y[1]) + 4, s.names[1], { size: 13, weight: 600, fill: 'soft', anchor: 'start' }));
    for (const a of [].concat(s.shade ? (Array.isArray(s.shade[0]?.[0]) ? s.shade : [s.shade]) : [])) g.append(K.path(`${a.map((p, i) => `${i ? 'L' : 'M'}${x(p[0])} ${y(p[1])}`).join('')}Z`, 'butter', { opacity: 0.75 }));
    (s.curves || []).forEach((c, i) => g.append(K.path(c.pts.map((p, j) => `${j ? 'L' : 'M'}${x(p[0]).toFixed(1)} ${y(p[1]).toFixed(1)}`).join(''), 'none', { stroke: `${c.fill || hue(i)}-d`, 'stroke-width': 3.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'stroke-dasharray': c.dash ? '7 7' : undefined })));
    (s.arrows || []).forEach((a, i) => { const [x1, y1, x2, y2] = [x(a.from[0]), y(a.from[1]), x(a.to[0]), y(a.to[1])], d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / d, uy = (y2 - y1) / d, col = `${a.fill || hue(i)}-d`; g.append(K.line(x1, y1, x2 - ux * 9, y2 - uy * 9, col, 4), K.path(`M${x2} ${y2}L${x2 - ux * 14 - uy * 7} ${y2 - uy * 14 + ux * 7}L${x2 - ux * 14 + uy * 7} ${y2 - uy * 14 - ux * 7}Z`, col)); if (a.t) g.append(T((x1 + x2) / 2 - uy * 13, (y1 + y2) / 2 + ux * 13, a.t, { size: 15, weight: 700 })); });
    (s.dots || []).forEach((d, i) => { if (d.touch) piece(g, i, parts, { x: x(d.x), y: y(d.y), w: 34, h: 34, r: 17, t: d.t, fill: d.fill || 'paper', size: 15, depth: 2 }, pick(l, i)); else { g.append(K.circle(x(d.x), y(d.y), d.r || 6, l.fills?.[i] ? `${l.fills[i]}-d` : d.fill ? `${d.fill}-d` : 'on', { stroke: 'paper', 'stroke-width': 1.5 })); if (d.t) g.append(T(x(d.x), y(d.y) - 15, d.t, { size: 14, weight: 700 })); } });
    return parts;
  };
  // A number line. dots: [{ n, t }], span: [from, to].
  P.numline = (g, b, s, l = {}) => {
    const x = (v) => b.x + 18 + (b.w - 36) * (v - s.min) / (s.max - s.min), y = b.y + b.h * 0.58, parts = {};
    g.append(K.line(x(s.min), y, x(s.max), y, 'line', 3)); if (s.span) g.append(K.line(x(s.span[0]), y, x(s.span[1]), y, 'butter-d', 11));
    for (let v = s.min, i = 0; v <= s.max + 1e-9; v += s.step, i++) { g.append(K.line(x(v), y - 7, x(v), y + 7, 'line', 2)); if (!s.every || i % s.every === 0) g.append(T(x(v), y + 21, nice(v), { size: 14, weight: 500, fill: 'soft' })); }
    (s.dots || []).forEach((d, i) => { piece(g, i, parts, { x: x(d.n), y: y - 28, w: Math.max(34, K.measure(nice(d.t ?? d.n), 16) + 14), h: 28, r: 14, fill: d.fill || hue(i), t: d.t ?? d.n, size: 16, depth: 0 }, pick(l, i)); g.append(K.path(`M${x(d.n) - 5} ${y - 13}h10l-5 8Z`, l.fills?.[i] || d.fill || hue(i))); });
    return parts;
  };
  // Two or three circles. Regions: 'A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC', 'out'. labels[region] is written there.
  P.venn = (g, b, s, l = {}) => {
    const three = s.sets.length === 3, r = Math.min(b.h * (three ? 0.31 : 0.4), b.w * 0.24), cx = b.x + b.w / 2, cy = b.y + b.h / 2 + (three ? 4 : 6), at = three ? { A: [cx - r * 0.58, cy - r * 0.46], B: [cx + r * 0.58, cy - r * 0.46], C: [cx, cy + r * 0.54] } : { A: [cx - r * 0.6, cy], B: [cx + r * 0.6, cy] };
    const names = Object.keys(at), id = `v${Math.round(b.x)}-${Math.round(b.y)}-${Math.random().toString(36).slice(2, 7)}`, defs = K.el('defs'), on = [...(s.on || []), ...Object.keys(l.fills || {}).filter((k) => l.fills[k] !== 'rose')], bad = Object.keys(l.fills || {}).filter((k) => l.fills[k] === 'rose'), parts = {}, regions = three ? ['A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC'] : ['A', 'B', 'AB'];
    const wall = K.rect(b.x + 2, b.y + 2, b.w - 4, b.h - 4, on.includes('out') ? 'butter' : bad.includes('out') ? 'rose' : 'transparent', 14, { stroke: 'line', 'stroke-width': 2 }), outer = K.g(0, 0, wall); g.append(defs, outer); parts.out = { n: outer, x: b.x + 26, y: b.y + b.h - 22, w: 40, h: 30 };
    names.forEach((k) => defs.append(K.el('clipPath', { id: `${id}${k}` }, K.circle(...at[k], r, 'ink'))));
    for (const reg of regions) { let n = K.circle(...at[reg[0]], r, on.includes(reg) ? 'butter' : bad.includes(reg) ? 'rose' : reg.length === 1 ? 'paper' : reg.length === 2 ? 'paper' : 'paper'); for (const k of reg.slice(1)) n = K.el('g', { 'clip-path': `url(#${id}${k})` }, n); const hold = K.g(0, 0, n); g.append(hold); const px = [...reg].reduce((t, k) => t + at[k][0], 0) / reg.length, py = [...reg].reduce((t, k) => t + at[k][1], 0) / reg.length, away = reg.length === 1 ? 0.36 : reg.length === 2 && three ? 0.42 : 0, dx = px - cx, dy = py - cy - (three ? 0 : 0), d = Math.hypot(dx, dy) || 1; parts[reg] = { n: hold, x: px + dx / d * r * away, y: py + dy / d * r * away, w: 34, h: 30 }; }
    names.forEach((k, i) => { g.append(K.circle(...at[k], r, 'none', { stroke: ['sky-d', 'rose-d', 'sage-d'][i], 'stroke-width': 3.5, 'pointer-events': 'none' })); const [x, y] = at[k], low = k === 'C'; g.append(T(three ? (low ? x + r * 1.05 : x + (i ? 1 : -1) * r * 0.5) : x, low ? y + r * 0.75 : y - r - 11, s.sets[i], { size: 15, weight: 700, anchor: low ? 'start' : 'middle' })); });
    for (const k in { ...s.labels, ...l.labels }) { const p = parts[k], t = T(p.x, p.y, nice(l.labels?.[k] ?? s.labels[k]), { size: 17, fill: k === 'out' ? 'ink' : 'on' }); t.setAttribute('pointer-events', 'none'); g.append(t); }
    return parts;
  };
  P.clock = (g, b, s) => {
    const r = Math.min(b.h, b.w) / 2 - 4, cx = b.x + b.w / 2, cy = b.y + b.h / 2, hand = (turn, len, w, c) => K.line(cx, cy, cx + len * Math.sin(turn * 2 * Math.PI), cy - len * Math.cos(turn * 2 * Math.PI), c, w);
    g.append(K.circle(cx, cy + 3, r, 'lilac-d'), K.circle(cx, cy, r, 'lilac'), K.circle(cx, cy, r * 0.88, 'paper')); for (let i = 1; i <= 12; i++) g.append(T(cx + r * 0.7 * Math.sin(i * Math.PI / 6), cy - r * 0.7 * Math.cos(i * Math.PI / 6), i, { size: Math.max(13, r * 0.2), fill: 'on' }));
    if (!s.blank) g.append(hand((s.h % 12 + s.m / 60) / 12, r * 0.42, 6, 'on'), hand(s.m / 60, r * 0.62, 4, 'rose-d')); g.append(K.circle(cx, cy, 5, 'on')); return {};
  };
  P.dice = (g, b, s, l = {}) => {
    const parts = {}, n = s.faces.length, w = Math.min(64, b.w / n - 8, b.h - 6), dots = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
    s.faces.forEach((f, i) => { const p = piece(g, i, parts, { x: b.x + b.w / 2 + (i - (n - 1) / 2) * (w + 10), y: b.y + b.h / 2, w, h: w, r: 12, fill: hue(i) === 'butter' ? 'paper' : 'paper', t: dots[f] ? undefined : f, size: 26 }, pick(l, i)); (dots[f] || []).forEach(([dx, dy]) => p.firstChild.append(K.circle(dx * w * 0.26, dy * w * 0.26, w * 0.085, 'on'))); }); return parts;
  };
  // A pair of scales. left and right: [label | { t, art }], tip: -1 left is heavier, 0 level, 1 right is heavier.
  P.scale = (g, b, s) => {
    const cx = b.x + b.w / 2, top = b.y + 16, arm = b.w * 0.27, tilt = (s.tip || 0) * 13, foot = b.y + b.h - 6;
    g.append(K.line(cx, top, cx, foot, 'soft', 5), K.rect(cx - 34, foot - 4, 68, 8, 'soft', 4), K.line(cx - arm, top - tilt, cx + arm, top + tilt, 'soft', 5), K.circle(cx, top, 7, 'butter-d'));
    [[s.left, -1], [s.right, 1]].forEach(([list, dir]) => { const x = cx + dir * arm, y = top + dir * tilt, py = Math.min(foot - 14, y + b.h * 0.52), n = list.length, w = Math.min(44, (b.w * 0.46) / Math.min(4, Math.max(1, n)) - 3); g.append(K.line(x, y, x - 50, py, 'soft', 2), K.line(x, y, x + 50, py, 'soft', 2), K.path(`M${x - 66} ${py}H${x + 66}Q${x + 50} ${py + 16} ${x} ${py + 16}T${x - 66} ${py}Z`, dir < 0 ? 'sky' : 'peach')); list.map(one).forEach((v, i) => { const per = Math.min(n, 4), row = Math.floor(i / 4), inRow = Math.min(per, n - row * 4); piece(g, `${dir}${i}`, {}, { x: x + (i % 4 - (inRow - 1) / 2) * (w + 3), y: py - w / 2 - 2 - row * (w + 3), w, h: w, r: 8, t: v.t, art: v.art, fill: v.fill || 'paper', size: 16, depth: 0 }); }); });
    return {};
  };
  // Tanks with a water line: tanks [{ level 0..1, t, into: ['+3'], out: ['-1'] }].
  P.tank = (g, b, s) => {
    const n = s.tanks.length, w = Math.min(104, b.w / n - 40), h = b.h - 46, top = b.y + 22;
    s.tanks.forEach((t, i) => { const cx = b.x + b.w * (i + 0.5) / n; g.append(K.rect(cx - w / 2, top, w, h, 'paper', 10), K.rect(cx - w / 2 + 4, top + 4 + (h - 8) * (1 - t.level), w - 8, (h - 8) * t.level, 'sky', 6), K.rect(cx - w / 2, top, w, h, 'none', 10, { stroke: 'line', 'stroke-width': 3 }), T(cx, b.y + b.h - 9, t.t ?? '', { size: 15 })); (t.into || []).forEach((v, k) => g.append(K.rect(cx - w / 2 - 6 + k * 34, top - 12, 26, 10, 'soft', 3), T(cx - w / 2 + 7 + k * 34, top - 20, v, { size: 14 }))); (t.out || []).forEach((v, k) => g.append(K.rect(cx + w / 2 - 2, top + h - 24 - k * 28, 16, 10, 'soft', 3), T(cx + w / 2 + 19, top + h - 19 - k * 28, v, { size: 14, anchor: 'start' }))); });
    return {};
  };
  // A road. movers: [{ art, at 0..1, t, dir, fill }], marks: [{ at, t }], ends: ['Home', 'Work'], len: '120 km'.
  P.track = (g, b, s) => {
    const x = (v) => b.x + 22 + (b.w - 44) * v, y = b.y + b.h * 0.6;
    g.append(K.line(x(0), y, x(1), y, 'line', 12), K.line(x(0), y, x(1), y, 'paper', 2, { 'stroke-dasharray': '9 9' })); (s.ends || []).forEach((t, i) => g.append(K.circle(x(i), y, 9, 'butter-d'), T(x(i), y + 24, t, { size: 14, anchor: i ? 'end' : 'start' }))); if (s.len) g.append(T(x(0.5), y + 24, s.len, { size: 15, weight: 700 }));
    (s.marks || []).forEach((m) => g.append(K.line(x(m.at), y - 12, x(m.at), y + 12, 'rose-d', 3), T(x(m.at), y + 24, m.t, { size: 14 })));
    (s.movers || []).forEach((m) => { const px = x(m.at), up = y - 30 - (m.lift || 0); g.append(K.el('g', { transform: m.dir < 0 && ['van', 'car', 'plane'].includes(m.art) ? `translate(${2 * px} 0) scale(-1 1)` : '' }, K.art(m.art, px, up, 40)), T(px, up - 27, m.t ?? '', { size: 15 })); if (m.dir) g.append(K.path(`M${px + m.dir * 26} ${up}l${-m.dir * 9} -6v12Z`, 'rose-d')); });
    return {};
  };
  // Switches in a line: on [1, 0, 1], under ['4', '2', '1'].
  P.bits = (g, b, s, l = {}) => P.row(g, b, { items: s.on.map((v) => ({ t: String(v), fill: v ? 'butter' : 'paper' })), under: s.under, max: 48 }, l);
  P.text = (g, b, s) => { const size = s.size || 26; g.append(T(b.x + b.w / 2, b.y + b.h / 2, s.t, { size, weight: 700, w: b.w - 8, lines: Math.max(1, Math.floor(b.h / (size * 1.12))) })); return {}; };
  // Lines of code in plain type. `mark` lights one line.
  P.code = (g, b, s, l = {}) => {
    const parts = {}, n = s.lines.length, longest = Math.max(...s.lines.map((t) => t.length)), size = Math.min(16, (b.w - 20) / longest / 0.602, (b.h - 12) / n / 1.45), h = Math.min(size * 1.9, (b.h - 8) / n), top = b.y + (b.h - h * n) / 2;
    if (!s.bare) g.append(K.rect(b.x, top - 4, b.w, h * n + 8, 'paper', 12));
    s.lines.forEach((t, i) => { const n0 = K.g(b.x + b.w / 2, top + h * (i + 0.5)), fill = l.fills?.[i] || (s.mark === i ? 'butter' : null); n0.append(K.rect(-b.w / 2 + 3, -h / 2 + 1, b.w - 6, h - 2, fill || 'transparent', 7), Object.assign(K.el('text', { x: -b.w / 2 + 11, y: size * 0.35, 'font-size': size.toFixed(1), fill: 'on', class: 'mono' }), { textContent: t })); g.append(n0); parts[i] = { n: n0, x: b.x + b.w / 2, y: top + h * (i + 0.5), w: b.w - 6, h }; });
    return parts;
  };

  // Code whose words can be touched: 'const ⟦name:total⟧ = ⟦call:add⟧(⟦arg:price⟧)'. The part before the colon is the id.
  P.tokens = (g, b, s, l = {}) => {
    const parts = {}, rows = s.lines.map((t) => t.split(/(⟦[^⟧]*⟧)/).filter(Boolean).map((x) => { const m = /^⟦([^:]+):([^⟧]*)⟧$/.exec(x); return m ? { id: m[1], t: m[2] } : { t: x }; })), long = Math.max(...rows.map((r) => r.reduce((n, x) => n + x.t.length, 0))), size = Math.min(17, (b.w - 20) / long / 0.602), cw = size * 0.602, h = Math.min(46, (b.h - 12) / rows.length), top = b.y + (b.h - h * rows.length) / 2;
    g.append(K.rect(b.x, top - 6, b.w, h * rows.length + 12, 'paper', 14));
    const word = (x, y, t, w) => Object.assign(K.el('text', { x, y: y + size * 0.34, 'font-size': size.toFixed(1), fill: 'on', class: 'mono', textLength: (w * cw).toFixed(1), lengthAdjust: 'spacingAndGlyphs' }), { textContent: t });
    rows.forEach((r, k) => { let c = 0; const y = top + h * (k + 0.5); r.forEach((x, i) => {
      const from = c, n = x.t.length; c += n; if (!x.id) { const lead = n - x.t.trimStart().length, t = x.t.trim(); if (t) g.append(word(b.x + 10 + (from + lead) * cw, y, t, t.length)); return; }
      // The touch area takes half of the plain text on either side, so that short names are easy to hit.
      const room = (j, d) => { const q = r[j]; return !q ? (d < 0 ? from : 9) : q.id ? 0 : q.t.length / 2; }, L0 = Math.min(room(i - 1, -1), 2.4), R0 = Math.min(room(i + 1, 1), 2.4), px = b.x + 10 + from * cw, w = n * cw, hit = K.rect(px - L0 * cw, y - h / 2 + 1, w + (L0 + R0) * cw, h - 2, 'transparent', 6, { class: 'hit' }), hold = K.g(0, 0, hit, K.rect(px - 3, y - size * 0.86, w + 6, size * 1.72, l.fills?.[x.id] || 'transparent', 6, { stroke: l.marks?.[x.id] ? 'ink' : 'line', 'stroke-width': l.fills?.[x.id] ? 0 : 1.2, 'stroke-dasharray': '3 3' }), word(px, y, x.t, n));
      g.append(hold); parts[x.id] = { n: hold, x: px + w / 2, y, w, h };
    }); });
    return parts;
  };

  // ---- shapes for figure puzzles -----------------------------------------------------------------
  // A figure: { sides 0 (circle), 3..8, turn 0..1, fill, size 0..1, dots, hollow, inner: figure, bar, cut }. `turn` is part of a full turn.
  const figure = (f, r) => {
    const n = K.el('g', { transform: `rotate(${(f.turn || 0) * 360})` }), R = r * (f.size || 1), paint = f.hollow ? { stroke: `${f.fill || 'lilac'}-d`, 'stroke-width': 4 } : { stroke: `${f.fill || 'lilac'}-d`, 'stroke-width': 2 }, body = f.hollow ? 'none' : f.fill || 'lilac';
    if (f.arrow) n.append(K.path(`M0 ${-R}L${R * 0.62} ${-R * 0.1}H${R * 0.24}V${R * 0.9}H${-R * 0.24}V${-R * 0.1}H${-R * 0.62}Z`, body, paint)); else if (f.flag) n.append(K.line(-R * 0.45, R, -R * 0.45, -R, 'soft', 4), K.path(`M${-R * 0.45} ${-R}H${R * 0.75}L${R * 0.4} ${-R * 0.55}L${R * 0.75} ${-R * 0.1}H${-R * 0.45}Z`, body, paint));
    else if (!f.sides) n.append(K.circle(0, 0, R, body, paint)); else { const p = []; for (let i = 0; i < f.sides; i++) { const a = -Math.PI / 2 + (i + (f.sides === 4 ? 0.5 : 0)) * 2 * Math.PI / f.sides; p.push(`${(R * Math.cos(a)).toFixed(1)} ${(R * Math.sin(a)).toFixed(1)}`); } n.append(K.path(`M${p.join('L')}Z`, body, { ...paint, 'stroke-linejoin': 'round' })); }
    if (f.bar) n.append(K.line(0, -R * 0.55, 0, 0, 'on', 4)); if (f.half) n.append(K.path(`M0 ${-R}A${R} ${R} 0 0 1 0 ${R}Z`, 'on', { opacity: 0.55 })); if (f.inner) n.append(figure(f.inner, r * 0.5));
    for (let i = 0; i < (f.dots || 0); i++) { const c = Math.min(3, f.dots), row = Math.floor(i / 3), inRow = Math.min(3, f.dots - row * 3), rows = Math.ceil(f.dots / 3); n.append(K.circle((i % 3 - (inRow - 1) / 2) * R * 0.42, (row - (rows - 1) / 2) * R * 0.42, Math.max(2.5, R * 0.11), 'on')); if (c < 0) break; }
    return n;
  };
  P.figure = (g, b, s) => { const n = figure(s, Math.min(b.w, b.h) / 2 - 5); g.append(K.el('g', { transform: `translate(${b.x + b.w / 2} ${b.y + b.h / 2})${s.flip ? ' scale(-1 1)' : ''}` }, n)); return {}; };
  // Figures in a row or a square of cells, '?' for the missing one. cols: how many in a row.
  P.figures = (g, b, s, l = {}) => {
    const parts = {}, C = s.cols || s.items.length, R = Math.ceil(s.items.length / C), gap = 6, cell = Math.min(84, (b.w - gap * (C - 1)) / C, (b.h - gap * (R - 1) - 4) / R), left = b.x + (b.w - C * cell - gap * (C - 1)) / 2, top = b.y + (b.h - R * cell - gap * (R - 1)) / 2;
    s.items.forEach((f, i) => { const x = left + (i % C) * (cell + gap) + cell / 2, y = top + Math.floor(i / C) * (cell + gap) + cell / 2, n = piece(g, i, parts, { x, y, w: cell, h: cell, r: 10, t: f === '?' ? '?' : undefined, size: 28, fill: f === '?' ? 'butter' : 'paper', depth: 2 }, pick(l, i)); if (f !== '?') n.firstChild.append(K.el('g', f.flip ? { transform: 'scale(-1 1)' } : {}, figure(f, cell / 2 - 9))); });
    return parts;
  };
  // Several pictures side by side or stacked: pics [spec], way 'down' or 'across', share [weights].
  P.group = (g, b, s, l = {}) => { const n = s.pics.length, share = s.share || s.pics.map(() => 1), all = share.reduce((p, q) => p + q, 0), parts = {}; let at = 0; s.pics.forEach((p, i) => { const f = share[i] / all, box = s.way === 'across' ? { x: b.x + b.w * at + (i ? 5 : 0), y: b.y, w: b.w * f - (n > 1 ? 5 : 0), h: b.h } : { x: b.x, y: b.y + b.h * at + (i ? 4 : 0), w: b.w, h: b.h * f - (n > 1 ? 4 : 0) }; const got = ODD.pic(g, box, p, p.touch ? l : {}); if (p.touch) Object.assign(parts, got); at += f; }); return parts; };

  ODD.pic = (g, box, spec, look) => { if (!P[spec.type]) throw new Error(`No drawing of type "${spec.type}"`); return P[spec.type](g, box, spec, look || {}) || {}; };
  // Room a picture likes to have when it only illustrates.
  ODD.picRoom = (s) => s.h || { row: s.bars ? 130 : 76 + (s.arrows ? 30 : 0), split: 24 + 58 * (s.rows?.length || 1), text: 56, numline: 84, dice: 76, bits: 78, clock: 150, table: 34 * ((s.rows?.length || 0) + 1), code: Math.min(190, 26 * (s.lines?.length || 1) + 10), tokens: 40 * (s.lines?.length || 1) + 14, figures: 90 * Math.ceil((s.items?.length || 1) / (s.cols || s.items?.length || 1)), track: 112 }[s.type] || 160;
})(typeof globalThis !== 'undefined' ? globalThis : this);
