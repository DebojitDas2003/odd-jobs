// Library
(() => {
// Card Drawer: a shelf of books, visitors with wishes, and drawers of cards that spare them the walk.
{
  const { ODD } = globalThis;
  const COL = ['rose', 'sky', 'sage', 'butter', 'lilac'], PIC = ['star', 'flower', 'key', 'bell', 'cup', 'drop'];
  const KIND = { c: 'colour', p: 'picture', b: 'bands', r: 'ribbon', n: 'number' }, ALL = ['c', 'p', 'b', 'r'];
  const WIDE = [2, 3, 4, 6, 8], HOP = 4;
  const sum = (a) => a.reduce((x, y) => x + y, 0), many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const subsets = (list) => list.reduce((out, k) => out.concat(out.map((s) => [...s, k])), [[]]);
  const orders = (list) => (list.length < 2 ? [list] : list.flatMap((k) => orders(list.filter((o) => o !== k)).map((o) => [k, ...o])));

  // A wish is a book with only some details filled in. A number wish is [5], which means 5 or more.
  const fits = (q, k, b) => (Array.isArray(q[k]) ? b[k] >= q[k][0] : b[k] === q[k]);
  const where = (l, test) => l.books.map((_, i) => i).filter((i) => test(l.books[i]));

  // Drawers built once for the day: which books a visitor still has to look at, and what the day costs.
  const looked = (l, q, have) => have.filter((k) => q[k] !== undefined).map((k) => where(l, (b) => fits(q, k, b))).reduce((a, b) => (b.length < a.length ? b : a), where(l, () => true));
  const looks = (l, have) => sum(l.asks.map((q) => looked(l, q, have).length));
  const day = (l, have) => looks(l, have) + (l.fresh || 0) * have.length;
  const wholeDays = (l, have) => subsets(l.kinds.filter((k) => !have.includes(k))).map((more) => [...have, ...more]).filter((h) => !l.room || h.length === l.room);

  // One drawer sorted by several details: only an unbroken run of wishes from the first detail narrows the reading.
  const read = (l, q, keys) => {
    let left = where(l, () => true);
    for (const k of keys) { if (q[k] === undefined) break; left = left.filter((i) => fits(q, k, l.books[i])); if (Array.isArray(q[k])) break; }
    return left;
  };
  const reads = (l, keys) => sum(l.asks.map((q) => read(l, q, keys).length));
  const fullOrders = (l, keys) => orders(l.kinds.filter((k) => !keys.includes(k))).map((o) => [...keys, ...o]);
  const sorted = (l, keys) => l.books.map((_, i) => i).sort((a, b) => { for (const k of keys) if (l.books[a][k] !== l.books[b][k]) return l.books[a][k] - l.books[b][k]; return a - b; });

  // Drawers inside drawers: the fewest minutes to get from n cards down to one.
  const known = {};
  const deep = (climb, n) => (n <= 1 ? 0 : (known[`${climb},${n}`] ??= Math.min(...WIDE.map((w) => climb + Math.min(w, n) + deep(climb, Math.ceil(n / w))))));
  const always = (climb, n, w) => (n <= 1 ? 0 : climb + Math.min(w, n) + always(climb, Math.ceil(n / w), w));

  // Cards or shelf: every new spot on the shelf is a trip, the next book along is one more minute.
  const runs = (l, set) => set.reduce((out, i) => { const last = out[out.length - 1]; if (last && last[last.length - 1] === i - 1 && i % l.per) last.push(i); else out.push([i]); return out; }, []);
  const reach = (l, q, way) => where(l, (b) => way === 'shelf' || fits(q, way, b));
  const trip = (l, q, way) => sum(runs(l, reach(l, q, way)).map((r) => HOP - 1 + r.length));
  const ways = (l, q) => [...l.kinds.filter((k) => q[k] !== undefined), 'shelf'];
  const quick = (l, q) => ways(l, q).reduce((a, b) => (trip(l, q, b) < trip(l, q, a) ? b : a));

  // Some values are common and some are rare, so not every detail narrows the shelf equally.
  const stock = (rng, n, vals) => {
    const roll = {};
    for (const k in vals) {
      const w = Array.from({ length: vals[k] }, () => 0.15 + rng() ** 2), all = sum(w);
      roll[k] = () => { let x = rng() * all, i = 0; while (i < w.length - 1 && (x -= w[i]) > 0) i++; return k === 'b' || k === 'n' ? i + 1 : i; };
    }
    return Array.from({ length: n }, () => { const b = {}; for (const k in vals) b[k] = roll[k](); return b; });
  };
  const wish = (rng, books, keys) => { const from = books.filter((b) => !keys.includes('r') || b.r); if (!from.length) return null; const b = rng.pick(from), q = {}; keys.forEach((k) => { q[k] = b[k]; }); return q; };
  const mentions = (l) => l.kinds.slice().sort((a, b) => l.asks.filter((q) => q[b] !== undefined).length - l.asks.filter((q) => q[a] !== undefined).length);
  const variety = (l) => l.kinds.slice().sort((a, b) => new Set(l.books.map((x) => x[b])).size - new Set(l.books.map((x) => x[a])).size);

  // ---- drawing ----------------------------------------------------------------------------------
  const spine = (K, b, w, h, wished) => {
    const g = K.el('g'), top = -h / 2, num = b.n !== undefined, r = Math.min(w * (num ? 0.23 : 0.4), h * 0.27, 15), px = num && b.p !== undefined ? -w * 0.23 : 0, py = b.b ? -h * 0.13 : 0;
    if (b.r) g.append(K.path(`M-5 ${top + 4}V${top - 10}L0 ${top - 6} 5 ${top - 10}V${top + 4}Z`, 'lilac-d'));
    g.append(K.rect(-w / 2, top, w, h, b.c === undefined ? 'paper' : COL[b.c], 5, wished && b.c === undefined ? { stroke: 'soft', 'stroke-width': 1.8, 'stroke-dasharray': '3 4' } : {}));
    if (b.c !== undefined) g.append(K.path(`M${w / 2 - 5} ${top}a5 5 0 0 1 5 5V${h / 2 - 5}a5 5 0 0 1-5 5Z`, `${COL[b.c]}-d`));
    if (b.p !== undefined) g.append(K.circle(px, py, r, 'paper'), K.art(PIC[b.p], px, py, r * 1.65));
    for (let i = 0; i < (b.b || 0); i++) g.append(K.line(-w / 2 + 6, h / 2 - 5 - i * 5, w / 2 - 7, h / 2 - 5 - i * 5, 'on', 2.4));
    if (num) g.append(K.text(b.p !== undefined ? w * 0.22 : 0, py, Array.isArray(b.n) ? `${b.n[0]}+` : b.n, { size: b.p !== undefined && Array.isArray(b.n) ? 15 : 17, weight: 700, fill: 'on' }));
    return g;
  };
  const kindArt = (K, k, y) => {
    const g = K.el('g', { transform: `translate(0 ${y})` });
    if (k === 'c') [0, 1, 2, 4].forEach((c, i) => g.append(K.rect(-23 + i * 12, -11, 10, 22, COL[c], 2.5)));
    if (k === 'p') g.append(K.art('star', -13, 0, 24), K.art('flower', 13, 0, 24));
    if (k === 'b') [-7, 0, 7].forEach((dy) => g.append(K.line(-15, dy, 15, dy, 'on', 3)));
    if (k === 'r') g.append(K.path('M-7 12V-12L0-6 7-12V12Z', 'lilac-d'));
    if (k === 'n') g.append(K.text(0, 0, '1 5 9', { size: 19, weight: 700, fill: 'on' }));
    return g;
  };
  // A drawer front: what its cards are sorted by, and a handle.
  const front = (K, t, k, look, sub) => {
    t.set(look); const f = t.firstChild, h = t.h;
    f.append(kindArt(K, k, sub ? -h * 0.24 : -h * 0.17), K.text(0, sub ? h * 0.1 : h * 0.23, KIND[k], { size: 15, fill: 'on', w: t.w - 6, lines: 1 }));
    if (sub) f.append(K.text(0, h * 0.34, sub, { size: 13, weight: 500, fill: 'on', w: t.w - 6, lines: 1 }));
  };
  const caller = (K, stage, x, y, who, q, size, bw, bh, gap) => { const g = K.g(x, y, K.person(who, -gap, 0, size), K.g(gap, 3, spine(K, q, bw, bh, true))); stage.append(g); return g; };
  // How much a visitor still has to go through, as a bar and a number.
  const meter = (K, stage, x, y, w, max) => {
    const g = K.g(x, y); stage.append(g);
    g.set = (v) => { K.clear(g); g.append(K.rect(-w / 2, -11, w, 22, 'paper', 7), K.rect(-w / 2, -11, Math.max(12, (w * v) / max), 22, v * 3 > max * 2 ? 'rose' : v * 3 > max ? 'peach' : 'sage', 7), K.text(0, 0, v, { size: 15, weight: 700, fill: 'on' })); };
    return g;
  };
  const shelf = (K, stage, l, top, end) => {
    const rows = Math.ceil(l.books.length / l.per), rh = (end - top) / rows, bw = 336 / l.per, w = Math.min(42, bw - 4), h = Math.min(rh - 24, w * 2.2);
    const spot = (i) => [180 + ((i % l.per) - (l.per - 1) / 2) * bw, top + rh * (Math.floor(i / l.per) + 1) - 10 - h / 2];
    for (let r = 1; r <= rows; r++) stage.append(K.rect(10, top + rh * r - 10, 340, 7, 'peach-d', 3));
    const nodes = l.books.map((b, i) => { const n = K.g(...spot(i), spine(K, b, w, h)); stage.append(n); return n; });
    return { spot, h, light: (set) => nodes.forEach((n, i) => { n.style.opacity = !set || set.includes(i) ? 1 : 0.22; }) };
  };

  // Ideas 1 and 3: choose drawers for the whole day, then open the doors.
  const hall = (K, stage, l, act) => {
    const V = l.asks.length, two = V > 4, cols = two ? Math.ceil(V / 2) : V, cw = 340 / cols, vh = two ? 76 : 100, busy = l.facet === 2, end = busy ? 316 : 330, N = l.books.length, k = l.kinds.length;
    const people = l.asks.map((q, i) => {
      const r = Math.floor(i / cols), n = Math.min(cols, V - r * cols), x = 180 + ((i % cols) - (n - 1) / 2) * cw, y = 12 + r * vh;
      const g = caller(K, stage, x, y + (two ? 24 : 34), l.who[i], q, two ? 42 : 46, two ? 28 : 30, two ? 38 : 48, 19);
      return { g, bar: meter(K, stage, x, y + (two ? 60 : 82), Math.min(96, cw - 12), N) };
    });
    const books = shelf(K, stage, l, 12 + vh * (two ? 2 : 1), end), note = K.g(), piles = K.g(); stage.append(note, piles);
    const tw = Math.min(100, 340 / k - 8), th = busy ? 72 : 84, ty = busy ? 358 : 402, tx = (i) => 180 + (i - (k - 1) / 2) * (tw + 8);
    const tiles = l.kinds.map((kind, i) => { const t = K.tile({ x: tx(i), y: ty, w: tw, h: th }); stage.append(K.tap(t, () => act(kind), `Drawer sorted by ${KIND[kind]}`)); return t; });
    if (busy) stage.append(K.btn({ x: 180, y: 424, w: 150, h: 46, label: 'Open the doors', size: 17, on: () => act('open') }));
    const paint = (s) => {
      l.asks.forEach((q, i) => people[i].bar.set(looked(l, q, s.have).length));
      l.kinds.forEach((kind, i) => { const built = s.have.includes(kind); front(K, tiles[i], kind, { fill: built ? 'sage' : 'paper', mark: built ? 'good' : undefined, dim: !built && s.open }, busy ? `${l.fresh} cards` : undefined); });
      K.clear(note); K.clear(piles);
      if (!busy) { const free = l.room - s.have.length; note.append(K.text(180, 344, free ? `Room for ${many(free, 'drawer')}` : 'The cabinet is full', { size: 16, fill: 'soft' })); } else {
        // New books on the left, the cards they cost on the right: one row for each drawer built.
        const u = 80 / Math.max(9, Math.ceil(l.fresh / 2));
        for (let i = 0; i < l.fresh; i++) piles.append(K.rect(14 + (i % Math.ceil(l.fresh / 2)) * u, 402 + Math.floor(i / Math.ceil(l.fresh / 2)) * 17, u - 2, 15, COL[(i * 3) % 5], 2));
        s.have.forEach((_, r) => { for (let i = 0; i < l.fresh; i++) piles.append(K.rect(268 + (i * 80) / l.fresh, 402 + r * 8.5, 80 / l.fresh - 1.4, 6.5, 'butter-d', 1)); });
        piles.append(K.text(52, 444, `${l.fresh} new books`, { size: 13, fill: 'soft' }), K.text(308, 444, `${l.fresh * s.have.length} to write`, { size: 13, fill: 'soft' }));
      }
    };
    return {
      async draw(s, prev, a) {
        books.light(null); paint(s); if (!prev) return;
        if (a !== 'open') {
          K.sfx('place'); tiles[l.kinds.indexOf(a)].pop();
          l.asks.forEach((q, i) => { if (looked(l, q, s.have).length < looked(l, q, prev.have).length) { people[i].bar.pop(320); people[i].g.pop(320); } });
          await K.wait(340);
        }
        if (s.open) { for (let i = 0; i < V; i++) { books.light(looked(l, l.asks[i], s.have)); people[i].g.pop(200); K.sfx('tap'); await K.wait(1900 / V); } books.light(null); }
      },
      where: (s, a) => [{ tap: a === 'open' ? [180, 424] : [tx(l.kinds.indexOf(a)), ty] }],
    };
  };

  // Idea 2: one drawer, and the order its cards are sorted in.
  const sorter = (K, stage, l, act) => {
    const V = l.asks.length, N = l.books.length, cw = 340 / V, k = l.kinds.length, rows = N / 6, rh = Math.min(70, 174 / rows), ch = rh - 13;
    const people = l.asks.map((q, i) => { const x = 180 + (i - (V - 1) / 2) * cw; return { g: caller(K, stage, x, 40, l.who[i], q, V > 3 ? 40 : 52, V > 3 ? 44 : 50, 44, V > 3 ? 21 : 27), bar: meter(K, stage, x, 84, cw - 14, N) }; });
    const at = (j) => [180 + ((j % 6) - 2.5) * 56, 116 + rh * (Math.floor(j / 6) + 0.5) + 2];
    const cards = l.books.map((b, i) => { const n = K.g(...at(i), spine(K, b, 52, ch)); stage.append(n); return n; });
    const tw = 340 / k - 8, tx = (i) => 180 + (i - (k - 1) / 2) * (tw + 8), up = 334, low = 414;
    l.kinds.forEach((_, i) => stage.append(K.slot({ x: tx(i), y: up, w: tw, h: 66 }))); const hints = K.g(); stage.append(hints);
    const tiles = l.kinds.map((kind, i) => { const t = K.tile({ x: tx(i), y: low, w: tw, h: 66 }); front(K, t, kind, {}); stage.append(K.tap(t, () => act(kind), `Sort by ${KIND[kind]}`)); return t; });
    const light = (set) => cards.forEach((n, i) => { n.style.opacity = !set || set.includes(i) ? 1 : 0.2; });
    const paint = (s) => {
      K.clear(hints); l.kinds.forEach((_, j) => { if (j >= s.keys.length) hints.append(K.text(tx(j), up, j ? 'then by' : 'first by', { size: 15, weight: 500, fill: 'soft' })); });
      sorted(l, s.keys).forEach((i, j) => cards[i].at(...at(j))); light(null);
      l.kinds.forEach((kind, i) => { const j = s.keys.indexOf(kind); front(K, tiles[i], kind, { fill: j < 0 ? 'paper' : 'butter' }); tiles[i].at(j < 0 ? tx(i) : tx(j), j < 0 ? low : up); });
      l.asks.forEach((q, i) => people[i].bar.set(read(l, q, s.keys).length));
    };
    return {
      async draw(s, prev) {
        if (!prev) return paint(s);
        K.sfx('place'); light(null);
        s.keys.forEach((kind, j) => { if (!prev.keys.includes(kind)) tiles[l.kinds.indexOf(kind)].move(tx(j), up, 240); });
        await K.wait(200); K.sfx('whoosh');
        sorted(l, s.keys).forEach((i, j) => cards[i].move(...at(j), 380)); await K.wait(400);
        paint(s);
        if (s.keys.length === k) for (let i = 0; i < V; i++) { light(read(l, l.asks[i], s.keys)); people[i].g.pop(220); K.sfx('tap'); await K.wait(1600 / V); }
        light(null); return undefined;
      },
      where: (s, a) => [{ tap: [tx(l.kinds.indexOf(a)), low] }],
    };
  };

  // Idea 4: drawers inside drawers.
  const nest = (K, stage, l, act) => {
    let cols = 1, size = 0;
    for (let c = 1; c <= l.n; c++) { const z = Math.min(336 / c / 1.25, 118 / Math.ceil(l.n / c)); if (z > size + 0.01) { size = z; cols = c; } }
    const wide = Math.min(size * 1.25, 60), tall = Math.min(size, 46), rows = Math.ceil(l.n / cols);
    const pile = Array.from({ length: l.n }, (_, i) => {
      const n = K.g(180 + ((i % cols) - (cols - 1) / 2) * wide, 70 + (Math.floor(i / cols) - (rows - 1) / 2) * tall, K.rect(-wide / 2 + 1, -tall / 2 + 1, wide - 2, tall - 2, 'butter', Math.min(5, tall / 4)), K.rect(-wide / 2 + wide * 0.2, -1, wide * 0.6, Math.max(1.4, tall * 0.1), 'butter-d', 0.7)); stage.append(n); return n;
    });
    stage.append(K.text(180, 146, `Opening a drawer ${l.climb} min, each label 1 min`, { size: 16, fill: 'soft' }));
    const stack = K.g(); stage.append(K.rect(10, 162, 340, 192, 'well', 16), stack);
    const tx = (i) => 180 + (i - 2) * 68;
    WIDE.forEach((w, i) => {
      const t = K.tile({ x: tx(i), y: 404, w: 62, h: 80 }), f = t.firstChild, u = 50 / w;
      f.append(K.rect(-27, -29, 54, 30, 'peach-d', 5)); for (let j = 0; j < w; j++) f.append(K.rect(-25 + j * u + 0.7, -27, u - 1.4, 26, 'paper', 1.5));
      f.append(K.text(0, 19, w, { size: 22, weight: 700, fill: 'on' })); stage.append(K.tap(t, () => act(w), `Drawer with ${w} labels`));
    });
    const paint = (s) => {
      pile.forEach((n, i) => { n.style.opacity = i < s.n ? 1 : 0.14; });
      K.clear(stack); const h = 184 / Math.max(3, s.rows.length + (s.n > 1 ? 1 : 0)), y = (r) => 166 + h * (r + 0.5);
      s.rows.forEach((o, r) => {
        const g = K.g(180, y(r)), c = Math.min(o.w, o.n), lit = (r * 3 + 1) % c;
        g.append(K.art('clock', -148, 0, Math.min(28, h - 2)), K.text(-125, 0, l.climb, { size: 16, weight: 700 }), K.rect(-c * 13 - 5, -h / 2 + 2, c * 26 + 10, h - 5, 'peach-d', 7));
        for (let j = 0; j < c; j++) g.append(K.rect(-c * 13 + j * 26 + 1.5, -h / 2 + 5, 23, h - 11, j === lit ? 'butter' : 'paper', 4));
        g.append(K.text(138, 0, `${l.climb + c} min`, { size: 16, weight: 700 })); stack.append(g);
      });
      if (s.n > 1) stack.append(K.slot({ x: 180, y: y(s.rows.length), w: 218, h: h - 6, label: h > 26 ? `${s.n} cards left` : undefined, r: 7, fill: 'stage' }));
    };
    return {
      async draw(s, prev) { paint(s); if (!prev) return; K.sfx(s.n === 1 ? 'good' : 'place'); await stack.childNodes[s.rows.length - 1].pop(300); },
      where: (s, w) => [{ tap: [tx(WIDE.indexOf(w)), 404] }],
    };
  };

  // Idea 5: serve one visitor at a time, by cards or by walking the whole shelf.
  const serve = (K, stage, l, act) => {
    const line = K.g(), k = l.kinds.length, tw = Math.min(110, 340 / k - 8), tx = (i) => 180 + (i - (k - 1) / 2) * (tw + 8); stage.append(line);
    stage.append(K.text(180, 118, `A new spot takes ${HOP} min, the next book along 1 min`, { size: 15, fill: 'soft', w: 336, lines: 1 }));
    const books = shelf(K, stage, l, 130, 322), walker = K.g(); stage.append(walker);
    const tiles = l.kinds.map((kind, i) => { const t = K.tile({ x: tx(i), y: 358, w: tw, h: 60 }); stage.append(K.tap(t, () => act(kind), `Use the ${KIND[kind]} drawer`)); return t; });
    const walk = K.btn({ x: 180, y: 424, w: 220, h: 48, label: 'Walk the whole shelf', on: () => act('shelf') }); stage.append(walk);
    const paint = (s) => {
      K.clear(line); K.clear(walker); books.light(null);
      const q = l.asks[s.at], done = s.at >= l.asks.length;
      if (!done) line.append(K.person(l.who[s.at], 52, 56, 78), K.g(122, 58, spine(K, q, 46, 70, true)));
      else line.append(K.text(180, 56, 'Everyone has their book', { size: 20, weight: 700 }));
      for (let i = s.at + 1; i < l.asks.length; i++) { const x = 348 - (l.asks.length - i - 0.5) * 38; line.append(K.person(l.who[i], x, 34, 34), K.g(x, 78, spine(K, l.asks[i], 26, 38, true))); }
      l.kinds.forEach((kind, i) => front(K, tiles[i], kind, { fill: 'paper', dim: done || q[kind] === undefined }));
      walk.style.opacity = done ? 0.38 : 1;
    };
    return {
      async draw(s, prev, way) {
        if (!prev) return paint(s);
        const q = l.asks[prev.at], parts = runs(l, reach(l, q, way)), up = books.h / 2, seen = [], pace = 620 / parts.length; K.sfx('whoosh');
        walker.append(K.person(l.who[prev.at], 0, 0, 34)); walker.at(180, 130); books.light([]);
        for (const r of parts) {
          const [x1, y] = books.spot(r[0]), [x2] = books.spot(r[r.length - 1]); seen.push(...r);
          await walker.move(x1, y - up, pace * 0.6); books.light(seen); await walker.move(x2, y - up, pace * 0.4);
        }
        await K.float(stage, 180, 108, `${trip(l, q, way)} min`); K.sfx(s.at >= l.asks.length ? 'good' : 'tap');
        return paint(s);
      },
      where: (s, a) => [{ tap: a === 'shelf' ? [180, 424] : [tx(l.kinds.indexOf(a)), 358] }],
    };
  };

  const job = {
    id: 'cards',
    facets: [
      { nudge: 'Count the books each visitor would still look at. Big groups save little.', aha: (l, s) => `${looks(l, s.have)} looks in all. With no drawers it would have been ${l.books.length * l.asks.length}.`,
        term: 'Database index', idea: 'An index is a sorted copy of one column with a pointer back to each row. A query on that column reads only its matches. A query on any other column still reads the whole table.',
        formula: 'rows read ≈ matches, not N', use: 'Rank your real queries by how often they run times the rows an index would save, then index the winners. In PostgreSQL, pg_stat_statements lists the candidates.',
        breaks: 'A page slows down as its table grows. Run EXPLAIN ANALYZE: a sequential scan that throws away most of the rows it reads points to a missing index.' },
      { nudge: (l) => (l.step === 3 ? 'A wish like 5+ takes in many numbers. Look at the exact wishes first.' : l.step === 2 ? 'A visitor who skips one detail gets no help from the ones after it.' : 'Cards wished for together should sit together. What do most visitors mention?'),
        aha: (l, s) => `Sorted by ${s.keys.map((k) => KIND[k]).join(', then ')}: ${reads(l, s.keys)} cards read instead of ${l.books.length * l.asks.length}.`,
        term: 'Composite index, leftmost prefix', idea: 'An index on (a, b, c) is sorted by a, then by b within each a, then by c. As a rule it narrows a search only through an unbroken run of columns from the left, ending at the first range.',
        formula: 'equality columns first, then the range', use: 'For WHERE tenant = ? AND created > ?, index (tenant, created). The same index also serves queries on tenant alone, so a separate one is rarely needed.',
        breaks: 'The index is used but the query still reads far too much. In EXPLAIN, see which columns are index conditions and which are only filters, then compare them with the column order.' },
      { nudge: 'Every drawer needs a card for each new book. Who would use that drawer?', aha: (l, s) => `${many(s.have.length, 'drawer')}: ${looks(l, s.have)} minutes looking, ${l.fresh * s.have.length} writing cards. All ${l.kinds.length} drawers would take ${day(l, l.kinds)}.`,
        term: 'Write cost of an index', idea: 'Every insert also writes an entry into each index on the table, and many updates do too. An index pays only when the reading it saves is more than the writing it adds.',
        formula: 'reads × rows saved > writes × entry cost', use: 'Event and log tables take far more writes than reads, so they keep one or two indexes. A product catalogue is mostly read and can afford many.',
        breaks: 'Inserts slow down as indexes pile up. In PostgreSQL, look in pg_stat_user_indexes for idx_scan = 0, check that the index does not enforce uniqueness, then drop it.' },
      { nudge: 'Every drawer costs an opening. Every label costs a little. Balance the two.', aha: (l, s) => `${many(s.rows.length, 'drawer')} deep, ${s.spent} minutes. Halving the pile every time would take ${always(l.climb, l.n, 2)}.`,
        term: 'B-tree fan-out', idea: 'Each step down a B-tree reads one page, which is slow to fetch and quick to scan. Hundreds of keys on a page keep the tree three or four levels deep, even for millions of rows.',
        formula: 'levels ≈ log N ÷ log(keys per page)', use: 'PostgreSQL uses 8 KB pages and MySQL InnoDB 16 KB. With 300 keys on a page, three levels reach 27 million rows.',
        breaks: 'Long keys, such as URLs or text ids, leave room for fewer keys on a page, so the tree is larger and can get deeper. Check key width and index size first.' },
      { nudge: 'How many separate spots would the cards send you to?', aha: (l) => { const c = l.asks.filter((q) => quick(l, q) !== 'shelf').length; return `Cards were quickest for ${many(c, 'visitor')}, the whole shelf for ${l.asks.length - c}. Scattered matches cost the most.`; },
        term: 'Selectivity', idea: 'An index sends you to the table for every match, often to a different page each time. Past some share of the table, reading it straight through is cheaper.',
        formula: 'index wins if matches × jump < table × read', use: 'Query planners estimate the share from column statistics, then choose an index scan, a bitmap scan or a sequential scan. Rows stored in index order need fewer jumps.',
        breaks: 'The planner ignores your index, or uses it and crawls. Compare estimated and actual rows in EXPLAIN ANALYZE. If they are far apart, run ANALYZE to refresh the statistics.' },
    ],
    goal: (l) => [`Pick ${many(l.room, 'drawer')} so today's visitors look through as few books as possible.`, 'Sort the cards once so every visitor reads as few as possible.',
      'Every look and every new card takes a minute. Make the day short.', `Set up drawers so any one of ${l.n} cards is found fast.`, 'Serve each visitor the quick way: a card drawer or the whole shelf.'][l.facet],

    make(rng, f, step) {
      for (;;) {
        const l = { facet: f, step };
        if (f === 3) {
          l.n = [rng.int(12, 20), rng.int(26, 48), rng.int(30, 64), rng.int(90, 140)][step]; l.climb = [rng.int(7, 9), rng.int(6, 10), rng.int(1, 3), rng.int(3, 6)][step]; l.par = deep(l.climb, l.n);
          const same = WIDE.filter((w) => always(l.climb, l.n, w) === l.par), first = WIDE.filter((w) => l.climb + Math.min(w, l.n) + deep(l.climb, Math.ceil(l.n / w)) === l.par);
          if (same.includes(2) || (step && same.includes(8)) || (step === 3 && same.length) || first.length > 2) continue;
          return l;
        }
        const n = f === 1 ? [12, 18, 18, 18][step] : [12, 16, 16, 18][step], V = [[4, 6, 7, 8], [3, 3, 4, 4], [4, 6, 7, 8], [], [4, 5, 6, 6]][f][step]; l.per = [6, 8, 8, 9][step];
        l.kinds = f === 1 ? rng.shuffle(step < 2 ? ['c', 'p', 'b'] : step === 2 ? ALL : ['c', 'p', 'b', 'n']) : f === 4 ? [['c', 'p'], ['c', 'p', 'r'], ALL, ALL][step] : rng.shuffle(ALL).slice(0, step ? 4 : 3);
        const vals = {}; [...new Set([...l.kinds, 'c', 'p'])].forEach((k) => { vals[k] = { c: f === 1 ? 3 : 5, p: f === 1 ? 4 : 6, b: 3, r: 2, n: 9 }[k]; });
        l.books = stock(rng, n, vals); if (f === 1 && step === 3) l.books.forEach((b) => { b.n = rng.int(1, 9); });
        if (f === 4 && step === 3) l.books.sort((a, b) => a.c - b.c);
        const chain = rng.shuffle(l.kinds);
        l.asks = Array.from({ length: V }, (_, i) => {
          if (f === 1 && step === 0) return wish(rng, l.books, chain.slice(0, i + 1));
          const pair = f === 1 ? rng.chance(0.7) : f === 4 ? step > 1 && rng.chance(0.5) : step > 1 && rng.chance(0.55), keys = rng.sample(l.kinds, pair ? (f === 1 && rng.chance(0.35) ? 3 : 2) : 1);
          const q = wish(rng, l.books, keys); if (q && q.n !== undefined) q.n = [rng.int(4, 6)];
          return q;
        });
        if (l.asks.includes(null) || new Set(l.asks.map((q) => JSON.stringify(q))).size < V - (f === 0 || f === 2 ? 2 : 0)) continue;
        l.who = Array.from({ length: V }, () => rng.int(0, 90));

        if (f === 0 || f === 2) {
          if (f === 0) l.room = step ? 2 : 1; else l.fresh = rng.int(step ? 7 : 5, 18);
          const all = wholeDays(l, []).sort((a, b) => day(l, a) - day(l, b)), best = all[0]; l.par = day(l, best);
          if (day(l, all[1]) < l.par + 2 || l.kinds.some((k) => l.asks.every((q) => q[k] === undefined))) continue;
          if (f === 0 && step && day(l, mentions(l).slice(0, l.room)) === l.par) continue; // the most mentioned drawers are a trap
          if (f === 0 && day(l, l.kinds.slice(0, l.room)) === l.par) continue; // nor may the first tiles on the screen be the answer
          const alone = l.kinds.slice().sort((a, b) => looks(l, [a]) - looks(l, [b]));
          if (f === 0 && step === 3 && day(l, alone.slice(0, 2)) === l.par) continue; // and so are the two best on their own
          if (f === 2 && (!best.length || best.length === l.kinds.length)) continue;
          if (f === 2 && step === 3 && day(l, l.kinds.filter((k) => day(l, [k]) < day(l, []))) === l.par) continue;
          return l;
        }
        if (f === 1) {
          const all = fullOrders(l, []).map((o) => reads(l, o)); l.par = Math.min(...all);
          if (all.filter((x) => x === l.par).length > (l.kinds.length === 3 ? 1 : 2) || l.asks.some((q) => l.kinds.every((k) => q[k] === undefined))) continue;
          if (reads(l, l.kinds) === l.par) continue; // tapping from left to right must not be enough
          if (step && reads(l, variety(l)) === l.par) continue; // the detail with the most different values first is a trap
          if (step > 1 && reads(l, mentions(l)) === l.par) continue;
          if (step === 3 && l.asks.filter((q) => q.n !== undefined).length < 2) continue;
          return l;
        }
        const costs = l.asks.map((q) => ways(l, q).map((w) => trip(l, q, w)).sort((a, b) => a - b)), walks = l.asks.filter((q) => quick(l, q) === 'shelf').length;
        l.par = sum(costs.map((c) => c[0]));
        if (costs.some((c) => c[1] - c[0] < 2) || walks < (step === 1 || step === 2 ? 2 : 1) || walks > V - 2) continue;
        if (step && sum(l.asks.map((q) => trip(l, q, ways(l, q)[0]))) === l.par) continue;
        if (step === 3 && !l.asks.some((q) => q.c !== undefined && quick(l, q) === 'c' && reach(l, q, 'c').length >= 6)) continue;
        return l;
      }
    },
    init: (l) => [{ have: [], open: false }, { keys: [] }, { have: [], open: false }, { n: l.n, rows: [], spent: 0 }, { at: 0, spent: 0, waste: 0 }][l.facet],

    // An action is a drawer to build, a detail to sort by, a drawer width, or the way to serve the next visitor.
    act(l, s, a) {
      const f = l.facet;
      if (f === 0 || f === 2) {
        if (s.open) return s; if (a === 'open') return f === 2 ? { ...s, open: true } : s;
        if (!l.kinds.includes(a) || s.have.includes(a)) return s;
        const have = [...s.have, a]; return { have, open: f === 0 && have.length === l.room };
      }
      if (f === 1) {
        if (!l.kinds.includes(a) || s.keys.includes(a)) return s;
        const keys = [...s.keys, a], rest = l.kinds.filter((k) => !keys.includes(k)); return { keys: rest.length === 1 ? [...keys, rest[0]] : keys };
      }
      if (f === 3) return s.n <= 1 || !WIDE.includes(a) ? s : { n: Math.ceil(s.n / a), rows: [...s.rows, { w: a, n: s.n }], spent: s.spent + l.climb + Math.min(a, s.n) };
      const q = l.asks[s.at]; if (!q || !ways(l, q).includes(a)) return s;
      return { at: s.at + 1, spent: s.spent + trip(l, q, a), waste: s.waste + trip(l, q, a) - trip(l, q, quick(l, q)) };
    },
    status(l, s) {
      const f = l.facet, coins = (best) => (best <= l.par ? 3 : best <= l.par * 1.14 + 1 ? 2 : 1);
      if (f === 0 || f === 2) { const best = s.open ? day(l, s.have) : Math.min(...wholeDays(l, s.have).map((h) => day(l, h))); return { over: s.open, won: s.open, tips: coins(best), text: s.open ? `${day(l, s.have)} ${f ? 'min' : 'looks'}, best is ${l.par}` : `Best is ${l.par} ${f ? 'min' : 'looks'}` }; }
      if (f === 1) { const over = s.keys.length === l.kinds.length; return { over, won: over, tips: coins(over ? reads(l, s.keys) : Math.min(...fullOrders(l, s.keys).map((o) => reads(l, o)))), text: `${reads(l, s.keys)} cards read, best is ${l.par}` }; }
      if (f === 3) return { over: s.n <= 1, won: s.n <= 1, tips: coins(s.spent + deep(l.climb, s.n)), text: `${s.spent} min, best is ${l.par}` };
      const over = s.at >= l.asks.length; return { over, won: over, tips: coins(l.par + s.waste), text: `${s.spent} min, best is ${l.par}` };
    },
    solve(l, s = this.init(l)) {
      const f = l.facet;
      if (this.status(l, s).tips < 3) return null;
      if (f === 0 || f === 2) { if (s.open) return []; const goal = wholeDays(l, s.have).find((h) => day(l, h) === l.par); return [...goal.slice(s.have.length), ...(f === 2 ? ['open'] : [])]; }
      if (f === 1) { if (s.keys.length === l.kinds.length) return []; return fullOrders(l, s.keys).find((o) => reads(l, o) === l.par).slice(s.keys.length, -1); }
      if (f === 3) { const moves = []; let n = s.n; while (n > 1) { const w = WIDE.find((x) => l.climb + Math.min(x, n) + deep(l.climb, Math.ceil(n / x)) === deep(l.climb, n)); moves.push(w); n = Math.ceil(n / w); } return moves; }
      return l.asks.slice(s.at).map((q) => quick(l, q));
    },
    // The obvious ways: what most people mention, the most varied detail first, every drawer, halving, and always the cards.
    naive(l) {
      const f = l.facet;
      if (f === 0) return mentions(l).slice(0, l.room);
      if (f === 1) return variety(l).slice(0, -1);
      if (f === 2) return [...l.kinds, 'open'];
      if (f === 3) { const moves = []; for (let n = l.n; n > 1; n = Math.ceil(n / 2)) moves.push(2); return moves; }
      return l.asks.map((q) => ways(l, q)[0]);
    },
    view: (K, stage, l, act) => [hall, sorter, hall, nest, serve][l.facet](K, stage, l, act),
  };
  ODD.job(job);
}
})();
(() => {
// Guest Lists: matching, combining and thinning lists of people. What you carry is what you pay for.
{
  const { ODD } = globalThis;
  const sum = (a) => a.reduce((x, y) => x + y, 0), many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const drop = (l, s, job) => { const moves = []; while (!job.status(l, s).over) { const a = job.easy(l, s); moves.push(a); s = job.act(l, s, a); } return moves; };

  // ---- 1. two or three lists in number order, one finger on each -----------------------------------
  const under = (l, at) => at.map((i, k) => l.lists[k][i]);
  const settle = (l, at) => { let hits = []; while (at.every((i, k) => i < l.lists[k].length) && under(l, at).every((v, _, a) => v === a[0])) { hits = [...hits, l.lists[0][at[0]]]; at = at.map((i) => i + 1); } return { at, hits }; };
  const ended = (l, at) => { const v = under(l, at), top = Math.max(...v); return at.some((i, k) => i >= l.lists[k].length || (i === l.lists[k].length - 1 && v[k] < top)); };
  const slides = (l, at) => at.flatMap((i, k) => l.lists[k].map((_, j) => j).filter((j) => j === i + 1 || (l.tabs && j > i && j % l.tabs === 0)).map((j) => [k, j]));
  const ahead = (l, at, k) => Math.max(...under(l, at).filter((_, j) => j !== k)); // the furthest of the other fingers
  // Guests that a slide passes before anyone knows whether they are on the other list.
  const missed = (l, at, k, to) => { const v = l.lists[k], cap = ahead(l, at, k), out = v[at[k]] < cap ? [] : [at[k]]; if (v[to] > cap) for (let j = at[k] + 1; j < to; j++) out.push(j); return out; };
  const rest = (l, at, seen = {}) => (ended(l, at) ? 0 : (seen[at] ??= 1 + Math.min(...slides(l, at).filter(([k, j]) => !missed(l, at, k, j).length).map(([k, j]) => rest(l, settle(l, at.map((i, x) => (x === k ? j : i))).at, seen)))));
  // The finger furthest behind goes as far as it safely can.
  const lead = (l, at) => { const v = under(l, at), k = v.indexOf(Math.min(...v)); return slides(l, at).filter(([x, j]) => x === k && !missed(l, at, x, j).length).pop(); };

  // ---- 2. lists that grow or shrink the pile in hand ------------------------------------------------
  const GROW = [['parcel', 'their gifts', 'box', 'big gifts'], ['cake', 'their cakes', 'bulb', 'with candles'], ['radio', 'their songs', 'bell', 'slow songs']];
  const KEEP = [['flower', 'sent flowers'], ['ticket', 'has a ticket'], ['coat', 'left a coat'], ['key', 'has a room']];
  const pileOf = (l, done) => done.reduce((n, i) => (n * l.ops[i].by) / l.ops[i].of, l.n);
  const free = (l, done) => l.ops.map((_, i) => i).filter((i) => !done.includes(i) && (l.ops[i].after === null || done.includes(l.ops[i].after)));
  const carry = (l, done, pick = Math.min, seen = {}) => { const key = done.slice().sort().join(); return done.length === l.ops.length ? 0 : (seen[key] ??= pick(...free(l, done).map((i) => pileOf(l, [...done, i]) + carry(l, [...done, i], pick, seen)))); };

  // ---- 3. pigeonholes ----------------------------------------------------------------------------------
  const left3 = (l, s) => l.lists.map((_, i) => i).filter((i) => !s.done.includes(i) && !s.rack.includes(i));
  const size3 = (l, set) => sum(set.map((i) => l.lists[i]));
  const best3 = (l, s) => {
    const left = left3(l, s); if (!left.length && !s.rack.length) return 0;
    if (s.all) return size3(l, left);
    let least = !s.rack.length && l.main <= l.room ? 2 * l.main + size3(l, left) : Infinity;
    for (let m = 0; m < 1 << left.length; m++) {
      const add = left.filter((_, j) => (m >> j) & 1), rack = [...s.rack, ...add]; if (!rack.length || size3(l, rack) > l.room) continue;
      least = Math.min(least, 2 * size3(l, add) + l.main + best3(l, { done: [...s.done, ...rack], rack: [], all: false }));
    }
    return least;
  };

  // ---- 4. cross off, then introduce --------------------------------------------------------------------
  const stay = (l, side, done) => l[side].filter((p) => !p.has.some((r) => done.includes(r)));
  const price4 = (l, done, a) => { const g = stay(l, 'guests', done).length, h = stay(l, 'hosts', done).length; return a === 'meet' ? g * h : l.rules[a].mins * (done.includes('meet') ? g * h : l.rules[a].side === 'guests' ? g : h); };
  const open4 = (l, done) => [...l.rules.map((_, i) => i), 'meet'].filter((a) => !done.includes(a));
  const best4 = (l, done, seen = {}) => { const todo = open4(l, done); return todo.length ? (seen[todo] ??= Math.min(...todo.map((a) => price4(l, done, a) + best4(l, [...done, a], seen)))) : 0; };

  // ---- 5. trips with a basket --------------------------------------------------------------------------
  const wants = (l, s, i) => l.guests[i].want[s.at[i]];
  // Longest string of wishes first. Two guests who want the same thing share one.
  const least5 = (l, at) => {
    const items = new Set(); let todo = [];
    l.guests.forEach((g, i) => { const n = g.want.length - at[i]; if (n === 1) items.add(g.want[at[i]]); else if (n > 1) todo.push(n); });
    todo.push(...[...items].map(() => 1)); let trips = 0;
    while (todo.length) { todo.sort((a, b) => b - a); todo = todo.map((n, i) => (i < l.room ? n - 1 : n)).filter((n) => n > 0); trips++; }
    return trips;
  };

  // ==== the boards =======================================================================================
  const fingers = (K, stage, l, act) => {
    const three = l.lists.length === 3, cx = three ? [66, 180, 294] : [96, 264], w = three ? 106 : 152, n = Math.max(...l.lists.map((v) => v.length)), ph = Math.min(80, 410 / n), y = (j) => 40 + ph * (j + 0.5);
    cx.forEach((x, k) => stage.append(K.text(x, 22, ['Party list', 'Dinner list', 'Boat list'][k], { size: 17, fill: 'soft' })));
    const cards = l.lists.map((v, k) => v.map((num, j) => { const t = K.tile({ x: cx[k], y: y(j), w, h: ph - 9, r: 10 }); stage.append(K.tap(t, () => act(`${k}-${j}`), `Slide list ${k + 1} to card ${j + 1}`)); return t; }));
    const paint = (s) => l.lists.forEach((v, k) => v.forEach((num, j) => {
      const t = cards[k][j], hit = s.hits.includes(num) && j < s.at[k], odd = s.odd.includes(`${k}-${j}`), here = j === s.at[k], past = j < s.at[k], shown = s.shown.includes(`${k}-${j}`) || (l.tabs && j % l.tabs === 0), next = !s.over && j === s.at[k] + 1;
      t.set({ fill: hit ? 'sage' : odd ? 'rose' : here ? 'butter' : shown ? 'paper' : 'lilac', mark: here ? 'pick' : undefined, dim: past && !hit && !odd });
      const f = t.firstChild, z = Math.min(ph - 13, 50);
      if (shown || hit) f.append(K.person(num, -w * 0.24, 1, z), K.text(w * 0.2, 0, num, { size: 21, weight: 700, fill: 'on' }));
      else if (odd) f.append(K.text(0, 0, 'not checked', { size: 15, fill: 'on', w: w - 10, lines: 1 }));
      else if (next) f.append(K.path('M-11-6L0 6 11-6', 'none', { stroke: 'on', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      else f.append(K.rect(-w * 0.36, -3, w * 0.72, 5, 'lilac-d', 2.5));
    }));
    return {
      async draw(s, prev, a) {
        paint(s); if (!prev) return;
        const [k, j] = a.split('-').map(Number), hit = s.hits.length > prev.hits.length; K.sfx(s.odd.length > prev.odd.length ? 'no' : hit ? 'good' : 'tap');
        if (hit) { s.hits.slice(prev.hits.length).forEach((num) => l.lists.forEach((v, x) => cards[x][v.indexOf(num)].pop(300))); await K.wait(320); } else if (s.odd.length > prev.odd.length) await cards[k][Number(s.odd[s.odd.length - 1].split('-')[1])].shake(); else await cards[k][j].pop(200);
      },
      where: (s, a) => { const [k, j] = a.split('-').map(Number); return [{ tap: [cx[k], y(j)] }]; },
    };
  };

  const slip = (K, x, y, w, h, fill, more) => K.rect(x - w / 2, y - h / 2, w, h, fill, Math.min(3, h / 4), more);
  const heap = (K, stage, l, act) => {
    const n = l.ops.length, cols = n <= 4 ? 2 : 3, rows = Math.ceil(n / cols), cw = 340 / cols, ch = 266 / rows, most = l.most;
    const spot = (i) => { const r = Math.floor(i / cols), c = Math.min(cols, n - r * cols); return [180 + ((i % cols) - (c - 1) / 2) * cw, 188 + ch * (r + 0.5)]; };
    stage.append(K.rect(10, 12, 220, 164, 'well', 16), K.rect(240, 12, 110, 164, 'well', 16), K.text(295, 27, 'carried', { size: 14, fill: 'soft' }));
    const pile = K.g(120, 84), bars = K.g(), label = K.g(120, 160); stage.append(pile, bars, label);
    const tiles = l.ops.map((o, i) => { const [x, y] = spot(i), t = K.tile({ x, y, w: cw - 10, h: ch - 12, r: 14 }); stage.append(K.tap(t, () => act(i), o.name)); return t; });
    const paint = (s) => {
      const size = pileOf(l, s.done); K.clear(pile); K.clear(label); K.clear(bars);
      let c = 1, z = 0; for (let k = 1; k <= size; k++) { const t = Math.min(204 / k, 122 / Math.ceil(size / k) / 1.25, 26); if (t > z + 0.01) { z = t; c = k; } }
      const r = Math.ceil(size / c);
      for (let i = 0; i < size; i++) { const x = ((i % c) - (c - 1) / 2) * z, y = (Math.floor(i / c) - (r - 1) / 2) * z * 1.25; pile.append(slip(K, x, y, z - 2, z * 1.25 - 2, 'butter')); if (z > 12) pile.append(K.circle(x, y - z * 0.18, z * 0.19, 'butter-d'), K.rect(x - z * 0.28, y + z * 0.18, z * 0.56, z * 0.16, 'butter-d', z * 0.08)); }
      label.append(K.text(0, 0, `${size} in hand`, { size: 16, weight: 700 }));
      const bw = 98 / n;
      l.ops.forEach((_, i) => { const v = i < s.done.length ? pileOf(l, s.done.slice(0, i + 1)) : 0, h = Math.max(4, (v / most) * 118), x = 246 + bw * (i + 0.5); if (!v) return bars.append(K.rect(x - bw / 2 + 2, 164, bw - 4, 5, 'line', 2)); return bars.append(K.rect(x - bw / 2 + 2, 168 - h, bw - 4, h, v > l.n ? 'rose' : 'sage', 4), K.text(x, 168 - h - 10, v, { size: 14, fill: 'ink' })); });
      l.ops.forEach((o, i) => {
        const used = s.done.includes(i), locked = !used && o.after !== null && !s.done.includes(o.after), t = tiles[i], f = (t.set({ fill: used ? 'sage' : 'paper', dim: used || locked }), t.firstChild), h = ch - 12;
        f.append(K.art(o.art, 0, -h * 0.27, Math.min(48, h * 0.4)));
        if (locked) f.append(K.art('lock', cw * 0.5 - 24, -h / 2 + 20, 26));
        // One card becomes several, or only one card out of several stays.
        const u = o.by > 1 ? o.by + 2.4 : o.of, x0 = -(u * 13) / 2 + 6.5, y0 = h * 0.08;
        if (o.by > 1) { f.append(slip(K, x0, y0, 10, 14, 'butter-d'), K.path(`M${x0 + 11} ${y0}h11m-5-5 5 5-5 5`, 'none', { stroke: 'on', 'stroke-width': 2.2 })); for (let k = 0; k < o.by; k++) f.append(slip(K, x0 + 13 * (k + 2.4), y0, 10, 14, 'butter-d')); }
        else for (let k = 0; k < o.of; k++) f.append(slip(K, x0 + 13 * k, y0, 10, 14, k ? 'none' : 'butter-d', { stroke: k ? 'soft' : 'none', 'stroke-width': 1.4, 'stroke-dasharray': k ? '2 2' : null }));
        f.append(K.text(0, h * 0.33, o.name, { size: 16, fill: 'on', w: cw - 18, lines: 1 }));
      });
    };
    return {
      async draw(s, prev, i) { if (!prev) return paint(s); K.sfx(l.ops[i].by > 1 ? 'soft' : 'place'); tiles[i].pop(200); await pile.fade(0.2, 130); paint(s); pile.fade(1, 160); await pile.pop(300); return undefined; },
      where: (s, i) => [{ tap: spot(i) }],
    };
  };

  const INK = ['rose', 'sage', 'butter', 'lilac', 'peach'];
  const holes = (K, stage, l, act) => {
    const n = l.lists.length, half = Math.ceil(l.main / 2), pw = Math.min(64, 324 / half), hc = Math.ceil(l.room / 2), hr = 2, hs = Math.min(320 / hc, 112 / hr, 56);
    const crowd = K.tile({ x: 180, y: 58, w: 340, h: 92, fill: 'sky', r: 16 }); stage.append(K.tap(crowd, () => act('long'), 'Put the long list in the pigeonholes'));
    const folk = Array.from({ length: l.main }, (_, i) => K.person(l.who + i * 5, ((i % half) - ((i < half ? half : l.main - half) - 1) / 2) * pw, i < half ? -19 : 23, 38)); crowd.append(...folk);
    stage.append(K.text(180, 122, 'Filling a hole 2 min, walking past 1 min each', { size: 15, fill: 'soft' }));
    const fx = 180 - (hc * hs) / 2, fy = 198 - (hr * hs) / 2, at = (i) => [fx + ((i % hc) + 0.5 + (i < hc ? 0 : hc - l.room / 2)) * hs, fy + (Math.floor(i / hc) + 0.5) * hs];
    stage.append(K.rect(fx - 6, fy - 6, hc * hs + 12, hr * hs + 12, 'peach-d', 10)); for (let i = 0; i < l.room; i++) { const [x, y] = at(i); stage.append(K.rect(x - hs / 2 + 2, y - hs / 2 + 2, hs - 4, hs - 4, 'stage', 6)); }
    const inside = K.g(); stage.append(inside);
    const tw = Math.min(110, 340 / n - 6), tx = (i) => 180 + (i - (n - 1) / 2) * (tw + 6);
    const tiles = l.lists.map((size, i) => { const t = K.tile({ x: tx(i), y: 330, w: tw, h: 116, r: 14 }); stage.append(K.tap(t, () => act(i), `Put away the list of ${size}`)); return t; });
    const btn = K.btn({ x: 180, y: 424, w: 170, h: 48, label: 'Walk past', on: () => act('walk') }); stage.append(btn);
    const paint = (s, warm) => {
      K.clear(inside); let c = 0;
      if (s.all) for (let i = 0; i < l.main; i++) { const [x, y] = at(i); inside.append(K.rect(x - hs * 0.36, y - hs * 0.36, hs * 0.72, hs * 0.72, 'sky', 4), K.person(l.who + i * 5, x, y, hs * 0.66)); }
      else s.rack.forEach((i) => { for (let k = 0; k < l.lists[i]; k++) { const [x, y] = at(c++); inside.append(K.rect(x - hs * 0.34, y - hs * 0.34, hs * 0.68, hs * 0.68, warm ? 'good' : INK[i], 4), K.rect(x - hs * 0.2, y - 2, hs * 0.4, 4, 'on', 2)); } });
      crowd.set({ dim: s.all }); crowd.style.opacity = s.all ? 0.3 : 1;
      l.lists.forEach((size, i) => {
        const done = s.done.includes(i), away = s.rack.includes(i), t = tiles[i], f = (t.set({ fill: done ? 'sage' : 'paper', dim: away, mark: done ? 'good' : undefined }), t.firstChild);
        for (let k = 0; k < size; k++) f.append(slip(K, ((k % 3) - (Math.min(3, size - Math.floor(k / 3) * 3) - 1) / 2) * 18, -40 + Math.floor(k / 3) * 23 + (size <= 3 ? 14 : 4), 15, 20, `${INK[i]}-d`));
        f.append(K.text(0, 41, done ? 'done' : size, { size: done ? 16 : 20, weight: 700, fill: 'on' }));
      });
      btn.style.opacity = s.rack.length || s.all ? 1 : 0.45;
    };
    return {
      async draw(s, prev, a) {
        if (!prev) return paint(s);
        if (a === 'walk') {
          K.sfx('whoosh');
          if (prev.all) { await inside.pop(420); } else { crowd.parentNode.append(crowd); await crowd.move(180, 170, 330); paint(prev, true); await crowd.move(180, 58, 280); }
          K.sfx('good'); return paint(s);
        }
        K.sfx('place'); paint(s); return inside.pop(280);
      },
      where: (s, a) => [{ tap: a === 'walk' ? [180, 424] : a === 'long' ? [180, 58] : [tx(a), 330] }],
    };
  };

  // Guests down the side, hosts across the top, one square for every introduction still to be made.
  const meet = (K, stage, l, act) => {
    const G = l.guests.length, H = l.hosts.length, rh = Math.min(48, 254 / G), cw = 236 / H, x = (j) => 112 + cw * (j + 0.5), y = (i) => 70 + rh * (i + 0.5), z = Math.min(rh - 2, 38), n = l.rules.length;
    const faces = { guests: l.guests.map((p, i) => { const g = K.g(0, y(i), K.rect(10, -rh / 2 + 1.5, 94, rh - 3, 'sky', 8), K.person(p.who, 28, 1, z)); p.has.forEach((r, k) => g.append(K.circle(55 + k * 20, 0, 10, 'paper'), K.art(l.rules[r].art, 55 + k * 20, 0, 16))); stage.append(g); return g; }),
      hosts: l.hosts.map((p, j) => { const g = K.g(x(j), 38, K.rect(-cw / 2 + 1.5, -28, cw - 3, 56, 'lilac', 8), K.person(p.who, 0, -9, 34)); p.has.forEach((r, k) => g.append(K.circle((k - (p.has.length - 1) / 2) * 21, 17, 10, 'paper'), K.art(l.rules[r].art, (k - (p.has.length - 1) / 2) * 21, 17, 16))); stage.append(g); return g; }) };
    const cells = l.guests.map((_, i) => l.hosts.map((__, j) => { const g = K.g(x(j), y(i)); stage.append(g); return g; }));
    const tw = Math.min(100, 340 / n - 6), tx = (i) => 180 + (i - (n - 1) / 2) * (tw + 6);
    const tiles = l.rules.map((r, i) => { const t = K.tile({ x: tx(i), y: 363, w: tw, h: 66 }); stage.append(K.tap(t, () => act(i), `Cross off ${r.side} with a ${r.art}, ${r.mins} minutes each`)); return t; });
    stage.append(K.text(57, 38, 'Each square takes 1 min', { size: 14, fill: 'soft', w: 88 })); const btn = K.btn({ x: 180, y: 427, w: 190, h: 44, label: 'Introduce everyone', on: () => act('meet'), size: 17 }); stage.append(btn);
    const paint = (s) => {
      const met = s.done.includes('meet'), inn = { guests: stay(l, 'guests', s.done), hosts: stay(l, 'hosts', s.done) };
      for (const side of ['guests', 'hosts']) l[side].forEach((p, i) => { faces[side][i].style.opacity = inn[side].includes(p) ? 1 : 0.16; });
      l.guests.forEach((p, i) => l.hosts.forEach((q, j) => { const c = cells[i][j]; K.clear(c); if (inn.guests.includes(p) && inn.hosts.includes(q)) c.append(K.rect(-cw / 2 + 2, -rh / 2 + 2, cw - 4, rh - 4, met ? 'butter' : 'well', 6), ...(met ? [K.circle(-4, 0, 5, 'butter-d'), K.circle(5, 0, 5, 'paper')] : [])); }));
      l.rules.forEach((r, i) => {
        const used = s.done.includes(i), f = (tiles[i].set({ fill: used ? 'sage' : r.side === 'guests' ? 'sky' : 'lilac', dim: used }), tiles[i].firstChild);
        f.append(K.circle(0, -14, 17, 'paper'), K.art(r.art, 0, -14, 26), K.line(-14, -1, 14, -27, 'bad', 3.4), K.text(0, 18, `${r.mins} min each`, { size: tw > 80 ? 15 : 13, fill: 'on', w: tw - 8, lines: 2 }));
      });
      btn.style.opacity = met ? 0.38 : 1;
    };
    return {
      async draw(s, prev, a) {
        if (!prev) return paint(s);
        const cost = price4(l, prev.done, a); K.sfx(a === 'meet' ? 'good' : 'whoosh'); if (a !== 'meet') tiles[a].pop(200);
        paint(s); if (a === 'meet') cells.flat().forEach((c) => c.pop(300));
        await K.float(stage, 230, 210, `${cost} min`); await K.wait(160); return undefined;
      },
      where: (s, a) => [{ tap: a === 'meet' ? [180, 427] : [tx(a), 363] }],
    };
  };

  const fetch = (K, stage, l, act) => {
    const n = l.guests.length, cols = n <= 4 ? 2 : n <= 6 ? 3 : 4, rows = Math.ceil(n / cols), cw = 340 / cols, ch = 244 / rows, bx = (i) => 180 + (i - (l.room - 1) / 2) * 58;
    const spot = (i) => { const r = Math.floor(i / cols), c = Math.min(cols, n - r * cols); return [180 + ((i % cols) - (c - 1) / 2) * cw, 12 + ch * (r + 0.5)]; };
    const cells = l.guests.map((g, i) => { const [x, y] = spot(i), t = K.tile({ x, y, w: cw - 8, h: ch - 10, r: 14 }); stage.append(K.tap(t, () => act(i), `Guest ${i + 1}`)); return t; });
    stage.append(K.line(34, 320, 326, 320, 'line', 6), K.art('house', 34, 298, 42), K.art('shop', 326, 298, 44));
    const steps = K.g(), porter = K.g(80, 298), load = K.g(); porter.append(K.person(l.who, 0, 0, 40)); stage.append(steps, porter);
    stage.append(K.rect(180 - l.room * 29 - 8, 332, l.room * 58 + 16, 62, 'peach', 16)); for (let i = 0; i < l.room; i++) stage.append(K.rect(bx(i) - 25, 338, 50, 50, 'peach-d', 10)); stage.append(load);
    const btn = K.btn({ x: 180, y: 426, w: 170, h: 46, label: 'Fetch these', on: () => act('go') }); stage.append(btn);
    const paint = (s) => {
      l.guests.forEach((g, i) => {
        const item = wants(l, s, i), later = g.want.length - s.at[i] - 1, taken = item && s.basket.includes(item), t = cells[i], small = cols > 2, f = (t.set({ fill: !item ? 'sage' : taken ? 'butter' : 'paper', mark: taken ? 'pick' : undefined }), t.firstChild);
        f.append(K.person(g.who, small ? -cw * 0.2 : -34, -ch * 0.12, small ? 44 : 62));
        if (item) f.append(K.art(item, small ? cw * 0.2 : 34, -ch * 0.12, small ? 38 : 54)); else f.append(K.path(`M${(small ? cw * 0.2 : 34) - 11} ${-ch * 0.12}l8 9 15-18`, 'none', { stroke: 'on', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
        const word = !item ? 'all set' : later ? 'then' : 'just this', y = ch * 0.27;
        f.append(K.text(later > 0 ? -12 * later - 3 : 0, y, word, { size: 15, weight: 500, fill: 'on' }));
        for (let k = 0; k < later; k++) { const x = 14 + k * 25 - (later > 1 ? 6 : 0); f.append(K.rect(x - 11, y - 11, 22, 22, 'lilac', 6), K.text(x, y, '?', { size: 15, weight: 700, fill: 'on' })); }
      });
      K.clear(load); s.basket.forEach((item, i) => load.append(K.art(item, bx(i), 363, 40)));
      K.clear(steps); for (let i = 0; i < s.trips; i++) steps.append(K.art('shoe', 118 + (i % 7) * 22, i < 7 ? 304 : 280, 19));
      btn.style.opacity = s.basket.length ? 1 : 0.45;
    };
    return {
      async draw(s, prev, a) {
        if (!prev) return paint(s);
        if (a !== 'go') { K.sfx('place'); return paint(s); }
        K.sfx('whoosh'); await porter.move(280, 298, 300); porter.append(K.art('basket', 14, 12, 22)); await porter.move(80, 298, 300); porter.lastChild.remove();
        K.sfx('good'); paint(s); prev.at.forEach((p, i) => { if (s.at[i] > p) cells[i].pop(240); }); return K.wait(240);
      },
      where: (s, a) => [{ tap: a === 'go' ? [180, 426] : spot(a) }],
    };
  };

  const ITEMS = ['coat', 'cup', 'cake', 'umbrella', 'bread', 'flower', 'shoe', 'book', 'sandwich', 'radio', 'camera', 'bag', 'plate', 'jar', 'bell'];
  const job = {
    id: 'guests',
    facets: [
      { nudge: (l) => (l.tabs ? 'Open cards let you jump. Never jump past the number you are looking for.' : 'Which finger is behind? That number cannot turn up later on the other side.'),
        aha: (l, s) => `${many(s.hits.length, 'shared guest')} in ${s.moves} moves. Neither finger ever had to go back up.`.replace('Neither', l.lists.length > 2 ? 'No' : 'Neither'),
        term: 'Merge join', idea: 'Keep both inputs sorted by the join key and walk them together. The smaller key cannot appear later on the other side, so its side can safely move on.',
        formula: 'm + n steps, not m × n', use: 'Databases pick it when both sides already arrive sorted, often from an index. Search engines intersect the lists for two words this way, with skip pointers to jump ahead.',
        breaks: 'Matches go missing when the two sides are sorted by different rules, such as text order against number order. Check the sort order and collation of both inputs first.' },
      { nudge: (l) => (l.step > 1 ? 'A growing list can open the way to one that shrinks the pile.' : 'A small pile now makes every later step lighter.'),
        aha: (l, s) => `You carried ${sum(s.done.map((_, i) => pileOf(l, s.done.slice(0, i + 1))))} cards in all. The worst order would have carried ${carry(l, [], Math.max)}.`,
        term: 'Join order', idea: 'Each join can shrink or multiply the rows in hand, and every later step pays for them. Inner joins give the same result in any order, so keep the rows in between few.',
        formula: 'cost ≈ Σ rows after each join', use: 'Query planners compare join orders using estimated row counts. The same thinking helps when your own code chains lookups and filters.',
        breaks: 'A fast query turns very slow after the data changes. In EXPLAIN ANALYZE, find the lowest join where actual rows far exceed the estimate. Stale statistics are a common cause.' },
      { nudge: (l) => (l.step > 1 ? 'Every walk is long. Which lists fill the pigeonholes together?' : 'Who should sit in the holes, and who should walk past?'),
        aha: (l, s) => `${many(s.walks, 'walk')}, ${s.spent} minutes. One small list at a time would take ${2 * sum(l.lists) + l.lists.length * l.main}.`,
        term: 'Hash join', idea: 'Put the smaller input into a hash table, then read the larger one once and look each row up. Several small tables can share that single pass if they all fit in memory.',
        formula: 'm + n steps, memory ∝ smaller side', use: 'A common plan for large joins on equal keys. In code it is a Map built from one array, then one pass over the other instead of a nested loop.',
        breaks: 'It slows sharply when the hash table does not fit in memory. In PostgreSQL, EXPLAIN ANALYZE shows Batches above 1. Check the row estimate first, then work_mem.' },
      { nudge: (l) => (l.step === 3 ? 'Weigh how many a check removes against how long it takes.' : 'Every person crossed off early takes a whole line of squares with them.'),
        aha: (l, s) => `${s.spent} minutes. Introducing everyone first would have taken at least ${price4(l, [], 'meet') + best4(l, ['meet'])}.`,
        term: 'Predicate pushdown', idea: 'A filter that needs only one table can run before the join. A row it removes is never compared, carried or checked again. Cheap filters that remove many rows go first.',
        formula: 'rank = share removed ÷ cost per row', use: 'Planners do this for you on inner joins. You do it by hand when you let an API filter, instead of fetching everything and filtering in the app.',
        breaks: 'With a LEFT JOIN, moving a condition on the right table from ON to WHERE changes the answer: unmatched rows vanish. When rows go missing, check where the condition sits.' },
      { nudge: (l) => (l.step > 1 ? 'Some wishes hide another behind them. Start those early.' : 'The basket has room for more than one thing.'),
        aha: (l, s) => `${many(s.trips, 'trip')}. One for every wish would have been ${sum(l.guests.map((g) => g.want.length))}.`,
        term: 'N + 1 queries', idea: 'Fetching a list and then running one query for each item makes 1 + N round trips. Collect the ids, drop repeats and ask once. Lookups that depend on each other need one round per level.',
        formula: '1 + N round trips become 2', use: 'ORM eager loading, DataLoader in GraphQL and WHERE id IN (...) all do this. Batches have limits: PostgreSQL allows at most 65,535 parameters in one statement.',
        breaks: 'A page is fast with ten rows and slow with a thousand, though each query is quick. Count queries per request: if the count grows with the rows, this is it.' },
    ],
    goal: (l) => [`Find who is on ${l.lists?.length === 3 ? 'all three' : 'both'} lists. Slide a finger down, in few moves.`, 'Add every list. Carry as few cards as you can.', 'Check the long list against every small one, in few minutes.',
      'Use every sign to cross people off. Introduce the rest. Be quick.', 'Fetch what everyone wants in as few trips as possible.'][l.facet],

    make(rng, f, step) {
      for (;;) {
        const l = { facet: f, step };
        if (f === 0) {
          const sizes = [[5, 5], [8, 7], [9, 9], [8, 8, 8]][step], span = step ? 64 : 30, both = step ? rng.int(2, 3) : 2; l.tabs = step > 1 ? 3 : 0;
          const pool = rng.shuffle(Array.from({ length: span }, (_, i) => i + 1)), shared = pool.splice(0, both), lump = sizes.map(() => rng.int(1, span - 22));
          l.lists = sizes.map((n, k) => {
            const own = []; // later levels bunch each list's own numbers, so there is something to jump over
            while (own.length < n - both) { const at = pool.findIndex((v) => step < 2 || (v >= lump[k] && v < lump[k] + 22) || rng.chance(0.12)); own.push(...pool.splice(Math.max(0, at), 1)); }
            return [...shared, ...own].sort((a, b) => a - b);
          });
          if (step === 3) { const a = l.lists[0].find((v) => !shared.includes(v)), b = l.lists[1].findIndex((v) => !shared.includes(v)); l.lists[1][b] = a; l.lists[1].sort((x, y) => x - y); } // someone on two lists out of three
          const at = l.lists.map(() => 0), plain = { ...l, tabs: 0 }; if (new Set(under(l, at)).size < l.lists.length || ended(l, at)) continue;
          l.par = rest(l, at);
          let n = 0, now = at; while (!ended(l, now)) { const [k, j] = lead(l, now); now = settle(l, now.map((i, x) => (x === k ? j : i))).at; n++; }
          if (n !== l.par || l.par < [5, 8, 6, 7][step] || l.par > 14 || (step > 1 && rest(plain, at) < l.par + 3)) continue;
          if (l.lists.some((v) => now[l.lists.indexOf(v)] < v.length - 3)) continue;
          return l;
        }
        if (f === 1) {
          const grow = rng.sample(GROW, step ? 2 : 1), by = rng.shuffle([2, 3]), keep = rng.sample(KEEP, step === 3 ? 1 : 2), of = rng.shuffle([2, 3]);
          const ops = [...grow.map((g, i) => ({ art: g[0], name: g[1], by: by[i], of: 1, after: null })), ...keep.map((k, i) => ({ art: k[0], name: k[1], by: 1, of: of[i], after: null }))];
          if (step > 1) ops.push({ art: grow[0][2], name: grow[0][3], by: 1, of: rng.pick([4, 6]), after: 0 });
          if (step === 3) ops.push({ art: grow[1][2], name: grow[1][3], by: 1, of: rng.pick([2, 4]), after: 1 });
          const order = rng.shuffle(ops.map((_, i) => i)); l.ops = order.map((i) => ({ ...ops[i], after: ops[i].after === null ? null : order.indexOf(ops[i].after) })); l.n = [12, 12, 24, 24][step];
          const sizes = [], walk = (done) => { sizes.push(pileOf(l, done)); free(l, done).forEach((i) => walk([...done, i])); }; walk([]);
          if (sizes.some((x) => x % 1 || x > 150)) continue;
          l.most = Math.max(...sizes); l.par = carry(l, []);
          const run = (next) => { let t = 0; const done = []; while (done.length < l.ops.length) { done.push(next(free(l, done), done)); t += pileOf(l, done); } return t; };
          if (run((list) => list[0]) === l.par) continue;
          if (step === 3 && run((list, done) => list.slice().sort((a, b) => pileOf(l, [...done, a]) - pileOf(l, [...done, b]))[0]) === l.par) continue; // taking the smallest next pile is a trap
          return l;
        }
        if (f === 2) {
          l.lists = Array.from({ length: [2, 3, 4, 5][step] }, () => rng.int(2, [4, 5, 6, 6][step])); const all = sum(l.lists);
          // On the second level the long list is sometimes shorter than the small ones put together, so it belongs in the holes.
          l.main = step > 1 ? rng.int(13, 16) : step && rng.chance(0.5) ? all - rng.int(3, 4) : all + rng.int(2, 4); l.room = step > 1 ? rng.int(8, 11) : l.main; l.who = rng.int(0, 60);
          if (new Set(l.lists).size < Math.min(3, l.lists.length)) continue;
          l.par = best3(l, { done: [], rack: [], all: false });
          if (step > 1) { let walks = 1, now = 0; for (const n of l.lists) { if (now + n > l.room) { walks++; now = 0; } now += n; } if (l.par !== 2 * all + 2 * l.main || walks < 3) continue; }
          return l;
        }
        if (f === 3) {
          const [g, h, a, b] = [[5, 4, 1, 1], [6, 5, 2, 1], [7, 5, 2, 2], [7, 5, 3, 2]][step], arts = rng.sample(['dog', 'umbrella', 'bag', 'camera', 'radio', 'book', 'cup'], a + b);
          l.rules = arts.map((art, i) => ({ art, side: i < a ? 'guests' : 'hosts', mins: step === 3 ? rng.int(1, 4) : step === 2 ? rng.int(1, 2) : 1 }));
          const odds = l.rules.map(() => 0.2 + rng() * 0.4), folk = (side, n) => Array.from({ length: n }, () => ({ who: rng.int(0, 90), has: l.rules.map((_, i) => i).filter((i) => l.rules[i].side === side && rng.chance(odds[i])) }));
          l.guests = folk('guests', g); l.hosts = folk('hosts', h); l.par = best4(l, []);
          const every = l.rules.map((_, i) => i); if (!stay(l, 'guests', every).length || !stay(l, 'hosts', every).length || l.hosts.some((p) => p.has.length > 1 && step < 2)) continue;
          if (every.some((i) => stay(l, l.rules[i].side, every.filter((j) => j !== i)).length === stay(l, l.rules[i].side, every).length)) continue; // every check removes someone nobody else would
          const run = (rank) => { let t = 0, done = []; while (done.length < every.length) { const i = every.filter((x) => !done.includes(x)).sort((x, y) => rank(x, done) - rank(y, done))[0]; t += price4(l, done, i); done = [...done, i]; } return t + price4(l, done, 'meet'); };
          const gone = (i, done) => stay(l, l.rules[i].side, [...done, i]).length - stay(l, l.rules[i].side, done).length;
          if (step && run((i) => i) === l.par && (step > 1 || run((i) => -i) === l.par)) continue;
          if (step === 3 && (run(gone) === l.par || run((i) => l.rules[i].mins) === l.par)) continue; // neither the pickiest nor the quickest check first
          return l;
        }
        const long = rng.shuffle([[1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1], [2, 2, 2, 1, 1], rng.pick([[3, 2, 2, 1, 1], [3, 3, 1, 1, 1], [2, 2, 2, 2, 1], [3, 2, 1, 1, 1, 1]])][step]); l.room = [4, 3, 4, 3][step]; l.who = rng.int(0, 90);
        const items = rng.shuffle(ITEMS); if (step === 1) items.splice(5, 2, ...rng.sample(items.slice(0, 5), 2));
        const mixed = step === 1 ? rng.shuffle(items.slice(0, 7)) : items; let used = 0;
        l.guests = long.map((n) => ({ who: rng.int(0, 90), want: mixed.slice(used, (used += n)) })); l.par = least5(l, long.map(() => 0));
        if (step > 1) { // filling the basket from the first guest on must not be enough
          let at = long.map(() => 0), trips = 0; while (at.some((p, i) => p < long[i])) { let full = 0; at = at.map((p, i) => (p < long[i] && full < l.room ? (full++, p + 1) : p)); trips++; }
          if (trips === l.par) continue;
        }
        return l;
      }
    },
    init: (l) => [() => ({ at: l.lists.map(() => 0), hits: [], odd: [], moves: 0, shown: l.lists.map((_, k) => `${k}-0`), over: false }), () => ({ done: [] }), () => ({ done: [], rack: [], all: false, spent: 0, walks: 0 }), () => ({ done: [], spent: 0 }), () => ({ at: l.guests.map(() => 0), basket: [], trips: 0 })][l.facet](),

    // An action is a card to slide to, a list to add, a pile to put away, a check to make, a wish to pack, or the button.
    act(l, s, a) {
      const f = l.facet;
      if (f === 0) {
        if (s.over || typeof a !== 'string') return s;
        const [k, j] = a.split('-').map(Number); if (!slides(l, s.at).some(([x, y]) => x === k && y === j)) return s;
        const next = settle(l, s.at.map((i, x) => (x === k ? j : i)));
        return { at: next.at, hits: [...s.hits, ...next.hits], odd: [...s.odd, ...missed(l, s.at, k, j).map((i) => `${k}-${i}`)], moves: s.moves + 1, shown: [...new Set([...s.shown, a, ...next.at.map((i, x) => `${x}-${i}`)])], over: ended(l, next.at) };
      }
      if (f === 1) return free(l, s.done).includes(a) ? { done: [...s.done, a] } : s;
      if (f === 2) {
        if (a === 'walk') return !s.rack.length && !s.all ? s : s.all ? { ...s, done: l.lists.map((_, i) => i), rack: [], all: false, spent: s.spent + size3(l, left3(l, s)), walks: s.walks + 1 } : { ...s, done: [...s.done, ...s.rack], rack: [], spent: s.spent + l.main, walks: s.walks + 1 };
        if (s.all || !left3(l, s).length) return s;
        if (a === 'long') return s.rack.length || l.main > l.room ? s : { ...s, all: true, spent: s.spent + 2 * l.main };
        return !left3(l, s).includes(a) || size3(l, s.rack) + l.lists[a] > l.room ? s : { ...s, rack: [...s.rack, a], spent: s.spent + 2 * l.lists[a] };
      }
      if (f === 3) return open4(l, s.done).includes(a) ? { done: [...s.done, a], spent: s.spent + price4(l, s.done, a) } : s;
      if (a === 'go') return s.basket.length ? { at: s.at.map((p, i) => (s.basket.includes(wants(l, s, i)) ? p + 1 : p)), basket: [], trips: s.trips + 1 } : s;
      const item = l.guests[a] && wants(l, s, a); if (!item) return s;
      if (s.basket.includes(item)) return { ...s, basket: s.basket.filter((x) => x !== item) };
      return s.basket.length < l.room ? { ...s, basket: [...s.basket, item] } : s;
    },
    status(l, s) {
      const f = l.facet, coins = (best) => (best <= l.par ? 3 : best <= l.par * 1.15 + 1 ? 2 : 1);
      if (f === 0) { const total = s.moves + (s.over ? 0 : rest(l, s.at)), odd = s.odd.length; return { over: s.over, won: s.over, tips: odd ? (odd > 2 ? 1 : 2) : coins(total), text: odd ? `${s.moves} moves, ${odd} passed without checking` : `${s.moves} moves, best is ${l.par}` }; }
      if (f === 1) { const sofar = sum(s.done.map((_, i) => pileOf(l, s.done.slice(0, i + 1)))), over = s.done.length === l.ops.length; return { over, won: over, tips: coins(sofar + carry(l, s.done)), text: `${sofar} cards carried, best is ${l.par}` }; }
      if (f === 2) { const over = s.done.length === l.lists.length; return { over, won: over, tips: coins(s.spent + (over ? 0 : best3(l, s))), text: `${s.spent} min, best is ${l.par}` }; }
      if (f === 3) { const over = !open4(l, s.done).length; return { over, won: over, tips: coins(s.spent + best4(l, s.done)), text: `${s.spent} min, best is ${l.par}` }; }
      const left = least5(l, s.at), extra = s.trips + left - l.par; return { over: !left, won: !left, tips: Math.max(1, 3 - extra), text: `${many(s.trips, 'trip')}, best is ${l.par}` };
    },
    // One move that keeps the best result in reach.
    easy(l, s) {
      const f = l.facet, keep = (list) => list.find((a) => { const t = this.act(l, s, a); return t !== s && this.status(l, t).tips === 3; });
      if (f === 0) return lead(l, s.at).join('-');
      if (f === 1) return keep(free(l, s.done));
      if (f === 2) return keep([...left3(l, s), 'long', 'walk']);
      if (f === 3) return keep(open4(l, s.done));
      const order = l.guests.map((g, i) => i).filter((i) => wants(l, s, i)).sort((a, b) => (l.guests[b].want.length - s.at[b]) - (l.guests[a].want.length - s.at[a]));
      const good = [...new Set(order.map((i) => wants(l, s, i)))].slice(0, l.room), extra = s.basket.find((x) => !good.includes(x)), more = good.find((x) => !s.basket.includes(x));
      return extra || more ? order.find((i) => wants(l, s, i) === (extra || more)) : 'go';
    },
    solve(l, s = this.init(l)) { return this.status(l, s).tips < 3 ? null : drop(l, s, this); },
    // The obvious ways: both fingers side by side, lists as they come, one at a time, introduce first, one trip a wish.
    naive(l) {
      const f = l.facet, moves = [];
      if (f === 0) {
        let s = this.init(l), turn = 0;
        while (!s.over) { const low = under(l, s.at), k = l.tabs ? low.indexOf(Math.min(...low)) : turn++ % l.lists.length, a = `${k}-${s.at[k] + 1}`, t = this.act(l, s, a); if (t !== s) { moves.push(a); s = t; } }
        return moves;
      }
      if (f === 1) { while (moves.length < l.ops.length) moves.push(free(l, moves)[0]); return moves; }
      if (f === 2) return l.lists.flatMap((_, i) => [i, 'walk']);
      if (f === 3) return ['meet', ...l.rules.map((_, i) => i)];
      let s = this.init(l); while (!this.status(l, s).over) for (const a of [l.guests.findIndex((_, i) => wants(l, s, i)), 'go']) { moves.push(a); s = this.act(l, s, a); }
      return moves;
    },
    view: (K, stage, l, act) => [fingers, heap, holes, meet, fetch][l.facet](K, stage, l, act),
  };
  ODD.job(job);
}
})();
(() => {
// Address Book: cards, stickers and one big book. Writing the same thing twice is what costs you.
{
  const { ODD } = globalThis;
  const sum = (a) => a.reduce((x, y) => x + y, 0), uniq = (a) => [...new Set(a)], range = (n) => [...Array(n).keys()];
  // Kinds of picture a column can hold. The first is faces and the second is houses, both drawn below.
  const SETS = [null, null, ['cake', 'bread', 'jar', 'cup'], ['coat', 'shoe', 'sock', 'umbrella'], ['key', 'bell', 'clock', 'lock'], ['flower', 'star', 'drop', 'flag'], ['car', 'camera', 'phone', 'radio']];
  const CLUBS = ['book', 'bell', 'flower', 'camera', 'shoe', 'cup'], DESKS = ['bread', 'van', 'flower'];
  const coins = (total, par, slack) => (total <= par ? 3 : total <= par + slack ? 2 : 1);

  // ---- 1. moving house: how many cards each person has, and how often they will move ----
  const MOVES = [
    [[[4, 3], [2, 0]], [[3, 4], [3, 0]], [[5, 2], [1, 0]]],
    [[[3, 3], [3, 1]], [[4, 2], [2, 1]], [[2, 3], [4, 1]]],
    [[[4, 2], [2, 1], [2, 3]], [[3, 2], [3, 1], [2, 3]], [[5, 2], [2, 1], [1, 2]]],
    [[[5, 1], [1, 3], [3, 2]], [[4, 1], [1, 2], [2, 3], [2, 1]], [[3, 2], [1, 3], [4, 1], [1, 1]]],
  ];
  const owned = (l, p) => l.cards.filter((c) => c === p).length;
  const fresh = (k, m) => (m ? Math.min(k * m, k + m) : 0); // drops for m moves of somebody with k cards
  const wrongs = (l, s) => { const now = l.news[s.at]; return now ? range(l.cards.length).filter((i) => l.cards[i] === now.p && s.homes[i] !== now.to) : []; };
  const inkLeft = (l, s) => sum(l.people.map((_, p) => {
    const m = l.news.slice(s.at).filter((n) => n.p === p).length, k = owned(l, p);
    if (s.book[p] !== null) return m;
    return l.news[s.at]?.p === p ? Math.min(k + m, wrongs(l, s).length + fresh(k, m - 1)) : fresh(k, m);
  }));

  // ---- 2. labels ----
  const looks = (l, on) => range(l.n).map((r) => on.map((c) => l.cols[c].v[r]).join());
  const apart = (l, on) => uniq(looks(l, on)).length === l.n;
  const fewest = (l, on) => { // the smallest set of columns that contains these and tells every card apart
    const more = range(l.cols.length).filter((c) => !on.includes(c));
    for (let size = 0; ; size++) for (let m = 0; m < 1 << more.length; m++) { const set = more.filter((_, j) => m >> j & 1); if (set.length === size && apart(l, [...on, ...set])) return [...on, ...set]; }
  };
  const byVariety = (l) => { const kinds = l.cols.map((c) => uniq(c.v).length), out = []; for (const c of range(l.cols.length).sort((a, b) => kinds[b] - kinds[a] || a - b)) { if (apart(l, out)) break; out.push(c); } return out; };
  const stepwise = (l) => { const out = []; while (!apart(l, out)) out.push(range(l.cols.length).filter((c) => !out.includes(c)).sort((a, b) => uniq(looks(l, [...out, b])).length - uniq(looks(l, [...out, a])).length || a - b)[0]); return out; };

  // ---- 3. who decides it: drawer 0 is one card per parcel (or per face and house together), 1 per face, 2 per house ----
  const keyOf = (l, d, r) => (d === 1 ? l.face[r] : d === 2 ? l.home[r] : l.pair ? l.face[r] * 10 + l.home[r] : r);
  const cardsIn = (l, d) => uniq(range(l.n).map((r) => keyOf(l, d, r)));
  const fits = (l, a, d) => cardsIn(l, d).length === uniq(range(l.n).map((r) => `${keyOf(l, d, r)}:${l.attrs[a].v[r]}`)).length;
  const bestDrawer = (l, a) => [0, 1, 2].filter((d) => fits(l, a, d)).sort((x, y) => cardsIn(l, x).length - cardsIn(l, y).length)[0];

  // ---- 4. clubs: the most cards that count on both sides, then one more for every dot still empty ----
  const pairing = (l, put) => {
    const R = l.rn.length, C = l.cn.length, open = (r, c) => !l.shut.includes(r * C + c) && !put.includes(r * C + c);
    const a = l.rn.map((n, r) => Math.max(0, n - put.filter((x) => Math.floor(x / C) === r).length)), b = l.cn.map((n, c) => Math.max(0, n - put.filter((x) => x % C === c).length));
    const m = a.map(() => Array(C).fill(0)), load = Array(C).fill(0);
    const grow = (r, seen) => {
      for (let c = 0; c < C; c++) {
        if (!open(r, c) || m[r][c] || seen[c]) continue;
        seen[c] = 1;
        if (load[c] < b[c]) { load[c]++; m[r][c] = 1; return true; }
        for (let q = 0; q < R; q++) if (q !== r && m[q][c] && grow(q, seen)) { m[q][c] = 0; m[r][c] = 1; return true; }
      }
      return false;
    };
    for (let r = 0; r < R; r++) while (sum(m[r]) < a[r] && grow(r, {}));
    for (let r = 0; r < R; r++) for (let c = 0; c < C && sum(m[r]) < a[r]; c++) if (open(r, c) && !m[r][c]) m[r][c] = 1;
    for (let c = 0; c < C; c++) for (let r = 0; r < R && sum(m.map((x) => x[c])) < b[c]; r++) if (open(r, c) && !m[r][c]) m[r][c] = 1;
    return range(R * C).filter((x) => m[Math.floor(x / C)][x % C]);
  };
  // Fill each person's dots in turn, taking clubs in the given order, then fill what the clubs still lack.
  const rowByRow = (l, pick) => {
    const C = l.cn.length, put = [], has = (c) => put.filter((x) => x % C === c).length;
    l.rn.forEach((n, r) => { for (let k = 0; k < n; k++) { const free = range(C).filter((c) => !l.shut.includes(r * C + c) && !put.includes(r * C + c)); put.push(r * C + (pick ? free.sort((x, y) => (l.cn[y] - has(y)) - (l.cn[x] - has(x)) || x - y)[0] : free[0])); } });
    l.cn.forEach((n, c) => l.rn.forEach((_, r) => { if (has(c) < n && !l.shut.includes(r * C + c) && !put.includes(r * C + c)) put.push(r * C + c); }));
    return put;
  };

  // ---- 5. copies on purpose: events are looks (i is the desk) or a change of address (i is -1) ----
  const runOn = (l, t) => { // everything that needs no choice happens by itself
    while (t.e < l.ev.length) {
      const { i } = l.ev[t.e];
      if (i >= 0 && !t.copy[i]) break;
      const n = i < 0 ? sum(t.copy) : 0; t.trips += n; t.ran.push([t.e, n]); t.e++;
    }
    return t;
  };
  const ways = (l, i, e) => { // cost of copying at each look from event e on; the last entry is never copying
    const rest = l.ev.slice(e), at = range(rest.length).filter((j) => rest[j].i === i);
    return [...at.map((j, k) => k + 1 + rest.slice(j).filter((x) => x.i < 0).length), at.length];
  };
  const tripsLeft = (l, s) => sum(s.copy.map((c, i) => (c ? l.ev.slice(s.e).filter((x) => x.i < 0).length : Math.min(...ways(l, i, s.e)))));

  const job = {
    id: 'address',
    facets: [
      { nudge: 'How many cards does this person have, and how often will they move?',
        aha: (l, s) => (s?.book?.some((b) => b !== null) ? 'Kept in one place, a new address is one drop, however many cards need it.' : 'Every copy had to be found and fixed, each time somebody moved.'),
        term: 'One fact, one place (normalisation)', idea: 'Store each fact once and let everything else refer to it. A change is then a single write, and two copies can never disagree.',
        formula: 'k copies × m changes → m writes', use: 'An order holds a customer id, not a copy of the phone number. Settings live in one table that every screen reads.',
        breaks: 'Two screens show different values for the same thing. Search for every place that writes the field. There should be exactly one.' },
      { nudge: 'Find two cards that are almost the same. What sets them apart?', aha: (l) => `${l.par} pictures are enough to tell all ${l.n} cards apart.`,
        term: 'Candidate key', idea: 'A key is a set of columns whose values no two rows share. It is a candidate key when no column can be dropped from it. One table can have several.',
        formula: 'no two rows are equal on the key', use: 'Upserts, joins and unique constraints all rely on a true key. If you add an id column, still declare the natural key unique.',
        breaks: 'Duplicate rows appear, or a join returns more rows than expected. Check that the join columns are unique for every row that could exist, not only today’s rows.' },
      { nudge: 'Same house, always the same picture? Then once per house will do.', aha: 'A picture that never varies for one house needs only one sticker per house.',
        term: 'Third normal form', idea: 'Every other column should depend on the key, the whole key and nothing but the key. If the house decides a value, it belongs in the house table.',
        formula: 'key → column, with nothing in between', use: 'A product name belongs in products, not in every order line. A city’s country belongs in cities, not in customers.',
        breaks: 'One product shows two names because a row missed an update. Group by the column that should decide it and count distinct values. More than one is a conflict.' },
      { nudge: 'Will this card fill a dot on both sides?', aha: (l, s) => `${s?.put?.length ?? l.par} cards. Each one can be read from the person’s side and from the club’s side.`,
        term: 'Many-to-many link table', idea: 'A person has many clubs and a club has many people, so neither row can hold the other. Give each pair a row of its own, readable from both sides.',
        formula: 'UNIQUE (person_id, club_id)', use: 'Users and roles, posts and tags, orders and products. Facts about the pair, such as the date joined, live on that row too.',
        breaks: 'Ids kept as a comma list cannot be joined or guarded by a foreign key. If memberships appear twice, the pair has no unique constraint. Add one.' },
      { nudge: 'From here on, are there more looks or more changes?', aha: (l, s) => `${s?.trips ?? l.par} trips. A copy saves a trip at each look and costs one at each change.`,
        term: 'Denormalisation', idea: 'A copy near the reader saves a trip on every read and adds a write on every change. It pays when later reads outnumber later changes.',
        formula: 'copy when later reads > later changes', use: 'A comment count stored on the post, or an author’s name kept inside each document in a store such as Firestore.',
        breaks: 'The copy goes stale. Check that every write to the original also updates the copies, in one transaction or in a job that can be retried.' },
    ],
    goal: (l) => ['People move house. Keep every card right with little ink.', 'Choose pictures for the labels. No two labels may look the same.', 'Copy each loose column onto cards below. Use few stickers.',
      'Fill every dot with as few cards as you can.', 'Each eye is a look, each pen a new address. Keep the trips few.'][l.facet],

    make(rng, f, step) {
      for (;;) {
        const l = { facet: f };
        if (f === 0) {
          const plan = rng.shuffle(rng.pick(MOVES[step])), who = rng.sample(range(6), plan.length), at = plan.map(() => rng.int(0, 5));
          l.people = plan.map(([k], p) => ({ who: who[p], k, home: at[p] })); l.cards = rng.shuffle(plan.flatMap(([k], p) => Array(k).fill(p)));
          l.news = rng.shuffle(plan.flatMap(([, m], p) => Array(m).fill(p))).map((p) => { at[p] = (at[p] + rng.int(1, 5)) % 6; return { p, to: at[p] }; });
          l.par = sum(plan.map(([k, m]) => fresh(k, m)));
          return l;
        }
        if (f === 1) {
          l.n = [5, 6, 7, 8][step]; const C = [4, 4, 5, 5][step], want = [2, 2, 2, 3][step];
          l.cols = rng.sample(range(7), C).map((set) => { const kinds = rng.int(2, want === 2 ? 4 : 3); return { set, v: range(l.n).map(() => rng.int(0, kinds - 1)) }; });
          if (!apart(l, range(C)) || l.cols.some((c) => uniq(c.v).length < 2)) continue;
          l.par = fewest(l, []).length;
          if (l.par !== want || apart(l, range(want)) || byVariety(l).length <= want || (step > 1 && stepwise(l).length <= want)) continue;
          return l;
        }
        if (f === 2) {
          l.n = [5, 6, 6, 7][step]; l.pair = step === 3;
          const F = [3, 4, 4, 4][step], H = [2, 2, 3, 3][step], who = rng.sample(range(6), F), where = rng.sample(range(6), H), lives = who.map(() => rng.pick(where));
          l.face = range(l.n).map(() => rng.pick(who)); l.home = l.face.map((w) => (step < 2 || (step === 2 && rng.chance(0.7)) ? lives[who.indexOf(w)] : rng.pick(where)));
          const size = [0, 1, 2].map((d) => cardsIn(l, d).length);
          if (size[1] !== F || size[2] !== H || size[0] <= F || (l.pair && size[0] >= l.n)) continue;
          const goes = [[1, 2], [0, 1, 2], [0, 1, 2], [0, 1, 2, rng.int(1, 2)]][step], sets = rng.sample([2, 3, 4, 5, 6], goes.length);
          // From the third level on, one column looks as if the house decides it, but for a single card.
          let trick = step > 1;
          l.attrs = rng.shuffle(goes).map((d, a) => {
            const by = {}, near = trick && d < 2, odd = keyOf(l, d, rng.int(0, l.n - 1)); if (near) trick = false;
            return { set: sets[a], v: range(l.n).map((r) => (near ? (keyOf(l, d, r) === odd ? 3 : (by[l.home[r]] ??= rng.int(0, 2))) : (by[keyOf(l, d, r)] ??= rng.int(0, d === 2 ? H : 2)))), d };
          });
          if (l.attrs.some((a, i) => uniq(a.v).length < 2 || bestDrawer(l, i) !== a.d)) continue;
          l.attrs = l.attrs.map(({ set, v }) => ({ set, v })); l.par = sum(l.attrs.map((_, a) => size[bestDrawer(l, a)]));
          return l;
        }
        if (f === 3) {
          const [R, C, S, top] = [[3, 3, 0, 2], [4, 3, 2, 2], [4, 4, 4, 3], [5, 4, 6, 3]][step];
          l.who = rng.sample(range(6), R); l.clubs = rng.sample(range(6), C); l.shut = rng.sample(range(R * C), S).sort((a, b) => a - b);
          const room = (list) => list.filter((x) => !l.shut.includes(x)).length;
          l.rn = range(R).map((r) => Math.min(room(range(C).map((c) => r * C + c)), rng.int(1, top))); l.cn = range(C).map((c) => Math.min(room(range(R).map((r) => r * C + c)), rng.int(1, top + (R > 3 ? 1 : 0))));
          if ([...l.rn, ...l.cn].some((n) => n < 1)) continue;
          const least = Math.max(sum(l.rn), sum(l.cn)); // no way to use fewer cards than this
          if (least > 12 || rowByRow(l).length <= least || (step > 1 && rowByRow(l, true).length <= least)) continue;
          l.par = pairing(l, []).length;
          if (l.par < 4 + step || l.par > 12 || rowByRow(l).length <= l.par || (step > 1 && rowByRow(l, true).length <= l.par)) continue;
          return l;
        }
        const D = [7, 8, 9, 10][step], n = [2, 2, 2, 3][step], change = step ? rng.sample(range(D - 2).map((d) => d + 1), [1, 2, 3, 3][step]) : [rng.int(2, 4)], kinds = rng.shuffle([['now', 'now'], ['now', 'never'], ['later', rng.pick(['now', 'never'])], ['now', 'later', 'never']][step]);
        l.days = D; l.desks = rng.sample(range(3), n); l.homes = [rng.int(0, 5)]; l.ev = [];
        // What is best for a desk that looks on these days: a copy at once, a copy later on, or never.
        const kindOf = (days) => { const w = [...days.map((d, k) => k + 1 + change.filter((x) => x > d).length), days.length], low = Math.min(...w), last = days.length; return w.length < 3 ? 'none' : w[0] === low && last > low ? 'now' : last === low && w.slice(0, -1).every((x) => x > low) ? 'never' : w[0] > low && last > low ? 'later' : 'tie'; };
        const looksOn = kinds.map((kind) => { for (let t = 0; t < 60; t++) { const keen = rng.pick([0.4, 0.65, 0.9]), days = range(D).filter((d) => !change.includes(d) && rng.chance(step ? keen : 0.9)); if (kindOf(days) === kind) return days; } return null; });
        if (looksOn.includes(null)) continue;
        for (let d = 0; d < D; d++) if (change.includes(d)) { l.ev.push({ d, i: -1 }); l.homes.push((l.homes[l.homes.length - 1] + rng.int(1, 5)) % 6); } else looksOn.forEach((days, i) => { if (days.includes(d)) l.ev.push({ d, i }); });
        l.par = tripsLeft(l, { e: 0, copy: Array(n).fill(0) });
        return l;
      }
    },
    init(l) {
      if (l.facet === 0) return { at: 0, homes: l.cards.map((p) => l.people[p].home), book: l.people.map(() => null), ink: 0 };
      if (l.facet === 1) return { on: [] };
      if (l.facet === 2) return { at: l.attrs.map(() => null), bad: l.attrs.map(() => []), ink: 0 };
      if (l.facet === 3) return { put: [], got: [] };
      return runOn(l, { e: 0, copy: l.desks.map(() => 0), trips: 0, ran: [] });
    },

    // Actions: "c3" fixes a card, "b" uses the book; a column; "1:2" puts column 1 in drawer 2; a crossing; "look" or "copy".
    act(l, s, a) {
      if (l.facet === 0) {
        const now = l.news[s.at]; if (!now) return s;
        if (a === 'b') return { at: s.at + 1, homes: s.homes, book: s.book.map((b, p) => (p === now.p ? now.to : b)), ink: s.ink + (s.book[now.p] === null ? l.people[now.p].k + 1 : 1) };
        const i = Number(String(a).slice(1)); if (s.book[now.p] !== null || !wrongs(l, s).includes(i)) return s;
        const t = { ...s, homes: s.homes.map((h, j) => (j === i ? now.to : h)), ink: s.ink + 1 };
        if (!wrongs(l, t).length) t.at++;
        return t;
      }
      if (l.facet === 1) return !(a >= 0 && a < l.cols.length) || s.on.includes(a) || apart(l, s.on) ? s : { on: [...s.on, a] };
      if (l.facet === 2) {
        const [c, d] = String(a).split(':').map(Number); if (!(d >= 0 && d < 3) || s.at[c] !== null || s.bad[c].includes(d)) return s;
        const ok = fits(l, c, d);
        return { at: s.at.map((x, i) => (i === c && ok ? d : x)), bad: s.bad.map((x, i) => (i === c && !ok ? [...x, d] : x)), ink: s.ink + cardsIn(l, d).length };
      }
      if (l.facet === 3) {
        const C = l.cn.length, r = Math.floor(a / C), c = a % C; if (!(a >= 0 && a < C * l.rn.length) || l.shut.includes(a) || s.put.includes(a) || this.status(l, s).over) return s;
        return { put: [...s.put, a], got: [...s.got, (s.put.filter((x) => Math.floor(x / C) === r).length < l.rn[r] ? 1 : 0) + (s.put.filter((x) => x % C === c).length < l.cn[c] ? 1 : 0)] };
      }
      if ((a !== 'look' && a !== 'copy') || s.e >= l.ev.length) return s;
      const { i } = l.ev[s.e];
      return runOn(l, { e: s.e + 1, copy: s.copy.map((c, j) => (j === i && a === 'copy' ? 1 : c)), trips: s.trips + 1, ran: [] });
    },
    status(l, s) {
      const say = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}, best is ${l.par}`;
      if (l.facet === 0) { const over = s.at >= l.news.length; return { over, won: over, tips: coins(s.ink + inkLeft(l, s), l.par, Math.max(1, Math.round(l.par * 0.15))), text: say(s.ink, 'drop') }; }
      if (l.facet === 1) { const over = apart(l, s.on); return { over, won: over, tips: coins(fewest(l, s.on).length, l.par, 1), text: say(s.on.length, 'picture') }; }
      if (l.facet === 2) { const over = s.at.every((x) => x !== null), left = sum(s.at.map((x, a) => (x === null ? cardsIn(l, bestDrawer(l, a)).length : 0))); return { over, won: over, tips: coins(s.ink + left, l.par, Math.ceil(l.par * 0.25)), text: say(s.ink, 'sticker') }; }
      if (l.facet === 3) { const left = pairing(l, s.put).length; return { over: !left, won: !left, tips: coins(s.put.length + left, l.par, 1), text: say(s.put.length, 'card') }; }
      const over = s.e >= l.ev.length; return { over, won: over, tips: coins(s.trips + tripsLeft(l, s), l.par, 1), text: say(s.trips, 'trip') };
    },
    solve(l, s = this.init(l)) {
      if (this.status(l, s).tips < 3) return null;
      if (l.facet === 1) return fewest(l, s.on).filter((c) => !s.on.includes(c));
      if (l.facet === 2) return s.at.flatMap((x, a) => (x === null ? [`${a}:${bestDrawer(l, a)}`] : []));
      if (l.facet === 3) return pairing(l, s.put);
      const moves = [];
      while (!this.status(l, s).over) {
        const tries = l.facet === 0 ? ['b', ...(s.book[l.news[s.at].p] === null ? [`c${wrongs(l, s)[0]}`] : [])] : ['look', 'copy'];
        const a = tries.find((x) => this.status(l, this.act(l, s, x)).tips === 3); moves.push(a); s = this.act(l, s, a);
      }
      return moves;
    },
    // The obvious ways: fix each card, take the most varied pictures, copy onto every parcel, fill row by row, never keep a copy.
    naive(l) {
      if (l.facet === 1) return byVariety(l);
      if (l.facet === 2) return l.attrs.map((_, a) => `${a}:0`);
      if (l.facet === 3) return rowByRow(l);
      const moves = []; let s = this.init(l);
      while (!this.status(l, s).over) { const a = l.facet === 0 ? `c${wrongs(l, s)[0]}` : 'look'; moves.push(a); s = this.act(l, s, a); }
      return moves;
    },

    view(K, stage, l, act) {
      const draw48 = (x, y, size, ...kids) => K.el('g', { transform: `translate(${x} ${y}) scale(${size / 48})`, 'aria-hidden': 'true' }, ...kids);
      // Six houses, told apart by colour and by the shape of the window.
      const house = (i, x, y, size) => {
        const c = K.PASTELS[i % 6], win = [() => K.circle(0, 9, 5, 'paper'), () => K.rect(-5, 3, 10, 12, 'paper', 1), () => [K.rect(-10, 5, 7, 8, 'paper', 1), K.rect(3, 5, 7, 8, 'paper', 1)], () => K.path('M0 1 8 9 0 17-8 9Z', 'paper'), () => K.rect(-11, 6, 22, 6, 'paper', 3), () => K.path('M0 2 9 16H-9Z', 'paper')][i % 6]();
        return draw48(x, y, size, K.path('M-17-3V20H17V-3Z', c), K.path('M8-3V20H17V-3Z', `${c}-d`), K.path('M-22 0 0-21 22 0Z', `${c}-d`), win);
      };
      const bird = (x, y, size) => draw48(x, y, size, K.path('M-2 11V20M5 11V20', 'none', { stroke: 'peach-d', 'stroke-width': 2.6 }), K.path('M-22 7Q-25 2-18-1L-7-3Q-2-13 8-13 18-12 17-2 15 13 0 13-13 13-22 7Z', 'lilac'), K.path('M-13 3Q-3-6 6 2 1 11-8 10Z', 'lilac-d'), K.circle(11, -7, 1.8, 'on'), K.path('M16-9 24-5 16-3Z', 'butter-d'));
      const pic = (set, v, x, y, size) => (set === 0 ? K.person(v, x, y, size) : set === 1 ? house(v, x, y, size) : K.art(SETS[set][v], x, y, size));
      const tick = (x, y, c = 'on') => K.path(`M${x - 6} ${y}l4 5 8-10`, 'none', { stroke: c, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      const arrow = (x, y) => K.path(`M${x - 10} ${y}h20m-7-7 7 7-7 7`, 'none', { stroke: 'soft', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });

      if (l.facet === 0) {
        const n = l.cards.length, P = l.people.length, cols = n === 8 ? 4 : 3, rows = Math.ceil(n / cols), cw = 346 / cols, ch = 256 / rows, tall = ch > cw, pw = 336 / P;
        const spot = (i) => [180 + ((i % cols) - (cols - 1) / 2) * cw, 99 + ch * (Math.floor(i / cols) + 0.5)], page = (p) => [12 + pw * (p + 0.5), 407];
        const news = K.g(), desk = K.g(), book = K.g(); stage.append(news, desk, book);
        const tiles = l.cards.map((p, i) => { const [x, y] = spot(i), t = K.tile({ x, y, w: cw - 10, h: ch - 13 }); desk.append(K.tap(t, () => act(`c${i}`), `Card ${i + 1}`)); return t; });
        const pages = [];
        const paint = (s) => {
          const now = l.news[s.at], next = l.news.slice(s.at + 1), big = tall ? Math.min(54, cw - 24) : 46;
          K.clear(news); news.append(K.rect(10, 8, 340, 82, 'well', 16));
          if (!now) news.append(K.text(180, 49, 'Every card is right', { size: 20 }));
          else {
            news.append(K.person(l.people[now.p].who, 48, 47, 60), arrow(94, 50), house(now.to, 138, 48, 56), K.line(178, 22, 178, 76, 'line', 2));
            const gap = Math.min(54, 162 / Math.max(1, next.length)), z = Math.min(36, gap + 2);
            next.forEach((x, j) => news.append(K.person(l.people[x.p].who, 187 + gap * (j + 0.5), 34, z), house(x.to, 187 + gap * (j + 0.5), 67, z * 0.75)));
            if (!next.length) news.append(K.text(264, 49, 'the last move', { size: 16, weight: 500, fill: 'soft' }));
          }
          tiles.forEach((t, i) => {
            const p = l.cards[i], kept = s.book[p] !== null, off = now && now.p === p && !kept && s.homes[i] !== now.to; t.set({ mark: off ? 'bad' : undefined });
            const [ax, ay, bx, by] = tall ? [0, -ch * 0.2, 0, ch * 0.21] : [-cw * 0.22, 0, cw * 0.22, 0];
            t.firstChild.append(K.person(l.people[p].who, ax, ay, big), kept ? K.art('book', bx, by, big * 0.62) : house(s.homes[i], bx, by, big * 0.9));
          });
          K.clear(book); book.append(K.rect(6, 360, 348, 94, 'lilac-d', 14), K.rect(11, 364, 338, 85, 'paper', 9)); pages.length = 0;
          l.people.forEach((who, p) => {
            const [x, y] = page(p), mine = now && now.p === p, kept = s.book[p] !== null, z = Math.min(42, pw * 0.42), g = mine ? K.tile({ x, y: y - 1, w: pw - 10, h: 72, fill: kept ? 'rose' : 'butter' }) : K.g(x, y), to = mine ? g.firstChild : g, up = mine || kept ? -11 : 0;
            const face = K.person(who.who, -pw * 0.21, up, z); if (!mine && !kept) face.setAttribute('opacity', 0.4);
            to.append(face, kept ? house(s.book[p], pw * 0.21, up, z * 0.9) : K.rect(pw * 0.21 - z * 0.4, up - z * 0.4, z * 0.8, z * 0.8, 'none', 7, { stroke: mine ? 'on' : 'line', 'stroke-width': 2, 'stroke-dasharray': '4 5' }));
            if (mine) { to.append(K.text(0, 24, kept ? '1 drop' : `${who.k + 1} drops`, { size: 16, fill: 'on' })); K.tap(g, () => act('b'), 'Write it in the book'); } else if (kept) to.append(K.text(0, 24, 'in the book', { size: 14, weight: 500, fill: 'on', w: pw - 8, lines: 1 }));
            pages.push(g); book.append(g);
          });
        };
        return {
          async draw(s, prev, a) {
            if (!prev) return paint(s);
            const { p } = l.news[prev.at];
            if (a === 'b' && prev.book[p] === null) { // the copies leave the cards and become one entry
              K.sfx('whoosh');
              await Promise.all(l.cards.map((c, i) => { if (c !== p) return null; const g = K.g(...spot(i), house(prev.homes[i], 0, 0, 40)); stage.append(g); return g.move(...page(p), 420).then(() => g.remove()); }));
            } else K.sfx('place');
            const at = a === 'b' ? page(p) : spot(Number(a.slice(1))); paint(s);
            K.float(stage, at[0], at[1] - 18, `+${s.ink - prev.ink}`);
            await (a === 'b' ? pages[p] : tiles[Number(a.slice(1))]).pop(200);
            if (s.at > prev.at) K.sfx('good');
            return undefined;
          },
          where: (s, a) => [{ tap: a === 'b' ? page(l.news[s.at].p) : spot(Number(a.slice(1))) }],
        };
      }

      if (l.facet === 1) {
        const C = l.cols.length, cw = 244 / C, rh = 432 / l.n, mid = (c) => 10 + cw * (c + 0.5), row = (r) => 12 + rh * (r + 0.5), z = Math.min(cw - 12, rh - 10, 48);
        const cols = l.cols.map((c, i) => { const t = K.tile({ x: mid(i), y: 228, w: cw - 6, h: 432 }); stage.append(K.tap(t, () => act(i), `Picture ${i + 1}`)); return t; });
        const tags = range(l.n).map((r) => { const g = K.g(306, row(r)); stage.append(g); return g; });
        const paint = (s) => {
          cols.forEach((t, c) => { const on = s.on.includes(c); t.set({ fill: on ? 'butter' : 'paper' }); if (on) t.firstChild.append(K.rect(-cw / 2 + 8, -211, cw - 16, 422, 'paper', 8)); l.cols[c].v.forEach((v, r) => t.firstChild.append(pic(l.cols[c].set, v, 0, row(r) - 228, z))); });
          const seen = looks(l, s.on), h = Math.min(rh - 10, 62), k = s.on.length, p = Math.min(34, 62 / Math.max(1, k));
          tags.forEach((g, r) => {
            const twin = seen.filter((x) => x === seen[r]).length > 1; K.clear(g);
            g.append(K.path(`M-46 0 -34 ${-h / 2}H36q8 0 8 8V${h / 2 - 8}q0 8-8 8H-34Z`, twin ? 'rose' : 'sage'), ...s.on.map((c, j) => pic(l.cols[c].set, l.cols[c].v[r], -2 + (j - (k - 1) / 2) * p, 0, p)));
            g.append(twin ? K.path('M31-4H41M31 4H41', 'none', { stroke: 'on', 'stroke-width': 3, 'stroke-linecap': 'round' }) : tick(35, 0));
          });
        };
        return {
          async draw(s, prev, a) {
            if (!prev) return paint(s);
            K.sfx('place'); paint(s); await cols[a].pop(180);
            const was = looks(l, prev.on), now = looks(l, s.on), alone = (list, r) => list.filter((x) => x === list[r]).length === 1, won = tags.filter((_, r) => alone(now, r) && !alone(was, r));
            if (won.length) K.sfx('good');
            await Promise.all((won.length ? won : tags).map((g) => (won.length ? g.pop(220) : g.shake(240))));
            return undefined;
          },
          where: (s, a) => [{ tap: [mid(a), 228] }],
        };
      }

      if (l.facet === 2) {
        const lead = l.pair ? 0 : 1, A = l.attrs.length, count = lead + 2 + A, cw = Math.min(62, 340 / count), left = 180 - (cw * count) / 2, H = 234, rh = H / l.n, z = Math.min(cw - 14, rh - 5, 40);
        const mid = (c) => left + cw * (c + 0.5), row = (r) => 11 + rh * (r + 0.5), drawer = (d) => 285 + d * 66, col = (a) => [mid(lead + 2 + a), 128];
        const parcel = (r, x, y, size) => K.el('g', { 'aria-hidden': 'true' }, K.rect(x - size / 2, y - size / 2, size, size, 'peach', 4), K.rect(x - size / 2, y - size / 2, size, size * 0.16, 'butter-d', 2), K.text(x, y + size * 0.08, r + 1, { size: Math.max(14, size * 0.55), fill: 'on' }));
        const keyPic = (d, r, x, y, size) => (d === 1 ? [K.person(l.face[r], x, y, size)] : d === 2 ? [house(l.home[r], x, y, size)] : l.pair ? [K.person(l.face[r], x - size * 0.42, y, size * 0.92), house(l.home[r], x + size * 0.42, y, size * 0.76)] : [parcel(r, x, y, size * 0.86)]);
        for (let c = 0; c < lead + 2; c++) stage.append(K.rect(mid(c) - cw / 2 + 3, 11, cw - 6, H, 'lilac', 10));
        for (let r = 0; r < l.n; r++) { if (lead) stage.append(parcel(r, mid(0), row(r), z * 0.86)); stage.append(K.person(l.face[r], mid(lead), row(r), z), house(l.home[r], mid(lead + 1), row(r), z * 0.92)); }
        const lots = [0, 1, 2].map((d) => { // the first row of the list that each card stands for, and where the card lies
          const keys = cardsIn(l, d), w = Math.min(64, 326 / keys.length - 5); return keys.map((k, j) => ({ k, r: range(l.n).find((r) => keyOf(l, d, r) === k), x: 180 + (j - (keys.length - 1) / 2) * (w + 5), w }));
        });
        let sel = 0, last = null;
        const strips = l.attrs.map((_, a) => { const [x, y] = col(a), t = K.tile({ x, y, w: cw - 6, h: H }); stage.append(K.tap(t, () => { if (last.at[a] === null) { sel = a; K.sfx('tap'); paint(last); } }, `Column ${a + 1}`)); return t; });
        const trays = [0, 1, 2].map((d) => { const t = K.tile({ x: 180, y: drawer(d), w: 340, h: 58, fill: 'lilac' }); stage.append(K.tap(t, () => act(`${sel}:${d}`), [l.pair ? 'One card per face and house' : 'One card per parcel', 'One card per face', 'One card per house'][d])); return t; });
        const paint = (s) => {
          last = s; if (s.at[sel] !== null) sel = Math.max(0, s.at.indexOf(null));
          strips.forEach((t, a) => {
            const gone = s.at[a] !== null; t.set({ fill: !gone && a === sel ? 'butter' : 'paper', mark: !gone && a === sel ? 'pick' : undefined }); t.style.opacity = gone ? 0.25 : 1; if (!gone && a === sel) t.firstChild.append(K.rect(-cw / 2 + 8, -H / 2 + 5, cw - 16, H - 10, 'paper', 7));
            l.attrs[a].v.forEach((v, r) => t.firstChild.append(pic(l.attrs[a].set, v, 0, row(r) - 128, z)));
          });
          trays.forEach((t, d) => {
            const no = s.at[sel] === null && s.bad[sel].includes(d), on = range(A).filter((a) => s.at[a] === d); t.set({ fill: no ? 'rose' : 'lilac' });
            lots[d].forEach((c) => {
              const x = c.x - 180, size = on.length ? 25 : 38, wide = !d && l.pair, st = Math.min(20, (c.w - 4) / Math.max(1, on.length));
              t.firstChild.append(K.rect(x - c.w / 2, -24, c.w, 48, 'paper', 7), ...keyPic(d, c.r, x, on.length ? -11 : 0, wide ? Math.min(size, c.w * 0.52) : Math.min(size, c.w - 6)), ...on.map((a, j) => pic(l.attrs[a].set, l.attrs[a].v[c.r], x + (j - (on.length - 1) / 2) * st, 13, st)));
            });
          });
        };
        return {
          async draw(s, prev, action) {
            if (!prev) return paint(s);
            const [a, d] = action.split(':').map(Number), ok = s.at[a] === d; sel = a; paint(prev); K.sfx('whoosh');
            await Promise.all(range(l.n).map((r) => { const g = K.g(col(a)[0], row(r), pic(l.attrs[a].set, l.attrs[a].v[r], 0, 0, 26)); stage.append(g); return g.move(lots[d].find((c) => c.k === keyOf(l, d, r)).x, drawer(d) + 13, 400).then(() => g.remove()); }));
            paint(s); K.sfx(ok ? 'good' : 'no'); K.float(stage, 180, drawer(d) - 14, `+${s.ink - prev.ink}`);
            await (ok ? trays[d].pop(180) : trays[d].shake());
            return undefined;
          },
          where: (s, action) => { const [a, d] = action.split(':').map(Number); return [{ tap: col(a) }, { tap: [180, drawer(d)] }]; },
        };
      }

      if (l.facet === 3) {
        const R = l.rn.length, C = l.cn.length, cw = 262 / C, ch = Math.min(112, 356 / R), top = 86 + (356 - ch * R) / 2, spot = (i) => [86 + cw * ((i % C) + 0.5), top + ch * (Math.floor(i / C) + 0.5)], z = Math.min(46, cw * 0.43, ch * 0.46);
        const heads = K.g(), cells = []; stage.append(heads);
        range(R * C).forEach((i) => {
          const [x, y] = spot(i);
          if (l.shut.includes(i)) { stage.append(K.path(`M${x - 9} ${y - 9}l18 18m0-18-18 18`, 'none', { stroke: 'line', 'stroke-width': 4, 'stroke-linecap': 'round' })); cells.push(null); return; }
          const g = K.g(x, y); stage.append(K.tap(g, () => act(i), `Person ${Math.floor(i / C) + 1}, club ${(i % C) + 1}`)); cells.push(g);
        });
        // Dots to fill, with an extra one in rose for every card beyond the need.
        const dots = (x, y, need, have) => range(Math.max(need, have)).map((j) => { const px = x + (j - (Math.max(need, have) - 1) / 2) * 15; return j >= need ? K.path(`M${px - 4} ${y - 4}l8 8m0-8-8 8`, 'none', { stroke: 'rose-d', 'stroke-width': 3.5, 'stroke-linecap': 'round' }) : K.circle(px, y, 5.5, j < have ? 'sage-d' : 'none', { stroke: j < have ? 'sage-d' : 'soft', 'stroke-width': 2 }); });
        const paint = (s) => {
          K.clear(heads);
          l.who.forEach((w, r) => { const y = spot(r * C)[1]; heads.append(K.rect(10, y - ch / 2 + 4, 338, ch - 8, 'well', 14), K.person(w, 46, y - 8, Math.min(50, ch - 24)), ...dots(46, y + ch * 0.5 - 14, l.rn[r], s.put.filter((x) => Math.floor(x / C) === r).length)); });
          l.clubs.forEach((k, c) => { const x = spot(c)[0]; heads.append(K.art(CLUBS[k], x, 32, 48), ...dots(x, 70, l.cn[c], s.put.filter((p) => p % C === c).length)); });
          cells.forEach((g, i) => {
            if (!g) return;
            K.clear(g); const at = s.put.indexOf(i), w = cw - 12, h = ch - 18;
            if (at < 0) { g.append(K.rect(-w / 2, -h / 2, w, h, 'stage', 10, { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '5 6' })); return; }
            const c = ['rose', 'peach', 'sage'][s.got[at]];
            g.append(K.rect(-w / 2, -h / 2 + 3, w, h, `${c}-d`, 10), K.rect(-w / 2, -h / 2, w, h, c, 10), K.person(l.who[Math.floor(i / C)], -w * 0.23, 0, z), K.art(CLUBS[l.clubs[i % C]], w * 0.24, 0, z * 0.9));
          });
        };
        return {
          async draw(s, prev, a) {
            if (!prev) return paint(s);
            const got = s.got[s.got.length - 1]; paint(s); K.sfx(got === 2 ? 'good' : got ? 'place' : 'no');
            await (got === 2 ? cells[a].pop() : cells[a].shake(240));
            return undefined;
          },
          where: (s, a) => [{ tap: spot(a) }],
        };
      }

      // Copies on purpose: the days run from left to right, one row for each desk.
      const n = l.desks.length, D = l.days, h = Math.min(130, 254 / n), top = 112 + (254 - h * n) / 2, dw = 246 / D, day = (d) => 104 + dw * (d + 0.5), row = (i) => top + h * (i + 0.5), hall = [292, 58], nest = [54, 62];
      const eye = (x, y, z) => draw48(x, y, z, K.path('M-22 0Q0-24 22 0 0 24-22 0Z', 'paper', { stroke: 'on', 'stroke-width': 3.5 }), K.circle(0, 0, 7.5, 'on'));
      const pen = (x, y, z) => draw48(x, y, z, K.path('M-16 16-13 5 8-16 16-8-5 13Z', 'butter-d'), K.path('M-16 16-13 5-5 13Z', 'on'), K.path('M4-12 8-16 16-8 12-4Z', 'rose-d'));
      const back = K.g(), grid = K.g(), slots = K.g(), scene = K.g(), flyer = K.g(...nest, bird(0, 0, 54)); stage.append(back, grid, slots, scene, flyer);
      back.append(K.rect(10, 8, 340, 96, 'well', 16));
      range(n).forEach((i) => back.append(K.rect(10, row(i) - h / 2 + 5, 340, h - 10, 'paper', 14), K.art(DESKS[l.desks[i]], 34, row(i), Math.min(42, h * 0.5))));
      l.ev.filter((x) => x.i < 0).forEach((x) => back.append(K.rect(day(x.d) - dw / 2 + 1, top + 5, dw - 2, h * n - 10, 'lilac', 6)));
      const tile = (x, a, label, art) => { const t = K.tile({ x, y: 411, w: 164, h: 76, fill: 'butter' }); t.firstChild.append(...art, K.text(0, 22, label, { size: 18, fill: 'on' })); stage.append(K.tap(t, () => act(a), label)); return t; };
      const buttons = { look: tile(94, 'look', 'Just look', [eye(0, -11, 40)]), copy: tile(266, 'copy', 'Bring a copy', [K.art('card', 0, -11, 42)]) };
      const homeAt = (e) => l.homes[l.ev.slice(0, e).filter((x) => x.i < 0).length];
      const paint = (s, e = s.e, trips = s.trips, copy = s.copy) => {
        K.clear(grid); K.clear(slots); K.clear(scene);
        l.ev.forEach((x, j) => (x.i < 0 ? range(n) : [x.i]).forEach((i) => {
          const g = K.el('g', { opacity: j < e ? 0.25 : 1 }), z = Math.min(30, dw - 4);
          if (j === e) g.append(K.rect(day(x.d) - dw / 2 - 1, row(i) - 22, dw + 2, 44, 'butter', 9, { stroke: 'on', 'stroke-width': 2.5 }));
          g.append(x.i < 0 ? pen(day(x.d), row(i), z * 0.9) : eye(day(x.d), row(i), z)); grid.append(g);
        }));
        range(n).forEach((i) => slots.append(K.rect(60, row(i) - 19, 34, 38, copy[i] ? 'butter' : 'none', 6, copy[i] ? {} : { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '4 5' }), ...(copy[i] ? [house(homeAt(e), 77, row(i), 28)] : [])));
        scene.append(K.path('M244 38 292 12 340 38Z', 'lilac-d'), K.rect(250, 38, 84, 58, 'paper', 3), K.rect(254, 42, 8, 54, 'paper-d', 2), K.rect(322, 42, 8, 54, 'paper-d', 2), house(homeAt(e), 292, 67, 48));
        scene.append(K.text(166, 27, 'trips', { size: 16, weight: 500, fill: 'soft' }), ...range(Math.min(27, Math.max(l.par, trips))).map((j) => K.circle(102 + (j % 9) * 16, 48 + Math.floor(j / 9) * 17, 5.5, j >= trips ? 'none' : j < l.par ? 'butter-d' : 'rose-d', { stroke: j >= trips ? 'soft' : 'none', 'stroke-width': 2 })));
        for (const b of Object.values(buttons)) b.style.opacity = e < l.ev.length ? 1 : 0.35;
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          const { i } = l.ev[prev.e], copy = prev.copy.slice(); K.sfx('whoosh');
          await flyer.move(hall[0] - 40, hall[1] + 10, 200); await flyer.move(77, row(i), 220);
          if (a === 'copy') { copy[i] = 1; K.sfx('place'); }
          let trips = prev.trips + 1; paint(s, prev.e + 1, trips, copy);
          for (const [e, k] of s.ran) { // looks at a copy cost nothing, a change means a trip to every copy
            if (k) { K.sfx('no'); for (const j of range(n)) if (copy[j]) { await flyer.move(hall[0] - 40, hall[1] + 10, 130); await flyer.move(77, row(j), 150); } } else await K.wait(70);
            trips += k; paint(s, e + 1, trips, copy);
          }
          paint(s); await flyer.move(...nest, 180);
          return undefined;
        },
        where: (s, a) => [{ tap: [a === 'look' ? 94 : 266, 411] }],
      };
    },
  };
  ODD.job(job);
}
})();
(() => {
// Power Cut: money, notes and promises, under a lamp that goes out at the worst moment.
{
  const { ODD } = globalThis;
  const sum = (a) => a.reduce((x, y) => x + y, 0), range = (n) => Array.from({ length: n }, (_, i) => i), swap = (a, i, v) => a.map((x, j) => (j === i ? v : x));
  const coins = (extra, soft = 1) => (extra <= 0 ? 3 : extra <= soft ? 2 : 1);

  // ---- idea 1: the book, and the money ---------------------------------------------------------
  // Part 0 of a job takes the money out of one box, the other parts put it into the rest. The book has a few lines,
  // and a line is free again once it is ticked. After every step the lights go out if that would do harm.
  const freeLine = (s) => { const k = s.page.indexOf(null); return k >= 0 ? k : s.page.findIndex((j) => s.ticked[j]); };
  const allMoved = (s, j) => s.moved[j].every(Boolean);
  const bank = (l, s, a) => {
    const [, kind, jt, it] = /^([nkm])(\d)(?:\.(\d))?$/.exec(a) || [], j = Number(jt), i = Number(it); if (!kind || !l.jobs[j]) return s;
    const calm = { ...s, bad: null }, cut = { ...s, bad: a, cuts: s.cuts + 1 }, visit = { ...calm, at: true, trips: s.trips + (s.at ? 0 : 1) };
    if (kind === 'n') { const k = freeLine(s); return s.noted[j] || k < 0 ? s : { ...visit, noted: swap(s.noted, j, true), page: swap(s.page, k, j) }; }
    if (kind === 'k') return !s.noted[j] || s.ticked[j] ? s : allMoved(s, j) ? { ...visit, ticked: swap(s.ticked, j, true) } : cut;
    if (s.moved[j][i] !== false) return s;
    return s.noted[j] ? { ...calm, at: false, moved: swap(s.moved, j, swap(s.moved[j], i, true)) } : cut;
  };
  // Finish the money that is noted, then do everything the book needs in one go.
  const nextBank = (l, s) => {
    const js = range(l.jobs.length), tick = js.find((j) => s.noted[j] && !s.ticked[j] && allMoved(s, j)), note = freeLine(s) >= 0 ? js.find((j) => !s.noted[j]) : undefined;
    const book = tick !== undefined ? `k${tick}` : note !== undefined ? `n${note}` : null, go = js.find((j) => s.noted[j] && !allMoved(s, j));
    return (s.at && book) || (go !== undefined ? `m${go}.${s.moved[go].indexOf(false)}` : book);
  };
  const tripsInAll = (l, s) => { while (!s.ticked.every(Boolean)) s = bank(l, s, nextBank(l, s)); return s.trips; };

  // ---- idea 2: which amount belongs in each box after the cut -----------------------------------
  const wrongBoxes = (l, s) => range(l.right.length).filter((b) => s.now[b] !== l.right[b]);

  // ---- idea 3: every write hangs a new card, nothing is wiped out --------------------------------
  // A move counts from its later card on. `seen` gives the card in each box for somebody who came in after moment t.
  const doneAt = (l, card) => (card.m < 0 ? 0 : Math.max(...l.moves[card.m].c));
  const seen = (l, t, out = []) => l.start.map((_, r) => { let best = -1; l.cards.forEach((k, i) => { if (k.r === r && !out.includes(i) && doneAt(l, k) <= t && (best < 0 || k.c > l.cards[best].c)) best = i; }); return best; });
  const moments = (l) => [...l.visitors.map((v) => v.t), 99];
  const needed = (l) => [...new Set(moments(l).flatMap((t) => seen(l, t)))];

  // ---- idea 4: copies cost time, a cut costs the longest stretch without one ---------------------
  const stretches = (l, at) => [...at, l.mins.length - 1].map((g, k, all) => { const from = k ? all[k - 1] + 1 : 0; return { from, to: g, mins: sum(l.mins.slice(from, g + 1)) }; });
  const longest = (l, at) => stretches(l, at).reduce((a, b) => (b.mins > a.mins ? b : a));
  const dayLong = (l, at) => sum(l.mins) + at.length * l.save + l.cuts * longest(l, at).mins;
  const bestCopies = (l) => { // the best set of places, and how many sets are that good
    let best = Infinity, sets = []; const gaps = l.mins.length - 1;
    for (let m = 0; m < 1 << gaps; m++) { const at = range(gaps).filter((g) => m >> g & 1), t = dayLong(l, at); if (t < best) { best = t; sets = []; } if (t === best) sets.push(at); }
    return { best, sets };
  };

  // ---- idea 5: hold everything before paying for anything ----------------------------------------
  // held: null when the shop has promised nothing, otherwise how many more calls it waits (99 for as long as you like).
  const call = (l, s, a) => {
    const [, kind, it] = /^([hp])(\d)$/.exec(a) || [], i = Number(it), shop = l.shops[i]; if (!kind || !shop || s.paid[i]) return s;
    if (kind === 'h' && (shop.fee === null || s.held[i] !== null)) return s;
    const held = s.held.map((n, j) => (j === i ? (kind === 'h' ? shop.lasts ?? 99 : null) : n === null || n === 99 ? n : n > 1 ? n - 1 : null)), paid = kind === 'p' ? swap(s.paid, i, true) : s.paid;
    const t = { held, paid, spent: s.spent + (kind === 'h' ? shop.fee : 0), tries: s.tries, bad: null }, open = range(l.shops.length).filter((j) => !paid[j] && held[j] === null);
    return paid.some(Boolean) && open.length ? { held: held.map(() => null), paid: paid.map(() => false), spent: t.spent, tries: s.tries + 1, bad: { a, open, paid: range(paid.length).filter((j) => paid[j]) } } : t;
  };
  // The least that must still be spent without ever being caught out, and the next call on that way.
  const cheapest = (l, start) => {
    const id = (s) => `${s.held}|${s.paid}`, best = new Map([[id(start), 0]]), todo = [{ s: start, cost: 0, first: null }];
    while (todo.length) {
      let k = 0; for (let j = 1; j < todo.length; j++) if (todo[j].cost < todo[k].cost) k = j;
      const [{ s, cost, first }] = todo.splice(k, 1); if (s.paid.every(Boolean)) return [cost, first];
      if (cost > best.get(id(s))) continue;
      for (const a of l.shops.flatMap((_, i) => [`p${i}`, `h${i}`])) {
        const t = call(l, s, a), c = cost + t.spent - s.spent; if (t === s || t.tries > s.tries || !(c < (best.get(id(t)) ?? Infinity))) continue;
        best.set(id(t), c); todo.push({ s: t, cost: c, first: first || a });
      }
    }
    return [Infinity, null];
  };

  const JOBS = ['flower', 'star', 'cake'], ITEMS = ['cake', 'flower', 'radio', 'camera', 'sandwich', 'ticket'];

  const job = {
    id: 'powercut',
    facets: [
      { nudge: (l) => ['If the lights went out now, what would tell you what to finish?', 'When you stand at the book, what else could you write there?', 'When you stand at the book, what else could you write there?', 'What could you finish before your next walk to the book?'][l.step],
        aha: (l, s) => (s.cuts ? 'In the end every move had its note first, so any cut could be put right.' : `Noted first, ticked last. ${s.trips} trips to the book, and any cut could be put right.`),
        term: 'Write-ahead log', idea: 'Write down what you are about to do, make sure the note is on disk, and only then do it. After a crash the log says what to finish. One flush can cover many jobs.',
        formula: 'flush the log → then write the data pages', use: 'Postgres, InnoDB’s redo log and SQLite in WAL mode all work this way. Group commit lets many transactions share one fsync.',
        breaks: 'Work that was confirmed is gone after a crash. Check that the flush is really on: synchronous_commit, innodb_flush_log_at_trx_commit, or a disk that says yes too early.' },
      { nudge: 'Some boxes are right already. Compare each one with its last ticked line.', aha: (l, s) => `${s.fixes} amounts written. Ticked jobs now count in full, the others not at all.`,
        term: 'Redo and undo (crash recovery)', idea: 'After a crash, changes of committed transactions may be missing from disk, and changes of unfinished ones may be there. Replay the first from the log and roll back the second.',
        formula: 'committed → redo · not committed → undo', use: 'ARIES-style recovery in InnoDB, SQL Server and Db2. Postgres only redoes: rows from unfinished transactions stay on disk but are never visible.',
        breaks: 'Starting up after a crash takes minutes. The log since the last checkpoint is long, or one huge transaction is being undone. Checkpoint more often and split giant transactions.' },
      { nudge: (l) => (l.step > 1 ? 'A line that crosses a ribbon came in halfway through that move.' : 'Follow one visitor’s line. Which card was the newest in each box then?'), aha: (l) => `Everyone counted £${l.total}, each with the cards from when they came in.`,
        term: 'Snapshots (MVCC)', idea: 'A write does not replace a row, it adds a new version. Each reader sees the newest versions committed before it started, so readers and writers do not wait for each other.',
        formula: 'visible = newest version committed before my snapshot', use: 'Postgres, InnoDB and Oracle. Backups and long reports read one steady picture while orders keep coming in.',
        breaks: 'One old open transaction keeps every dead version since then on disk, so tables swell and slow down. In Postgres look for “idle in transaction” and an old backend_xmin in pg_stat_activity.' },
      { nudge: 'Look at the longest stretch you would have to type again.', aha: (l, s) => `${s.at.length === 1 ? 'One copy' : `${s.at.length} copies`}, and a cut never costs more than ${longest(l, s.at).mins} minutes of typing.`,
        term: 'Checkpoints', idea: 'Saving costs time, and not saving costs rework after a crash. The total is lowest in between, where the time spent on saving about equals the time you expect to lose.',
        formula: 'best gap ≈ √(2 × save time × time between crashes)', use: 'Long training runs, video exports and batch jobs. Databases write checkpoints so that only the log after the last one has to be replayed.',
        breaks: 'Restarts take far too long: checkpoints are too rare. Disk writes jump on a regular beat: they come too often or in one burst. Compare recovery time with checkpoint cost.' },
      { nudge: 'When you pay for the first thing, what could still be gone?', aha: (l, s) => (s.tries ? `£${s.spent} spent on holds. Paying before the rest was promised cost you.` : `£${s.spent} spent on holds. The first payment waited until the rest was promised.`),
        term: 'Two-phase commit and sagas', idea: 'Phase one: everyone promises. Phase two: everyone acts. One party that cannot promise may act in between. A saga makes no promises: each step happens at once and has an undo, run in reverse.',
        formula: 'all prepared → commit · any refused → roll back', use: 'XA transactions across two databases. Between services: reserve stock, hold the card payment, book the courier, then confirm, with a cancel call for each step.',
        breaks: 'The coordinator dies between the phases and locks stay held: look in pg_prepared_xacts. In a saga, check that every undo can safely run twice.' },
    ],
    goal: (l) => [l.jobs?.length > 1 ? 'Move all the money safely, with as few trips to the book as possible.' : 'Move the money so that no power cut can lose any.', 'Put every box right. Ticked jobs count, the others never happened.',
      'Visitors see things as they were on arrival. Throw out cards nobody needs.', 'Place safe copies. Make the day short, even with the worst power cut.', 'Buy everything. Spend little on holds, but anything not held may sell out.'][l.facet],

    make(rng, f, step) {
      for (;;) {
        const l = this.draft(rng, f, step); if (!l) continue;
        l.facet = f; l.step = step;
        if (step) { const { status } = ODD.runLevel(this, l, this.naive(l)); if (status.won && status.tips === 3) continue; }
        return l;
      }
    },
    // One random try at a level, or nothing when it is dull.
    draft(rng, f, step) {
      // Twelve townspeople look different, and the first six also wear different colours.
      const six = rng.shuffle(range(6)).map((i) => i + 6 * rng.int(0, 1)), who = [...six, ...six.map((i) => (i + 6) % 12)], pick = () => who.shift();
      if (f === 0) {
        const jobs = [[1], rng.chance(0.5) ? [1, 2] : [2, 1], [1, 1, 1], [1, 1, 1]][step].map((n) => { const parts = range(n).map(() => rng.int(2, 9)), v = sum(parts); return { who: pick(), has: v + rng.int(3, 12), v, to: parts.map((p) => ({ who: pick(), has: rng.int(3, 19), v: p })) }; });
        const l = { facet: 0, jobs, lines: jobs.length > 1 ? 2 : 1, clerk: pick(), noted: step === 3 ? [rng.int(0, 2)] : [] }; l.par = tripsInAll(l, this.init(l));
        return l;
      }
      if (f === 1) {
        const shape = [[2, 2], [3, 2], [2, 2, 2], [2, 3, 2]][step], n = [4, 5, 4, 5][step], done = rng.shuffle([true, false, ...(shape.length > 2 ? [step === 3 || rng.chance(0.5)] : [])]);
        const start = range(n).map(() => rng.int(9, 24)), now = start.slice(), right = start.slice(), all = start.map((v) => [v]), shut = new Set(), lines = [];
        for (let j = 0; j < shape.length; j++) {
          const free = range(n).filter((b) => !shut.has(b)); if (free.length < shape[j]) return null; // an unfinished job still has its boxes to itself
          const boxes = rng.sample(free, shape[j]), parts = boxes.slice(1).map(() => rng.int(2, 6)), v = sum(parts); if (now[boxes[0]] - v < 1) return null;
          boxes.forEach((b, i) => { const to = i ? now[b] + parts[i - 1] : now[b] - v; lines.push({ j, b, from: now[b], to }); now[b] = to; all[b].push(to); if (done[j]) right[b] = to; else shut.add(b); });
        }
        if (all.some((v) => v.length < 2 || new Set(v).size < v.length) || all.filter((v) => v.length > 2).length < [0, 0, 2, 2][step]) return null;
        const left = all.map((v) => rng.pick(v)), l = { facet: 1, who: who.slice(0, n), now: left, lines, done, right }, bad = wrongBoxes(l, l); l.par = bad.length;
        const redo = bad.filter((b) => !lines.some((x) => x.b === b && !done[x.j])).length;
        return l.par !== [2, rng.int(2, 3), rng.int(2, 3), 3][step] || !redo || redo === l.par ? null : l;
      }
      if (f === 2) {
        const rows = [2, 3, 3, 4][step], cols = [4, 5, 6, 6][step], moves = [], split = [0, 0, 2, 3][step];
        const move = (r, a, b) => moves.push({ r, c: rng.chance(0.5) ? [a, b] : [b, a], v: rng.int(2, 6) * (rng.chance(0.5) ? 1 : -1) });
        if (step < 3) for (let m = 0; m < [3, 4, 3][step]; m++) { const r = rng.int(0, rows - 2), a = m < split ? rng.int(1, cols - 2) : step ? rng.int(1, cols - 1) : m + 1; move(r, a, m < split ? Math.min(cols - 1, a + rng.int(1, 2)) : a); }
        else { // two pairs of boxes that move on their own, and sometimes one move across the middle that both must wait for
          const wall = rng.chance(0.5) ? rng.int(2, 4) : 0; if (wall) move(1, wall, wall);
          for (const r of [0, 2]) for (let c = 1; c < cols;) { if (c === wall || rng.chance(0.25)) { c++; continue; } const b = Math.min(wall > c ? wall - 1 : cols - 1, c + rng.int(0, 2)); move(r, c, b); c = b + 1; }
          if (moves.length !== 5 || moves.filter((m) => m.c[0] !== m.c[1]).length !== split) return null;
        }
        moves.sort((p, q) => Math.max(...p.c) - Math.max(...q.c));
        // Moves that share a box follow each other. The later one starts when the earlier one is finished.
        for (let p = 0; p < moves.length; p++) for (let q = p + 1; q < moves.length; q++) if (Math.abs(moves[p].r - moves[q].r) < 2 && !(Math.max(...moves[p].c) < Math.min(...moves[q].c))) return null;
        const start = range(rows).map(() => rng.int(8, 19)), amount = start.slice(), cards = start.map((v, r) => ({ r, c: 0, v, m: -1 }));
        moves.forEach((x, m) => [0, 1].forEach((i) => { const r = x.r + i; amount[r] += i ? x.v : -x.v; cards.push({ r, c: x.c[i], v: amount[r], m }); })); if (cards.some((k, i) => k.v < 1 || cards.some((q, j) => j < i && q.r === k.r && q.v === k.v))) return null; // two equal amounts on a rope would be one card too many
        // Every set of arrival times that is worth playing: on the harder levels most visitors come in while a move is half done.
        const l = { facet: 2, who: who.slice(0, rows), start, moves, cards, cols, total: sum(start) }, late = [0, 0, 1, 2][step], amid = (t) => moves.some((m) => Math.min(...m.c) <= t && t < Math.max(...m.c)), views = [...range(cols - 1), 99].map((t) => seen(l, t));
        const good = range(1 << (cols - 1)).map((m) => range(cols - 1).filter((t) => m >> t & 1)).filter((ts) => { const all = [...ts, cols - 1].map((t) => views[t]); return ts.length === [1, 2, 2, 3][step] && ts.filter(amid).length >= late && new Set(all.map(String)).size > ts.length && cards.length - new Set(all.flat()).size >= [4, 3, 2, 4][step]; });
        if (!good.length) return null;
        l.visitors = rng.pick(good).map((t, i) => ({ t, who: who[rows + i] })); l.par = needed(l).length;
        return l;
      }
      if (f === 3) {
        const n = [4, rng.int(8, 9), rng.int(7, 8), rng.int(8, 9)][step], same = rng.int(2, 3), l = { facet: 3, mins: range(n).map(() => (step === 0 ? 3 : step === 1 ? same : rng.int(1, 6))), save: step ? rng.int(2, 4) : 2, cuts: step === 3 ? 2 : 1 };
        const { best, sets } = bestCopies(l); l.par = best;
        return sets.length > 1 || sets[0].length < [1, 2, 2, 3][step] || (step > 1 && new Set(l.mins).size < 4) ? null : l;
      }
      const n = [2, 3, 4, 4][step], fees = rng.sample([2, 3, 4, 5, 6, 7, 8, 9], n), items = rng.sample(ITEMS, n), l = { facet: 4, shops: range(n).map((i) => ({ who: pick(), item: items[i], fee: fees[i], lasts: step === 3 ? rng.int(2, 5) : null })) };
      if (step === 2) l.shops[rng.int(1, 3)].fee = null;
      l.par = cheapest(l, this.init(l))[0]; if (l.par === Infinity) return null;
      if (step === 3) { // going down the line must not be enough, and nothing should have to be held twice
        const top = fees.indexOf(Math.max(...fees)), rest = range(n).filter((i) => i !== top), end = [...rest.map((i) => `h${i}`), `p${top}`, ...rest.map((i) => `p${i}`)].reduce((s, a) => call(l, s, a), this.init(l));
        if (end.tries === 0 && end.paid.every(Boolean) || l.par > sum(fees) - Math.min(...fees)) return null;
      }
      return l;
    },

    init(l) {
      return [() => ({ noted: l.jobs.map((_, j) => l.noted.includes(j)), ticked: l.jobs.map(() => false), moved: l.jobs.map((j) => [false, ...j.to.map(() => false)]), page: range(l.lines).map((k) => l.noted[k] ?? null), at: false, trips: 0, cuts: 0, bad: null }), () => ({ now: l.now, fixes: 0, tries: 0, bad: [], over: false }),
        () => ({ out: [], tries: 0, bad: null }), () => ({ at: [], over: false }), () => ({ held: l.shops.map(() => null), paid: l.shops.map(() => false), spent: 0, tries: 0, bad: null })][l.facet]();
    },

    // Actions: n0 note job 0, m0.1 move its part 1, k0 tick it. b3 or a3 writes the before or after amount of line 3.
    // A plain number throws out a card or turns a copy on and off. h1 holds at shop 1, p1 pays there. 'go' is the big button.
    act(l, s, a) {
      const f = l.facet; if (this.status(l, s).over) return s;
      if (f === 0) return bank(l, s, a);
      if (f === 4) return call(l, s, a);
      if (f === 1) {
        if (a === 'go') { const bad = wrongBoxes(l, s); return bad.length ? { ...s, bad, tries: s.tries + 1 } : { ...s, bad: [], over: true }; }
        const [, side, k] = /^([ab])(\d)$/.exec(a) || [], line = l.lines[k]; return line ? { ...s, now: swap(s.now, line.b, side === 'a' ? line.to : line.from), fixes: s.fixes + 1, bad: [] } : s;
      }
      if (f === 2) return !l.cards[a] || s.out.includes(a) ? s : needed(l).includes(a) ? { ...s, bad: a, tries: s.tries + 1 } : { ...s, out: [...s.out, a], bad: null };
      if (a === 'go') return { ...s, over: true };
      return Number.isInteger(a) && a >= 0 && a < l.mins.length - 1 ? { ...s, at: s.at.includes(a) ? s.at.filter((g) => g !== a) : [...s.at, a].sort((x, y) => x - y) } : s;
    },
    status(l, s) {
      const f = l.facet, end = (over, tips, text) => ({ over, won: over, tips: Math.max(1, tips), text });
      if (f === 0) return end(s.ticked.every(Boolean), coins(tripsInAll(l, s) - l.par) - s.cuts, `${s.trips} ${s.trips === 1 ? 'trip' : 'trips'} to the book, best is ${l.par}`);
      if (f === 1) return end(s.over, coins(s.fixes + wrongBoxes(l, s).length - l.par) - s.tries, `${s.fixes} written, best is ${l.par}`);
      if (f === 2) return end(s.out.length === l.cards.length - l.par, 3 - s.tries, `${l.cards.length - s.out.length} cards left, best is ${l.par}`);
      if (f === 3) return end(s.over, s.over ? coins(dayLong(l, s.at) - l.par, 2) : 3, `${dayLong(l, s.at)} min, best is ${l.par}`);
      return end(s.paid.every(Boolean), coins(s.spent + cheapest(l, s)[0] - l.par, 2) - s.tries, `£${s.spent} on holds, best is £${l.par}`);
    },
    solve(l, s = this.init(l)) {
      const f = l.facet, moves = []; if (this.status(l, s).tips < 3) return null;
      if (f === 0 || f === 4) { while (!this.status(l, s).over) { const a = f ? cheapest(l, s)[1] : nextBank(l, s); moves.push(a); s = this.act(l, s, a); } return moves; }
      if (f === 1) return [...wrongBoxes(l, s).map((b) => { const k = l.lines.findIndex((x) => x.b === b && (x.to === l.right[b] || x.from === l.right[b])); return `${l.lines[k].to === l.right[b] ? 'a' : 'b'}${k}`; }), 'go'];
      if (f === 2) { const keep = needed(l); return range(l.cards.length).filter((i) => !keep.includes(i) && !s.out.includes(i)); }
      const [want] = bestCopies(l).sets; return [...range(l.mins.length - 1).filter((g) => want.includes(g) !== s.at.includes(g)), 'go'];
    },
    // The obvious way: money first, or one job at a time; replay every line; throw out the oldest; copy after every page; pay first.
    naive(l) {
      const f = l.facet;
      if (f === 0) return l.jobs.flatMap((j, n) => { const go = [0, ...j.to.map((_, i) => i + 1)].map((i) => `m${n}.${i}`); return l.jobs.length > 1 ? [`n${n}`, ...go, `k${n}`] : [...go, `n${n}`, ...go, `k${n}`]; });
      if (f === 1) return [...l.lines.map((x, k) => `${l.done[x.j] ? 'a' : 'b'}${k}`), 'go'];
      if (f === 2) { const last = seen(l, 99); return range(l.cards.length).filter((i) => !last.includes(i)).sort((p, q) => l.cards[p].c - l.cards[q].c); }
      if (f === 3) return [...range(l.mins.length - 1), 'go'];
      const moves = ['p0', ...l.shops.map((_, i) => `h${i}`), ...range(l.shops.length).sort((p, q) => (l.shops[q].fee === null) - (l.shops[p].fee === null)).map((i) => `p${i}`)]; let s = moves.reduce((t, a) => this.act(l, t, a), this.init(l));
      while (!s.paid.every(Boolean)) { const a = cheapest(l, s)[1]; moves.push(a); s = this.act(l, s, a); } return moves;
    },

    view(K, stage, l, act) {
      const f = l.facet, put = (g, ...kids) => { g.append(...kids.flat(3).filter(Boolean)); return g; }, face = (...kids) => put(K.el('g', { class: 'face' }), ...kids);
      const at = (x, y, size, ...kids) => K.el('g', { transform: `translate(${x} ${y}) scale(${size / 48})` }, ...kids);
      const pen = (x, y, size) => at(x, y, size, K.path('M-17 18-12 5 8-15 16-7-4 13Z', 'rose', { stroke: 'on', 'stroke-width': 3, 'stroke-linejoin': 'round' }), K.path('M-17 18-14 9-8 15Z', 'on'), K.path('M12-11 16-7-4 13-8 9Z', 'rose-d'));
      const check = (x, y, size, colour = 'on') => at(x, y, size, K.path('M-15 1-5 12 16-13', 'none', { stroke: colour, 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      const box = (x, y, size, on) => [K.rect(x - size / 2, y - size / 2, size, size, 'paper', 6, { stroke: 'on', 'stroke-width': 2.5 }), on && check(x + 2, y - 2, size + 4)];
      const arrow = (x, y, w = 20) => K.path(`M${x - w / 2} ${y}H${x + w / 2}M${x + w / 2 - 6} ${y - 6}l6 6-6 6`, 'none', { stroke: 'on', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      const slab = (w, h, fill, r = 12) => [K.rect(-w / 2, -h / 2 + 4, w, h, `${fill}-d`, r), K.rect(-w / 2, -h / 2, w, h, fill, r)];
      const air = K.g(); air.style.pointerEvents = 'none';
      const fly = async (piece, from, to, ms = 240) => { const g = put(K.g(...from), piece); air.append(g); await g.move(...to, ms); g.remove(); };
      const money = (v) => put(K.g(), K.art('coin', 0, 0, 30), K.text(0, 24, `£${v}`, { size: 16, weight: 700 }));

      // The lamp hangs in the same corner on every board. A cut puts the whole board in the dark for a moment.
      const lamp = K.g(29, 0), night = K.rect(0, 0, 360, 460, 'on', 26, { opacity: 0.78 }); night.style.pointerEvents = 'none';
      const light = (on) => { K.clear(lamp); put(lamp, on && K.circle(0, 40, 25, 'butter', { opacity: 0.4 }), K.line(0, 2, 0, 20, 'soft', 3), K.el('g', { transform: 'translate(0 36) rotate(180)' }, K.art(on ? 'bulb' : 'bulboff', 0, 0, 38))); };
      const cut = async (ms = 380) => { K.sfx('whoosh'); light(false); air.append(night); await K.wait(ms); night.remove(); light(true); };
      light(true);

      // ---- idea 1: the book above, the money below, and somebody who walks between them ----
      if (f === 0) {
        const lh = l.lines === 1 ? 62 : 48, bookH = lh * l.lines + 14, top = bookH + 24, units = sum(l.jobs.map((j) => j.to.length)), uh = Math.min(units > 1 ? 186 : 250, (448 - top - 8 * (l.jobs.length - 1)) / units), lineY = (k) => 17 + lh * (k + 0.5);
        let y = top + (448 - top - uh * units - 8 * (l.jobs.length - 1)) / 2; const tops = l.jobs.map((j) => { const t = y; y += uh * j.to.length + 8; return t; }), mid = (j) => tops[j] + uh * l.jobs[j].to.length / 2, partY = (j, i) => (i ? tops[j] + uh * (i - 0.5) : mid(j)), partX = (i) => (i ? 206 : 148), noteX = 322;
        const lines = K.g(), cards = K.g(), clerk = K.g(29, 300), hand = K.g(), TH = Math.min(units > 1 ? 84 : 170, uh - 22), pic = units > 1 ? 30 : 42, artY = -Math.min(TH * 0.14, 18);
        put(stage, lamp, K.rect(8, 74, 42, 376, 'well', 21), K.line(29, 98, 29, 426, 'line', 4, { 'stroke-dasharray': '1 11' }), K.rect(58, 14, 292, bookH, 'lilac-d', 12), K.rect(58, 10, 292, bookH, 'lilac', 12), K.rect(78, 16, 266, bookH - 12, 'paper', 6), range(l.lines * 2).map((i) => K.circle(68, 17 + lh * (i + 0.5) / 2, 3.5, 'paper')), lines, l.jobs.map((j, n) => K.rect(58, tops[n], 292, uh * j.to.length, 'well', 14)), cards);
        let cur = null;
        const tickers = range(l.lines).map((k) => K.tap(K.g(318, lineY(k)), () => cur.page[k] !== null && act(`k${cur.page[k]}`), `Tick line ${k + 1}`));
        const notes = l.jobs.map((_, j) => K.tap(K.g(noteX, mid(j)), () => act(`n${j}`), `Note job ${j + 1} in the book`)), parts = l.jobs.map((job1, j) => [0, ...job1.to.map((_, i) => i + 1)].map((i) => K.tap(K.g(partX(i), partY(j, i)), () => act(`m${j}.${i}`), i ? `Put £${job1.to[i - 1].v} in` : `Take £${job1.v} out`)));
        put(stage, tickers, notes, parts, clerk, air); put(clerk, K.person(l.clerk, 0, 0, 42), hand);
        const tile = (g, w, fill, art, word, done) => { K.clear(g); put(g, face(done ? K.rect(-w / 2, -TH / 2, w, TH, 'sage', 11) : slab(w, TH, fill, 11), done ? check(0, artY, 24) : art, K.text(0, Math.min(TH * 0.28, 34), word, { size: w > 50 ? 17 : 15, weight: 700, fill: 'on' }))); };
        const till = (x, yy, who, amount) => { const z = Math.min(units > 1 ? 58 : 76, uh * 0.52), up = units > 1 ? uh * 0.16 : 24, low = yy - up + z / 2 + 4; return [K.person(who, x, yy - up, z), K.rect(x - 26, low, 52, 28, 'paper', 7), K.text(x, low + 14, `£${amount}`, { size: 17, weight: 700, fill: 'on' })]; };
        const paint = (s) => {
          cur = s; K.clear(lines); K.clear(cards); K.clear(hand);
          s.page.forEach((j, k) => {
            const yy = lineY(k), g = tickers[k], job1 = l.jobs[j]; K.clear(g); g.style.pointerEvents = job1 && !s.ticked[j] ? '' : 'none';
            if (k) lines.append(K.line(88, yy - lh / 2, 336, yy - lh / 2, 'paper-d', 2));
            if (!job1) { put(lines, K.text(200, yy, 'an empty line', { size: 16, weight: 500, fill: 'on' })); lines.lastChild.style.opacity = 0.6; put(g, K.rect(-21, -21, 42, 42, 'transparent')); return; }
            if (s.ticked[j]) lines.append(K.rect(84, yy - lh / 2 + 3, 254, lh - 6, 'sage', 8));
            put(lines, K.person(job1.who, 104, yy, 34), K.text(140, yy, `£${job1.v}`, { size: 18, weight: 700, fill: 'on' }), arrow(172, yy), job1.to.map((p, i) => K.person(p.who, 204 + i * 34, yy, 34)));
            put(g, face(K.rect(-21, -21, 42, 42, 'transparent'), box(0, 0, 30, s.ticked[j])));
          });
          // After a cut, whatever was missing stays marked until the next step.
          const full = freeLine(s) < 0, why = (j, kind) => s.bad && s.bad[0] === kind && Number(s.bad[1]) === j;
          l.jobs.forEach((job1, j) => {
            put(cards, till(88, mid(j), job1.who, job1.has - (s.moved[j][0] ? job1.v : 0)), job1.to.map((p, i) => till(264, partY(j, i + 1), p.who, p.has + (s.moved[j][i + 1] ? p.v : 0))));
            tile(notes[j], 48, why(j, 'm') ? 'rose' : 'butter', pen(0, artY, pic), s.noted[j] ? 'noted' : 'note', s.noted[j]); notes[j].style.opacity = full && !s.noted[j] ? 0.45 : 1;
            parts[j].forEach((g, i) => tile(g, 54, why(j, 'k') ? 'rose' : i ? 'sky' : 'peach', K.art('coin', 0, artY, pic), i ? `+£${job1.to[i - 1].v}` : `−£${job1.v}`, s.moved[j][i]));
          });
          const held = sum(l.jobs.map((job1, j) => (s.moved[j][0] ? job1.v : 0) - sum(job1.to.map((p, i) => (s.moved[j][i + 1] ? p.v : 0))))); if (held > 0) put(hand, K.art('coin', 0, 34, 26), K.text(0, 55, `£${held}`, { size: 15, weight: 700 }));
        };
        const homeY = (a) => (a[0] === 'm' ? Math.max(170, Math.min(390, partY(Number(a[1]), Number(a[3])))) : 100), spot = (s, a) => { const j = Number(a[1]); return a[0] === 'n' ? [noteX, mid(j)] : a[0] === 'k' ? [318, lineY(s.page.indexOf(j))] : [partX(Number(a[3])), partY(j, Number(a[3]))]; };
        clerk.at(29, 300);
        return {
          async draw(s, prev, a) {
            if (!prev) { clerk.at(29, s.at ? 100 : 300); return paint(s); }
            const j = Number(a[1]), i = Number(a[3]), [x, yy] = spot(prev, a), bad = s.bad === a && s.cuts > prev.cuts; cur = s;
            if (Math.abs(clerk.y0 - homeY(a)) > 4) await clerk.move(29, homeY(a), 170);
            if (a[0] === 'm') { K.sfx(bad ? 'tap' : 'place'); const v = i ? l.jobs[j].to[i - 1].v : l.jobs[j].v, me = [40, homeY(a)]; await fly(money(v), i ? me : [88, mid(j)], i ? [bad ? 180 : 264, yy] : me, 230); } else { K.sfx('tap'); await fly(pen(0, 0, 34), [40, 100], [a[0] === 'n' ? (bad ? x : 200) : x, lineY((a[0] === 'n' ? s : prev).page.indexOf(j))], 200); }
            if (bad) { await cut(); K.sfx('no'); K.float(air, a[0] === 'k' ? 262 : 200, yy, a[0] === 'k' ? 'not moved yet' : `£${i ? l.jobs[j].to[i - 1].v : l.jobs[j].v} lost, no note`, 'bad'); await (a[0] === 'k' ? tickers[prev.page.indexOf(j)] : parts[j][i]).shake(320); return paint(s); }
            paint(s); await (a[0] === 'n' ? notes[j] : a[0] === 'k' ? tickers[s.page.indexOf(j)] : parts[j][i]).pop(130);
            if (s.ticked.every(Boolean)) { await cut(320); K.sfx('coin'); K.float(air, 204, top + 40, 'nothing lost', 'good'); await K.wait(300); }
            return undefined;
          },
          where: (s, a) => [{ tap: spot(s, a) }],
        };
      }

      // ---- idea 2: what the boxes hold after the cut, and what the book says ----
      if (f === 1) {
        const n = l.who.length, bw = 288 / n, bx = (b) => 62 + bw * (b + 0.5), groups = l.done.map((_, j) => l.lines.filter((x) => x.j === j).length), rh = Math.min(62, (292 - 8 * (groups.length - 1)) / l.lines.length), rowY = (k) => 95 + (292 - rh * l.lines.length - 8 * (groups.length - 1)) / 2 + rh * (k + 0.5) + 8 * l.lines[k].j, H = rh - 7, SIDE = { b: 176, a: 290 };
        put(stage, lamp); const boxes = l.who.map((_, b) => { const g = K.g(bx(b), 46); stage.append(g); return g; });
        l.done.forEach((ok, j) => { const k = l.lines.findIndex((x) => x.j === j), a = rowY(k) - rh / 2, h = rh * groups[j], c = a + h / 2; put(stage, K.rect(10, a + 4, 340, h, 'paper-d', 12), K.rect(10, a, 340, h, 'paper', 12), K.art(JOBS[j], 38, c - 20, 40), box(38, c + 20, 28, ok)); });
        const taps = l.lines.map((x, k) => { put(stage, K.person(l.who[x.b], 100, rowY(k), Math.min(40, rh - 6)), arrow(233, rowY(k), 24)); return ['b', 'a'].map((side) => { const g = K.tap(K.g(SIDE[side], rowY(k)), () => act(`${side}${k}`), `Write £${side === 'a' ? x.to : x.from}`); put(g, K.rect(-41, -rh / 2, 82, rh, 'transparent'), face(slab(82, H - 3, side === 'a' ? 'sky' : 'peach', 9), K.text(0, 0, `£${side === 'a' ? x.to : x.from}`, { size: 19, weight: 700, fill: 'on' }))); stage.append(g); return g; }); });
        const go = K.btn({ x: 180, y: 424, w: 160, label: 'Open up', on: () => act('go') }); put(stage, go, air);
        const paint = (s) => { boxes.forEach((g, b) => { const bad = s.bad.includes(b), w = bw - 8; K.clear(g); put(g, K.person(l.who[b], 0, -14, 46), K.rect(-w / 2, 7, w, 34, bad ? 'rose-d' : 'butter-d', 9), K.rect(-w / 2, 4, w, 33, bad ? 'rose' : 'butter', 9), K.text(0, 21, `£${s.now[b]}`, { size: 19, weight: 700, fill: 'on' })); }); go.set({ dim: s.over }); };
        return {
          async draw(s, prev, a) {
            if (!prev) return paint(s);
            if (a === 'go') {
              paint(s); if (s.over) { K.sfx('coin'); await Promise.all(boxes.map((g) => g.pop(260))); await K.wait(250); return undefined; }
              K.sfx('no'); s.bad.forEach((b) => { const gap = s.now[b] - l.right[b]; K.float(air, bx(b), 92, gap > 0 ? `£${gap} over` : `£${-gap} short`, 'bad'); }); await Promise.all(s.bad.map((b) => boxes[b].shake(340))); return undefined;
            }
            const k = Number(a[1]), x = l.lines[k]; K.sfx('place'); await fly(K.text(0, 0, `£${a[0] === 'a' ? x.to : x.from}`, { size: 22, weight: 700 }), [SIDE[a[0]], rowY(k)], [bx(x.b), 66], 260); paint(s); await boxes[x.b].pop(140); return undefined;
          },
          where: (s, a) => [{ tap: a === 'go' ? [180, 424] : [SIDE[a[0]], rowY(Number(a[1]))] }],
        };
      }

      // ---- idea 3: a rope of cards for each box, time runs to the right ----
      if (f === 2) {
        const rows = l.start.length, pitch = 218 / (l.cols - 1), cx = (c) => 70 + c * pitch, W = Math.min(50, pitch - 9), H = [84, 62, 50][rows - 2], ry = (r) => (rows === 2 ? [158, 308] : rows === 3 ? [124, 230, 336] : [106, 187, 268, 349])[r], lineX = (t) => (t === 99 ? 323 : cx(t) + pitch / 2), when = moments(l);
        put(stage, lamp, range(rows).map((r) => [K.path(`M44 ${ry(r) - H / 2 - 6}Q180 ${ry(r) - H / 2 + 6} 340 ${ry(r) - H / 2 - 6}`, 'none', { stroke: 'line', 'stroke-width': 4 }), K.person(l.who[r], 26, ry(r), 42)]));
        const ribbons = l.moves.map((m) => K.line(cx(m.c[0]), ry(m.r) + H / 2, cx(m.c[1]), ry(m.r + 1) - H / 2, 'butter-d', 8)); put(stage, ribbons);
        const heads = when.map((t, i) => { const g = K.g(lineX(t), 40); put(stage, K.line(lineX(t), t === 99 ? 78 : 66, lineX(t), 384, 'ink', 2.5, { 'stroke-dasharray': '1 7' }), g); put(g, t === 99 ? [K.art('door', 0, -6, 42), K.text(0, 24, 'later', { size: 14, weight: 500 })] : K.person(l.visitors[i].who, 0, 0, Math.min(46, pitch + 2))); return g; });
        const holes = K.g(), cards = l.cards.map((k, i) => K.tap(K.g(cx(k.c), ry(k.r)), () => act(i), `Card £${k.v}`)), rack = K.g(), bin = K.g(); put(stage, holes, rack, K.rect(10, 398, 340, 52, 'well', 16), bin, air);
        const paintCard = (i, fill = 'paper') => { const g = cards[i], k = l.cards[i]; K.clear(g); put(g, face(slab(W, H, fill, 8), K.circle(0, -H / 2 + 4, 4, 'rose-d'), K.text(0, 3, `£${k.v}`, { size: W > 40 ? 18 : 16, weight: 700, fill: 'on' }))); };
        const binX = (k) => 116 + k * Math.min(34, 220 / Math.max(6, l.cards.length - l.par));
        const needs = (i) => when.findIndex((t) => seen(l, t).includes(i)); // the first visitor who still needs this card
        const paint = (s) => {
          ribbons.forEach((r, m) => r.setAttribute('opacity', l.cards.some((k, i) => k.m === m && s.out.includes(i)) ? 0.25 : 1)); // a move is history once a card of it is gone
          K.clear(holes); K.clear(bin); rack.replaceChildren(...cards.filter((_, i) => !s.out.includes(i))); cards.forEach((g, i) => { if (s.out.includes(i)) holes.append(K.rect(cx(l.cards[i].c) - W / 2, ry(l.cards[i].r) - H / 2, W, H, 'none', 8, { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '4 5' })); else paintCard(i); });
          if (s.bad !== null) { // what that visitor would have counted without the card, until the next move
            const v = needs(s.bad), left = seen(l, when[v], [...s.out, s.bad]);
            put(bin, K.rect(10, 398, 340, 52, 'rose', 16), when[v] === 99 ? K.art('door', 44, 424, 38) : K.person(l.visitors[v].who, 44, 426, 40), K.text(200, 424, left.includes(-1) ? 'would find this box empty' : `would count £${sum(left.map((c) => l.cards[c].v))}, not £${l.total}`, { size: 18, weight: 700, fill: 'on' })); return;
          }
          put(bin, at(44, 424, 40, K.path('M-15-10H15L11 20H-11Z', 'lilac'), K.path('M4-10H15L11 20H5Z', 'lilac-d'), K.rect(-19, -17, 38, 7, 'lilac-d', 3), K.rect(-6, -22, 12, 6, 'lilac-d', 2)), s.out.length ? s.out.map((i, k) => K.el('g', { transform: `translate(${binX(k)} 424) rotate(${k % 2 ? 9 : -8})` }, K.rect(-12, -16, 24, 32, 'paper', 4), K.circle(0, -12, 2.5, 'rose-d'), K.line(-6, 0, 6, 0, 'paper-d', 3), K.line(-6, 7, 3, 7, 'paper-d', 3))) : K.text(200, 424, 'nothing thrown out yet', { size: 16, weight: 500, fill: 'soft' }));
        };
        return {
          async draw(s, prev, i) {
            if (!prev) return paint(s);
            const k = l.cards[i];
            if (s.tries > prev.tries) {
              // Somebody still needs it. Show whose count goes wrong without it.
              const v = needs(i); K.sfx('no'); await cards[i].move(cx(k.c), ry(k.r) + 16, 120); paint(s);
              seen(l, when[v]).forEach((c) => paintCard(c, 'rose')); await Promise.all([heads[v].shake(420), cards[i].move(cx(k.c), ry(k.r), 260)]); await K.wait(260); return paint(s);
            }
            K.sfx('soft'); cards[i].remove(); const ghost = put(K.g(), slab(W, H, 'paper', 8), K.text(0, 3, `£${k.v}`, { size: 16, weight: 700, fill: 'on' })); await fly(ghost, [cx(k.c), ry(k.r)], [binX(s.out.length - 1), 424], 260); paint(s);
            if (job.status(l, s).over) for (const [v, t] of when.entries()) { const mine = seen(l, t); cards.forEach((_, c) => !s.out.includes(c) && paintCard(c, mine.includes(c) ? 'butter' : 'paper')); K.sfx('tap'); K.float(air, lineX(t), 84, `£${l.total}`, 'good'); await heads[v].pop(360); }
            return undefined;
          },
          where: (s, i) => [{ tap: [cx(l.cards[i].c), ry(l.cards[i].r)] }],
        };
      }

      // ---- idea 4: a day of typing, with places for a safe copy between the pages ----
      if (f === 3) {
        const n = l.mins.length, pitch = 336 / n, px = (i) => 12 + pitch * (i + 0.5), gx = (g) => 12 + pitch * (g + 1), base = 276, unit = Math.min(50, 172 / Math.max(...l.mins)), w = pitch - 8, scale = 326 / Math.max(sum(l.mins) * (1 + l.cuts), dayLong(l, range(n - 1)));
        put(stage, lamp, K.rect(58, 12, 292, 48, 'well', 14), K.art('safe', 82, 36, 34), K.text(102, 36, `takes ${l.save} min`, { size: 16, anchor: 'start' }), K.art('bulboff', 232, 37, 34), K.text(252, 36, l.cuts > 1 ? `${l.cuts} power cuts` : '1 power cut', { size: 16, anchor: 'start' }));
        const pages = l.mins.map((m, i) => { const h = m * unit, g = K.g(px(i), base); put(stage, g); return put(g, K.rect(-w / 2, -h + 4, w, h, 'paper-d', 5), K.rect(-w / 2, -h, w, h, 'paper', 5), range(m).map((k) => [0.3, 0.62].map((d, z) => K.line(-w / 2 + 6, -h + unit * (k + d), w / 2 - (z ? 12 : 6), -h + unit * (k + d), 'sky-d', 3))), K.text(0, -h - 11, pitch > 60 ? `${m} min` : `${m}`, { size: 16 })); });
        const marks = K.g(), spots = range(n - 1).map((g) => K.tap(K.g(gx(g), 316), () => act(g), `Safe copy after page ${g + 1}`)), bar = K.g(), go = K.btn({ x: 180, y: 424, w: 160, label: 'Lights out', on: () => act('go') }); put(stage, marks, spots, bar, go, air);
        const paint = (s) => {
          K.clear(marks); K.clear(bar); const worst = longest(l, s.at);
          put(marks, s.at.map((g) => K.line(gx(g), 88, gx(g), 296, 'lilac-d', 4)), K.line(px(worst.from) - w / 2 + 2, base + 11, px(worst.to) + w / 2 - 2, base + 11, 'bad', 6));
          spots.forEach((g, i) => { const on = s.at.includes(i), r = Math.min(17, pitch / 2 - 3); K.clear(g); put(g, face(K.rect(-Math.min(28, pitch / 2), -22, Math.min(56, pitch), 44, 'transparent'), on ? K.art('safe', 0, 0, Math.min(42, pitch + 2)) : [K.circle(0, 0, r, 'none', { stroke: 'soft', 'stroke-width': 2, 'stroke-dasharray': '4 4' }), K.path('M-5 0H5M0-5V5', 'none', { stroke: 'soft', 'stroke-width': 3, 'stroke-linecap': 'round' })])); });
          put(bar, K.rect(10, 346, 340, 42, 'well', 12)); let x = 17; const seg = (mins, fill) => { const long = mins * scale; put(bar, K.rect(x, 352, Math.max(1.5, long - 2), 30, fill, 5)); x += long; return x - long / 2; };
          l.mins.forEach((m, i) => { seg(m, 'sky'); if (s.at.includes(i)) seg(l.save, 'lilac-d'); }); range(l.cuts).forEach(() => { const m = seg(worst.mins, 'rose'); if (worst.mins * scale > 48) put(bar, K.text(m, 367, 'again', { size: 15, fill: 'on' })); }); go.set({ dim: s.over });
        };
        return {
          async draw(s, prev, a) {
            if (!prev) return paint(s);
            if (a !== 'go') { K.sfx(s.at.includes(a) ? 'place' : 'soft'); paint(s); await spots[a].pop(130); return undefined; }
            const worst = longest(l, s.at), span = range(worst.to - worst.from + 1).map((k) => worst.from + k), ms = Math.min(90, 1500 / (n + l.cuts * span.length)), type = async (i) => { pages[i].style.opacity = 1; K.sfx('tap'); await K.wait(ms); }; go.set({ dim: true });
            pages.forEach((g) => { g.style.opacity = 0.2; });
            for (let i = 0; i < n; i++) { await type(i); if (i === worst.to) for (let c = 0; c < l.cuts; c++) { await cut(260); span.forEach((k) => { pages[k].style.opacity = 0.2; }); await K.wait(90); for (const k of span) await type(k); } }
            paint(s); K.sfx('coin'); await K.wait(250); return undefined;
          },
          where: (s, a) => [{ tap: a === 'go' ? [180, 424] : [gx(a), 316] }],
        };
      }

      // ---- idea 5: a row of shops that keep nothing for you unless they promised to ----
      const n = l.shops.length, small = n === 4, W = small || n === 2 ? 166 : 110, H = small ? 184 : 372, cols = small ? 2 : n, spot = (i) => [180 + (i % cols - (cols - 1) / 2) * (W + 6), small ? 166 + Math.floor(i / 2) * 192 : 260], bw = small ? 74 : W - 20;
      const holdAt = (i) => { const [x, y] = spot(i); return small ? [x - 39, y + 62] : [x, y + 74]; }, payAt = (i) => { const [x, y] = spot(i); return small ? [x + 39, y + 62] : [x, y + 142]; }, itemAt = (i) => { const [x, y] = spot(i); return small ? [x + 36, y - 38] : [x, y - 22]; }, bagX = (i) => 86 + i * 44;
      const fronts = l.shops.map((_, i) => K.g(...spot(i))), top = K.g(), bh = small ? 46 : 56;
      const holds = l.shops.map((shop, i) => { const [x, y] = holdAt(i); return K.btn({ x, y, w: bw, h: bh, size: 17, label: `Hold £${shop.fee}`, on: () => act(`h${i}`) }); }), pays = l.shops.map((_, i) => { const [x, y] = payAt(i); return K.btn({ x, y, w: bw, h: bh, size: 17, label: 'Pay', fill: 'sky', on: () => act(`p${i}`) }); });
      put(stage, lamp, K.rect(58, 10, 292, 50, 'well', 16), top, fronts, holds.filter((_, i) => l.shops[i].fee !== null), pays, air);
      const front = (s, i, sold) => {
        const g = fronts[i], shop = l.shops[i], paid = s.paid[i], held = s.held[i], fill = sold ? 'rose' : paid || held !== null ? 'sage' : 'paper', stripes = Math.round(W / 22), sw = W / stripes; K.clear(g);
        const word = sold ? 'sold out' : paid ? 'paid' : held === 99 ? 'held for you' : held !== null ? `held, ${held} ${held === 1 ? 'call' : 'calls'} left` : shop.fee === null ? 'never holds' : shop.lasts ? `holds for ${shop.lasts} calls` : 'nothing held';
        put(g, slab(W, H, fill, 14), range(stripes).map((k) => K.path(`M${-W / 2 + k * sw} ${-H / 2 + 2}h${sw}v18a${sw / 2} ${sw / 2} 0 0 1 ${-sw} 0Z`, k % 2 ? 'peach' : 'rose-d')), K.person(shop.who, small ? -36 : 0, small ? -31 : -108, small ? 54 : 74), !paid && !sold && K.art(shop.item, small ? 36 : 0, small ? -32 : -22, small ? 54 : 70), paid && check(small ? 36 : 0, small ? -38 : -22, 44), sold && at(small ? 36 : 0, small ? -38 : -22, 44, K.path('M-14-14 14 14M14-14-14 14', 'none', { stroke: 'bad', 'stroke-width': 8, 'stroke-linecap': 'round' })), K.text(0, small ? 14 : 30, word, { size: 16, weight: 500, fill: 'on', w: W - 14, lines: small ? 1 : 2 }));
        if (shop.fee !== null) holds[i].set(held !== null || paid ? { dim: true, label: 'Held', fill: 'sage' } : { dim: false, label: `Hold £${shop.fee}`, fill: 'butter' }); pays[i].set({ dim: paid, label: paid ? 'Paid' : 'Pay', fill: paid ? 'sage' : 'sky' });
      };
      const paint = (s) => { l.shops.forEach((_, i) => front(s, i)); K.clear(top); put(top, l.shops.map((shop, i) => (s.paid[i] ? K.art(shop.item, bagX(i), 35, 38) : K.circle(bagX(i), 35, 17, 'none', { stroke: 'soft', 'stroke-width': 2, 'stroke-dasharray': '4 5' }))), K.art('coin', 290, 35, 30), K.text(308, 35, `£${s.spent}`, { size: 19, weight: 700, anchor: 'start' })); };
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          const i = Number(a[1]), bad = s.tries > prev.tries;
          if (a[0] === 'h') { K.sfx('tap'); await fly(K.art('coin', 0, 0, 32), holdAt(i), [290, 35], 230); } else { K.sfx('place'); await fly(K.art(l.shops[i].item, 0, 0, 54), itemAt(i), [bagX(i), 35], 260); }
          if (bad) {
            const then = { ...prev, held: prev.held.map((h, j) => (s.bad.open.includes(j) || j === i ? null : h)), paid: prev.paid.map((p, j) => s.bad.paid.includes(j)), spent: s.spent }; paint(then); await cut(); s.bad.open.forEach((j) => front(then, j, true)); K.sfx('no');
            await Promise.all(s.bad.open.map((j) => fronts[j].shake(420))); s.bad.paid.forEach((j) => K.float(air, spot(j)[0], spot(j)[1] - 20, 'given back', 'bad')); await K.wait(420); return paint(s);
          }
          paint(s); prev.held.forEach((h, j) => { if (h !== null && s.held[j] === null && !s.paid[j]) K.float(air, ...spot(j), 'let go', 'bad'); }); await fronts[i].pop(130);
          if (s.paid.every(Boolean)) { await cut(300); K.sfx('coin'); await K.wait(200); }
          return undefined;
        },
        where: (s, a) => [{ tap: (a[0] === 'h' ? holdAt : payAt)(Number(a[1])) }],
      };
    },
  };
  ODD.job(job);
}
})();
(() => {
// Door Checks: a long line at the door. Every guest who is looked at, counted or walked past costs a little.
{
  const { ODD } = globalThis;
  const sum = (a) => a.reduce((x, y) => x + y, 0), range = (n) => [...Array(n).keys()];
  const THINGS = ['ticket', 'shoe', 'bag', 'coat', 'card', 'key', 'camera', 'umbrella'];
  const coins = (total, par, slack) => (total <= par ? 3 : total <= par + slack ? 2 : 1);

  // ---- 1 and 2. checks: "must" ones stop people, "any" ones let people through for good. A share is in quarters ----
  // `open` still needs a yes from one of the "any" checks, `sure` does not. Both depend only on which checks are done.
  const crowd = (l, done) => {
    const any = range(l.gates.length).filter((g) => l.gates[g].any), stay = (list) => list.reduce((x, g) => (x * (4 - l.gates[g].share)) / 4, 1);
    const alive = l.guests * stay(done.filter((g) => !l.gates[g].any)), no = any.length ? stay(done.filter((g) => l.gates[g].any)) : 0;
    return { open: any.length && any.every((g) => done.includes(g)) ? 0 : alive * no, sure: alive * (1 - no) };
  };
  const takes = (l, done, g) => { const c = crowd(l, done); return l.gates[g].cost * (c.open + (l.gates[g].any ? 0 : c.sure)); };
  const ready = (l, done) => range(l.gates.length).filter((g) => !done.includes(g) && (l.gates[g].after === null || done.includes(l.gates[g].after)));
  const bestOrder = (l, done, memo = []) => { // what is left to pay depends only on the set of checks already done
    const k = done.reduce((m, g) => m | 1 << g, 0); if (memo[k]) return memo[k];
    const next = ready(l, done), c = crowd(l, done); let best = { cost: next.length ? Infinity : 0, order: [] };
    for (const g of next) { const rest = bestOrder(l, [...done, g], memo), cost = l.gates[g].cost * (c.open + (l.gates[g].any ? 0 : c.sure)) + rest.cost; if (cost < best.cost) best = { cost, order: [g, ...rest.order] }; }
    return (memo[k] = best);
  };
  const orderBy = (l, rank) => { const done = []; while (done.length < l.gates.length) done.push(ready(l, done).sort((a, b) => rank(l.gates[a]) - rank(l.gates[b]) || a - b)[0]); return done; };
  const costOf = (l, order) => sum(order.map((g, i) => takes(l, order.slice(0, i), g)));

  // ---- 3. jars: each badge needs a jar from its first guest to its last ----
  const span = (l, k) => [l.line.indexOf(k), l.line.lastIndexOf(k)];
  const busiest = (l, kinds) => { const all = kinds.map((k) => span(l, k)); return Math.max(0, ...all.map(([at]) => all.filter(([a, b]) => a <= at && b >= at).length)); };
  const lanes = (l, kinds) => { // each badge in the first jar that is free when it starts
    const ends = [], at = {};
    for (const k of [...kinds].sort((a, b) => span(l, a)[0] - span(l, b)[0])) { let j = ends.findIndex((e) => e < span(l, k)[0]); if (j < 0) j = ends.length; ends[j] = span(l, k)[1]; at[k] = j; }
    return at;
  };
  const undone = (l, s) => range(l.kinds).filter((k) => !s.done.includes(k));
  const far = (l, kinds) => 1 + Math.max(-1, ...kinds.map((k) => span(l, k)[1])); // a walk turns back after the last guest it needs
  const walksFor = (l, order) => { let left = order, n = 0; while (left.length) { const now = []; for (const k of left) if (busiest(l, [...now, k]) <= l.jars) now.push(k); left = left.filter((k) => !now.includes(k)); n += far(l, now); } return n; };
  const bestWalks = (l, kinds) => { // some walk has to reach the furthest badge, so try every set that can go along with it
    const fits = {}, memo = {}, pick = (m) => range(l.kinds).filter((k) => m >> k & 1);
    const plan = (all) => {
      if (!all) return { cost: 0, sets: [] }; if (memo[all]) return memo[all];
      const end = far(l, pick(all)), top = pick(all).find((k) => span(l, k)[1] === end - 1); let best = { cost: Infinity };
      for (let m = all; m; m = (m - 1) & all) { if (!(m >> top & 1) || !(fits[m] ??= busiest(l, pick(m)) <= l.jars)) continue; const rest = plan(all & ~m); if (end + rest.cost < best.cost) best = { cost: end + rest.cost, sets: [pick(m), ...rest.sets] }; }
      return (memo[all] = best);
    };
    return plan(kinds.reduce((m, k) => m | 1 << k, 0));
  };

  // ---- 4. takings: what is still missing, as the fewest looks that can put it right ----
  const looksLeft = (l, cov) => {
    const gap = l.want.map((w, i) => w - cov[i]);
    if (l.wide) { // every block starts in the corner, so there is exactly one way to build a shape from them
      const W = l.wide, at = (r, c) => (r < l.want.length / W && c < W ? gap[r * W + c] : 0);
      return range(gap.length).flatMap((i) => { const r = Math.floor(i / W), c = i % W, n = at(r, c) - at(r + 1, c) - at(r, c + 1) + at(r + 1, c + 1); return Array(Math.abs(n)).fill(`${n > 0 ? '+' : '-'}t${i}`); }).sort((a, b) => (a[0] === b[0] ? 0 : a[0] === '+' ? -1 : 1));
    }
    // Between nights there are gaps 0 to n. A strip joins gap 0 to its end, a single night joins two neighbours.
    const n = gap.length, less = [], more = [];
    for (let k = 0; k <= n; k++) { const d = (k ? gap[k - 1] : 0) - (k < n ? gap[k] : 0); for (let j = 0; j < Math.abs(d); j++) (d > 0 ? more : less).push(k); }
    if (more.length > 4) return Array(99).fill('+n0');
    const way = (from, to) => { const seen = { [from]: [] }, line = [from]; for (const g of line) { if (g === to) return seen[g]; const go = (h, a) => { if (!seen[h]) { seen[h] = [...seen[g], a]; line.push(h); } }; if (!g) l.strips.forEach((k) => go(k, `+t${k - 1}`)); else if (l.strips.includes(g)) go(0, `-t${g - 1}`); if (g < n) go(g + 1, `+n${g}`); if (g) go(g - 1, `-n${g - 1}`); } return null; };
    const match = (a, b) => (a.length ? b.map((x, j) => [...way(a[0], x), ...match(a.slice(1), b.filter((_, i) => i !== j))]).sort((p, q) => p.length - q.length)[0] : []);
    return match(less, more).sort((a, b) => (a[0] === b[0] ? 0 : a[0] === '+' ? -1 : 1));
  };
  const adds = (l, a) => { const i = Number(a.slice(2)), by = a[0] === '+' ? 1 : -1; return l.want.map((_, j) => (a[1] === 'n' ? (j === i ? by : 0) : l.wide ? (j % l.wide <= i % l.wide && Math.floor(j / l.wide) <= Math.floor(i / l.wide) ? by : 0) : j <= i ? by : 0)); };

  // ---- 5. flags: where to begin walking, and what the rest of the calls will cost ----
  const from = (l, at, c) => Math.max(0, ...at.filter((p) => p < c.a));
  const callsLeft = (l, i, at, memo = {}) => {
    if (i >= l.calls.length) return { cost: 0, moves: [] };
    const k = `${i}:${at}`; if (memo[k]) return memo[k];
    const c = l.calls[i], here = c.b - from(l, at, c); let best = { cost: Infinity };
    for (let f = -1; f < at.length; f++) { const rest = callsLeft(l, i + 1, at.map((p, j) => (j === f ? c.b : p)), memo); if (here + rest.cost < best.cost) best = { cost: here + rest.cost, moves: [f, ...rest.moves] }; }
    return (memo[k] = best);
  };
  const walkBy = (l, choose) => { let at = Array(l.flags).fill(0), cost = 0; const moves = []; l.calls.forEach((c, i) => { cost += c.b - from(l, at, c); const f = choose(i, at, c); moves.push(f); at = at.map((p, j) => (j === f ? c.b : p)); }); return { cost, moves }; };
  const never = () => -1, always = (l) => (i) => i % l.flags, deeper = (i, at, c) => { const low = at.indexOf(Math.min(...at)); return c.b > at[low] ? low : -1; };

  const job = {
    id: 'bouncer',
    facets: [
      { nudge: 'Which check sends most people home for every second it takes?', aha: (l, s) => `${ODD.K?.num?.(s?.secs ?? l.par) ?? l.par} seconds. A check only costs time for the people who still reach it.`,
        term: 'Predicate ordering (AND)', idea: 'When every test must pass, run first the one with the lowest cost for each row it removes. The slow tests then see fewer rows.',
        formula: 'rank = cost ÷ share rejected, lowest first', use: 'Query planners order filters like this. Do the same in your own && chains: check a local flag before calling the network.',
        breaks: 'A slow filter runs on every row. In EXPLAIN ANALYZE, compare rows in with rows removed at each step. The rule assumes the tests are independent.' },
      { nudge: 'Which check says yes most often for every second it takes?', aha: (l, s) => `${ODD.K?.num?.(s?.secs ?? l.par) ?? l.par} seconds. After one yes, a guest skips every other check of that kind.`,
        term: 'Short-circuit evaluation (OR)', idea: 'When any one test is enough, run first the one with the lowest cost for each row it accepts. Every row accepted skips the remaining tests.',
        formula: 'rank = cost ÷ share accepted, lowest first', use: 'Access rules such as owner or admin or invited, and lookups that try a local cache before the network.',
        breaks: 'A side effect in a later test never happens, because an earlier test already said yes. Keep tests free of side effects before you reorder them.' },
      { nudge: (l) => (l.jars < l.kinds ? 'Which badges can wait for a second, shorter walk?' : 'Could one walk fill more than one jar?'), aha: (l, s) => `${l.kinds} badges, ${s?.steps ?? l.par} steps. Several jars can fill up on the same walk.`,
        term: 'Hash aggregation (GROUP BY)', idea: 'Keep one counter per group and read the rows once, adding to the matching counter. Giving each group its own pass reads every row again for each group.',
        formula: 'one pass: n reads. A pass per group: n × g', use: 'GROUP BY in SQL, or a Map from key to count in your own code instead of a filter inside a loop.',
        breaks: 'Time grows with the number of groups: look for a filter inside a loop. In a database, more groups than fit in memory spill to disk, so check the plan for that.' },
      { nudge: (l) => (l.wide ? 'Tap one number and watch which block it fills.' : 'What is left when a short strip comes out of a long one?'),
        aha: (l) => `${sum(l.want)} amounts, and ${l.par} looks are enough. One total minus another leaves the part between.`,
        term: 'Prefix sums', idea: 'Keep the running total at every point. The sum of any range is one total minus another, however long the range. For a rectangle in a grid, four totals do it.',
        formula: 'sum(a..b) = P[b] − P[a − 1]', use: 'Usage between two dates, totals under a chart selection, and image filters that average a box of pixels with four reads.',
        breaks: 'The result is off by exactly one item: P[a] was subtracted instead of P[a − 1]. If old values change often, every later total has to be rebuilt.' },
      { nudge: 'Who is called after this? Leave a flag where it helps them.', aha: (l, s) => `${s?.steps ?? l.par} steps. A walk that starts at a flag skips everyone before it.`,
        term: 'Keyset pagination', idea: 'OFFSET reads and throws away every row before the page. If you remember the last key you saw, an index can go straight to the row after it.',
        formula: 'WHERE key > last ORDER BY key LIMIT n', use: 'Infinite scroll, exports and API cursors. With an index on the sort key, page 1,000 costs about the same as page 1.',
        breaks: 'With OFFSET, deep pages slow down and rows repeat or vanish as others are added. With keys, ties in the sort column skip rows, so add the id.' },
    ],
    goal: (l) => ['Everyone must pass every check. Choose the order and save time.', l.gates?.some((g) => !g.any) ? 'One white check is enough. Everyone needs the purple ones. Be quick.' : 'Passing any one check is enough. Choose the order and save time.',
      'Count the guests by badge. Walk as few steps as you can.', l.wide ? 'Numbers are totals from the top left. Get the marked part in few looks.' : 'Add up the marked takings in as few looks as you can.', 'Every walk starts at the door or a flag. Place flags to save steps.'][l.facet],

    make(rng, f, step) {
      for (;;) {
        const l = { facet: f };
        if (f < 2) {
          const n = f ? [3, 4, 4, 5][step] : [3, 4, 5, 5][step], must = f ? [0, 0, 1, 2][step] : n, same = rng.int(3, 6), art = rng.sample(THINGS, n);
          l.guests = n === 5 ? 256 : 64;
          const shares = step ? range(n).map(() => rng.int(1, 3)) : rng.shuffle([1, 2, 3]), costs = step ? rng.sample([2, 3, 4, 5, 6, 7, 8], n) : [same, same, same], kinds = rng.shuffle(range(n).map((i) => i >= must));
          if (sum(costs) > 25) continue;
          l.gates = range(n).map((g) => ({ art: art[g], cost: costs[g], share: shares[g], any: kinds[g], after: null }));
          if (!f && step === 3) { const [a, b] = rng.sample(range(n), 2), rank = (g) => l.gates[g].cost / l.gates[g].share; if (rank(b) >= rank(a)) continue; l.gates[b].after = a; }
          l.par = bestOrder(l, []).cost;
          const over = (rank) => costOf(l, orderBy(l, rank)) > l.par;
          if (!over((g) => g.cost) && step) continue;
          if (step ? !over((g) => -g.share) : l.gates[0].share === 3) continue;
          if (((f && step > 1) || step === 3) && !over((g) => g.cost / g.share)) continue; // the plain rule must need a second thought here
          return l;
        }
        if (f === 2) {
          const [n, B, jars] = [[10, 3, 3], [11, 4, 2], [12, 5, 2], [13, 6, 2]][step];
          l.kinds = B; l.jars = jars; l.who = range(n).map(() => rng.int(0, 90));
          // Friends arrive close together: every badge has a stretch of the evening, with two guests at its ends.
          const part = range(B).map(() => ({ at: rng(), half: 0.04 + rng() * (step ? 0.3 : 0.5) }));
          l.line = range(n).map((i) => { const k = i < 2 * B ? i % B : rng.int(0, B - 1), p = part[k]; return { k, t: p.at + p.half * (i < B ? -1 : i < 2 * B ? 1 : rng() * 2 - 1) }; }).sort((a, b) => a.t - b.t).map((x) => x.k);
          l.par = bestWalks(l, range(B)).cost;
          if (step ? l.par === n : l.par !== n) continue;
          // Filling the jars from the top down, by who comes first, or in most other orders must cost a longer second walk.
          if (step && (walksFor(l, range(B)) <= l.par || walksFor(l, range(B).sort((a, b) => span(l, a)[0] - span(l, b)[0])) <= l.par)) continue;
          if (step && range(20).filter(() => walksFor(l, rng.shuffle(range(B))) > l.par).length < [0, 13, 15, 17][step]) continue;
          return l;
        }
        if (f === 3) {
          l.wide = step > 1 ? 5 : 0;
          if (!l.wide) {
            l.vals = range(8).map(() => rng.int(2, 9)); l.want = Array(8).fill(0);
            if (!step) { const a = rng.int(2, 3), b = rng.int(a + 3, 6); for (let i = a; i <= b; i++) l.want[i] = 1; l.strips = [a, b + 1]; } else { const a = rng.int(1, 2), g = rng.int(a + 2, 4), b = rng.int(g + 2, 6); for (let i = a; i <= b; i++) l.want[i] = i === g ? 0 : 1; l.strips = rng.shuffle([a, b + 1, g, g + 1]).slice(0, 4); }
            l.strips = [...new Set([...l.strips, ...rng.shuffle(range(8).map((k) => k + 1)).slice(0, 8)])].slice(0, 6).sort((x, y) => x - y);
            l.par = looksLeft(l, Array(8).fill(0)).length;
            if (l.par !== (step ? 3 : 2)) continue;
          } else {
            const [r1, c1] = [rng.int(1, 2), rng.int(1, 2)], r2 = rng.int(r1 + 1, 4), c2 = rng.int(c1 + 1, 4); if ((r2 - r1 + 1) * (c2 - c1 + 1) < 6) continue;
            l.vals = range(25).map(() => rng.int(1, 6)); l.want = range(25).map((i) => { const r = Math.floor(i / 5), c = i % 5; return r >= r1 && r <= r2 && c >= c1 && c <= c2 ? 1 : 0; });
            if (step === 3) { // bite one corner out of the block
              if (r2 - r1 < 2 || c2 - c1 < 1) continue;
              const down = rng.chance(0.5), side = rng.chance(0.5), hr = rng.int(1, r2 - r1), hc = rng.int(1, c2 - c1);
              for (let r = 0; r < hr; r++) for (let c = 0; c < hc; c++) l.want[(down ? r2 - r : r1 + r) * 5 + (side ? c2 - c : c1 + c)] = 0;
            }
            l.par = looksLeft(l, Array(25).fill(0)).length;
            if (l.par !== (step === 3 ? 6 : 4) || sum(l.want) <= l.par) continue;
          }
          return l;
        }
        const page = step ? 3 : 4, readers = [1, 2, 2, 3][step], R = [5, 5, 6, 7][step], at = step ? rng.sample(range(6), readers).map((p) => p * page) : [0], seen = Array(readers).fill(0);
        l.n = step ? 23 : 20; l.flags = step === 3 ? 2 : 1; l.who = range(l.n).map(() => rng.int(0, 90)); l.calls = [];
        for (let i = 0; i < R; i++) { const r = rng.int(0, readers - 1); l.calls.push({ a: at[r] + 1, b: at[r] + page, who: r }); at[r] += page; seen[r]++; }
        if (at.some((p) => p > l.n) || seen.some((x) => x < 2)) continue;
        l.par = callsLeft(l, 0, Array(l.flags).fill(0)).cost;
        if (walkBy(l, never).cost <= l.par || (step && walkBy(l, always(l)).cost <= l.par) || (step > 1 && walkBy(l, deeper).cost <= l.par)) continue;
        return l;
      }
    },
    init: (l) => [{ order: [], secs: 0 }, { order: [], secs: 0 }, { done: [], pick: [], steps: 0 }, { cov: l.want?.map(() => 0), looks: 0, terms: [] }, { i: 0, at: Array(l.flags ?? 0).fill(0), steps: 0 }][l.facet],

    // Actions: a check; a badge or "go"; "+t5" or "-n2" (a total or a single night); the flag to bring along, or -1.
    act(l, s, a) {
      if (l.facet < 2) return ready(l, s.order).includes(a) ? { order: [...s.order, a], secs: s.secs + takes(l, s.order, a) } : s;
      if (l.facet === 2) {
        if (a === 'go') return s.pick.length ? { done: [...s.done, ...s.pick].sort(), pick: [], steps: s.steps + far(l, s.pick) } : s;
        if (!undone(l, s).includes(a)) return s;
        if (s.pick.includes(a)) return { ...s, pick: s.pick.filter((k) => k !== a) };
        return busiest(l, [...s.pick, a]) > l.jars ? s : { ...s, pick: [...s.pick, a] };
      }
      if (l.facet === 3) {
        const i = Number(String(a).slice(2)); if (!/^[+-][nt]\d+$/.test(a) || i >= l.want.length || (l.wide && a[1] === 'n') || (!l.wide && a[1] === 't' && !l.strips.includes(i + 1)) || !looksLeft(l, s.cov).length) return s;
        const add = adds(l, a), cov = s.cov.map((c, j) => c + add[j]); if (cov.some((c) => Math.abs(c) > 3)) return s;
        return { cov, looks: s.looks + 1, terms: [...s.terms, sum(add.map((x, j) => x * l.vals[j]))] };
      }
      if (!(a >= -1 && a < l.flags) || s.i >= l.calls.length) return s;
      const c = l.calls[s.i];
      return { i: s.i + 1, at: s.at.map((p, j) => (j === a ? c.b : p)), steps: s.steps + c.b - from(l, s.at, c) };
    },
    status(l, s) {
      const n = (x) => x.toLocaleString('en-US'), say = (x, one) => `${n(x)} ${one}${x === 1 ? '' : 's'}, best is ${n(l.par)}`;
      if (l.facet < 2) { const over = s.order.length === l.gates.length; return { over, won: over, tips: coins(s.secs + bestOrder(l, s.order).cost, l.par, l.par * 0.12), text: say(s.secs, 'second') }; }
      if (l.facet === 2) { const over = s.done.length === l.kinds; return { over, won: over, tips: coins(s.steps + bestWalks(l, undone(l, s)).cost, l.par, 2), text: say(s.steps, 'step') }; }
      if (l.facet === 3) { const left = looksLeft(l, s.cov).length; return { over: !left, won: !left, tips: coins(s.looks + left, l.par, 1), text: say(s.looks, 'look') }; }
      const over = s.i >= l.calls.length; return { over, won: over, tips: coins(s.steps + callsLeft(l, s.i, s.at).cost, l.par, Math.max(2, Math.ceil(l.par * 0.12))), text: say(s.steps, 'step') };
    },
    solve(l, s = this.init(l)) {
      if (this.status(l, s).tips < 3) return null;
      if (l.facet < 2) return bestOrder(l, s.order).order;
      if (l.facet === 3) return looksLeft(l, s.cov);
      if (l.facet === 4) return callsLeft(l, s.i, s.at).moves;
      const same = (set) => set.filter((k) => s.pick.includes(k)).length, trips = bestWalks(l, undone(l, s)).sets.sort((a, b) => same(b) - same(a)), moves = [];
      trips.forEach((set, w) => { if (!w) moves.push(...s.pick.filter((k) => !set.includes(k))); moves.push(...set.filter((k) => w || !s.pick.includes(k)), 'go'); });
      return moves;
    },
    // The obvious ways: quickest check first, one badge per walk, night by night, and always starting at the door.
    naive(l) {
      if (l.facet < 2) return l.gates.every((g) => g.cost === l.gates[0].cost) ? range(l.gates.length) : orderBy(l, (g) => g.cost);
      if (l.facet === 2) return range(l.kinds).flatMap((k) => [k, 'go']);
      if (l.facet === 4) return walkBy(l, never).moves;
      if (!l.wide) return l.want.flatMap((w, i) => (w ? [`+n${i}`] : []));
      const moves = []; // one row at a time, each cut out with four corners
      for (let r = 0; r < 5; r++) { const on = range(5).filter((c) => l.want[r * 5 + c]); if (on.length) moves.push(`+t${r * 5 + on[on.length - 1]}`, `-t${(r - 1) * 5 + on[on.length - 1]}`, `-t${r * 5 + on[0] - 1}`, `+t${(r - 1) * 5 + on[0] - 1}`); }
      return moves;
    },

    view(K, stage, l, act) {
      const draw48 = (x, y, size, ...kids) => K.el('g', { transform: `translate(${x} ${y}) scale(${size / 48})`, 'aria-hidden': 'true' }, ...kids);
      const bird = (x, y, size) => draw48(x, y, size, K.path('M-2 11V20M5 11V20', 'none', { stroke: 'peach-d', 'stroke-width': 2.6 }), K.path('M-22 7Q-25 2-18-1L-7-3Q-2-13 8-13 18-12 17-2 15 13 0 13-13 13-22 7Z', 'lilac'), K.path('M-13 3Q-3-6 6 2 1 11-8 10Z', 'lilac-d'), K.circle(11, -7, 1.8, 'on'), K.path('M16-9 24-5 16-3Z', 'butter-d'));

      if (l.facet < 2) {
        const G = l.gates, n = G.length, mixed = G.some((g) => g.any) && G.some((g) => !g.any), unit = 262 / sum(G.map((g) => g.cost)), base = 172, tall = 124;
        const cols = n === 4 ? 2 : 3, rows = Math.ceil(n / cols), cw = 346 / cols, ch = Math.min(200, 248 / rows), top = 204 + (248 - ch * rows) / 2;
        const spot = (g) => { const r = Math.floor(g / cols), wide = Math.min(cols, n - r * cols); return [180 + ((g % cols) - (wide - 1) / 2) * cw, top + ch * (r + 0.5)]; };
        const lane = K.g(), people = K.g(); stage.append(K.rect(10, 42, 340, 136, 'well', 14), K.rect(294, 54, 50, 122, 'lilac-d', 8), K.rect(299, 60, 40, 116, 'lilac', 5), K.circle(332, 120, 3.5, 'butter'), lane, people);
        const man = (x, y, z, c, no) => draw48(x, y, z, K.circle(0, -12, 9, c), K.path('M-15 20Q-15-1 0-1T15 20Z', c), no ? K.path('M-13-13 13 15M13-13-13 15', 'none', { stroke: 'on', 'stroke-width': 5, 'stroke-linecap': 'round' }) : null);
        const cards = G.map((g, i) => { const [x, y] = spot(i), t = K.tile({ x, y, w: cw - 10, h: ch - 13 }); stage.append(K.tap(t, () => act(i), `Check ${i + 1}, ${g.cost} seconds, ${g.any ? 'lets in' : 'stops'} ${g.share} of 4`)); return t; });
        const faces = range(8).map((i) => (i * 7 + l.par) % 30);
        const crowdAt = (s, x) => { // eight faces stand for the whole line
          const c = crowd(l, s.order), all = Math.max(c.open + c.sure > 0 ? 1 : 0, Math.round((8 * (c.open + c.sure)) / l.guests)), ok = mixed || G[0].any ? Math.min(all, Math.round((8 * c.sure) / l.guests)) : 0; K.clear(people); people.at(x, 0);
          range(all).forEach((j) => { const px = 16 + (j % 2) * 26, py = base - 15 - Math.floor(j / 2) * 31; if (j < ok) people.append(K.circle(px, py, 15, 'sage')); people.append(K.person(faces[j], px, py, 28)); });
        };
        const wide = (g) => G[g].cost * unit, edge = (order) => 14 + sum(order.map(wide));
        const paint = (s) => {
          K.clear(lane);
          s.order.forEach((g, i) => {
            const before = s.order.slice(0, i), c = crowd(l, before), x = edge(before), w = wide(g), sure = (tall * c.sure) / l.guests, open = (tall * c.open) / l.guests, skip = G[g].any ? sure : 0, h = open + sure - skip;
            if (skip) lane.append(K.rect(x + 1, base - skip, w - 2, skip, 'sage', 3));
            lane.append(K.rect(x + 1, base - skip - h, w - 2, Math.max(2, h), 'peach-d', 3), K.art(G[g].art, x + w / 2, 25, Math.min(30, w)), K.text(x + w / 2, 190, K.num(takes(l, before, g)), { size: 14, weight: 500, fill: 'soft' }));
          });
          crowdAt(s, edge(s.order));
          cards.forEach((t, i) => {
            const g = G[i], used = s.order.includes(i), held = g.after !== null && !s.order.includes(g.after), w = cw - 10, h = ch - 13, big = Math.min(h * 0.36, 60); t.set({ fill: mixed && !g.any ? 'lilac' : 'paper' }); t.style.opacity = used ? 0.22 : held ? 0.75 : 1;
            const f = t.firstChild, y1 = -h * 0.29, bar = Math.min(w - 20, g.cost * (w > 120 ? 16 : 11.5));
            f.append(K.art(g.art, -w * 0.22, y1, big), K.text(w * 0.21, y1, `${g.cost} s`, { size: 22, weight: 700, fill: 'on' }), K.rect(-bar / 2, -h * 0.05 - 4, bar, 9, 'peach-d', 3));
            range(4).forEach((j) => { const hit = j < g.share, z = Math.min(26, h * 0.22); f.append(man((j - 1.5) * Math.min(24, w * 0.22), h * 0.15, z, hit ? (g.any ? 'sage-d' : 'rose-d') : mixed && !g.any ? 'paper' : 'line', hit && !g.any)); });
            if (held) f.append(K.art('lock', -w * 0.28, h * 0.37, 20), K.text(0, h * 0.37, 'after', { size: 15, fill: 'on' }), K.art(G[g.after].art, w * 0.3, h * 0.37, 24));
            else f.append(K.text(0, h * 0.37, g.any ? `lets in ${g.share} of 4` : `stops ${g.share} of 4`, { size: 15, weight: 500, fill: 'on', w: w - 6, lines: 1 }));
          });
        };
        return {
          async draw(s, prev, g) {
            if (!prev) return paint(s);
            K.sfx('place'); paint(s); crowdAt(prev, edge(prev.order)); cards[g].pop(160);
            await people.move(edge(s.order), 0, 420); crowdAt(s, edge(s.order)); K.sfx('soft'); await K.wait(120);
            return undefined;
          },
          where: (s, g) => [{ tap: spot(g) }],
        };
      }

      if (l.facet === 2) {
        const n = l.line.length, B = l.kinds, x0 = 64, dx = (346 - x0) / n, col = (i) => x0 + dx * (i + 0.5), lane = (j) => 91 + j * 38, y0 = 76 + l.jars * 38 + 5, dy = Math.min(56, (390 - y0) / B), row = (k) => y0 + (390 - y0 - dy * B) / 2 + dy * (k + 0.5);
        const TINT = ['rose', 'sky', 'sage', 'butter', 'lilac', 'peach'];
        const badge = (k, x, y, z) => draw48(x, y, z, [K.circle(0, 0, 19, 'rose-d'), K.rect(-17, -17, 34, 34, 'sky-d', 4), K.path('M0-21 21 17H-21Z', 'sage-d'), K.path('M0-22 20 0 0 22-20 0Z', 'butter-d'), K.path('M0-22 6-7 22-6 10 5 14 21 0 12-14 21-10 5-22-6-6-7Z', 'lilac-d'), K.path('M-8-20H8V-8H20V8H8V20H-8V8H-20V-8H-8Z', 'peach-d')][k]);
        const bar = (k, y, h) => { const [a, b] = span(l, k); return [K.rect(col(a) - dx / 2 + 1, y - h / 2, dx * (b - a + 1) - 2, h, TINT[k], h / 2), ...range(n).filter((i) => l.line[i] === k).map((i) => badge(k, col(i), y, Math.min(18, dx - 3)))]; };
        l.line.forEach((k, i) => stage.append(K.person(l.who[i], col(i), 26, Math.min(34, dx * 1.3)), badge(k, col(i), 54, 15)));
        stage.append(K.rect(20, 12, 28, 48, 'lilac-d', 5), K.rect(23, 15, 22, 45, 'lilac', 3), K.circle(41, 39, 2, 'butter'));
        range(l.jars).forEach((j) => stage.append(K.rect(10, lane(j) - 17, 340, 34, 'well', 10), K.art('jar', 34, lane(j), 30)));
        const tiles = range(B).map((k) => { const t = K.tile({ x: 180, y: row(k), w: 340, h: Math.min(44, dy - 5), depth: 3 }); stage.append(K.tap(t, () => act(k), `Badge ${k + 1}`)); return t; });
        const used = K.g(), cart = K.g(-40, 28, bird(0, 0, 40)); cart.style.opacity = 0; stage.append(used, cart);
        const go = K.btn({ x: 180, y: 422, w: 170, h: 48, label: 'Walk the line', on: () => act('go') }); stage.append(go);
        const paint = (s) => {
          K.clear(used); const at = lanes(l, s.pick); s.pick.forEach((k) => used.append(...bar(k, lane(at[k]), 24)));
          if (s.pick.length) used.append(K.line(x0, 66, x0 + dx * far(l, s.pick) - 3, 66, 'butter-d', 5));
          go.style.opacity = s.pick.length ? 1 : 0.4;
          tiles.forEach((t, k) => {
            const done = s.done.includes(k), on = s.pick.includes(k), full = !done && !on && busiest(l, [...s.pick, k]) > l.jars; t.set({ fill: done ? 'sage' : 'paper', mark: on ? 'butter-d' : undefined }); t.style.opacity = full ? 0.42 : 1;
            const g = K.el('g', { transform: `translate(-180 ${-row(k)})` }, badge(k, 28, row(k), 20)); if (done) g.append(K.text(50, row(k), l.line.filter((x) => x === k).length, { size: 19, weight: 700, fill: 'on' }));
            const b = K.el('g', { opacity: on ? 0.25 : 1 }, ...bar(k, row(k), 24).slice(done ? 1 : 0)); g.append(b); t.firstChild.append(g);
          });
        };
        return {
          async draw(s, prev, a) {
            if (!prev) return paint(s);
            if (a !== 'go') { K.sfx(s.pick.length > prev.pick.length ? 'place' : 'soft'); paint(s); return tiles[a].pop(140); }
            K.sfx('whoosh'); cart.at(x0 - 20, 28); cart.style.opacity = 1;
            for (let i = 0; i < far(l, prev.pick); i++) { await cart.move(col(i), 28, 65); if (prev.pick.includes(l.line[i])) K.sfx('tap'); }
            K.float(stage, col(far(l, prev.pick) - 1) - 8, 40, `+${s.steps - prev.steps}`);
            cart.style.opacity = 0; paint(s); K.sfx('good'); await Promise.all(prev.pick.map((k) => tiles[k].pop(200)));
            return undefined;
          },
          where: (s, a) => [{ tap: a === 'go' ? [180, 422] : [180, row(a)] }],
        };
      }

      if (l.facet === 3) {
        const W = l.wide, n = l.want.length, cw = 340 / (W || n), ch = W ? 61 : 64, cell = (i) => (W ? [10 + cw * ((i % W) + 0.5), 64 + ch * (Math.floor(i / W) + 0.5)] : [10 + cw * (i + 0.5), 98]), totals = l.vals.map((_, i) => sum(l.vals.map((v, j) => v * adds(l, `+t${i}`)[j])));
        const gap = W ? 0 : 230 / l.strips.length, strip = (k) => 140 + gap * (l.strips.indexOf(k) + 0.5);
        let sign = '+', last = null;
        const hand = K.g(); stage.append(hand);
        const cells = l.want.map((_, i) => { const [x, y] = cell(i), t = K.tile({ x, y, w: cw - 5, h: ch - 6, size: W ? 19 : 20, r: 9 }); stage.append(K.tap(t, () => act(`${sign}${W ? 't' : 'n'}${i}`), W ? `Everything up to here, ${totals[i]}` : `Night ${i + 1}, ${l.vals[i]}`)); return t; });
        const strips = W ? {} : Object.fromEntries(l.strips.map((k) => { const w = cw * k - 5, t = K.tile({ x: 10 + (cw * k) / 2, y: strip(k), w, h: Math.min(34, gap - 4), fill: 'sky', r: 8 }); t.firstChild.append(K.text(w / 2 - 17, 0, totals[k - 1], { size: 18, fill: 'on' }), ...(k > 1 ? [K.line(-w / 2 + 12, 0, w / 2 - 38, 0, 'sky-d', 3, { 'stroke-dasharray': '1 9' })] : [])); stage.append(K.tap(t, () => act(`${sign}t${k - 1}`), `First ${k} nights, ${totals[k - 1]}`)); return [k, t]; }));
        const pick = {}; [['+', 94, 'Put in'], ['-', 266, 'Take out']].forEach(([a, x, label]) => { pick[a] = K.tile({ x, y: 418, w: 164, h: 52, label, size: 19, r: 26 }); stage.append(K.tap(pick[a], () => { sign = a; K.sfx('tap'); paint(last); }, label)); });
        const paint = (s) => {
          last = s; K.clear(hand); const t = s.terms, all = sum(t), said = t.map((v, i) => `${v < 0 ? '−' : i ? '+' : ''}${i || v < 0 ? ' ' : ''}${Math.abs(v)}`).join(' ');
          hand.append(K.rect(10, 8, 340, 46, 'well', 14), K.art('coin', 36, 31, 30), K.text(196, 31, !t.length ? '0' : t.length > 5 ? `so far ${all < 0 ? '−' : ''}${Math.abs(all)}` : t.length > 1 ? `${said} = ${all < 0 ? '−' : ''}${Math.abs(all)}` : said, { size: 21, weight: 700, w: 290, lines: 1 }));
          cells.forEach((c, i) => { const off = s.cov[i] - l.want[i], blank = !s.cov[i]; c.set({ label: W ? totals[i] : l.vals[i], fill: !off ? (blank ? 'paper' : 'sage') : blank ? 'butter' : 'rose', sub: off && !blank ? `${off > 0 ? '+' : '−'}${Math.abs(off)}` : undefined, mark: l.want[i] ? 'butter-d' : undefined }); });
          for (const a of ['+', '-']) pick[a].set({ fill: a === sign ? 'butter' : 'paper', mark: a === sign ? 'pick' : undefined });
        };
        return {
          async draw(s, prev, a) {
            if (!prev) return paint(s);
            sign = a[0]; K.sfx(sign === '+' ? 'place' : 'soft'); paint(s); const add = adds(l, a), i = Number(a.slice(2));
            await Promise.all([...cells.filter((_, j) => add[j]).map((c) => c.pop(240)), ...(!W && a[1] === 't' ? [strips[i + 1].pop(240)] : [])]);
            return undefined;
          },
          where: (s, a) => { const i = Number(a.slice(2)); return [{ tap: [a[0] === '+' ? 94 : 266, 418] }, { tap: a[1] === 't' && !W ? [10 + (cw * (i + 1)) / 2, strip(i + 1)] : cell(i) }]; },
        };
      }

      // Flags: the line winds down the yard from the door. Place 0 is the door itself.
      const cols = 6, cw = 340 / cols, ch = 72, spot = (p) => { const r = Math.floor(p / cols), c = p % cols; return [10 + cw * ((r % 2 ? cols - 1 - c : c) + 0.5), 80 + ch * (r + 0.5)]; };
      const R = l.calls.length, tw = 340 / R, SHADE = ['rose', 'sky', 'sage'], FLAG = ['rose-d', 'sky-d'];
      const flag = (f, x, y, z) => draw48(x, y, z, K.line(-10, -20, -10, 21, 'on', 4), K.path(f ? 'M-9-20H17V2H-9Z' : 'M-9-21 20-9-9 3Z', FLAG[f]));
      for (let p = 0; p < l.n; p++) stage.append(K.line(...spot(p), ...spot(p + 1), 'line', 5));
      const calls = K.g(), marks = K.g(), pegs = K.g(); stage.append(calls);
      const seats = range(l.n + 1).map((p) => { const g = K.g(...spot(p)); stage.append(g); return g; });
      const walker = K.g(0, 0, bird(0, 0, 30)); stage.append(marks, pegs, walker);
      const stand = (p) => { const [x, y] = spot(p); return [x - 12, y - 24]; };
      const picks = [...range(l.flags), -1], bw = 344 / picks.length, bx = (f) => 180 + (picks.indexOf(f) - (picks.length - 1) / 2) * bw;
      const buttons = picks.map((f) => { const t = K.tile({ x: bx(f), y: 413, w: bw - 10, h: 72, fill: 'butter' }), label = f < 0 ? 'No flag' : 'Flag here'; t.firstChild.append(f < 0 ? K.path('M-11-22 11 0M11-22-11 0', 'none', { stroke: 'on', 'stroke-width': 4, 'stroke-linecap': 'round' }) : flag(f, 2, -11, 34), K.text(0, 21, label, { size: 17, fill: 'on' })); stage.append(K.tap(t, () => act(f), f < 0 ? label : `Bring flag ${f + 1} here`)); return t; });
      const seat = (p, fill) => { const g = seats[p]; K.clear(g); if (!p) { g.append(K.rect(-19, -24, 38, 54, 'lilac-d', 6), K.rect(-14, -19, 28, 49, 'lilac', 4), K.circle(8, 6, 2.6, 'butter')); return; } g.append(K.rect(-25, -28, 50, 60, fill, 11), K.person(l.who[p - 1], 0, -2, 36), K.text(0, 24, p, { size: 14, fill: fill === 'stage' ? 'ink' : 'on' })); };
      const paint = (s) => {
        const c = l.calls[s.i]; K.clear(calls); K.clear(pegs);
        l.calls.forEach((x, i) => { const t = K.tile({ x: 10 + tw * (i + 0.5), y: 37, w: tw - 5, h: 54, fill: i === s.i ? 'butter' : 'paper', r: 10, depth: 3, mark: i === s.i ? 'pick' : undefined }); t.firstChild.append(K.circle(0, -9, 15, SHADE[x.who]), K.person(x.who * 2 + 1, 0, -9, 26), K.text(0, 17, `${x.a}–${x.b}`, { size: 14, fill: 'on' })); t.style.opacity = i < s.i ? 0.3 : 1; calls.append(t); });
        seats.forEach((_, p) => seat(p, c && p >= c.a && p <= c.b ? 'butter' : 'stage'));
        s.at.forEach((p, f) => { if (p) { const [x, y] = spot(p); pegs.append(flag(f, x + 12 + f * 5, y - 24, 26)); } });
        walker.at(...stand(c ? from(l, s.at, c) : l.calls[R - 1].b)); buttons.forEach((b) => { b.style.opacity = c ? 1 : 0.35; });
      };
      return {
        async draw(s, prev, f) {
          if (!prev) return paint(s);
          const c = l.calls[prev.i], start = from(l, prev.at, c), pace = Math.min(70, 620 / (c.b - start));
          for (let p = start + 1; p <= c.b; p++) { seat(p, p < c.a ? 'rose' : 'sage'); await walker.move(...stand(p), pace); if (p >= c.a) K.sfx('tap'); }
          K.float(stage, spot(c.b)[0], spot(c.b)[1] - 20, `+${c.b - start}`); if (f >= 0) K.sfx('place');
          await K.wait(160); paint(s);
          return undefined;
        },
        where: (s, f) => [{ tap: [bx(f), 413] }],
      };
    },
  };
  ODD.job(job);
}
})();
